'use server';
import { randomUUID, createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { put } from '@vercel/blob';
import { registrationReport } from '../../../src/registration-report';

export async function submitReport(form: FormData) {
  const data = registrationReport(form);
  if (!data) redirect('/starter-kit/report?status=invalid');
  const ip = (await headers()).get('x-vercel-forwarded-for')?.split(',')[0] || 'local';
  const key = createHash('sha256')
    .update(ip + ':' + Math.floor(Date.now() / 60000) + ':' + data.step)
    .digest('hex');
  const id = randomUUID();
  try {
    await put('registration-limits/' + key, '1', {
      access: 'private',
      ttlDays: 1,
      allowOverwrite: false,
      addRandomSuffix: false,
    });
    await put('registration-reports/' + id + '.json', JSON.stringify(data), {
      access: 'private',
      contentType: 'application/json',
      allowOverwrite: false,
      addRandomSuffix: false,
    });
  } catch {
    redirect('/starter-kit/report?status=retry');
  }
  redirect('/starter-kit/report?receipt=' + id);
}
