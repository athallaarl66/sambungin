// TiDB Cloud Serverless over HTTP: works in Cloudflare Pages Functions and Node 22.
import { connect } from '@tidbcloud/serverless';

export function dbUrl(env) {
  const database = env.DB_DATABASE;
  if (!env.DB_HOST || !env.DB_USERNAME || !env.DB_PASSWORD || !database) {
    throw new Error('DB_HOST, DB_USERNAME, DB_PASSWORD, DB_DATABASE are required');
  }
  const port = env.DB_PORT || '4000';
  return `mysql://${encodeURIComponent(env.DB_USERNAME)}:${encodeURIComponent(env.DB_PASSWORD)}@${env.DB_HOST}:${port}/${database}?ssl={"rejectUnauthorized":true}`;
}

export function db(env) {
  return connect({ url: dbUrl(env) });
}

export async function rows(db, sql, params = []) {
  const result = await db.execute(sql, params);
  return Array.isArray(result) ? result : (result?.rows ?? []);
}
