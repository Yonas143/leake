// Next.js serves the generated landing page through the "/" rewrite in next.config.ts.
import { amharicEnabled } from '../src/language.js';
import { cp, mkdir, rm, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { renderRoadmap } from './roadmap.js';

const template = await readFile('site/index.html', 'utf8');
const roadmap = renderRoadmap(await readFile('ROADMAP.md', 'utf8'));
let html = template.replace('<!-- roadmap-phases -->', () => roadmap);
await rm('public', { recursive: true, force: true });
await mkdir('public', { recursive: true });
for (const file of ['style.css', 'mark.svg', 'share.jpg']) {
  if (existsSync(`site/${file}`)) await cp(`site/${file}`, `public/${file}`);
}
await cp('site/assets', 'public/assets', { recursive: true });
if (amharicEnabled()) {
  await cp('site/language.js', 'public/language.js');
  html = html.replace('<!-- language-script -->', '<script type="module" src="/language.js"></script>');
}
await writeFile('public/index.html', html);
