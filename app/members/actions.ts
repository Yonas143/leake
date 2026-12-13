'use server';
import { queueDelivery } from '../../utils/mailer';
import { randomUUID } from 'node:crypto';
import { put, del } from '@vercel/blob';
import { revalidatePath } from 'next/cache';
import { requireUser, text, back } from '../../utils/session';
import { portfolioImage, workPath } from '../../src/portfolio.js';

const path = '/members';
function done(message: string): never {
  revalidatePath(path);
  back(path, message);
}

export async function saveTeam(form: FormData) {
  const { supabase, user } = await requireUser(path);
  const name = text(form, 'name', 100);
  const result = form.has('id')
    ? await supabase.from('leake_teams').update({ name }).eq('owner_id', user.id).select('id').single()
    : await supabase.from('leake_teams').insert({ name });
  done(result.error ? 'Save your profile first, then check your team name.' : 'Team saved.');
}

export async function inviteMember(form: FormData) {
  const { supabase } = await requireUser(path);
  const { error } = await supabase.from('leake_team_invites').insert({
    team_id: text(form, 'id', 36),
    email: text(form, 'email', 254).toLowerCase(),
  });
  if (!error) queueDelivery();
  done(
    error
      ? 'Check the address, your verified email and the list of pending invitations.'
      : 'Invitation saved. The recipient can respond from their Leake account.',
  );
}

export async function answerInvite(form: FormData) {
  const { supabase } = await requireUser(path);
  const { error } = await supabase.rpc('leake_answer_invite', {
    invite: text(form, 'id', 36),
    decision: text(form, 'decision', 10),
  });
  done(error ? 'This invitation is no longer available.' : 'Invitation updated.');
}

export async function leaveTeam(form: FormData) {
  const { supabase, user } = await requireUser(path);
  const { error } = await supabase
    .from('leake_team_members')
    .delete()
    .eq('team_id', text(form, 'id', 36))
    .eq('user_id', user.id)
    .select('team_id')
    .single();
  done(error ? 'Could not leave this team.' : 'You left the team.');
}

export async function uploadWork(form: FormData) {
  const { supabase, user } = await requireUser(path);
  const file = form.get('image');
  const caption = text(form, 'caption', 300),
    kind = text(form, 'kind', 20),
    link = text(form, 'link', 500) || null;
  if (
    form.get('safe') !== 'on' ||
    !(file instanceof File) ||
    caption.length < 3 ||
    !['case_study', 'screenshot'].includes(kind) ||
    (kind === 'case_study' && !link) ||
    (link &&
      (!URL.canParse(link) ||
        !link.startsWith('https://') ||
        new URL(link).username ||
        new URL(link).password))
  )
    back(path, 'Check the description, permissions and HTTPS link. Case studies need a link.');
  const { data: profile } = await supabase
    .from('leake_profiles')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle();
  const { count, error } = await supabase
    .from('leake_portfolio')
    .select('id', { count: 'exact', head: true })
    .eq('owner_id', user.id);
  if (!profile || error || count == null || count >= 6)
    back(path, 'Save a profile and keep up to six images.');
  const bytes = await portfolioImage(file).catch(() => null);
  if (!bytes) back(path, 'Use a single PNG, JPEG or WebP image under 768 KB and 12 megapixels.');
  const id = randomUUID();
  const key = workPath(user.id, id);
  const blob = await put(key, bytes, {
    access: 'private',
    contentType: 'image/webp',
    addRandomSuffix: false,
    allowOverwrite: false,
  }).catch(() => null);
  if (!blob) back(path, 'Image storage is unavailable. Try again later.');
  const saved = await supabase.from('leake_portfolio').insert({ id, kind, caption, link });
  if (saved.error) {
    await del(key).catch(() => console.error('Portfolio cleanup needed', id));
    back(path, 'The image could not be saved.');
  }
  done('Submitted for private review.');
}

export async function moderateWork(form: FormData) {
  const { supabase, user } = await requireUser(path);
  const id = text(form, 'id', 36);
  const { data: work } = await supabase.from('leake_portfolio').select('id,owner_id').eq('id', id).single();
  if (!work) back(path, 'Image unavailable.');
  const remove = form.get('decision') === 'remove';
  const { data: operator } = await supabase.rpc('leake_is_operator');
  if (!operator && (!remove || work.owner_id !== user.id)) back(path, 'Permission required.');
  if (remove) {
    // Delete private bytes first. If storage fails, keep the record for a retry.
    try {
      await del(workPath(work.owner_id, work.id));
    } catch {
      back(path, 'Storage unavailable. Please retry removal.');
    }
    const { data, error } = await supabase.rpc('leake_remove_work', { item: id });
    done(error || !data ? 'Please retry removing the listing.' : 'Image removed.');
  }
  const { error } = await supabase
    .from('leake_portfolio')
    .update({ approved: form.get('decision') === 'approve' })
    .eq('id', id)
    .select('id')
    .single();
  done(error ? 'The review was not saved. Another coordinator must review your own work.' : 'Review saved.');
}
