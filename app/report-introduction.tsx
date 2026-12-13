import { translate } from '../src/language.js';
import SubmitButton from './submit-button';
import { reportIntroduction } from './safety-actions';
export default function ReportIntroduction({
  id,
  returnTo,
  lang = 'en',
}: {
  lang?: string;
  id: string;
  returnTo: '/requests' | '/provider';
}) {
  const t = (english: string) => translate(lang, english);
  return (
    <details>
      <summary>{t('Report and block this introduction')}</summary>
      <form action={reportIntroduction} className="portal-form">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="returnTo" value={returnTo} />
        <label>
          {t('What happened?')}
          <textarea name="reason" minLength={10} maxLength={2000} required />
        </label>
        <p>
          {t(
            'Only coordinators see your report. This stops further introductions with this member and revokes contact access here. Contact details already shared cannot be recalled. For a confirmed booking, ask the coordinator to arrange cancellation safely.',
          )}
        </p>
        <SubmitButton pendingLabel={t('Please wait…')} className="outline-button">
          {t('Send report and block')}
        </SubmitButton>
      </form>
    </details>
  );
}
