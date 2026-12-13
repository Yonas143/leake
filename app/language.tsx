import { cookies } from 'next/headers';
import { amharicEnabled, translate } from '../src/language.js';

async function switchLanguage(data: FormData) {
  'use server';
  const language = data.get('language');
  if (!amharicEnabled() || (language !== 'en' && language !== 'am')) return;
  (await cookies()).set('leake_language', language, {
    path: '/',
    maxAge: 31536000,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}

export async function founderLanguage() {
  const enabled = amharicEnabled();
  const lang = enabled && (await cookies()).get('leake_language')?.value === 'am' ? 'am' : 'en';
  const other = lang === 'am' ? 'en' : 'am';
  const toggle = enabled && (
    <form className="language-switch" action={switchLanguage}>
      <button name="language" value={other} lang={other}>
        {other === 'en' ? 'English' : 'አማርኛ'}
      </button>
    </form>
  );
  return { lang, toggle, t: (english: string): string => translate(lang, english) };
}
