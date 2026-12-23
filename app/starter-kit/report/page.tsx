import { head } from '@vercel/blob';
import Link from 'next/link';
import ContentShell from '../../content-shell';
import SubmitButton from '../../submit-button';
import { options } from '../../../src/registration-report';
import { submitReport } from './actions';
export const metadata = { title: 'Share registration costs' };
const labels: Record<string, string> = {
  city: 'City',
  route: 'Founder location',
  form: 'Business form',
  step: 'Step completed',
  surprise: 'What surprised you?',
};
export default async function Report({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; receipt?: string }>;
}) {
  const { status, receipt } = await searchParams;
  const saved =
    receipt &&
    /^[a-f0-9-]{36}$/.test(receipt) &&
    (await head('registration-reports/' + receipt + '.json').catch(() => null));
  return (
    <ContentShell active="starter-kit"><div className="portal wrap intake-page">
      <Link className="text-link" href="/starter-kit">
        Back to the starter kit
      </Link>
      <h1 className="portal-title">What did registration cost?</h1>
      <p className="portal-intro">
        Report one completed step from 2025 or 2026. No names, documents or account needed. Use zero if the
        step was free or completed the same day.
      </p>
      {saved ? (
        <p role="status" className="portal-notice">
          Thank you. Your report was saved privately.{' '}
          <Link className="text-link" href="/starter-kit/report">
            Report another step
          </Link>
        </p>
      ) : (
        <>
          {status && (
            <p role="alert">
              {status === 'invalid'
                ? 'Check the month, step, fee and duration.'
                : 'Could not save this report. Wait a minute before trying again.'}
            </p>
          )}
          <form className="portal-form" action={submitReport}>
            <label>
              Month completed
              <input type="month" name="month" min="2025-01" max="2026-12" required />
            </label>
            {Object.entries(options).map(([key, items]) => (
              <label key={key}>
                {labels[key]}
                <select name={key} required defaultValue="">
                  <option value="" disabled>
                    Choose one
                  </option>
                  {items.map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
            ))}
            <label>
              Calendar days elapsed
              <input type="number" name="days" min="0" max="366" required />
            </label>
            <label>
              Official fee paid in ETB, excluding agent fees
              <input type="number" name="fee" min="0" max="99999999.99" step="0.01" required />
            </label>
            <input name="website" hidden tabIndex={-1} autoComplete="off" />
            <label>
              <input type="checkbox" required name="consent" />I completed this step and agree to private
              storage and publication of grouped ranges. My individual entry will stay private.
            </label>
            <SubmitButton>Share privately</SubmitButton>
          </form>
        </>
      )}
    </div></ContentShell>
  );
}
