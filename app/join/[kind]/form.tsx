'use client';
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react';
import { roleOptions, validateIntake, waitlistHints, type JoinKind } from '../../../src/public-intake';
import Received from './received';

const waitlistQuestions: Record<string, string> = {
  'Startup founder': 'What do you need, and by when?',
  'In-kind contributor': 'What could you offer?',
  'Ecosystem partner': 'Which hub or program do you work with?',
};
const submitLabels: Record<JoinKind, string> = {
  waitlist: 'Join the waitlist',
  team: 'Submit team interest',
  partner: 'Submit partnership interest',
};
const unconfirmed = 'We couldn’t confirm your submission. Check your connection and try again.';

/** The form beside its introduction; both give way to the confirmation once storage accepts the details. */
export default function JoinForm({ kind, intro }: { kind: JoinKind; intro: ReactNode }) {
  const [enhanced, setEnhanced] = useState(false);
  const [pending, setPending] = useState(false);
  const [receipt, setReceipt] = useState('');
  const [error, setError] = useState('');
  const [fields, setFields] = useState<Record<string, string>>({});
  const [role, setRole] = useState('');
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLDivElement>(null);
  // Without JavaScript the browser's own validation stays on.
  useEffect(() => setEnhanced(true), []);

  function fail(message: string, invalid: Record<string, string> = {}) {
    setError(message);
    setFields(invalid);
    requestAnimationFrame(() => {
      const first = [...(formRef.current?.elements ?? [])].find(
        element => element instanceof HTMLElement && invalid[element.getAttribute('name') ?? ''],
      ) as HTMLElement | undefined;
      (first ?? errorRef.current)?.focus();
    });
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const checked = validateIntake(values);
    if (!checked.ok) return fail(checked.error, checked.fields);
    setPending(true);
    setError('');
    setFields({});
    try {
      const response = await fetch('/api/join', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const result = await response.json();
      if (response.ok && result.ok && result.id) setReceipt(result.id);
      else fail(result.error || 'Your details were not saved. Please try again.', result.fields);
    } catch {
      fail(unconfirmed);
    } finally {
      setPending(false);
    }
  }

  function clearError(name: string) {
    if (!fields[name]) return;
    const { [name]: _fixed, ...rest } = fields;
    setFields(rest);
    if (!Object.keys(rest).length) setError('');
  }

  if (receipt) return <Received kind={kind} id={receipt} focus />;

  const invalid = (name: string, describedBy?: string) => ({
    'aria-invalid': Boolean(fields[name]),
    'aria-describedby': [fields[name] && `${name}-error`, describedBy].filter(Boolean).join(' ') || undefined,
  });
  const fieldError = (name: string) =>
    fields[name] ? <span className="jn-error" id={`${name}-error`}>{fields[name]}</span> : null;
  const optional = <span className="jn-optional">Optional</span>;

  return (
    <div className="jn-grid">
      {intro}
      <form
        className="jn-form"
        action="/api/join"
        method="post"
        ref={formRef}
        noValidate={enhanced}
        onSubmit={submit}
        onChange={event => clearError((event.target as unknown as HTMLInputElement).name)}
      >
        <input type="hidden" name="kind" value={kind} />
        {error && <div className="jn-notice" role="alert" tabIndex={-1} ref={errorRef}>{error}</div>}

        <div className="jn-pair">
          <div className="jn-field">
            <label htmlFor="join-name">Full name</label>
            <input id="join-name" name="name" autoComplete="name" required minLength={2} maxLength={100} {...invalid('name')} />
            {fieldError('name')}
          </div>
          <div className="jn-field">
            <label htmlFor="join-email">Email address</label>
            <input id="join-email" name="email" type="email" autoComplete="email" required maxLength={254} {...invalid('email')} />
            {fieldError('email')}
          </div>
        </div>

        {kind === 'waitlist' ? (
          <fieldset className="jn-field" aria-describedby={fields.role ? 'role-error' : undefined}>
            <legend>What brings you to Leake?</legend>
            <div className="jn-roles">
              {Object.entries(waitlistHints).map(([value, hint]) => (
                <label className="jn-role" key={value}>
                  <input type="radio" name="role" value={value} required checked={role === value} onChange={() => setRole(value)} />
                  <span><strong>{value}</strong><small>{hint}</small></span>
                </label>
              ))}
            </div>
            {fieldError('role')}
          </fieldset>
        ) : (
          <div className="jn-field">
            <label htmlFor="join-role">{kind === 'team' ? 'Where would you like to contribute?' : 'How would you like to partner?'}</label>
            <select id="join-role" name="role" required defaultValue="" {...invalid('role')}>
              <option value="" disabled>Choose an option</option>
              {roleOptions[kind].map(option => <option key={option}>{option}</option>)}
            </select>
            {fieldError('role')}
          </div>
        )}

        <div className="jn-field">
          <label htmlFor="join-organization">{kind === 'team' ? 'Current project or organization' : 'Startup or organization'} {optional}</label>
          <input id="join-organization" name="organization" autoComplete="organization" maxLength={120} {...invalid('organization')} />
          {fieldError('organization')}
        </div>

        {kind === 'team' && (
          <div className="jn-pair">
            <div className="jn-field">
              <label htmlFor="join-portfolio">Portfolio or GitHub link {optional}</label>
              <input id="join-portfolio" name="portfolio" type="url" maxLength={500} placeholder="https://" {...invalid('portfolio')} />
              {fieldError('portfolio')}
            </div>
            <div className="jn-field">
              <label htmlFor="join-availability">Availability {optional}</label>
              <input id="join-availability" name="availability" maxLength={120} placeholder="A few hours a week" {...invalid('availability')} />
              {fieldError('availability')}
            </div>
          </div>
        )}

        <div className="jn-field">
          <label htmlFor="join-message">
            {kind === 'team' ? 'What would you like to help with?' : <>{waitlistQuestions[role] ?? 'Anything else we should know?'} {optional}</>}
          </label>
          <textarea
            id="join-message"
            name="message"
            rows={4}
            maxLength={2000}
            minLength={kind === 'team' ? 10 : undefined}
            required={kind === 'team'}
            {...invalid('message', 'join-message-hint')}
          />
          {fieldError('message')}
          <p className="jn-hint" id="join-message-hint">Leave out confidential documents and payment details.</p>
        </div>

        <div className="jn-trap" aria-hidden="true">
          <label>Leave this blank<input name="website" tabIndex={-1} autoComplete="off" /></label>
        </div>

        <div className="jn-field">
          <label className="jn-consent">
            <input type="checkbox" name="consent" required {...invalid('consent', 'join-privacy')} />
            <span>I agree that Leake may store these details and contact me about this request.</span>
          </label>
          {fieldError('consent')}
          <p className="jn-hint" id="join-privacy">
            Your details stay private and don’t sign you up for marketing. <a href="/privacy">How we handle and delete data</a>
          </p>
        </div>

        <button className="ct-btn jn-submit" type="submit" disabled={pending}>{pending ? 'Submitting…' : submitLabels[kind]}</button>
      </form>
    </div>
  );
}
