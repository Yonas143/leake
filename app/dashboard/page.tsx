import Link from 'next/link';
import { loadPilot } from '../../utils/pilot-data';
import { summarize, sponsorReport } from '../../src/pilot.js';
import { Icon, Ring, PilotChart, StatusBadge, Avatar, Badge } from './ui';
import { nextStep, ageInDays, byAttention, categoryLabel } from './helpers';

export default async function Overview() {
  const view = await loadPilot();
  const s = summarize(view.data, { now: view.now, pilot: view.pilot, holidays: view.holidays });
  const report = view.costs ? sponsorReport(s, view.costs) : null;
  const rows = byAttention(view.data.requests, s.requests.stalledIds).slice(0, 6);
  const team = (id: string) => view.teams[id] ?? 'Founder';
  const median = s.timeToConfirmation.medianDays;
  const usedShare = s.uses.target ? Math.min(100, Math.round((s.uses.count / s.uses.target) * 100)) : 0;
  const failures = Object.entries(s.closeReasons).filter(([, n]) => n > 0);

  return <>
    <header className="lk-top">
      <div>
        <h1>Pilot overview</h1>
        <p>{s.uses.count} of {s.uses.target} confirmed uses so far. {s.requests.stalled ? `${s.requests.stalled} request${s.requests.stalled === 1 ? ' has' : 's have'} had no change for more than ${s.pilot.stalledAfterDays} working days.` : 'No request is stalled.'}</p>
      </div>
      <div className="lk-top__actions">
        <span className="lk-chip"><Icon name="clock" />Day {s.day} of {s.pilot.days}</span>
        <Link className="lk-btn" href="/dashboard/report"><Icon name="download" />Sponsor report</Link>
        <Link className="lk-btn lk-btn--primary" href="/dashboard/requests?status=valid">Propose a slot</Link>
      </div>
    </header>

    <section className="lk-kpis" aria-label="Pilot measures">
      <article className="lk-card lk-kpi">
        <p className="lk-kpi__label"><Icon name="check" />Confirmed uses</p>
        <div className="lk-kpi__row"><div><strong className="lk-kpi__value">{s.uses.count}</strong><span className="lk-kpi__of">of {s.uses.target} · {usedShare}%</span></div><Ring value={s.uses.count} max={s.uses.target} label={`${s.uses.count} of ${s.uses.target} target uses`} /></div>
        <p className="lk-kpi__foot">{s.uses.teams} of {s.uses.teamTarget} teams needed</p>
      </article>
      <article className="lk-card lk-kpi">
        <p className="lk-kpi__label"><Icon name="clock" />Time to confirmation</p>
        <div className="lk-kpi__row"><div><strong className="lk-kpi__value">{median ?? '—'}</strong><span className="lk-kpi__of">{median === null ? 'no bookings yet' : `working day${median === 1 ? '' : 's'}, median`}</span></div></div>
        <p className="lk-kpi__foot">{median === null ? `Target ${s.timeToConfirmation.target} days or less` : <Badge tone={median <= s.timeToConfirmation.target ? 'green' : 'red'}>{median <= s.timeToConfirmation.target ? 'Within' : 'Over'} the {s.timeToConfirmation.target}-day target</Badge>} <span>from {s.timeToConfirmation.samples} bookings</span></p>
      </article>
      <article className="lk-card lk-kpi">
        <p className="lk-kpi__label"><Icon name="inbox" />Open requests</p>
        <div className="lk-kpi__row"><div><strong className="lk-kpi__value">{s.requests.open}</strong><span className="lk-kpi__of">of {s.requests.total} received</span></div></div>
        <p className="lk-kpi__foot">{s.requests.stalled ? <Badge tone="amber">{s.requests.stalled} stalled</Badge> : <Badge tone="green">None stalled</Badge>} <span>{s.requests.valid} reviewed as valid</span></p>
      </article>
      <article className="lk-card lk-kpi">
        <p className="lk-kpi__label"><Icon name="desk" />Capacity left</p>
        <div className="lk-kpi__row"><div><strong className="lk-kpi__value">{s.capacity.remaining}</strong><span className="lk-kpi__of">of {s.capacity.offered} places</span></div></div>
        <div className="lk-bar" role="img" aria-label={`${s.capacity.taken} of ${s.capacity.offered} places booked`}><i style={{ width: `${s.capacity.offered ? (s.capacity.taken / s.capacity.offered) * 100 : 0}%` }} /></div>
        <p className="lk-kpi__foot">{s.flags.tooFewSlots ? <Badge tone="red">Fewer than {s.pilot.minimumSlots} real slots</Badge> : <span>{s.capacity.slots} verified slots</span>}</p>
      </article>
    </section>

    <section className="lk-grid">
      <article className="lk-card lk-card--chart">
        <header className="lk-card__head"><div><h2>Requests to confirmed use</h2><p>Cumulative, across the {s.pilot.days}-day pilot</p></div>
          <ul className="lk-legend"><li><i className="lk-key lk-key--requests" />Requests</li><li><i className="lk-key lk-key--booked" />Booked</li><li><i className="lk-key lk-key--used" />Used</li></ul></header>
        <PilotChart series={s.series} days={s.pilot.days} target={s.uses.target} />
        <div className="lk-chart-stats">
          <div><small>Requests received</small><strong>{s.requests.total}</strong></div>
          <div><small>Bookings confirmed</small><strong>{s.bookings.confirmed}</strong></div>
          <div><small>Days left</small><strong>{s.daysLeft}</strong></div>
        </div>
      </article>

      <article className="lk-card">
        <header className="lk-card__head"><div><h2>Where requests go</h2><p>Reviewed requests by furthest step</p></div><Badge tone="green">Live count</Badge></header>
        <p className="lk-big">{s.uses.count}<span> used of {s.requests.valid} reviewed</span></p>
        <div className="lk-stack" role="img" aria-label={s.funnel.map(f => `${f.label} ${f.n}`).join(', ')}>
          {s.funnel.map(f => <i key={f.key} className={`lk-stack__${f.key}`} style={{ flexGrow: Math.max(f.n, 0.0001) }} />)}
        </div>
        <ul className="lk-rows">
          {s.funnel.map(f => <li key={f.key}><span><i className={`lk-dot lk-dot--${f.key}`} />{f.label}</span><strong>{f.n}</strong></li>)}
        </ul>
        <p className="lk-subhead">Why requests fell through</p>
        <ul className="lk-rows lk-rows--muted">
          {failures.length ? failures.map(([key, n]) => <li key={key}><span>{key === 'no_show' ? 'No-show' : key[0].toUpperCase() + key.slice(1)}</span><strong>{n}</strong></li>) : <li><span>Nothing has fallen through yet</span></li>}
        </ul>
      </article>

      <article className="lk-card lk-card--table">
        <header className="lk-card__head"><div><h2>Request pipeline</h2><p>{s.requests.open} open of {s.requests.total}</p></div><Link className="lk-btn" href="/dashboard/requests">All requests</Link></header>
        <div className="lk-table-wrap" role="region" aria-label="Recent requests" tabIndex={0}>
          <table className="lk-table">
            <thead><tr><th scope="col">Team</th><th scope="col">Need</th><th scope="col">Stage</th><th scope="col">Next step</th><th scope="col" className="lk-num">Idle</th></tr></thead>
            <tbody>{rows.map(r => <tr key={r.id} className={s.requests.stalledIds.includes(r.id) ? 'is-stalled' : ''}>
              <td><span className="lk-team"><Avatar name={team(r.founder_id)} />{team(r.founder_id)}</span></td>
              <td><span className="lk-need">{r.need ?? categoryLabel(r.category)}</span><small>{categoryLabel(r.category)}</small></td>
              <td><StatusBadge status={r.status} reason={r.close_reason} /></td>
              <td>{nextStep(r, view.data)}</td>
              <td className="lk-num">{['used', 'closed', 'booked'].includes(r.status) ? '—' : `${ageInDays(r, view.now)}d`}</td>
            </tr>)}</tbody>
          </table>
        </div>
      </article>

      <article className="lk-card lk-card--report">
        <header className="lk-card__head"><div><h2><Icon name="report" /> Sponsor update</h2><p>Aggregated: no names, emails or notes</p></div><Badge tone="amber">Draft</Badge></header>
        <div className="lk-note">
          <p className="lk-subhead">Highlights</p>
          <ul className="lk-bullets">
            <li>{s.uses.count} resources used by {s.uses.teams} different teams, each confirmed by the provider.</li>
            <li>{s.capacity.offered} places offered; {s.bookings.confirmed} bookings confirmed.</li>
            <li>{failures.length ? `Biggest cause of non-use so far: ${report?.biggestBottleneck ?? 'see report'}.` : 'No request has fallen through yet.'}</li>
          </ul>
          <div className="lk-minis">
            <div><small>Uses</small><strong>{s.uses.count}</strong><i className="lk-mini lk-mini--green" /></div>
            <div><small>Cost per use</small><strong>{report?.cost.perUseEtb ? `ETB ${report.cost.perUseEtb.toLocaleString('en-US')}` : '—'}</strong><i className="lk-mini lk-mini--amber" /></div>
            <div><small>Median days</small><strong>{median ?? '—'}</strong><i className="lk-mini lk-mini--blue" /></div>
          </div>
          <p className="lk-subhead">Ask</p>
          <p>Would you run a second cohort, who would pay, and what budget can you authorise?</p>
        </div>
        <div className="lk-card__actions"><Link className="lk-btn" href="/dashboard/report">Open report</Link></div>
      </article>
    </section>
  </>;
}
