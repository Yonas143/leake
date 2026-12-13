'use client';
import { useState } from 'react';
import Link from 'next/link';

export type StoryCard = {
  slug: string; company: string; title: string; people: string[]; github: string[]; city: string | null;
  stage: string; solving: string; tried: string | null; now: string; updated: string; minutes: number;
};

const date = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

export function Faces({ github, people }: { github: string[]; people: string[] }) {
  if (!github.length) return null;
  return <span className="ct-faces">{github.slice(0, 4).map((h, i) => <img key={h} src={`https://github.com/${h}.png?size=64`} alt={people[i] || h} width={28} height={28} loading="lazy" />)}</span>;
}

export default function StoryList({ stories, stages, addHref }: { stories: StoryCard[]; stages: string[]; addHref: string }) {
  const [stage, setStage] = useState<string | null>(null);
  const counts = Object.fromEntries(stages.map(s => [s, stories.filter(x => x.stage === s).length]));
  const shown = stage ? stories.filter(s => s.stage === stage) : stories;
  return (
    <>
      <div className="ct-filter" role="group" aria-label="Filter stories by stage">
        <button type="button" className="ct-chip" aria-pressed={stage === null} onClick={() => setStage(null)}>All <em>{stories.length}</em></button>
        {stages.filter(s => counts[s]).map(s => (
          <button key={s} type="button" className="ct-chip" aria-pressed={stage === s} onClick={() => setStage(s)}>{s} <em>{counts[s]}</em></button>
        ))}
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
    </>
  );
}
