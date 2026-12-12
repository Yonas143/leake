import { notFound } from 'next/navigation';
import { joinKinds, type JoinKind } from '../../../src/public-intake';
import JoinForm from './form';
import { hasIntakeReceipt } from '../../../utils/public-intake-storage';
export const dynamic = 'force-dynamic';
const content = {
  waitlist: { title: 'Join the waitlist.', intro: 'Tell us a little about yourself and what you’re looking for. No account needed.' },
  team: { title: 'Help build Leake.', intro: 'Share your interests and how you’d like to contribute. No account needed.' },
  partner: { title: 'Let’s explore a partnership.', intro: 'Tell us what you can offer and who you’d like to support. No account needed.' },
};
export default async function Join({ params, searchParams }: { params: Promise<{ kind: string }>; searchParams: Promise<{ submitted?: string; error?: string }> }) {
  const { kind } = await params;
  if (!joinKinds.includes(kind as JoinKind)) notFound();
  const type = kind as JoinKind;
  const query = await searchParams;
  let received = false;
  if (query.submitted) { try { received = await hasIntakeReceipt(type, query.submitted); } catch { /* Do not claim success without storage verification. */ } }
  return <div className="portal wrap intake-page"><header className="portal-header"><a className="wordmark" href="/">leake</a><nav aria-label="Join navigation"><a href="/">Home</a><a href={type === 'team' ? '/join/waitlist' : '/join/team'}>{type === 'team' ? 'Join the waitlist' : 'Join the team'}</a></nav></header><main><div className="intake-heading"><p className="why-label">Be part of what comes next</p><h1 className="portal-title">{content[type].title}</h1><p className="portal-intro">{content[type].intro}</p></div>{received ? <p className="portal-notice" role="status">Submission received. Keep your reference: {query.submitted}. We’ll use your email if we need to follow up.</p> : <>{query.submitted && !received && <p className="portal-notice" role="alert">We could not verify that reference. Keep it and try again later before submitting again.</p>}{query.error && <p className="portal-notice" role="alert">{query.error === 'rate' ? 'Please wait a minute before submitting again.' : query.error === 'validation' ? 'Please check your information and complete all required fields.' : 'We couldn’t confirm your submission. Please try again shortly.'}</p>}<JoinForm kind={type} /></>}<p className="caption">{type === 'team' ? 'Submitting interest does not promise a role, compensation, equity, or repository access.' : type === 'partner' ? 'Submitting interest does not create a partnership, investment, or agreement.' : 'Joining records your interest. It does not guarantee early access or create a platform account.'}</p></main><footer><a href="/why-leake">Why Leake</a><a href="/admin">Admin access</a></footer></div>;
}
