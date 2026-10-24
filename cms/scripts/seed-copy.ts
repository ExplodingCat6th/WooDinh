// One-off: copies the Home/About wording currently in build/content.mjs into the site_copy
// table so the Home and About editors open with it. Safe to re-run — it never overwrites a row
// that already exists, so edits made in the CMS are kept.
// Run: npx dotenv -e .env.local -- npx tsx scripts/seed-copy.ts
import { getDb } from '../src/db';
import { siteCopy } from '../src/db/schema';
import { ALL_COPY_FIELDS } from '../src/lib/site-copy';

async function main() {
  const { copy } = await import('../../build/content.mjs');
  const rows = ALL_COPY_FIELDS.map(({ key }) => {
    const found = key.split('.').reduce<any>((node, part) => node?.[part], copy); // eslint-disable-line @typescript-eslint/no-explicit-any
    if (found === undefined) throw new Error(`No "${key}" in build/content.mjs`);
    return { key, value: Array.isArray(found) ? found.join('\n\n') : String(found) };
  });
  const inserted = await getDb().insert(siteCopy).values(rows).onConflictDoNothing().returning({ key: siteCopy.key });
  console.log(`Seeded ${inserted.length} of ${rows.length} fields (the rest already existed).`);
}

main().catch(err => { console.error(err); process.exit(1); });
