// Step 1 of Google sign-in: send the browser to Google's consent screen. The random `state`
// is kept in a short-lived cookie and checked in ./callback, so a callback we did not start
// is refused.
import { NextRequest, NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import { OAUTH_STATE_COOKIE as STATE_COOKIE } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId || !process.env.GOOGLE_CLIENT_SECRET) {
    console.warn('[auth] GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET not set — Google sign-in is unavailable.');
    return NextResponse.redirect(new URL('/login?error=config', origin));
  }

  const state = randomBytes(24).toString('base64url');
  const url = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  url.search = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${origin}/login/google/callback`,
    response_type: 'code',
    scope: 'openid email',
    state,
    prompt: 'select_account',
  }).toString();

  const response = NextResponse.redirect(url);
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/login/google',
    maxAge: 10 * 60,
  });
  return response;
}
