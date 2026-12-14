import type { MetadataRoute } from 'next';
import { SITE } from '../src/seo';
import { getStories, getKit } from '../src/content.js';

const reviewed = (text: string | undefined) => {
  const d = text ? new Date(`${text} UTC`) : null;
  return d && !Number.isNaN(d.getTime()) ? d : new Date();
};

export default function sitemap(): MetadataRoute.Sitemap {
  const stories = getStories();
  const kit = getKit('ethiopia');
  const kitDate = reviewed(kit.data.reviewed);
  const newest = stories[0]?.updated ? new Date(`${stories[0].updated}T00:00:00Z`) : new Date();
  return [
    { url: `${SITE}/`, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE}/for-you`, lastModified: newest, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${SITE}/starter-kit`, lastModified: kitDate, changeFrequency: 'monthly', priority: 0.9 },
    ...kit.topics.map(t => ({ url: `${SITE}/starter-kit/${t.slug}`, lastModified: kitDate, changeFrequency: 'monthly' as const, priority: 0.7 })),
    ...stories.map(s => ({ url: `${SITE}/for-you/${s.slug}`, lastModified: new Date(`${s.updated}T00:00:00Z`), changeFrequency: 'monthly' as const, priority: 0.7 })),
    { url: `${SITE}/why-leake`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE}/join/waitlist`, changeFrequency: 'yearly', priority: 0.6 },
    { url: `${SITE}/join/partner`, changeFrequency: 'yearly', priority: 0.5 },
    { url: `${SITE}/join/team`, changeFrequency: 'yearly', priority: 0.5 },
  ];
}
