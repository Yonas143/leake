-- Coordinator mutations are transactional and run with the caller's RLS permissions.
create function public.leake_review_request(req uuid, decision text, reason text default null)
returns void language plpgsql set search_path = '' as $$
begin
  if not public.leake_is_operator() then raise exception 'coordinator required' using errcode='42501'; end if;
  perform 1 from public.leake_requests where id=req and status in ('submitted','valid','proposed') for update;
  if not found then raise exception 'request is no longer reviewable'; end if;
  if decision='valid' and exists(select 1 from public.leake_requests where id=req and status='proposed') then raise exception 'withdraw the introduction before re-review'; end if;
  if decision not in ('valid','closed') then raise exception 'invalid decision'; end if;
  if decision='closed' and (reason is null or reason not in ('invalid','ineligible','unavailable','cancelled','no_show','expired')) then raise exception 'close reason required'; end if;
  if decision='closed' then
    update public.leake_introductions set status='withdrawn' where request_id=req and status in ('proposed','accepted');
  end if;
  update public.leake_requests set status=decision, close_reason=case when decision='closed' then reason else null end,
    reviewed_at=coalesce(reviewed_at,now()) where id=req;
end $$;

create function public.leake_proposal_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare r public.leake_requests%rowtype; s public.leake_slots%rowtype; o public.leake_offers%rowtype;
begin
  select * into r from public.leake_requests where id=new.request_id for update;
  select * into s from public.leake_slots where id=new.slot_id for update;
  select * into o from public.leake_offers where id=s.offer_id;
  if r.status is distinct from 'valid' or r.reviewed_at is null then raise exception 'review the request first'; end if;
  if o.status is distinct from 'published' or o.verified_at is null or s.status is distinct from 'open'
     or s.ends_at <= now() or o.category is distinct from r.category then raise exception 'choose an eligible verified future slot'; end if;
  if (select count(*) from public.leake_bookings where slot_id=s.id and status in ('confirmed','used','no_show')) >= s.capacity then
    raise exception 'this slot is full';
  end if;
  if o.provider_id=r.founder_id then raise exception 'cannot introduce a founder to their own offer'; end if;
  return new;
end $$;
create trigger leake_proposal_guard before insert on public.leake_introductions for each row execute function public.leake_proposal_guard();
revoke all on function public.leake_review_request(uuid,text,text) from public,anon;
grant execute on function public.leake_review_request(uuid,text,text) to authenticated;
revoke all on function public.leake_proposal_guard() from public,anon,authenticated;

-- Any material provider edit needs a fresh review, including links and access/cost terms.
create or replace function public.leake_offers_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if public.leake_is_client() and not public.leake_is_operator() then
    if tg_op='INSERT' then new.verified_at:=null;
    elsif new.verified_at is distinct from old.verified_at then
      raise exception 'only a coordinator can verify an offer' using errcode='42501';
    elsif (new.category,new.title,new.description,new.location,new.eligibility,new.accessibility,new.cancellation_terms,new.cost_note,new.external_url)
      is distinct from (old.category,old.title,old.description,old.location,old.eligibility,old.accessibility,old.cancellation_terms,old.cost_note,old.external_url) then new.verified_at:=null;
    end if;
  end if;
  return new;
end $$;
