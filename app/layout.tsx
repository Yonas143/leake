import type { Metadata } from 'next';
import { SITE, SHARE_IMAGE } from '../src/seo';
export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: { default: 'Leake: the startup connector for needs, support and guides', template: '%s · Leake' },
  description: 'Leake connects startups that need something with the hubs, mentors and companies that can provide it, and gathers startup guides in one free library. Open source.',
  applicationName: 'Leake',
  icons: { icon: '/mark.svg' },
  openGraph: { type: 'website', siteName: 'Leake', locale: 'en_US', images: [SHARE_IMAGE] },
  twitter: { card: 'summary_large_image', images: [SHARE_IMAGE.url] },
};
export const viewport = { themeColor: '#0a0f24' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><link rel="stylesheet" href="/style.css" /></head><body>{children}</body></html>;
}
