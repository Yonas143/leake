'use client';
export default function ReportControls() {
  return <div className="lk-top__actions"><a className="outline-button" href="/dashboard/report/export">Download aggregate CSV</a><button className="outline-button" onClick={()=>window.print()}>Print / Save as PDF</button></div>;
}
