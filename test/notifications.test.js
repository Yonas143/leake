import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dispatchMail, notification } from '../src/notifications.js';

test('notification content excludes private fields and contact before acceptance', () => {
  for (const event_type of ['proposed', 'declined', 'accepted', 'invite', 'followup']) {
    const msg = notification({
      recipient: 'a@example.invalid',
      contact: 'b@example.invalid',
      audience: 'provider',
      event_type,
      notes: 'secret',
      summary: 'private',
    });
    assert.doesNotMatch(JSON.stringify(msg), /secret|private/);
    assert.equal(msg.text.includes('b@example.invalid'), event_type === 'accepted');
  }
});
test('transient failure retries only the failed event and preserves the idempotency key', async () => {
  const jobs = ['a', 'b'].map((job) => ({
    job,
    token: job,
    event_type: 'proposed',
    recipient: job + '@example.invalid',
    audience: 'founder',
  }));
  const db = {
    rpc: async (name, args) => {
      if (name === 'leake_claim_mail') return { data: [...jobs] };
      jobs.splice(
        jobs.findIndex((x) => x.job === args.job),
        1,
      );
      return {};
    },
  };
  const seen = [];
  const send = async (url, options) => {
    seen.push(options.headers['Idempotency-Key']);
    if (seen.length === 1) throw Error('timeout');
    return { ok: true };
  };
  const config = { key: 'mock', from: 'noreply@example.invalid' };
  assert.deepEqual(await dispatchMail(db, config, send), { sent: 1, retry: 1 });
  assert.deepEqual(await dispatchMail(db, config, send), { sent: 1, retry: 0 });
  assert.deepEqual(seen, ['leake/a', 'leake/b', 'leake/a']);
});
