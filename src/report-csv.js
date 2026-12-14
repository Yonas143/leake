/** Fixed aggregate-only allowlist. Never serialize source rows, identifiers, notes or contacts. */
export function reportCsv(report, mode) {
  const rows = [
    ['Report', mode === 'live' ? 'Live pilot' : 'Fictional demo'],
    ['Teams invited', report.eligible.invited], ['Valid requests', report.eligible.valid],
    ['Invalid requests', report.eligible.invalid], ['Withdrawn', report.eligible.withdrawn],
    ['Capacity offered', report.delivered.capacityOffered], ['Bookings confirmed', report.delivered.bookingsConfirmed],
    ['Resources used', report.delivered.uses], ['Unique teams', report.delivered.uniqueTeams],
    ['Median working days to confirmation', report.delivered.medianDaysToConfirmation],
    ['Host baseline working days', report.baseline],
    ['Staff minutes per confirmed use', report.cost && report.delivered.uses ? Math.round(report.cost.coordinatorHours*60/report.delivered.uses) : null],
    ['In-kind staff minutes', report.inKindMinutes],
    ['Coordinator hours', report.cost?.coordinatorHours], ['Total cost ETB', report.cost?.totalEtb], ['Cost per verified use ETB', report.cost?.perUseEtb],
    ...report.delivered.reasonsForNonUse.map(x=>[`Non-use: ${x.label}`,x.n]),
  ];
  const cell=value=>`"${String(value ?? 'Not recorded').replaceAll('"','""')}"`;
  return [['Metric','Value'],...rows].map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
}
