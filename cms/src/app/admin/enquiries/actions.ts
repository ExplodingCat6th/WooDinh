'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/db';
import { enquiries } from '@/db/schema';
import { requireSession } from '@/lib/auth';

export async function setEnquiryState(id: string, state: 'new' | 'replied' | 'archived') {
  await requireSession();
  const db = getDb();
  await db.update(enquiries).set({ state }).where(eq(enquiries.id, id));
  revalidatePath('/admin/enquiries');
}
