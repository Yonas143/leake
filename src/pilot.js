/**
 * Pilot metrics from the launch brief. Pure functions over plain rows, so the dashboard, the sponsor
 * report and the tests all use the same arithmetic. Counts a use only when a booking is marked used
 * (the provider or a coordinator confirmed it), never from clicks, introductions or approvals.
 */

export const categories = ['workspace', 'lab_time', 'office_hours', 'mentorship', 'service', 'credit_referral'];
export const categoryLabels = {
  workspace: 'Workspace', lab_time: 'Lab time', office_hours: 'Office hours',
  mentorship: 'Mentorship', service: 'Professional service', credit_referral: 'Credit referral',
};
export const requestStatuses = ['submitted', 'valid', 'proposed', 'booked', 'used', 'closed'];
export const statusLabels = {
  submitted: 'New', valid: 'Reviewed', proposed: 'Awaiting consent', booked: 'Booked', used: 'Used', closed: 'Closed',
};
export const closeReasons = ['cancelled', 'no_show', 'unavailable', 'ineligible', 'invalid', 'withdrawn', 'expired'];
export const closeReasonLabels = {
  cancelled: 'Cancelled', no_show: 'No-show', unavailable: 'Supply unavailable', ineligible: 'Ineligible',
  invalid: 'Invalid request', withdrawn: 'Withdrawn', expired: 'Expired',
};

/** The brief's pilot: one hub, ten founders, thirty days, five confirmed uses across three teams. */
export const defaultPilot = { startsOn: '2027-01-11', days: 30, invitedTeams: 10, targetUses: 5, targetTeams: 3, targetMedianDays: 3, stalledAfterDays: 3, minimumSlots: 5 };

const DAY = 86_400_000;
const dateOnly = value => new Date(`${String(value).slice(0, 10)}T00:00:00Z`);
const isWeekday = date => date.getUTCDay() !== 0 && date.getUTCDay() !== 6;

/** Monday–Friday days elapsed after `from`, up to and including `to`. Same day is 0. Dates in the optional holiday list are excluded. */
export function workingDaysBetween(from, to, holidays = []) {
  const excluded = new Set(holidays);
  let start = dateOnly(from), end = dateOnly(to);
  if (end <= start) return 0;
  let days = 0;
  for (let d = new Date(start.getTime() + DAY); d <= end; d = new Date(d.getTime() + DAY)) if (isWeekday(d) && !excluded.has(d.toISOString().slice(0, 10))) days++;
  return days;
}

export function median(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const activeBooking = b => ['confirmed', 'used', 'no_show'].includes(b.status);
const isValid = r => Boolean(r.reviewed_at) && !['invalid', 'withdrawn'].includes(r.close_reason ?? '');
const isOpen = r => !['used', 'closed'].includes(r.status);

/**
 * @param {{requests: any[], bookings: any[], slots: any[], offers: any[], introductions?: any[]}} data
 * @param {{now?: string | Date, pilot?: typeof defaultPilot, holidays?: string[]}} [options]
 */
export function summarize(data, { now = new Date(), pilot = defaultPilot, holidays = [] } = {}) {
  const { requests = [], bookings = [], slots = [], offers = [] } = data;
  const today = dateOnly(new Date(now).toISOString());
  const start = dateOnly(pilot.startsOn);
  const day = Math.min(pilot.days, Math.max(0, Math.floor((today - start) / DAY) + 1));

  const verifiedOffers = new Set(offers.filter(o => o.verified_at && o.status === 'published').map(o => o.id));
  const offeredSlots = slots.filter(s => verifiedOffers.has(s.offer_id) && s.status === 'open');
  const offered = offeredSlots.reduce((sum, s) => sum + (s.capacity ?? 1), 0);
  const offeredIds = new Set(offeredSlots.map(s => s.id));
  const taken = bookings.filter(b => activeBooking(b) && offeredIds.has(b.slot_id)).length;

  const byRequest = new Map(requests.map(r => [r.id, r]));
  const used = bookings.filter(b => b.status === 'used');
  const teams = new Set(used.map(b => byRequest.get(b.request_id)?.founder_id).filter(Boolean));

  const firstConfirmation = new Map();
  for (const b of bookings) {
    const prev = firstConfirmation.get(b.request_id);
    if (!prev || b.confirmed_at < prev) firstConfirmation.set(b.request_id, b.confirmed_at);
  }
  const samples = requests.filter(r => r.reviewed_at && firstConfirmation.has(r.id))
    .map(r => workingDaysBetween(r.reviewed_at, firstConfirmation.get(r.id), holidays));

  const reasons = Object.fromEntries(closeReasons.map(k => [k, 0]));
  for (const r of requests) if (r.close_reason) reasons[r.close_reason]++;
  reasons.expired += (data.introductions ?? []).filter(i=>i.status==='expired').length;
  reasons.cancelled += bookings.filter(b => b.status === 'cancelled').length;

  const valid = requests.filter(isValid);
  const introduced = new Set((data.introductions ?? []).map(i => i.request_id));
  const proposedCount = valid.filter(r => introduced.has(r.id) || firstConfirmation.has(r.id) || ['proposed', 'booked', 'used'].includes(r.status)).length;
  const bookedCount = valid.filter(r => firstConfirmation.has(r.id)).length;

  const open = requests.filter(isOpen);
  const stalled = open.filter(r => r.status !== 'booked' && workingDaysBetween(r.updated_at ?? r.created_at, today.toISOString(), holidays) > pilot.stalledAfterDays);

  return {
    pilot, day, daysLeft: pilot.days - day,
    requests: {
      total: requests.length, valid: valid.length,
      invalid: requests.filter(r => r.close_reason === 'invalid').length,
      withdrawn: requests.filter(r => r.close_reason === 'withdrawn').length,
      open: open.length, stalled: stalled.length, stalledIds: stalled.map(r => r.id),
    },
    capacity: { slots: offeredSlots.length, offered, taken, remaining: Math.max(0, offered - taken) },
    bookings: {
      confirmed: bookings.filter(activeBooking).length,
      cancelled: bookings.filter(b => b.status === 'cancelled').length,
      noShow: bookings.filter(b => b.status === 'no_show').length,
    },
    uses: { count: used.length, teams: teams.size, target: pilot.targetUses, teamTarget: pilot.targetTeams },
    timeToConfirmation: { medianDays: median(samples), samples: samples.length, target: pilot.targetMedianDays },
    closeReasons: reasons,
    funnel: [
      { key: 'valid', label: 'Reviewed', n: valid.length },
      { key: 'proposed', label: 'Slot proposed', n: proposedCount },
      { key: 'booked', label: 'Booked', n: bookedCount },
      { key: 'used', label: 'Used', n: used.length },
    ],
    series: dailySeries(data, start, Math.max(day, 1)),
    flags: {
      tooFewSlots: offeredSlots.length < pilot.minimumSlots,
      targetMet: used.length >= pilot.targetUses && teams.size >= pilot.targetTeams,
    },
  };
}

function dailySeries({ requests = [], bookings = [] }, start, days) {
  const points = [];
  for (let i = 0; i < days; i++) {
    const end = new Date(start.getTime() + (i + 1) * DAY).toISOString();
    points.push({
      date: new Date(start.getTime() + i * DAY).toISOString().slice(0, 10),
      requests: requests.filter(r => r.created_at < end).length,
      booked: bookings.filter(b => b.confirmed_at < end && b.status !== 'cancelled').length,
      used: bookings.filter(b => b.status === 'used' && b.used_on && `${b.used_on}T23:59:59Z` < end).length,
    });
  }
  return points;
}

/**
 * Aggregated sponsor report. No names, emails or notes: only counts and costs.
 * @param {ReturnType<typeof summarize>} summary
 * @param {{coordinatorHours: number, hourlyRateEtb: number, otherCostsEtb: number}} costs
 */
export function sponsorReport(summary, costs) {
  const totalEtb = Math.round(costs.coordinatorHours * costs.hourlyRateEtb + costs.otherCostsEtb);
  const failures = Object.entries(summary.closeReasons).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  return {
    eligible: { invited: summary.pilot.invitedTeams, valid: summary.requests.valid, invalid: summary.requests.invalid, withdrawn: summary.requests.withdrawn },
    delivered: {
      capacityOffered: summary.capacity.offered, bookingsConfirmed: summary.bookings.confirmed,
      uses: summary.uses.count, uniqueTeams: summary.uses.teams, medianDaysToConfirmation: summary.timeToConfirmation.medianDays,
      reasonsForNonUse: failures.map(([key, n]) => ({ key, label: closeReasonLabels[key], n })),
    },
    cost: { totalEtb, perUseEtb: summary.uses.count ? Math.round(totalEtb / summary.uses.count) : null, coordinatorHours: costs.coordinatorHours },
    biggestBottleneck: failures[0] ? closeReasonLabels[failures[0][0]] : null,
  };
}
