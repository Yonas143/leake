import 'server-only';
import { createHash, randomUUID } from 'node:crypto';
import { get, put, list } from '@vercel/blob';
import type { JoinData, IntakeRecord, JoinKind } from '../src/public-intake';

export class IntakeRateLimitError extends Error {}
export async function reserveIntakeSlot(kind: JoinKind, identity: string) {
  const digest = createHash('sha256').update(identity).digest('hex');
  const bucket = Math.floor(Date.now() / 60000);
  const pathname = `intake-limits/${kind}/${digest}-${bucket}.json`;
  const existing = await get(pathname, { access: 'private', useCache: false });
  if (existing) { if (existing.statusCode === 200) await existing.stream.cancel(); throw new IntakeRateLimitError(); }
  try { await put(pathname, '{}', { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false, ttlDays: 1 }); }
  catch (error) {
    const retry = await get(pathname, { access: 'private', useCache: false });
    if (retry) { if (retry.statusCode === 200) await retry.stream.cancel(); throw new IntakeRateLimitError(); }
    throw error;
  }
}
export async function saveIntake(data: JoinData) {
  const record: IntakeRecord = { ...data, id: randomUUID(), status: 'new', created_at: new Date().toISOString(), version: 1 };
  await put(`intake/${data.kind}/${record.id}.json`, JSON.stringify(record), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: false });
  return record.id;
}
export async function listIntake(cursor?: string) {
  const result = await list({ prefix: 'intake/', limit: 25, ...(cursor ? { cursor } : {}) });
  const records = await Promise.all(result.blobs.map(async blob => {
    const response = await get(blob.pathname, { access: 'private', useCache: false });
    if (!response || response.statusCode !== 200) return null;
    return await new Response(response.stream).json() as IntakeRecord;
  }));
  return { records: records.filter((record): record is IntakeRecord => record !== null).sort((a, b) => b.created_at.localeCompare(a.created_at)), cursor: result.cursor, hasMore: result.hasMore };
}
export async function hasIntakeReceipt(kind: JoinKind, id: string) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return false;
  const response = await get(`intake/${kind}/${id}.json`, { access: 'private', useCache: false });
  if (!response || response.statusCode !== 200) return false;
  await response.stream.cancel();
  return true;
}
export async function updateIntakeStatus(kind: JoinKind, id: string, status: IntakeRecord['status']) {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) throw new Error('Invalid reference');
  const pathname = `intake/${kind}/${id}.json`;
  const response = await get(pathname, { access: 'private', useCache: false });
  if (!response || response.statusCode !== 200) throw new Error('Submission not found');
  const record = await new Response(response.stream).json() as IntakeRecord;
  if (record.id !== id || record.kind !== kind) throw new Error('Invalid record');
  await put(pathname, JSON.stringify({ ...record, status }), { access: 'private', contentType: 'application/json', addRandomSuffix: false, allowOverwrite: true, ifMatch: response.blob.etag });
}
