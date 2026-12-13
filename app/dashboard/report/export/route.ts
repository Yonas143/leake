import { loadPilot } from '../../../../utils/pilot-data';
import { summarize, sponsorReport } from '../../../../src/pilot.js';
import { reportCsv } from '../../../../src/report-csv.js';
export async function GET() {
  const view=await loadPilot();
  const report=sponsorReport(summarize(view.data,{now:view.now,pilot:view.pilot,holidays:view.holidays}),view.costs ?? {coordinatorHours:0,hourlyRateEtb:0,otherCostsEtb:0});
  const output=view.costs?report:{...report,cost:null};
  return new Response(reportCsv({...output,baseline:view.baseline,inKindMinutes:view.costs?.inKindMinutes},view.mode),{headers:{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':`attachment; filename="leake-${view.mode}-report.csv"`,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}});
}
