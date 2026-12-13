import { founderLanguage } from '../language';
import ReportIntroduction from '../report-introduction';
import Link from 'next/link';
import type { Metadata } from 'next';
import SubmitButton from '../submit-button';
import { requireUser } from '../../utils/session';
import { categories, categoryLabels, statusLabels, closeReasonLabels } from '../../src/pilot.js';
import { submitRequest, correctRequest, withdrawRequest, answerIntroduction, confirmUse } from './actions';

export const metadata: Metadata = { title: 'Your requests · Leake', robots: { index: false } };
export const dynamic = 'force-dynamic';

const day = (value?: string | null) =>
  value
    ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'Africa/Addis_Ababa' })
    : '';

/** The founder's private intake: one need, a deadline and a constraint. Visible only to the founder and coordinators. */
export default async function FounderRequests({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string; category?: string }>;
}) {
  const params = await searchParams;
  const { lang, t, toggle } = await founderLanguage();
  const { supabase } = await requireUser('/requests');
  const [requests, intros, bookings] = await Promise.all([
    supabase
      .from('leake_requests')
      .select('id,category,need,needed_by,constraints,status,close_reason,created_at')
      .order('created_at', { ascending: false })
      .limit(50),
    supabase.from('leake_introductions').select('id,request_id,summary,status,founder_consent,provider_consent').limit(100),
    supabase.from('leake_bookings').select('id,request_id,status,used_on,founder_confirmed').limit(100),
  ]);
  const label = (map: Record<string, string>, key: string) => t(map[key] ?? key);
  const unavailable = requests.error || intros.error || bookings.error;
  const contacts = new Map<string, { provider_name: string | null; provider_email: string | null }>();
  for (const intro of (intros.data ?? []).filter((i) => i.status === 'accepted')) {
    const { data } = await supabase.rpc('leake_introduction_contacts', { intro: intro.id });
    if (data?.[0]) contacts.set(intro.id, data[0]);
  }
  const selected = categories.includes(params.category ?? '') ? params.category : 'workspace';
  return (
    <div className="portal wrap" lang={lang}>
      <header className="portal-header">
        <a className="wordmark" href="/">
          leake
        </a>
        <nav aria-label={t('Account navigation')}>
          <Link href="/account">{t('Your account')}</Link>
          <Link href="/onboarding">{t('Profile')}</Link>
          <Link href="/explore">{t('Explore offers')}</Link>
          {toggle}
        </nav>
      </header>
      <main>
        <h1 className="portal-title">{t('Ask for what you need.')}</h1>
        <p className="portal-intro">
          {t(
            'You can keep up to three requests open. Share one need, when you need it and any constraint. Only you and the pilot coordinators can see it. Don’t include passwords, API keys, bank details or ID documents.',
          )}
        </p>
        {params.notice && (
          <p role="status" className="portal-notice">
            <span lang={t(params.notice) === params.notice ? 'en' : lang}>{t(params.notice.slice(0, 300))}</span>
          </p>
        )}
        {unavailable ? (
          <p role="alert" className="portal-notice">
            {t('Requests are not available yet. The pilot database still needs to be set up.')}
          </p>
        ) : (
          <>
            <section className="submission-compose">
              <h2>{t('New request')}</h2>
              <form action={submitRequest} className="portal-form">
                <label>
                  {t('Resource')}
                  <select name="category" defaultValue={selected}>
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {label(categoryLabels, c)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  {t('What do you need?')}
                  <textarea
                    name="need"
                    rows={4}
                    minLength={10}
                    maxLength={1000}
                    required
                    placeholder={t('For example: two desks for a week to onboard a new developer')}
                  />
                </label>
                <label>
                  {t('Needed by (optional)')}
                  <input name="needed_by" type="date" />
                </label>
                <label>
                  {t('Any constraint? (optional)')}
                  <input
                    name="constraints"
                    maxLength={1000}
                    placeholder={t('Mornings only, step-free access, near Bole…')}
                  />
                </label>
                <p className="caption">
                  {t(
                    'A request isn’t a booking. A coordinator checks real availability with the provider, and contact details are shared only if you both agree.',
                  )}
                </p>
                <SubmitButton pendingLabel={t('Please wait…')}>{t('Send privately')}</SubmitButton>
              </form>
            </section>
            <section className="saved-submissions">
              <h2>{t('Your requests')}</h2>
              {(requests.data ?? []).length ? (
                (requests.data ?? []).map((r) => {
                  const intro = (intros.data ?? []).find(
                    (i) => i.request_id === r.id && ['proposed', 'accepted'].includes(i.status),
                  );
                  const booking = (bookings.data ?? []).find((b) => b.request_id === r.id && b.status !== 'cancelled');
                  const contact = intro && contacts.get(intro.id);
                  return (
                    <article className="submission-item" key={r.id}>
                      <div className="submission-meta">
                        <span>{label(categoryLabels, r.category)}</span>
                        <span className="stage">
                          {r.status === 'closed'
                            ? label(closeReasonLabels, r.close_reason ?? '')
                            : label(statusLabels, r.status)}
                        </span>
                        <time dateTime={r.created_at}>{day(r.created_at)}</time>
                      </div>
                      <p className="submission-message">
                        {r.need}
                        {r.needed_by ? ` · ${t('by')} ${day(r.needed_by)}` : ''}
                      </p>
                      {r.status === 'submitted' && (
                        <details>
                          <summary>{t('Correct this request')}</summary>
                          <form action={correctRequest} className="portal-form">
                            <input type="hidden" name="id" value={r.id} />
                            <label>
                              {t('What do you need?')}
                              <textarea
                                name="need"
                                rows={3}
                                minLength={10}
                                maxLength={1000}
                                required
                                defaultValue={r.need}
                              />
                            </label>
                            <label>
                              {t('Constraint')}
                              <input name="constraints" maxLength={1000} defaultValue={r.constraints ?? ''} />
                            </label>
                            <SubmitButton pendingLabel={t('Please wait…')} className="outline-button">
                              {t('Save correction')}
                            </SubmitButton>
                          </form>
                        </details>
                      )}
                      {intro?.status === 'proposed' && (
                        <div className="portal-notice">
                          <p>
                            <strong>{t('A slot was proposed:')}</strong> {intro.summary}
                          </p>
                          {intro.founder_consent == null ? (
                            <form action={answerIntroduction} className="intro-answer">
                              <input type="hidden" name="id" value={intro.id} />
                              <button className="button" name="answer" value="yes">
                                {t('Accept and share my contact')}
                              </button>
                              <button className="outline-button" name="answer" value="no">
                                {t('Decline')}
                              </button>
                            </form>
                          ) : (
                            <p className="caption">{t('You accepted. Waiting for the provider.')}</p>
                          )}
                        </div>
                      )}
                      {contact && (
                        <p className="portal-notice">
                          {t('Introduction accepted. Contact')} {contact.provider_name ?? t('the provider')} {t('at')}{' '}
                          <a href={`mailto:${contact.provider_email}`}>{contact.provider_email}</a>{' '}
                          {t('to confirm the details.')}
                        </p>
                      )}
                      {booking?.status === 'confirmed' &&
                        (booking.founder_confirmed ? (
                          <p className="caption">{t('You confirmed you used this resource.')}</p>
                        ) : (
                          <form action={confirmUse}>
                            <input type="hidden" name="id" value={booking.id} />
                            <SubmitButton pendingLabel={t('Please wait…')} className="outline-button">
                              {t('I used this resource')}
                            </SubmitButton>
                          </form>
                        ))}
                      {(intros.data ?? [])
                        .filter((i) => i.request_id === r.id)
                        .map((i) => (
                          <ReportIntroduction lang={lang} key={i.id} id={i.id} returnTo="/requests" />
                        ))}
                      {['submitted', 'valid', 'proposed'].includes(r.status) && (
                        <form action={withdrawRequest}>
                          <input type="hidden" name="id" value={r.id} />
                          <SubmitButton pendingLabel={t('Please wait…')} className="outline-button">
                            {t('Withdraw')}
                          </SubmitButton>
                        </form>
                      )}
                    </article>
                  );
                })
              ) : (
                <p>{t('You haven’t asked for anything yet.')}</p>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
}
