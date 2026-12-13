/**
 * A fictional pilot cohort for the dashboard's demo mode and for tests. No real hub, founder,
 * partner or result is represented. Dates are fixed so the demo always renders the same.
 */
export const demoNow = '2027-01-28T12:00:00+03:00';
export const demoCosts = { coordinatorHours: 14, hourlyRateEtb: 600, otherCostsEtb: 4000 };

const f = n => `demo-founder-${n}`;
export const demoTeams = {
  [f(1)]: 'Harvest Link', [f(2)]: 'Coffee Ledger', [f(3)]: 'Clinic Queue', [f(4)]: 'Route Ten', [f(5)]: 'Lesson Loop',
  [f(6)]: 'Solar Stall', [f(7)]: 'Market Map', [f(8)]: 'Fresh Crate', [f(9)]: 'Craft Ledger', [f(10)]: 'Water Watch',
};

export const demoOffers = [
  { id: 'demo-offer-desk', title: 'Hot desk, full day', provider: 'Example Hub', category: 'workspace', status: 'published', verified_at: '2027-01-08T10:00:00Z', location: 'Example Hub, Addis Ababa', cancellation_terms: '24 hours notice' },
  { id: 'demo-offer-room', title: 'Meeting room, half day', provider: 'Example Hub', category: 'workspace', status: 'published', verified_at: '2027-01-08T10:00:00Z', location: 'Example Hub, Addis Ababa', cancellation_terms: '48 hours notice' },
  { id: 'demo-offer-lab', title: 'Prototype lab bench', provider: 'Example Makerspace', category: 'lab_time', status: 'draft', verified_at: null, location: 'Addis Ababa', cancellation_terms: 'Safety induction required' },
];

const slot = (n, offer, day) => ({ id: `demo-slot-${n}`, offer_id: offer, starts_at: `2027-01-${day}T09:00:00+03:00`, capacity: 1, status: 'open' });
export const demoSlots = [
  slot(1, 'demo-offer-desk', 14), slot(2, 'demo-offer-desk', 15), slot(3, 'demo-offer-desk', 18), slot(4, 'demo-offer-desk', 19),
  slot(5, 'demo-offer-desk', 21), slot(6, 'demo-offer-desk', 26), slot(7, 'demo-offer-desk', 27), slot(8, 'demo-offer-desk', 29),
  slot(9, 'demo-offer-room', 22), slot(10, 'demo-offer-lab', 25),
];

const req = (n, created, reviewed, status, extra = {}) => ({
  id: `demo-request-${n}`, founder_id: f(n), category: 'workspace', status, close_reason: null,
  created_at: `2027-01-${created}T10:00:00+03:00`, reviewed_at: reviewed && `2027-01-${reviewed}T11:00:00+03:00`,
  updated_at: `2027-01-${extra.updated ?? reviewed ?? created}T11:00:00+03:00`, owner: 'Coordinator (fictional)', ...extra,
});
export const demoRequests = [
  req(1, 11, 12, 'used', { need: 'Two desks for a week to onboard a new developer', updated: 19 }),
  req(2, 11, 12, 'used', { need: 'A quiet desk for supplier calls', updated: 16 }),
  req(3, 12, 13, 'booked', { need: 'One desk on Fridays for a month', updated: 19 }),
  req(4, 12, 13, 'used', { need: 'A meeting room for a user-testing session', updated: 21 }),
  req(5, 13, 14, 'closed', { need: 'A desk for a hackathon weekend prep', close_reason: 'no_show', updated: 19 }),
  req(6, 14, 15, 'proposed', { need: 'A desk near power for solar kit testing', updated: 21 }),
  req(7, 15, 18, 'valid', { need: 'Workspace for a two-person team, mornings', updated: 22 }),
  req(8, 18, null, 'submitted', { need: 'A desk next week while our office is repainted' }),
  req(9, 19, 20, 'closed', { need: 'Cash for rent', close_reason: 'invalid' }),
  req(10, 20, 21, 'closed', { need: 'A lab bench with a fume hood', category: 'lab_time', close_reason: 'unavailable' }),
];

const booking = (n, s, status, confirmed, used = null) => ({
  id: `demo-booking-${n}`, request_id: `demo-request-${n}`, slot_id: `demo-slot-${s}`, status,
  confirmed_at: `2027-01-${confirmed}T15:00:00+03:00`, used_on: used && `2027-01-${used}`,
});
export const demoBookings = [
  booking(1, 1, 'used', 14, 14), booking(2, 2, 'used', 13, 15), booking(3, 8, 'confirmed', 19),
  booking(4, 9, 'used', 15, 22), booking(5, 4, 'no_show', 15), booking(7, 5, 'cancelled', 20),
];

export const demoIntroductions = [1, 2, 3, 4, 5, 7].map(n => ({ id: `demo-intro-${n}`, request_id: `demo-request-${n}`, status: 'accepted' }))
  .concat([{ id: 'demo-intro-6', request_id: 'demo-request-6', status: 'proposed', founder_consent: true, provider_consent: null }]);

export const demoData = { requests: demoRequests, bookings: demoBookings, slots: demoSlots, offers: demoOffers, introductions: demoIntroductions };
