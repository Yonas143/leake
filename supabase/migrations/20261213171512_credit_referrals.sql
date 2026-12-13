alter table public.leake_offers add column credit_expires_on date,
 add column approved_uses text check(char_length(approved_uses)<=1000),
 add column card_required boolean, add column outside_funding_required boolean;
-- Existing rows need provider updates before re-verification; do not invent their terms.
alter table public.leake_offers add constraint leake_credit_terms check(category<>'credit_referral' or (
 external_url is not null and eligibility is not null and char_length(btrim(eligibility))>0
 and credit_expires_on is not null and approved_uses is not null and char_length(btrim(approved_uses))>0
 and card_required is not null and outside_funding_required is not null)) not valid;
grant insert(credit_expires_on,approved_uses,card_required,outside_funding_required),
 update(credit_expires_on,approved_uses,card_required,outside_funding_required) on public.leake_offers to authenticated;
create function public.leake_referral_edit_guard() returns trigger language plpgsql set search_path='' as $$
begin
 if public.leake_is_client() and not public.leake_is_operator() and
 (new.credit_expires_on,new.approved_uses,new.card_required,new.outside_funding_required) is distinct from
 (old.credit_expires_on,old.approved_uses,old.card_required,old.outside_funding_required) then new.verified_at:=null; end if;
 return new;
end $$;
create trigger leake_referral_edit_guard before update on public.leake_offers for each row execute function public.leake_referral_edit_guard();
create table public.leake_credit_referrals (
 id uuid primary key default gen_random_uuid(), founder_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 offer_id uuid not null references public.leake_offers(id) on delete cascade,
 status text not null check(status in ('applied','received')), updated_at timestamptz not null default now(), unique(founder_id,offer_id)
);
alter table public.leake_credit_referrals enable row level security;
revoke all on public.leake_credit_referrals from anon,authenticated;
grant select,insert(offer_id,status),update(status) on public.leake_credit_referrals to authenticated;
create policy leake_referrals_read on public.leake_credit_referrals for select to authenticated using(founder_id=(select auth.uid()) or (select public.leake_is_operator()));
create policy leake_referrals_insert on public.leake_credit_referrals for insert to authenticated with check(
 founder_id=(select auth.uid()) and exists(select 1 from public.leake_offers where id=offer_id and category='credit_referral' and status='published' and verified_at is not null and credit_expires_on>=(now() at time zone 'Africa/Addis_Ababa')::date));
create policy leake_referrals_update on public.leake_credit_referrals for update to authenticated using(founder_id=(select auth.uid())) with check(founder_id=(select auth.uid()));
create trigger leake_referrals_touch before update on public.leake_credit_referrals for each row execute function public.leake_touch();
revoke all on function public.leake_referral_edit_guard() from public,anon,authenticated;
-- Existing credit listings must have their terms checked before they return to the catalogue.
update public.leake_offers set verified_at=null where category='credit_referral';
