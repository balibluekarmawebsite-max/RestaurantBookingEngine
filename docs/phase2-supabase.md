# Phase 2 — Connect Supabase (database + live reservations)

This guide turns the booking prototype into a real system: reservations are
saved to your own Supabase database. It's written to be followed step by step —
no prior database experience needed.

## What you get

- A Postgres database with your three restaurants, their dining areas and slots.
- Guests who book have their reservation **saved** (name, contact, table, time).
- Each booking gets a reference code (e.g. `HIR-261225-0423`).
- A time already booked shows as **Unavailable** so it can't be double-booked.
- Guest data is private: the public website key can create a booking but cannot
  read anyone's details back. (Staff reading — the extranet — comes in Phase 2b
  with sign-in.)

Until you connect Supabase, the app keeps working in **demo mode** (nothing is
saved), so there's no rush and nothing breaks.

## Step 1 — Create a Supabase project

1. Go to <https://supabase.com> and sign in (free tier is fine to start).
2. Click **New project**. Give it a name (e.g. `blue-karma-booking`), set a
   strong database password (save it somewhere safe), pick the region closest to
   Bali (e.g. Singapore), and create it. It takes a minute to provision.

## Step 2 — Create the tables

1. In your project, open **SQL Editor** (left sidebar) → **New query**.
2. Open `supabase/migrations/0001_init.sql` from this repo, copy its whole
   contents into the editor, and click **Run**. You should see "Success".
3. Open a new query, paste the contents of `supabase/seed.sql`, and **Run** it.
   This fills in the three restaurants, their areas and slot times.

> Prefer the command line? With the [Supabase CLI](https://supabase.com/docs/guides/cli):
> `supabase link --project-ref <ref>` then `supabase db push`, and run the seed
> with `psql` or the SQL editor.

## Step 3 — Get your keys

1. Open **Project Settings** (gear icon) → **API**.
2. Copy two values:
   - **Project URL** — looks like `https://abcdxyz.supabase.co`
   - **anon public** key — a long string under "Project API keys"
3. The **service_role** key on that page is a secret — do **not** use it here and
   never commit it.

## Step 4 — Add the keys to the app

Create a file named `.env` in the project root (copy `.env.example`) and fill in:

```
VITE_SUPABASE_URL=https://abcdxyz.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-public-key
```

`.env` is git-ignored, so your keys are never committed. On the Bluehost VPS,
set the same two variables in the app's environment (e.g. in the PM2 ecosystem
file or the shell that starts the app) — see `docs/deploy-bluehost-vps.md`.

## Step 5 — Run it

```bash
npm run build
npm start
```

Open a restaurant, pick a time, and complete a booking. The confirmation now says
"Reservation received" with a real reference. Check it landed: in Supabase, open
**Table Editor → bookings** and you'll see the row (and the guest in **guests**).

## How it's wired (for reference)

- `src/lib/supabase.ts` — creates the client from the two env vars; if they're
  absent, the app stays in demo mode.
- `src/lib/bookings.ts` — `createBooking()` and `getTakenSlots()`; both fall back
  to demo behavior when Supabase isn't configured.
- Writes go through two `SECURITY DEFINER` database functions
  (`create_booking`, `get_taken_slots`) so the public key never touches the
  `guests` or `bookings` tables directly. See the comments in
  `supabase/migrations/0001_init.sql`.

## Next (Phase 2b)

- Staff sign-in (Supabase Auth) so the per-restaurant extranet shows live
  reservations and lets the team confirm, seat or cancel them.
- Per-restaurant staff accounts and tighter Row-Level Security.
