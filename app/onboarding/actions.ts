'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { requireUser, back, text } from '../../utils/session';

const kinds = ['startup', 'provider', 'individual', 'team', 'company'] as const;
const nextPage: Record<string, string> = { startup: '/requests', provider: '/provider', company: '/provider', individual: '/explore', team: '/explore' };

export async function saveProfile(form: FormData) {
  const { supabase, user } = await requireUser('/onboarding');
  const kind = text(form, 'kind', 20);
  const displayName = text(form, 'display_name', 80);
  const email = text(form, 'email', 254);
  const links = form.getAll('link').map(v => String(v).trim()).filter(Boolean).slice(0, 8);
  if (!kinds.includes(kind as typeof kinds[number]) || displayName.length < 2) back('/onboarding', 'Choose how you’ll use Leake and add a name of at least 2 characters.');
  if (links.some(l => !/^https:\/\/[^\s]+$/.test(l) || l.length > 300)) back('/onboarding', 'Links must be full https:// addresses.');
  if (!email.includes('@')) back('/onboarding', 'Add the email address you want shared after an introduction is accepted.');
  const profile = { user_id: user.id, kind, display_name: displayName, organisation: text(form, 'organisation', 120) || null, sector: text(form, 'sector', 60) || null, summary: text(form, 'summary', 1000) || null, links };
  const { error } = await supabase.from('leake_profiles').upsert(profile, { onConflict: 'user_id' });
  if (error) back('/onboarding', 'Your profile was not saved. The pilot database may not be set up yet.');
  const contact = await supabase.from('leake_contacts').upsert({ user_id: user.id, email, phone: text(form, 'phone', 30) || null }, { onConflict: 'user_id' });
  if (contact.error) back('/onboarding', 'Your profile was saved, but your contact details were not.');
  revalidatePath('/onboarding');
  redirect(`${nextPage[kind]}?notice=${encodeURIComponent('Profile saved.')}`);
}
