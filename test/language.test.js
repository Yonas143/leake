import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { amharicEnabled, translate } from '../src/language.js';
import { categoryLabels, statusLabels, closeReasonLabels } from '../src/pilot.js';

test('Amharic needs an explicit review flag outside development or Vercel preview', () => {
  const preview = { LEAKE_AMHARIC_PREVIEW: 'true' };
  assert.equal(amharicEnabled({}), false);
  assert.equal(amharicEnabled({ ...preview, NODE_ENV: 'production' }), false);
  assert.equal(amharicEnabled({ ...preview, VERCEL_ENV: 'production', NODE_ENV: 'development' }), false);
  assert.equal(amharicEnabled({ ...preview, VERCEL_ENV: 'preview', NODE_ENV: 'production' }), true);
  assert.equal(amharicEnabled({ ...preview, NODE_ENV: 'development' }), true);
  assert.equal(amharicEnabled({ LEAKE_AMHARIC_REVIEWED: 'true', VERCEL_ENV: 'production' }), true);
});

test('founder controls and pilot labels have Amharic text and unchanged English fallbacks', async () => {
  const labels = Object.values({ ...categoryLabels, ...statusLabels, ...closeReasonLabels });
  for (const page of ['requests/page', 'onboarding/page', 'report-introduction']) {
    const source = await readFile('app/' + page + '.tsx', 'utf8');
    for (const match of source.matchAll(/\bt\(\s*'([^']+)'/g)) labels.push(match[1]);
  }
  assert.ok(labels.length > 60);
  for (const key of labels) {
    assert.match(translate('am', key), /[\u1200-\u137f]/, key);
    assert.equal(translate('en', key), key);
  }
  for (const key of ['New English copy', 'constructor', '__proto__']) assert.equal(translate('am', key), key);
  assert.equal(translate('unknown', 'New'), 'New');
});
