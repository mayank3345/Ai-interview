import 'dotenv/config';
import { neon, Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import * as schema from './schema.js';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is required');
}

// WebSocket driver supports interactive transactions used when saving an analysis
// and charging a credit together. HTTP is faster for single queries but does not
// provide interactive transaction support.
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool, { schema });
export { neon, schema };
