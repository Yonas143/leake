import AccountsUnavailable from '../accounts-unavailable';
import { accountsConfigured } from '../../utils/supabase/config';
import RegistrationInbox from './registration-inbox';
import WebsiteInbox from './website-inbox';
import SubmitButton from '../submit-button';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient } from '../../utils/supabase/server';
import { kinds, statuses, kindLabels, type Kind, type Status, type Submission } from '../../utils/submissions';
import { changeStatus } from './actions';
export const dynamic = 'force-dynamic';
export default async function Admin({ searchParams }: { searchParams: Promise<{ kind?: string; status?: string; q?: string; page?: string; notice?: string; intake_cursor?: string; reports?: string }> }) {
  const params = await searchParams;
  if (!accountsConfigured()) return <AccountsUnavailable />;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/account?notice=Sign%20in%20with%20your%20admin%20account%20to%20continue.');
  const { data: admin, error: accessError } = await supabase.from('leake_admins').select('user_id').eq('user_id', user.id).maybeSingle();
  if (accessError || !admin) return <div className="portal wrap"><header className="portal-header"><a className="wordmark" href="/">leake</a><Link href="/account">Your account</Link></header><main><h1 className="portal-title">Admin access required.</h1><p className="portal-intro">{accessError ? 'Admin access could not be verified. Please try again later.' : 'This account is not an authorized Leake administrator.'}</p><p>Signing up does not grant admin access.</p></main></div>;
  const kind = kinds.includes(params.kind as Kind) ? params.kind! : '';
  const status = statuses.includes(params.status as Status) ? params.status! : '';
  const q = (params.q ?? '').trim().slice(0, 120).replace(/[\\%_]/g, '');
  const page = Math.max(1, Math.min(10000, Number.parseInt(params.page ?? '1') || 1));
  let query = supabase.from('leake_submissions').select('id,user_id,kind,title,message,status,created_at', { count: 'exact' }).order('created_at', { ascending: false }).order('id', { ascending: false });
  if (kind) query = query.eq('kind', kind);
  if (status) query = query.eq('status', status);
  if (q) query = query.ilike('title', `%${q}%`);
  const { data, error, count } = await query.range((page - 1) * 25, page * 25 - 1);
  const pageLink = (value: number) => `/admin?${new URLSearchParams({ kind, status, q, page: String(value) })}`;
  return <div className="portal wrap"><header className="portal-header"><a className="wordmark" href="/">leake</a><nav aria-label="Admin navigation"><Link href="/account">Your account</Link><a href="/">View site</a></nav></header><main><h1 className="portal-title">Community inbox.</h1><p className="portal-intro">Review private waitlist, team, partnership, feature, and issue submissions.</p>{params.notice && <p className="portal-notice" role="status">{params.notice.slice(0, 400)}</p>}
  <form className="admin-filters" action="/admin"><label>Category<select name="kind" defaultValue={kind}><option value="">All categories</option>{kinds.map(value => <option key={value} value={value}>{kindLabels[value]}</option>)}</select></label><label>Status<select name="status" defaultValue={status}><option value="">All statuses</option>{statuses.map(value => <option key={value}>{value}</option>)}</select></label><label>Search titles<input name="q" type="search" maxLength={120} defaultValue={q} /></label><button className="button">Apply filters</button></form>
  {error ? <p role="alert">Submissions could not be loaded. Please try again later.</p> : <><p className="caption">{count ?? 0} matching submissions. Page {page}.</p>{(data as Submission[] ?? []).map(item => <article className="submission-item" key={item.id}><div className="submission-meta"><span>{kindLabels[item.kind]}</span><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleString('en-GB', { timeZone: 'Africa/Addis_Ababa' })} EAT</time></div><h2>{item.title}</h2><p className="submission-message">{item.message}</p><p className="caption">Member ID: {item.user_id}</p><form action={changeStatus} className="status-form"><input type="hidden" name="id" value={item.id} /><label>Status<select name="status" defaultValue={item.status}>{statuses.map(value => <option key={value}>{value}</option>)}</select></label><SubmitButton className="outline-button">Save status</SubmitButton></form></article>)}{!data?.length && <p className="portal-intro">No submissions match these filters.</p>}<nav className="pagination" aria-label="Submission pages">{page > 1 && <Link className="text-link" href={pageLink(page - 1)}>Previous page</Link>}{page * 25 < (count ?? 0) && <Link className="text-link" href={pageLink(page + 1)}>Next page</Link>}</nav></>}
  <WebsiteInbox cursor={params.intake_cursor} /><RegistrationInbox cursor={params.reports}/></main><footer><p>Private admin area. Only explicitly authorized administrators can manage submissions.</p></footer></div>;
}
