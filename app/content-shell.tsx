import Link from 'next/link';
import './content.css';

const REPO = 'https://github.com/Yonas143/leake';

/** The header and footer shared by the For you stories, the starter kit and the public join forms. */
export default function ContentShell({ active, cta = true, children }: { active?: 'for-you' | 'starter-kit'; cta?: boolean; children: React.ReactNode }) {
  return (
    <div className="ct">
      <a className="ct-skip" href="#main">Skip to content</a>
      <header className="ct-nav">
        <div className="ct-wrap ct-nav__bar">
          <a className="ct-logo" href="/"><img src="/mark.svg" alt="" width="26" height="26" />leake</a>
          <nav className="ct-nav__links" aria-label="Main">
            <Link href="/for-you" aria-current={active === 'for-you' ? 'page' : undefined}>For you</Link>
            <Link href="/starter-kit" aria-current={active === 'starter-kit' ? 'page' : undefined}>Starter kit</Link>
            <a href="/#product">Product</a>
            <a href="/#community">Community</a>
          </nav>
          {cta && <a className="ct-btn" href="/join/waitlist">Join the waitlist</a>}
        </div>
      </header>
      <main id="main">{children}</main>
      <footer className="ct-foot">
        <div className="ct-wrap ct-foot__row">
          <span>Leake is open source under the MIT license. Sponsored by inbirr and Yaltopia Tech.</span>
          <span className="ct-foot__links">
            <a href={REPO}>GitHub</a>
            <a href={`${REPO}/blob/main/CONTRIBUTING.md`}>Contribute</a>
            <a href={`${REPO}/blob/main/CODE_OF_CONDUCT.md`}>Code of conduct</a>
          </span>
        </div>
      </footer>
    </div>
  );
}

export { REPO };
