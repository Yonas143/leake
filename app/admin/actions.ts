'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { createClient } from '../../utils/supabase/server';
import { statuses, type Status } from '../../utils/submissions';
export async function changeStatus(form: FormData) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/account');
  const { data: admin } = await supabase.from('leake_admins').select('user_id').eq('user_id', user.id).maybeSingle();
  if (!admin) redirect('/admin?notice=Admin%20access%20is%20required.');
  const id = String(form.get('id') ?? '');
  const status = String(form.get('status') ?? '');
  if (!/^[0-9a-f-]{36}$/i.test(id) || !statuses.includes(status as Status)) redirect('/admin?notice=Invalid%20submission%20or%20status.');
  const { data, error } = await supabase.from('leake_submissions').update({ status }).eq('id', id).select('id').maybeSingle();
  if (error || !data) redirect('/admin?notice=The%20status%20was%20not%20saved.%20Please%20try%20again.');
  revalidatePath('/admin'); revalidatePath('/account');
  redirect('/admin?notice=Status%20updated.');
}
