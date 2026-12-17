import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import sharp from 'sharp';
import { connect } from '@tidbcloud/serverless';
import { dbUrl } from './db.js';

const source = process.env;
const testEnv = { ...source, DB_DATABASE: `${source.DB_DATABASE}_test`, CMS_USERNAME: 'tester', CMS_PASSWORD: 'synthetic-test-password', CMS_PORT: '18787', ALLOWED_ORIGINS: 'http://localhost:5173' };
delete testEnv.NODE_TEST_CONTEXT;

const migrated = spawnSync(process.execPath, ['--env-file=.env', 'server/migrate.js'], { env: testEnv, encoding: 'utf8' });
if (migrated.status !== 0) throw new Error(`migrate failed: ${migrated.stderr}`);

const admin = connect({ url: dbUrl({ ...testEnv, DB_DATABASE: source.DB_DATABASE }) });
await admin.execute(`CREATE DATABASE IF NOT EXISTS \`${testEnv.DB_DATABASE}\``);
const conn = connect({ url: dbUrl(testEnv) });
for (const table of ['site_content', 'site_assets', 'cms_sessions', 'cms_login_attempts', 'cms_users']) await conn.execute(`DELETE FROM ${table}`);
const reseed = spawnSync(process.execPath, ['--env-file=.env', 'server/migrate.js'], { env: testEnv, encoding: 'utf8' });
if (reseed.status !== 0) throw new Error(`reseed failed: ${reseed.stderr}`);

const base = 'http://localhost:18787';
const origin = 'http://localhost:5173';
const child = spawn(process.execPath, ['--env-file=.env', 'server/index.js'], { env: testEnv, stdio: ['ignore', 'pipe', 'pipe'] });
let serverLog = '';
child.stderr.on('data', (chunk) => { serverLog += chunk; });

try {
  await Promise.race([once(child.stdout, 'data'), once(child, 'exit').then(() => { throw new Error(`Server exited: ${serverLog}`); }), new Promise((_, reject) => setTimeout(() => reject(new Error('Server startup timed out')), 8000))]);

  let cookie = '', csrf = '';
  async function request(route, method = 'GET', data, headers = {}) {
    const res = await fetch(base + route, {
      method,
      headers: { origin, ...(cookie && { cookie }), ...(csrf && { 'x-csrf-token': csrf }), ...(data !== undefined && { 'content-type': 'application/json' }), ...headers },
      ...(data !== undefined && { body: JSON.stringify(data) }),
    });
    const set = res.headers.get('set-cookie');
    if (set) cookie = set.split(';')[0];
    return { status: res.status, body: await res.json(), headers: res.headers };
  }

  await test('CMS contract: session, login, content versioning, uploads', async () => {
    const initial = await request('/api/content');
    assert.equal(initial.status, 200);
    assert.deepEqual(initial.body.showcase, []);
    const version = initial.headers.get('etag');
    assert.match(version, /^"[a-f0-9]{64}"$/);

    const sess = await request('/api/session');
    assert.equal(sess.body.authenticated, false);
    csrf = sess.body.csrfToken;
    assert.match(sess.headers.get('set-cookie'), /HttpOnly; Secure; SameSite=Strict/);
    assert.equal(sess.headers.get('access-control-allow-origin'), null);

    assert.equal((await request('/api/content', 'PUT', initial.body)).status, 401);
    assert.equal((await request('/api/content', 'PUT', initial.body, { 'x-csrf-token': 'wrong' })).status, 403);
    assert.equal((await request('/api/login', 'POST', { username: 'tester', password: 'wrong' })).status, 401);
    assert.equal((await request('/api/login', 'POST', { username: 'tester', password: 'synthetic-test-password' }, { 'x-csrf-token': 'wrong' })).status, 403);
    assert.equal((await request('/api/login', 'POST', { username: 'tester', password: 'synthetic-test-password' }, { origin: 'http://evil.localhost:5173' })).status, 403);

    const oldCookie = cookie;
    const login = await request('/api/login', 'POST', { username: 'tester', password: 'synthetic-test-password' }, { 'cf-connecting-ip': '10.0.0.1' });
    assert.equal(login.status, 200);
    assert.equal(login.body.authenticated, true);
    assert.equal(login.body.role, 'super_admin');
    assert.equal(login.body.username, 'tester');
    assert.notEqual(cookie, oldCookie);
    csrf = login.body.csrfToken;

    async function multipart(bytes, type, name = 'image') {
      const form = new FormData();
      form.append(name, new Blob([bytes], { type }), 'fixture');
      return fetch(`${base}/api/upload`, { method: 'POST', headers: { origin, cookie, 'x-csrf-token': csrf }, body: form });
    }

    const png = await sharp({ create: { width: 2, height: 2, channels: 3, background: 'red' } }).png().toBuffer();
    const uploaded = await multipart(png, 'image/png');
    assert.equal(uploaded.status, 201);
    const { url } = await uploaded.json();
    assert.match(url, /^\/uploads\/[a-f0-9]{64}\.png$/);
    const served = await fetch(base + url);
    assert.equal(served.status, 200);
    assert.equal(served.headers.get('content-type'), 'image/png');
    assert.equal(served.headers.get('x-content-type-options'), 'nosniff');
    assert.equal((await sharp(Buffer.from(await served.arrayBuffer())).metadata()).width, 2);

    for (const format of ['jpeg', 'webp']) {
      const image = await sharp({ create: { width: 2, height: 2, channels: 3, background: 'blue' } }).toFormat(format).toBuffer();
      assert.equal((await multipart(image, `image/${format}`)).status, 201, format);
    }
    assert.equal((await multipart(Buffer.from('not an image'), 'image/png')).status, 422);
    assert.equal((await multipart(png, 'image/svg+xml')).status, 422);
    assert.equal((await multipart(png, 'image/png', 'wrong')).status, 422);
    assert.equal((await multipart(Buffer.alloc(5 * 1024 * 1024 + 1), 'image/png')).status, 413);
    assert.equal((await multipart(png, 'image/png', 'image') && await (async () => {
      const form = new FormData(); form.append('image', new Blob([png], { type: 'image/png' }), 'x');
      return fetch(`${base}/api/upload`, { method: 'POST', headers: { origin, cookie, 'x-csrf-token': 'wrong' }, body: form });
    })()).status, 403);
    assert.equal((await fetch(base + '/uploads/%2e%2e/secret')).status, 404);

    const invalid = structuredClone(initial.body);
    invalid.showcase.push({ id: 'x', image: '/uploads/../../secret', year: '2026', idText: { title: '', caption: '' }, enText: { title: '', caption: '' } });
    assert.equal((await request('/api/content', 'PUT', invalid, { 'if-match': version })).status, 422);
    const badEmail = structuredClone(initial.body);
    badEmail.contactEmail = 'bukan-email';
    assert.equal((await request('/api/content', 'PUT', badEmail, { 'if-match': version })).status, 422);

    const next = structuredClone(initial.body);
    next.id.heroTitle = 'Saved';
    next.contactEmail = 'kontak@sambung.test';
    const saved = await request('/api/content', 'PUT', next, { 'if-match': version });
    assert.equal(saved.status, 200);
    const savedVersion = saved.headers.get('etag');
    assert.notEqual(savedVersion, version);
    assert.equal((await request('/api/content')).body.id.heroTitle, 'Saved');
    assert.equal((await request('/api/content')).body.contactEmail, 'kontak@sambung.test');
    assert.equal((await request('/api/content', 'PUT', next, { 'if-match': version })).status, 412);
    assert.equal((await request('/api/content', 'PUT', next)).status, 428);

    const current = await request('/api/content');
    const etag = current.headers.get('etag');
    const first = structuredClone(current.body); first.id.heroTitle = 'Editor A';
    const second = structuredClone(current.body); second.id.heroTitle = 'Editor B';
    const results = await Promise.all([first, second].map((content) => request('/api/content', 'PUT', content, { 'if-match': etag })));
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 412]);
    assert.ok(['Editor A', 'Editor B'].includes((await request('/api/content')).body.id.heroTitle));

    // showcase item with uploaded image and bilingual description
    const latest = await request('/api/content');
    const withShowcase = structuredClone(latest.body);
    withShowcase.showcase.push({ id: 'proyek-demo', image: url, year: '2026', idText: { title: 'Proyek demo', caption: 'Deskripsi demo' }, enText: { title: 'Demo project', caption: 'Demo description' }, stack: ['Laravel', 'MySQL'] });
    const showcasePut = await request('/api/content', 'PUT', withShowcase, { 'if-match': latest.headers.get('etag') });
    if (showcasePut.status !== 200) { assert.equal(showcasePut.status, 200, serverLog); }
    const publicAfter = await request('/api/content');
    assert.equal(publicAfter.body.showcase.length, 1);
    assert.equal(publicAfter.body.showcase[0].image, url);
    assert.equal(publicAfter.body.showcase[0].enText.caption, 'Demo description');
    assert.deepEqual(publicAfter.body.showcase[0].stack, ['Laravel', 'MySQL']);
    const badStack = structuredClone(publicAfter.body);
    badStack.showcase[0].stack = ['x'.repeat(41)];
    assert.equal((await request('/api/content', 'PUT', badStack, { 'if-match': publicAfter.headers.get('etag') })).status, 422);
    const withDetails = structuredClone(publicAfter.body);
    Object.assign(withDetails.showcase[0], {
      url: 'https://example.com/proyek',
      gallery: [url, url],
      idText: { ...withDetails.showcase[0].idText, description: 'Deskripsi panjang proyek' },
      enText: { ...withDetails.showcase[0].enText, description: 'Long project description' },
    });
    withDetails.id.metaTitle = 'Meta title kustom';
    withDetails.id.metaDescription = 'Deskripsi meta dari CMS.';
    withDetails.id.faqTitle = 'FAQ Kustom';
    withDetails.id.faq = [{ q: 'Pertanyaan uji?', a: 'Jawaban uji.' }];
    withDetails.en.metaTitle = 'Custom meta title';
    withDetails.en.faq = [{ q: 'Test question?', a: 'Test answer.' }];
    const detailSave = await request('/api/content', 'PUT', withDetails, { 'if-match': publicAfter.headers.get('etag') });
    assert.equal(detailSave.status, 200);
    const detailPublic = await request('/api/content');
    assert.equal(detailPublic.body.showcase[0].idText.description, 'Deskripsi panjang proyek');
    assert.equal(detailPublic.body.showcase[0].url, 'https://example.com/proyek');
    assert.equal(detailPublic.body.showcase[0].gallery.length, 2);
    assert.equal(detailPublic.body.id.metaTitle, 'Meta title kustom');
    assert.equal(detailPublic.body.id.faq[0].q, 'Pertanyaan uji?');
    const badFaq = structuredClone(detailPublic.body);
    badFaq.en.faq = [{ q: '', a: 'Jawaban tanpa pertanyaan' }];
    assert.equal((await request('/api/content', 'PUT', badFaq, { 'if-match': detailPublic.headers.get('etag') })).status, 422);
    const badMeta = structuredClone(detailPublic.body);
    badMeta.en.metaTitle = 'x'.repeat(121);
    assert.equal((await request('/api/content', 'PUT', badMeta, { 'if-match': detailPublic.headers.get('etag') })).status, 422);
    const badUrl = structuredClone(detailPublic.body);
    badUrl.showcase[0].url = 'javascript:alert(1)';
    assert.equal((await request('/api/content', 'PUT', badUrl, { 'if-match': detailPublic.headers.get('etag') })).status, 422);
    const badGallery = structuredClone(detailPublic.body);
    badGallery.showcase[0].gallery = ['/etc/passwd'];
    assert.equal((await request('/api/content', 'PUT', badGallery, { 'if-match': detailPublic.headers.get('etag') })).status, 422);
    const badDescription = structuredClone(detailPublic.body);
    badDescription.showcase[0].enText.description = 'x'.repeat(4001);
    assert.equal((await request('/api/content', 'PUT', badDescription, { 'if-match': detailPublic.headers.get('etag') })).status, 422);

    // super_admin account management
    const users = await request('/api/users');
    assert.equal(users.status, 200);
    assert.ok(users.body.users.some((u) => u.username === 'tester' && u.role === 'super_admin'));
    assert.equal((await request('/api/users', 'POST', { username: 'editor1', password: 'short', role: 'editor' })).status, 422);
    assert.equal((await request('/api/users', 'POST', { username: 'editor1', password: 'editor-password-123', role: 'owner' })).status, 422);
    assert.equal((await request('/api/users', 'POST', { username: 'editor1', password: 'editor-password-123', role: 'editor' })).status, 201);
    assert.equal((await request('/api/users', 'POST', { username: 'editor1', password: 'editor-password-123', role: 'editor' })).status, 409);
    assert.equal((await request('/api/logout', 'POST')).status, 200);

    // editor login: can edit + upload, cannot manage users
    cookie = ''; csrf = '';
    const esess = await request('/api/session'); csrf = esess.body.csrfToken;
    const elogin = await request('/api/login', 'POST', { username: 'editor1', password: 'editor-password-123' }, { 'cf-connecting-ip': '10.0.0.2' });
    assert.equal(elogin.status, 200);
    assert.equal(elogin.body.role, 'editor');
    csrf = elogin.body.csrfToken;
    assert.equal((await request('/api/users')).status, 403);
    assert.equal((await request('/api/users', 'POST', { username: 'x2', password: 'x-password-1234', role: 'editor' })).status, 403);
    const econtent = await request('/api/content');
    const edited = structuredClone(econtent.body);
    edited.en.heroTitle = 'Edited by editor';
    assert.equal((await request('/api/content', 'PUT', edited, { 'if-match': econtent.headers.get('etag') })).status, 200);
    assert.equal((await multipart(png, 'image/png')).status, 201);
    assert.equal((await request('/api/logout', 'POST')).status, 200);
    assert.equal((await request('/api/content', 'PUT', current.body, { 'if-match': etag })).status, 403);
  });
} finally {
  child.kill();
  await once(child, 'exit').catch(() => {});
  for (const table of ['site_content', 'site_assets', 'cms_sessions', 'cms_login_attempts', 'cms_users']) await conn.execute(`DELETE FROM ${table}`).catch(() => {});
}
