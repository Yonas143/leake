'use server';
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
