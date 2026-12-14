import type { Metadata } from 'next';
import Link from 'next/link';
import './dashboard.css';
import DashboardNav from './nav';
import { Icon, Meter, Avatar } from './ui';
import { loadPilot, demoReasonText } from '../../utils/pilot-data';
import { summarize, categoryLabels } from '../../src/pilot.js';

export const metadata: Metadata = { title: 'Pilot dashboard · Leake', robots: { index: false } };
export const dynamic = 'force-dynamic';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const view = await loadPilot();
  const s = summarize(view.data, { now: view.now, pilot: view.pilot, holidays: view.holidays });
  const categories = [...new Set(view.data.offers.filter(o => o.verified_at).map(o => o.category))];
  return <div className="lk-app">
    <a href="#pilot-content" className="lk-skip">Skip to dashboard content</a>
    <aside className="lk-side">
      <div className="lk-side__brand">
        <Link href="/" className="lk-logo" aria-label="Leake home"><span aria-hidden="true">✳</span> leake</Link>
      </div>
      <div className="lk-workspace">
        <span className="lk-workspace__mark" aria-hidden="true"><Icon name="desk" /></span>
        <span><strong>{view.mode === 'demo' ? 'Example Hub pilot' : 'Hub pilot'}</strong><small>{categories.map(c => (categoryLabels as Record<string, string>)[c]).join(' · ') || 'No verified offers yet'}</small></span>
      </div>
      <form action="/dashboard/requests" className="lk-search" role="search">
        <Icon name="search" /><label className="sr-only" htmlFor="lk-search">Search requests</label>
        <input id="lk-search" name="q" placeholder="Search requests" />
      </form>
      <DashboardNav counts={{ requests: s.requests.open, offers: view.data.offers.length }} />
      <p className="lk-side__label">Pilot rules</p>
      <ul className="lk-pins">
        <li><i className="lk-dot lk-dot--green" />Count use only when confirmed</li>
        <li><i className="lk-dot lk-dot--amber" />Consent before contact</li>
        <li><i className="lk-dot lk-dot--blue" />No money held by Leake</li>
      </ul>
      <div className="lk-side__foot">
        <div className="lk-live">
          <p><i className="lk-dot lk-dot--green lk-dot--pulse" />{s.day > 0 ? 'Pilot is running' : 'Pilot not started'}<span>Day {s.day} of {s.pilot.days}</span></p>
          <small>Target: {s.pilot.targetUses} confirmed uses across {s.pilot.targetTeams} teams. {s.uses.count} so far.</small>
          <Meter value={Math.round((s.day / s.pilot.days) * 10)} max={10} label={`${s.day} of ${s.pilot.days} days elapsed`} />
        </div>
        <div className="lk-viewer"><Avatar name={view.viewer.name} /><span><strong>{view.viewer.name}</strong><small>{view.viewer.detail}</small></span></div>
      </div>
    </aside>
    <main id="pilot-content" tabIndex={-1} className="lk-main">
      {view.mode === 'demo' && <p className="lk-demo" role="note"><strong>Demo data.</strong> A fictional cohort: no real hub, founder or result. {view.reason ? demoReasonText[view.reason] : ''} {view.reason === 'signed-out' && <Link href="/account">Sign in</Link>}</p>}
      {children}
    </main>
  </div>;
}
