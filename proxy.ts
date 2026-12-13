import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from './utils/supabase/middleware';
export async function proxy(request: NextRequest) {
  const kind = request.nextUrl.searchParams.get('kind');
  if (request.nextUrl.pathname === '/account' && kind && ['waitlist', 'team', 'partner'].includes(kind)) return NextResponse.redirect(new URL(`/join/${kind}`, request.url));
  return updateSession(request);
}
export const config = { matcher: ['/account/:path*', '/admin/:path*', '/auth/:path*', '/dashboard/:path*', '/members/:path*', '/onboarding/:path*', '/requests/:path*', '/provider/:path*', '/explore/:path*'] };
