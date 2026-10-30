// Pulls CMS-owned content (projects, journal posts, settings) from the database at build
// time. Requires DATABASE_URL in the environment — set this in the woodinh-website Vercel
// project's env vars (same value as the woodinh-cms project's), or export it locally before
// running `npm run build:local`. (The live site is built by Vercel on every push to main
// and on every CMS save, so there is no manual publish step.)
//
// A photo URL from the CMS is an absolute Vercel Blob URL (https://…) and is used as-is; the
// two original hand-authored projects still point at relative site/assets/img/*.jpg paths,
// which build.mjs's own `prefix` logic resolves the normal way. Either shape works.
import { neon } from '@neondatabase/serverless';

export async function fetchCmsContent() {
  if (!process.env.DATABASE_URL) {
    throw new Error(
      'DATABASE_URL is not set. The site now reads projects/journal/settings from the CMS database — ' +
      'export it (see cms/.env.local) before running the build.'
    );
  }
  const sql = neon(process.env.DATABASE_URL);

  const [projectRows, photoRows, postRows, settingsRows, sitePhotoRows, copyRows, eraRows] = await Promise.all([
    sql`SELECT * FROM projects WHERE status = 'published' ORDER BY position`,
    sql`SELECT * FROM project_photos ORDER BY position`,
    sql`SELECT * FROM posts WHERE published = true ORDER BY date DESC`,
    sql`SELECT * FROM settings WHERE id = 'main' LIMIT 1`,
    sql`SELECT slot, url FROM site_photos`,
    sql`SELECT key, value FROM site_copy`,
    // Eras are new: a database without the table yet just keeps content.mjs's two.
    sql`SELECT id, heading FROM eras ORDER BY position`.catch(() => []),
  ]);

  const photosByProject = new Map();
  for (const row of photoRows) {
    const list = photosByProject.get(row.project_id) ?? [];
    list.push(row.url);
    photosByProject.set(row.project_id, list);
  }

  const projects = projectRows.map(p => ({
    slug: p.slug,
    title: p.title,
    era: p.era,
    year: p.year ?? undefined,
    timber: p.timber ?? undefined,
    dimensions: p.dimensions ?? undefined,
    joinery: p.joinery ?? undefined,
    description: p.description ?? undefined,
    featured: p.featured,
    photo: p.lead_photo_url ?? undefined,
    portrait: p.lead_photo_portrait,
    detailPhotos: photosByProject.get(p.id) ?? [],
  }));

  const posts = postRows.map(p => ({
    slug: p.slug,
    title: p.title,
    date: p.date,
    standfirst: p.standfirst ?? undefined,
    body: (p.body ?? '').split(/\n\s*\n/).filter(Boolean),
    photo: p.photo_url ?? undefined,
    portrait: p.photo_portrait,
  }));

  const s = settingsRows[0];
  if (!s) throw new Error('No settings row in the database — run cms/scripts/seed.ts once.');

  const settings = {
    location: s.location,
    timelineNote: s.timeline_note,
    timelineNoteShort: s.timeline_note_short,
    acceptingCommissions: s.accepting_commissions,
    instagram: s.instagram,
    // The CMS's own public API — set once the woodinh-cms deployment has a stable URL.
    enquiryEndpoint: process.env.CMS_URL ? `${process.env.CMS_URL}/api/enquiries` : '',
  };

  // slot -> Blob URL for the Home/About photo spots; a slot with no row keeps its placeholder.
  const sitePhotos = Object.fromEntries(sitePhotoRows.map(r => [r.slot, r.url]));

  // Edited Home/About wording as { 'home.headline': '…' }; build.mjs overlays it on content.mjs.
  const copyOverrides = Object.fromEntries(copyRows.map(r => [r.key, r.value]));

  return { projects, posts, settings, sitePhotos, copyOverrides, eras: eraRows.map(e => ({ id: e.id, heading: e.heading })) };
}
