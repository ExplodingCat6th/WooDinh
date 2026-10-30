'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { eq, max, sql as rawSql, asc, desc } from 'drizzle-orm';
import { del } from '@vercel/blob';
import { uploadPhoto } from '@/lib/upload-photo';
import { getDb } from '@/db';
import { projects, projectPhotos, eras } from '@/db/schema';
import { uniqueProjectSlug } from '@/lib/slug';
import { triggerPublish } from '@/lib/publish';
import { requireSession } from '@/lib/auth';

export async function createProject() {
  await requireSession();
  const db = getDb();
  const slug = await uniqueProjectSlug('untitled-project');
  const [{ next }] = await db.select({ next: max(projects.position) }).from(projects);
  const [firstEra] = await db.select({ id: eras.id }).from(eras).orderBy(asc(eras.position)).limit(1);
  const [row] = await db
    .insert(projects)
    .values({ slug, title: 'Untitled project', position: (next ?? 0) + 1, ...(firstEra && { era: firstEra.id }) })
    .returning({ id: projects.id });
  redirect(`/admin/past-works/${row.id}`);
}

export async function updateProject(id: string, formData: FormData) {
  await requireSession();
  const db = getDb();
  const title = String(formData.get('title') ?? '').trim() || 'Untitled project';
  const slug = await uniqueProjectSlug(title, id);
  const year = formData.get('year') ? Number(formData.get('year')) : null;
  const era = String(formData.get('era') ?? '');
  const [validEra] = await db.select({ id: eras.id }).from(eras).where(eq(eras.id, era)).limit(1);
  if (!validEra) throw new Error('Pick one of the listed eras.');

  await db
    .update(projects)
    .set({
      title,
      slug,
      era,
      year,
      timber: String(formData.get('timber') ?? '').trim() || null,
      dimensions: String(formData.get('dimensions') ?? '').trim() || null,
      joinery: String(formData.get('joinery') ?? '').trim() || null,
      description: String(formData.get('description') ?? '').trim() || null,
      featured: formData.get('featured') === 'on',
      status: String(formData.get('status') ?? 'draft'),
      updatedAt: new Date(),
    })
    .where(eq(projects.id, id));

  await triggerPublish();
  revalidatePath(`/admin/past-works/${id}`);
  revalidatePath('/admin/past-works');
}

export async function deleteProject(id: string) {
  await requireSession();
  const db = getDb();
  const photos = await db.select().from(projectPhotos).where(eq(projectPhotos.projectId, id));
  const [proj] = await db.select({ leadPhotoUrl: projects.leadPhotoUrl }).from(projects).where(eq(projects.id, id)).limit(1);
  await db.delete(projects).where(eq(projects.id, id)); // cascades to projectPhotos

  await Promise.allSettled([
    ...(proj?.leadPhotoUrl ? [del(proj.leadPhotoUrl)] : []),
    ...photos.map(p => del(p.url)),
  ]);

  await triggerPublish();
  revalidatePath('/admin/past-works');
  redirect('/admin/past-works');
}

// Reorder within an era by swapping with the neighbour above/below (in that era's own
// position order) — simpler than full drag-and-drop and gives the same end result: the order
// here is what the public Past Works grid shows.
export async function moveProject(id: string, direction: 'up' | 'down') {
  await requireSession();
  const db = getDb();
  const [row] = await db.select().from(projects).where(eq(projects.id, id)).limit(1);
  if (!row) return;
  const neighbours = await db
    .select()
    .from(projects)
    .where(eq(projects.era, row.era))
    .orderBy(direction === 'up' ? desc(projects.position) : asc(projects.position));
  const ordered = neighbours.filter(p => (direction === 'up' ? p.position < row.position : p.position > row.position));
  const neighbour = ordered[0];
  if (!neighbour) return;

  await db.update(projects).set({ position: neighbour.position }).where(eq(projects.id, row.id));
  await db.update(projects).set({ position: row.position }).where(eq(projects.id, neighbour.id));
  await triggerPublish();
  revalidatePath('/admin/past-works');
}

export async function setLeadPhoto(id: string, formData: FormData) {
  await requireSession();
  const file = formData.get('photo') as File | null;
  if (!file || file.size === 0) return;
  const db = getDb();
  const [proj] = await db.select({ leadPhotoUrl: projects.leadPhotoUrl }).from(projects).where(eq(projects.id, id)).limit(1);

  const blob = await uploadPhoto(`projects/${id}/lead`, file);
  await db.update(projects).set({ leadPhotoUrl: blob.url, updatedAt: new Date() }).where(eq(projects.id, id));
  if (proj?.leadPhotoUrl) await del(proj.leadPhotoUrl).catch(() => {});

  revalidatePath(`/admin/past-works/${id}`);
}

export async function setLeadPhotoOrientation(id: string, portrait: boolean) {
  await requireSession();
  const db = getDb();
  await db.update(projects).set({ leadPhotoPortrait: portrait }).where(eq(projects.id, id));
  revalidatePath(`/admin/past-works/${id}`);
}

export async function addDetailPhoto(id: string, formData: FormData) {
  await requireSession();
  const file = formData.get('photo') as File | null;
  if (!file || file.size === 0) return;
  const db = getDb();
  const [{ next }] = await db
    .select({ next: max(projectPhotos.position) })
    .from(projectPhotos)
    .where(eq(projectPhotos.projectId, id));

  const blob = await uploadPhoto(`projects/${id}/detail`, file);
  await db.insert(projectPhotos).values({ projectId: id, url: blob.url, position: (next ?? -1) + 1 });
  revalidatePath(`/admin/past-works/${id}`);
}

export async function removeDetailPhoto(photoId: string, projectId: string) {
  await requireSession();
  const db = getDb();
  const [photo] = await db.select().from(projectPhotos).where(eq(projectPhotos.id, photoId)).limit(1);
  await db.delete(projectPhotos).where(eq(projectPhotos.id, photoId));
  if (photo) await del(photo.url).catch(() => {});
  revalidatePath(`/admin/past-works/${projectId}`);
}

export async function listProjectsForAdmin() {
  await requireSession();
  const db = getDb();
  const rows = await db.select().from(projects).orderBy(asc(projects.position));
  const counts = await db
    .select({ projectId: projectPhotos.projectId, count: rawSql<number>`count(*)::int` })
    .from(projectPhotos)
    .groupBy(projectPhotos.projectId);
  const countByProject = new Map(counts.map(c => [c.projectId, c.count]));
  return rows.map(r => ({ ...r, photoCount: (r.leadPhotoUrl ? 1 : 0) + (countByProject.get(r.id) ?? 0) }));
}

export async function listErasForAdmin() {
  await requireSession();
  return getDb().select().from(eras).orderBy(asc(eras.position));
}
