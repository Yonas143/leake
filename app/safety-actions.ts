'use server';
import { revalidatePath } from 'next/cache';
import { requireUser, back, text } from '../utils/session';
export async function reportIntroduction(form:FormData) {
  const path=form.get('returnTo')==='/provider'?'/provider':'/requests';
  const {supabase}=await requireUser(path);
  const detail=text(form,'reason',2000);
  if(detail.length<10) back(path,'Describe what happened in at least 10 characters.');
  const {error}=await supabase.rpc('leake_report_introduction',{intro:text(form,'id',36),detail});
  revalidatePath('/dashboard','layout');revalidatePath('/requests');revalidatePath('/provider');
  back(path,error?'The report was not saved. It may already have been submitted.':'Report sent privately. Further introductions with this member are blocked.');
}
