// What the starter kit remembers about a reader, kept in this browser only: their two answers
// and the topics they have opened.

export type Option = { id: string; name: string; short?: string; hint: string };
export type Category = { id: string; name: string; blurb: string };
export type TopicCard = {
  slug: string; title: string; summary: string; category: string; audience: string[]; everyone: boolean; stages: string[]; minutes: number;
};
export type Profile = { who: string; stage: string };

const PROFILE = 'leake-kit-profile';
const READ = 'leake-kit-read';
const EVENT = 'leake-kit-change';

const read = <T,>(key: string, fallback: T): T => {
  try { const v = localStorage.getItem(key); return v ? JSON.parse(v) as T : fallback; } catch { return fallback; }
};
const write = (key: string, value: unknown) => {
  try { value === null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: keep going without memory */ }
  window.dispatchEvent(new Event(EVENT));
};

/** The saved answers, or null when there are none or they name an option that no longer exists. */
export function loadProfile(audiences: Option[], stages: Option[]): Profile | null {
  const p = read<Profile | null>(PROFILE, null);
  return p && audiences.some(a => a.id === p.who) && stages.some(s => s.id === p.stage) ? p : null;
}
export const saveProfile = (p: Profile | null) => write(PROFILE, p);

export const loadRead = (): string[] => {
  const r = read<unknown>(READ, []);
  return Array.isArray(r) ? r.filter((s): s is string => typeof s === 'string') : [];
};
export function markRead(slug: string) {
  const r = loadRead();
  if (!r.includes(slug)) write(READ, [...r, slug]);
}
export const resetRead = () => write(READ, null);

/** Calls back whenever the kit's memory changes, in this tab or another. */
export function onKitChange(fn: () => void) {
  const storage = (e: StorageEvent) => { if (e.key === PROFILE || e.key === READ) fn(); };
  window.addEventListener(EVENT, fn);
  window.addEventListener('storage', storage);
  return () => { window.removeEventListener(EVENT, fn); window.removeEventListener('storage', storage); };
}

export const pathFor = (topics: TopicCard[], p: Profile | null) => p ? topics.filter(t => t.audience.includes(p.who) && t.stages.includes(p.stage)) : [];

export const Check = () => <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10.5 8.5 14 15 6.5" /></svg>;
