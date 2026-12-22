# Sambung

Company profile site and CMS in one project.

- `/` public site (React 19 + Vite 8, plain CSS, shadcn/ui in admin)
- `/admin` CMS, login required
- `/api/*` backend API, `/uploads/*` uploaded images

## Stack

| Layer | Choice |
| --- | --- |
| Frontend | React 19, Vite 8, plain CSS |
| Backend | Web-standard fetch handler (`server/app.js`) |
| Runtime | Cloudflare Pages Functions in production, Node 22 locally |
| Database | TiDB Cloud Serverless via `@tidbcloud/serverless` (HTTP) |

The same handler runs locally and on Cloudflare, so behaviour matches.

## Local setup

1. Copy `.env.example` to `.env`, fill `DB_*` from TiDB Cloud, set `CMS_USERNAME` and `CMS_PASSWORD` (12+ characters).
2. `npm install`
3. `npm run migrate` creates the database (if missing) and tables from `server/schema.sql`.
4. Run both servers:
   - `npm run cms` (API on http://localhost:8787)
   - `npm run dev` (site on http://localhost:5173)
5. Open http://localhost:5173/admin and log in.

`npm run test:cms` runs API tests against a separate `<DB_DATABASE>_test` database.

## API

| Method | Path | Auth |
| --- | --- | --- |
| GET | `/api/content` | public, returns `ETag` |
| GET | `/api/session` | public, sets cookie, returns `csrfToken` |
| POST | `/api/login` | CSRF |
| POST | `/api/logout` | CSRF |
| POST | `/api/upload` | session + CSRF, multipart field `image`, PNG/JPEG/WebP max 5 MB |
| PUT | `/api/content` | session + CSRF + `If-Match: <etag>`, `428` if missing, `412` if stale |
| GET | `/api/users` | session, `super_admin` only: list accounts (no hashes) |
| POST | `/api/users` | session + CSRF, `super_admin` only: `{username,password,role}`, role `editor` or `super_admin` |
| GET | `/uploads/<sha256>.<ext>` | public |

## Showcase & project detail

- The homepage Showcase uses stacked editorial spreads: each CMS item alternates a large project cover plate with a spec panel (year, counter, caption, stack, `Lihat detail proyek`), with generous spacing and scroll-reveal animation. No carousel/autoplay.
- Page pacing uses Lenis smooth scrolling (disabled in CMS preview and reduced motion), sticky services intro with active-row tracking, a service marquee ticker, and IntersectionObserver fade-up reveals.
- The homepage header is a plain fixed brand + hamburger that opens a full-screen menu (links, language, contact). The hero shows a centered title over the interactive MicroSlats WebGL background (no logo/description); pointer interaction is disabled inside CMS preview iframes and the intro animation is disabled.
- CMS item fields: cover image, year, bilingual short caption, bilingual long description, optional live URL, stack, and gallery.
- `/showcase/<id>` is a public SPA detail page (static assets SPA fallback, data from `/api/content`) with full long description, stack, optional website button, cover image, and gallery of full website photos.
- Design direction, references, and layout notes live in `DESIGN.md` and `design-references.md`.
- CMS **Showcase** fields per project: main image (crop 16:10), gallery up to 12 photos (crop 16:10), year, optional website URL, stack, and Indonesian/English title, short caption, long description (max 4000 chars).
- Content validation allows optional `url`, `gallery`, and `idText`/`enText.description` while staying backward compatible with older saved items.

## Accounts

- `npm run migrate` seeds a `super_admin` from `CMS_USERNAME` and `CMS_PASSWORD` when that username does not exist yet.
- Log in at `/admin`. Super admin sees the "Akun CMS" section and can create more accounts (role editor or super admin).
- Editors can edit content, add showcase items and upload images, but get `403` on `/api/users`.
- CMS sections: Hero, Layanan, Showcase (cover, gallery up to 12, long description ID/EN, optional URL, stack), SEO & FAQ (meta title/description, FAQ title and items).
- Passwords hashed with PBKDF2-SHA256 (100k iterations). Sessions live in TiDB.

## Cloudflare (Worker with static assets)

The site ships as one Cloudflare Worker: `dist/` static files plus `worker/index.js`, which hands `/api/*` and `/uploads/*` to `server/app.js`.

1. Connect the repo to Cloudflare (Workers Builds). Build command `npm run build`, deploy command `npx wrangler deploy`.
2. Add variables and secrets on the Worker `sambung` (Settings > Variables and Secrets):
   `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`, `CMS_USERNAME`, `CMS_PASSWORD`.
3. Optional plain variable `ALLOWED_ORIGINS` (comma separated). Leave empty to accept only the site's own origin.
4. Deploy with `npm run deploy` or let the Git integration run `npx wrangler deploy`.

CLI secrets:

```
npx wrangler secret put DB_PASSWORD
```

Do not run `wrangler pages deploy` against this config; `wrangler.toml` now uses `main` and `[assets]`.

## CI/CD (GitHub Actions)

`.github/workflows/deploy.yml` runs on push and PR to `main`:

1. `npm ci`, `npm run build`, compile Pages Functions, and run CMS tests when DB secrets exist.
2. On push to `main`, deploy `dist` to Cloudflare Pages project `sambung`.

Add repository secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, plus the same
`DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE` used by the CMS.

## AI and search discovery

- `/robots.txt` allows search and AI crawlers, blocks `/admin`.
- `/llms.txt` summarises the site for language models.
- `index.html` carries description, Open Graph, Twitter tags, JSON-LD (`ProfessionalService`, `WebSite`), and a `<noscript>` fallback.

## Limits

- Image checks verify signature, container structure and dimensions; pixels are not decoded on Workers.
- Login attempts and sessions are stored in TiDB, so they survive restarts and work across instances.
- Single admin account from environment variables. No roles or audit log yet.
- Uploaded files live in TiDB (`site_assets`, 200 MB cap). For larger media move to object storage.
