-- A founder may withdraw an open request, but cannot rewrite a coordinator's closure reason.
create function public.leake_request_close_reason_guard() returns trigger
language plpgsql set search_path='' as $$
begin
 if public.leake_is_client() and not public.leake_is_operator() and new.close_reason is distinct from old.close_reason
 and not (old.status in ('submitted','valid','proposed') and new.status='closed' and new.close_reason='withdrawn') then
 raise exception 'only a coordinator can change a closure reason' using errcode='42501'; end if;
 return new;
end $$;
create trigger leake_request_close_reason_guard before update on public.leake_requests for each row execute function public.leake_request_close_reason_guard();
create function public.leake_requests_closed_sync() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if new.status='closed' and old.status is distinct from new.status then
 update public.leake_introductions set status='withdrawn' where request_id=new.id and status in ('proposed','accepted');
 end if;
 return null;
end $$;
create trigger leake_requests_closed_sync after update of status on public.leake_requests for each row execute function public.leake_requests_closed_sync();
create function public.leake_credit_proposal_guard() returns trigger
language plpgsql security definer set search_path='' as $$
begin
 if exists(select 1 from public.leake_slots s join public.leake_offers o on o.id=s.offer_id where s.id=new.slot_id and o.category='credit_referral') then
 raise exception 'credit programs use provider referrals, not resource bookings'; end if;
 return new;
end $$;
create trigger leake_credit_proposal_guard before insert on public.leake_introductions for each row execute function public.leake_credit_proposal_guard();
revoke all on function public.leake_request_close_reason_guard(),public.leake_requests_closed_sync(),public.leake_credit_proposal_guard() from public,anon,authenticated;

-- Republishing a paused/archived offer must not bypass a coordinator's review.
create function public.leake_pause_clears_verification() returns trigger
language plpgsql set search_path='' as $$
begin
 if new.status in ('paused','archived') then new.verified_at:=null; end if;
 return new;
end $$;
create trigger leake_pause_clears_verification before insert or update on public.leake_offers for each row execute function public.leake_pause_clears_verification();
revoke all on function public.leake_pause_clears_verification() from public,anon,authenticated;
