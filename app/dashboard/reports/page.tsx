import { createClient } from '../../../utils/supabase/server';
import { loadPilot } from '../../../utils/pilot-data';
export default async function Reports() {
  const view=await loadPilot();
  if(view.mode!=='live') return <><h1>Safety reports</h1><p>Private reports are available only to signed-in coordinators. No demo reports are shown.</p></>;
  const {data,error}=await (await createClient()).from('leake_introduction_reports').select('id,introduction_id,reporter_id,reported_id,reason,created_at').order('created_at',{ascending:false}).limit(100);
  return <><h1>Safety reports</h1><p>Coordinator-only. Keep reports separate from provider summaries and sponsor exports. Confirm any booking cancellation directly with the reporting member.</p>{error?<p role="alert">Reports could not be loaded.</p>:data?.length?data.map(r=><article className="lk-card" key={r.id}><h2>{view.teams[r.reporter_id]??'Member'} reported {view.teams[r.reported_id]??'another member'}</h2><p>{r.reason}</p><p><time dateTime={r.created_at}>{r.created_at}</time> · Introduction: {r.introduction_id}</p></article>):<p>No reports.</p>}</>;
}
