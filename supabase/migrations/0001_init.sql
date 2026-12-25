-- Blue Karma booking engine — Phase 2 schema
-- Run this in the Supabase SQL editor (or `supabase db push`) once per project.
--
-- Design notes
-- * restaurants / dining_areas / dining_slots describe the venues and are
--   publicly readable (anon SELECT) so the booking UI can render them.
-- * guests and bookings hold personal data. The public (anon) key can NOT read
--   them. Guests book through the SECURITY DEFINER function create_booking(),
--   which inserts on their behalf without exposing the tables.
-- * Availability is read through get_taken_slots(), which returns only the
--   (area, time) pairs already booked — never any guest details.
-- * Staff read/edit (the extranet) is gated on an authenticated session; those
--   policies are in place now and Supabase Auth is wired in Phase 2b.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------------
create table if not exists public.restaurants (
  id               text primary key,          -- slug, e.g. 'hiiragi'
  name             text not null,
  display_name     text not null,
  cuisine          text not null,
  location         text not null,
  tagline          text,
  reference_prefix text not null,
  sort_order       int  not null default 0,
  created_at       timestamptz not null default now()
);

create table if not exists public.dining_areas (
  id            uuid primary key default gen_random_uuid(),
  restaurant_id text not null references public.restaurants(id) on delete cascade,
  area          text not null,                -- 'Sushi counter'
  service       text not null,                -- 'Omakase seating'
  note          text,
  capacity      int  not null default 1,
  sort_order    int  not null default 0,
  unique (restaurant_id, area)
);

create table if not exists public.dining_slots (
  id         uuid primary key default gen_random_uuid(),
  area_id    uuid not null references public.dining_areas(id) on delete cascade,
  time       text not null,                   -- '18:00'
  offer      text,
  sort_order int  not null default 0,
  unique (area_id, time)
);

create table if not exists public.guests (
  id         uuid primary key default gen_random_uuid(),
  full_name  text not null,
  email      text not null,
  phone      text not null,
  requests   text,
  created_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id            uuid primary key default gen_random_uuid(),
  reference     text not null unique,
  restaurant_id text not null references public.restaurants(id),
  area_name     text not null,                -- denormalized 'Sushi counter'
  area_label    text not null,                -- 'Omakase seating · Sushi counter'
  kind          text not null default 'Reservation',
  booking_date  date not null,
  booking_time  text not null,
  party_size    int  not null check (party_size between 1 and 20),
  guest_id      uuid not null references public.guests(id) on delete cascade,
  status        text not null default 'confirmed'
                 check (status in ('confirmed', 'seated', 'pending', 'cancelled')),
  created_at    timestamptz not null default now()
);

create index if not exists bookings_restaurant_date_idx
  on public.bookings (restaurant_id, booking_date);
create index if not exists dining_areas_restaurant_idx
  on public.dining_areas (restaurant_id);

-- ---------------------------------------------------------------------------
-- Row-Level Security
-- ---------------------------------------------------------------------------
alter table public.restaurants  enable row level security;
alter table public.dining_areas enable row level security;
alter table public.dining_slots enable row level security;
alter table public.guests       enable row level security;
alter table public.bookings     enable row level security;

-- Venue reference data is world-readable.
drop policy if exists "read restaurants"  on public.restaurants;
drop policy if exists "read dining_areas" on public.dining_areas;
drop policy if exists "read dining_slots" on public.dining_slots;
create policy "read restaurants"  on public.restaurants  for select to anon, authenticated using (true);
create policy "read dining_areas" on public.dining_areas for select to anon, authenticated using (true);
create policy "read dining_slots" on public.dining_slots for select to anon, authenticated using (true);

-- Guests + bookings: no anon access at all. Staff (any signed-in user, for now)
-- may read and update. Writes by guests go through create_booking() below.
drop policy if exists "staff read guests"    on public.guests;
drop policy if exists "staff read bookings"  on public.bookings;
drop policy if exists "staff write bookings" on public.bookings;
create policy "staff read guests"    on public.guests   for select to authenticated using (true);
create policy "staff read bookings"  on public.bookings for select to authenticated using (true);
create policy "staff write bookings" on public.bookings for update to authenticated using (true) with check (true);

-- Table privileges. RLS (above) still filters rows on top of these grants.
-- The public (anon) role gets no access to guests/bookings — guests book only
-- through create_booking(). Staff (authenticated) can read them for the extranet.
grant usage on schema public to anon, authenticated;
grant select on public.restaurants, public.dining_areas, public.dining_slots to anon, authenticated;
grant select on public.guests to authenticated;
grant select, update on public.bookings to authenticated;

-- ---------------------------------------------------------------------------
-- Functions (SECURITY DEFINER — run with the owner's rights, bypassing RLS)
-- ---------------------------------------------------------------------------

-- Availability: the (area, time) pairs already taken for a restaurant + date.
-- Returns no guest data, so it is safe to expose to the anon key.
create or replace function public.get_taken_slots(p_restaurant text, p_date date)
returns table (area_name text, booking_time text)
language sql
security definer
set search_path = public
as $$
  select b.area_name, b.booking_time
  from public.bookings b
  where b.restaurant_id = p_restaurant
    and b.booking_date = p_date
    and b.status <> 'cancelled';
$$;

-- Create a booking: inserts the guest and the booking atomically and returns
-- the generated reference. The anon key may call this but cannot read the
-- underlying tables.
create or replace function public.create_booking(
  p_restaurant text,
  p_prefix     text,
  p_area_name  text,
  p_area_label text,
  p_kind       text,
  p_date       date,
  p_time       text,
  p_party      int,
  p_full_name  text,
  p_email      text,
  p_phone      text,
  p_requests   text
)
returns table (reference text, booking_id uuid, booking_date date, booking_time text)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_guest_id uuid;
  v_ref      text;
  v_id       uuid;
begin
  if not exists (select 1 from public.restaurants r where r.id = p_restaurant) then
    raise exception 'Unknown restaurant %', p_restaurant using errcode = '22023';
  end if;
  if p_party < 1 or p_party > 20 then
    raise exception 'Party size must be between 1 and 20' using errcode = '22023';
  end if;
  if coalesce(btrim(p_full_name), '') = '' or coalesce(btrim(p_email), '') = '' then
    raise exception 'Guest name and email are required' using errcode = '22023';
  end if;

  insert into public.guests (full_name, email, phone, requests)
  values (btrim(p_full_name), btrim(p_email), btrim(p_phone), nullif(btrim(p_requests), ''))
  returning id into v_guest_id;

  v_ref := upper(coalesce(nullif(btrim(p_prefix), ''), left(p_restaurant, 3)))
           || '-' || to_char(now(), 'YYMMDD')
           || '-' || lpad((floor(random() * 10000))::int::text, 4, '0');

  insert into public.bookings
    (reference, restaurant_id, area_name, area_label, kind,
     booking_date, booking_time, party_size, guest_id)
  values
    (v_ref, p_restaurant, p_area_name, p_area_label, coalesce(nullif(p_kind, ''), 'Reservation'),
     p_date, p_time, p_party, v_guest_id)
  returning id into v_id;

  return query select v_ref, v_id, p_date, p_time;
end;
$$;

-- Lock down and re-grant the functions explicitly.
revoke all on function public.get_taken_slots(text, date) from public;
revoke all on function public.create_booking(text, text, text, text, text, date, text, int, text, text, text, text) from public;
grant execute on function public.get_taken_slots(text, date) to anon, authenticated;
grant execute on function public.create_booking(text, text, text, text, text, date, text, int, text, text, text, text) to anon, authenticated;
