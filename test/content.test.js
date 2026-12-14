import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inline, renderMarkdown, toStory, getStories, toTopic, getKit, kitPath, KIT_AUDIENCES, KIT_STAGES, KIT_CATEGORIES } from '../src/content.js';

const story = body => `---\ncompany: Acme\ntitle: A journey\nsolving: A problem.\nnow: Today.\nstage: Building\nupdated: 2027-01-02\ngithub: @good-handle, bad handle!\nwebsite: javascript:alert(1)\n---\n${body}`;

test('raw HTML and unsafe links never reach the page', () => {
  const html = inline('<script>x</script> [a](javascript:alert(1)) [b](https://ok.example/?a=1&b=2)');
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('javascript:'));
  assert.ok(html.includes('href="https://ok.example/?a=1&amp;b=2" rel="noopener noreferrer"'));
});

test('markdown headings, lists and quotes render, with h2s in the table of contents', () => {
  const { html, toc } = renderMarkdown('# The problem\n\nSome **bold** text.\n\n- one\n- two\n\n1. first\n\n> a quote');
  assert.match(html, /<h2 id="the-problem">The problem<\/h2>/);
  assert.match(html, /<ul><li>one<\/li><li>two<\/li><\/ul>/);
  assert.match(html, /<ol><li>first<\/li><\/ol>/);
  assert.match(html, /<blockquote>/);
  assert.deepEqual(toc, [{ id: 'the-problem', text: 'The problem' }]);
});

test('a story keeps valid handles and drops an unsafe website', () => {
  const s = toStory('acme', story('# Hi'));
  assert.deepEqual(s.github, ['good-handle']);
  assert.equal(s.website, null);
});

test('a story with a missing field or unknown stage is rejected', () => {
  assert.throws(() => toStory('x', '---\ncompany: X\n---\n'), /"title" is missing/);
  assert.throws(() => toStory('x', story('').replace('Building', 'Unicorn')), /stage must be one of/);
});

test('every story in content/stories is valid', () => {
  const stories = getStories();
  assert.ok(stories.length >= 1);
  for (const s of stories) assert.match(s.slug, /^[a-z0-9-]+$/);
});

test('pipe tables and slots render', () => {
  const { html } = renderMarkdown('| Tax | Rate |\n| --- | --- |\n| VAT | **15%** |\n\n[[sponsor]]');
  assert.match(html, /<th scope="col">Tax<\/th>/);
  assert.match(html, /<td><strong>15%<\/strong><\/td>/);
  assert.match(html, /<div data-slot="sponsor"><\/div>/);
});

const topic = fm => `---\ntitle: T\nsummary: S\ncategory: tax\nfor: everyone\nstage: running\n${fm}---\n# Part\n\nBody **text** & more.`;

test('a starter kit topic is checked and indexed for search', () => {
  const t = toTopic('03-pay-tax.md', topic(''));
  assert.equal(t.slug, 'pay-tax');
  assert.equal(t.order, 3);
  assert.equal(t.everyone, true);
  assert.deepEqual(t.stages, ['running']);
  assert.match(t.text, /Body text & more/);
  assert.throws(() => toTopic('pay-tax.md', topic('')), /NN-slug/);
  assert.throws(() => toTopic('01-x.md', topic('').replace('category: tax', 'category: fun')), /category must be one of/);
  assert.throws(() => toTopic('01-x.md', topic('').replace('for: everyone', 'for: local, martians')), /"for" must be/);
  assert.throws(() => toTopic('01-x.md', topic('').replace('stage: running', 'stage: later')), /stage must be/);
});

test('the Ethiopia kit gives every reader at every stage a path, and fills every category', () => {
  const kit = getKit('ethiopia');
  assert.ok(kit.data.title && kit.data.lead && kit.data.reviewed);
  for (const a of KIT_AUDIENCES) for (const s of KIT_STAGES) {
    assert.ok(kitPath(kit.topics, a.id, s.id).length >= 3, `${a.id} / ${s.id} has fewer than 3 topics`);
  }
  for (const c of KIT_CATEGORIES) assert.ok(kit.topics.some(t => t.category === c.id), `no topic in ${c.id}`);
});

test('links between starter kit topics point at topics that exist', () => {
  const kit = getKit('ethiopia');
  const slugs = new Set([...kit.topics.map(t => t.slug), 'report']); // report is the private fee form, not a topic
  for (const t of kit.topics) {
    for (const [, slug] of t.html.matchAll(/href="\/starter-kit\/([a-z0-9-]+)/g)) assert.ok(slugs.has(slug), `${t.file} links to missing topic ${slug}`);
  }
});
