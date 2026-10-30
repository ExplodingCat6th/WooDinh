'use server';

import { eq, max, asc } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { getDb } from '@/db';
import { eras, projects } from '@/db/schema';
import { triggerPublish } from '@/lib/publish';
import { requireSession } from '@/lib/auth';

function refresh() {
  revalidatePath('/admin/past-works', 'layout');
}

export async function addEra(formData: FormData) {
  await requireSession();
  const heading = String(formData.get('heading') ?? '').trim();
  if (!heading) return;
  const db = getDb();
  const existing = await db.select({ id: eras.id }).from(eras);
  const base = heading.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'era';
  const taken = new Set(existing.map(e => e.id));
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  const [{ next }] = await db.select({ next: max(eras.position) }).from(eras);
  await db.insert(eras).values({ id, heading, position: (next ?? -1) + 1 });
  await triggerPublish();
  refresh();
}

export async function renameEra(id: string, formData: FormData) {
  await requireSession();
  const heading = String(formData.get('heading') ?? '').trim();
  if (!heading) return;
  await getDb().update(eras).set({ heading }).where(eq(eras.id, id));
  await triggerPublish();
  refresh();
}

export async function moveEra(id: string, direction: 'up' | 'down') {
  await requireSession();
  const db = getDb();
  const all = await db.select().from(eras).orderBy(asc(eras.position));
  const i = all.findIndex(e => e.id === id);
  const j = direction === 'up' ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= all.length) return;
  // Re-number the whole list so equal or gappy positions can't make a swap a no-op.
  const order = all.map(e => e.id);
  [order[i], order[j]] = [order[j], order[i]];
  await Promise.all(order.map((eraId, position) => db.update(eras).set({ position }).where(eq(eras.id, eraId))));
  await triggerPublish();
  refresh();
}

// An era that still has projects can't go: they'd have no heading to appear under on the site.
export async function deleteEra(id: string) {
  await requireSession();
  const db = getDb();
  const inUse = await db.select({ id: projects.id }).from(projects).where(eq(projects.era, id)).limit(1);
  if (inUse.length) return;
  await db.delete(eras).where(eq(eras.id, id));
  await triggerPublish();
  refresh();
}
