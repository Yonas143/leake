-- One named team per owner. Pending invitations are visible only to that owner and
-- the user who controls the invited address. Profile contact fields confer no access.
create table public.leake_teams (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid unique not null default auth.uid() references auth.users on delete cascade,
  name text not null check (length(btrim(name)) between 2 and 100)
);
create table public.leake_team_invites (
  id uuid primary key default gen_random_uuid(),
  team_id uuid not null references public.leake_teams on delete cascade,
  email text not null check (email = lower(btrim(email)) and length(email)<=254 and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'),
  created_at timestamptz not null default now(),
  unique(team_id,email)
);
create table public.leake_team_members (
  team_id uuid not null references public.leake_teams on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  primary key(team_id,user_id)
);
create index leake_team_members_user on public.leake_team_members(user_id);
alter table public.leake_teams enable row level security;
alter table public.leake_team_invites enable row level security;
alter table public.leake_team_members enable row level security;
revoke all on public.leake_teams, public.leake_team_invites, public.leake_team_members from public,anon,authenticated;
grant select,insert(name),update(name) on public.leake_teams to authenticated;
grant select,insert(team_id,email) on public.leake_team_invites to authenticated;
grant select,delete on public.leake_team_members to authenticated;
create policy team_read on public.leake_teams for select to authenticated using
 (coalesce((auth.jwt()->>'is_anonymous')::boolean,false) is false);
create policy team_create on public.leake_teams for insert to authenticated with check
 (owner_id=(select auth.uid()) and exists(select 1 from public.leake_profiles where user_id=owner_id));
create policy team_edit on public.leake_teams for update to authenticated
 using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
create function public.leake_verified_email() returns text language sql stable security definer set search_path='' as $$
  select lower(email) from auth.users where id=auth.uid() and email_confirmed_at is not null
$$;
create policy invite_read on public.leake_team_invites for select to authenticated using
 (exists(select 1 from public.leake_teams t where t.id=team_id and t.owner_id=(select auth.uid()))
  or (email=(select public.leake_verified_email()) and created_at>now()-interval '14 days'));
create policy invite_create on public.leake_team_invites for insert to authenticated with check
 (email<>(select public.leake_verified_email()) and exists(select 1 from public.leake_teams t where t.id=team_id and t.owner_id=(select auth.uid())));
create policy roster_read on public.leake_team_members for select to authenticated using
 (coalesce((auth.jwt()->>'is_anonymous')::boolean,false) is false);
create policy roster_leave on public.leake_team_members for delete to authenticated using(user_id=(select auth.uid()));

create function public.leake_answer_invite(invite uuid, decision text) returns void
language plpgsql security definer set search_path='' as $$
declare item public.leake_team_invites%rowtype;
begin
  select * into item from public.leake_team_invites where id=invite for update;
  if not found or auth.uid() is null or decision is null then raise exception 'invitation unavailable'; end if;
  if decision='revoke' then
    if not exists(select 1 from public.leake_teams where id=item.team_id and owner_id=auth.uid()) then raise exception 'invitation unavailable'; end if;
  elsif decision in ('accept','decline') and item.email=public.leake_verified_email()
    and item.created_at>now()-interval '14 days' then
    if decision='accept' then
      insert into public.leake_team_members(team_id,user_id) values(item.team_id,auth.uid()) on conflict do nothing;
    end if;
  else raise exception 'invitation unavailable'; end if;
  delete from public.leake_team_invites where id=invite;
end $$;
revoke all on function public.leake_verified_email(),public.leake_answer_invite(uuid,text) from public,anon;
grant execute on function public.leake_verified_email(),public.leake_answer_invite(uuid,text) to authenticated;

-- Private Blob object keys are derived from the owner and an opaque ID. Never store a user-supplied path.
create table public.leake_portfolio (
  id uuid primary key,
  owner_id uuid not null default auth.uid() references auth.users on delete cascade,
  kind text not null check(kind in ('screenshot','case_study')),
  caption text not null check(length(btrim(caption)) between 3 and 300),
  link text check(link is null or (link ~ '^https://[^[:space:]]+$' and length(link)<=500)),
  approved boolean not null default false,
  created_at timestamptz not null default now(),
  check(kind <> 'case_study' or link is not null)
);
create index leake_portfolio_owner on public.leake_portfolio(owner_id);
alter table public.leake_portfolio enable row level security;
revoke all on public.leake_portfolio from public,anon,authenticated;
grant select,insert(id,kind,caption,link),update(approved) on public.leake_portfolio to authenticated;
create policy work_read on public.leake_portfolio for select to authenticated using
 (owner_id=(select auth.uid()) or (select public.leake_is_operator()) or
  (approved and coalesce((auth.jwt()->>'is_anonymous')::boolean,false) is false));
create policy work_create on public.leake_portfolio for insert to authenticated with check
 (owner_id=(select auth.uid()) and not approved and exists(select 1 from public.leake_profiles where user_id=owner_id));
create policy work_review on public.leake_portfolio for update to authenticated using
 ((select public.leake_is_operator()) and owner_id<>(select auth.uid()));
create function public.leake_remove_work(item uuid) returns boolean
language plpgsql security definer set search_path='' as $$
begin
  delete from public.leake_portfolio where id=item and (owner_id=auth.uid() or public.leake_is_operator());
  return found;
end $$;
revoke all on function public.leake_remove_work(uuid) from public,anon;
grant execute on function public.leake_remove_work(uuid) to authenticated;
create function public.leake_member_limits() returns trigger language plpgsql security definer set search_path='' as $$
begin
  perform 1 from auth.users where id=auth.uid() for update;
  if tg_table_name='leake_portfolio' then
    if (select count(*) from public.leake_portfolio where owner_id=auth.uid())>=6 then raise exception 'portfolio limit'; end if;
  elsif (select count(*) from public.leake_team_invites where team_id=new.team_id)>=25 then
    raise exception 'invitation limit';
  end if;
  return new;
end $$;
create trigger limit_portfolio before insert on public.leake_portfolio for each row execute function public.leake_member_limits();
create trigger limit_invites before insert on public.leake_team_invites for each row execute function public.leake_member_limits();
revoke all on function public.leake_member_limits() from public,anon,authenticated;
