// Step 2 of Google sign-in: Google sends the browser back here with a one-time code, which
// is swapped (server to server) for an ID token naming the account's email.
import { NextRequest, NextResponse } from 'next/server';
import { signInVerifiedEmail, OAUTH_STATE_COOKIE as STATE_COOKIE } from '@/lib/auth';

export async function GET(request: NextRequest) {
  const origin = request.nextUrl.origin;
  const fail = (error: string) => {
    const response = NextResponse.redirect(new URL(`/login?error=${error}`, origin));
    response.cookies.delete({ name: STATE_COOKIE, path: '/login/google' });
    return response;
  };

  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');
  const expected = request.cookies.get(STATE_COOKIE)?.value;
  if (!code || !state || !expected || state !== expected) return fail('google');

  const tokenResponse = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID ?? '',
      client_secret: process.env.GOOGLE_CLIENT_SECRET ?? '',
      redirect_uri: `${origin}/login/google/callback`,
      grant_type: 'authorization_code',
    }),
  });
  if (!tokenResponse.ok) return fail('google');

  // The ID token comes straight from Google over TLS in exchange for our client secret, so
  // its payload can be trusted without checking the signature; the audience is still checked.
  const { id_token: idToken } = (await tokenResponse.json()) as { id_token?: string };
  const payload = idToken?.split('.')[1];
  if (!payload) return fail('google');
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
    aud?: string;
    email?: string;
    email_verified?: boolean;
  };
  if (claims.aud !== process.env.GOOGLE_CLIENT_ID || !claims.email || !claims.email_verified) return fail('google');

  if (!(await signInVerifiedEmail(claims.email))) return fail('notallowed');

  const response = NextResponse.redirect(new URL('/admin/enquiries', origin));
  response.cookies.delete({ name: STATE_COOKIE, path: '/login/google' });
  return response;
}
