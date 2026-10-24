'use server';

import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { eq, desc } from 'drizzle-orm';
import { del } from '@vercel/blob';
import { uploadPhoto } from '@/lib/upload-photo';
import { getDb } from '@/db';
import { posts } from '@/db/schema';
import { uniquePostSlug } from '@/lib/slug';
import { triggerPublish } from '@/lib/publish';
import { requireSession } from '@/lib/auth';

export async function createPost() {
  await requireSession();
  const db = getDb();
  const slug = await uniquePostSlug('untitled-post');
  const today = new Date().toISOString().slice(0, 10);
  const [row] = await db
    .insert(posts)
    .values({ slug, title: 'Untitled post', date: today })
    .returning({ id: posts.id });
  redirect(`/admin/journal/${row.id}`);
}

export async function updatePost(id: string, formData: FormData) {
  await requireSession();
  const db = getDb();
  const title = String(formData.get('title') ?? '').trim() || 'Untitled post';
  const slug = await uniquePostSlug(title, id);

  await db
    .update(posts)
    .set({
      title,
      slug,
      date: String(formData.get('date') ?? '').trim(),
      standfirst: String(formData.get('standfirst') ?? '').trim() || null,
      // Textarea paragraphs come through as blank-line-separated text already — matches how
      // build/fetch-content.mjs splits it back apart for the public site.
      body: String(formData.get('body') ?? '').trim(),
      published: formData.get('published') === 'on',
      updatedAt: new Date(),
    })
    .where(eq(posts.id, id));

  await triggerPublish();
  revalidatePath(`/admin/journal/${id}`);
  revalidatePath('/admin/journal');
}

export async function deletePost(id: string) {
  await requireSession();
  const db = getDb();
  const [post] = await db.select({ photoUrl: posts.photoUrl }).from(posts).where(eq(posts.id, id)).limit(1);
  await db.delete(posts).where(eq(posts.id, id));
  if (post?.photoUrl) await del(post.photoUrl).catch(() => {});

  await triggerPublish();
  revalidatePath('/admin/journal');
  redirect('/admin/journal');
}

export async function setPostPhoto(id: string, formData: FormData) {
  await requireSession();
  const file = formData.get('photo') as File | null;
  if (!file || file.size === 0) return;
  const db = getDb();
  const [post] = await db.select({ photoUrl: posts.photoUrl }).from(posts).where(eq(posts.id, id)).limit(1);

  const blob = await uploadPhoto(`posts/${id}/photo`, file);
  await db.update(posts).set({ photoUrl: blob.url, updatedAt: new Date() }).where(eq(posts.id, id));
  if (post?.photoUrl) await del(post.photoUrl).catch(() => {});

  revalidatePath(`/admin/journal/${id}`);
}

export async function setPostPhotoOrientation(id: string, portrait: boolean) {
  await requireSession();
  const db = getDb();
  await db.update(posts).set({ photoPortrait: portrait }).where(eq(posts.id, id));
  revalidatePath(`/admin/journal/${id}`);
}

export async function listPostsForAdmin() {
  await requireSession();
  const db = getDb();
  return db.select().from(posts).orderBy(desc(posts.date));
}
