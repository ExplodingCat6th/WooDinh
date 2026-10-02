// One-off seed: creates the single settings row if it doesn't exist yet.
// Run: npx dotenv -e .env.local -- npx tsx scripts/seed.ts
import { getDb } from '../src/db';
import { settings } from '../src/db/schema';

async function main() {
  const db = getDb();
  const existing = await db.select().from(settings).limit(1);
  if (existing.length) {
    console.log('Settings row already exists, leaving it alone:', existing[0]);
    return;
  }
  // TODO before handing this to John: update signInEmail (it must be a Google account) and
  // enquiriesEmailedTo to his real address from the CMS Settings screen. Seeded to Wilson's
  // address so sign-in and enquiry emails are testable right away.
  await db.insert(settings).values({
    id: 'main',
    signInEmail: 'wilsonnguyen257@gmail.com',
    enquiriesEmailedTo: 'wilsonnguyen257@gmail.com',
  });
  console.log('Seeded settings row.');
}

main().then(() => process.exit(0)).catch(err => { console.error(err); process.exit(1); });
