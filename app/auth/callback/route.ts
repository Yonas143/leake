import { NextResponse } from 'next/server';
import { createClient } from '../../../utils/supabase/server';
import { accountsConfigured } from '../../../utils/supabase/config';
import { callbackPath } from '../../../src/oauth.js';

export async function GET(request: Request) {
  const url = new URL(request.url);
  const target=await callbackPath(url.searchParams,accountsConfigured()?await createClient():null);
  const response=NextResponse.redirect(new URL(target,url.origin));
  response.headers.set('Cache-Control','private, no-store');
  return response;
}
