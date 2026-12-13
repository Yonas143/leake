import {loadPilot} from '../../../utils/pilot-data';
import {createClient} from '../../../utils/supabase/server';
import {savePilot,recordCost} from '../actions';
import SubmitButton from '../../submit-button';
export default async function Settings({searchParams}:{searchParams:Promise<{notice?:string}>}) {
 const params=await searchParams; const view=await loadPilot();
 if(view.mode!=='live')return <><h1>Pilot settings</h1><p>Sign in as a coordinator on a configured deployment to edit a live cohort. Demo settings cannot be saved.</p></>;
 const supabase=await createClient();
 const {data:p,error}=await supabase.from('leake_pilots').select('*').eq('id',view.pilotId!).single();
 const {data:costs,error:costError}=await supabase.from('leake_pilot_costs').select('id,week_of,minutes,hourly_rate_etb,expense_etb,staff_in_kind,note').eq('pilot_id',view.pilotId!).order('created_at',{ascending:false}).limit(100);
 if(error||!p)return <p role="alert">Settings could not be loaded.</p>;
 const fields:[string,string,number,number][]=[['days','Length in calendar days',1,366],['invited_teams','Teams invited',0,10000],['target_uses','Target confirmed uses',1,10000],['target_teams','Target unique teams',1,10000],['target_median_days','Target confirmation time (working days)',0,366],['stalled_after_days','Flag stalled requests after working days',1,60],['minimum_slots','Minimum slots',1,10000],['expiry_days','Expire unanswered proposals after working days',1,30]];
 return <><h1>Pilot settings and costs</h1>{params.notice&&<p role="status">{params.notice.slice(0,300)}</p>}
 <article className="lk-card"><h2>Active cohort</h2><p>Confirm these settings with the host before launch. Expiry runs when a coordinator loads the dashboard; changing its threshold may expire existing proposals on the next load.</p><form action={savePilot} className="portal-form"><input type="hidden" name="id" value={p.id}/>
 <label>Name<input name="name" required minLength={2} maxLength={120} defaultValue={p.name}/></label><label>Start date<input type="date" name="starts_on" required defaultValue={p.starts_on}/></label>
 {fields.map(([key,label,min,max])=><label key={key}>{label}<input type="number" name={key} required min={min} max={max} defaultValue={p[key]}/></label>)}
 <label>Host baseline confirmation time (working days; blank means unknown)<input type="number" name="baseline_days" min={0} max={366} step="0.1" defaultValue={p.baseline_days??''}/></label>
 <label>Public holidays (Gregorian YYYY-MM-DD, separated by spaces or commas)<textarea name="holidays" maxLength={2000} defaultValue={(p.holidays??[]).join(', ')}/></label>
 <label>Holiday calendar source, year and verification date<input name="calendar_source" maxLength={1000} defaultValue={p.calendar_source??''}/></label><SubmitButton>Save cohort settings</SubmitButton></form></article>
 <article className="lk-card"><h2>Record weekly time and expenses</h2><p>Append actual time and costs. Use a reasonable documented hourly valuation even for staff time contributed in kind; it is included in total economic cost. Corrections require an administrator, preserving the record.</p>
 <form action={recordCost} className="portal-form"><input type="hidden" name="id" value={p.id}/><label>Week beginning<input type="date" name="week_of" required/></label><label>Staff minutes<input type="number" name="minutes" min={0} max={10080} required/></label><label>Hourly valuation (ETB)<input type="number" name="hourly_rate_etb" min={0} max={1000000} step="0.01" required/></label><label>Other expenses (ETB)<input type="number" name="expense_etb" min={0} max={100000000} step="0.01" defaultValue={0} required/></label><label><input type="checkbox" name="staff_in_kind"/>Staff time contributed in kind</label><label>Valuation source or expense note<input name="note" maxLength={500}/></label><SubmitButton>Add weekly record</SubmitButton></form>
 {costError?<p role="alert">Cost records could not be loaded.</p>:costs?.map(c=><p key={c.id}>{c.week_of}: {c.minutes} minutes at ETB {c.hourly_rate_etb}/hour{c.staff_in_kind?' (in kind)':''}; expenses ETB {c.expense_etb}. {c.note}</p>)}</article></>;
}
