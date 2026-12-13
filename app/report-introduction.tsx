import SubmitButton from './submit-button';
import { reportIntroduction } from './safety-actions';
export default function ReportIntroduction({id,returnTo}: {id:string;returnTo:'/requests'|'/provider'}) {
  return <details><summary>Report and block this introduction</summary><form action={reportIntroduction} className="portal-form"><input type="hidden" name="id" value={id}/><input type="hidden" name="returnTo" value={returnTo}/><label>What happened?<textarea name="reason" minLength={10} maxLength={2000} required/></label><p>Only coordinators see your report. This stops further introductions with this member and revokes contact access here. Contact details already shared cannot be recalled. For a confirmed booking, ask the coordinator to arrange cancellation safely.</p><SubmitButton className="outline-button">Send report and block</SubmitButton></form></details>;
}
