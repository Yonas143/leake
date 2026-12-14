-- One active cohort at a time; completed cohorts retain their own settings and request evidence.
create table public.leake_pilots (
 id uuid primary key default gen_random_uuid(), name text not null check(char_length(btrim(name)) between 2 and 120),
 active boolean not null default false, starts_on date not null, days integer not null check(days between 1 and 366),
 invited_teams integer not null check(invited_teams between 0 and 10000), target_uses integer not null check(target_uses between 1 and 10000),
 target_teams integer not null check(target_teams between 1 and 10000), target_median_days integer not null check(target_median_days between 0 and 366),
 stalled_after_days integer not null default 3 check(stalled_after_days between 1 and 60), minimum_slots integer not null default 5 check(minimum_slots between 1 and 10000),
 baseline_days numeric check(baseline_days between 0 and 366), expiry_days integer not null default 3 check(expiry_days between 1 and 30),
 holidays date[] not null default '{}', calendar_source text check(char_length(calendar_source)<=1000),
 check(cardinality(holidays)<=100), check(cardinality(holidays)=0 or (calendar_source is not null and char_length(btrim(calendar_source))>0))
);
create unique index leake_one_active_pilot on public.leake_pilots(active) where active;
alter table public.leake_pilots enable row level security;
revoke all on public.leake_pilots from anon,authenticated;
grant select,insert,update on public.leake_pilots to authenticated;
create policy leake_pilots_operator on public.leake_pilots for all to authenticated using ((select public.leake_is_operator())) with check ((select public.leake_is_operator()));
insert into public.leake_pilots(name,active,starts_on,days,invited_teams,target_uses,target_teams,target_median_days)
 values('First pilot — confirm settings before launch',true,'2027-01-11',30,10,5,3,3);
create function public.leake_active_pilot() returns uuid language sql stable security definer set search_path='' as $$
 select id from public.leake_pilots where active
$$;
alter table public.leake_requests add column pilot_id uuid references public.leake_pilots(id) default public.leake_active_pilot();
update public.leake_requests set pilot_id=public.leake_active_pilot() where pilot_id is null;
alter table public.leake_requests alter column pilot_id set not null;
create index leake_requests_pilot_idx on public.leake_requests(pilot_id);
create table public.leake_pilot_costs (
 id uuid primary key default gen_random_uuid(), pilot_id uuid not null references public.leake_pilots(id),
 author_id uuid not null default auth.uid() references auth.users(id), week_of date not null,
 minutes integer not null check(minutes between 0 and 10080), hourly_rate_etb numeric not null check(hourly_rate_etb between 0 and 1000000),
 expense_etb numeric not null default 0 check(expense_etb between 0 and 100000000), staff_in_kind boolean not null default false,
 note text check(char_length(note)<=500), created_at timestamptz not null default now()
);
alter table public.leake_pilot_costs enable row level security;
revoke all on public.leake_pilot_costs from anon,authenticated;
grant select,insert(pilot_id,week_of,minutes,hourly_rate_etb,expense_etb,staff_in_kind,note) on public.leake_pilot_costs to authenticated;
create policy leake_costs_operator_read on public.leake_pilot_costs for select to authenticated using ((select public.leake_is_operator()));
create policy leake_costs_operator_insert on public.leake_pilot_costs for insert to authenticated with check ((select public.leake_is_operator()) and author_id=(select auth.uid()));

create function public.leake_working_days(first_day date,last_day date,holidays date[]) returns integer
language sql immutable set search_path='' as $$
 select count(*)::integer from generate_series(1,greatest(last_day-first_day,0)) g
 where extract(isodow from first_day+g)<6 and not ((first_day+g)=any(coalesce(holidays,'{}')))
$$;
create function public.leake_expire_introductions() returns integer
language plpgsql set search_path='' as $$
declare n integer;
begin
 if not public.leake_is_operator() then raise exception 'coordinator required' using errcode='42501'; end if;
 update public.leake_introductions i set status='expired' from public.leake_requests r,public.leake_pilots p
 where r.id=i.request_id and p.id=r.pilot_id and p.active and i.status='proposed'
 and public.leake_working_days((i.created_at at time zone 'Africa/Addis_Ababa')::date,(now() at time zone 'Africa/Addis_Ababa')::date,p.holidays)>=p.expiry_days;
 get diagnostics n=row_count; return n;
end $$;
revoke all on function public.leake_active_pilot(),public.leake_working_days(date,date,date[]),public.leake_expire_introductions() from public,anon;
grant execute on function public.leake_active_pilot(),public.leake_working_days(date,date,date[]),public.leake_expire_introductions() to authenticated;

-- A cancelled booking must release its accepted introduction too, so a replacement is possible.
create function public.leake_cancelled_introduction_sync() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.status='cancelled' and old.status is distinct from new.status then
   update public.leake_introductions set status='withdrawn' where id=new.introduction_id and status='accepted';
 end if;
 return null;
end $$;
create trigger leake_cancelled_introduction_sync after update on public.leake_bookings for each row execute function public.leake_cancelled_introduction_sync();
revoke all on function public.leake_cancelled_introduction_sync() from public,anon,authenticated;
