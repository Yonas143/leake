import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import ContentShell, { REPO } from '../../content-shell';
import { getKit, KIT_CATEGORIES, KIT_AUDIENCES, KIT_STAGES } from '../../../src/content.js';
import { SITE, ORGANIZATION, breadcrumbs, jsonLd } from '../../../src/seo';
import YaltopiaBill from '../sponsor';
import { KitNext, KitSidebar } from '../kit-progress';

export const dynamicParams = false;
export function generateStaticParams() {
  return getKit('ethiopia').topics.map(t => ({ topic: t.slug }));
}

const find = (slug: string) => getKit('ethiopia').topics.find(t => t.slug === slug);

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const t = find((await params).topic);
  if (!t) return {};
  const title = `${t.title}: Ethiopia starter kit`;
  const url = `/starter-kit/${t.slug}`;
  return {
    title, description: t.summary, alternates: { canonical: url },
    openGraph: { type: 'article', title, description: t.summary, url, section: 'Starter kit' },
    twitter: { title, description: t.summary },
  };
}

export default async function Topic({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const kit = getKit('ethiopia');
  const t = kit.topics.find(x => x.slug === topic);
  if (!t) notFound();
  const cat = KIT_CATEGORIES.find(c => c.id === t.category)!;
  const cards = kit.topics.map(({ html, toc, text, file, order, ...card }) => card);
  const who = t.everyone ? 'Every founder' : t.audience.map((a: string) => KIT_AUDIENCES.find(x => x.id === a)!.short).join(', ');
  const when = t.stages.map((s: string) => KIT_STAGES.find(x => x.id === s)!.name).join(', ');
  const reviewed = new Date(`${kit.data.reviewed} UTC`);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', headline: t.title, description: t.summary, url: `${SITE}/starter-kit/${t.slug}`, mainEntityOfPage: `${SITE}/starter-kit/${t.slug}`,
        image: `${SITE}/share.jpg`, inLanguage: 'en', articleSection: cat.name, isPartOf: { '@type': 'CollectionPage', url: `${SITE}/starter-kit` },
        ...(Number.isNaN(reviewed.getTime()) ? {} : { dateModified: reviewed.toISOString().slice(0, 10) }),
        author: { '@id': ORGANIZATION['@id'] }, publisher: ORGANIZATION },
      breadcrumbs([['Leake', '/'], ['Starter kit', '/starter-kit'], [t.title, `/starter-kit/${t.slug}`]]),
    ],
  };
  return (
    <ContentShell active="starter-kit">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <section className="ct-hero kt-topic-hero">
        <div className="ct-wrap">
          <nav className="kt-crumbs" aria-label="Breadcrumb">
            <Link href="/starter-kit">Starter kit</Link><span aria-hidden="true">/</span><Link href={`/starter-kit#${cat.id}`}>{cat.name}</Link>
          </nav>
          <h1>{t.title}</h1>
          <p className="ct-lead">{t.summary}</p>
          <dl className="kt-meta">
            <div><dt>For</dt><dd>{who}</dd></div>
            <div><dt>Stage</dt><dd>{when}</dd></div>
            <div><dt>Reading</dt><dd>{t.minutes} min</dd></div>
            <div><dt>Sources checked</dt><dd>{kit.data.reviewed}</dd></div>
          </dl>
        </div>
      </section>
      <div className="ct-wrap ct-doc ct-doc--kit">
        <KitSidebar current={t.slug} topics={cards} categories={KIT_CATEGORIES} audiences={KIT_AUDIENCES} stages={KIT_STAGES} />
        <article>
          {t.toc.length >= 2 && (
            <nav className="kt-onpage" aria-label="On this page">
              <span>On this page</span>
              {t.toc.map(h => <a key={h.id} href={`#${h.id}`}>{h.text}</a>)}
            </nav>
          )}
          {t.html.split(/<div data-slot="([a-z0-9-]+)"><\/div>/).map((part, i) =>
            i % 2 === 0
              ? <div key={i} className="ct-prose" dangerouslySetInnerHTML={{ __html: part }} />
              : part === 'yaltopia-bill' ? <YaltopiaBill key={i} /> : null)}
          <p className="kt-disclaimer">General information, not legal or tax advice. Check each step with the office it names, and with a licensed Ethiopian lawyer or accountant before you sign or pay.</p>
          <KitNext current={t.slug} topics={cards} audiences={KIT_AUDIENCES} stages={KIT_STAGES} />
          <div className="ct-end">
            <a className="ct-btn ct-btn--ghost" href={`${REPO}/issues/new?template=starter-kit.yml`}>Suggest a correction</a>
            <a className="ct-btn ct-btn--ghost" href={`${REPO}/blob/main/content/starter-kit/ethiopia/${t.file}`}>Edit this topic on GitHub</a>
            <Link className="ct-btn ct-btn--ghost" href="/starter-kit#all">All topics</Link>
          </div>
        </article>
      </div>
    </ContentShell>
  );
}
