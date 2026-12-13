'use server';
import {queueDelivery} from '../../utils/mailer';
import { revalidatePath } from 'next/cache';
import { requireUser, back, text } from '../../utils/session';
import { categories } from '../../src/pilot.js';

const page = '/requests';

export async function submitRequest(form: FormData) {
  const { supabase, user } = await requireUser(page);
  const category = text(form, 'category', 40);
  const need = text(form, 'need', 1000);
  const neededBy = text(form, 'needed_by', 10) || null;
  const constraints = text(form, 'constraints', 1000) || null;
  if (!categories.includes(category) || need.length < 10) back(page, 'Choose a resource and describe your need in at least 10 characters.');
  const { error } = await supabase.from('leake_requests').insert({ founder_id: user.id, category, need, needed_by: neededBy, constraints });
  if (error) back(page, 'Your request was not saved. Please try again later.');
  revalidatePath(page);
  back(page, 'Request sent privately. A coordinator will review it.');
}

export async function correctRequest(form: FormData) {
  const { supabase } = await requireUser(page);
  const id = text(form, 'id', 36);
  const need = text(form, 'need', 1000);
  if (need.length < 10) back(page, 'Describe your need in at least 10 characters.');
  const { data, error } = await supabase.from('leake_requests').update({ need, constraints: text(form, 'constraints', 1000) || null }).eq('id', id).select('id');
  if (error || !data?.length) back(page, 'This request can no longer be changed. It may already have been reviewed.');
  revalidatePath(page);
  back(page, 'Request updated.');
}

export async function withdrawRequest(form: FormData) {
  const { supabase } = await requireUser(page);
  const { data, error } = await supabase.from('leake_requests').update({ status: 'closed', close_reason: 'withdrawn' }).eq('id', text(form, 'id', 36)).select('id');
  if (error || !data?.length) back(page, 'This request could not be withdrawn.');
  revalidatePath(page);
  back(page, 'Request withdrawn.');
}

export async function answerIntroduction(form: FormData) {
  const { supabase } = await requireUser(page);
  const accept = form.get('answer') === 'yes';
  const { error } = await supabase.from('leake_introductions').update({ founder_consent: accept }).eq('id', text(form, 'id', 36));
  if (error) back(page, 'Your answer was not saved. You may already have answered.');
  revalidatePath(page);
  queueDelivery();
  back(page, accept ? 'Thanks. Contact details are shared once the provider also accepts.' : 'Declined. A coordinator may suggest another slot.');
}

export async function confirmUse(form: FormData) {
  const { supabase } = await requireUser(page);
  const { error } = await supabase.from('leake_bookings').update({ founder_confirmed: true }).eq('id', text(form, 'id', 36));
  if (error) back(page, 'Your confirmation was not saved.');
  revalidatePath(page);
  back(page, 'Thanks for confirming. The provider records the use for the pilot report.');
}
