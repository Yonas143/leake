import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registrationReport } from '../src/registration-report.js';
test('registration reports allow zero costs and exclude identifying fields and invalid dates', () => {
  const form = new URLSearchParams({
    city: 'Adama',
    route: 'Local',
    form: 'PLC',
    step: 'Tax ID',
    surprise: 'None',
    days: '0',
    fee: '0',
    month: '2025-10',
    consent: 'on',
    name: 'Ignore',
    email: 'x@example.invalid',
  });
  const parse = () => registrationReport(form, new Date('2026-03-15'));
  assert.deepEqual(parse(), {
    city: 'Adama',
    route: 'Local',
    form: 'PLC',
    step: 'Tax ID',
    surprise: 'None',
    days: 0,
    fee: 0,
    month: '2025-10',
  });
  for (const [key, bad] of [
    ['month', '2026-12'],
    ['city', 'Street 7'],
    ['fee', '-1'],
    ['days', ''],
    ['consent', ''],
    ['website', 'bot'],
  ]) {
    const old = form.get(key);
    form.set(key, bad);
    assert.equal(parse(), null);
    form.set(key, old ?? '');
  }
});
