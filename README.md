# Meridian News — Editorial Portal & Cloudflare Workers + D1 Backend

**Scope:** Multi-page high-contrast digital newsroom (`Read`, `World`, `Tech & AI`, `Markets`, `Climate`, `About Us`) powered by Cloudflare Workers Static Assets + D1 SQLite.

---

## Project Structure

- `public/` — Static frontend assets (`index.html`, `world.html`, `tech-ai.html`, `markets.html`, `climate.html`, `about.html`, `styles.css`, `data.js`, `app.js`)
- `src/index.ts` — Cloudflare Worker API & Static Assets entrypoint
- `migrations/` — D1 SQLite schema (`0001_init.sql`) and seed data (`0002_seed.sql`)
- `wrangler.jsonc` — Workers configuration (`ASSETS` + `DB` D1 binding + Workers Logs & Traces observability)

## API Endpoints

- `GET /api/health` — Database health check & story count
- `GET /api/stories?section=&topic=&desk=&q=` — Query stories from D1
- `GET /api/stories/:id` — Fetch story and increment read count
- `POST /api/stories/:id/view` — Increment story read counter
- `GET /api/desks` — List newsroom desks & follower counts
- `POST /api/desks/:id/follow` — Persist follow/unfollow updates in D1
- `GET /api/about` — Newsroom story count & trivia facts
- `GET /api/facts/random` — Random newsroom trivia fact
- `POST /api/tips` — Submit a news tip to D1

## Local Development

```bash
npm install
npm run db:migrate:local
npm run dev
```

## Deploy to Cloudflare

```bash
npm run db:migrate:remote
npm run deploy
```
