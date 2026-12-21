// Shared CMS API: Web-standard Request/Response, runs on Cloudflare Pages Functions and Node.
import { maxLinks, validLink, validDestination } from '../src/project-links.js';
import { defaults } from '../src/content.js';
import { extraCopy, validHomeSections, validHomeLayout, validHomeVisual } from '../src/home-sections.js';
import { db, rows } from './db.js';
import { hashPassword, verifyPassword } from './password.js';

const SESSION_TTL_SQL = 'INTERVAL 1 HOUR';
const enc = new TextEncoder();

function json(data, status = 200, headers = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', ...headers },
  });
}
const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('');
async function sha256Hex(value) {
  const input = typeof value === 'string' ? enc.encode(value) : value;
  return hex(await crypto.subtle.digest('SHA-256', input));
}
function randomHex(bytes = 32) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return hex(buf);
}
function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
function toBase64(u8) {
  let out = '';
  for (let i = 0; i < u8.length; i += 0x8000) out += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return btoa(out);
}
const USERNAME = /^[a-zA-Z0-9._-]{3,32}$/;
const CONTACT_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ROLES = ['super_admin', 'editor'];

const exact = (o, keys) => o && typeof o === 'object' && !Array.isArray(o) && Object.keys(o).length === keys.length && keys.every((k) => Object.hasOwn(o, k));
const text = (s, max = 2000) => typeof s === 'string' && s.length <= max;
const assetUrl = /^\/uploads\/[a-f0-9]{64}\.(png|jpg|webp)$/;
const showcaseKeys = new Set(['id', 'image', 'year', 'idText', 'enText', 'stack', 'url', 'gallery', 'links']);
const projectTextKeys = new Set(['title', 'caption', 'description']);
const localeBaseKeys = ['heroTitle', 'heroLead', 'servicesTitle', 'servicesIntro', 'services'];
const localeOptionalKeys = new Set(['metaTitle', 'metaDescription', 'faqTitle', 'faq', ...extraCopy]);
function validLocale(locale) {
  if (!locale || typeof locale !== 'object' || Array.isArray(locale) || !Object.keys(locale).every((key) => localeBaseKeys.includes(key) || localeOptionalKeys.has(key)) || !localeBaseKeys.every((key) => Object.hasOwn(locale, key))) return false;
  if (!['heroTitle', 'heroLead', 'servicesTitle', 'servicesIntro'].every((k) => text(locale[k])) || !Array.isArray(locale.services) || locale.services.length > 30 || !locale.services.every((s) => exact(s, ['title', 'description']) && text(s.title, 200) && text(s.description))) return false;
  if (extraCopy.some((key) => Object.hasOwn(locale, key) && (!text(locale[key]) || !locale[key].trim()))) return false;
  if (Object.hasOwn(locale, 'metaTitle') && !text(locale.metaTitle, 120)) return false;
  if (Object.hasOwn(locale, 'metaDescription') && !text(locale.metaDescription, 320)) return false;
  if (Object.hasOwn(locale, 'faqTitle') && !text(locale.faqTitle, 120)) return false;
  if (Object.hasOwn(locale, 'faq')) {
    if (!Array.isArray(locale.faq) || locale.faq.length > 12) return false;
    if (!locale.faq.every((entry) => exact(entry, ['q', 'a']) && typeof entry.q === 'string' && entry.q.trim() && entry.q.length <= 200 && typeof entry.a === 'string' && entry.a.trim() && entry.a.length <= 1000)) return false;
  }
  return true;
}
export function validContent(c) {
  if (!c || typeof c !== 'object' || Array.isArray(c) || !['id', 'en', 'showcase'].every((key) => Object.hasOwn(c, key)) || !Object.keys(c).every((key) => ['id', 'en', 'showcase', 'contactEmail', 'homeSections', 'homeLayout', 'homeVisual'].includes(key)) || !Array.isArray(c.showcase) || c.showcase.length > 100) return false;
  if (Object.hasOwn(c, 'contactEmail') && !(typeof c.contactEmail === 'string' && c.contactEmail.length <= 254 && CONTACT_EMAIL.test(c.contactEmail))) return false;
  if (Object.hasOwn(c, 'homeSections') && !validHomeSections(c.homeSections)) return false;
  if (Object.hasOwn(c, 'homeLayout') && !validHomeLayout(c.homeLayout, c.homeSections || [])) return false;
  if (Object.hasOwn(c, 'homeVisual') && !validHomeVisual(c.homeVisual)) return false;
  if (!validLocale(c.id) || !validLocale(c.en)) return false;
  const ids = new Set();
  return c.showcase.every((s) => {
    if (!s || typeof s !== 'object' || Array.isArray(s) || !Object.keys(s).every((key) => showcaseKeys.has(key)) || !['id', 'image', 'year', 'idText', 'enText', 'stack'].every((key) => Object.hasOwn(s, key))) return false;
    if (!text(s.id, 100) || !s.id || ids.has(s.id) || !text(s.year, 20) || typeof s.image !== 'string' || !(s.image === '' || assetUrl.test(s.image))) return false;
    if (Object.hasOwn(s, 'url') && s.url !== '' && !validDestination(s.url)) return false;
    if (Object.hasOwn(s, 'links')) {
      if (s.url || !Array.isArray(s.links) || s.links.length > maxLinks || !s.links.every(validLink)) return false;
      if (new Set(s.links.map((link) => link.id)).size !== s.links.length) return false;
    }
    if (Object.hasOwn(s, 'gallery') && !(Array.isArray(s.gallery) && s.gallery.length <= 12 && s.gallery.every((img) => typeof img === 'string' && assetUrl.test(img)))) return false;
    if (!Array.isArray(s.stack) || s.stack.length > 20 || !s.stack.every((item) => typeof item === 'string' && item.trim() && text(item, 40))) return false;
    ids.add(s.id);
    return [s.idText, s.enText].every((projectText) => {
      if (!projectText || typeof projectText !== 'object' || Array.isArray(projectText) || !Object.keys(projectText).every((key) => projectTextKeys.has(key))) return false;
      if (!Object.hasOwn(projectText, 'title') || !Object.hasOwn(projectText, 'caption') || !text(projectText.title, 200) || !text(projectText.caption)) return false;
      return !Object.hasOwn(projectText, 'description') || text(projectText.description, 4000);
    });
  });
}

const MAX_IMAGE = 5 * 1024 * 1024;
const MIME_EXT = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };
// ponytail: Workers cannot run sharp; verify signature + container structure + dimensions, no pixel decode.
// Upgrade path: run uploads through a Node/queue worker with sharp if pixel-level validation is required.
export function validImage(bytes, mime, ext) {
  const u8 = bytes;
  if (mime === 'image/png' && ext === 'png') {
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    if (u8.length < 57 || !sig.every((b, i) => u8[i] === b)) return false;
    const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    if (view.getUint32(8) !== 13 || view.getUint32(12) !== 0x49484452) return false;
    const w = view.getUint32(16), h = view.getUint32(20);
    if (!w || !h || w > 8192 || h > 8192) return false;
    let p = 8, sawIdat = false, sawEnd = false;
    while (p + 12 <= u8.length) {
      const len = view.getUint32(p), tag = String.fromCharCode(u8[p + 4], u8[p + 5], u8[p + 6], u8[p + 7]);
      if (p + 12 + len > u8.length) return false;
      if (tag === 'IDAT') sawIdat = true;
      if (tag === 'IEND') { sawEnd = len === 0 && p + 12 === u8.length; break; }
      p += 12 + len;
    }
    return sawIdat && sawEnd;
  }
  if (mime === 'image/jpeg' && ext === 'jpg') {
    if (u8.length < 4 || u8[0] !== 0xff || u8[1] !== 0xd8 || u8[u8.length - 2] !== 0xff || u8[u8.length - 1] !== 0xd9) return false;
    let p = 2, frame = false;
    while (p < u8.length - 1) {
      if (u8[p] !== 0xff) return false;
      while (u8[p] === 0xff) p++;
      const marker = u8[p++];
      if (marker === 0xd9) return frame && p === u8.length;
      if (p + 2 > u8.length) return false;
      const len = (u8[p] << 8) | u8[p + 1];
      if (len < 2 || p + len > u8.length) return false;
      if ([0xc0, 0xc1, 0xc2].includes(marker)) {
        const h = (u8[p + 3] << 8) | u8[p + 4], w = (u8[p + 5] << 8) | u8[p + 6];
        if (!w || !h || w > 8192 || h > 8192) return false;
        frame = true;
      }
      if (marker === 0xda) return frame;
      p += len;
    }
    return false;
  }
  if (mime === 'image/webp' && ext === 'webp') {
    if (u8.length < 30) return false;
    const tag = (o) => String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]);
    if (tag(0) !== 'RIFF' || tag(8) !== 'WEBP') return false;
    const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    if (view.getUint32(4, true) + 8 !== u8.length) return false;
    let p = 12, dimsOk = false;
    while (p + 8 <= u8.length) {
      const chunk = tag(p), size = view.getUint32(p + 4, true), body = p + 8;
      if (body + size > u8.length) return false;
      if (chunk === 'VP8X' && size >= 10) {
        const w = 1 + (u8[body + 4] | (u8[body + 5] << 8) | (u8[body + 6] << 16)), h = 1 + (u8[body + 7] | (u8[body + 8] << 8) | (u8[body + 9] << 16));
        dimsOk = w <= 8192 && h <= 8192;
      } else if (chunk === 'VP8 ' && size >= 10 && u8[body + 3] === 0x9d && u8[body + 4] === 0x01 && u8[body + 5] === 0x2a) {
        const w = view.getUint16(body + 6, true) & 0x3fff, h = view.getUint16(body + 8, true) & 0x3fff;
        dimsOk = w > 0 && h > 0 && w <= 8192 && h <= 8192;
      } else if (chunk === 'VP8L' && size >= 5 && u8[body] === 0x2f) {
        const bits = view.getUint32(body + 1, true), w = (bits & 0x3fff) + 1, h = ((bits >> 14) & 0x3fff) + 1;
        dimsOk = w <= 8192 && h <= 8192;
      }
      p = body + size + (size % 2);
    }
    return dimsOk && p === u8.length;
  }
  return false;
}

function cookieValue(request, name) {
  for (const part of (request.headers.get('cookie') || '').split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return rest.join('=');
  }
  return '';
}
const sessionCookie = (token) => `cms_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=3600`;
const clearCookie = 'cms_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0';
const clientIp = (request) => request.headers.get('cf-connecting-ip') || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';

function allowedOrigins(env, request) {
  if (env.ALLOWED_ORIGINS) return env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean);
  return [new URL(request.url).origin];
}

async function currentContent(conn) {
  const [row] = await rows(conn, 'SELECT data, version FROM site_content WHERE id = 1');
  if (!row) {
    const version = await sha256Hex(JSON.stringify(defaults));
    return { content: defaults, version };
  }
  const data = typeof row.data === 'string' ? JSON.parse(row.data) : row.data;
  return { content: data, version: row.version };
}

export async function handle(request, env) {
  const url = new URL(request.url);
  const { pathname } = url;
  try {
    // ---- public image serving ----
    if (request.method === 'GET' && pathname.startsWith('/uploads/')) {
      const match = /^\/uploads\/([a-f0-9]{64})\.(png|jpg|webp)$/.exec(pathname);
      if (!match || url.search) return json({ error: 'NOT_FOUND' }, 404);
      const conn = db(env);
      const [row] = await rows(conn, 'SELECT mime, ext, data FROM site_assets WHERE sha256 = ?', [match[1]]);
      if (!row || row.ext !== match[2]) return json({ error: 'NOT_FOUND' }, 404);
      const binary = atob(row.data);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      return new Response(bytes, { status: 200, headers: { 'Content-Type': row.mime, 'X-Content-Type-Options': 'nosniff', 'Content-Security-Policy': "default-src 'none'; sandbox", 'Cache-Control': 'public, max-age=31536000, immutable' } });
    }

    if (pathname === '/api/content' && request.method === 'GET') {
      const conn = db(env);
      const { content, version } = await currentContent(conn);
      return json(content, 200, { ETag: `"${version}"` });
    }

    if (pathname === '/api/health' && request.method === 'GET') {
      const keys = ['DB_HOST', 'DB_PORT', 'DB_USERNAME', 'DB_PASSWORD', 'DB_DATABASE', 'CMS_USERNAME', 'CMS_PASSWORD'];
      const missing = keys.filter((key) => !env[key]);
      const dbKeys = ['DB_HOST', 'DB_PORT', 'DB_USERNAME', 'DB_PASSWORD', 'DB_DATABASE'];
      let database = dbKeys.some((key) => missing.includes(key)) ? 'missing-env' : 'ok';
      if (database === 'ok') {
        try {
          const conn = db(env);
          const [row] = await rows(conn, 'SELECT 1 AS ok');
          if (String(row?.ok) !== '1') database = 'unexpected';
        } catch (error) {
          database = `error: ${String(error?.message || error).replace(/mysql:\/\/[^@]*@/g, 'mysql://***@').slice(0, 140)}`;
        }
      }
      return json({ worker: 'sambungin', missing, database, origins: env.ALLOWED_ORIGINS || null }, database === 'ok' ? 200 : 503);
    }

    if (pathname === '/api/session' && request.method === 'GET') {
      const conn = db(env);
      const now = Date.now();
      await conn.execute('DELETE FROM cms_sessions WHERE expires_at < NOW()').catch(() => {});
      const token = cookieValue(request, 'cms_session');
      let session = null;
      if (token) {
        const hash = await sha256Hex(token);
        const [row] = await rows(conn, 'SELECT csrf_token, authenticated, username, role FROM cms_sessions WHERE token_hash = ? AND expires_at > NOW()', [hash]);
        if (row) session = { hash, csrf: row.csrf_token, authenticated: Boolean(row.authenticated), username: row.username, role: row.role };
      }
      if (!session) {
        if (request.headers.get('cookie')) return json({ authenticated: false, csrfToken: null }, 200);
        const ip = clientIp(request);
        const [{ c }] = await rows(conn, 'SELECT COUNT(*) AS c FROM cms_sessions WHERE ip = ? AND created_at > NOW() - INTERVAL 1 HOUR', [ip]);
        if (Number(c) >= 30) return json({ error: 'RATE_LIMITED' }, 429);
        const newToken = randomHex(32), hash = await sha256Hex(newToken), csrf = randomHex(32);
        await conn.execute('INSERT INTO cms_sessions (token_hash, csrf_token, authenticated, ip, expires_at) VALUES (?, ?, 0, ?, NOW() + INTERVAL 1 HOUR)', [hash, csrf, ip]);
        return json({ authenticated: false, csrfToken: csrf }, 200, { 'Set-Cookie': sessionCookie(newToken) });
      }
      return json({ authenticated: session.authenticated, csrfToken: session.csrf, username: session.username, role: session.role });
    }

    // ---- state-changing requests: CSRF + origin ----
    if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method)) {
      const origin = request.headers.get('origin');
      if (!origin || !allowedOrigins(env, request).includes(origin)) return json({ error: 'CSRF' }, 403);
      const conn = db(env);
      const token = cookieValue(request, 'cms_session');
      const hash = token ? await sha256Hex(token) : '';
      const [row] = hash ? await rows(conn, 'SELECT csrf_token, authenticated, username, role FROM cms_sessions WHERE token_hash = ? AND expires_at > NOW()', [hash]) : [];
      const csrf = request.headers.get('x-csrf-token') || '';
      if (!row || !safeEqual(csrf, row.csrf_token)) return json({ error: 'CSRF' }, 403);
      request.session = { hash, authenticated: Boolean(row.authenticated), username: row.username, role: row.role };
    }

    if (pathname === '/api/login' && request.method === 'POST') {
      const conn = db(env);
      const ip = clientIp(request);
      const [{ perIp }] = await rows(conn, 'SELECT COUNT(*) AS perIp FROM cms_login_attempts WHERE ip = ? AND attempted_at > NOW() - INTERVAL 15 MINUTE', [ip]);
      const [{ global }] = await rows(conn, 'SELECT COUNT(*) AS global FROM cms_login_attempts WHERE attempted_at > NOW() - INTERVAL 15 MINUTE');
      if (Number(perIp) >= 10 || Number(global) >= 200) return json({ error: 'RATE_LIMITED' }, 429);
      await conn.execute('INSERT INTO cms_login_attempts (ip) VALUES (?)', [ip]);
      let input;
      try { input = JSON.parse(await request.text()); } catch { return json({ error: 'INVALID_JSON' }, 400); }
      if (!exact(input, ['username', 'password']) || !text(input.username, 256) || !text(input.password, 1024)) return json({ error: 'INVALID_REQUEST' }, 400);
      const [user] = await rows(conn, 'SELECT username, password_hash, role FROM cms_users WHERE username = ?', [input.username]);
      const passOk = user ? await verifyPassword(input.password, user.password_hash) : await verifyPassword(input.password, 'pbkdf2$100000$00$00');
      if (!user || !passOk) return json({ error: 'INVALID_CREDENTIALS' }, 401);
      await conn.execute('DELETE FROM cms_sessions WHERE token_hash = ?', [request.session.hash]);
      const newToken = randomHex(32), hash = await sha256Hex(newToken), csrf = randomHex(32);
      await conn.execute('INSERT INTO cms_sessions (token_hash, csrf_token, authenticated, username, role, ip, expires_at) VALUES (?, ?, 1, ?, ?, ?, NOW() + INTERVAL 1 HOUR)', [hash, csrf, user.username, user.role, ip]);
      return json({ authenticated: true, csrfToken: csrf, username: user.username, role: user.role }, 200, { 'Set-Cookie': sessionCookie(newToken) });
    }

    if (pathname === '/api/logout' && request.method === 'POST') {
      const conn = db(env);
      await conn.execute('DELETE FROM cms_sessions WHERE token_hash = ?', [request.session.hash]);
      return json({ authenticated: false }, 200, { 'Set-Cookie': clearCookie });
    }

    if (pathname === '/api/users' && request.method === 'GET') {
      const conn = db(env);
      const token = cookieValue(request, 'cms_session');
      const [row] = token ? await rows(conn, 'SELECT authenticated, role FROM cms_sessions WHERE token_hash = ? AND expires_at > NOW()', [await sha256Hex(token)]) : [];
      if (!row || !row.authenticated) return json({ error: 'UNAUTHORIZED' }, 401);
      if (row.role !== 'super_admin') return json({ error: 'FORBIDDEN' }, 403);
      const users = await rows(conn, 'SELECT username, role, created_at FROM cms_users ORDER BY id');
      return json({ users });
    }

    if (pathname === '/api/users' && request.method === 'POST') {
      if (!request.session.authenticated) return json({ error: 'UNAUTHORIZED' }, 401);
      if (request.session.role !== 'super_admin') return json({ error: 'FORBIDDEN' }, 403);
      let input;
      try { input = JSON.parse(await request.text()); } catch { return json({ error: 'INVALID_JSON' }, 400); }
      if (!exact(input, ['username', 'password', 'role']) || !USERNAME.test(input.username) || !text(input.password, 200) || input.password.length < 12 || !ROLES.includes(input.role)) {
        return json({ error: 'INVALID_USER' }, 422);
      }
      const conn = db(env);
      const [existing] = await rows(conn, 'SELECT id FROM cms_users WHERE username = ?', [input.username]);
      if (existing) return json({ error: 'USERNAME_TAKEN' }, 409);
      const hash = await hashPassword(input.password);
      await conn.execute('INSERT INTO cms_users (username, password_hash, role, created_by) VALUES (?, ?, ?, ?)', [input.username, hash, input.role, request.session.username]);
      return json({ username: input.username, role: input.role }, 201);
    }

    if (pathname === '/api/upload' && request.method === 'POST') {
      if (!request.session.authenticated) return json({ error: 'UNAUTHORIZED' }, 401);
      const length = Number(request.headers.get('content-length') || 0);
      if (length > MAX_IMAGE + 128 * 1024) return json({ error: 'TOO_LARGE' }, 413);
      let form;
      try { form = await request.formData(); } catch { return json({ error: 'INVALID_MULTIPART' }, 400); }
      const files = [...form.entries()].filter(([, v]) => typeof v !== 'string');
      if (files.length !== 1 || files[0][0] !== 'image') return json({ error: 'INVALID_IMAGE' }, 422);
      const file = files[0][1];
      if (file.size > MAX_IMAGE) return json({ error: 'TOO_LARGE' }, 413);
      const ext = MIME_EXT[file.type];
      if (!ext) return json({ error: 'INVALID_IMAGE' }, 422);
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (!validImage(bytes, file.type, ext)) return json({ error: 'INVALID_IMAGE' }, 422);
      const conn = db(env);
      const [{ total }] = await rows(conn, 'SELECT COALESCE(SUM(size_bytes), 0) AS total FROM site_assets');
      if (Number(total) + bytes.length > 200 * 1024 * 1024) return json({ error: 'STORAGE_FULL' }, 507);
      const sha = await sha256Hex(bytes);
      await conn.execute('INSERT IGNORE INTO site_assets (sha256, mime, ext, data, size_bytes) VALUES (?, ?, ?, ?, ?)', [sha, file.type, ext, toBase64(bytes), bytes.length]);
      return json({ url: `/uploads/${sha}.${ext}` }, 201);
    }

    if (pathname === '/api/content' && request.method === 'PUT') {
      if (!request.session.authenticated) return json({ error: 'UNAUTHORIZED' }, 401);
      const ifMatch = request.headers.get('if-match');
      if (!ifMatch) return json({ error: 'PRECONDITION_REQUIRED' }, 428);
      let content;
      try { content = JSON.parse(await request.text()); } catch { return json({ error: 'INVALID_JSON' }, 400); }
      if (!validContent(content)) return json({ error: 'INVALID_CONTENT' }, 422);
      const conn = db(env);
      const current = await currentContent(conn);
      const expected = ifMatch.replace(/^W\//, '').replace(/^"|"$/g, '');
      if (expected !== current.version) return json({ error: 'CONTENT_CHANGED' }, 412);
      const version = await sha256Hex(JSON.stringify(content));
      // TiDB HTTP driver returns no affectedRows, so verify the write by reading the stored version back.
      await conn.execute('UPDATE site_content SET data = ?, version = ? WHERE id = 1 AND version = ?', [JSON.stringify(content), version, current.version]);
      let [row] = await rows(conn, 'SELECT version FROM site_content WHERE id = 1');
      if (!row) {
        await conn.execute('INSERT IGNORE INTO site_content (id, data, version) VALUES (1, ?, ?)', [JSON.stringify(content), version]);
        [row] = await rows(conn, 'SELECT version FROM site_content WHERE id = 1');
      }
      if (!row || row.version !== version) return json({ error: 'CONTENT_CHANGED' }, 412);
      return json(content, 200, { ETag: `"${version}"` });
    }

    return json({ error: 'NOT_FOUND' }, 404);
  } catch (error) {
    console.error('CMS error', error?.message || error);
    return json({ error: 'SERVER_ERROR' }, 500);
  }
}
