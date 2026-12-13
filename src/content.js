// Reads the markdown that contributors add to content/ (founder stories, the starter kit) and turns it
// into safe HTML. No dependencies: front matter is "key: value" lines, and the body supports headings,
// paragraphs, lists, quotes, bold, italics, inline code and links. Raw HTML is always escaped.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';

export const STAGES = ['Idea', 'Building', 'Pilot', 'Launched', 'Revenue', 'Paused'];

const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const safeHref = href => {
  const url = href.trim();
  if (/^(https?:\/\/|mailto:|\/|#)/i.test(url) && !/^\/\//.test(url)) return url;
  return null;
};

export function inline(text) {
  const codes = [];
  let out = escape(text).replace(/`([^`]+)`/g, (_, code) => `\u0000${codes.push(code) - 1}\u0000`);
  out = out
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (match, label, href) => {
      const safe = safeHref(href.replace(/&amp;/g, '&'));
      if (!safe) return label;
      const external = /^https?:/i.test(safe);
      return `<a href="${escape(safe)}"${external ? ' rel="noopener noreferrer"' : ''}>${label}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/(^|[^_\w])_([^_\s][^_]*)_(?!\w)/g, '$1<em>$2</em>');
  return out.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[Number(i)]}</code>`);
}

export const slugify = text => text.toLowerCase().replace(/<[^>]+>/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Markdown to HTML, plus the h2 headings (for a table of contents). */
export function renderMarkdown(markdown) {
  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  const html = [];
  const toc = [];
  let para = [];
  let list = null; // { tag, items }
  let quote = [];
  let table = null; // rows of cells
  const flushTable = () => {
    if (!table) return;
    const [head, ...rows] = table;
    html.push(`<div class="table"><table><thead><tr>${head.map(c => `<th scope="col">${inline(c)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${inline(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`);
    table = null;
  };
  const flushPara = () => { if (para.length) { html.push(`<p>${inline(para.join(' '))}</p>`); para = []; } };
  const flushList = () => { if (list) { html.push(`<${list.tag}>${list.items.map(i => `<li>${inline(i)}</li>`).join('')}</${list.tag}>`); list = null; } };
  const flushQuote = () => { if (quote.length) { html.push(`<blockquote><p>${inline(quote.join(' '))}</p></blockquote>`); quote = []; } };
  const flush = () => { flushPara(); flushList(); flushQuote(); flushTable(); };

  for (const raw of lines) {
    const line = raw.trimEnd();
    if (!line.trim()) { flush(); continue; }
    const slot = /^\[\[([a-z][a-z0-9-]*)\]\]$/.exec(line.trim());
    if (slot) { flush(); html.push(`<div data-slot="${slot[1]}"></div>`); continue; }
    if (/^\|.*\|$/.test(line.trim())) {
      flushPara(); flushList(); flushQuote();
      const cells = line.trim().slice(1, -1).split('|').map(c => c.trim());
      if (cells.every(c => /^:?-{3,}:?$/.test(c))) continue; // the header separator row
      (table ||= []).push(cells);
      continue;
    }
    flushTable();
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      const level = Math.min(heading[1].length + 1, 4); // a story's "#" sits under the page's own h1
      const text = heading[2].trim();
      const id = slugify(text);
      if (level === 2) toc.push({ id, text });
      html.push(`<h${level} id="${id}">${inline(text)}</h${level}>`);
      continue;
    }
    const bullet = /^\s*[-*]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (bullet || numbered) {
      flushPara(); flushQuote();
      const tag = bullet ? 'ul' : 'ol';
      if (!list || list.tag !== tag) { flushList(); list = { tag, items: [] }; }
      list.items.push((bullet || numbered)[1]);
      continue;
    }
    if (list && /^\s{2,}\S/.test(raw)) { list.items[list.items.length - 1] += ' ' + line.trim(); continue; }
    const q = /^>\s?(.*)$/.exec(line);
    if (q) { flushPara(); flushList(); quote.push(q[1]); continue; }
    flushList(); flushQuote();
    para.push(line.trim());
  }
  flush();
  return { html: html.join('\n'), toc };
}

/**
 * Splits "---\nkey: value\n---\nbody" into its fields and body.
 * @param {string} source
 * @returns {{ data: Record<string, string>, body: string }}
 */
export function parseFrontMatter(source) {
  const match = /^---\n([\s\S]*?)\n---\n?([\s\S]*)$/.exec(source.replace(/\r\n?/g, '\n'));
  if (!match) return { data: {}, body: source };
  /** @type {Record<string, string>} */
  const data = {};
  for (const line of match[1].split('\n')) {
    const field = /^([a-zA-Z_]+):\s*(.*)$/.exec(line);
    if (field) data[field[1]] = field[2].trim().replace(/^["']|["']$/g, '');
  }
  return { data, body: match[2] };
}

/** @param {string | undefined} value @returns {string[]} */
const list = value => (value || '').split(',').map(v => v.trim()).filter(Boolean);

/** A story file's fields, checked. Throws with the file name when a required field is missing. */
export function toStory(slug, source) {
  const { data, body } = parseFrontMatter(source);
  for (const key of ['company', 'title', 'solving', 'now', 'stage', 'updated']) {
    if (!data[key]) throw new Error(`content/stories/${slug}.md: "${key}" is missing from the front matter`);
  }
  if (!STAGES.includes(data.stage)) throw new Error(`content/stories/${slug}.md: stage must be one of ${STAGES.join(', ')}`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data.updated)) throw new Error(`content/stories/${slug}.md: updated must be YYYY-MM-DD`);
  const github = list(data.github).map(h => h.replace(/^@/, '')).filter(h => /^[a-z\d](?:[a-z\d-]{0,38})$/i.test(h));
  const website = data.website && safeHref(data.website) && /^https?:/i.test(data.website) ? data.website : null;
  const words = body.split(/\s+/).filter(Boolean).length;
  return {
    slug,
    company: data.company,
    title: data.title,
    people: list(data.people),
    github,
    city: data.city || null,
    stage: data.stage,
    solving: data.solving,
    tried: data.tried || null,
    now: data.now,
    updated: data.updated,
    website,
    minutes: Math.max(1, Math.ceil(words / 220)),
    ...renderMarkdown(body),
  };
}

/** Every published story, newest first. Files starting with "_" and README.md are not stories. */
export function getStories() {
  const dir = join(process.cwd(), 'content', 'stories');
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter(f => f.endsWith('.md') && !f.startsWith('_') && f.toLowerCase() !== 'readme.md')
    .map(f => toStory(f.replace(/\.md$/, ''), readFileSync(join(process.cwd(), 'content', 'stories', f), 'utf8')))
    .sort((a, b) => b.updated.localeCompare(a.updated) || a.company.localeCompare(b.company));
}

export function getStory(slug) {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const file = join(process.cwd(), 'content', 'stories', `${slug}.md`);
  return existsSync(file) ? toStory(slug, readFileSync(file, 'utf8')) : null;
}

/** The starter kit page under content/starter-kit, with its front matter. */
export function getPage(name) {
  if (!/^[a-z0-9-]+$/.test(name)) throw new Error(`content/starter-kit/${name}.md: bad page name`);
  const { data, body } = parseFrontMatter(readFileSync(join(process.cwd(), 'content', 'starter-kit', `${name}.md`), 'utf8'));
  return { data, ...renderMarkdown(body) };
}
