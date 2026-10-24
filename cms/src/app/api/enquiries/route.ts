// Public, unauthenticated endpoint — this is what `site.enquiryEndpoint` in
// build/content.mjs points the contact form at. Cross-origin from the static
// woodinh-website domain, so it needs its own CORS headers (the rest of this app doesn't).
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { and, count, eq, gt } from 'drizzle-orm';
import { getDb } from '@/db';
import { enquiries } from '@/db/schema';
import { getSettings } from '@/lib/auth';
import { sendEnquiryEmail } from '@/lib/email';
import { verifyTurnstile } from '@/lib/turnstile';

// Origins the contact form may post from: the live domain (apex redirects to www, but both
// are listed in case that changes), the Vercel address, and PUBLIC_SITE_URL if it is set.
const ALLOWED_ORIGINS = new Set(
  [
    'https://www.woodinh-craftsmen.com.au',
    'https://woodinh-craftsmen.com.au',
    'https://woodinh-website.vercel.app',
    process.env.PUBLIC_SITE_URL,
  ]
    .filter((o): o is string => Boolean(o))
    .map(o => o.replace(/\/+$/, '')),
);

const Body = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  message: z.string().trim().min(1).max(5000),
  hp_field: z.string().optional(), // honeypot: real visitors never see it, so never fill it
  turnstileToken: z.string().max(4096).optional(), // Cloudflare Turnstile token from the form's widget
});

// The endpoint is public and every accepted enquiry writes a row and sends an email, so cap
// the damage a script can do. Counted from the table itself — no extra infrastructure.
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_EMAIL = 3;
const MAX_TOTAL = 30;

// The browser only accepts a single allowed origin per response, so echo back the caller's
// when it is on the list (and say the answer varies by it, for caches).
function withCors(request: NextRequest, response: NextResponse) {
  const origin = request.headers.get('origin');
  if (origin && ALLOWED_ORIGINS.has(origin)) response.headers.set('Access-Control-Allow-Origin', origin);
  response.headers.append('Vary', 'Origin');
  response.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type');
  return response;
}

export async function OPTIONS(request: NextRequest) {
  return withCors(request, new NextResponse(null, { status: 204 }));
}

export async function POST(request: NextRequest) {
  // Browsers always send Origin on a cross-origin POST; reject ones from any other site.
  // (Non-browser clients can omit it, which is what the rate limit below is for.)
  const origin = request.headers.get('origin');
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    return withCors(request, NextResponse.json({ error: 'Forbidden.' }, { status: 403 }));
  }

  const json = await request.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return withCors(request, NextResponse.json({ error: 'Invalid enquiry.' }, { status: 400 }));
  }

  const { hp_field, turnstileToken, ...enquiry } = parsed.data;
  // Bots get the same fake success as the client-side honeypot gives them.
  if (hp_field) return withCors(request, NextResponse.json({ ok: true }));

  // With a Turnstile secret configured, only a submission carrying a genuine token gets any
  // further — this is what stops a script posting fake enquiries to use up the hourly cap.
  // Without one the check is off, so the site and CMS can be switched over in either order.
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (turnstileSecret) {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim();
    if (!(await verifyTurnstile(turnstileSecret, turnstileToken, ip))) {
      return withCors(request, NextResponse.json({ error: 'Verification failed. Please try again.' }, { status: 400 }));
    }
  }

  const db = getDb();
  const since = new Date(Date.now() - WINDOW_MS);
  const [[{ total }], [{ fromEmail }]] = await Promise.all([
    db.select({ total: count() }).from(enquiries).where(gt(enquiries.receivedAt, since)),
    db.select({ fromEmail: count() }).from(enquiries)
      .where(and(gt(enquiries.receivedAt, since), eq(enquiries.email, enquiry.email.toLowerCase()))),
  ]);
  if (total >= MAX_TOTAL || fromEmail >= MAX_PER_EMAIL) {
    return withCors(request, NextResponse.json({ error: 'Too many enquiries. Please try again later.' }, { status: 429 }));
  }

  await db.insert(enquiries).values({ ...enquiry, email: enquiry.email.toLowerCase() });

  // The saved row is the record; the email is only a notification, so a mail failure must
  // not turn a stored enquiry into an error for the person who sent it.
  try {
    const settings = await getSettings();
    if (settings?.enquiriesEmailedTo) await sendEnquiryEmail(settings.enquiriesEmailedTo, enquiry);
  } catch (err) {
    console.error('[email] enquiry saved but the notification email failed:', err);
  }

  return withCors(request, NextResponse.json({ ok: true }));
}
