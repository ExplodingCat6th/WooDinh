// Google sign-in: John signs in with his Google account, and only an authorised address
// (settings.signInEmail or its backup) gets a session, which lasts 30 days. No password is
// stored and no email is sent. The OAuth round trip itself lives in app/login/google.
import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createHash, randomBytes } from 'node:crypto';
import { eq, and, gt } from 'drizzle-orm';
import { getDb } from '@/db';
import { sessions, settings } from '@/db/schema';

const SESSION_COOKIE = 'woodinh_session';
export const OAUTH_STATE_COOKIE = 'woodinh_oauth_state'; // set in app/login/google, checked in its callback
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days, per wireframe copy

function hashToken(raw: string) {
  return createHash('sha256').update(raw).digest('hex');
}

export async function getSettings() {
  const db = getDb();
  const rows = await db.select().from(settings).where(eq(settings.id, 'main')).limit(1);
  return rows[0] ?? null;
}

// `email` must already be verified by Google (see app/login/google/callback). Returns false
// when it is not one of the authorised addresses.
export async function signInVerifiedEmail(email: string) {
  const s = await getSettings();
  const normalized = email.trim().toLowerCase();
  const allowed = [s?.signInEmail, s?.signInEmailAlt].filter(Boolean).map(a => a!.trim().toLowerCase());
  if (!allowed.includes(normalized)) return false;
  await createSession(normalized);
  return true;
}

async function createSession(email: string) {
  const db = getDb();
  const sessionRaw = randomBytes(32).toString('base64url');
  await db.insert(sessions).values({
    tokenHash: hashToken(sessionRaw),
    email,
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
  });

  const store = await cookies();
  store.set(SESSION_COOKIE, sessionRaw, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export async function getSessionEmail(): Promise<string | null> {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  if (!raw) return null;
  const db = getDb();
  const hash = hashToken(raw);
  const rows = await db
    .select()
    .from(sessions)
    .where(and(eq(sessions.tokenHash, hash), gt(sessions.expiresAt, new Date())))
    .limit(1);
  return rows[0]?.email ?? null;
}

// The admin layout redirects signed-out visitors, but that only covers rendering a page: every
// server action is its own POST endpoint the layout never runs for. So each action calls this
// first, and a request without a valid session is sent to the login page instead of acting.
export async function requireSession() {
  const email = await getSessionEmail();
  if (!email) redirect('/login');
  return email;
}

// "Sign out everywhere" from the Settings wireframe — every session for this email, not just
// the one making the request.
export async function signOutEverywhere() {
  const email = await getSessionEmail();
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  if (!email) return;
  const db = getDb();
  await db.delete(sessions).where(eq(sessions.email, email));
}

export async function signOutHere() {
  const store = await cookies();
  const raw = store.get(SESSION_COOKIE)?.value;
  store.delete(SESSION_COOKIE);
  if (!raw) return;
  const db = getDb();
  await db.delete(sessions).where(eq(sessions.tokenHash, hashToken(raw)));
}
