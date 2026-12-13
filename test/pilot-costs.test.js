import {test} from 'node:test';import assert from 'node:assert/strict';
import {pilotCosts} from '../src/pilot-costs.js';
import {sponsorReport,summarize} from '../src/pilot.js';
test('in-kind staff time is valued in total cost, using weighted rates',()=>{
 const c=pilotCosts([{minutes:120,hourly_rate_etb:100,expense_etb:50,staff_in_kind:true},{minutes:60,hourly_rate_etb:200,expense_etb:0,staff_in_kind:false}]);
 assert.equal(c.coordinatorHours,3);assert.equal(c.inKindMinutes,120);
 assert.equal(sponsorReport(summarize({requests:[],bookings:[],slots:[],offers:[]}),c).cost.totalEtb,450);
 assert.equal(pilotCosts([]),null);
});
