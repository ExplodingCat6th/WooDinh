// Cloudflare Turnstile check for the public contact form: the page's widget produces a
// one-time token, and this asks Cloudflare whether it is genuine. Fails closed — a token that
// is missing, rejected, or unverifiable (Cloudflare unreachable) all count as "not verified".
const SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export async function verifyTurnstile(secret: string, token: string | undefined, ip?: string) {
  if (!token) return false;
  try {
    const res = await fetch(SITEVERIFY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token, ...(ip && { remoteip: ip }) }),
      signal: AbortSignal.timeout(5000),
    });
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch (err) {
    console.error('[turnstile] could not verify a token:', err);
    return false;
  }
}
