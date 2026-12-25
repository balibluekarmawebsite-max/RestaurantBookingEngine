# Blue Karma — Restaurant Booking Engine

A guest-facing table reservation experience for Blue Karma, with a glassy soft‑luxury
UI on the Blue Karma brand palette. This repository is the owned, independent codebase
(decoupled from Lovable).

## Architecture

| Layer | Technology | Where it runs |
|-------|-----------|---------------|
| App / UI | TanStack Start (React 19 + TypeScript, SSR) | **Bluehost VPS** (Node, via Nitro `node-server`) |
| Styling | Tailwind CSS v4 + shadcn/ui | — |
| Database / Auth | **Supabase** (Postgres, Auth, RLS) | Supabase cloud |

The app runs as a single lightweight Node process on the Bluehost VPS. Supabase holds
all data, so the server itself stays small. The Bluehost VPS is otherwise unaffected.

> **Status:** Phase 2 — three branded restaurants (hub → per‑restaurant booking →
> per‑restaurant staff extranet) with the Supabase database wired in. When a Supabase
> project is connected (see `docs/phase2-supabase.md`), reservations are saved for real;
> without it, the app stays in demo mode. Staff sign‑in for the extranet is Phase 2b.

## Requirements

- Node.js 20+ (the VPS and local dev)
- npm

## Local development

```bash
npm install
npm run dev
```

Open the printed local URL (default http://localhost:3000).

## Production build (what the VPS runs)

```bash
npm run build      # emits .output/ (Nitro node-server)
npm start          # runs: node .output/server/index.mjs  (listens on $PORT, default 3000)
```

On the Bluehost VPS, `npm start` is kept alive by a process manager (PM2) and sits behind
an Apache/nginx reverse proxy with SSL. See `docs/deploy-bluehost-vps.md` for the full
deployment guide.

## Project layout

```
src/
  routes/           TanStack Start routes (__root.tsx, index.tsx)
  components/ui/     shadcn/ui components
  lib/
    booking-demo.ts  sample availability + validation (placeholder data)
    error-*.ts       SSR error handling
  styles.css         Blue Karma glassy-luxury design system (Tailwind v4 tokens)
  server.ts          SSR server entry (error wrapper)
  start.ts           TanStack Start instance (middleware)
vite.config.ts       Owned config, targets Node (nitro node-server)
```

## Roadmap

1. **Phase 1 — Redesigned guest UI** ✅: owned scaffold, glassy‑luxury redesign, demo data.
2. **Phase 2 — Supabase database + live bookings** ✅: multi‑restaurant structure, schema,
   Row‑Level Security, seed data, and reservations saved via the database (demo‑mode fallback).
   Setup: `docs/phase2-supabase.md`.
3. **Phase 2b — Staff extranet (live)**: Supabase Auth sign‑in + per‑restaurant admin reading
   and managing real reservations.
4. **Phase 3 — Email & polish**: confirmation email, richer availability, validation, states.
5. **Phase 4 — Brand finish**: licensed Gotham webfont, real per‑restaurant content and photos.
6. **Phase 5 — Go live**: `book.bluekarmasecrets.com`, SEO, analytics.
