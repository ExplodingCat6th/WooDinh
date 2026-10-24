'use server';

import { eq, sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { del } from '@vercel/blob';
import { getDb } from '@/db';
import { siteCopy, sitePhotos } from '@/db/schema';
import { triggerPublish } from '@/lib/publish';
import { uploadPhoto } from '@/lib/upload-photo';
import { fieldsOf, PAGES, type PageId } from '@/lib/site-copy';
import { isSitePhotoSlot } from '@/lib/site-photos';
import { requireSession } from '@/lib/auth';

// Photos belong to the page that shows them, so uploads revalidate both editors.
const revalidateEditors = () => { for (const page of Object.keys(PAGES)) revalidatePath(`/admin/${page}`); };

export async function saveWording(page: PageId, formData: FormData) {
  await requireSession();
  // The form marks every field required and caps its length, so a bad value only gets here
  // from a hand-made request: refuse the whole save rather than store a half-empty page.
  const rows = fieldsOf(page).map(({ key, label, max }) => {
    const value = String(formData.get(key) ?? '').replace(/\r\n/g, '\n').trim();
    if (!value) throw new Error(`${label} can't be empty.`);
    if (value.length > max) throw new Error(`${label} is too long (${value.length} of ${max} characters).`);
    return { key, value };
  });

  const db = getDb();
  await db
    .insert(siteCopy)
    .values(rows)
    .onConflictDoUpdate({ target: siteCopy.key, set: { value: sql`excluded.value`, updatedAt: new Date() } });

  await triggerPublish();
  revalidatePath(`/admin/${page}`);
}

export async function setSitePhoto(slot: string, formData: FormData) {
  await requireSession();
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
  revalidateEditors();
}

export async function removeSitePhoto(slot: string) {
  await requireSession();
  if (!isSitePhotoSlot(slot)) return;
  const db = getDb();
  const [existing] = await db.select().from(sitePhotos).where(eq(sitePhotos.slot, slot)).limit(1);
  if (!existing) return;
  await db.delete(sitePhotos).where(eq(sitePhotos.slot, slot));
  await del(existing.url).catch(() => {});

  await triggerPublish();
  revalidateEditors();
}
