import { get } from '@vercel/blob';
import { workPath } from '../../../../src/portfolio.js';
import { requireUser } from '../../../../utils/session';

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireUser('/members');
  const { id } = await params;
  const { data } = await supabase.from('leake_portfolio').select('id,owner_id').eq('id', id).single();
  const headers = { 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
  if (!data) return new Response(null, { status: 404, headers });
  const blob = await get(workPath(data.owner_id, data.id), { access: 'private', useCache: false }).catch(
    () => null,
  );
  if (blob?.statusCode !== 200) return new Response(null, { status: 404, headers });
  return new Response(blob.stream, { headers: { ...headers, 'Content-Type': 'image/webp' } });
}
