import 'server-only';
import { accountsConfigured } from './supabase/config';
import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';

/** The signed-in user and a Supabase client, or a redirect to the account page with a message. */
export async function requireUser(returnTo: string) {
  if (!accountsConfigured()) redirect(`/account?notice=${encodeURIComponent('Accounts are not configured on this deployment yet.')}`);
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/account?notice=${encodeURIComponent('Sign in to continue.')}&next=${encodeURIComponent(returnTo)}`);
  return { supabase, user };
}

/** Redirect back to a page with a short status message. */
export function back(path: string, message: string): never {
  redirect(`${path}?notice=${encodeURIComponent(message.slice(0, 300))}`);
}

export const text = (form: FormData, key: string, max: number) => String(form.get(key) ?? '').trim().slice(0, max);
