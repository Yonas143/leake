import 'server-only';
import { after } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { dispatchMail } from '../src/notifications.js';

export async function drainMail() {
  const {
    NEXT_PUBLIC_SUPABASE_URL: url,
    SUPABASE_SECRET_KEY: secret,
    RESEND_API_KEY: key,
    LEAKE_MAIL_FROM: from,
  } = process.env;
  if (
    !url ||
    !secret ||
    !key ||
    !from ||
    process.env.LEAKE_MAIL_ENABLED !== 'true' ||
    process.env.VERCEL_ENV === 'preview'
  )
    return null;
  const client = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });
  return dispatchMail(client, { from, key });
}
export function queueDelivery() {
  after(async () => {
    try {
      await drainMail();
    } catch {
      console.error('Leake notification queue unavailable');
    }
  });
}
