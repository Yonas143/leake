-- Store only event references. Resolve verified recipients and current consent at send time.
create schema if not exists leake_private;
revoke all on schema leake_private from public, anon, authenticated;
create table leake_private.outbox (
 id uuid primary key default gen_random_uuid(),
 event text not null check(event in ('invite','proposed','accepted','declined','followup')),
 subject_id uuid not null,
 party text not null check(party in ('invitee','founder','provider')),
 due_at timestamptz not null default now(),
 attempts int not null default 0,
 lease uuid, finished_at timestamptz,
 unique(event,subject_id,party)
);
alter table leake_private.outbox enable row level security;
revoke all on leake_private.outbox from public, anon, authenticated;
create index outbox_due on leake_private.outbox(due_at) where finished_at is null;
create function leake_private.enqueue() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if tg_table_name='leake_team_invites' then
   insert into leake_private.outbox(event,subject_id,party) values('invite',new.id,'invitee');
 elsif tg_table_name='leake_bookings' then
   insert into leake_private.outbox(event,subject_id,party,due_at)
     select 'followup',new.id,'provider',s.ends_at + interval '1 hour' from public.leake_slots s where s.id=new.slot_id;
 elsif new.status in ('proposed','accepted','declined') and (tg_op='INSERT' or old.status is distinct from new.status) then
   insert into leake_private.outbox(event,subject_id,party) values(new.status,new.id,'founder'),(new.status,new.id,'provider') on conflict do nothing;
 end if;
 return null;
end $$;
create trigger notify_team after insert on public.leake_team_invites for each row execute function leake_private.enqueue();
create trigger notify_intro after insert or update on public.leake_introductions for each row execute function leake_private.enqueue();
create trigger notify_booking after insert on public.leake_bookings for each row execute function leake_private.enqueue();

create function public.leake_claim_mail() returns table (
  job uuid, token uuid, event_type text, recipient text, contact text, audience text
) language plpgsql security definer set search_path='' as $$
declare item leake_private.outbox%rowtype;
begin
 for item in
   select * from leake_private.outbox q where q.finished_at is null and q.due_at <= now() and q.attempts < 5
    order by q.due_at limit 15 for update skip locked
 loop
   job:=item.id; token:=gen_random_uuid(); event_type:=item.event; audience:=item.party; contact:=null; recipient:=null;
   if item.event='invite' then
     select i.email into recipient from public.leake_team_invites i where i.id=item.subject_id and i.created_at>now()-interval '14 days';
   elsif item.event='followup' then
     select u.email into recipient from public.leake_bookings b
       join public.leake_slots s on s.id=b.slot_id join public.leake_offers o on o.id=s.offer_id
       join auth.users u on u.id=o.provider_id join public.leake_introductions i on i.id=b.introduction_id
       where b.id=item.subject_id and b.status='confirmed' and i.status='accepted' and u.email_confirmed_at is not null
         and s.ends_at<now();
   else
     select u.email, case when item.event='accepted' and i.provider_consent and i.founder_consent then c.email end
       into recipient,contact from public.leake_introductions i
       join public.leake_requests r on r.id=i.request_id join public.leake_slots s on s.id=i.slot_id
       join public.leake_offers o on o.id=s.offer_id
       join auth.users u on u.id=case when item.party='founder' then r.founder_id else o.provider_id end
       left join public.leake_contacts c on c.user_id=case when item.party='founder' then o.provider_id else r.founder_id end
       where i.id=item.subject_id and i.status=item.event and u.email_confirmed_at is not null;
   end if;
   if recipient is null then
     update leake_private.outbox set finished_at=now() where id=item.id;
   else
     update leake_private.outbox set lease=token,attempts=attempts+1,due_at=now()+interval '10 minutes' where id=item.id;
     return next;
   end if;
 end loop;
end $$;
create function public.leake_finish_mail(job uuid, token uuid) returns void
language sql security definer set search_path='' as $$
 update leake_private.outbox set finished_at=now() where id=job and lease=token and finished_at is null
$$;
revoke all on function leake_private.enqueue(),public.leake_claim_mail(),public.leake_finish_mail(uuid,uuid) from public,anon,authenticated;
grant execute on function public.leake_claim_mail(),public.leake_finish_mail(uuid,uuid) to service_role;
