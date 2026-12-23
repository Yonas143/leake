import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { renderRoadmap } from '../scripts/roadmap.js';

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('the homepage has one disclosure per phase with every task and issue link', () => {
  const markdown = read('ROADMAP.md');
  const html = renderRoadmap(markdown);
  const template = read('site/index.html');
  assert.equal(template.match(/<!-- roadmap-phases -->/g)?.length, 1);
  assert.ok(template.includes('href="#roadmap"'));
  assert.ok(template.includes('id="roadmap"'));
  const tasks = markdown.match(/^- \[[ xX]\] /gm);
  assert.ok(tasks?.length);
  assert.equal(html.match(/<li>/g)?.length, tasks.length);
  assert.equal(html.match(/<details>/g)?.length, markdown.match(/^## .* · /gm)?.length);
  const issues = text => text.match(/github\.com\/Yonas143\/leake\/issues\/\d+/g);
  assert.deepEqual(issues(html), issues(markdown));
  assert.doesNotMatch(template.split('id="pilot"')[1].split('</section>')[0], /data-ui="checklist"/);
});

test('a completed task is explicit and the homepage omits the longer instructions', () => {
  const html = renderRoadmap('## Proposed · Test <example>\r\n\r\nSample summary\r\n\r\n- [x] **Check links** · QA · [unsafe](javascript:alert)\r\n  Detailed instructions');
  assert.match(html, /&lt;example&gt;/);
  assert.match(html, /Complete/);
  assert.match(html, /1 task</);
  assert.doesNotMatch(html, /javascript:|Detailed instructions/);
});

test('missing phases and malformed headings fail the build', () => {
  assert.throws(() => renderRoadmap('# No phases'), /No roadmap phases/);
  assert.throws(() => renderRoadmap('## Phase\n\nExample\n\n- [ ] Task'), /Check the roadmap/);
});
