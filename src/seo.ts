export const SITE = 'https://leake.vercel.app';
export const SHARE_IMAGE = { url: '/share.jpg', width: 1440, height: 900, alt: 'Leake: the startup connector for needs, support and guides' };

/** A <script type="application/ld+json"> body, with "<" escaped so content can never close the tag. */
export const jsonLd = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, '\\u003c') });

export const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${SITE}/#organization`,
  name: 'Leake',
  url: SITE,
  logo: `${SITE}/mark.svg`,
  sameAs: ['https://github.com/Yonas143/leake'],
  sponsor: [{ '@type': 'Organization', name: 'inbirr' }, { '@type': 'Organization', name: 'Yaltopia Tech' }],
};

export const breadcrumbs = (items: [string, string][]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}${path}` })),
});
