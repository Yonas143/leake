import ReportIntroduction from '../report-introduction';
import Link from 'next/link';
import type { Metadata } from 'next';
import SubmitButton from '../submit-button';
import { requireUser } from '../../utils/session';
import { categories, categoryLabels } from '../../src/pilot.js';
import { createOffer, addSlot, answerIntroduction, confirmBooking, recordOutcome } from './actions';

export const metadata: Metadata = { title: 'Your offers · Leake', robots: { index: false } };
export const dynamic = 'force-dynamic';
const when = (value: string) => new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Addis_Ababa' });

/** A hub or provider lists real capacity, answers introductions in its own words, and records what happened. */
export default async function Provider({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const params = await searchParams;
  const { supabase, user } = await requireUser('/provider');
  const offers = await supabase.from('leake_offers').select('id,category,title,location,status,verified_at').eq('provider_id', user.id).order('created_at');
  const offerIds = (offers.data ?? []).map(o => o.id);
  const slots = offerIds.length ? await supabase.from('leake_slots').select('id,offer_id,starts_at,ends_at,capacity,status').in('offer_id', offerIds).order('starts_at') : { data: [], error: null };
  const slotIds = (slots.data ?? []).map(s => s.id);
  const [intros, bookings] = slotIds.length ? await Promise.all([
    supabase.from('leake_introductions').select('id,request_id,slot_id,summary,status,founder_consent,provider_consent').in('slot_id', slotIds),
    supabase.from('leake_bookings').select('id,introduction_id,slot_id,status,used_on').in('slot_id', slotIds),
  ]) : [{ data: [], error: null }, { data: [], error: null }];
  const unavailable = offers.error || slots.error || intros.error || bookings.error;
  const founderEmails = new Map<string, string>();
  const completed = new Set((bookings.data ?? []).filter(b => b.status !== 'confirmed').map(b => b.introduction_id));
  const accepted = (intros.data ?? []).filter(i => i.status === 'accepted' && !completed.has(i.id));
  await Promise.all(accepted.map(async intro => {
    const { data } = await supabase.rpc('leake_introduction_contacts', { intro: intro.id });
    if (data?.[0]?.founder_email) founderEmails.set(intro.id, data[0].founder_email);
  }));
  function founderContact(id: string) {
    const email = founderEmails.get(id);
    return email ? <p className="portal-notice">Contact the founder at <a href={`mailto:${email}`}>{email}</a> to confirm the details.</p> : null;
  }
  const slotLabel = (id: string) => { const s = (slots.data ?? []).find(x => x.id === id); return s ? when(s.starts_at) : ''; };

  return <div className="portal wrap">
    <header className="portal-header"><a className="wordmark" href="/">leake</a><nav aria-label="Account navigation"><Link href="/account">Your account</Link><Link href="/onboarding">Profile</Link></nav></header>
    <main>
      <h1 className="portal-title">Put spare capacity to work.</h1>
      <p className="portal-intro">List only places you can actually give. Keep your usual approval and payment process: Leake records the request, the consent and whether the resource was used.</p>
      {params.notice && <p role="status" className="portal-notice">{params.notice.slice(0, 300)}</p>}
      {unavailable ? <p role="alert" className="portal-notice">Offers are not available yet. The pilot database still needs to be set up.</p> : <>
        <section className="saved-submissions"><h2>Introductions waiting for you</h2>
          {(intros.data ?? []).filter(i => i.status === 'proposed' && i.provider_consent == null).map(i => <article className="submission-item" key={i.id}>
            <div className="submission-meta"><span>{slotLabel(i.slot_id)}</span><span className="stage">Awaiting your answer</span></div>
            <p className="submission-message">{i.summary}</p>
            <form action={answerIntroduction} className="intro-answer"><input type="hidden" name="id" value={i.id} />
              <button className="button" name="answer" value="yes">Accept and share my contact</button><button className="outline-button" name="answer" value="no">Decline</button></form>
          </article>)}
          {(intros.data ?? []).filter(i => i.status === 'accepted' && !(bookings.data ?? []).some(b => b.introduction_id === i.id && b.status !== 'cancelled')).map(i => <article className="submission-item" key={i.id}>
            <div className="submission-meta"><span>{slotLabel(i.slot_id)}</span><span className="stage">Both accepted</span></div>
            <p className="submission-message">{i.summary}</p>
            {founderContact(i.id)}
            <form action={confirmBooking}><input type="hidden" name="intro" value={i.id} /><input type="hidden" name="slot" value={i.slot_id} /><input type="hidden" name="request" value={i.request_id} />
              <SubmitButton>Confirm the booking</SubmitButton></form>
          </article>)}
          {!(intros.data ?? []).some(i => (i.status === 'proposed' && i.provider_consent == null) || i.status === 'accepted') && <p>Nothing is waiting for you.</p>}
        </section>

        <section className="saved-submissions"><h2>Report an introduction</h2>{(intros.data??[]).map(i=><div key={i.id}><p>{i.summary}</p><ReportIntroduction id={i.id} returnTo="/provider"/></div>)}</section>
        <section className="saved-submissions"><h2>Bookings</h2>
          {(bookings.data ?? []).filter(b => b.status === 'confirmed').map(b => <article className="submission-item" key={b.id}>
            <div className="submission-meta"><span>{slotLabel(b.slot_id)}</span><span className="stage">Booked</span></div>
            {founderContact(b.introduction_id)}
            <form action={recordOutcome} className="portal-form"><input type="hidden" name="id" value={b.id} />
              <label>What happened?<select name="outcome" defaultValue="used"><option value="used">The resource was used</option><option value="no_show">No-show</option><option value="cancelled">Cancelled</option></select></label>
              <label>Date used<input type="date" name="used_on" /></label>
              <label>Evidence (optional)<input name="evidence" maxLength={500} placeholder="For example: signed in at reception" /></label>
              <SubmitButton className="outline-button">Record outcome</SubmitButton></form>
          </article>)}
          {!(bookings.data ?? []).some(b => b.status === 'confirmed') && <p>No bookings waiting for an outcome.</p>}
        </section>

        <section className="saved-submissions"><h2>Your offers</h2>
          {(offers.data ?? []).map(o => <article className="submission-item" key={o.id}>
            <div className="submission-meta"><span>{(categoryLabels as Record<string, string>)[o.category]}</span><span className="stage">{o.verified_at ? 'Verified' : 'Waiting for verification'}</span></div>
            <h3>{o.title}</h3>{o.location && <p className="caption">{o.location}</p>}
            <ul className="caption">{(slots.data ?? []).filter(s => s.offer_id === o.id).map(s => <li key={s.id}>{when(s.starts_at)}, {s.capacity} place{s.capacity === 1 ? '' : 's'}{s.status === 'closed' ? ' (closed)' : ''}</li>)}</ul>
            <details><summary>Add a slot</summary>
              <form action={addSlot} className="portal-form"><input type="hidden" name="offer_id" value={o.id} />
                <label>Date<input type="date" name="date" required /></label>
                <label>From<input type="time" name="from" required defaultValue="09:00" /></label>
                <label>To<input type="time" name="to" required defaultValue="17:00" /></label>
                <label>Places<input type="number" name="capacity" min={1} max={500} defaultValue={1} required /></label>
                <SubmitButton className="outline-button">Add slot</SubmitButton></form></details>
          </article>)}
          <details open={!(offers.data ?? []).length}><summary>List a new offer</summary>
            <form action={createOffer} className="portal-form">
              <label>Resource<select name="category" defaultValue="workspace">{categories.map(c => <option key={c} value={c}>{(categoryLabels as Record<string, string>)[c]}</option>)}</select></label>
              <label>Title<input name="title" required minLength={3} maxLength={120} placeholder="Hot desk, full day" /></label>
              <label>Location<input name="location" maxLength={200} /></label>
              <label>Who is eligible?<input name="eligibility" maxLength={1000} placeholder="Teams in the current cohort" /></label>
              <label>Accessibility<input name="accessibility" maxLength={500} placeholder="Step-free entrance, lift to floor 3" /></label>
              <label>Cancellation terms<input name="cancellation_terms" maxLength={500} placeholder="24 hours notice" /></label>
              <label>Cost or sponsor cover<input name="cost_note" maxLength={300} placeholder="Free for the cohort; covered by the sponsor" /></label>
              <label>Link for credit programs (https)<input name="external_url" type="url" maxLength={500} /></label>
              <fieldset><legend>Credit referral terms (required for credit programs only)</legend><label>Expiry date<input type="date" name="credit_expires_on"/></label><label>Approved uses<input name="approved_uses" maxLength={1000}/></label><label>Payment card required?<select name="card_required"><option value="">Confirm with the program</option><option value="yes">Yes</option><option value="no">No</option></select></label><label>Outside funding required?<select name="outside_funding_required"><option value="">Confirm with the program</option><option value="yes">Yes</option><option value="no">No</option></select></label><p>No sharing, pooling or resale. Never submit account keys, organization IDs or credit balances.</p></fieldset>
              <label>Details<textarea name="description" rows={3} maxLength={2000} /></label>
              <p className="caption">Leake never holds money. If there is a fee, it stays between you and the founder or sponsor.</p>
              <SubmitButton>Save offer</SubmitButton></form></details>
        </section>
      </>}
    </main>
  </div>;
}
