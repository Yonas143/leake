import { moderateOffer } from '../actions';
import SubmitButton from '../../submit-button';
import { loadPilot } from '../../../utils/pilot-data';
import { Badge } from '../ui';
import { categoryLabel, shortDate } from '../helpers';

export default async function Offers({ searchParams }: {searchParams: Promise<{notice?: string}>}) {
  const params=await searchParams;
  const view = await loadPilot();
  const { offers, slots, bookings } = view.data;
  const taken = (slotId: string) => bookings.filter(b => b.slot_id === slotId && ['confirmed', 'used', 'no_show'].includes(b.status)).length;
  return <>
    <header className="lk-top">
      <div><h1>Offers &amp; slots</h1><p>Only offers a coordinator has verified, and that the provider has published, count as capacity. Providers keep their own booking and payment arrangements.</p></div>
    </header>
    {params.notice && <p role="status">{params.notice.slice(0,300)}</p>}
    {offers.map(offer => {
      const own = slots.filter(s => s.offer_id === offer.id).sort((a, b) => String(a.starts_at).localeCompare(String(b.starts_at)));
      const capacity = own.reduce((sum, s) => sum + (s.capacity ?? 1), 0);
      const used = own.reduce((sum, s) => sum + taken(s.id), 0);
      return <article key={offer.id} className="lk-card lk-card--table">
        <header className="lk-card__head">
          <div><h2>{offer.title}</h2><p>{offer.provider} · {categoryLabel(offer.category)}{offer.location ? ` · ${offer.location}` : ''}{offer.cancellation_terms ? ` · Cancellation: ${offer.cancellation_terms}` : ''}</p></div>
          {offer.verified_at && offer.status === 'published' ? <Badge tone="green">Verified · {used} of {capacity} booked</Badge> : <Badge tone="amber">{offer.verified_at ? `Not published (${offer.status})` : 'Not verified yet'}</Badge>}
        </header>
        {view.mode === 'live' && <dl><dt>Description</dt><dd>{offer.description || 'Not supplied'}</dd><dt>Eligibility</dt><dd>{offer.eligibility || 'Not supplied'}</dd><dt>Accessibility</dt><dd>{offer.accessibility || 'Not supplied'}</dd><dt>Cost terms</dt><dd>{offer.cost_note || 'Not supplied'}</dd><dt>Credit program terms</dt><dd>{offer.category==='credit_referral'?`${offer.approved_uses||'Missing approved uses'}; expires ${offer.credit_expires_on||'unknown'}; card: ${offer.card_required==null?'unknown':offer.card_required?'required':'not required'}; outside funding: ${offer.outside_funding_required==null?'unknown':offer.outside_funding_required?'required':'not required'}`:'Not a credit referral'}</dd><dt>Provider link</dt><dd>{offer.external_url ? <a href={offer.external_url} rel="noopener noreferrer">Visit provider</a> : 'Not supplied'}</dd></dl>}
        {view.mode === 'live'  && <form action={moderateOffer} className="portal-form"><input type="hidden" name="id" value={offer.id}/><label>Coordinator action<select name="action"><option value="verify">Verify current offer</option><option value="paused">Pause offer</option><option value="archived">Archive offer</option></select></label><p>Verification does not publish a draft or paused offer. The provider controls publication.</p><SubmitButton>Save offer review</SubmitButton></form>}
        {own.length ? <div className="lk-table-wrap" role="region" aria-label="Offers" tabIndex={0}><table className="lk-table">
          <thead><tr><th scope="col">Date</th><th scope="col">Status</th><th scope="col" className="lk-num">Capacity</th><th scope="col" className="lk-num">Booked</th></tr></thead>
          <tbody>{own.map(s => <tr key={s.id}><td>{shortDate(s.starts_at)}</td><td>{s.status === 'open' ? (taken(s.id) >= (s.capacity ?? 1) ? <Badge tone="violet">Full</Badge> : <Badge tone="green">Open</Badge>) : <Badge>Closed</Badge>}</td><td className="lk-num">{s.capacity ?? 1}</td><td className="lk-num">{taken(s.id)}</td></tr>)}</tbody>
        </table></div> : <p className="lk-empty">No slots listed for this offer.</p>}
      </article>;
    })}
    {!offers.length && <p className="lk-empty">No offers yet. Providers list offers from their own page.</p>}
  </>;
}
