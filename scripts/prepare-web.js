// Copies the static landing page and its design kit from site/ into public/, where Next.js serves them.
// next.config.ts rewrites "/" to /index.html, so the page that ships is exactly site/index.html.
import { cp, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
await rm('public', { recursive: true, force: true });
await mkdir('public', { recursive: true });
for (const file of ['index.html', 'style.css', 'mark.svg', 'share.jpg']) {
  if (existsSync(`site/${file}`)) await cp(`site/${file}`, `public/${file}`);
}
await cp('site/assets', 'public/assets', { recursive: true });
