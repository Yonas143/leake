import { matchOffers } from './match.js';
const form = document.querySelector('#needs-form');
const results = document.querySelector('#results');
const offers = [
  { id: 'community-lab', name: 'Community Lab', contributions: ['workspace', 'mentorship'], sectors: ['agriculture'], stages: ['pre-seed'] },
  { id: 'build-partner', name: 'Build Partner', contributions: ['software development'], sectors: [], stages: [] },
  { id: 'field-collective', name: 'Field Collective', contributions: ['equipment', 'mentorship'], sectors: ['agriculture'], stages: [] },
];
function render() {
  const needs = new FormData(form).getAll('need');
  results.replaceChildren();
  if (!needs.length) {
    const empty = document.createElement('p');
    empty.textContent = 'Select at least one need to see matching offers.';
    results.append(empty);
    return;
  }
  const matches = matchOffers({ needs, sector: 'agriculture', stage: 'pre-seed' }, offers);
  for (const match of matches) {
    const article = document.createElement('article');
    article.className = 'result';
    const head = document.createElement('div'); head.className = 'result-head';
    const name = document.createElement('span'); name.textContent = match.contributor;
    const score = document.createElement('strong'); score.textContent = `${match.score}%`;
    head.append(name, score);
    const description = document.createElement('p'); description.textContent = match.coveredNeeds.join(', ');
    const bar = document.createElement('div'); bar.className = 'coverage'; bar.setAttribute('aria-hidden', 'true');
    const fill = document.createElement('div'); fill.className = 'coverage-fill'; fill.style.transform = `scaleX(${match.score / 100})`;
    bar.append(fill); article.append(head, description, bar); results.append(article);
  }
}
form.addEventListener('change', render);
render();

// Pause decorative motion offscreen, in background tabs, and for reduced motion.
const network = document.querySelector('.network');
const graphic = network?.querySelector('svg');
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let networkVisible = true;
function syncMotion() {
  const paused = document.hidden || motionPreference.matches || !networkVisible;
  network?.classList.toggle('motion-paused', paused);
  if (paused) graphic?.pauseAnimations?.();
  else graphic?.unpauseAnimations?.();
}
if (network && 'IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    networkVisible = entries[0].isIntersecting;
    syncMotion();
  }, { rootMargin: '80px' });
  observer.observe(network);
}
motionPreference.addEventListener('change', syncMotion);
document.addEventListener('visibilitychange', syncMotion);
syncMotion();

import './flow.js';
