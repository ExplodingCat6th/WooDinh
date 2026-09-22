// One-off migration: moves the projects/posts currently hardcoded in build/content.mjs into
// the database, so the CMS is the one source of truth going forward. Safe to re-run — it
// skips any slug that already exists.
// Run: npx dotenv -e .env.local -- npx tsx scripts/seed-content.ts
import { eq } from 'drizzle-orm';
import { getDb } from '../src/db';
import { projects, posts } from '../src/db/schema';

const PROJECTS = [
  // The two real, finished pieces — published from the start.
  {
    slug: 'workshop-stool', title: 'Workshop stool', era: 'recent', status: 'published', position: 0, featured: true,
    timber: 'Victorian ash', dimensions: '600 high × 360 dia', joinery: 'Mortise and tenon',
    leadPhotoUrl: 'assets/img/workshop-stool.jpg', leadPhotoPortrait: true,
    description: 'A workshop stool in Victorian ash, 600 mm high with a 360 mm round seat. The rails are let into the legs with mortise and tenon joints and dowelled to one another, with further dowels up into the seat top. Glued with expanding glue and finished with two coats of hardwax oil.',
  },
  {
    slug: 'book-stand', title: 'Custom book stand', era: 'recent', status: 'published', position: 1, featured: true,
    timber: 'Beech, jarrah and teak', joinery: 'Half lap',
    leadPhotoUrl: 'assets/img/book-stand.jpg', leadPhotoPortrait: true,
    description: 'A book stand made from beech in a half-lap arrangement, standing on left-over teak runners. The jarrah rails are joined with hand-cut mortise and tenons. Filled with putty and finished with hardwax oil.',
  },
  // DRAFT placeholders from the brief — kept as drafts so the CMS is where John reviews and
  // either publishes or deletes them, instead of dead entries in a code file.
  { slug: 'dining-table', title: 'Dining table', era: 'recent', status: 'draft', position: 2, year: 2023, timber: 'Tasmanian blackwood', dimensions: '2400 × 1000', joinery: 'Through-dovetail' },
  { slug: 'wall-cabinet', title: 'Wall cabinet', era: 'recent', status: 'draft', position: 3, year: 2024, timber: 'Queensland maple', dimensions: '900 × 420', joinery: 'Draw-bored mortise' },
  { slug: 'hall-bench', title: 'Hall bench', era: 'recent', status: 'draft', position: 4, year: 2022, timber: 'Jarrah' },
  { slug: 'writing-desk', title: 'Writing desk', era: 'recent', status: 'draft', position: 5, year: 2023, timber: 'Silky oak', dimensions: '1400 × 700' },
  { slug: 'bookcase', title: 'Bookcase', era: 'earlier', status: 'draft', position: 0, year: 2020, timber: 'Tasmanian oak' },
  { slug: 'side-table', title: 'Side table', era: 'earlier', status: 'draft', position: 1, year: 2019, timber: 'Jarrah', dimensions: '520 × 520' },
] as const;

const POSTS = [
  {
    slug: 'why-the-joints-are-cut-by-hand', title: 'Why the joints are cut by hand', date: '2026-09-18', published: true,
    standfirst: 'Mortise and tenon, half lap, dowel — what each one is doing in the work, and why it is worth the extra bench time.',
    photoUrl: 'assets/img/book-stand.jpg', photoPortrait: true,
    body: [
      'A machine-cut joint is faster to make and it will hold. A hand-cut one is slower, and the reason to do it anyway is that it can be fitted to the timber in front of you rather than to a jig.',
      'The workshop stool is a fair example. The rails are let into the legs with mortise and tenon joints, dowelled to one another and again up into the seat top. That is a lot of separate joints for a small piece, and each one is cut to the leg it belongs to.',
      'The book stand is the same idea at a different scale — beech in a half-lap arrangement, jarrah rails on hand-cut mortise and tenons, and teak runners underneath that were left over from another job.',
    ].join('\n\n'),
  },
] as const;

async function main() {
  const db = getDb();
  let inserted = 0, skipped = 0;

  for (const p of PROJECTS) {
    const existing = await db.select({ id: projects.id }).from(projects).where(eq(projects.slug, p.slug)).limit(1);
    if (existing.length) { skipped++; continue; }
    await db.insert(projects).values(p);
    inserted++;
  }
  for (const p of POSTS) {
    const existing = await db.select({ id: posts.id }).from(posts).where(eq(posts.slug, p.slug)).limit(1);
    if (existing.length) { skipped++; continue; }
    await db.insert(posts).values(p);
    inserted++;
  }
  console.log(`Seeded ${inserted} row(s), skipped ${skipped} already present.`);
}

main().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
