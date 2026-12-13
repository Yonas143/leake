import type { MetadataRoute } from 'next';
import { SITE } from '../src/seo';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/api/', '/admin', '/account', '/auth/', '/dashboard', '/onboarding', '/provider', '/requests'] }],
    sitemap: `${SITE}/sitemap.xml`,
    host: SITE,
  };
}
