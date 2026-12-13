import { test } from 'node:test';
import assert from 'node:assert/strict';
import { providers, callbackPath } from '../src/oauth.js';

test('Google and GitHub availability follows host settings and fails closed', async () => {
  for (const provider of ['google', 'github']) {
    const actual = await providers('https://example.invalid', 'test', async () =>
      Response.json({ external: { [provider]: true, other: true } }),
    );
    assert.deepEqual(actual, [provider]);
  }
  assert.deepEqual(
    await providers('https://example.invalid', 'test', async () => {
      throw Error('offline');
    }),
    [],
  );
});
test('callbacks handle cancellation, expired codes and onboarding without trusting a supplied redirect', async () => {
  const code = new URLSearchParams('code=foo&next=https://example.invalid');
  const client = {
    auth: { exchangeCodeForSession: async () => ({ data: { user: { id: 'test' } } }) },
    from: () => client,
    select: () => client,
    eq: () => client,
    maybeSingle: async () => ({ data: null }),
  };
  assert.equal(await callbackPath(code, client), '/onboarding');
  client.maybeSingle = async () => ({ data: { user_id: 'test' } });
  assert.equal(await callbackPath(code, client), '/account');
  client.auth.exchangeCodeForSession = async () => ({ error: true });
  assert.match(await callbackPath(code, client), /could\+not/);
  assert.match(await callbackPath(new URLSearchParams('error=access_denied'), client), /cancelled/);
});
