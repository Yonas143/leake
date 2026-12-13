import Link from 'next/link';
import type { Metadata } from 'next';
import SubmitButton from '../submit-button';
import { requireUser } from '../../utils/session';
import { saveProfile } from './actions';

export const metadata: Metadata = { title: 'Your profile · Leake', robots: { index: false } };
export const dynamic = 'force-dynamic';

const paths = [
  { kind: 'startup', title: 'I’m a startup', body: 'Show what you’re building and ask for workspace, lab time or expert hours.' },
  { kind: 'provider', title: 'I provide resources', body: 'A hub, lab or organisation with spare places to offer.' },
  { kind: 'company', title: 'We’re a company', body: 'Offer services or expertise, with your business information.' },
  { kind: 'individual', title: 'I’m an individual', body: 'Mentors, experts and builders. Share your portfolio and past work.' },
  { kind: 'team', title: 'We’re a team', body: 'A group that works together. Invite members once the profile is saved.' },
] as const;

/** Simple onboarding from the journey sketch: choose a path, then a short profile. Contact details stay private. */
export default async function Onboarding({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const params = await searchParams;
  const { supabase, user } = await requireUser('/onboarding');
  const [{ data: profile }, { data: contact }] = await Promise.all([
    supabase.from('leake_profiles').select('kind,display_name,organisation,sector,summary,links').eq('user_id', user.id).maybeSingle(),
    supabase.from('leake_contacts').select('email,phone').eq('user_id', user.id).maybeSingle(),
  ]);
  const links: string[] = Array.isArray(profile?.links) ? profile.links : [];
  return <div className="portal wrap">
    <header className="portal-header"><a className="wordmark" href="/">leake</a><nav aria-label="Account navigation"><Link href="/account">Your account</Link><Link href="/explore">Explore offers</Link></nav></header>
    <main>
      <h1 className="portal-title">{profile ? 'Your profile.' : 'What brings you here?'}</h1>
      <p className="portal-intro">Your profile is visible to signed-in members. Your email and phone are shared only with the other side of an introduction you both accept.</p>
      {params.notice && <p role="status" className="portal-notice">{params.notice.slice(0, 300)}</p>}
      <form action={saveProfile} className="portal-form onboarding-form">
        <fieldset className="path-grid"><legend>Choose a path</legend>
          {paths.map(p => <label key={p.kind} className="path-card"><input type="radio" name="kind" value={p.kind} required defaultChecked={(profile?.kind ?? 'startup') === p.kind} /><strong>{p.title}</strong><span>{p.body}</span></label>)}
        </fieldset>
        <label>Name<input name="display_name" required minLength={2} maxLength={80} defaultValue={profile?.display_name ?? ''} placeholder="Your name or your startup’s name" /></label>
        <label>Organisation (optional)<input name="organisation" maxLength={120} defaultValue={profile?.organisation ?? ''} placeholder="Business or hub name" /></label>
        <label>Sector<input name="sector" maxLength={60} defaultValue={profile?.sector ?? ''} placeholder="Agriculture, health, fintech…" list="sectors" /></label>
        <datalist id="sectors">{['Agriculture', 'Education', 'Fintech', 'Health', 'Logistics', 'Energy', 'Retail', 'Creative'].map(s => <option key={s} value={s} />)}</datalist>
        <label>Services or what you do<textarea name="summary" rows={4} maxLength={1000} defaultValue={profile?.summary ?? ''} placeholder="What you build or offer, in a few sentences" /></label>
        <fieldset><legend>Links to your product, portfolio or social profiles (https)</legend>
          {[0, 1, 2].map(i => <input key={i} name="link" type="url" maxLength={300} defaultValue={links[i] ?? ''} aria-label={`Link ${i + 1}`} placeholder="https://" />)}
        </fieldset>
        <label>Contact email<input name="email" type="email" required maxLength={254} defaultValue={contact?.email ?? user.email ?? ''} /></label>
        <label>Phone (optional)<input name="phone" type="tel" maxLength={30} defaultValue={contact?.phone ?? ''} /></label>
        <p className="caption">After saving, <Link className="text-link" href="/members">add work and invite teammates</Link>. Don’t add ID documents, bank details or API keys anywhere in your profile.</p>
        <SubmitButton>Save and continue</SubmitButton>
      </form>
    </main>
  </div>;
}
