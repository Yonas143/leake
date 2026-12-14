import type { Metadata } from 'next';
import ContentShell, { REPO } from '../content-shell';
import { getKit, KIT_CATEGORIES, KIT_AUDIENCES, KIT_STAGES } from '../../src/content.js';
import { SITE, ORGANIZATION, breadcrumbs, jsonLd } from '../../src/seo';
import KitHub from './kit-hub';

const description = 'How to register a company in Ethiopia, step by step: Mesob one-stop service, office and coworking, eTrade registration, TIN and licence, then VAT, withholding, salary, profit and dividend tax, plus the diaspora and Yellow Card route.';
export const metadata: Metadata = {
  title: 'How to register a startup company in Ethiopia (local and diaspora)',
  description,
  keywords: ['register a company in Ethiopia', 'Ethiopia business registration', 'eTrade Ethiopia', 'PLC Ethiopia', 'one-person company Ethiopia', 'diaspora investment Ethiopia', 'Yellow Card Ethiopia business', 'Ethiopia startup proclamation', 'TIN Ethiopia', 'Mesob one-stop service', 'coworking space Addis Ababa', 'Ethiopia VAT', 'Ethiopia withholding tax', 'Ethiopia salary tax', 'Ethiopia dividend tax'],
  alternates: { canonical: '/starter-kit' },
  openGraph: { type: 'website', title: 'Register your startup in Ethiopia: the starter kit', description, url: '/starter-kit' },
  twitter: { title: 'Register your startup in Ethiopia: the starter kit', description },
};

export default function StarterKit() {
  const kit = getKit('ethiopia');
  const topics = kit.topics.map(({ html, toc, file, order, ...t }) => t);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'CollectionPage', name: 'Register your startup in Ethiopia: the starter kit', description, url: `${SITE}/starter-kit`, inLanguage: 'en',
        audience: { '@type': 'Audience', audienceType: 'Startup founders in Ethiopia and the Ethiopian diaspora' }, publisher: ORGANIZATION,
        mainEntity: { '@type': 'ItemList', itemListElement: kit.topics.map((t, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/starter-kit/${t.slug}`, name: t.title })) } },
      breadcrumbs([['Leake', '/'], ['Starter kit', '/starter-kit']]),
    ],
  };
  return (
    <ContentShell active="starter-kit">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <KitHub
        topics={topics} categories={KIT_CATEGORIES} audiences={KIT_AUDIENCES} stages={KIT_STAGES}
        hero={<>
          <p className="ct-eyebrow">Starter kit · Ethiopia</p>
          <h1>{kit.data.title || 'Register your startup in Ethiopia'}</h1>
          <p className="ct-lead">{kit.data.lead}</p>
          <ul className="kt-facts">
            <li><strong>{kit.topics.length}</strong> short topics</li>
            <li><strong>{KIT_CATEGORIES.length}</strong> categories</li>
            <li>Sources checked <strong>{kit.data.reviewed}</strong></li>
          </ul>
          <p className="kt-disclaimer">General information, not legal or tax advice. Check each step with the office it names, and with a licensed Ethiopian lawyer or accountant before you sign or pay. Independent local professional review is still pending.</p>
        </>}
        closing={<div className="kt-close__box">
          <div>
            <h2>Help improve this kit</h2>
            <div className="ct-prose" dangerouslySetInnerHTML={{ __html: kit.closing }} />
          </div>
          <div className="ct-actions">
            <a className="ct-btn" href={`${REPO}/issues/new?template=starter-kit.yml`}>Suggest a correction</a>
            <a className="ct-btn ct-btn--ghost" href="/starter-kit/report">Report fees and timing</a>
            <a className="ct-btn ct-btn--ghost" href="/for-you">Read founder stories</a>
          </div>
        </div>}
      />
    </ContentShell>
  );
}
