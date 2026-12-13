import ReportControls from './controls';
import { loadPilot } from '../../../utils/pilot-data';
import { summarize, sponsorReport } from '../../../src/pilot.js';
import { Badge } from '../ui';

const etb = (n: number | null | undefined) => (n == null ? 'Not recorded' : `ETB ${n.toLocaleString('en-US')}`);

/** The one-page sponsor report from the brief. Aggregated only: no names, emails or notes. */
export default async function Report() {
  const view = await loadPilot();
  const s = summarize(view.data, { now: view.now, pilot: view.pilot, holidays: view.holidays });
  const r = view.costs ? sponsorReport(s, view.costs) : sponsorReport(s, { coordinatorHours: 0, hourlyRateEtb: 0, otherCostsEtb: 0 });
  return <>
    <header className="lk-top">
      <div><h1>Sponsor report</h1><p>Day {s.day} of {s.pilot.days}. Aggregated evidence only. Share individual details only for an agreed operational purpose.</p></div>
      <Badge tone="amber">Draft</Badge><ReportControls/>
    </header>
    <div className="lk-report">
      <article className="lk-card">
        <header className="lk-card__head"><h2>Who was eligible</h2></header>
        <dl>
          <div><dt>Teams invited</dt><dd>{r.eligible.invited}</dd></div>
          <div><dt>Valid requests</dt><dd>{r.eligible.valid}</dd></div>
          <div><dt>Invalid requests</dt><dd>{r.eligible.invalid}</dd></div>
          <div><dt>Withdrawn</dt><dd>{r.eligible.withdrawn}</dd></div>
        </dl>
      </article>
      <article className="lk-card">
        <header className="lk-card__head"><h2>What was delivered</h2></header>
        <dl>
          <div><dt>Capacity offered</dt><dd>{r.delivered.capacityOffered} places</dd></div>
          <div><dt>Bookings confirmed</dt><dd>{r.delivered.bookingsConfirmed}</dd></div>
          <div><dt>Resources used</dt><dd>{r.delivered.uses}</dd></div>
          <div><dt>Unique teams</dt><dd>{r.delivered.uniqueTeams}</dd></div>
          <div><dt>Host baseline</dt><dd>{view.baseline == null ? 'Unknown' : `${view.baseline} working days`}</dd></div>
          <div><dt>Median time to confirmation</dt><dd>{r.delivered.medianDaysToConfirmation ?? '—'} working days</dd></div>
        </dl><p>{view.baseline != null && s.timeToConfirmation.medianDays != null ? `Median minus baseline: ${s.timeToConfirmation.medianDays-view.baseline} working days.` : 'A baseline comparison needs a recorded host baseline and at least one confirmed booking.'}</p>
        <p className="lk-subhead" style={{ marginTop: 16 }}>Reasons for non-use</p>
        <ul className="lk-rows lk-rows--muted">
          {r.delivered.reasonsForNonUse.length ? r.delivered.reasonsForNonUse.map(x => <li key={x.key}><span>{x.label}</span><strong>{x.n}</strong></li>) : <li><span>None so far</span></li>}
        </ul>
        <p className="lk-caption">A use counts only when the provider confirmed it or gave equivalent evidence. Introductions, clicks and approvals are not counted as use.</p>
      </article>
      <article className="lk-card">
        <header className="lk-card__head"><h2>What it cost</h2>{view.mode === 'demo' && <Badge tone="amber">Illustrative</Badge>}</header>
        <dl>
          <div><dt>Coordinator hours</dt><dd>{view.costs ? r.cost.coordinatorHours : 'Not recorded'}</dd></div>
          <div><dt>Staff minutes per confirmed use</dt><dd>{view.costs && s.uses.count ? Math.round(view.costs.coordinatorHours*60/s.uses.count) : 'Not recorded'}</dd></div><div><dt>Staff time contributed in kind</dt><dd>{view.costs?.inKindMinutes != null ? `${view.costs.inKindMinutes} minutes` : 'Not recorded'}</dd></div>
          <div><dt>Total cost</dt><dd>{view.costs ? etb(r.cost.totalEtb) : 'Not recorded'}</dd></div>
          <div><dt>Cost per verified use</dt><dd>{view.costs ? etb(r.cost.perUseEtb) : 'Not recorded'}</dd></div>
        </dl>
        <p className="lk-caption">{view.costs && view.mode === 'demo' ? 'Demo rates follow the brief’s illustrative budget, not a quote. Replace them with local quotes and show staff time contributed in kind.' : view.costs ? 'Includes recorded staff time at its stated valuation, including in-kind contributions, plus expenses.' : 'No time or expense records yet. Add actual costs in Settings & costs.'}</p>
      </article>
      <article className="lk-card">
        <header className="lk-card__head"><h2>What changes next</h2></header>
        <ul className="lk-bullets">
          <li>Largest bottleneck: {r.biggestBottleneck ?? 'none identified yet'}.</li>
          <li>{s.flags.targetMet ? 'The pilot met its target of confirmed uses across teams.' : `${Math.max(0, s.uses.target - s.uses.count)} more confirmed uses needed to reach the target of ${s.uses.target}.`}</li>
          <li>Ask the host: would you run a second cohort, who pays, and what budget can they authorise?</li>
        </ul>
      </article>
    </div>
  </>;
}
