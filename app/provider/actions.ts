'use server';
import {queueDelivery} from '../../utils/mailer';
import { revalidatePath } from 'next/cache';
import { requireUser, back, text } from '../../utils/session';
import { categories } from '../../src/pilot.js';

const page = '/provider';
const done = (message: string): never => { revalidatePath(page); revalidatePath('/dashboard'); back(page, message); };

export async function createOffer(form: FormData) {
  const { supabase, user } = await requireUser(page);
  const category = text(form, 'category', 40);
  const title = text(form, 'title', 120);
  const externalUrl = text(form, 'external_url', 500) || null;
  if (!categories.includes(category) || title.length < 3) back(page, 'Choose a resource type and give the offer a title of at least 3 characters.');
  if (externalUrl && !externalUrl.startsWith('https://')) back(page, 'Links must start with https://');
  if(category==='credit_referral' && (!text(form,'eligibility',1000) || !externalUrl || !text(form,'approved_uses',1000) || !text(form,'credit_expires_on',10) || !['yes','no'].includes(text(form,'card_required',3)) || !['yes','no'].includes(text(form,'outside_funding_required',3)))) back(page,'Credit referrals need eligibility, expiry, approved uses, a provider link and confirmed card/funding requirements.');
  const { error } = await supabase.from('leake_offers').insert({
    credit_expires_on: category==='credit_referral'?text(form,'credit_expires_on',10)||null:null,
    approved_uses: category==='credit_referral'?text(form,'approved_uses',1000)||null:null,
    card_required: category==='credit_referral'?form.get('card_required')==='yes':null,
    outside_funding_required: category==='credit_referral'?form.get('outside_funding_required')==='yes':null,
    provider_id: user.id, category, title, status: 'published', external_url: externalUrl,
    description: text(form, 'description', 2000), location: text(form, 'location', 200) || null,
    eligibility: text(form, 'eligibility', 1000) || null, accessibility: text(form, 'accessibility', 500) || null,
    cancellation_terms: text(form, 'cancellation_terms', 500) || null, cost_note: text(form, 'cost_note', 300) || null,
  });
  if (error) back(page, 'The offer was not saved. Please check the fields and try again.');
  done('Offer saved. A coordinator verifies it before founders can see it.');
}

export async function addSlot(form: FormData) {
  const { supabase } = await requireUser(page);
  const date = text(form, 'date', 10), from = text(form, 'from', 5), to = text(form, 'to', 5);
  const capacity = Math.max(1, Math.min(500, Number.parseInt(text(form, 'capacity', 3)) || 1));
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(from) || !/^\d{2}:\d{2}$/.test(to) || to <= from) back(page, 'Give a date and a start time before the end time.');
  const { error } = await supabase.from('leake_slots').insert({
    offer_id: text(form, 'offer_id', 36), capacity,
    starts_at: `${date}T${from}:00+03:00`, ends_at: `${date}T${to}:00+03:00`, // Addis Ababa time
  });
  if (error) back(page, 'The slot was not saved.');
  done('Slot added.');
}

export async function answerIntroduction(form: FormData) {
  const { supabase } = await requireUser(page);
  const accept = form.get('answer') === 'yes';
  const { error } = await supabase.from('leake_introductions').update({ provider_consent: accept }).eq('id', text(form, 'id', 36));
  if (error) back(page, 'Your answer was not saved. You may already have answered.');
  queueDelivery();
  done(accept ? 'Accepted. Contact details are shared once the founder also accepts.' : 'Declined. The coordinator will look for another option.');
}

export async function confirmBooking(form: FormData) {
  const { supabase } = await requireUser(page);
  const { error } = await supabase.from('leake_bookings').insert({ introduction_id: text(form, 'intro', 36), slot_id: text(form, 'slot', 36), request_id: text(form, 'request', 36) });
  if (error) back(page, error.message.includes('full') ? 'This slot is already full. Add another slot or decline.' : 'The booking was not confirmed.');
  done('Booking confirmed.');
}

export async function recordOutcome(form: FormData) {
  const { supabase } = await requireUser(page);
  const outcome = text(form, 'outcome', 12);
  const usedOn = text(form, 'used_on', 10);
  if (!['used', 'no_show', 'cancelled'].includes(outcome)) back(page, 'Choose what happened.');
  if (outcome === 'used' && !/^\d{4}-\d{2}-\d{2}$/.test(usedOn)) back(page, 'Give the date the resource was used.');
  const { error } = await supabase.from('leake_bookings').update({
    status: outcome, used_on: outcome === 'used' ? usedOn : null, evidence: text(form, 'evidence', 500) || null,
  }).eq('id', text(form, 'id', 36));
  if (error) back(page, 'The outcome was not saved.');
  done(outcome === 'used' ? 'Use recorded. Thank you.' : outcome === 'cancelled' ? 'Cancelled. The place is free again.' : 'No-show recorded.');
}
