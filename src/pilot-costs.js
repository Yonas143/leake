/** Include contributed staff time in economic cost, even when no cash changes hands. */
export function pilotCosts(rows) {
 if(!rows.length)return null;
 const minutes=rows.reduce((sum,r)=>sum+Number(r.minutes),0);
 const staff=rows.reduce((sum,r)=>sum+Number(r.minutes)/60*Number(r.hourly_rate_etb),0);
 return {coordinatorHours:minutes/60,hourlyRateEtb:minutes?staff/(minutes/60):0,otherCostsEtb:rows.reduce((sum,r)=>sum+Number(r.expense_etb),0),inKindMinutes:rows.filter(r=>r.staff_in_kind).reduce((sum,r)=>sum+Number(r.minutes),0)};
}
