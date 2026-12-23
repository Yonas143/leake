import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchOffers } from '../src/match.js';

test('ranks coverage, normalizes tags, and drops offers that cover no need', () => {
  const startup = { needs: ['Workspace', 'mentorship', 'workspace'], sector: 'agriculture', stage: 'seed' };
  const results = matchOffers(startup, [
    { id: 'partial', contributions: ['workspace'] },
    { id: 'full', contributions: ['workspace', ' Mentorship '] },
    { id: 'empty', contributions: [] },
    { id: 'unrelated', contributions: ['legal help'], sectors: ['health'] },
  ]);
  assert.deepEqual(results.map(({ offerId, score }) => [offerId, score]), [['full', 100], ['partial', 50]]);
});

test('an offer outside sector or stage preferences ranks last and says why', () => {
  const startup = { needs: ['workspace', 'mentorship'], sector: 'agriculture', stage: 'seed' };
  const both = ['workspace', 'mentorship'];
  const results = matchOffers(startup, [
    { id: 'both', contributions: both, sectors: ['health'], stages: ['growth'] },
    { id: 'sector', contributions: both, sectors: ['health'] },
    { id: 'stage', contributions: ['workspace'], stages: ['growth'] },
    { id: 'fits', contributions: ['workspace'], sectors: ['Agriculture'], stages: ['Seed'] },
  ]);
  assert.deepEqual(results.map(({ offerId, score, withinPreferences }) => [offerId, score, withinPreferences]),
    [['fits', 50, true], ['both', 100, false], ['sector', 100, false], ['stage', 50, false]]);
  assert.equal(results[0].reason, 'Covers 1 of 2 needs');
  assert.equal(results[1].reason, 'Covers 2 of 2 needs; sector and stage outside contributor preferences');
  assert.equal(results[2].reason, 'Covers 2 of 2 needs; sector outside contributor preferences');
});

test('requires startup needs', () => {
  assert.throws(() => matchOffers({ needs: [] }, []), /at least one need/);
});
