import SubmitButton from '../submit-button';
import Link from 'next/link';
import { createClient } from '../../utils/supabase/server';
import { kindLabels, kinds, type Kind, type Submission } from '../../utils/submissions';
import { signIn, signUp, signOut, submitInterest } from './actions';
export const dynamic = 'force-dynamic';
export default async function Account({ searchParams }: { searchParams: Promise<{ kind?: string; notice?: string }> }) {
  const params = await searchParams;
  const selected = kinds.includes(params.kind as Kind) ? params.kind : 'waitlist';
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const [submissions, admin] = user ? await Promise.all([
    supabase.from('leake_submissions').select('id,kind,title,message,status,created_at').order('created_at', { ascending: false }).limit(100),
    supabase.from('leake_admins').select('user_id').eq('user_id', user.id).maybeSingle(),
  ]) : [null, null];
  return <div className="portal wrap"><header className="portal-header"><a className="wordmark" href="/">leake</a><nav aria-label="Account navigation"><a href="/">Home</a><Link href="https://github.com/Yonas143/leake/issues/new/choose">Public GitHub forms</Link>{admin?.data && <Link href="/admin">Admin</Link>}</nav></header>
    <main><h1 className="portal-title">Your part starts here.</h1><p className="portal-intro">Create an account to save your interest privately. Your submissions are visible to you and authorized Leake admins.</p>
    {params.notice && <p role="status" className="portal-notice">{params.notice.slice(0, 400)}</p>}
    {!user ? <div className="auth-grid"><section><h2>Sign in</h2><form action={signIn} className="portal-form"><label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label><label>Password<input name="password" type="password" autoComplete="current-password" required maxLength={128} /></label><SubmitButton>Sign in</SubmitButton></form></section><section><h2>Create an account</h2><form action={signUp} className="portal-form"><label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label><label>Password<input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required aria-describedby="password-help" /></label><p id="password-help" className="caption">Use at least 12 characters. You may need to confirm your email.</p><SubmitButton>Create account</SubmitButton></form><p className="caption">Your email is used for account access. Do not submit confidential pitch decks or payment details.</p></section></div> : <>
    <div className="account-identity"><span>Signed in as {user.email}</span><form action={signOut}><SubmitButton className="outline-button">Sign out</SubmitButton></form></div>
    {submissions?.error ? <p role="alert" className="portal-notice">Private submissions are currently unavailable. Please use the public GitHub forms or return after database setup is complete.</p> : <section className="submission-compose"><h2>Share your interest</h2><form action={submitInterest} className="portal-form"><label>Category<select name="kind" defaultValue={selected}>{kinds.map(kind => <option key={kind} value={kind}>{kindLabels[kind]}</option>)}</select></label><label>Title<input name="title" minLength={3} maxLength={120} required placeholder="Your startup, idea, or contribution" /></label><label>Details<textarea name="message" rows={6} minLength={10} maxLength={5000} required placeholder="What are you looking for, offering, or hoping to improve?" /></label><p className="caption">Submitting interest does not create an investment, employment, equity, or partnership agreement.</p><SubmitButton>Save submission</SubmitButton></form></section>}
    <section className="saved-submissions"><h2>Your submissions</h2>{submissions?.error ? <p role="alert">We couldn’t load your submissions. Please try again later.</p> : submissions?.data?.length ? (submissions.data as Submission[]).map(item => <article className="submission-item" key={item.id}><div className="submission-meta"><span>{kindLabels[item.kind]}</span><span className="stage">{item.status}</span><time dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString('en-GB', { timeZone: 'Africa/Addis_Ababa' })}</time></div><h3>{item.title}</h3><p className="submission-message">{item.message}</p></article>) : <p>You haven’t saved any submissions yet.</p>}</section></>}
    </main><footer><a href="/">Back to Leake</a><Link href="/admin">Admin access</Link></footer></div>;
}
