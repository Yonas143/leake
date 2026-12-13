import { test } from 'node:test';
import assert from 'node:assert/strict';
import { inline, renderMarkdown, toStory, getStories } from '../src/content.js';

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
