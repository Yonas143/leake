// Pilot acceptance checks from the launch brief, run against the real migrations in an isolated PGlite
// database with synthetic users. They do not prove a remote project is configured.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const founderA = '00000000-0000-4000-8000-00000000000a';
const founderB = '00000000-0000-4000-8000-00000000000b';
const provider = '00000000-0000-4000-8000-00000000000c';
const coordinator = '00000000-0000-4000-8000-00000000000d';
const migrations = ['20261212225238_leake_private_submissions.sql', '20261213102024_leake_pilot_core.sql', '20261213170730_coordinator_workflow.sql', '20261213170956_pilot_safety.sql', '20261213171219_pilot_operations.sql', '20261213171512_credit_referrals.sql', '20261213171802_request_closure_guard.sql', '20261213173557_leake_members.sql', '20261213173837_leake_notifications.sql'];

async function database(beforeCredit) {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated; create role service_role;
    create schema auth;
    create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    grant usage on schema auth to authenticated, anon;
    grant execute on all functions in schema auth to authenticated, anon;
    insert into auth.users values ('${founderA}'), ('${founderB}'), ('${provider}'), ('${coordinator}');
  `);
  for (const file of migrations) {
    if(file==='20261213171512_credit_referrals.sql' && beforeCredit) await beforeCredit(db);
    await db.exec(await readFile(new URL(`../supabase/migrations/${file}`, import.meta.url), 'utf8'));
  }
  await db.query('insert into leake_coordinators(user_id) values ($1)', [coordinator]);
  return db;
}
async function as(db, id) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ is_anonymous: false })]);
  await db.exec('set role authenticated');
}
const one = async (db, sql, params) => (await db.query(sql, params)).rows[0];
const count = async (db, table) => (await db.query(`select count(*)::int as n from ${table}`)).rows[0].n;
const newRequest = (db, founder, need = 'A desk for two people for one week') =>
  one(db, "insert into leake_requests(founder_id,category,need) values ($1,'workspace',$2) returning id,status", [founder, need]);

test('founders submit, read and correct only their own requests', async () => {
  const db = await database();
  try {
    await as(db, founderA);
    const request = await newRequest(db, founderA);
    assert.equal(request.status, 'submitted');
    await assert.rejects(newRequest(db, founderB), /row-level security/);
    await assert.rejects(db.query("insert into leake_requests(founder_id,category,need,status) values ($1,'workspace','A desk for a week please','used')", [founderA]), /permission denied/);
    assert.equal((await one(db, 'update leake_requests set need=$1 where id=$2 returning need', ['A desk for three people, one week', request.id])).need, 'A desk for three people, one week');
    await assert.rejects(db.query("update leake_requests set status='valid' where id=$1", [request.id]), /withdraw an open request/);
    await assert.rejects(db.query('update leake_requests set owner_id=$1 where id=$2', [founderA, request.id]), /coordinator/);

    for (const id of [founderB, provider]) {
      await as(db, id);
      assert.equal(await count(db, 'leake_requests'), 0, 'an unrelated account must not see the request');
      assert.equal((await db.query('update leake_requests set need=$1 where id=$2 returning id', ['Changed by someone else', request.id])).rows.length, 0);
    }

    await as(db, coordinator);
    assert.equal(await count(db, 'leake_requests'), 1, 'a non-admin coordinator can review requests');
    const reviewed = await one(db, "update leake_requests set status='valid', owner_id=$1 where id=$2 returning reviewed_at", [coordinator, request.id]);
    assert.ok(reviewed.reviewed_at, 'review time is recorded for time-to-confirmation');
    await db.query("insert into leake_request_notes(request_id,author_id,body) values ($1,$2,'Prefers mornings')", [request.id, coordinator]);

    await as(db, founderA);
    await assert.rejects(db.query('update leake_requests set need=$1 where id=$2', ['Too late to change this', request.id]), /before it is reviewed/);
    assert.equal(await count(db, 'leake_request_notes'), 0, 'coordinator notes stay private');
    const withdrawn = await one(db, "update leake_requests set status='closed', close_reason='withdrawn' where id=$1 returning status", [request.id]);
    assert.equal(withdrawn.status, 'closed');
    await assert.rejects(db.query("update leake_requests set close_reason='invalid' where id=$1",[request.id]),/closure reason/);
    await assert.rejects(db.query('delete from leake_requests where id=$1', [request.id]), /permission denied/);

    await db.exec('reset role; set role anon');
    await assert.rejects(db.query('select * from leake_requests'), /permission denied/);
  } finally { await db.close(); }
});

test('offers are verified by coordinators, consent comes from both sides, and capacity is never double-booked', async () => {
  const db = await database();
  try {
    await as(db, provider);
    await db.query("insert into leake_profiles(user_id,kind,display_name) values ($1,'provider','Example Hub')", [provider]);
    await db.query("insert into leake_contacts(user_id,email) values ($1,'hub@example.invalid')", [provider]);
    await assert.rejects(db.query("insert into leake_offers(provider_id,category,title,verified_at) values ($1,'workspace','Hot desk',now())", [provider]), /permission denied/);
    const offer = await one(db, "insert into leake_offers(provider_id,category,title,location,status) values ($1,'workspace','Hot desk','Addis Ababa','published') returning id", [provider]);
    await assert.rejects(db.query('update leake_offers set verified_at=now() where id=$1', [offer.id]), /only a coordinator/);
    const slot = await one(db, "insert into leake_slots(offer_id,starts_at,ends_at,capacity) values ($1,'2027-01-12 09:00+03','2027-01-12 17:00+03',1) returning id", [offer.id]);

    await as(db, founderB);
    assert.equal(await count(db, 'leake_offers'), 0, 'unverified offers are not listed');

    await as(db, coordinator);
    await db.query('update leake_offers set verified_at=now() where id=$1', [offer.id]);
    await db.query("update leake_offers set status='paused' where id=$1",[offer.id]);
    await as(db,provider);await db.query("update leake_offers set status='published' where id=$1",[offer.id]);
    assert.equal((await one(db,'select verified_at from leake_offers where id=$1',[offer.id])).verified_at,null,'republishing cannot bypass coordinator pause');
    await as(db,coordinator);await db.query('update leake_offers set verified_at=now() where id=$1',[offer.id]);

    const requests = {};
    for (const [founder, email] of [[founderA, 'a@example.invalid'], [founderB, 'b@example.invalid']]) {
      await as(db, founder);
      await db.query("insert into leake_profiles(user_id,kind,display_name) values ($1,'startup',$2)", [founder, `Startup ${email[0].toUpperCase()}`]);
      await db.query('insert into leake_contacts(user_id,email) values ($1,$2)', [founder, email]);
      assert.equal(await count(db, 'leake_offers'), 1, 'verified, published offers are listed to members');
      requests[founder] = (await newRequest(db, founder)).id;
    }
    assert.equal(await count(db, 'leake_contacts'), 1, 'members see only their own contact details');

    await as(db, coordinator);
    const intros = {};
    for (const founder of [founderA, founderB]) {
      await db.query("update leake_requests set status='valid' where id=$1", [requests[founder]]);
      intros[founder] = (await one(db, "insert into leake_introductions(request_id,slot_id,summary,proposed_by) values ($1,$2,'Two founders need a desk next week',$3) returning id", [requests[founder], slot.id, coordinator])).id;
    }
    assert.equal((await one(db, 'select status from leake_requests where id=$1', [requests[founderA]])).status, 'proposed');

    await as(db, founderA);
    assert.equal(await count(db, 'leake_introductions'), 1, 'a founder sees only their own introductions');
    assert.equal((await db.query('select * from leake_introduction_contacts($1)', [intros[founderA]])).rows.length, 0, 'no contact details before both accept');
    await assert.rejects(db.query('update leake_introductions set provider_consent=true where id=$1', [intros[founderA]]), /only the provider/);
    await db.query('update leake_introductions set founder_consent=true where id=$1', [intros[founderA]]);
    await assert.rejects(db.query('update leake_introductions set founder_consent=false where id=$1', [intros[founderA]]), /once/);

    await as(db, provider);
    assert.equal(await count(db, 'leake_requests'), 0, 'providers never read requests directly');
    assert.equal(await count(db, 'leake_introductions'), 2, 'providers see introductions for their own slots');
    await assert.rejects(db.query('update leake_introductions set founder_consent=true where id=$1', [intros[founderB]]), /only the founder/);
    for (const founder of [founderA, founderB]) await db.query('update leake_introductions set provider_consent=true where id=$1', [intros[founder]]);
    await as(db, founderB);
    await db.query('update leake_introductions set founder_consent=true where id=$1', [intros[founderB]]);

    await as(db, founderA);
    const contacts = await one(db, 'select * from leake_introduction_contacts($1)', [intros[founderA]]);
    assert.deepEqual([contacts.founder_email, contacts.provider_email], ['a@example.invalid', 'hub@example.invalid']);
    await assert.rejects(db.query('insert into leake_bookings(introduction_id,slot_id,request_id) values ($1,$2,$3)', [intros[founderA], slot.id, requests[founderA]]), /row-level security/);
    await as(db, founderB);
    assert.equal((await db.query('select * from leake_introduction_contacts($1)', [intros[founderA]])).rows.length, 0, 'a third party gets nothing');

    await as(db, provider);
    const bookingA = await one(db, 'insert into leake_bookings(introduction_id,slot_id,request_id) values ($1,$2,$3) returning id', [intros[founderA], slot.id, requests[founderA]]);
    await assert.rejects(db.query('insert into leake_bookings(introduction_id,slot_id,request_id) values ($1,$2,$3)', [intros[founderB], slot.id, requests[founderB]]), /slot is full/);
    await assert.rejects(db.query('insert into leake_bookings(introduction_id,slot_id,request_id) values ($1,$2,$3)', [intros[founderB], slot.id, requests[founderA]]), /does not match|duplicate key/);
    await db.query("update leake_bookings set status='cancelled' where id=$1", [bookingA.id]);
    const bookingB = await one(db, 'insert into leake_bookings(introduction_id,slot_id,request_id) values ($1,$2,$3) returning id', [intros[founderB], slot.id, requests[founderB]]);
    await assert.rejects(db.query("update leake_bookings set status='confirmed' where id=$1", [bookingA.id]), /slot is full|both sides accepted/);
    await assert.rejects(db.query("update leake_bookings set status='used' where id=$1", [bookingB.id]), /check constraint/);
    await db.query("update leake_bookings set status='used', used_on='2027-01-12', evidence='Signed in at reception' where id=$1", [bookingB.id]);

    await as(db, founderB);
    await assert.rejects(db.query("update leake_bookings set status='no_show' where id=$1", [bookingB.id]), /only the provider or a coordinator/);
    await db.query('update leake_bookings set founder_confirmed=true where id=$1', [bookingB.id]);

    await as(db, coordinator);
    const statuses = Object.fromEntries((await db.query('select founder_id,status from leake_requests')).rows.map(r => [r.founder_id, r.status]));
    assert.deepEqual(statuses, { [founderA]: 'valid', [founderB]: 'used' }, 'a cancellation releases the request for a replacement; use is recorded');

    // A replacement proposal cannot be booked until both sides accept it.
    await db.query("update leake_introductions set status='withdrawn' where id=$1", [intros[founderA]]);
    const slot2 = await one(db, "insert into leake_slots(offer_id,starts_at,ends_at) values ($1,'2027-01-13 09:00+03','2027-01-13 17:00+03') returning id", [offer.id]);
    const replacement = await one(db, "insert into leake_introductions(request_id,slot_id,summary,proposed_by) values ($1,$2,'Replacement desk the next day',$3) returning id", [requests[founderA], slot2.id, coordinator]);
    await assert.rejects(db.query('insert into leake_bookings(introduction_id,slot_id,request_id) values ($1,$2,$3)', [replacement.id, slot2.id, requests[founderA]]), /both sides accepted/);
  } finally { await db.close(); }
});


test('coordinator review RPC denies members and requires a reason before closing', async () => {
  const db=await database();
  try {
    await as(db,founderA);
    const r=await newRequest(db,founderA);
    await assert.rejects(db.query("select leake_review_request($1,'valid',null)",[r.id]), /coordinator required/);
    await as(db,provider);
    await assert.rejects(db.query("select leake_review_request($1,'valid',null)",[r.id]), /coordinator required/);
    await as(db,coordinator);
    await assert.rejects(db.query("select leake_review_request($1,'closed',null)",[r.id]), /close reason required/);
    await db.query("select leake_review_request($1,'valid',null)",[r.id]);
    assert.ok((await one(db,'select reviewed_at from leake_requests where id=$1',[r.id])).reviewed_at);
    await db.query("select leake_review_request($1,'closed','ineligible')",[r.id]);
    assert.equal((await one(db,'select close_reason from leake_requests where id=$1',[r.id])).close_reason,'ineligible');
    await assert.rejects(db.query("select leake_review_request($1,'valid',null)",[r.id]), /no longer reviewable/);
  } finally {await db.close();}
});

test('proposals reject unreviewed requests, unverified offers, category mismatch and past slots', async () => {
  const db=await database();
  try {
    await as(db,founderA); const r=await newRequest(db,founderA);
    await as(db,provider);
    const o=await one(db,"insert into leake_offers(provider_id,category,title,status) values ($1,'workspace','Example desk','published') returning id",[provider]);
    const slot=await one(db,"insert into leake_slots(offer_id,starts_at,ends_at) values ($1,'2099-01-01 09:00Z','2099-01-01 17:00Z') returning id",[o.id]);
    await as(db,coordinator);
    const propose=()=>db.query("insert into leake_introductions(request_id,slot_id,summary,proposed_by) values ($1,$2,'A safe provider summary',$3)",[r.id,slot.id,coordinator]);
    await assert.rejects(propose(), /review the request/);
    await db.query("select leake_review_request($1,'valid',null)",[r.id]);
    await assert.rejects(propose(), /eligible verified/);
    await db.query("update leake_offers set verified_at=now(),category='mentorship' where id=$1",[o.id]);
    await assert.rejects(propose(), /eligible verified/);
    await db.query("update leake_offers set category='workspace' where id=$1",[o.id]);
    await db.query("update leake_slots set starts_at='2020-01-01 09:00Z',ends_at='2020-01-01 17:00Z' where id=$1",[slot.id]);
    await assert.rejects(propose(), /eligible verified/);
    await db.query("update leake_slots set starts_at='2099-01-01 09:00Z',ends_at='2099-01-01 17:00Z' where id=$1",[slot.id]);
    await propose();
    await as(db,founderA);await db.query("update leake_requests set status='closed',close_reason='withdrawn' where id=$1",[r.id]);
    assert.equal((await one(db,'select status from leake_introductions where request_id=$1',[r.id])).status,'withdrawn');
  } finally {await db.close();}
});


test('open request limits are database-enforced and withdrawal frees a place',async()=>{
 const db=await database();try{
 await as(db,founderA);const r=await newRequest(db,founderA);await newRequest(db,founderA);await newRequest(db,founderA);
 await assert.rejects(newRequest(db,founderA),/at most three/);
 await db.query("update leake_requests set status='closed',close_reason='withdrawn' where id=$1",[r.id]);await newRequest(db,founderA);
 await as(db,founderB);await newRequest(db,founderB);
 }finally{await db.close();}
});

test('either introduction party can report privately, revoke consent access and block future proposals',async()=>{
 const db=await database();try{
 await as(db,founderA);const r=await newRequest(db,founderA);
 await as(db,provider);const o=await one(db,"insert into leake_offers(provider_id,category,title,status) values($1,'workspace','Example desk','published') returning id",[provider]);
 const s=await one(db,"insert into leake_slots(offer_id,starts_at,ends_at) values($1,'2099-01-01 09:00Z','2099-01-01 17:00Z') returning id",[o.id]);
 await as(db,coordinator);await db.query('update leake_offers set verified_at=now() where id=$1',[o.id]);await db.query("select leake_review_request($1,'valid',null)",[r.id]);
 const propose=()=>one(db,"insert into leake_introductions(request_id,slot_id,summary,proposed_by) values($1,$2,'Safe summary for provider',$3) returning id",[r.id,s.id,coordinator]);
 const intro=await propose();
 await as(db,founderB);await assert.rejects(db.query('select leake_report_introduction($1,$2)',[intro.id,'Unrelated member report']),/party required/);
 await as(db,provider);await db.query('select leake_report_introduction($1,$2)',[intro.id,'Unwanted repeated contact']);
 assert.equal(await count(db,'leake_introduction_reports'),0);
 await as(db,founderA);assert.equal(await count(db,'leake_introduction_reports'),0);
 assert.equal((await one(db,'select status from leake_requests where id=$1',[r.id])).status,'valid');
 assert.equal((await db.query('select * from leake_introduction_contacts($1)',[intro.id])).rows.length,0);
 await as(db,coordinator);assert.equal(await count(db,'leake_introduction_reports'),1);await assert.rejects(propose(),/blocked/);
 await as(db,founderA);await db.query('select leake_report_introduction($1,$2)',[intro.id,'I also want to report this']);
 await as(db,coordinator);assert.equal(await count(db,'leake_introduction_reports'),2);
 }finally{await db.close();}
});


test('pilot settings and costs are coordinator-only; expiry uses the cohort calendar and is idempotent',async()=>{
 const db=await database();try{
 await as(db,founderA);const r=await newRequest(db,founderA);
 assert.equal(await count(db,'leake_pilots'),0);assert.equal(await count(db,'leake_pilot_costs'),0);
 await assert.rejects(db.query('select leake_expire_introductions()'),/coordinator required/);
 await as(db,provider);const o=await one(db,"insert into leake_offers(provider_id,category,title,status) values($1,'workspace','Example desk','published') returning id",[provider]);
 const s=await one(db,"insert into leake_slots(offer_id,starts_at,ends_at) values($1,'2099-01-01 09:00Z','2099-01-01 17:00Z') returning id",[o.id]);
 await as(db,coordinator);await db.query('update leake_offers set verified_at=now() where id=$1',[o.id]);await db.query("select leake_review_request($1,'valid',null)",[r.id]);
 const intro=await one(db,"insert into leake_introductions(request_id,slot_id,summary,proposed_by) values($1,$2,'Safe summary for provider',$3) returning id",[r.id,s.id,coordinator]);
 const p=await one(db,'select id from leake_pilots where active');
 await db.query("insert into leake_pilot_costs(pilot_id,week_of,minutes,hourly_rate_etb,expense_etb,staff_in_kind) values($1,'2027-01-11',120,100,50,true)",[p.id]);
 assert.equal(await count(db,'leake_pilot_costs'),1);
 assert.equal((await one(db,"select leake_working_days('2027-01-06','2027-01-11',array['2027-01-07'::date]) as n")).n,2);
 await db.exec('reset role');await db.query("update leake_introductions set created_at=now()-interval '20 days' where id=$1",[intro.id]);
 await as(db,coordinator);assert.equal((await one(db,'select leake_expire_introductions() as n')).n,1);
 assert.equal((await one(db,'select leake_expire_introductions() as n')).n,0);
 assert.equal((await one(db,'select status from leake_requests where id=$1',[r.id])).status,'valid');
 await as(db,founderA);assert.equal(await count(db,'leake_pilot_costs'),0);
 await assert.rejects(db.query("insert into leake_pilot_costs(pilot_id,week_of,minutes,hourly_rate_etb) values($1,'2027-01-11',10,100)",[p.id]),/row-level security/);
 }finally{await db.close();}
});


test('credit referral terms are mandatory and reported progress stays private',async()=>{
 const db=await database();try{
 await as(db,provider);
 await assert.rejects(db.query("insert into leake_offers(provider_id,category,title,status) values($1,'credit_referral','Example credit','published')",[provider]),/leake_credit_terms/);
 const o=await one(db,"insert into leake_offers(provider_id,category,title,status,eligibility,external_url,credit_expires_on,approved_uses,card_required,outside_funding_required) values($1,'credit_referral','Example credit','published','Cohort founders','https://example.invalid/credit','2099-01-01','Development only',false,true) returning id",[provider]);
 await as(db,founderA);await assert.rejects(db.query("insert into leake_credit_referrals(offer_id,status) values($1,'applied')",[o.id]),/row-level security/);
 await as(db,coordinator);await db.query('update leake_offers set verified_at=now() where id=$1',[o.id]);
 await as(db,founderA);await db.query("insert into leake_credit_referrals(offer_id,status) values($1,'applied')",[o.id]);await db.query("update leake_credit_referrals set status='received' where offer_id=$1",[o.id]);
 await as(db,founderB);assert.equal(await count(db,'leake_credit_referrals'),0);
 await as(db,provider);assert.equal(await count(db,'leake_credit_referrals'),0);await db.query("update leake_offers set approved_uses='Testing only' where id=$1",[o.id]);
 assert.equal((await one(db,'select verified_at from leake_offers where id=$1',[o.id])).verified_at,null);
 await as(db,coordinator);assert.equal(await count(db,'leake_credit_referrals'),1);
 }finally{await db.close();}
});


test('legacy credit offers migrate without invented terms and lose verification',async()=>{
 const db=await database(async db=>{
 await db.query("insert into leake_offers(provider_id,category,title,status,verified_at) values($1,'credit_referral','Legacy program','published',now())",[provider]);
 });
 try{
 const o=await one(db,"select verified_at,approved_uses from leake_offers where title='Legacy program'");
 assert.equal(o.verified_at,null);assert.equal(o.approved_uses,null);
 }finally{await db.close();}
});

test('invitations require verified ownership and explicit consent, members can leave and owners revoke', async t=>{
 const db=await database(); t.after(()=>db.close());
 for(const [id,email] of [[founderA,'owner@example.invalid'],[founderB,'join@example.invalid'],[provider,'third@example.invalid']])
   await db.query('update auth.users set email=$2,email_confirmed_at=now() where id=$1',[id,email]);
 await as(db,founderA);
 await db.query("insert into leake_profiles(user_id,kind,display_name) values($1,'team','Owner')",[founderA]);
 const team=await one(db,"insert into leake_teams(name) values('Test team') returning id");
 const invite=()=>one(db,"insert into leake_team_invites(team_id,email) values($1,'join@example.invalid') returning id",[team.id]);
 const answer=(id,d)=>db.query('select leake_answer_invite($1,$2)',[id,d]);
 const first=await invite();
 await as(db,provider);
 await db.query("insert into leake_contacts(user_id,email) values($1,'join@example.invalid')",[provider]);
 assert.equal(await count(db,'leake_team_invites'),0);
 await assert.rejects(answer(first.id,'accept'),/unavailable/);
 await assert.rejects(db.query('insert into leake_team_members values($1,$2)',[team.id,provider]),/permission denied/);
 await assert.rejects(db.query("insert into leake_team_invites(team_id,email) values($1,'another@example.invalid')",[team.id]),/row-level security/);
 await as(db,founderB); await answer(first.id,'decline');
 assert.equal(await count(db,'leake_team_members'),0);
 await as(db,founderA); const next=await invite();
 await as(db,founderB); await answer(next.id,'accept');
 await assert.rejects(answer(next.id,'accept'),/unavailable/);
 await as(db,provider); await db.exec('delete from leake_team_members');
 assert.equal(await count(db,'leake_team_members'),1);
 await as(db,founderB); await db.exec('delete from leake_team_members');
 assert.equal(await count(db,'leake_team_members'),0);
 await as(db,founderA);const revoked=await invite();await answer(revoked.id,'revoke');
 await as(db,founderB);await assert.rejects(answer(revoked.id,'accept'),/unavailable/);
});

test('portfolio stays private until moderation and can be removed by its owner',async t=>{
 const db=await database();t.after(()=>db.close());
 await as(db,founderA);
 await db.query("insert into leake_profiles(user_id,kind,display_name) values($1,'startup','Test')",[founderA]);
 const item=await one(db,"insert into leake_portfolio(id,kind,caption) values(gen_random_uuid(),'screenshot','Test work') returning id");
 await db.exec('update leake_portfolio set approved=true');
 await as(db,founderB); assert.equal(await count(db,'leake_portfolio'),0);
 await as(db,coordinator);await db.exec('update leake_portfolio set approved=true');
 await as(db,founderB);assert.equal(await count(db,'leake_portfolio'),1);
 assert.equal((await one(db,'select leake_remove_work($1) as removed',[item.id])).removed,false);
 await as(db,founderA);await db.query('select leake_remove_work($1)',[item.id]);
 assert.equal(await count(db,'leake_portfolio'),0);
});

test('outbox checks consent again, leases once, and skips withdrawn or cancelled work',async t=>{
 const db=await database();t.after(()=>db.close());
 await db.exec("update auth.users set email=id::text||'@example.invalid',email_confirmed_at=now()");
 const claim=async()=>{
   await db.exec('reset role; set role service_role');
   return (await db.query('select * from leake_claim_mail()')).rows;
 };
 await as(db,founderA);
 const r=await newRequest(db,founderA);
 await db.query("insert into leake_contacts(user_id,email) values($1,'contact@example.invalid')",[founderA]);
 await assert.rejects(db.query('select * from leake_claim_mail()'),/permission denied/);
 await as(db,provider);
 const o=await one(db,"insert into leake_offers(provider_id,category,title,status) values($1,'workspace','Test desk','published') returning id",[provider]);
 const slot=await one(db,"insert into leake_slots(offer_id,starts_at,ends_at) values($1,now()+interval '1 day',now()+interval '2 days') returning id",[o.id]);
 await as(db,coordinator);
 await db.query('update leake_offers set verified_at=now() where id=$1',[o.id]);
 await db.query("select leake_review_request($1,'valid',null)",[r.id]);
 const propose=()=>one(db,"insert into leake_introductions(request_id,slot_id,summary,proposed_by) values($1,$2,'This summary stays private',$3) returning id",[r.id,slot.id,coordinator]);
 const intro=await propose();
 const jobs=await claim();
 assert.equal(jobs.length,2);assert.ok(jobs.every(j=>j.contact==null));
 assert.equal((await claim()).length,0);
 for(const j of jobs)await db.query('select leake_finish_mail($1,$2)',[j.job,j.token]);
 await as(db,founderA);await db.query('update leake_introductions set founder_consent=true');
 assert.equal((await claim()).length,0);
 await as(db,provider);await db.query('update leake_introductions set provider_consent=true');
 const accepted=await claim();
 assert.equal(accepted.length,2);assert.equal(accepted.find(j=>j.audience==='provider').contact,'contact@example.invalid');
 await as(db,provider);
 await db.query('insert into leake_bookings(introduction_id,request_id,slot_id) values($1,$2,$3)',[intro.id,r.id,slot.id]);
 await db.query("update leake_bookings set status='cancelled'");
 await db.exec("reset role; update leake_private.outbox set due_at=now()");
 assert.deepEqual(await claim(),[]);
 await as(db,coordinator);await propose();
 await as(db,provider);await db.query("update leake_introductions set provider_consent=false where status='proposed'");
 const declined=await claim();assert.equal(declined.length,2);assert.ok(declined.every(j=>j.event_type==='declined'&&!j.contact));
});
