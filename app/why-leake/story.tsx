'use client';
import { useEffect, useRef, useState } from 'react';
import { perspectives } from '../../src/product';
const stageNames = ['Make the need visible', 'Discover a useful resource', 'Find a reason to connect'];
export default function ProductStory() {
  const [perspective, setPerspective] = useState(0);
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [reduceMotion, setReduceMotion] = useState(true);
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const syncPreference = () => { setReduceMotion(preference.matches); if (preference.matches) setPlaying(false); };
    const syncVisibility = () => setForeground(!document.hidden);
    syncPreference(); syncVisibility(); setPlaying(!preference.matches);
    preference.addEventListener('change', syncPreference);
    document.addEventListener('visibilitychange', syncVisibility);
    const observer = new IntersectionObserver(entries => setVisible(entries[0].isIntersecting), { threshold: .15 });
    if (section.current) observer.observe(section.current);
    return () => { observer.disconnect(); preference.removeEventListener('change', syncPreference); document.removeEventListener('visibilitychange', syncVisibility); };
  }, []);
  useEffect(() => {
    if (!playing || !visible || !foreground) return;
    const timer = setInterval(() => setStage(value => (value + 1) % 3), 4500);
    return () => clearInterval(timer);
  }, [playing, visible, foreground]);
  const item = perspectives[perspective];
  const changeStage = (index: number) => { setStage(index); setPlaying(false); };
  return <section className={`why-story ${playing && visible && foreground && !reduceMotion ? 'is-playing' : ''}`} ref={section} aria-labelledby="pain-title" onFocusCapture={event => { if (!(event.target as HTMLElement).closest('[data-story-play]')) setPlaying(false); }}>
    <div className="why-perspectives" role="group" aria-label="Whose experience are we exploring?">{perspectives.map((value, index) => <button key={value.id} type="button" aria-pressed={perspective === index} onClick={() => { setPerspective(index); changeStage(0); }}>{value.label}</button>)}</div>
    <div className="why-story-body"><div className="why-pain" key={item.id}><p className="why-label">The pain point</p><h2 id="pain-title">{item.pain}</h2><p>{item.detail}</p><div className="why-response"><p className="why-label">What we’re trying to change</p><p>{item.response}</p></div></div>
    <div className="why-scene"><div className="why-scene-top"><span>Illustrative journey</span><span>{stage + 1} / 3</span></div><div className="why-connection-art" aria-hidden="true"><span className={stage >= 0 ? 'is-lit' : ''}>Need</span><div className={`why-signal ${stage >= 1 ? 'is-lit' : ''}`}><i /><i /><i /></div><span className={stage >= 1 ? 'is-lit' : ''}>Resource</span><div className={`why-signal ${stage >= 2 ? 'is-lit' : ''}`}><i /><i /><i /></div><span className={stage >= 2 ? 'is-lit' : ''}>Connection</span></div><div className="why-scene-copy" key={`${perspective}-${stage}`}><h3>{stageNames[stage]}</h3><p>{[item.need, item.resource, item.outcome][stage]}</p></div><div className="why-story-controls"><div role="group" aria-label="Story steps">{stageNames.map((name, index) => <button type="button" key={name} aria-label={`Step ${index + 1}: ${name}`} aria-current={stage === index ? 'step' : undefined} onClick={() => changeStage(index)}>{index + 1}</button>)}</div><button type="button" className="outline-button" data-story-play="true" onClick={() => setPlaying(value => !value)}>{playing ? 'Pause story' : 'Play story'}</button></div><p className="caption">Examples explain the idea. They are not live offers or promised matches.</p></div></div>
  </section>;
}
