// One-off seed: creates the two original Past Works eras if the eras table is empty.
// Run after `npx drizzle-kit push`: npx dotenv -e .env.local -- npx tsx scripts/seed-eras.ts
import { getDb } from '../src/db';
import { eras } from '../src/db/schema';

async function main() {
  const db = getDb();
  const existing = await db.select().from(eras).limit(1);
  if (existing.length) {
    console.log('Eras already exist, leaving them alone.');
    return;
  }
  await db.insert(eras).values([
    { id: 'recent', heading: '2022 — Now', position: 0 },
    { id: 'earlier', heading: '2018 — 2021', position: 1 },
  ]);
  console.log('Seeded eras.');
}

main().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
