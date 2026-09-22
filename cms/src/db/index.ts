// Lazy-initialized DB client — safe to import at module scope even during `next build`
// before DATABASE_URL exists. See vercel:vercel-storage guidance: never wrap this in a
// JS Proxy (breaks libraries that introspect the client), use a plain lazy getter instead.
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema';

function createDb() {
  const sql = neon(process.env.DATABASE_URL!);
  return drizzle(sql, { schema });
}

let _db: ReturnType<typeof createDb> | null = null;

export function getDb() {
  if (!_db) _db = createDb();
  return _db;
}
