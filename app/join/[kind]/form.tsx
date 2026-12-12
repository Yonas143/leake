'use client';
import { useRef, useState, type FormEvent } from 'react';
import { roleOptions, type JoinKind } from '../../../src/public-intake';
export default function JoinForm({ kind }: { kind: JoinKind }) {
  const [pending, setPending] = useState(false);
  const [receipt, setReceipt] = useState('');
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const errorRef = useRef<HTMLDivElement>(null);
  const successRef = useRef<HTMLElement>(null);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (pending) return;
    const form = event.currentTarget;
    setPending(true); setError(''); setFields({});
    try {
      const values = Object.fromEntries(new FormData(form));
      const response = await fetch('/api/join', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(values) });
      const result = await response.json();
      if (!response.ok || !result.ok || !result.id) {
        setError(result.error || 'Your details were not saved. Please try again.'); setFields(result.fields || {});
        requestAnimationFrame(() => errorRef.current?.focus());
      } else { setReceipt(result.id); requestAnimationFrame(() => successRef.current?.focus()); }
    } catch { setError('We couldn’t confirm your submission. Check your connection and try again.'); requestAnimationFrame(() => errorRef.current?.focus()); }
    finally { setPending(false); }
  }
  const fieldError = (name: string) => fields[name] ? <span className="join-field-error" id={`${name}-error`}>{fields[name]}</span> : null;
  if (receipt) return <section className="intake-success" ref={successRef} tabIndex={-1} role="status"><span className="stage">Received</span><h2>{kind === 'team' ? 'Thanks for offering to help.' : kind === 'partner' ? 'Thanks for reaching out.' : 'You’re on the waitlist.'}</h2><p>Your details have been saved privately. We’ll use your email if we need to follow up about this request.</p><p className="caption">Reference: {receipt}</p><a className="button" href="/">Back to Leake</a></section>;
  return <form className="portal-form public-join-form" action="/api/join" method="post" onSubmit={submit}>
    <input type="hidden" name="kind" value={kind} />
    {error && <div className="portal-notice" role="alert" tabIndex={-1} ref={errorRef}>{error}</div>}
    <div className="intake-fields"><label>Full name<input name="name" autoComplete="name" required minLength={2} maxLength={100} aria-invalid={Boolean(fields.name)} aria-describedby={fields.name ? 'name-error' : undefined} />{fieldError('name')}</label><label>Email address<input name="email" type="email" autoComplete="email" required maxLength={254} aria-invalid={Boolean(fields.email)} aria-describedby={fields.email ? 'email-error' : undefined} />{fieldError('email')}</label></div>
    <label>{kind === 'team' ? 'Where would you like to contribute?' : kind === 'partner' ? 'How would you like to partner?' : 'What brings you to Leake?'}<select name="role" required defaultValue="" aria-invalid={Boolean(fields.role)} aria-describedby={fields.role ? 'role-error' : undefined}><option value="" disabled>Choose an option</option>{roleOptions[kind].map(role => <option key={role}>{role}</option>)}</select>{fieldError('role')}</label>
    <label>{kind === 'team' ? 'Current project or organization (optional)' : 'Startup or organization (optional)'}<input name="organization" autoComplete="organization" maxLength={120} /></label>
    {kind === 'team' && <><label>Portfolio or GitHub link (optional)<input name="portfolio" type="url" maxLength={500} placeholder="https://" aria-invalid={Boolean(fields.portfolio)} aria-describedby={fields.portfolio ? 'portfolio-error' : undefined} />{fieldError('portfolio')}</label><label>Availability (optional)<input name="availability" maxLength={120} placeholder="For example, a few hours a week" /></label></>}
    <label>{kind === 'team' ? 'Tell us what you’d like to help with' : 'Anything else you’d like us to know? (optional)'}<textarea name="message" rows={4} maxLength={2000} minLength={kind === 'team' ? 10 : undefined} required={kind === 'team'} aria-invalid={Boolean(fields.message)} aria-describedby={fields.message ? 'message-error' : undefined} />{fieldError('message')}</label>
    <div className="intake-honeypot" aria-hidden="true"><label>Leave this blank<input name="website" tabIndex={-1} autoComplete="off" /></label></div>
    <label className="intake-consent"><input type="checkbox" name="consent" required aria-invalid={Boolean(fields.consent)} aria-describedby={fields.consent ? 'consent-error' : 'intake-privacy'} /><span>I agree that Leake may store these details and contact me about this request.</span></label>{fieldError('consent')}
    <p id="intake-privacy" className="caption">Your details are private and aren’t posted to GitHub. This does not subscribe you to marketing emails. Please leave out confidential documents and payment information.</p>
    <button className="button" type="submit" disabled={pending} aria-disabled={pending}>{pending ? 'Submitting…' : kind === 'team' ? 'Submit team interest' : kind === 'partner' ? 'Submit partnership interest' : 'Join the waitlist'}</button>
  </form>;
}
