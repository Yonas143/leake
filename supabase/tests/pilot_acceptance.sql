-- Execute the whole file in one privileged test session, outside the migration ledger.
-- Check for external hooks on auth.users and pilot tables before running on a hosted database.
-- There are no passwords, network calls, global expiry sweeps or user-supplied IDs.
begin;
set local lock_timeout = '3s';
set local statement_timeout = '30s';

do $acceptance$
declare
  a uuid := gen_random_uuid();
  b uuid := gen_random_uuid();
  hub uuid := gen_random_uuid();
  operator_id uuid := gen_random_uuid();
  ra uuid; rb uuid; offer uuid; slot uuid; ia uuid; ib uuid; booking uuid;
  actor uuid;
begin
  if (select count(*) from public.leake_pilots where active) <> 1 then
    raise exception 'expected exactly one active pilot';
  end if;
  foreach actor in array array[a,b,hub,operator_id] loop
    insert into auth.users(id,email,email_confirmed_at) values(actor,actor::text || '@example.invalid',now());
  end loop;
  insert into public.leake_coordinators(user_id) values(operator_id);
  set local role authenticated;
  foreach actor in array array[a,b,hub] loop
    perform set_config('request.jwt.claim.sub',actor::text,true);
    perform set_config('request.jwt.claims',jsonb_build_object('sub',actor,'role','authenticated','is_anonymous',false)::text,true);
    if auth.uid() is distinct from actor or public.leake_is_operator() then raise exception 'unexpected actor'; end if;
    insert into public.leake_contacts(user_id,email) values(actor,actor::text || '@example.invalid');
    if actor = a then
      insert into public.leake_requests(founder_id,category,need)
        values(a,'workspace','One desk next week') returning id into ra;
      update public.leake_requests set need='A desk on Monday' where id=ra;
      if not exists(select from public.leake_requests where id=ra and need='A desk on Monday') then
        raise exception 'founder correction was not persisted';
      end if;
    else
      if exists(select from public.leake_requests where id=ra) then raise exception 'private request exposed'; end if;
      update public.leake_requests set need='Unrelated member edit' where id=ra;
      if found then raise exception 'cross-account change allowed'; end if;
      if actor = b then
        insert into public.leake_requests(founder_id,category,need)
          values(b,'workspace','A desk this week') returning id into rb;
      else
        insert into public.leake_offers(provider_id,category,title,status)
          values(hub,'workspace','Synthetic desk','published') returning id into offer;
        insert into public.leake_slots(offer_id,starts_at,ends_at,capacity)
          values(offer,now()+interval '7 days',now()+interval '7 days 1 hour',1) returning id into slot;
      end if;
    end if;
  end loop;

  perform set_config('request.jwt.claim.sub',operator_id::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',operator_id,'role','authenticated')::text,true);
  if not public.leake_is_operator() or exists(select from public.leake_admins where user_id=operator_id)
    then raise exception 'wrong coordinator role'; end if;
  if exists(select from public.leake_contacts where user_id in (a,b,hub))
    then raise exception 'contacts visible to coordinator'; end if;
  update public.leake_offers set verified_at=now() where id=offer;
  perform public.leake_review_request(ra,'valid',null);
  perform public.leake_review_request(rb,'valid',null);
  insert into public.leake_request_notes(request_id,author_id,body) values(ra,operator_id,'Synthetic private note');
  insert into public.leake_introductions(request_id,slot_id,summary,proposed_by)
    values(ra,slot,'Synthetic proposal',operator_id) returning id into ia;
  begin
    update public.leake_introductions set founder_consent=true where id=ia;
    raise exception 'coordinator answered for a founder';
  exception when insufficient_privilege then null; end;
  begin
    update public.leake_introductions set provider_consent=true where id=ia;
    raise exception 'coordinator answered for a provider';
  exception when insufficient_privilege then null; end;
  begin
    update public.leake_introductions set status='accepted' where id=ia;
    raise exception 'coordinator manually accepted an introduction';
  exception when insufficient_privilege then null; end;
  update public.leake_introductions set status='expired' where id=ia;
  if not exists(select from public.leake_requests where id=ra and status='valid') then raise exception 'expiry did not release request'; end if;
  insert into public.leake_introductions(request_id,slot_id,summary,proposed_by)
    values(ra,slot,'Synthetic second proposal',operator_id) returning id into ia;
  perform set_config('request.jwt.claim.sub',a::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',a,'role','authenticated')::text,true);
  update public.leake_introductions set founder_consent=false where id=ia;
  if not exists(select from public.leake_requests where id=ra and status='valid') then raise exception 'decline did not release request'; end if;

  perform set_config('request.jwt.claim.sub',operator_id::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',operator_id,'role','authenticated')::text,true);
  insert into public.leake_introductions(request_id,slot_id,summary,proposed_by)
    values(ra,slot,'Synthetic replacement',operator_id) returning id into ia;
  insert into public.leake_introductions(request_id,slot_id,summary,proposed_by)
    values(rb,slot,'Synthetic second founder',operator_id) returning id into ib;

  foreach actor in array array[a,b] loop
    perform set_config('request.jwt.claim.sub',actor::text,true);
    perform set_config('request.jwt.claims',jsonb_build_object('sub',actor,'role','authenticated')::text,true);
    if exists(select from public.leake_request_notes where request_id=ra) then raise exception 'private note exposed'; end if;
    if (select count(*) from public.leake_introductions where id in (ia,ib)) <> 1 then raise exception 'wrong introductions visible'; end if;
    update public.leake_introductions set founder_consent=true where id=case when actor=a then ia else ib end;
    if exists(select from public.leake_introduction_contacts(case when actor=a then ia else ib end))
      then raise exception 'contact details appeared after single consent'; end if;
  end loop;

  perform set_config('request.jwt.claim.sub',hub::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',hub,'role','authenticated')::text,true);
  if exists(select from public.leake_requests where id in (ra,rb)) then raise exception 'provider read private requests'; end if;
  update public.leake_introductions set provider_consent=true where id in (ia,ib);
  if not exists(select from public.leake_introduction_contacts(ia) where founder_email=a::text||'@example.invalid')
    then raise exception 'mutual consent did not share the correct contact'; end if;
  insert into public.leake_bookings(introduction_id,slot_id,request_id) values(ia,slot,ra) returning id into booking;
  begin
    insert into public.leake_bookings(introduction_id,slot_id,request_id) values(ib,slot,rb);
    raise exception 'overbooking allowed';
  exception when check_violation then
    if sqlerrm <> 'this slot is full' then raise; end if;
  end;
  update public.leake_bookings set status='cancelled' where id=booking;
  if exists(select from public.leake_introduction_contacts(ia)) then raise exception 'contact exposed after cancellation'; end if;
  insert into public.leake_bookings(introduction_id,slot_id,request_id) values(ib,slot,rb);

  perform set_config('request.jwt.claim.sub',operator_id::text,true);
  perform set_config('request.jwt.claims',jsonb_build_object('sub',operator_id,'role','authenticated')::text,true);
  if not exists(select from public.leake_requests where id=ra and status='valid') then raise exception 'cancel did not release request'; end if;
  if exists(select from public.leake_introduction_contacts(ib)) then raise exception 'coordinator read accepted contacts'; end if;
  reset role;

  -- Exercise scoped removal of just the synthetic cancelled case, leaving the second case intact.
  delete from public.leake_bookings where id=booking and request_id=ra and status='cancelled';
  delete from public.leake_requests where id=ra and founder_id=a;
  delete from public.leake_contacts where user_id=a;
  if exists(select from public.leake_contacts where user_id=a)
    or exists(select from public.leake_request_notes where request_id=ra)
    or exists(select from public.leake_introductions where request_id=ra)
    or exists(select from public.leake_requests where id=ra)
    or not exists(select from public.leake_bookings where request_id=rb and status='confirmed')
    then raise exception 'scoped removal check failed'; end if;
end $acceptance$;
rollback;
