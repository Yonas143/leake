create table public.leake_introduction_reports (
 id uuid primary key default gen_random_uuid(),
 introduction_id uuid not null references public.leake_introductions(id) on delete cascade,
 reporter_id uuid not null references auth.users(id) on delete cascade,
 reported_id uuid not null references auth.users(id) on delete cascade,
 reason text not null check(char_length(btrim(reason)) between 10 and 2000),
 created_at timestamptz not null default now(),
 unique(introduction_id,reporter_id)
);
alter table public.leake_introduction_reports enable row level security;
revoke all on public.leake_introduction_reports from anon,authenticated;
grant select on public.leake_introduction_reports to authenticated;
create policy leake_reports_operator_read on public.leake_introduction_reports for select to authenticated using ((select public.leake_is_operator()));
create table public.leake_member_blocks (
 blocker_id uuid not null references auth.users(id) on delete cascade,
 blocked_id uuid not null references auth.users(id) on delete cascade,
 created_at timestamptz not null default now(), primary key(blocker_id,blocked_id), check(blocker_id<>blocked_id)
);
alter table public.leake_member_blocks enable row level security;
revoke all on public.leake_member_blocks from anon,authenticated;
grant select on public.leake_member_blocks to authenticated;
create policy leake_blocks_operator_read on public.leake_member_blocks for select to authenticated using ((select public.leake_is_operator()));

create function public.leake_report_introduction(intro uuid, detail text) returns void
language plpgsql security definer set search_path='' as $$
declare founder uuid; provider uuid; caller uuid := (select auth.uid()); other uuid;
begin
 select r.founder_id,o.provider_id into founder,provider from public.leake_introductions i
 join public.leake_requests r on r.id=i.request_id join public.leake_slots s on s.id=i.slot_id
 join public.leake_offers o on o.id=s.offer_id where i.id=intro for update of i;
 if caller is null or caller not in (founder,provider) or founder is null then raise exception 'introduction party required' using errcode='42501'; end if;
 other:=case when caller=founder then provider else founder end;
 insert into public.leake_introduction_reports(introduction_id,reporter_id,reported_id,reason) values(intro,caller,other,detail);
 insert into public.leake_member_blocks(blocker_id,blocked_id) values(caller,other) on conflict do nothing;
 -- Revoke pending/accepted introductions between the pair, not historical booked-use records.
 update public.leake_introductions i set status='withdrawn'
 from public.leake_requests r,public.leake_slots s,public.leake_offers o
 where r.id=i.request_id and s.id=i.slot_id and o.id=s.offer_id and i.status in ('proposed','accepted')
 and ((r.founder_id=caller and o.provider_id=other) or (r.founder_id=other and o.provider_id=caller));
end $$;
create function public.leake_safety_proposal_guard() returns trigger
language plpgsql security definer set search_path='' as $$
declare founder uuid; provider uuid;
begin
 select founder_id into founder from public.leake_requests where id=new.request_id;
 select o.provider_id into provider from public.leake_slots s join public.leake_offers o on o.id=s.offer_id where s.id=new.slot_id;
 if exists(select 1 from public.leake_member_blocks where (blocker_id=founder and blocked_id=provider) or (blocker_id=provider and blocked_id=founder)) then
 raise exception 'this introduction is blocked' using errcode='42501'; end if;
 return new;
end $$;
create trigger leake_safety_proposal_guard before insert on public.leake_introductions for each row execute function public.leake_safety_proposal_guard();
create function public.leake_limit_open_requests() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if tg_op='UPDATE' and old.status not in ('closed','used') then return new; end if;
 if new.status in ('closed','used') then return new; end if;
 -- Serialize per founder so concurrent inserts cannot evade the limit.
 perform 1 from auth.users where id=new.founder_id for update;
 if (select count(*) from public.leake_requests where founder_id=new.founder_id and status not in ('closed','used') and id<>new.id)>=3 then
 raise exception 'You can have at most three open requests. Close or finish one first.' using errcode='23514'; end if;
 return new;
end $$;
create trigger leake_limit_open_requests before insert or update of status on public.leake_requests for each row execute function public.leake_limit_open_requests();
revoke all on function public.leake_report_introduction(uuid,text) from public,anon;
grant execute on function public.leake_report_introduction(uuid,text) to authenticated;
revoke all on function public.leake_safety_proposal_guard(),public.leake_limit_open_requests() from public,anon,authenticated;
