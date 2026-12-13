import { drainMail } from '../../../utils/mailer';
import { timingSafeEqual } from 'node:crypto';

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const supplied = Buffer.from(request.headers.get('authorization') ?? '');
  const expected = Buffer.from('Bearer ' + secret);
  if (!secret || supplied.length !== expected.length || !timingSafeEqual(supplied, expected))
    return new Response(null, { status: 401 });
  const result = await drainMail().catch(() => null);
  return Response.json(result ?? { available: false }, {
    status: result ? 200 : 503,
    headers: { 'Cache-Control': 'private, no-store' },
  });
}
