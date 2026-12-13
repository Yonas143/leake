import type { Metadata } from 'next';
import ContentShell, { REPO } from '../content-shell';
import { getPage } from '../../src/content.js';
import { SITE, ORGANIZATION, breadcrumbs, jsonLd } from '../../src/seo';
import YaltopiaBill from './sponsor';

const description = 'How to register a company in Ethiopia, step by step: Mesob one-stop service, office and coworking, eTrade registration, TIN and licence, then VAT, withholding, salary, profit and dividend tax, plus the diaspora and Yellow Card route.';
export const metadata: Metadata = {
  title: 'How to register a startup company in Ethiopia (local and diaspora)',
  description,
  keywords: ['register a company in Ethiopia', 'Ethiopia business registration', 'eTrade Ethiopia', 'PLC Ethiopia', 'one-person company Ethiopia', 'diaspora investment Ethiopia', 'Yellow Card Ethiopia business', 'Ethiopia startup proclamation', 'TIN Ethiopia', 'Mesob one-stop service', 'coworking space Addis Ababa', 'Ethiopia VAT', 'Ethiopia withholding tax', 'Ethiopia salary tax', 'Ethiopia dividend tax'],
  alternates: { canonical: '/starter-kit' },
  openGraph: { type: 'article', title: 'Register your startup in Ethiopia: the starter kit', description, url: '/starter-kit', section: 'Starter kit' },
  twitter: { title: 'Register your startup in Ethiopia: the starter kit', description },
};

export default function StarterKit() {
  const page = getPage('ethiopia');
  const reviewed = new Date(`${page.data.reviewed} UTC`);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', headline: 'How to register a startup company in Ethiopia', description, url: `${SITE}/starter-kit`, mainEntityOfPage: `${SITE}/starter-kit`,
        image: `${SITE}/share.jpg`, inLanguage: 'en', ...(Number.isNaN(reviewed.getTime()) ? {} : { dateModified: reviewed.toISOString().slice(0, 10) }),
        about: [{ '@type': 'Thing', name: 'Company registration in Ethiopia' }, { '@type': 'Thing', name: 'Diaspora investment in Ethiopia' }],
        audience: { '@type': 'Audience', audienceType: 'Startup founders in Ethiopia and the Ethiopian diaspora' },
        author: { '@id': ORGANIZATION['@id'] }, publisher: ORGANIZATION,
        hasPart: page.toc.map(t => ({ '@type': 'WebPageElement', name: t.text, url: `${SITE}/starter-kit#${t.id}` })) },
      breadcrumbs([['Leake', '/'], ['Starter kit', '/starter-kit']]),
    ],
  };
  return (
    <ContentShell active="starter-kit">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <section className="ct-hero">
        <div className="ct-wrap">
          <p className="ct-eyebrow">Starter kit</p>
          <h1>{page.data.title || 'Register your startup in Ethiopia'}</h1>
          <p className="ct-lead">{page.data.lead}</p>
          <div className="ct-actions">
            <a className="ct-btn" href="#local-founders">I live in Ethiopia</a>
            <a className="ct-btn ct-btn--ghost" href="#diaspora-founders">I live abroad</a>
            <a className="ct-btn ct-btn--ghost" href="/starter-kit/report">Report fees and timing</a>
          </div>
          <p className="ct-note">This guide is general information, not legal or tax advice. Rules and fees change: check each step with the office it names, and with a licensed Ethiopian lawyer or accountant before you sign or pay. Sources checked {page.data.reviewed}. Independent local professional review is still pending.</p>
        </div>
      </section>
      <div className="ct-wrap ct-doc ct-doc--kit">
        <nav className="ct-toc" aria-label="On this page">
          <p>On this page</p>
          {page.toc.map(t => <a key={t.id} href={`#${t.id}`}>{t.text}</a>)}
        </nav>
        <article>
          {page.html.split(/<div data-slot="([a-z0-9-]+)"><\/div>/).map((part, i) =>
            i % 2 === 0
              ? <div key={i} className="ct-prose" dangerouslySetInnerHTML={{ __html: part }} />
              : part === 'yaltopia-bill' ? <YaltopiaBill key={i} /> : null)}
          <div className="ct-end">
            <a className="ct-btn" href={`${REPO}/blob/main/content/starter-kit/ethiopia.md`}>Suggest a correction</a>
            <a className="ct-btn ct-btn--ghost" href="/for-you">Read founder stories</a>
          </div>
        </article>
      </div>
    </ContentShell>
  );
}
