# GM Marketing Dashboard

Multi-brand marketing ops SPA for:

1. **Grand Strand Digital**
2. **Capitol CoDesign** (agency-first; legal AI as a service line)
3. **Web Palm Beaches**
4. **Tech Palm Beaches**

Shared module layout (Overview · Creatives · Campaigns · Claims · **Profile**) with per-brand CSS variable themes. Creative status, claim checks, and business-profile **drafts** persist in **browser localStorage only** (no durable server filesystem). Brand + module also sync to the URL (`?brand=tpb&module=profile`) for deep links and browser back; short aliases: `gsd`, `capitol`, `wpb`, `tpb`.

**Business profile:** edit NAP, GBP URL, awards, permissioned reviews, and client names per brand, then **Publish to site** opens a GitHub PR that updates `data/business-profile.json` on that brand’s site repo (values stay in served HTML/schema via a later per-site template PR — not a client fetch).

**Repo:** https://github.com/oaklandunited/gm-marketing-dashboard

## Stack

- Vite + React + TypeScript SPA
- Express `server.js` serves `dist` with SPA fallback + `/api/business-profile/*`
- Node `>=20`, npm, root `package.json` + `package-lock.json`

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Vite dev server (proxies `/api` → `:3000`) |
| `npm run build` | Typecheck + production build → `dist/` |
| `npm start` | `node server.js` — API + `dist` on `PORT` |
| `npm test` | Node test runner for shared profile/publish helpers |
| `npm run preview` | Vite preview of `dist` |

## Local verify

```bash
npm ci
npm test
npm run build
PORT=3000 npm start
```

In a **second terminal** (while the server stays up):

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/
curl -s http://127.0.0.1:3000/api/health
```

For publish locally, set both `GITHUB_TOKEN` and `DASHBOARD_PUBLISH_SECRET` before `npm start`. Run Vite (`npm run dev`) in another terminal if you want HMR; keep `npm start` up for the API proxy target.

## SiteGround settings (Site Tools → Node.js → Deployment Options)

| Setting | Value |
|---------|--------|
| Framework preset | Custom / Node.js |
| Branch | `main` |
| Node version | 20+ (22 OK) |
| Package manager | npm |
| Build command | `npm run build` |
| Start command | `npm start` (runs `node server.js`) |
| Output directory | `dist` (build artifact; Express serves it) |
| Environment variables | `PORT` (injected) · `GITHUB_TOKEN` · `DASHBOARD_PUBLISH_SECRET` · optional repo overrides |

## Environment

See `.env.example`.

| Variable | Required | Purpose |
|----------|----------|---------|
| `PORT` | SiteGround provides | Listen port |
| `GITHUB_TOKEN` | For Publish to site | GitHub API PAT |
| `DASHBOARD_PUBLISH_SECRET` | For Publish to site | Shared secret; UI sends `X-Publish-Secret` (fail closed if unset) |
| `GITHUB_REPO_*` | Optional | Override site `owner/name` |
| `GITHUB_DEFAULT_BRANCH` | Optional | Default `main` |

Never commit secrets. Auth stays founder-URL access (no login UI); publish is server-side only and requires both env vars.

## DEPLOY HANDOVER

- **Node:** `>=20` (tested on 22)
- **Package manager:** npm (`package-lock.json` committed)
- **Build:** `npm run build`
- **Start:** `node server.js` via `npm start`
- **Listen:** `process.env.PORT || 3000` on `0.0.0.0`
- **Required env:** `PORT` (optional locally); for Profile publish: `GITHUB_TOKEN` **and** `DASHBOARD_PUBLISH_SECRET`
- **Database:** none
- **User data:** localStorage drafts in the browser (per-brand keys); published facts live in each site repo’s `data/business-profile.json` via PR
- **Post-deploy smoke:** open `/` — brand switcher + Overview; `/?brand=wpb&module=profile` — profile form; `GET /api/health` shows `publishReady: true` when both publish env vars are set

## Seed sources

Brand briefs and creative packs from the Project library were compiled into `src/data/`. Business profile seeds use known public contact/geo from those briefs; GBP, street confirmation, awards, reviews, and client permissions are owner-filled.
