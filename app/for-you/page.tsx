import type { Metadata } from 'next';
import ContentShell, { REPO } from '../content-shell';
import { getStories, STAGES } from '../../src/content.js';
import StoryList from './story-list';
import { SITE, ORGANIZATION, breadcrumbs, jsonLd } from '../../src/seo';

const description = 'Short, honest stories from startup founders in Ethiopia and beyond: the problem they work on, what they tried and where they are now. Written in the open, one markdown file each.';
export const metadata: Metadata = {
  title: 'Founder stories: what startups solve and where they are now',
  description,
  alternates: { canonical: '/for-you' },
  openGraph: { title: 'Founder stories on Leake', description, url: '/for-you' },
  twitter: { title: 'Founder stories on Leake', description },
};

export default function ForYou() {
  const stories = getStories().map(({ html, toc, ...card }) => card);
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      ORGANIZATION,
      { '@type': 'CollectionPage', name: 'Founder stories', description, url: `${SITE}/for-you`, publisher: { '@id': ORGANIZATION['@id'] },
        mainEntity: { '@type': 'ItemList', itemListElement: stories.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: `${SITE}/for-you/${s.slug}`, name: `${s.company}: ${s.title}` })) } },
      breadcrumbs([['Leake', '/'], ['Founder stories', '/for-you']]),
    ],
  };
  return (
    <ContentShell active="for-you">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(ld)} />
      <section className="ct-hero">
        <div className="ct-wrap">
          <p className="ct-eyebrow">For you</p>
          <h1>Founder stories, told by the founders</h1>
          <p className="ct-lead">What each team is trying to solve, what they tried first and where they are today, in a few minutes of reading. Every story is a markdown file in the open-source Leake repository.</p>
          <div className="ct-actions">
            <a className="ct-btn" href={`${REPO}/blob/main/content/stories/README.md`}>Add your story</a>
            <a className="ct-btn ct-btn--ghost" href={`${REPO}/issues/new?template=story.yml`}>Tell a curator your story</a>
            <a className="ct-btn ct-btn--ghost" href="/starter-kit">Read the starter kit</a>
          </div>
        </div>
      </section>
      <div className="ct-wrap">
        <StoryList stories={stories} stages={STAGES} addHref={`${REPO}/blob/main/content/stories/README.md`} />
      </div>
    </ContentShell>
  );
}
