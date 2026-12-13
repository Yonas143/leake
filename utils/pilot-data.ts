import 'server-only';
import { defaultPilot } from '../src/pilot.js';
import { pilotCosts } from '../src/pilot-costs.js';
import { cache } from 'react';
import { createClient } from './supabase/server';
import { demoData, demoNow, demoTeams, demoCosts } from '../src/pilot-demo.js';

export type PilotRow = Record<string, any>;
export type PilotData = { requests: PilotRow[]; bookings: PilotRow[]; slots: PilotRow[]; offers: PilotRow[]; introductions: PilotRow[] };
export type PilotView = {
  mode: 'demo' | 'live';
  /** Why demo data is shown, for the banner. */
  reason?: 'not-configured' | 'signed-out' | 'not-coordinator' | 'unavailable' | 'too-large';
  viewer: { name: string; detail: string };
  data: PilotData;
  teams: Record<string, string>;
  now: string;
  pilot: typeof defaultPilot;
  pilotId?: string;
  baseline: number | null;
  holidays: string[];
  costs: { coordinatorHours: number; hourlyRateEtb: number; otherCostsEtb: number; inKindMinutes?: number } | null;
};

const demo = (reason: PilotView['reason'], viewer = { name: 'Demo mode', detail: 'Fictional cohort' }): PilotView =>
  ({ mode: 'demo', reason, viewer, data: demoData as PilotData, teams: demoTeams, now: demoNow, costs: demoCosts, pilot: defaultPilot, baseline: null, holidays: [] });

/** Live pilot data for coordinators and admins; everyone else sees the fictional cohort, clearly labelled. */
export const loadPilot = cache(async (): Promise<PilotView> => {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return demo('not-configured');
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return demo('signed-out');
    const { data: operator, error } = await supabase.rpc('leake_is_operator');
    if (error) return demo('unavailable', { name: user.email ?? 'Signed in', detail: 'Pilot tables unavailable' });
    if (!operator) return demo('not-coordinator', { name: user.email ?? 'Signed in', detail: 'Not a coordinator' });
    const {data: settings,error: settingsError}=await supabase.from('leake_pilots').select('*').eq('active',true).single();
    if(settingsError || !settings) return demo('unavailable');
    const {error: expiryError}=await supabase.rpc('leake_expire_introductions');
    if(expiryError) return demo('unavailable');
    const {data: costRows,error: costError}=await supabase.from('leake_pilot_costs').select('minutes,hourly_rate_etb,expense_etb,staff_in_kind').eq('pilot_id',settings.id).limit(10000);
    if(costError) return demo('unavailable');
    const requests=await supabase.from('leake_requests').select('id,founder_id,category,need,needed_by,status,close_reason,owner_id,reviewed_at,created_at,updated_at').eq('pilot_id',settings.id).order('created_at',{ascending:false}).limit(500);
    if(requests.error) return demo('unavailable');
    const requestIds=(requests.data??[]).map(r=>r.id);
    const [bookings, slots, offers, introductions, profiles] = await Promise.all([
      requestIds.length ? supabase.from('leake_bookings').select('id,request_id,slot_id,status,confirmed_at,used_on,founder_confirmed').in('request_id',requestIds).limit(1000) : Promise.resolve({data:[],error:null}),
      supabase.from('leake_slots').select('id,offer_id,starts_at,ends_at,capacity,status').limit(1000),
      supabase.from('leake_offers').select('id,provider_id,category,title,description,eligibility,accessibility,cost_note,external_url,credit_expires_on,approved_uses,card_required,outside_funding_required,location,cancellation_terms,status,verified_at').limit(500),
      requestIds.length ? supabase.from('leake_introductions').select('id,request_id,slot_id,status,founder_consent,provider_consent,created_at').in('request_id',requestIds).limit(1000) : Promise.resolve({data:[],error:null}),
      supabase.from('leake_profiles').select('user_id,display_name,organisation').limit(1000),
    ]);
    const failed = [requests, bookings, slots, offers, introductions, profiles].find(r => r.error);
    if (failed) return demo('unavailable', { name: user.email ?? 'Signed in', detail: 'Pilot tables unavailable' });
    if((requests.data?.length??0)>=500 || (bookings.data?.length??0)>=1000 || (slots.data?.length??0)>=1000 || (offers.data?.length??0)>=500 || (introductions.data?.length??0)>=1000 || (profiles.data?.length??0)>=1000 || (costRows?.length??0)>=10000) return demo('too-large');
    const teams = Object.fromEntries((profiles.data ?? []).map(p => [p.user_id, p.organisation || p.display_name]));
    const owner = (id: string | null) => (id && teams[id]) || (id ? 'Coordinator' : 'Unassigned');
    return {
      mode: 'live',
      viewer: { name: teams[user.id] ?? user.email ?? 'Coordinator', detail: 'Coordinator' },
      data: {
        requests: (requests.data ?? []).map(r => ({ ...r, owner: owner(r.owner_id) })),
        bookings: (bookings.data ?? []).filter(b=>(requests.data??[]).some(r=>r.id===b.request_id)), slots: slots.data ?? [], introductions: (introductions.data ?? []).filter(i=>(requests.data??[]).some(r=>r.id===i.request_id)),
        offers: (offers.data ?? []).map(o => ({ ...o, provider: teams[o.provider_id] ?? 'Provider' })),
      },
      teams, now: new Date().toISOString(),
      pilotId: settings.id,
      pilot: {startsOn:settings.starts_on,days:settings.days,invitedTeams:settings.invited_teams,targetUses:settings.target_uses,targetTeams:settings.target_teams,targetMedianDays:settings.target_median_days,stalledAfterDays:settings.stalled_after_days,minimumSlots:settings.minimum_slots},
      baseline: settings.baseline_days == null ? null : Number(settings.baseline_days), holidays: settings.holidays ?? [],
      costs: pilotCosts(costRows??[]),
    };
  } catch {
    return demo('unavailable');
  }
});

export const demoReasonText: Record<NonNullable<PilotView['reason']>, string> = {
  'not-configured': 'Supabase isn’t configured for this deployment.',
  'signed-out': 'Sign in with a coordinator account to see live pilot data.',
  'not-coordinator': 'This account isn’t a pilot coordinator.',
  'too-large': 'This deployment’s pilot data limit was reached. Live metrics are hidden until the loader is paginated; these numbers are fictional.',
  unavailable: 'The pilot tables aren’t available yet. Apply the pilot migration first.',
};
