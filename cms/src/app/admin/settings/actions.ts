'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/db';
import { settings, sitePhotos } from '@/db/schema';
import { del } from '@vercel/blob';
import { uploadPhoto } from '@/lib/upload-photo';
import { isSitePhotoSlot } from '@/lib/site-photos';
import { signOutEverywhere as signOutEverywhereAuth } from '@/lib/auth';
import { triggerPublish } from '@/lib/publish';
import { redirect } from 'next/navigation';

export async function updateSettings(formData: FormData) {
  const db = getDb();
  await db
    .update(settings)
    .set({
      location: String(formData.get('location') ?? '').trim(),
      timelineNote: String(formData.get('timelineNote') ?? '').trim(),
      timelineNoteShort: String(formData.get('timelineNoteShort') ?? '').trim(),
      acceptingCommissions: formData.get('acceptingCommissions') === 'on',
      instagram: String(formData.get('instagram') ?? '').trim(),
      signInEmail: String(formData.get('signInEmail') ?? '').trim().toLowerCase(),
      enquiriesEmailedTo: String(formData.get('enquiriesEmailedTo') ?? '').trim().toLowerCase(),
      signInEmailAlt: String(formData.get('signInEmailAlt') ?? '').trim().toLowerCase() || null,
    })
    .where(eq(settings.id, 'main'));

  await triggerPublish();
  revalidatePath('/admin/settings');
}

export async function signOutEverywhereAction() {
  await signOutEverywhereAuth();
  redirect('/login');
}

export async function setSitePhoto(slot: string, formData: FormData) {
  const file = formData.get('photo') as File | null;
  if (!isSitePhotoSlot(slot) || !file || file.size === 0) return;
  const db = getDb();
  const [existing] = await db.select().from(sitePhotos).where(eq(sitePhotos.slot, slot)).limit(1);

  const blob = await uploadPhoto(`site/${slot}`, file);
  await db
    .insert(sitePhotos)
    .values({ slot, url: blob.url })
    .onConflictDoUpdate({ target: sitePhotos.slot, set: { url: blob.url, updatedAt: new Date() } });
  if (existing) await del(existing.url).catch(() => {});

  await triggerPublish();
  revalidatePath('/admin/settings');
}

export async function removeSitePhoto(slot: string) {
  if (!isSitePhotoSlot(slot)) return;
  const db = getDb();
  const [existing] = await db.select().from(sitePhotos).where(eq(sitePhotos.slot, slot)).limit(1);
  if (!existing) return;
  await db.delete(sitePhotos).where(eq(sitePhotos.slot, slot));
  await del(existing.url).catch(() => {});

  await triggerPublish();
  revalidatePath('/admin/settings');
}
