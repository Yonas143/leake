import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

test('the rollback-only pilot acceptance script runs on every migration and leaves no fixtures', async () => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role;
      create schema auth;
      create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz);
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
      create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
      grant usage on schema auth to authenticated, anon;
      grant execute on all functions in schema auth to authenticated, anon;
    `);
    const dir = new URL('../supabase/migrations/', import.meta.url);
    for (const file of (await readdir(dir)).filter(f => f.endsWith('.sql')).sort()) {
      await db.exec(await readFile(new URL(file, dir), 'utf8'));
    }
    const script = await readFile(new URL('../supabase/tests/pilot_acceptance.sql', import.meta.url), 'utf8');
    assert.match(script, /rollback;\s*$/i);
    await db.exec(script);
    for (const table of ['auth.users', 'leake_contacts', 'leake_coordinators', 'leake_requests', 'leake_introductions', 'leake_bookings']) {
      assert.equal((await db.query('select count(*)::int as n from ' + table)).rows[0].n, 0, table);
    }
  } finally { await db.close(); }
});
