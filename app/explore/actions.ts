'use server';
import {requireUser,back,text} from '../../utils/session';
import {revalidatePath} from 'next/cache';
export async function recordReferral(form:FormData){
 const {supabase}=await requireUser('/explore');const status=text(form,'status',12);
 if(!['applied','received'].includes(status))back('/explore','Choose applied or received.');
 const id=text(form,'referral_id',36);
 const result=id?await supabase.from('leake_credit_referrals').update({status}).eq('id',id):await supabase.from('leake_credit_referrals').insert({offer_id:text(form,'offer_id',36),status});
 revalidatePath('/explore');back('/explore',result.error?'The update was not saved. Refresh and try again.':'Saved as your report, not independently verified redemption.');
}
