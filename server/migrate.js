// Apply server/schema.sql to the database named in env. Run: node --env-file=.env server/migrate.js
import { readFile } from 'node:fs/promises';
import { connect } from '@tidbcloud/serverless';
import { dbUrl } from './db.js';
import { hashPassword } from './password.js';

const env = process.env;
const target = env.DB_DATABASE;
if (!target) throw new Error('DB_DATABASE is required');
let db;
try {
  db = connect({ url: dbUrl(env) });
  await db.execute('SELECT 1');
} catch (error) {
  if (!/Unknown database/i.test(error.message || '')) throw error;
  const adminUrl = dbUrl({ ...env, DB_DATABASE: 'mysql' });
  await connect({ url: adminUrl }).execute(`CREATE DATABASE IF NOT EXISTS \`${target}\` CHARACTER SET utf8mb4`);
  console.log(`created database ${target}`);
  db = connect({ url: dbUrl(env) });
}
const sql = await readFile(new URL('./schema.sql', import.meta.url), 'utf8');
for (const statement of sql.split(';').map((s) => s.replace(/^--.*$/gm, '').trim()).filter(Boolean)) {
  await db.execute(statement);
}
const tables = await db.execute('SHOW TABLES');
console.log('migrated:', tables.map((row) => Object.values(row)[0]).join(', '));

// Existing databases: add session user columns when missing (TiDB has no ADD COLUMN IF NOT EXISTS).
for (const column of ['username VARCHAR(64) NULL', 'role VARCHAR(20) NULL']) {
  try { await db.execute(`ALTER TABLE cms_sessions ADD COLUMN ${column}`); }
  catch (error) { if (!/Duplicate column/i.test(error.message || '')) throw error; }
}

// Seed the super admin from environment variables when no account with that name exists yet.
if (env.CMS_USERNAME && env.CMS_PASSWORD) {
  const existing = await db.execute('SELECT id FROM cms_users WHERE username = ?', [env.CMS_USERNAME]);
  if (Array.isArray(existing) && existing.length === 0) {
    if (env.CMS_PASSWORD.length < 12) throw new Error('CMS_PASSWORD must be at least 12 characters');
    const hash = await hashPassword(env.CMS_PASSWORD);
    await db.execute('INSERT INTO cms_users (username, password_hash, role, created_by) VALUES (?, ?, ?, ?)', [env.CMS_USERNAME, hash, 'super_admin', 'seed']);
    console.log(`seeded super_admin ${env.CMS_USERNAME}`);
  }
}
