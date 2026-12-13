'use server';
import {queueDelivery} from '../../utils/mailer';
import { revalidatePath } from 'next/cache';
import { requireUser, back, text } from '../../utils/session';

async function operator(path: string) {
  const session = await requireUser(path);
  const { data, error } = await session.supabase.rpc('leake_is_operator');
  if (error || data !== true) back(path, 'Coordinator access is required.');
  return session;
}
function finish(path: string, error: unknown) {
  revalidatePath('/dashboard', 'layout');
  revalidatePath('/explore');
  back(path, error ? 'The change was not saved. Refresh and check the current request or offer.' : 'Saved.');
}
export async function reviewRequest(form: FormData) {
  const path='/dashboard/requests';
  const {supabase}=await operator(path);
  const decision=text(form,'decision',20);
  const {error}=await supabase.rpc('leake_review_request',{req:text(form,'id',36),decision:decision==='valid'?'valid':'closed',reason:decision==='valid'?null:decision});
  finish(path,error);
}
export async function claimRequest(form: FormData) {
  const path='/dashboard/requests';
  const {supabase,user}=await operator(path);
  const {error}=await supabase.from('leake_requests').update({owner_id:user.id}).eq('id',text(form,'id',36));
  finish(path,error);
}
export async function addNote(form: FormData) {
  const path='/dashboard/requests';
  const {supabase,user}=await operator(path);
  const body=text(form,'body',2000);
  if(!body) back(path,'Write a note first.');
  const {error}=await supabase.from('leake_request_notes').insert({request_id:text(form,'id',36),author_id:user.id,body});
  finish(path,error);
}
export async function proposeSlot(form: FormData) {
  const path='/dashboard/requests';
  const {supabase,user}=await operator(path);
  const summary=text(form,'summary',1000);
  if(summary.length<10) back(path,'Write a provider-safe summary of at least 10 characters.');
  const {error}=await supabase.from('leake_introductions').insert({request_id:text(form,'id',36),slot_id:text(form,'slot',36),summary,proposed_by:user.id});
  if (!error) queueDelivery();
  finish(path,error);
}
export async function moderateOffer(form: FormData) {
  const path='/dashboard/offers';
  const {supabase}=await operator(path);
  const action=text(form,'action',20);
  if(!['verify','paused','archived'].includes(action)) back(path,'Choose a valid offer action.');
  const changes=action==='verify'?{verified_at:new Date().toISOString()}:{status:action};
  const {error}=await supabase.from('leake_offers').update(changes).eq('id',text(form,'id',36));
  finish(path,error);
}

export async function savePilot(form:FormData) {
  const path='/dashboard/settings';const {supabase}=await operator(path);
  const integer=(key:string)=>Number(text(form,key,12));
  const holidays=text(form,'holidays',2000).split(/[\s,]+/).filter(Boolean);
  if(holidays.length>100 || holidays.some(d=>!/^\d{4}-\d{2}-\d{2}$/.test(d))) back(path,'Use at most 100 Gregorian holiday dates in YYYY-MM-DD format.');
  const {error}=await supabase.from('leake_pilots').update({
    name:text(form,'name',120),starts_on:text(form,'starts_on',10),days:integer('days'),invited_teams:integer('invited_teams'),
    target_uses:integer('target_uses'),target_teams:integer('target_teams'),target_median_days:integer('target_median_days'),
    stalled_after_days:integer('stalled_after_days'),minimum_slots:integer('minimum_slots'),expiry_days:integer('expiry_days'),
    baseline_days:text(form,'baseline_days',10)?Number(text(form,'baseline_days',10)):null,
    holidays,calendar_source:text(form,'calendar_source',1000)||null,
  }).eq('id',text(form,'id',36)).eq('active',true);
  finish(path,error);
}
export async function recordCost(form:FormData) {
  const path='/dashboard/settings';const {supabase}=await operator(path);
  const {error}=await supabase.from('leake_pilot_costs').insert({pilot_id:text(form,'id',36),week_of:text(form,'week_of',10),
    minutes:Number(text(form,'minutes',10)),hourly_rate_etb:Number(text(form,'hourly_rate_etb',20)),expense_etb:Number(text(form,'expense_etb',20)),
    staff_in_kind:form.get('staff_in_kind')==='on',note:text(form,'note',500)||null});
  finish(path,error);
}
