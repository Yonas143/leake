import Script from 'next/script';
import landing from '../src/landing.generated';
export default function Home() {
  return <><div dangerouslySetInnerHTML={{ __html: landing }} /><Script src="/app.js" type="module" strategy="afterInteractive" /></>;
}
