'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';

export type StoryCard = {
  slug: string; company: string; title: string; people: string[]; github: string[]; city: string | null;
  stage: string; solving: string; tried: string | null; now: string; updated: string; minutes: number;
};

type View = 'feed' | 'blog';
const KEY = 'leake-for-you-view';

const date = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function Faces({ github, people, size = 28 }: { github: string[]; people: string[]; size?: number }) {
  if (!github.length) return null;
  return <span className="ct-faces">{github.slice(0, 4).map((h, i) => <img key={h} src={`https://github.com/${h}.png?size=${size * 2}`} alt={people[i] || h} width={size} height={size} loading="lazy" />)}</span>;
}

const FeedIcon = () => <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="5" y="2" width="10" height="16" rx="2.5" /><path d="M8 7l4 3-4 3z" /></svg>;
const BlogIcon = () => <svg viewBox="0 0 20 20" aria-hidden="true"><rect x="2.5" y="3" width="6.5" height="6" rx="1.5" /><rect x="11" y="3" width="6.5" height="6" rx="1.5" /><rect x="2.5" y="11" width="6.5" height="6" rx="1.5" /><rect x="11" y="11" width="6.5" height="6" rx="1.5" /></svg>;

/** First visit: ask how the reader wants to read. The answer is kept in this browser only. */
function Chooser({ onPick }: { onPick: (v: View) => void }) {
  const first = useRef<HTMLButtonElement>(null);
  useEffect(() => { first.current?.focus(); }, []);
  return (
    <div className="ct-choose" role="dialog" aria-modal="true" aria-labelledby="choose-h">
      <div className="ct-choose__box">
        <h2 id="choose-h">How do you want to read?</h2>
        <p>You can switch any time with the toggle above the stories.</p>
        <div className="ct-choose__opts">
          <button ref={first} type="button" className="ct-choose__opt" onClick={() => onPick('feed')}>
            <FeedIcon /><strong>Feed</strong><span>One story per screen. Swipe or scroll to the next.</span>
          </button>
          <button type="button" className="ct-choose__opt" onClick={() => onPick('blog')}>
            <BlogIcon /><strong>Blog</strong><span>Browse every story as a card and pick one.</span>
          </button>
        </div>
      </div>
    </div>
  );
}

function Feed({ stories, addHref, onClose }: { stories: StoryCard[]; addHref: string; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(0);
  const total = stories.length + 1; // the last screen invites a new story

  const go = useCallback((i: number) => {
    const el = box.current;
    if (!el) return;
    const next = Math.max(0, Math.min(total - 1, i));
    el.scrollTo({ top: next * el.clientHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, [total]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.focus();
    const onScroll = () => setAt(Math.round(el.scrollTop / el.clientHeight));
    el.addEventListener('scroll', onScroll, { passive: true });
    document.body.style.overflow = 'hidden';
    return () => { el.removeEventListener('scroll', onScroll); document.body.style.overflow = ''; };
  }, []);

  const onKey = (e: React.KeyboardEvent) => {
    if (['ArrowDown', 'PageDown', 'j', ' '].includes(e.key)) { e.preventDefault(); go(at + 1); }
    if (['ArrowUp', 'PageUp', 'k'].includes(e.key)) { e.preventDefault(); go(at - 1); }
    if (e.key === 'Escape') onClose();
  };

  return (
    <div className="ct-feed" role="region" aria-label="Founder stories feed" aria-roledescription="feed">
      <div className="ct-feed__bar">
        <span aria-live="polite">{Math.min(at + 1, total)} / {total}</span>
        <button type="button" className="ct-feed__close" onClick={onClose}><BlogIcon />Blog view</button>
      </div>
      <div className="ct-feed__track" ref={box} tabIndex={0} onKeyDown={onKey}>
        {stories.map((s, i) => (
          <article className="ct-slide" key={s.slug} aria-posinset={i + 1} aria-setsize={total} aria-labelledby={`slide-${s.slug}`}>
            <div className="ct-slide__inner">
              <div className="ct-slide__top"><span className="ct-stage" data-stage={s.stage}>{s.stage}</span>{s.city && <span>{s.city}</span>}<span>{s.minutes} min read</span></div>
              <p className="ct-slide__company">{s.company}</p>
              <h2 id={`slide-${s.slug}`}>{s.title}</h2>
              <dl className="ct-slide__facts">
                <div><dt>Solving</dt><dd>{s.solving}</dd></div>
                {s.tried && <div><dt>Tried</dt><dd>{s.tried}</dd></div>}
                <div><dt>Now</dt><dd>{s.now}</dd></div>
              </dl>
              <div className="ct-slide__foot">
                <span className="ct-slide__who"><Faces github={s.github} people={s.people} size={36} />{s.people.length > 0 && <span>{s.people.join(', ')}</span>}</span>
                <Link className="ct-btn" href={`/for-you/${s.slug}`}>Read the story</Link>
              </div>
            </div>
          </article>
        ))}
        <article className="ct-slide ct-slide--add" aria-posinset={total} aria-setsize={total} aria-labelledby="slide-add">
          <div className="ct-slide__inner">
            <p className="ct-slide__company">Your turn</p>
            <h2 id="slide-add">Share what you are building</h2>
            <p className="ct-slide__lead">Copy the template, write four short sections and open a pull request. A curator reviews it within a week.</p>
            <div className="ct-slide__foot"><a className="ct-btn" href={addHref}>Add your story</a><a className="ct-btn ct-btn--ghost" href="/starter-kit">Read the starter kit</a></div>
          </div>
        </article>
      </div>
      <div className="ct-feed__nav">
        <button type="button" onClick={() => go(at - 1)} disabled={at === 0} aria-label="Previous story"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 12.5 10 7.5l5 5" /></svg></button>
        <button type="button" onClick={() => go(at + 1)} disabled={at >= total - 1} aria-label="Next story"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 7.5 10 12.5l5-5" /></svg></button>
      </div>
    </div>
  );
}

export default function StoryList({ stories, stages, addHref }: { stories: StoryCard[]; stages: string[]; addHref: string }) {
  const [stage, setStage] = useState<string | null>(null);
  const [view, setView] = useState<View>('blog');
  const [asking, setAsking] = useState(false);

  useEffect(() => {
    const fromUrl = new URLSearchParams(location.search).get('view');
    const saved = localStorage.getItem(KEY);
    if (fromUrl === 'feed' || fromUrl === 'blog') setView(fromUrl);
    else if (saved === 'feed' || saved === 'blog') setView(saved);
    else setAsking(true);
  }, []);

  const pick = (v: View) => { localStorage.setItem(KEY, v); setView(v); setAsking(false); };
  const counts = Object.fromEntries(stages.map(s => [s, stories.filter(x => x.stage === s).length]));
  const shown = stage ? stories.filter(s => s.stage === stage) : stories;

  return (
    <>
      <div className="ct-toolbar">
        <div className="ct-filter" role="group" aria-label="Filter stories by stage">
          <button type="button" className="ct-chip" aria-pressed={stage === null} onClick={() => setStage(null)}>All <em>{stories.length}</em></button>
          {stages.filter(s => counts[s]).map(s => (
            <button key={s} type="button" className="ct-chip" aria-pressed={stage === s} onClick={() => setStage(s)}>{s} <em>{counts[s]}</em></button>
          ))}
        </div>
        <div className="ct-switch" role="group" aria-label="Reading mode">
          <button type="button" aria-pressed={view === 'feed'} onClick={() => pick('feed')}><FeedIcon />Feed</button>
          <button type="button" aria-pressed={view === 'blog'} onClick={() => pick('blog')}><BlogIcon />Blog</button>
        </div>
      </div>
      <div className="ct-grid">
        {shown.map(s => (
          <article className="ct-card" key={s.slug}>
            <div className="ct-card__top"><span className="ct-stage" data-stage={s.stage}>{s.stage}</span>{s.city && <span>{s.city}</span>}</div>
            <h2><Link href={`/for-you/${s.slug}`}>{s.company}</Link></h2>
            <p className="ct-card__title">{s.title}</p>
            <dl>
              <div><dt>Solving</dt><dd>{s.solving}</dd></div>
              <div><dt>Now</dt><dd>{s.now}</dd></div>
            </dl>
            <div className="ct-card__foot">
              <Faces github={s.github} people={s.people} />
              <span>{date(s.updated)} · {s.minutes} min</span>
              <span className="ct-card__read" aria-hidden="true">Read →</span>
            </div>
          </article>
        ))}
        <article className="ct-card ct-card--add">
          <h2><a href={addHref}>Share your journey</a></h2>
          <p>Copy the template, write four short sections and open a pull request. A curator reviews it within a week.</p>
          <span className="ct-card__read" aria-hidden="true">Add your story →</span>
        </article>
      </div>
      {view === 'feed' && !asking && <Feed stories={shown} addHref={addHref} onClose={() => pick('blog')} />}
      {asking && <Chooser onPick={pick} />}
    </>
  );
}
