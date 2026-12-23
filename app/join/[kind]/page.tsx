import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { joinKinds, type JoinKind } from '../../../src/public-intake';
import { hasIntakeReceipt } from '../../../utils/public-intake-storage';
import ContentShell from '../../content-shell';
import JoinForm from './form';
import Received from './received';

export const dynamic = 'force-dynamic';

const content: Record<JoinKind, { title: string; intro: string; next: [string, string][]; terms: string; other: [string, string] }> = {
  waitlist: {
    title: 'Join the waitlist',
    intro: 'Tell us who you are and what you’re looking for. It’s one short form, with no account needed.',
    next: [
      ['Your details are saved privately', 'Only the people who run Leake can read them.'],
      ['We look for a hub', 'The pilot starts when one hub in Addis Ababa can offer five real slots.'],
      ['We email you if we need to follow up', 'Founders pay nothing during the pilot.'],
    ],
    terms: 'Joining records your interest. It does not guarantee early access or create a platform account.',
    other: ['/join/team', 'Join the team instead'],
  },
  team: {
    title: 'Help build Leake',
    intro: 'Tell us what you’d like to work on. Code, design, research, testing and translation all count.',
    next: [
      ['Your details are saved privately', 'Only the people who run Leake can read them.'],
      ['We read what you’d like to help with', 'We email you if we need to follow up.'],
      ['You can start today', 'Open issues on GitHub don’t need an invitation.'],
    ],
    terms: 'Submitting interest does not promise a role, compensation, equity, or repository access.',
    other: ['/join/waitlist', 'Join the waitlist instead'],
  },
  partner: {
    title: 'Partner with Leake',
    intro: 'Tell us what you can offer and who you’d like to support. No account needed.',
    next: [
      ['Your details are saved privately', 'Only the people who run Leake can read them.'],
      ['We read what you can offer', 'Desks, lab time, equipment and expert hours all fit the pilot.'],
      ['We email you if we need to follow up', 'You decide the terms of anything you offer.'],
    ],
    terms: 'Submitting interest does not create a partnership, investment, or agreement.',
    other: ['/join/waitlist', 'Join the waitlist instead'],
  },
};
const errors: Record<string, string> = {
  rate: 'Please wait a minute before submitting again.',
  validation: 'Please check your information and complete all required fields.',
};

type Props = { params: Promise<{ kind: string }>; searchParams: Promise<{ submitted?: string; error?: string }> };
const isKind = (kind: string): kind is JoinKind => joinKinds.includes(kind as JoinKind);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { kind } = await params;
  if (!isKind(kind)) return {};
  const { title, intro } = content[kind];
  return { title, description: intro, alternates: { canonical: `/join/${kind}` } };
}

export default async function Join({ params, searchParams }: Props) {
  const { kind } = await params;
  if (!isKind(kind)) notFound();
  const query = await searchParams;
  let received = false;
  if (query.submitted) {
    try { received = await hasIntakeReceipt(kind, query.submitted); } catch { /* Do not claim success without storage verification. */ }
  }
  const { title, intro, next, terms, other } = content[kind];
  const notice = query.submitted
    ? 'We could not verify that reference. Keep it and try again later before submitting again.'
    : query.error && (errors[query.error] ?? 'We couldn’t confirm your submission. Please try again shortly.');
  return (
    <ContentShell cta={kind !== 'waitlist'}>
      <div className="ct-wrap jn">
        {received && query.submitted ? <Received kind={kind} id={query.submitted} /> : (
          <JoinForm
            kind={kind}
            intro={
              <div className="jn-intro">
                <h1>{title}</h1>
                <p className="jn-lead">{intro}</p>
                {notice && <p className="jn-notice" role="alert">{notice}</p>}
                <div className="jn-next">
                  <h2>What happens next</h2>
                  <ol>{next.map(([step, detail]) => <li key={step}><strong>{step}</strong><span>{detail}</span></li>)}</ol>
                  <p className="jn-hint">{terms}</p>
                  <p className="jn-links"><a href={other[0]}>{other[1]}</a><a href="/why-leake">Why Leake</a></p>
                </div>
              </div>
            }
          />
        )}
      </div>
    </ContentShell>
  );
}
