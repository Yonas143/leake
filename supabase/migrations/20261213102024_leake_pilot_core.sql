-- Leake pilot core: the minimum flow from the launch brief.
-- Private request -> coordinator review -> provider confirms capacity -> both sides consent
-- -> booking -> use confirmed or the request closes with a reason.
-- Depends on 20261212225238_leake_private_submissions.sql (leake_admins). Apply only to the Leake project.
-- Leake holds no money: there are no payment, price or investment columns here.

-- ---------------------------------------------------------------- roles
-- Coordinators run a cohort. They are operators but not admins: they cannot change the allowlists.
create table public.leake_coordinators (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.leake_coordinators enable row level security;
revoke all on table public.leake_coordinators from anon, authenticated;
grant select on table public.leake_coordinators to authenticated;
create policy leake_coordinators_self_read on public.leake_coordinators
  for select to authenticated using ((select auth.uid()) = user_id);

create function public.leake_is_operator() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.leake_admins where user_id = (select auth.uid()))
      or exists (select 1 from public.leake_coordinators where user_id = (select auth.uid()))
$$;

-- True when the caller is a client session (not a trusted trigger running as the table owner).
create function public.leake_is_client() returns boolean
language sql stable set search_path = '' as $$
  select current_user in ('authenticated', 'anon')
$$;

create function public.leake_touch() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;

-- ---------------------------------------------------------------- profiles and private contact details
-- Profile fields are visible to signed-in members. Contact details live in a separate table and are
-- only revealed through leake_introduction_contacts() after both sides accept an introduction.
create table public.leake_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  kind text not null check (kind in ('startup', 'provider', 'individual', 'team', 'company')),
  display_name text not null check (char_length(btrim(display_name)) between 2 and 80),
  organisation text check (organisation is null or char_length(organisation) <= 120),
  sector text check (sector is null or char_length(sector) <= 60),
  summary text check (summary is null or char_length(summary) <= 1000),
  links jsonb not null default '[]'::jsonb check (jsonb_typeof(links) = 'array' and jsonb_array_length(links) <= 8),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create trigger leake_profiles_touch before update on public.leake_profiles for each row execute function public.leake_touch();
alter table public.leake_profiles enable row level security;
revoke all on table public.leake_profiles from anon, authenticated;
grant select on table public.leake_profiles to authenticated;
grant insert (user_id, kind, display_name, organisation, sector, summary, links) on public.leake_profiles to authenticated;
grant update (kind, display_name, organisation, sector, summary, links) on public.leake_profiles to authenticated;
create policy leake_profiles_member_read on public.leake_profiles
  for select to authenticated using (coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false);
create policy leake_profiles_owner_insert on public.leake_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy leake_profiles_owner_update on public.leake_profiles
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create table public.leake_contacts (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null check (char_length(email) between 3 and 254 and position('@' in email) > 1),
  phone text check (phone is null or char_length(phone) <= 30),
  updated_at timestamptz not null default now()
);
create trigger leake_contacts_touch before update on public.leake_contacts for each row execute function public.leake_touch();
alter table public.leake_contacts enable row level security;
revoke all on table public.leake_contacts from anon, authenticated;
grant select, insert (user_id, email, phone), update (email, phone) on public.leake_contacts to authenticated;
create policy leake_contacts_owner_or_operator_read on public.leake_contacts
  for select to authenticated using ((select auth.uid()) = user_id or (select public.leake_is_operator()));
create policy leake_contacts_owner_insert on public.leake_contacts
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy leake_contacts_owner_update on public.leake_contacts
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------- offers and slots (supply)
create table public.leake_offers (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('workspace', 'lab_time', 'office_hours', 'mentorship', 'service', 'credit_referral')),
  title text not null check (char_length(btrim(title)) between 3 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  location text check (location is null or char_length(location) <= 200),
  eligibility text check (eligibility is null or char_length(eligibility) <= 1000),
  accessibility text check (accessibility is null or char_length(accessibility) <= 500),
  cancellation_terms text check (cancellation_terms is null or char_length(cancellation_terms) <= 500),
  cost_note text check (cost_note is null or char_length(cost_note) <= 300),
  external_url text check (external_url is null or (external_url ~ '^https://' and char_length(external_url) <= 500)),
  status text not null default 'draft' check (status in ('draft', 'published', 'paused', 'archived')),
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index leake_offers_provider_idx on public.leake_offers(provider_id);
create trigger leake_offers_touch before update on public.leake_offers for each row execute function public.leake_touch();

-- Only operators verify an offer; editing what is offered clears the verification.
create function public.leake_offers_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if public.leake_is_client() and not public.leake_is_operator() then
    if tg_op = 'INSERT' then
      new.verified_at := null;
    elsif new.verified_at is distinct from old.verified_at then
      raise exception 'only a coordinator can verify an offer' using errcode = '42501';
    elsif (new.category, new.title, new.description, new.location, new.eligibility, new.cancellation_terms)
          is distinct from (old.category, old.title, old.description, old.location, old.eligibility, old.cancellation_terms) then
      new.verified_at := null;
    end if;
  end if;
  return new;
end $$;
create trigger leake_offers_guard before insert or update on public.leake_offers for each row execute function public.leake_offers_guard();

alter table public.leake_offers enable row level security;
revoke all on table public.leake_offers from anon, authenticated;
grant select on table public.leake_offers to authenticated;
grant insert (provider_id, category, title, description, location, eligibility, accessibility, cancellation_terms, cost_note, external_url, status)
  on public.leake_offers to authenticated;
grant update (category, title, description, location, eligibility, accessibility, cancellation_terms, cost_note, external_url, status, verified_at)
  on public.leake_offers to authenticated;
create policy leake_offers_read on public.leake_offers for select to authenticated using (
  provider_id = (select auth.uid())
  or (select public.leake_is_operator())
  or (status = 'published' and verified_at is not null)
);
create policy leake_offers_provider_insert on public.leake_offers
  for insert to authenticated with check (provider_id = (select auth.uid()));
create policy leake_offers_provider_or_operator_update on public.leake_offers for update to authenticated
  using (provider_id = (select auth.uid()) or (select public.leake_is_operator()))
  with check (provider_id = (select auth.uid()) or (select public.leake_is_operator()));

create table public.leake_slots (
  id uuid primary key default gen_random_uuid(),
  offer_id uuid not null references public.leake_offers(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  capacity integer not null default 1 check (capacity between 1 and 500),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index leake_slots_offer_idx on public.leake_slots(offer_id, starts_at);

create function public.leake_is_offer_provider(offer uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.leake_offers where id = offer and provider_id = (select auth.uid()))
$$;
create function public.leake_is_slot_provider(slot uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.leake_slots s join public.leake_offers o on o.id = s.offer_id
                 where s.id = slot and o.provider_id = (select auth.uid()))
$$;

alter table public.leake_slots enable row level security;
revoke all on table public.leake_slots from anon, authenticated;
grant select, insert (offer_id, starts_at, ends_at, capacity, status), update (starts_at, ends_at, capacity, status) on public.leake_slots to authenticated;
create policy leake_slots_read on public.leake_slots for select to authenticated using (
  (select public.leake_is_offer_provider(offer_id))
  or (select public.leake_is_operator())
  or exists (select 1 from public.leake_offers o where o.id = offer_id and o.status = 'published' and o.verified_at is not null)
);
create policy leake_slots_provider_insert on public.leake_slots
  for insert to authenticated with check ((select public.leake_is_offer_provider(offer_id)) or (select public.leake_is_operator()));
create policy leake_slots_provider_update on public.leake_slots for update to authenticated
  using ((select public.leake_is_offer_provider(offer_id)) or (select public.leake_is_operator()))
  with check ((select public.leake_is_offer_provider(offer_id)) or (select public.leake_is_operator()));

-- ---------------------------------------------------------------- private requests (demand)
create table public.leake_requests (
  id uuid primary key default gen_random_uuid(),
  founder_id uuid not null references auth.users(id) on delete cascade,
  category text not null check (category in ('workspace', 'lab_time', 'office_hours', 'mentorship', 'service', 'credit_referral')),
  need text not null check (char_length(btrim(need)) between 10 and 1000),
  needed_by date,
  constraints text check (constraints is null or char_length(constraints) <= 1000),
  status text not null default 'submitted' check (status in ('submitted', 'valid', 'proposed', 'booked', 'used', 'closed')),
  close_reason text check (close_reason is null or close_reason in ('withdrawn', 'invalid', 'ineligible', 'unavailable', 'cancelled', 'no_show', 'expired')),
  owner_id uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check ((status = 'closed') = (close_reason is not null))
);
create index leake_requests_founder_idx on public.leake_requests(founder_id, created_at desc);
create index leake_requests_status_idx on public.leake_requests(status, created_at desc);
create trigger leake_requests_touch before update on public.leake_requests for each row execute function public.leake_touch();

-- A founder can correct a request until a coordinator reviews it, and can withdraw it while it is open.
-- Only operators change status, owner and review time. Trusted triggers (owner role) skip these checks.
create function public.leake_requests_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if public.leake_is_client() and not public.leake_is_operator() then
    if new.owner_id is distinct from old.owner_id or new.reviewed_at is distinct from old.reviewed_at then
      raise exception 'only a coordinator can assign or review a request' using errcode = '42501';
    end if;
    if (new.category, new.need, new.needed_by, new.constraints) is distinct from (old.category, old.need, old.needed_by, old.constraints)
       and old.status <> 'submitted' then
      raise exception 'a request can only be corrected before it is reviewed' using errcode = '42501';
    end if;
    if new.status is distinct from old.status
       and not (new.status = 'closed' and new.close_reason = 'withdrawn' and old.status in ('submitted', 'valid', 'proposed')) then
      raise exception 'a founder can only withdraw an open request' using errcode = '42501';
    end if;
  end if;
  if new.status = 'valid' and old.status = 'submitted' and new.reviewed_at is null then
    new.reviewed_at := now();
  end if;
  return new;
end $$;
create trigger leake_requests_guard before update on public.leake_requests for each row execute function public.leake_requests_guard();

alter table public.leake_requests enable row level security;
revoke all on table public.leake_requests from anon, authenticated;
grant select on table public.leake_requests to authenticated;
grant insert (founder_id, category, need, needed_by, constraints) on public.leake_requests to authenticated;
grant update (category, need, needed_by, constraints, status, close_reason, owner_id, reviewed_at) on public.leake_requests to authenticated;
create policy leake_requests_founder_insert on public.leake_requests for insert to authenticated with check (
  founder_id = (select auth.uid())
  and status = 'submitted'
  and coalesce(((select auth.jwt())->>'is_anonymous')::boolean, false) = false
);
-- Providers never read requests directly: they see the coordinator's summary on an introduction.
create policy leake_requests_founder_or_operator_read on public.leake_requests
  for select to authenticated using (founder_id = (select auth.uid()) or (select public.leake_is_operator()));
create policy leake_requests_founder_or_operator_update on public.leake_requests for update to authenticated
  using (founder_id = (select auth.uid()) or (select public.leake_is_operator()))
  with check (founder_id = (select auth.uid()) or (select public.leake_is_operator()));

-- Coordinator notes never reach founders, providers or sponsor reports.
create table public.leake_request_notes (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.leake_requests(id) on delete cascade,
  author_id uuid not null references auth.users(id),
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now()
);
alter table public.leake_request_notes enable row level security;
revoke all on table public.leake_request_notes from anon, authenticated;
grant select, insert (request_id, author_id, body) on public.leake_request_notes to authenticated;
create policy leake_request_notes_operator_read on public.leake_request_notes
  for select to authenticated using ((select public.leake_is_operator()));
create policy leake_request_notes_operator_insert on public.leake_request_notes
  for insert to authenticated with check ((select public.leake_is_operator()) and author_id = (select auth.uid()));

create function public.leake_is_request_founder(req uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.leake_requests where id = req and founder_id = (select auth.uid()))
$$;

-- ---------------------------------------------------------------- consent-based introductions
create table public.leake_introductions (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.leake_requests(id) on delete cascade,
  slot_id uuid not null references public.leake_slots(id) on delete restrict,
  summary text not null check (char_length(btrim(summary)) between 10 and 1000),
  founder_consent boolean,
  provider_consent boolean,
  status text not null default 'proposed' check (status in ('proposed', 'accepted', 'declined', 'expired', 'withdrawn')),
  proposed_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create index leake_introductions_request_idx on public.leake_introductions(request_id);
create index leake_introductions_slot_idx on public.leake_introductions(slot_id);
create unique index leake_introductions_one_open_per_request on public.leake_introductions(request_id) where status in ('proposed', 'accepted');

-- Each side records only its own decision, once. Both yes = accepted; any no = declined.
create function public.leake_introductions_guard() returns trigger
language plpgsql set search_path = '' as $$
declare
  is_founder boolean := public.leake_is_request_founder(old.request_id);
  is_provider boolean := public.leake_is_slot_provider(old.slot_id);
begin
  if public.leake_is_client() and not public.leake_is_operator() then
    if new.status is distinct from old.status or new.decided_at is distinct from old.decided_at then
      raise exception 'only a coordinator can change an introduction''s status' using errcode = '42501';
    end if;
    if old.status <> 'proposed' then
      raise exception 'this introduction has already been decided' using errcode = '42501';
    end if;
    if new.founder_consent is distinct from old.founder_consent and (not is_founder or old.founder_consent is not null) then
      raise exception 'only the founder can answer for the founder, once' using errcode = '42501';
    end if;
    if new.provider_consent is distinct from old.provider_consent and (not is_provider or old.provider_consent is not null) then
      raise exception 'only the provider can answer for the provider, once' using errcode = '42501';
    end if;
  end if;
  if new.status = 'proposed' then
    if new.founder_consent is false or new.provider_consent is false then
      new.status := 'declined'; new.decided_at := now();
    elsif new.founder_consent and new.provider_consent then
      new.status := 'accepted'; new.decided_at := now();
    end if;
  elsif new.status is distinct from old.status and new.decided_at is null then
    new.decided_at := now();
  end if;
  return new;
end $$;
create trigger leake_introductions_guard before update on public.leake_introductions for each row execute function public.leake_introductions_guard();

-- Keep the request's status in step with its introduction.
create function public.leake_introductions_sync() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.leake_requests set status = 'proposed' where id = new.request_id and status in ('submitted', 'valid');
  elsif new.status in ('declined', 'expired', 'withdrawn') and old.status <> new.status then
    update public.leake_requests set status = 'valid' where id = new.request_id and status = 'proposed';
  end if;
  return null;
end $$;
create trigger leake_introductions_sync after insert or update on public.leake_introductions for each row execute function public.leake_introductions_sync();

alter table public.leake_introductions enable row level security;
revoke all on table public.leake_introductions from anon, authenticated;
grant select, insert (request_id, slot_id, summary, proposed_by), update (founder_consent, provider_consent, status, decided_at)
  on public.leake_introductions to authenticated;
create policy leake_introductions_party_read on public.leake_introductions for select to authenticated using (
  (select public.leake_is_operator())
  or (select public.leake_is_request_founder(request_id))
  or (select public.leake_is_slot_provider(slot_id))
);
create policy leake_introductions_operator_insert on public.leake_introductions
  for insert to authenticated with check ((select public.leake_is_operator()) and proposed_by = (select auth.uid()));
create policy leake_introductions_party_update on public.leake_introductions for update to authenticated
  using ((select public.leake_is_operator()) or (select public.leake_is_request_founder(request_id)) or (select public.leake_is_slot_provider(slot_id)))
  with check ((select public.leake_is_operator()) or (select public.leake_is_request_founder(request_id)) or (select public.leake_is_slot_provider(slot_id)));

-- Contact details for an accepted introduction, for its two parties and operators only.
create function public.leake_introduction_contacts(intro uuid)
returns table (founder_name text, founder_email text, provider_name text, provider_email text)
language sql stable security definer set search_path = '' as $$
  select fp.display_name, fc.email, pp.display_name, pc.email
  from public.leake_introductions i
  join public.leake_requests r on r.id = i.request_id
  join public.leake_slots s on s.id = i.slot_id
  join public.leake_offers o on o.id = s.offer_id
  left join public.leake_profiles fp on fp.user_id = r.founder_id
  left join public.leake_contacts fc on fc.user_id = r.founder_id
  left join public.leake_profiles pp on pp.user_id = o.provider_id
  left join public.leake_contacts pc on pc.user_id = o.provider_id
  where i.id = intro and i.status = 'accepted'
    and ((select auth.uid()) in (r.founder_id, o.provider_id) or public.leake_is_operator())
$$;

-- ---------------------------------------------------------------- bookings and confirmed use
create table public.leake_bookings (
  id uuid primary key default gen_random_uuid(),
  introduction_id uuid not null unique references public.leake_introductions(id) on delete restrict,
  slot_id uuid not null references public.leake_slots(id) on delete restrict,
  request_id uuid not null references public.leake_requests(id) on delete cascade,
  status text not null default 'confirmed' check (status in ('confirmed', 'used', 'cancelled', 'no_show')),
  confirmed_at timestamptz not null default now(),
  used_on date,
  evidence text check (evidence is null or char_length(evidence) <= 500),
  founder_confirmed boolean,
  updated_at timestamptz not null default now(),
  check ((status = 'used') = (used_on is not null))
);
create index leake_bookings_slot_idx on public.leake_bookings(slot_id, status);
create trigger leake_bookings_touch before update on public.leake_bookings for each row execute function public.leake_touch();

-- A booking needs an accepted introduction, must match it, and must fit the slot's capacity.
-- The slot row is locked so two people cannot take the last place at the same time.
create function public.leake_bookings_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  intro public.leake_introductions%rowtype;
  cap integer;
  taken integer;
begin
  if tg_op = 'INSERT' or (new.status in ('confirmed', 'used', 'no_show') and old.status = 'cancelled') then
    select * into intro from public.leake_introductions where id = new.introduction_id;
    if intro.status is distinct from 'accepted' then
      raise exception 'a booking needs an introduction both sides accepted' using errcode = '23514';
    end if;
    if new.slot_id <> intro.slot_id or new.request_id <> intro.request_id then
      raise exception 'the booking does not match its introduction' using errcode = '23514';
    end if;
    select capacity into cap from public.leake_slots where id = new.slot_id and status = 'open' for update;
    if cap is null then
      raise exception 'this slot is closed' using errcode = '23514';
    end if;
    select count(*) into taken from public.leake_bookings
      where slot_id = new.slot_id and status in ('confirmed', 'used', 'no_show') and id <> new.id;
    if taken >= cap then
      raise exception 'this slot is full' using errcode = '23514';
    end if;
  end if;
  return new;
end $$;
create trigger leake_bookings_guard before insert or update on public.leake_bookings for each row execute function public.leake_bookings_guard();

-- Providers and operators record what happened; the founder can only add their own confirmation.
-- A use counts only when the provider (or an operator, with evidence) confirms it.
create function public.leake_bookings_roles() returns trigger
language plpgsql set search_path = '' as $$
begin
  if public.leake_is_client() and not public.leake_is_operator() and not public.leake_is_slot_provider(old.slot_id) then
    if (new.status, new.used_on, new.evidence) is distinct from (old.status, old.used_on, old.evidence) then
      raise exception 'only the provider or a coordinator can record use' using errcode = '42501';
    end if;
  end if;
  if public.leake_is_client() and new.founder_confirmed is distinct from old.founder_confirmed
     and not public.leake_is_request_founder(old.request_id) then
    raise exception 'only the founder can confirm for the founder' using errcode = '42501';
  end if;
  return new;
end $$;
create trigger leake_bookings_roles before update on public.leake_bookings for each row execute function public.leake_bookings_roles();

create function public.leake_bookings_sync() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' or new.status is distinct from old.status then
    update public.leake_requests set
      status = case new.status when 'confirmed' then 'booked' when 'used' then 'used' when 'cancelled' then 'valid' else 'closed' end,
      close_reason = case new.status when 'no_show' then 'no_show' else null end
    where id = new.request_id;
  end if;
  return null;
end $$;
create trigger leake_bookings_sync after insert or update on public.leake_bookings for each row execute function public.leake_bookings_sync();

alter table public.leake_bookings enable row level security;
revoke all on table public.leake_bookings from anon, authenticated;
grant select, insert (introduction_id, slot_id, request_id), update (status, used_on, evidence, founder_confirmed) on public.leake_bookings to authenticated;
create policy leake_bookings_party_read on public.leake_bookings for select to authenticated using (
  (select public.leake_is_operator())
  or (select public.leake_is_request_founder(request_id))
  or (select public.leake_is_slot_provider(slot_id))
);
create policy leake_bookings_provider_or_operator_insert on public.leake_bookings
  for insert to authenticated with check ((select public.leake_is_operator()) or (select public.leake_is_slot_provider(slot_id)));
create policy leake_bookings_party_update on public.leake_bookings for update to authenticated
  using ((select public.leake_is_operator()) or (select public.leake_is_request_founder(request_id)) or (select public.leake_is_slot_provider(slot_id)))
  with check ((select public.leake_is_operator()) or (select public.leake_is_request_founder(request_id)) or (select public.leake_is_slot_provider(slot_id)));

-- ---------------------------------------------------------------- function privileges
revoke all on function public.leake_is_operator(), public.leake_is_client(), public.leake_is_offer_provider(uuid),
  public.leake_is_slot_provider(uuid), public.leake_is_request_founder(uuid), public.leake_introduction_contacts(uuid) from public, anon;
grant execute on function public.leake_is_operator(), public.leake_is_client(), public.leake_is_offer_provider(uuid),
  public.leake_is_slot_provider(uuid), public.leake_is_request_founder(uuid), public.leake_introduction_contacts(uuid) to authenticated;
revoke all on function public.leake_touch(), public.leake_offers_guard(), public.leake_requests_guard(), public.leake_introductions_guard(),
  public.leake_introductions_sync(), public.leake_bookings_guard(), public.leake_bookings_roles(), public.leake_bookings_sync() from public, anon, authenticated;
-- No deletes from clients anywhere: requests are withdrawn or closed with a reason so reports stay honest.
