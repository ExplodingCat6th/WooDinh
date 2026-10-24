'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/db';
import { settings } from '@/db/schema';
import { signOutEverywhere as signOutEverywhereAuth, requireSession } from '@/lib/auth';
import { triggerPublish } from '@/lib/publish';
import { redirect } from 'next/navigation';

export async function updateSettings(formData: FormData) {
  await requireSession();
  // Becomes a link on the public site, so refuse anything but an https:// address (the form's
  // own check should already have stopped it; this is for a hand-made request).
  const instagram = String(formData.get('instagram') ?? '').trim();
  if (instagram && !/^https:\/\//i.test(instagram)) throw new Error('Instagram must be a full https:// link.');
  const db = getDb();
  await db
    .update(settings)
    .set({
      location: String(formData.get('location') ?? '').trim(),
      timelineNote: String(formData.get('timelineNote') ?? '').trim(),
      timelineNoteShort: String(formData.get('timelineNoteShort') ?? '').trim(),
      acceptingCommissions: formData.get('acceptingCommissions') === 'on',
      instagram: instagram,
      signInEmail: String(formData.get('signInEmail') ?? '').trim().toLowerCase(),
      enquiriesEmailedTo: String(formData.get('enquiriesEmailedTo') ?? '').trim().toLowerCase(),
      signInEmailAlt: String(formData.get('signInEmailAlt') ?? '').trim().toLowerCase() || null,
    })
    .where(eq(settings.id, 'main'));

  await triggerPublish();
  revalidatePath('/admin/settings');
}

export async function signOutEverywhereAction() {
  await requireSession();
  await signOutEverywhereAuth();
  redirect('/login');
}
