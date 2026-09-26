// Magic-link auth: no password, a single authorised email (settings.signInEmail), a link
// that works once and expires in an hour, and a session that lasts 30 days — matches the
// Sign-in wireframe's own copy exactly.
import 'server-only';
import { cookies } from 'next/headers';
import { createHash, randomBytes } from 'node:crypto';
import { eq, and, gt } from 'drizzle-orm';
import { getDb } from '@/db';
import { magicLinkTokens, sessions, settings } from '@/db/schema';
import { sendMagicLinkEmail } from './email';

const SESSION_COOKIE = 'woodinh_session';
const TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour, per wireframe copy
const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days, per wireframe copy

function hashToken(raw: string) {
  return createHash('sha256').update(raw).digest('hex');
}

export async function getSettings() {
  const db = getDb();
  const rows = await db.select().from(settings).where(eq(settings.id, 'main')).limit(1);
  return rows[0] ?? null;
}

// Always resolves the same way whether or not the email matches — the sign-in screen never
// reveals whether an address is the authorised one.
export async function requestMagicLink(email: string, appUrl: string) {
  const db = getDb();
  const s = await getSettings();
  const normalized = email.trim().toLowerCase();
  const allowed = [s?.signInEmail, s?.signInEmailAlt].filter(Boolean).map(a => a!.trim().toLowerCase());
  if (!s || !allowed.includes(normalized)) return;

  const raw = randomBytes(32).toString('base64url');
  await db.insert(magicLinkTokens).values({
    tokenHash: hashToken(raw),
    email: normalized,
    expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
  });

  const link = `${appUrl}/login/verify?token=${raw}`;
  await sendMagicLinkEmail(normalized, link);
}

export type VerifyResult = 'ok' | 'expired' | 'invalid';

export async function verifyMagicLink(rawToken: string): Promise<VerifyResult> {
  const db = getDb();
  const hash = hashToken(rawToken);
  const rows = await db.select().from(magicLinkTokens).where(eq(magicLinkTokens.tokenHash, hash)).limit(1);
  const row = rows[0];
  if (!row) return 'invalid';
  if (row.usedAt) return 'invalid';
  if (row.expiresAt.getTime() < Date.now()) return 'expired';

  await db.update(magicLinkTokens).set({ usedAt: new Date() }).where(eq(magicLinkTokens.id, row.id));

  const sessionRaw = randomBytes(32).toString('base64url');
  await db.insert(sessions).values({
    tokenHash: hashToken(sessionRaw),
    email: row.email,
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
  return 'ok';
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
