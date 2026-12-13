import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reportCsv} from '../src/report-csv.js';
import {summarize,sponsorReport} from '../src/pilot.js';
import {demoData,demoNow,demoCosts} from '../src/pilot-demo.js';
test('export uses the same aggregates as the page, excluding identities and unknown costs',()=>{
 const r=sponsorReport(summarize(demoData,{now:demoNow}),demoCosts);
 const csv=reportCsv({...r,notes:'DO_NOT_EXPORT',email:'private@example.invalid'},'demo');
 assert.ok(csv.includes('"Resources used","3"'));
 assert.ok(csv.includes('"Total cost ETB","12400"'));
 assert.ok(csv.includes('Fictional demo'));
 for(const secret of ['DO_NOT_EXPORT','private@example.invalid','demo-founder','request_id'])assert.ok(!csv.includes(secret));
 assert.ok(reportCsv({...r,cost:null},'live').includes('"Total cost ETB","Not recorded"'));
});
