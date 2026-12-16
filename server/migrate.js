// Apply server/schema.sql to the database named in env. Run: node --env-file=.env server/migrate.js
import { readFile } from 'node:fs/promises';
import { connect } from '@tidbcloud/serverless';
import { dbUrl } from './db.js';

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
