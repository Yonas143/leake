'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { type Category, type Option, type Profile, type TopicCard, Check, loadProfile, loadRead, onKitChange, pathFor, saveProfile } from './kit-store';

export type SearchTopic = TopicCard & { text: string };

/** Anchors from the single-page guide, so old links land on the topic that now holds the section. */
const OLD_ANCHORS: Record<string, string> = {
  'before-you-start': 'before-you-start', 'use-mesob-the-one-stop-service-centre': 'mesob', 'choose-a-business-form': 'business-form',
  'find-an-office': 'office-address', 'coworking-spaces-in-addis-ababa': 'coworking', 'cheaper-options': 'coworking',
  'local-founders': 'register-company', 'diaspora-founders': 'investor-status', 'ethiopian-citizens-living-abroad': 'investor-status',
  'foreign-nationals-of-ethiopian-origin-yellow-card-holders': 'investor-status', 'signing-from-abroad': 'signing-from-abroad',
  'moving-money': 'moving-money', 'foreign-co-founders': 'foreign-co-founders', 'stay-compliant': 'tax-calendar',
  'startup-designation': 'startup-designation', 'useful-links': 'useful-links',
};

/** A line icon for each category, drawn on a 24px grid. */
const ICONS: Record<string, React.ReactNode> = {
  plan: <><path d="M5 4h11l3 3v13H5z" /><path d="M9 10h6M9 14h6M9 18h3" /></>,
  office: <><path d="M4 20V8l8-4 8 4v12" /><path d="M9 20v-6h6v6M4 20h16" /></>,
  register: <><rect x="4" y="4" width="16" height="16" rx="2" /><path d="m8.5 12 2.5 2.5 4.5-5" /></>,
  abroad: <><circle cx="12" cy="12" r="8" /><path d="M4 12h16M12 4c2.5 2.6 2.5 13.4 0 16M12 4c-2.5 2.6-2.5 13.4 0 16" /></>,
  tax: <><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M9 7h6M9 11h2M13 11h2M9 15h2M13 15h2" /></>,
  grow: <><path d="M4 18l6-6 4 4 6-7" /><path d="M15 9h5v5" /></>,
};

const SUGGESTIONS = ['VAT', 'Yellow Card', 'coworking', 'TIN', 'power of attorney', 'salary tax'];

const words = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean);
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function search(topics: SearchTopic[], q: string) {
  const terms = words(q);
  if (!terms.length) return [];
  return topics.flatMap(t => {
    const title = t.title.toLowerCase(), summary = t.summary.toLowerCase(), text = t.text.toLowerCase();
    if (!terms.every(w => title.includes(w) || summary.includes(w) || text.includes(w))) return [];
    let score = 0;
    for (const w of terms) score += (title.includes(w) ? 8 : 0) + (summary.includes(w) ? 3 : 0) + Math.min(text.split(w).length - 1, 5);
    // a short passage around the first hit in the body, when the title and summary do not show it
    let snippet: string | null = null;
    const missing = terms.find(w => !title.includes(w) && !summary.includes(w));
    if (missing) {
      const at = text.indexOf(missing);
      const start = Math.max(0, t.text.lastIndexOf(' ', Math.max(0, at - 70)));
      const end = t.text.indexOf(' ', Math.min(t.text.length, at + 110));
      snippet = `${start > 0 ? '… ' : ''}${t.text.slice(start, end < 0 ? undefined : end).trim()}${end > 0 ? ' …' : ''}`;
    }
    return [{ topic: t, score, snippet }];
  }).sort((a, b) => b.score - a.score || a.topic.title.localeCompare(b.topic.title));
}

function Mark({ text, q }: { text: string; q: string }) {
  const terms = words(q);
  if (!terms.length) return <>{text}</>;
  const re = new RegExp(`(${terms.map(escapeRe).join('|')})`, 'gi');
  return <>{text.split(re).map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part)}</>;
}

function Ask({ audiences, stages, topics, initial, onDone, onSkip, onCancel }: {
  audiences: Option[]; stages: Option[]; topics: TopicCard[]; initial: Profile | null;
  onDone: (p: Profile) => void; onSkip: () => void; onCancel?: () => void;
}) {
  const [who, setWho] = useState(initial?.who ?? '');
  const [stage, setStage] = useState(initial?.stage ?? '');
  const count = who && stage ? pathFor(topics, { who, stage }).length : 0;
  return (
    <form className="kt-ask" id="ask" aria-labelledby="ask-h" onSubmit={e => { e.preventDefault(); if (who && stage) onDone({ who, stage }); }}>
      <p className="kt-ask__kicker">Two questions, ten seconds</p>
      <h2 id="ask-h">Build the kit for you</h2>
      <fieldset>
        <legend><span>1</span>Who is founding?</legend>
        <div className="kt-opts kt-opts--2">
          {audiences.map(a => (
            <label key={a.id} className="kt-opt">
              <input type="radio" name="who" value={a.id} checked={who === a.id} onChange={() => setWho(a.id)} />
              <strong>{a.name}</strong><span>{a.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend><span>2</span>Where are you now?</legend>
        <div className="kt-opts kt-opts--3">
          {stages.map(s => (
            <label key={s.id} className="kt-opt">
              <input type="radio" name="stage" value={s.id} checked={stage === s.id} onChange={() => setStage(s.id)} />
              <strong>{s.name}</strong><span>{s.hint}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="kt-ask__foot">
        <button type="submit" className="ct-btn" disabled={!count}>{count ? `Show my ${count} topics` : 'Answer both to continue'}</button>
        {onCancel
          ? <button type="button" className="kt-link" onClick={onCancel}>Keep my answers</button>
          : <button type="button" className="kt-link" onClick={onSkip}>Skip, browse everything</button>}
      </div>
      <p className="kt-ask__privacy">Your answers stay in this browser. Nothing is sent anywhere.</p>
    </form>
  );
}

export default function KitHub({ hero, topics, categories, audiences, stages, closing }: {
  hero: React.ReactNode; topics: SearchTopic[]; categories: Category[]; audiences: Option[]; stages: Option[]; closing: React.ReactNode;
}) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
  const [editing, setEditing] = useState(false);
  const [done, setDone] = useState<string[]>([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string | null>(null);
  const [mine, setMine] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const pathRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (OLD_ANCHORS[hash]) { location.replace(`/starter-kit/${OLD_ANCHORS[hash]}`); return; }
    const sync = () => { setProfile(loadProfile(audiences, stages)); setDone(loadRead()); };
    // a shared link such as /starter-kit?who=diaspora&stage=registering fills in the answers
    const params = new URLSearchParams(location.search);
    const shared = { who: params.get('who') || '', stage: params.get('stage') || '' };
    if (audiences.some(a => a.id === shared.who) && stages.some(s => s.id === shared.stage)) saveProfile(shared);
    sync();
    if (categories.some(c => c.id === hash)) setCat(hash);
    setReady(true);
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.key === '/' && !/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) && !el.isContentEditable) { e.preventDefault(); input.current?.focus(); }
    };
    addEventListener('keydown', onKey);
    const off = onKitChange(sync);
    return () => { removeEventListener('keydown', onKey); off(); };
  }, [audiences, stages, categories]);

  const path = useMemo(() => pathFor(topics, profile), [topics, profile]);
  const onPath = new Set(path.map(t => t.slug));
  const read = new Set(done);
  const readOnPath = path.filter(t => read.has(t.slug)).length;
  const next = path.find(t => !read.has(t.slug));
  const who = audiences.find(a => a.id === profile?.who);
  const stage = stages.find(s => s.id === profile?.stage);
  const catName = (id: string) => categories.find(c => c.id === id)?.name ?? id;

  const choose = (p: Profile) => {
    saveProfile(p); setProfile(p); setEditing(false); setMine(false);
    requestAnimationFrame(() => { pathRef.current?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); pathRef.current?.focus({ preventScroll: true }); });
  };
  const focusCategory = (id: string | null) => {
    setCat(id); setQ('');
    history.replaceState(null, '', id ? `#${id}` : location.pathname + location.search);
    document.getElementById('all')?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  const pool = topics.filter(t => (!cat || t.category === cat) && (!mine || onPath.has(t.slug)));
  const results = q.trim() ? search(pool, q) : null;
  const groups = categories.map(c => ({ c, items: pool.filter(t => t.category === c.id) })).filter(g => g.items.length);
  const shown = results ? results.length : pool.length;

  const row = (t: TopicCard, snippet?: string | null) => (
    <li key={t.slug}>
      <Link className="kt-row" href={`/starter-kit/${t.slug}`} data-read={read.has(t.slug) || undefined}>
        <span className="kt-row__main">
          <span className="kt-row__top"><span className="kt-tag" data-cat={t.category}>{catName(t.category)}</span>{onPath.has(t.slug) && <span className="kt-mine">On your path</span>}</span>
          <strong><Mark text={t.title} q={q} /></strong>
          <span className="kt-row__sum">{snippet ? <Mark text={snippet} q={q} /> : <Mark text={t.summary} q={q} />}</span>
        </span>
        <span className="kt-row__side">{read.has(t.slug) ? <span className="kt-done"><Check />Read</span> : <span>{t.minutes} min</span>}</span>
      </Link>
    </li>
  );

  return (
    <>
      <section className="ct-hero kt-hero">
        <div className="ct-wrap kt-hero__grid">
          <div className="kt-hero__text">{hero}</div>
          {!ready ? <div className="kt-ask kt-ask--wait" aria-hidden="true" />
            : profile && !editing ? (
              <div className="kt-ask kt-ask--done" aria-labelledby="mine-h">
                <p className="kt-ask__kicker">Your kit</p>
                <h2 id="mine-h">{who?.short} · {stage?.name}</h2>
                <div className="kt-meter" role="progressbar" aria-label="Topics read on your path" aria-valuemin={0} aria-valuemax={path.length} aria-valuenow={readOnPath}>
                  <span style={{ width: `${path.length ? (readOnPath / path.length) * 100 : 0}%` }} />
                </div>
                <p className="kt-ask__count">{readOnPath} of {path.length} topics read</p>
                {next ? <Link className="ct-btn" href={`/starter-kit/${next.slug}`}>{readOnPath ? 'Continue' : 'Start'}: {next.title}</Link>
                  : <a className="ct-btn" href="#all">You have read your path. Browse the rest</a>}
                <div className="kt-ask__foot">
                  <a className="kt-link" href="#your-kit">See your path</a>
                  <button type="button" className="kt-link" onClick={() => setEditing(true)}>Change answers</button>
                </div>
              </div>
            ) : <Ask audiences={audiences} stages={stages} topics={topics} initial={profile} onDone={choose}
                onSkip={() => focusCategory(null)} onCancel={profile ? () => setEditing(false) : undefined} />}
        </div>
      </section>

      {profile && !editing && (
        <section className="kt-section kt-path" id="your-kit" ref={pathRef} tabIndex={-1} aria-labelledby="path-h">
          <div className="ct-wrap">
            <div className="kt-head">
              <div>
                <p className="ct-eyebrow">Your path</p>
                <h2 id="path-h">{path.length} topics, in the order to read them</h2>
                <p>Chosen for: {who?.name.toLowerCase()}, {stage?.name.toLowerCase()}. Everything else is still in All topics below.</p>
              </div>
              <button type="button" className="ct-btn ct-btn--ghost" onClick={() => { setEditing(true); scrollTo({ top: 0 }); }}>Change answers</button>
            </div>
            <ol className="kt-steps">
              {path.map((t, i) => (
                <li key={t.slug}>
                  <Link className="kt-step" href={`/starter-kit/${t.slug}`} data-read={read.has(t.slug) || undefined} data-next={t === next || undefined}>
                    <span className="kt-step__n" aria-hidden="true">{read.has(t.slug) ? <Check /> : i + 1}</span>
                    <span className="kt-step__body">
                      <span className="kt-tag" data-cat={t.category}>{catName(t.category)}</span>
                      <strong>{t.title}</strong>
                      <span>{t.summary}</span>
                    </span>
                    <span className="kt-step__side">{read.has(t.slug) ? <span className="kt-done">Read</span> : t === next ? <span className="kt-next">Up next</span> : `${t.minutes} min`}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <section className="kt-section" id="categories" aria-labelledby="cats-h">
        <div className="ct-wrap">
          <div className="kt-head">
            <div>
              <p className="ct-eyebrow">Categories</p>
              <h2 id="cats-h">Six parts of the journey</h2>
              <p>Pick one to focus on. Each holds a few short topics you can read in any order.</p>
            </div>
          </div>
          <div className="kt-cats">
            {categories.map((c, i) => {
              const items = topics.filter(t => t.category === c.id);
              const readHere = items.filter(t => read.has(t.slug)).length;
              return (
                <article className="kt-cat" key={c.id} data-cat={c.id} aria-labelledby={`cat-${c.id}`}>
                  <div className="kt-cat__top"><span className="kt-cat__icon" aria-hidden="true"><svg viewBox="0 0 24 24">{ICONS[c.id]}</svg></span><span className="kt-cat__n">{String(i + 1).padStart(2, '0')}</span><span>{items.length} topics{readHere ? ` · ${readHere} read` : ''}</span></div>
                  <h3 id={`cat-${c.id}`}>{c.name}</h3>
                  <p>{c.blurb}</p>
                  <ul>
                    {items.map(t => <li key={t.slug}><Link href={`/starter-kit/${t.slug}`} data-read={read.has(t.slug) || undefined}>{read.has(t.slug) && <Check />}{t.title}</Link></li>)}
                  </ul>
                  <button type="button" className="kt-link" onClick={() => focusCategory(c.id)} aria-label={`Focus on ${c.name} in All topics`}>Focus on {c.name.toLowerCase()} →</button>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="kt-section kt-all" id="all" aria-labelledby="all-h">
        <div className="ct-wrap">
          <div className="kt-head">
            <div>
              <p className="ct-eyebrow">All topics</p>
              <h2 id="all-h">Search the whole kit</h2>
              <p>Every topic for every kind of founder, with the full text searched.</p>
            </div>
          </div>
          <div className="kt-search">
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="9" cy="9" r="5.5" /><path d="m13 13 4 4" /></svg>
            <label className="kt-sr" htmlFor="kit-q">Search the starter kit</label>
            <input id="kit-q" ref={input} type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search VAT, Yellow Card, coworking, TIN…" autoComplete="off"
              onKeyDown={e => { if (e.key === 'Escape') setQ(''); }} />
            <kbd aria-hidden="true">/</kbd>
          </div>
          <div className="ct-filter kt-filter" role="group" aria-label="Filter topics">
            <button type="button" className="ct-chip" aria-pressed={cat === null} onClick={() => focusCategory(null)}>All <em>{topics.length}</em></button>
            {categories.map(c => (
              <button key={c.id} type="button" className="ct-chip" aria-pressed={cat === c.id} onClick={() => focusCategory(cat === c.id ? null : c.id)}>
                {c.name} <em>{topics.filter(t => t.category === c.id).length}</em>
              </button>
            ))}
            {profile && <button type="button" className="ct-chip kt-chip-mine" aria-pressed={mine} onClick={() => setMine(!mine)}>Only my path <em>{path.length}</em></button>}
          </div>
          <p className="kt-count" aria-live="polite">
            {q.trim() ? `${shown} ${shown === 1 ? 'topic matches' : 'topics match'} “${q.trim()}”` : `${shown} ${shown === 1 ? 'topic' : 'topics'}`}
            {cat && <> in {catName(cat)}</>}{mine && <> on your path</>}
          </p>

          {results ? (
            results.length ? <ul className="kt-rows">{results.map(r => row(r.topic, r.snippet))}</ul> : (
              <div className="kt-empty">
                <p><strong>Nothing matches “{q.trim()}”{cat || mine ? ' with these filters' : ''}.</strong></p>
                <p>Try one of these, or tell us what you were looking for and we will write it up.</p>
                <div className="ct-filter">
                  {(cat || mine) && <button type="button" className="ct-chip" onClick={() => { setCat(null); setMine(false); }}>Search every topic</button>}
                  {SUGGESTIONS.map(s => <button key={s} type="button" className="ct-chip" onClick={() => setQ(s)}>{s}</button>)}
                </div>
                <a className="ct-btn ct-btn--ghost" href="https://github.com/Yonas143/leake/issues/new?template=starter-kit.yml">Ask for a topic</a>
              </div>
            )
          ) : groups.map(g => (
            <div className="kt-group" key={g.c.id}>
              <h3>{g.c.name}</h3>
              <ul className="kt-rows">{g.items.map(t => row(t))}</ul>
            </div>
          ))}
        </div>
      </section>

      <section className="kt-section kt-close">
        <div className="ct-wrap">{closing}</div>
      </section>
    </>
  );
}
