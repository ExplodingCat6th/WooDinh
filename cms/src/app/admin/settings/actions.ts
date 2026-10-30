'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/db';
import { settings } from '@/db/schema';
import { signOutEverywhere as signOutEverywhereAuth, requireSession, getSettings } from '@/lib/auth';
import { sendSecurityNotice } from '@/lib/email';
import { noticeRecipients, noticeText, securityChanges, type SecuritySettings } from '@/lib/settings-change';
import { triggerPublish } from '@/lib/publish';
import { redirect } from 'next/navigation';

export async function updateSettings(formData: FormData) {
  const actor = await requireSession();
  // Becomes a link on the public site, so refuse anything but an https:// address (the form's
  // own check should already have stopped it; this is for a hand-made request).
  const instagram = String(formData.get('instagram') ?? '').trim();
  if (instagram && !/^https:\/\//i.test(instagram)) throw new Error('Instagram must be a full https:// link.');
  const before = await getSettings();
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

  // Warn the old sign-in / enquiry addresses if the settings that control access just changed.
  // The save already happened, so a mail failure is logged, never turned into an error.
  const after = await getSettings();
  if (before && after) {
    const pick = (s: SecuritySettings): SecuritySettings => ({ signInEmail: s.signInEmail, signInEmailAlt: s.signInEmailAlt, enquiriesEmailedTo: s.enquiriesEmailedTo });
    const changes = securityChanges(pick(before), pick(after));
    if (changes.length) {
      try {
        await sendSecurityNotice(
          noticeRecipients(pick(before), actor),
          'WooDinh Craftsmen CMS: sign-in or enquiry settings were changed',
          noticeText(changes, actor, new Date()),
        );
      } catch (err) {
        console.error('[email] settings saved but the change notice failed:', err);
      }
    }
  }

  await triggerPublish();
  revalidatePath('/admin/settings');
}

export async function signOutEverywhereAction() {
  await requireSession();
  await signOutEverywhereAuth();
  redirect('/login');
}
