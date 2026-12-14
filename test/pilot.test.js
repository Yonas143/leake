import { test } from 'node:test';
import assert from 'node:assert/strict';
import { workingDaysBetween, median, summarize, sponsorReport } from '../src/pilot.js';
import { demoData, demoNow, demoCosts } from '../src/pilot-demo.js';

test('working days skip weekends and count the end day', () => {
  assert.equal(workingDaysBetween('2027-01-11', '2027-01-11'), 0); // Monday, same day
  assert.equal(workingDaysBetween('2027-01-11', '2027-01-12'), 1);
  assert.equal(workingDaysBetween('2027-01-15', '2027-01-18'), 1); // Friday to Monday
  assert.equal(workingDaysBetween('2027-01-13', '2027-01-19'), 4);
  assert.equal(workingDaysBetween('2027-01-19', '2027-01-13'), 0);
});

test('median handles odd, even and empty inputs', () => {
  assert.equal(median([3, 1, 2]), 2);
  assert.equal(median([4, 1, 2, 3]), 2.5);
  assert.equal(median([]), null);
});

test('the demo cohort produces the numbers the dashboard shows', () => {
  const s = summarize(demoData, { now: demoNow });
  assert.equal(s.day, 18);
  assert.deepEqual([s.uses.count, s.uses.teams], [3, 3], 'only provider-confirmed uses count');
  assert.equal(s.timeToConfirmation.medianDays, 2);
  assert.equal(s.timeToConfirmation.samples, 6);
  assert.deepEqual(s.capacity, { slots: 9, offered: 9, taken: 5, remaining: 4 }, 'unverified offers are not counted as capacity');
  assert.deepEqual([s.requests.total, s.requests.valid, s.requests.invalid, s.requests.open], [10, 8, 1, 4]);
  assert.deepEqual(s.requests.stalledIds.sort(), ['demo-request-6', 'demo-request-7', 'demo-request-8']);
  assert.deepEqual(s.funnel.map(step => step.n), [8, 7, 6, 3]);
  assert.deepEqual([s.closeReasons.cancelled, s.closeReasons.no_show, s.closeReasons.unavailable], [1, 1, 1]);
  assert.equal(s.series.length, 18);
  assert.deepEqual(s.series.at(-1), { date: '2027-01-28', requests: 10, booked: 5, used: 3 });
  assert.equal(s.flags.targetMet, false);
});

test('the sponsor report is aggregated and prices each verified use', () => {
  const report = sponsorReport(summarize(demoData, { now: demoNow }), demoCosts);
  assert.equal(report.cost.totalEtb, 12400);
  assert.equal(report.cost.perUseEtb, 4133);
  assert.equal(report.delivered.uses, 3);
  assert.ok(!JSON.stringify(report).includes('demo-founder'), 'no founder identifiers in the report');
  assert.equal(sponsorReport(summarize({ requests: [], bookings: [], slots: [], offers: [] }), demoCosts).cost.perUseEtb, null);
});

test('holiday weeks exclude supplied holidays without double-counting weekends or duplicates',()=>{
 assert.equal(workingDaysBetween('2027-01-06','2027-01-11',['2027-01-07','2027-01-07','2027-01-09']),2);
 assert.equal(workingDaysBetween('2027-01-07','2027-01-07',['2027-01-07']),0);
 const regular=summarize(demoData,{now:demoNow});
 const holidays=['2027-01-12','2027-01-13','2027-01-14','2027-01-15','2027-01-18','2027-01-19','2027-01-20','2027-01-21','2027-01-22','2027-01-25','2027-01-26','2027-01-27','2027-01-28'];
 const holiday=summarize(demoData,{now:demoNow,holidays});
 assert.ok(holiday.timeToConfirmation.medianDays<regular.timeToConfirmation.medianDays);
 assert.ok(holiday.requests.stalled<regular.requests.stalled);
});
