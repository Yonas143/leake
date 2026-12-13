import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '../../utils/session';
import { categoryLabels } from '../../src/pilot.js';

export const metadata: Metadata = { title: 'Explore offers · Leake', robots: { index: false } };
export const dynamic = 'force-dynamic';

/** Verified, published offers. Asking for one starts a private request; the coordinator handles the introduction. */
export default async function Explore() {
  const { supabase } = await requireUser('/explore');
  const { data: offers, error } = await supabase.from('leake_offers')
    .select('id,provider_id,category,title,description,location,eligibility,accessibility,cancellation_terms,cost_note,external_url')
    .eq('status', 'published').not('verified_at', 'is', null).order('created_at', { ascending: false }).limit(100);
  const providerIds = [...new Set((offers ?? []).map(o => o.provider_id))];
  const { data: profiles } = providerIds.length ? await supabase.from('leake_profiles').select('user_id,display_name,organisation').in('user_id', providerIds) : { data: [] };
  const provider = (id: string) => { const p = (profiles ?? []).find(x => x.user_id === id); return p?.organisation || p?.display_name || 'Provider'; };
  return <div className="portal wrap">
    <header className="portal-header"><a className="wordmark" href="/">leake</a><nav aria-label="Account navigation"><Link href="/account">Your account</Link><Link href="/requests">Your requests</Link></nav></header>
    <main>
      <h1 className="portal-title">What’s on offer.</h1>
      <p className="portal-intro">Every offer here was checked by a coordinator. Listing isn’t availability: ask privately and the provider confirms a real slot.</p>
      {error ? <p role="alert" className="portal-notice">Offers are not available yet. The pilot database still needs to be set up.</p>
        : (offers ?? []).length ? <section className="explore-grid">{(offers ?? []).map(o => <article key={o.id} className="submission-item">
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
          {o.category === 'credit_referral' && o.external_url
            ? <p><a className="text-link" href={o.external_url} rel="noopener noreferrer">Apply with the provider</a> <span className="caption">The provider approves you and issues any credit to your own account.</span></p>
            : <Link className="outline-button" href={`/requests?category=${o.category}`}>Ask for this</Link>}
        </article>)}</section> : <p>No verified offers yet.</p>}
    </main>
  </div>;
}
