-- Blue Karma booking engine — Phase 2 seed data
-- Run after 0001_init.sql. Safe to re-run (idempotent via ON CONFLICT).
-- Mirrors src/lib/restaurants.ts so the database describes the same venues.

-- Restaurants ---------------------------------------------------------------
insert into public.restaurants (id, name, display_name, cuisine, location, tagline, reference_prefix, sort_order)
values
  ('hiiragi',  'Hiiragi',  'Hiiragi Restaurant',          'Japanese dining', 'Blue Karma · Bali', 'Quiet Japanese craft, course by course.',      'HIR', 0),
  ('botanist', 'Botanist', 'Botanist Restaurant · Ubud',  'Garden to table', 'Ubud · Bali',       'Plant-forward cooking from the Ubud garden.',  'BOT', 1),
  ('bketo',    'BKeto',    'BKeto',                       'Healthy & keto',  'Blue Karma · Bali', 'Low-carb cooking that still feels indulgent.', 'BKT', 2)
on conflict (id) do update set
  name = excluded.name,
  display_name = excluded.display_name,
  cuisine = excluded.cuisine,
  location = excluded.location,
  tagline = excluded.tagline,
  reference_prefix = excluded.reference_prefix,
  sort_order = excluded.sort_order;

-- Dining areas --------------------------------------------------------------
insert into public.dining_areas (restaurant_id, area, service, note, capacity, sort_order)
values
  ('hiiragi',  'Sushi counter', 'Omakase seating',    'A front-row seat to the night''s catch, served by hand.', 1, 0),
  ('hiiragi',  'Tatami room',   'Private dining',     'A quiet room for a slow, seasonal kaiseki.',              1, 1),
  ('botanist', 'Garden room',   'Open-air dining',    'A table among the greenery, under the Ubud canopy.',      1, 0),
  ('botanist', 'Greenhouse',    'Chef''s garden table','A handful of seats beside the growing beds.',            1, 1),
  ('bketo',    'Main dining',   'All-day kitchen',    'A bright room for breakfast through dinner.',             1, 0),
  ('bketo',    'Terrace',       'Sunset seating',     'A relaxed setting for the last light of day.',            1, 1)
on conflict (restaurant_id, area) do update set
  service = excluded.service,
  note = excluded.note,
  capacity = excluded.capacity,
  sort_order = excluded.sort_order;

-- Dining slots --------------------------------------------------------------
insert into public.dining_slots (area_id, time, offer, sort_order)
select a.id, v.time, v.offer, v.ord
from (
  values
    -- Hiiragi · Sushi counter
    ('hiiragi','Sushi counter','17:30', null,                 0),
    ('hiiragi','Sushi counter','18:00','Sample welcome sake', 1),
    ('hiiragi','Sushi counter','18:30', null,                 2),
    ('hiiragi','Sushi counter','19:00', null,                 3),
    ('hiiragi','Sushi counter','19:30','Sample welcome sake', 4),
    ('hiiragi','Sushi counter','20:00', null,                 5),
    ('hiiragi','Sushi counter','20:30', null,                 6),
    ('hiiragi','Sushi counter','21:00', null,                 7),
    -- Hiiragi · Tatami room
    ('hiiragi','Tatami room','18:00', null,                 0),
    ('hiiragi','Tatami room','18:30', null,                 1),
    ('hiiragi','Tatami room','19:00','Sample welcome sake', 2),
    ('hiiragi','Tatami room','19:30', null,                 3),
    ('hiiragi','Tatami room','20:00', null,                 4),
    ('hiiragi','Tatami room','20:30', null,                 5),
    -- Botanist · Garden room
    ('botanist','Garden room','17:00', null,                   0),
    ('botanist','Garden room','17:30', null,                   1),
    ('botanist','Garden room','18:00','Sample garden spritz',  2),
    ('botanist','Garden room','18:30', null,                   3),
    ('botanist','Garden room','19:00', null,                   4),
    ('botanist','Garden room','19:30','Sample garden spritz',  5),
    ('botanist','Garden room','20:00', null,                   6),
    ('botanist','Garden room','20:30', null,                   7),
    -- Botanist · Greenhouse
    ('botanist','Greenhouse','18:00', null,                   0),
    ('botanist','Greenhouse','18:30', null,                   1),
    ('botanist','Greenhouse','19:00','Sample garden spritz',  2),
    ('botanist','Greenhouse','19:30', null,                   3),
    ('botanist','Greenhouse','20:00', null,                   4),
    -- BKeto · Main dining
    ('bketo','Main dining','08:00', null,                   0),
    ('bketo','Main dining','09:00','Sample wellness shot',  1),
    ('bketo','Main dining','12:00', null,                   2),
    ('bketo','Main dining','12:30', null,                   3),
    ('bketo','Main dining','18:00','Sample wellness shot',  4),
    ('bketo','Main dining','18:30', null,                   5),
    ('bketo','Main dining','19:00', null,                   6),
    ('bketo','Main dining','19:30', null,                   7),
    -- BKeto · Terrace
    ('bketo','Terrace','17:15', null,                   0),
    ('bketo','Terrace','17:45', null,                   1),
    ('bketo','Terrace','18:15','Sample wellness shot',  2),
    ('bketo','Terrace','18:45', null,                   3),
    ('bketo','Terrace','19:15', null,                   4),
    ('bketo','Terrace','19:45', null,                   5)
) as v(rest, area, time, offer, ord)
join public.dining_areas a on a.restaurant_id = v.rest and a.area = v.area
on conflict (area_id, time) do update set
  offer = excluded.offer,
  sort_order = excluded.sort_order;
