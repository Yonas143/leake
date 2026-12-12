import { NextResponse } from 'next/server';
import { createClient } from '../../../utils/supabase/server';
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL('/account', url.origin));
  }
  return NextResponse.redirect(new URL('/account?notice=Confirmation%20could%20not%20be%20completed.%20Try%20signing%20in%20or%20request%20a%20new%20confirmation.', url.origin));
}
