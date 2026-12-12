import { NextResponse } from 'next/server';
import { validateIntake } from '../../../src/public-intake';
import { saveIntake, reserveIntakeSlot, IntakeRateLimitError } from '../../../utils/public-intake-storage';
export const runtime = 'nodejs';
const maxBytes = 16384;
async function readLimited(request: Request) {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('empty');
  const chunks: Uint8Array[] = []; let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) { await reader.cancel(); throw new Error('too_large'); }
    chunks.push(value);
  }
  return new TextDecoder().decode(Buffer.concat(chunks));
}
export async function POST(request: Request) {
  const type = request.headers.get('content-type') ?? '';
  const isJson = type.startsWith('application/json');
  const origin = request.headers.get('origin');
  const url = new URL(request.url);
  if (origin && origin !== url.origin) return NextResponse.json({ error: 'Please submit from the Leake website.' }, { status: 403 });
  if (!isJson && !type.startsWith('application/x-www-form-urlencoded')) return NextResponse.json({ error: 'Unsupported form format.' }, { status: 415 });
  let raw: unknown;
  try { const body = await readLimited(request); raw = isJson ? JSON.parse(body) : Object.fromEntries(new URLSearchParams(body)); }
  catch (error) { return NextResponse.json({ error: error instanceof Error && error.message === 'too_large' ? 'The form is too large.' : 'The form could not be read.' }, { status: error instanceof Error && error.message === 'too_large' ? 413 : 400 }); }
  const parsed = validateIntake(raw);
  if (!parsed.ok) return isJson ? NextResponse.json({ error: parsed.error, fields: parsed.fields }, { status: 400 }) : NextResponse.redirect(new URL(`/join/${['waitlist', 'team', 'partner'].includes(String((raw as Record<string, unknown>)?.kind)) ? (raw as Record<string, unknown>).kind : 'waitlist'}?error=validation`, url.origin), 303);
  try {
    const identity = process.env.VERCEL ? (request.headers.get('x-vercel-forwarded-for')?.split(',')[0].trim() || parsed.data.email) : parsed.data.email;
    await reserveIntakeSlot(parsed.data.kind, identity);
    const id = await saveIntake(parsed.data);
    return isJson ? NextResponse.json({ ok: true, id }, { status: 201, headers: { 'Cache-Control': 'no-store' } }) : NextResponse.redirect(new URL(`/join/${parsed.data.kind}?submitted=${id}`, url.origin), 303);
  } catch (error) {
    const limited = error instanceof IntakeRateLimitError;
    if (!limited) console.error('[intake] storage unavailable', error instanceof Error ? error.name : 'UnknownError');
    const message = limited ? 'Please wait a minute before submitting this form again.' : 'We couldn’t confirm your submission. Please try again shortly.';
    return isJson ? NextResponse.json({ error: message }, { status: limited ? 429 : 503, headers: { 'Cache-Control': 'no-store', ...(limited ? { 'Retry-After': '60' } : {}) } }) : NextResponse.redirect(new URL(`/join/${parsed.data.kind}?error=${limited ? 'rate' : 'storage'}`, url.origin), 303);
  }
}
