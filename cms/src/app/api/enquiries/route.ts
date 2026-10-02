// Public, unauthenticated endpoint — this is what `site.enquiryEndpoint` in
// build/content.mjs points the contact form at. Cross-origin from the static
// woodinh-website domain, so it needs its own CORS headers (the rest of this app doesn't).
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/db';
import { enquiries } from '@/db/schema';
import { getSettings } from '@/lib/auth';
import { sendEnquiryEmail } from '@/lib/email';

const ALLOWED_ORIGIN = process.env.PUBLIC_SITE_URL || 'https://woodinh-website.vercel.app';

const Body = z.object({
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  message: z.string().trim().min(1).max(5000),
});

function withCors(response: NextResponse) {
  response.headers.set('Access-Control-Allow-Origin', ALLOWED_ORIGIN);
  response.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type');
  return response;
}

export async function OPTIONS() {
  return withCors(new NextResponse(null, { status: 204 }));
}

export async function POST(request: NextRequest) {
  const json = await request.json().catch(() => null);
  const parsed = Body.safeParse(json);
  if (!parsed.success) {
    return withCors(NextResponse.json({ error: 'Invalid enquiry.' }, { status: 400 }));
  }

  const db = getDb();
  await db.insert(enquiries).values(parsed.data);

  // The saved row is the record; the email is only a notification, so a mail failure must
  // not turn a stored enquiry into an error for the person who sent it.
  try {
    const settings = await getSettings();
    if (settings?.enquiriesEmailedTo) await sendEnquiryEmail(settings.enquiriesEmailedTo, parsed.data);
  } catch (err) {
    console.error('[email] enquiry saved but the notification email failed:', err);
  }

  return withCors(NextResponse.json({ ok: true }));
}
