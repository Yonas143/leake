import SubmitButton from '../submit-button';
import {recordReferral} from './actions';
import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '../../utils/session';
import { categoryLabels } from '../../src/pilot.js';

export const metadata: Metadata = { title: 'Explore offers · Leake', robots: { index: false } };
export const dynamic = 'force-dynamic';

/** Verified, published offers. Asking for one starts a private request; the coordinator handles the introduction. */
export default async function Explore({searchParams}:{searchParams:Promise<{notice?:string}>}) {
  const params=await searchParams;
  const { supabase, user } = await requireUser('/explore');
  const { data: offers, error } = await supabase.from('leake_offers')
    .select('id,provider_id,category,title,description,location,eligibility,accessibility,cancellation_terms,cost_note,external_url,credit_expires_on,approved_uses,card_required,outside_funding_required')
    .eq('status', 'published').not('verified_at', 'is', null).order('created_at', { ascending: false }).limit(100);
  const {data:referrals,error:referralError}=await supabase.from('leake_credit_referrals').select('id,offer_id,status').eq('founder_id',user.id);
  const today=new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Addis_Ababa'});
  const visibleOffers=(offers??[]).filter(o=>o.category!=='credit_referral'||(o.credit_expires_on && o.credit_expires_on>=today));
  const providerIds = [...new Set((offers ?? []).map(o => o.provider_id))];
  const { data: profiles } = providerIds.length ? await supabase.from('leake_profiles').select('user_id,display_name,organisation').in('user_id', providerIds) : { data: [] };
  const provider = (id: string) => { const p = (profiles ?? []).find(x => x.user_id === id); return p?.organisation || p?.display_name || 'Provider'; };
  return <div className="portal wrap">
    <header className="portal-header"><a className="wordmark" href="/">leake</a><nav aria-label="Account navigation"><Link href="/account">Your account</Link><Link href="/requests">Your requests</Link></nav></header>
    <main>
      <h1 className="portal-title">What’s on offer.</h1>
      <p className="portal-intro">Every offer here was checked by a coordinator. Listing isn’t availability: ask privately and the provider confirms a real slot.</p>
      {params.notice&&<p role="status" className="portal-notice">{params.notice.slice(0,300)}</p>}
      {error ? <p role="alert" className="portal-notice">Offers are not available yet. The pilot database still needs to be set up.</p>
        : visibleOffers.length ? <section className="explore-grid">{visibleOffers.map(o => <article key={o.id} className="submission-item">
          <div className="submission-meta"><span>{(categoryLabels as Record<string, string>)[o.category]}</span><span className="stage">Verified</span></div>
          <h2>{o.title}</h2>
          <p className="caption">{provider(o.provider_id)}{o.location ? ` · ${o.location}` : ''}</p>
          {o.description && <p className="submission-message">{o.description}</p>}
          <ul className="caption">
            {o.eligibility && <li>Eligible: {o.eligibility}</li>}
            {o.accessibility && <li>Access: {o.accessibility}</li>}
            {o.cancellation_terms && <li>Cancellation: {o.cancellation_terms}</li>}
            {o.cost_note && <li>Cost: {o.cost_note}</li>}
          </ul>
          {o.category==='credit_referral'&&<><dl><dt>Expires</dt><dd>{o.credit_expires_on}</dd><dt>Approved uses</dt><dd>{o.approved_uses||'Not confirmed'}</dd><dt>Payment card required</dt><dd>{o.card_required==null?'Not confirmed':o.card_required?'Yes':'No'}</dd><dt>Outside funding required</dt><dd>{o.outside_funding_required==null?'Not confirmed':o.outside_funding_required?'Yes':'No'}</dd></dl><p>No sharing, pooling or resale. Never share account keys, organization IDs or credit balances. Status below is self-reported, not provider verification.</p>{referralError?<p role="alert">Referral tracking is unavailable.</p>:<form action={recordReferral} className="portal-form"><input type="hidden" name="offer_id" value={o.id}/><input type="hidden" name="referral_id" value={referrals?.find(r=>r.offer_id===o.id)?.id??''}/><label>Your progress<select name="status" defaultValue={referrals?.find(r=>r.offer_id===o.id)?.status??'applied'}><option value="applied">I applied</option><option value="received">I received the credit</option></select></label><SubmitButton className="outline-button">Save my progress</SubmitButton></form>}</>}
          {o.category === 'credit_referral' && o.external_url
            ? <p><a className="text-link" href={o.external_url} rel="noopener noreferrer">Apply with the provider</a> <span className="caption">The provider approves you and issues any credit to your own account.</span></p>
            : <Link className="outline-button" href={`/requests?category=${o.category}`}>Ask for this</Link>}
        </article>)}</section> : <p>No verified offers yet.</p>}
    </main>
  </div>;
}
