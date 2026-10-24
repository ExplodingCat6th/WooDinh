'use server';

import { sql } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/db';
import { siteCopy } from '@/db/schema';
import { triggerPublish } from '@/lib/publish';
import { ALL_COPY_FIELDS } from '@/lib/site-copy';

export async function saveWording(formData: FormData) {
  // The form marks every field required and caps its length, so a bad value only gets here
  // from a hand-made request: refuse the whole save rather than store a half-empty page.
  const rows = ALL_COPY_FIELDS.map(({ key, label, max }) => {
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
  revalidatePath('/admin/wording');
}
