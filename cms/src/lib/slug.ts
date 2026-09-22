import 'server-only';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { projects, posts } from '@/db/schema';

function slugify(input: string) {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'untitled'
  );
}

export async function uniqueProjectSlug(title: string, excludeId?: string) {
  const db = getDb();
  const base = slugify(title);
  let candidate = base;
  let n = 2;
  for (;;) {
    const hit = await db.select({ id: projects.id }).from(projects).where(eq(projects.slug, candidate)).limit(1);
    if (!hit.length || hit[0].id === excludeId) return candidate;
    candidate = `${base}-${n++}`;
  }
}

export async function uniquePostSlug(title: string, excludeId?: string) {
  const db = getDb();
  const base = slugify(title);
  let candidate = base;
  let n = 2;
  for (;;) {
    const hit = await db.select({ id: posts.id }).from(posts).where(eq(posts.slug, candidate)).limit(1);
    if (!hit.length || hit[0].id === excludeId) return candidate;
    candidate = `${base}-${n++}`;
  }
}
