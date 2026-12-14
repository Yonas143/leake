'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { type Category, type Option, type Profile, type TopicCard, Check, loadProfile, loadRead, markRead, onKitChange, pathFor } from './kit-store';

type Props = { current: string; topics: TopicCard[]; categories: Category[]; audiences: Option[]; stages: Option[] };

function useKit(audiences: Option[], stages: Option[]) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [read, setRead] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => { setProfile(loadProfile(audiences, stages)); setRead(loadRead()); };
    sync();
    return onKitChange(sync);
  }, [audiences, stages]);
  return { profile, read: new Set(read) };
}

/** The side panel of a topic: the reader's path when they have one, otherwise the topic's category. Opening a topic marks it read. */
export function KitSidebar({ current, topics, categories, audiences, stages }: Props) {
  const { profile, read } = useKit(audiences, stages);
  useEffect(() => { markRead(current); }, [current]);
  const path = pathFor(topics, profile);
  const here = topics.find(t => t.slug === current);
  const onPath = path.some(t => t.slug === current);
  const list = profile && onPath ? path : topics.filter(t => t.category === here?.category);
  const cat = categories.find(c => c.id === here?.category);
  const who = audiences.find(a => a.id === profile?.who);
  const stage = stages.find(s => s.id === profile?.stage);
  const done = list.filter(t => read.has(t.slug)).length;

  return (
    <nav className="kt-side" aria-label={profile && onPath ? 'Your path' : `${cat?.name} topics`}>
      <p className="kt-side__label">{profile && onPath ? 'Your path' : cat?.name}</p>
      {profile && onPath && <p className="kt-side__who">{who?.short} · {stage?.name}</p>}
      <div className="kt-meter" aria-hidden="true"><span style={{ width: `${list.length ? (done / list.length) * 100 : 0}%` }} /></div>
      <p className="kt-side__count">{done} of {list.length} read</p>
      <ol>
        {list.map((t, i) => (
          <li key={t.slug}>
            <Link href={`/starter-kit/${t.slug}`} aria-current={t.slug === current ? 'page' : undefined} data-read={read.has(t.slug) || undefined}>
              <span className="kt-side__n" aria-hidden="true">{read.has(t.slug) && t.slug !== current ? <Check /> : i + 1}</span>{t.title}
            </Link>
          </li>
        ))}
      </ol>
      {profile && !onPath && <p className="kt-side__note">This topic is outside your path ({who?.short?.toLowerCase()}, {stage?.name.toLowerCase()}). <Link href="/starter-kit#your-kit">Back to your path</Link></p>}
      {!profile && <p className="kt-side__note"><Link href="/starter-kit#ask">Answer two questions</Link> to get the topics for you, in order.</p>}
    </nav>
  );
}

/** "Up next": the next unread topic on the reader's path, or the next topic in the kit. */
export function KitNext({ current, topics, audiences, stages }: Omit<Props, 'categories'>) {
  const { profile, read } = useKit(audiences, stages);
  const path = pathFor(topics, profile);
  const at = path.findIndex(t => t.slug === current);
  const inPath = at >= 0;
  const after = inPath ? [...path.slice(at + 1), ...path.slice(0, at)].find(t => !read.has(t.slug)) : undefined;
  const i = topics.findIndex(t => t.slug === current);
  const next = inPath ? after : topics[i + 1];
  const prev = !inPath ? topics[i - 1] : undefined;

  return (
    <div className="kt-pager">
      {prev && <Link className="kt-pager__link" href={`/starter-kit/${prev.slug}`}><span>Previous</span><strong>{prev.title}</strong></Link>}
      {next ? <Link className="kt-pager__link kt-pager__link--next" href={`/starter-kit/${next.slug}`}><span>{inPath ? 'Next on your path' : 'Next'}</span><strong>{next.title}</strong></Link>
        : inPath ? <Link className="kt-pager__link kt-pager__link--next" href="/starter-kit#all"><span>Your path is done</span><strong>Browse every topic</strong></Link>
        : null}
    </div>
  );
}
