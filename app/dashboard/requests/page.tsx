import Link from 'next/link';
import { loadPilot } from '../../../utils/pilot-data';
import { summarize, requestStatuses, statusLabels } from '../../../src/pilot.js';
import { StatusBadge, Avatar } from '../ui';
import { nextStep, ageInDays, byAttention, categoryLabel, shortDate } from '../helpers';

export default async function Requests({ searchParams }: { searchParams: Promise<{ status?: string; q?: string }> }) {
  const params = await searchParams;
  const view = await loadPilot();
  const s = summarize(view.data, { now: view.now });
  const status = requestStatuses.includes(params.status ?? '') ? params.status! : '';
  const q = (params.q ?? '').trim().toLowerCase().slice(0, 80);
  const team = (id: string) => view.teams[id] ?? 'Founder';
  const rows = byAttention(view.data.requests, s.requests.stalledIds)
    .filter(r => !status || r.status === status)
    .filter(r => !q || `${team(r.founder_id)} ${r.need ?? ''} ${r.category}`.toLowerCase().includes(q));
  const countFor = (key: string) => view.data.requests.filter(r => r.status === key).length;
  const link = (value: string) => `/dashboard/requests${value || q ? `?${new URLSearchParams({ ...(value && { status: value }), ...(q && { q }) })}` : ''}`;

  return <>
    <header className="lk-top">
      <div><h1>Requests</h1><p>Every request a founder submitted privately. Coordinator notes are kept separately and never reach founders, providers or sponsors.</p></div>
    </header>
    <nav className="lk-filters" aria-label="Filter by stage">
      <Link className="lk-filter" href={link('')} aria-current={!status ? 'true' : undefined}>All <span>{view.data.requests.length}</span></Link>
      {requestStatuses.map(key => <Link key={key} className="lk-filter" href={link(key)} aria-current={status === key ? 'true' : undefined}>{(statusLabels as Record<string, string>)[key]} <span>{countFor(key)}</span></Link>)}
    </nav>
    <article className="lk-card lk-card--table">
      <header className="lk-card__head"><div><h2>{rows.length} request{rows.length === 1 ? '' : 's'}</h2><p>{q ? `Matching “${q}”. ` : ''}Stalled requests are marked on the left and listed first.</p></div></header>
      {rows.length ? <div className="lk-table-wrap"><table className="lk-table">
        <thead><tr><th scope="col">Team</th><th scope="col">Need</th><th scope="col">Received</th><th scope="col">Stage</th><th scope="col">Owner</th><th scope="col">Next step</th><th scope="col" className="lk-num">Idle</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r.id} className={s.requests.stalledIds.includes(r.id) ? 'is-stalled' : ''}>
          <td><span className="lk-team"><Avatar name={team(r.founder_id)} />{team(r.founder_id)}</span></td>
          <td><span className="lk-need">{r.need ?? '—'}</span><small>{categoryLabel(r.category)}{r.needed_by ? ` · by ${shortDate(r.needed_by)}` : ''}</small></td>
          <td>{shortDate(r.created_at)}</td>
          <td><StatusBadge status={r.status} reason={r.close_reason} /></td>
          <td>{r.owner ?? 'Unassigned'}</td>
          <td>{nextStep(r, view.data)}</td>
          <td className="lk-num">{['used', 'closed', 'booked'].includes(r.status) ? '—' : `${ageInDays(r, view.now)}d`}</td>
        </tr>)}</tbody>
      </table></div> : <p className="lk-empty">No requests match this filter.</p>}
    </article>
  </>;
}
