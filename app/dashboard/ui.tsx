import type { ReactNode } from 'react';
import { statusLabels, closeReasonLabels } from '../../src/pilot.js';

const paths: Record<string, ReactNode> = {
  overview: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
  requests: <><path d="M4 5h16M4 12h16M4 19h10" /></>,
  offers: <><rect x="3" y="6" width="18" height="13" rx="2" /><path d="M3 11h18M8 3v5M16 3v5" /></>,
  report: <><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h7M9 17h5" /></>,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="m20 20-4-4" /></>,
  check: <><path d="m5 12.5 4.5 4.5L19 7" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  inbox: <><path d="M4 13 6.5 5h11L20 13v6H4z" /><path d="M4 13h4.5l1 2h5l1-2H20" /></>,
  desk: <><rect x="3" y="8" width="18" height="4" rx="1" /><path d="M5 12v7M19 12v7M9 12v4h6v-4" /></>,
  download: <><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" /></>,
  arrow: <><path d="M7 17 17 7M8 7h9v9" /></>,
  home: <><path d="M4 11 12 4l8 7v9H4z" /><path d="M10 20v-5h4v5" /></>,
  user: <><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c1-4 3.8-6 7-6s6 2 7 6" /></>,
};
export function Icon({ name, size = 16 }: { name: keyof typeof paths | string; size?: number }) {
  return <svg className="lk-icon" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

const tone: Record<string, string> = { submitted: 'neutral', valid: 'blue', proposed: 'amber', booked: 'violet', used: 'green', closed: 'red' };
export function StatusBadge({ status, reason }: { status: string; reason?: string | null }) {
  const label = status === 'closed' && reason ? (closeReasonLabels as Record<string, string>)[reason] ?? 'Closed' : (statusLabels as Record<string, string>)[status] ?? status;
  return <span className={`lk-badge lk-badge--${tone[status] ?? 'neutral'}`}>{label}</span>;
}
export function Badge({ children, tone: t = 'neutral' }: { children: ReactNode; tone?: string }) {
  return <span className={`lk-badge lk-badge--${t}`}>{children}</span>;
}

export function Ring({ value, max, label }: { value: number; max: number; label: string }) {
  const r = 22, c = 2 * Math.PI * r, share = Math.min(1, max ? value / max : 0);
  return <svg className="lk-ring" width="60" height="60" viewBox="0 0 60 60" role="img" aria-label={label}>
    <circle cx="30" cy="30" r={r} className="lk-ring__track" />
    <circle cx="30" cy="30" r={r} className="lk-ring__value" strokeDasharray={`${c * share} ${c}`} transform="rotate(-90 30 30)" />
  </svg>;
}

export function Meter({ value, max, label }: { value: number; max: number; label: string }) {
  return <div className="lk-meter" role="img" aria-label={label}>{Array.from({ length: max }, (_, i) => <i key={i} className={i < value ? 'is-on' : ''} />)}</div>;
}

type Point = { date: string; requests: number; booked: number; used: number };
/** Cumulative requests, bookings and confirmed uses across the pilot window, with the use target. */
export function PilotChart({ series, days, target }: { series: Point[]; days: number; target: number }) {
  const w = 640, h = 230, left = 34, right = 12, top = 14, bottom = 26;
  const max = Math.max(target + 1, ...series.map(p => p.requests), 4);
  const x = (i: number) => left + (i / Math.max(1, days - 1)) * (w - left - right);
  const y = (v: number) => top + (1 - v / max) * (h - top - bottom);
  const line = (key: keyof Omit<Point, 'date'>) => series.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)} ${y(p[key]).toFixed(1)}`).join(' ');
  const area = series.length ? `${line('used')} L${x(series.length - 1).toFixed(1)} ${y(0)} L${x(0)} ${y(0)} Z` : '';
  const ticks = [0, Math.round(max / 2), max];
  const last = series.at(-1);
  const summary = last ? `By ${last.date}: ${last.requests} requests, ${last.booked} bookings, ${last.used} confirmed uses against a target of ${target}.` : 'No pilot activity yet.';
  return <svg className="lk-chart" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={summary} preserveAspectRatio="none">
    <defs><linearGradient id="lk-used-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--lk-green)" stopOpacity=".28" /><stop offset="1" stopColor="var(--lk-green)" stopOpacity="0" /></linearGradient></defs>
    {ticks.map(t => <g key={t}><line x1={left} x2={w - right} y1={y(t)} y2={y(t)} className="lk-chart__grid" /><text x={left - 8} y={y(t) + 4} className="lk-chart__axis" textAnchor="end">{t}</text></g>)}
    {[1, 8, 15, 22, 29].filter(d => d <= days).map(d => <text key={d} x={x(d - 1)} y={h - 6} className="lk-chart__axis" textAnchor="middle">Day {d}</text>)}
    <line x1={left} x2={w - right} y1={y(target)} y2={y(target)} className="lk-chart__target" />
    <text x={w - right} y={y(target) - 6} className="lk-chart__target-label" textAnchor="end">Target: {target} uses</text>
    {area && <path d={area} fill="url(#lk-used-fill)" />}
    <path d={line('requests')} className="lk-chart__line lk-chart__line--requests" />
    <path d={line('booked')} className="lk-chart__line lk-chart__line--booked" />
    <path d={line('used')} className="lk-chart__line lk-chart__line--used" />
    {last && <circle cx={x(series.length - 1)} cy={y(last.used)} r="4" className="lk-chart__dot" />}
  </svg>;
}

export const initials = (name: string) => name.split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
export function Avatar({ name }: { name: string }) {
  const hue = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) % 5;
  return <span className={`lk-avatar lk-avatar--${hue}`} aria-hidden="true">{initials(name)}</span>;
}
