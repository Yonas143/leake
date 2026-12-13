import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ContentShell, { REPO } from '../../content-shell';
import { getStories, getStory } from '../../../src/content.js';
import { Faces } from '../story-list';
import { SITE, ORGANIZATION, breadcrumbs, jsonLd } from '../../../src/seo';

export const dynamicParams = false;
export function generateStaticParams() {
  return getStories().map(s => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const story = getStory((await params).slug);
  if (!story) return {};
  const title = `${story.company}: ${story.title}`;
  const description = `${story.solving} ${story.now}`.slice(0, 300);
  const url = `/for-you/${story.slug}`;
  return {
    title, description, authors: story.people.map(name => ({ name })), keywords: [story.company, 'startup story', 'founder journey', story.city || 'Ethiopia', story.stage],
    alternates: { canonical: url },
    openGraph: { type: 'article', title, description, url, modifiedTime: story.updated, authors: story.people, section: 'Founder stories' },
    twitter: { title, description },
  };
}

const date = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export default async function Story({ params }: { params: Promise<{ slug: string }> }) {
  const story = getStory((await params).slug);
  if (!story) notFound();
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', headline: `${story.company}: ${story.title}`.slice(0, 110), description: story.solving, dateModified: story.updated,
        url: `${SITE}/for-you/${story.slug}`, mainEntityOfPage: `${SITE}/for-you/${story.slug}`, image: `${SITE}/share.jpg`, articleSection: 'Founder stories',
        author: story.people.length ? story.people.map((name, i) => ({ '@type': 'Person', name, ...(story.github[i] ? { url: `https://github.com/${story.github[i]}` } : {}) })) : { '@id': ORGANIZATION['@id'] },
        about: { '@type': 'Organization', name: story.company, ...(story.website ? { url: story.website } : {}) },
        publisher: ORGANIZATION },
      breadcrumbs([['Leake', '/'], ['Founder stories', '/for-you'], [story.company, `/for-you/${story.slug}`]]),
    ],
  };
  return (
    <ContentShell active="for-you">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <section className="ct-hero ct-hero--story">
        <div className="ct-wrap">
          <a className="ct-back" href="/for-you">← All stories</a>
          <p className="ct-eyebrow">{story.company}</p>
          <h1>{story.title}</h1>
          <div className="ct-meta">
            <span className="ct-stage" data-stage={story.stage}>{story.stage}</span>
            <Faces github={story.github} people={story.people} />
            {story.people.length > 0 && <span>{story.people.join(', ')}</span>}
            {story.city && <span>{story.city}</span>}
            <span>Updated {date(story.updated)}</span>
            <span>{story.minutes} min read</span>
          </div>
        </div>
      </section>
      <div className="ct-wrap ct-doc">
        <article>
          <div className="ct-prose" dangerouslySetInnerHTML={{ __html: story.html }} />
          <div className="ct-end">
            {story.website && <a className="ct-btn" href={story.website} rel="noopener noreferrer">Visit {story.company}</a>}
            <a className="ct-btn ct-btn--ghost" href={`${REPO}/blob/main/content/stories/${story.slug}.md`}>Suggest an edit</a>
            <a className="ct-btn ct-btn--ghost" href={`${REPO}/blob/main/content/stories/README.md`}>Add your story</a>
          </div>
        </article>
        <aside className="ct-summary" aria-labelledby="summary-h">
          <h2 id="summary-h">In short</h2>
          <dl>
            <div><dt>Solving</dt><dd>{story.solving}</dd></div>
            {story.tried && <div><dt>Tried</dt><dd>{story.tried}</dd></div>}
            <div><dt>Now</dt><dd>{story.now}</dd></div>
          </dl>
        </aside>
      </div>
    </ContentShell>
  );
}
