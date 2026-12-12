import type { Metadata } from 'next';
export const metadata: Metadata = {
  title: 'Leake — Build with what you have.',
  description: 'Connect startups with investors and in-kind contributors. Join Leake and help build in the open.',
  icons: { icon: '/mark.svg' },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><head><link rel="stylesheet" href="/style.css" /></head><body>{children}</body></html>;
}
