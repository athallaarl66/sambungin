// Local Node adapter for the same handler used by Cloudflare Pages Functions.
// Run: node --env-file=.env server/index.js
import http from 'node:http';
import { handle } from './app.js';

const env = process.env;
if (!env.CMS_USERNAME || !env.CMS_PASSWORD || env.CMS_PASSWORD.length < 12) throw new Error('CMS_USERNAME and CMS_PASSWORD (at least 12 characters) are required');
const port = Number(env.CMS_PORT || 8787);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid CMS_PORT');
const MAX_BODY = 6 * 1024 * 1024;

const server = http.createServer(async (req, res) => {
  try {
    const chunks = []; let size = 0;
    for await (const chunk of req) {
      size += chunk.length;
      if (size > MAX_BODY) { res.writeHead(413, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ error: 'TOO_LARGE' })); return; }
      chunks.push(chunk);
    }
    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) if (value !== undefined) headers.set(key, Array.isArray(value) ? value.join(', ') : value);
    const request = new Request(`http://${req.headers.host || `localhost:${port}`}${req.url}`, {
      method: req.method,
      headers,
      body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks),
    });
    const response = await handle(request, env);
    res.writeHead(response.status, Object.fromEntries(response.headers));
    res.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(error);
    if (!res.headersSent) { res.writeHead(500, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ error: 'SERVER_ERROR' })); }
  }
});
server.listen(port, '127.0.0.1', () => console.log(`CMS API listening on http://localhost:${port}`));
