-- Apply only to the Leake project. Existing public GitHub issues are not imported.
create table public.leake_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.leake_admins enable row level security;
revoke all on table public.leake_admins from anon, authenticated;
grant select on table public.leake_admins to authenticated;
create policy leake_admins_self_read on public.leake_admins
  for select to authenticated using ((select auth.uid()) = user_id);

create table public.leake_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('waitlist', 'team', 'partner', 'feature', 'issue')),
  title text not null check (char_length(btrim(title)) between 3 and 120),
  message text not null check (char_length(btrim(message)) between 10 and 5000),
  status text not null default 'new' check (status in ('new', 'reviewing', 'accepted', 'closed')),
  created_at timestamptz not null default now()
);
create index leake_submissions_owner_created_idx on public.leake_submissions(user_id, created_at desc);
create index leake_submissions_status_created_idx on public.leake_submissions(status, created_at desc);
create index leake_submissions_kind_created_idx on public.leake_submissions(kind, created_at desc);
alter table public.leake_submissions enable row level security;
revoke all on table public.leake_submissions from anon, authenticated;
grant select on table public.leake_submissions to authenticated;
grant insert (user_id, kind, title, message) on public.leake_submissions to authenticated;
grant update (status) on public.leake_submissions to authenticated;

create policy leake_submissions_owner_insert on public.leake_submissions
  for insert to authenticated with check (
    (select auth.uid()) = user_id
    and status = 'new'
    and coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false
  );
create policy leake_submissions_owner_or_admin_read on public.leake_submissions
  for select to authenticated using (
    (select auth.uid()) = user_id
    or exists (select 1 from public.leake_admins where user_id = (select auth.uid()))
  );
create policy leake_submissions_admin_update on public.leake_submissions
  for update to authenticated
  using (exists (select 1 from public.leake_admins where user_id = (select auth.uid())))
  with check (exists (select 1 from public.leake_admins where user_id = (select auth.uid())));
-- No public read, self-promotion, client deletion, or user status updates.
-- Project owners assign admins via SQL; there is no first-user-is-admin shortcut.
