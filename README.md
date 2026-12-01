# GM Marketing Dashboard

Multi-brand marketing ops SPA for:

1. **Grand Strand Digital**
2. **Capitol CoDesign** (agency-first; legal AI as a service line)
3. **Web Palm Beaches**
4. **Tech Palm Beaches**

Shared module layout (Overview · Creatives · Campaigns · Claims) with per-brand CSS variable themes. Creative status and claim checks persist in **browser localStorage only** (no durable server filesystem). Brand + module also sync to the URL (`?brand=tpb&module=creatives`) for deep links and browser back; short aliases: `gsd`, `capitol`, `wpb`, `tpb`.

**Repo:** https://github.com/oaklandunited/gm-marketing-dashboard

## Stack

- Vite + React + TypeScript SPA
- Express `server.js` serves `dist` with SPA fallback
- Node `>=20`, npm, root `package.json` + `package-lock.json`

## Scripts

| Script | Purpose |
|--------|---------|
| `npm run dev` | Vite dev server |
| `npm run build` | Typecheck + production build → `dist/` |
| `npm start` | `node server.js` — serves `dist` on `PORT` |

## Local verify

```bash
npm ci
npm run build
PORT=3000 npm start
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:3000/
```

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
| Environment variables | `PORT` (injected by SiteGround) |

## Environment

See `.env.example`. Runtime needs only `PORT` (defaults to `3000`). No database. No WebSockets or cron.

## DEPLOY HANDOVER

- **Node:** `>=20` (tested on 22)
- **Package manager:** npm (`package-lock.json` committed)
- **Build:** `npm run build`
- **Start:** `node server.js` via `npm start`
- **Listen:** `process.env.PORT || 3000` on `0.0.0.0`
- **Required env:** `PORT` (optional locally; SiteGround provides it)
- **Database:** none
- **User data:** localStorage in the browser only
- **Post-deploy smoke:** open `/` — brand switcher + Overview should render; switch brands and confirm theme/modules update; try `/?brand=tpb&module=creatives` and browser back

## Seed sources

Brand briefs and creative packs from the Project library were compiled into `src/data/`.
