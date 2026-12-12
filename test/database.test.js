import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const owner = '00000000-0000-4000-8000-000000000001';
const other = '00000000-0000-4000-8000-000000000002';
const admin = '00000000-0000-4000-8000-000000000003';
async function database() {
  const db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
    grant usage on schema auth to authenticated, anon;
    grant execute on all functions in schema auth to authenticated, anon;
    insert into auth.users values ('${owner}'), ('${other}'), ('${admin}');
  `);
  await db.exec(await readFile(new URL('../supabase/migrations/20261212225238_leake_private_submissions.sql', import.meta.url), 'utf8'));
  await db.query('insert into leake_admins(user_id) values ($1)', [admin]);
  return db;
}
async function asUser(db, id, anonymous = false) {
  await db.exec('reset role');
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [id]);
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ is_anonymous: anonymous })]);
  await db.exec('set role authenticated');
}
test('database isolates members, prevents privilege escalation, and permits admin review', async () => {
  const db = await database();
  try {
    await asUser(db, owner);
    const insert = await db.query("insert into leake_submissions(user_id,kind,title,message) values ($1,'waitlist','First startup','A fictional submission for tests') returning id,status", [owner]);
    const id = insert.rows[0].id;
    assert.equal(insert.rows[0].status, 'new');
    await assert.rejects(db.query("insert into leake_submissions(user_id,kind,title,message) values ($1,'waitlist','Forged owner','Must never be allowed')", [other]), /row-level security/);
    await assert.rejects(db.query("insert into leake_submissions(user_id,kind,title,message,status) values ($1,'waitlist','Bad status','Must never be accepted','accepted')", [owner]), /permission denied/);
    await assert.rejects(db.query('insert into leake_admins(user_id) values ($1)', [owner]), /permission denied/);
    const changed = await db.query("update leake_submissions set status='accepted' where id=$1 returning id", [id]);
    assert.equal(changed.rows.length, 0);
    await asUser(db, other);
    assert.equal((await db.query('select * from leake_submissions')).rows.length, 0);
    assert.equal((await db.query('select * from leake_admins')).rows.length, 0);
    await asUser(db, admin);
    assert.equal((await db.query('select * from leake_submissions')).rows.length, 1);
    assert.equal((await db.query("update leake_submissions set status='reviewing' where id=$1 returning status", [id])).rows[0].status, 'reviewing');
    await assert.rejects(db.query('update leake_submissions set user_id=$1 where id=$2', [admin, id]), /permission denied/);
    await assert.rejects(db.query('delete from leake_submissions where id=$1', [id]), /permission denied/);
    await asUser(db, owner);
    assert.equal((await db.query('select status from leake_submissions')).rows[0].status, 'reviewing');
    await asUser(db, owner, true);
    await assert.rejects(db.query("insert into leake_submissions(user_id,kind,title,message) values ($1,'waitlist','Anonymous','Must not be allowed here')", [owner]), /row-level security/);
    await db.exec('reset role; set role anon');
    await assert.rejects(db.query('select * from leake_submissions'), /permission denied/);
  } finally { await db.close(); }
});
test('database rejects malformed and oversized submission data', async () => {
  const db = await database();
  try {
    await asUser(db, owner);
    for (const [kind,title,message] of [['invalid','Valid title','Long enough details'],['team','x','Long enough details'],['team','Valid title','short'],['team','Valid title','x'.repeat(5001)]]) {
      await assert.rejects(db.query('insert into leake_submissions(user_id,kind,title,message) values ($1,$2,$3,$4)', [owner,kind,title,message]), /check constraint/);
    }
  } finally { await db.close(); }
});
