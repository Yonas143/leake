'use server';
import { providers } from '../../src/oauth.js';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '../../utils/supabase/server';
import { accountsConfigured } from '../../utils/supabase/config';
import { kinds } from '../../utils/submissions';

function notice(message: string): never { redirect(`/account?notice=${encodeURIComponent(message)}`); }
export async function signIn(form: FormData) {
  if (!accountsConfigured()) notice('Accounts are not configured on this deployment yet. Public forms do not need an account.');
  const supabase = await createClient();
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) notice('Unable to sign in. Check your details and confirm your email if needed.');
  redirect('/account');
}
export async function signUp(form: FormData) {
  if (!accountsConfigured()) notice('Accounts are not configured on this deployment yet. Public forms do not need an account.');
  const supabase = await createClient();
  const email = String(form.get('email') ?? '').trim();
  const password = String(form.get('password') ?? '');
  if (password.length < 12) notice('Use a password of at least 12 characters.');
  const origin = (await headers()).get('origin');
  const allowed = ['https://leake.vercel.app', 'http://localhost:3000', 'http://localhost:4389'];
  const base = origin && allowed.includes(origin) ? origin : 'https://leake.vercel.app';
  const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${base}/auth/callback` } });
  if (error) notice('Unable to create an account. Please try again later or sign in if you already registered.');
  if (data.session) redirect('/account');
  notice('Check your email to confirm your account, then return here to sign in.');
}
export async function signOut() {
  if (!accountsConfigured()) notice('Accounts are not configured on this deployment yet. Public forms do not need an account.');
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) notice('Could not sign out. Please try again.');
  redirect('/account');
}
export async function submitInterest(form: FormData) {
  if (!accountsConfigured()) notice('Accounts are not configured on this deployment yet. Public forms do not need an account.');
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) notice('Please sign in before submitting.');
  const kind = String(form.get('kind'));
  const title = String(form.get('title') ?? '').trim();
  const message = String(form.get('message') ?? '').trim();
  if (!kinds.includes(kind as typeof kinds[number]) || title.length < 3 || title.length > 120 || message.length < 10 || message.length > 5000) notice('Choose a category, add a title of 3–120 characters, and details of 10–5,000 characters.');
  const { error } = await supabase.from('leake_submissions').insert({ user_id: user.id, kind, title, message });
  if (error) notice('Your submission was not saved. Please try again later. GitHub forms are available as an alternative.');
  revalidatePath('/account');
  revalidatePath('/admin');
  notice('Saved privately. You can see your submission below.');
}
/** Google or GitHub sign-in through Supabase Auth. Each provider must be enabled in the Supabase project first. */
export async function signInWithProvider(form: FormData) {
  const provider = String(form.get('provider'));
  if (provider !== 'google' && provider !== 'github') notice('Choose Google or GitHub.');
  if (!accountsConfigured()) notice('Accounts are not configured on this deployment yet. Public forms do not need an account.');
  const supabase = await createClient();
  const origin = (await headers()).get('origin');
  const allowed = ['https://leake.vercel.app', 'http://localhost:3000', 'http://localhost:4389'];
  const base = origin && allowed.includes(origin) ? origin : 'https://leake.vercel.app';
  const available = await providers(process.env.NEXT_PUBLIC_SUPABASE_URL!,process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!);
  if (!available.includes(provider)) notice('This sign-in option is currently unavailable. Use email for now.');
  const { data, error } = await supabase.auth.signInWithOAuth({ provider, options: { redirectTo: `${base}/auth/callback` } });
  if (error || !data.url) notice(`${provider === 'google' ? 'Google' : 'GitHub'} sign-in isn’t available yet. Use email for now.`);
  redirect(data.url);
}
