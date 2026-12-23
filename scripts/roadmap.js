import { inline } from '../src/content.js';

// Only publish the phase summary and task line. The longer review instructions stay in GitHub.
export function renderRoadmap(markdown) {
  const phases = markdown.replaceAll('\r\n', '\n').split(/^## /m).slice(1);
  const rows = [];
  for (const phase of phases) {
    const [heading, summary] = phase.trim().split(/\n\n/);
    const [status, title] = heading.split(' · ');
    const tasks = [...phase.matchAll(/^- \[([ xX])\] (.+)$/gm)];
    if (!tasks.length && !title) continue;
    if (!status || !title || !summary || !tasks.length) {
      throw new Error(`Check the roadmap heading, summary and tasks for "${heading}".`);
    }

    const list = tasks.map(([, mark, line]) => {
      const [name, ...meta] = line.split(' · ');
      const done = mark !== ' ' ? '<span class="map-done">Complete</span> ' : '';
      return `<li>${done}${inline(name)}<div class="muted t-small">${inline(meta.join(' · '))}</div></li>`;
    });
    rows.push(`<details>
      <summary><span><span class="map-stage t-label">${inline(status)}</span><span class="t-card">${inline(title)}</span><span class="map-summary muted">${inline(summary)}</span></span><span class="map-count t-small">${list.length} ${list.length === 1 ? 'task' : 'tasks'}</span></summary>
      <ul>${list.join('\n')}</ul>
    </details>`);
  }
  if (!rows.length) throw new Error('No roadmap phases found.');
  return rows.join('\n');
}
