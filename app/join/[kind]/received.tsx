'use client';
import { useEffect, useRef } from 'react';
import type { JoinKind } from '../../../src/public-intake';

const titles: Record<JoinKind, string> = {
  waitlist: 'You’re on the waitlist',
  team: 'Thanks for offering to help',
  partner: 'Thanks for reaching out',
};

/** Shown only after private storage has accepted, or confirmed, the submission. */
export default function Received({ kind, id, focus = false }: { kind: JoinKind; id: string; focus?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!focus) return;
    window.scrollTo(0, 0);
    ref.current?.focus({ preventScroll: true });
  }, [focus]);
  return (
    <section className="jn-received">
      <span className="jn-tick" aria-hidden="true"><svg viewBox="0 0 16 16"><path d="m3.5 8.4 2.8 2.8 6.2-6.4" /></svg></span>
      <h1 ref={ref} tabIndex={-1}>{titles[kind]}</h1>
      <p className="jn-lead">Your details are saved privately. We’ll email you if we need to follow up about this request.</p>
      <dl className="jn-reference"><dt>Your reference</dt><dd>{id}</dd></dl>
      <p className="jn-hint">Keep it: it helps us find your details if you ask us to correct or delete them.</p>
      <div className="ct-actions">
        {kind === 'team'
          ? <a className="ct-btn" href="https://github.com/Yonas143/leake/issues">Browse open issues</a>
          : <a className="ct-btn" href="/for-you">Read founder stories</a>}
        <a className="ct-btn ct-btn--ghost" href="/starter-kit">Open the starter kit</a>
      </div>
    </section>
  );
}
