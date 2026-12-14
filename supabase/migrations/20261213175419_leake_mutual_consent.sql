-- Coordinators can review requests and withdraw proposals. They cannot answer for either party.
-- Keep existing historical rows intact. Every new acceptance requires both recorded answers.
alter table public.leake_introductions add constraint leake_both_consented
  check (status <> 'accepted' or (founder_consent is true and provider_consent is true)) not valid;

create or replace function public.leake_introductions_guard() returns trigger
language plpgsql set search_path = '' as $$
begin
  if public.leake_is_client() then
    if new.decided_at is distinct from old.decided_at or
       (new.status is distinct from old.status and
        (not public.leake_is_operator() or new.status not in ('expired', 'withdrawn')
         or (old.status <> 'proposed' and not (old.status = 'accepted' and new.status = 'withdrawn')))) then
      raise exception 'only a coordinator can withdraw or expire an introduction' using errcode = '42501';
    end if;
    if new.founder_consent is distinct from old.founder_consent and
       (old.status <> 'proposed' or new.status <> 'proposed' or old.founder_consent is not null
        or not public.leake_is_request_founder(old.request_id)) then
      raise exception 'only the founder can answer for the founder, once' using errcode = '42501';
    end if;
    if new.provider_consent is distinct from old.provider_consent and
       (old.status <> 'proposed' or new.status <> 'proposed' or old.provider_consent is not null
        or not public.leake_is_slot_provider(old.slot_id)) then
      raise exception 'only the provider can answer for the provider, once' using errcode = '42501';
    end if;
  end if;
  if new.status = 'proposed' then
    if new.founder_consent is false or new.provider_consent is false then
      new.status := 'declined';
    elsif new.founder_consent and new.provider_consent then
      new.status := 'accepted';
    end if;
  end if;
  if new.status is distinct from old.status then new.decided_at := now(); end if;
  return new;
end $$;

-- The coordinator's work queue uses profiles and summaries. Private phone numbers stay owner-only.
drop policy leake_contacts_owner_or_operator_read on public.leake_contacts;
create policy leake_contacts_owner_read on public.leake_contacts
  for select to authenticated using ((select auth.uid()) = user_id);

create or replace function public.leake_introduction_contacts(intro uuid)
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
  where i.id = intro and i.status = 'accepted' and i.founder_consent and i.provider_consent
    and (select auth.uid()) in (r.founder_id, o.provider_id)
$$;
