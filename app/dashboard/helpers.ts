import { workingDaysBetween, closeReasonLabels, categoryLabels } from '../../src/pilot.js';
import type { PilotData, PilotRow } from '../../utils/pilot-data';

const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'Africa/Addis_Ababa' });
export const shortDate = (value?: string | null) => (value ? dateFormat.format(new Date(value)) : '—');
export const categoryLabel = (key: string) => (categoryLabels as Record<string, string>)[key] ?? key;

/** What the coordinator should do next for a request, in plain words. */
export function nextStep(request: PilotRow, data: PilotData): string {
  const intro = data.introductions.find(i => i.request_id === request.id && ['proposed', 'accepted'].includes(i.status));
  const booking = data.bookings.filter(b => b.request_id === request.id && b.status !== 'cancelled').at(-1);
  const slot = booking && data.slots.find(s => s.id === booking.slot_id);
  switch (request.status) {
    case 'submitted': return 'Review the request';
    case 'valid': if(data.introductions.some(i=>i.request_id===request.id && i.status==='expired')) return 'Expired: offer one replacement or close with a reason'; return data.bookings.some(b => b.request_id === request.id && b.status === 'cancelled') ? 'Offer a replacement slot' : 'Propose an eligible slot';
    case 'proposed':
      if (!intro) return 'Propose an eligible slot';
      if (intro.provider_consent == null && intro.founder_consent == null) return 'Waiting for both answers';
      return intro.provider_consent == null ? 'Waiting for the provider' : 'Waiting for the founder';
    case 'booked': return slot ? `Confirm use after ${shortDate(slot.starts_at)}` : 'Confirm use';
    case 'used': return 'Done';
    default: return (closeReasonLabels as Record<string, string>)[request.close_reason] ?? 'Closed';
  }
}

/** Working days since the request last changed. */
export const ageInDays = (request: PilotRow, now: string) => workingDaysBetween(request.updated_at ?? request.created_at, now);

/** Requests that need attention first: stalled, then new, then the rest by last change. */
export function byAttention(requests: PilotRow[], stalled: string[]) {
  const rank = (r: PilotRow) => (stalled.includes(r.id) ? 0 : r.status === 'submitted' ? 1 : ['valid', 'proposed'].includes(r.status) ? 2 : r.status === 'booked' ? 3 : 4);
  return [...requests].sort((a, b) => rank(a) - rank(b) || String(b.updated_at).localeCompare(String(a.updated_at)));
}
