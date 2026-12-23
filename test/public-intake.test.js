import { test } from 'node:test';
import assert from 'node:assert/strict';
import { roleOptions, validateIntake, waitlistHints } from '../src/public-intake.ts';
const sample = { kind: 'waitlist', name: 'Test Visitor', email: ' visitor@example.invalid ', role: 'Startup founder', consent: 'on' };
test('public waitlist accepts a minimal form without credentials and strips unknown fields', () => {
  const result = validateIntake({ ...sample, status: 'accepted', user_id: 'forged', extra: 'ignored' });
  assert.equal(result.ok, true);
  assert.equal(result.data.email, 'visitor@example.invalid');
  assert.equal('status' in result.data, false);
  assert.equal('user_id' in result.data, false);
  assert.equal('password' in result.data, false);
});
test('public forms reject invalid fields, missing consent, bots, and oversized input', () => {
  for (const change of [{email:'invalid'}, {consent:false}, {website:'spam'}, {kind:'admin'}, {name:'a'}, {message:'x'.repeat(2001)}, {portfolio:'javascript:alert(1)'}, {portfolio:'https://user:password@example.invalid'}, {role:'unknown'}]) {
    assert.equal(validateIntake({...sample,...change}).ok,false,JSON.stringify(change));
  }
  assert.equal(validateIntake(null).ok,false);
  assert.equal(validateIntake([]).ok,false);
});
test('team interest requires a contribution summary but not an account', () => {
  const team={...sample,kind:'team',role:'Development'};
  assert.equal(validateIntake(team).ok,false);
  assert.equal(validateIntake({...team,message:'I can help build accessible forms.'}).ok,true);
});
test('the waitlist form offers exactly the roles the server accepts', () => {
  assert.deepEqual(Object.keys(waitlistHints).sort(), [...roleOptions.waitlist].sort());
});
test('a tripped spam trap says the form was not submitted instead of pointing at a missing field', () => {
  assert.match(validateIntake({ ...sample, website: 'spam' }).error, /could not be submitted/);
});
