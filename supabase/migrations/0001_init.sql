-- Travel blog schema
-- Run this in the Supabase SQL editor (or via the Supabase CLI) on a fresh project.

create extension if not exists "pgcrypto";

----------------------------------------------------------------------
-- Tables
----------------------------------------------------------------------

create table public.trips (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique,
  title       text not null,
  start_date  date not null,
  end_date    date not null,
  summary     text,
  cover_path  text,
  created_at  timestamptz not null default now(),
  check (end_date >= start_date)
);

create index trips_start_date_idx on public.trips (start_date desc);

create table public.days (
  id          uuid primary key default gen_random_uuid(),
  trip_id     uuid not null references public.trips (id) on delete cascade,
  date        date not null,
  title       text,
  body        text,
  created_at  timestamptz not null default now(),
  unique (trip_id, date)
);

create index days_trip_id_date_idx on public.days (trip_id, date);

create table public.photos (
  id              uuid primary key default gen_random_uuid(),
  day_id          uuid not null references public.days (id) on delete cascade,
  storage_path    text not null,
  caption         text,
  width           int,
  height          int,
  blur_data_url   text,
  order_index     int not null default 0,
  created_at      timestamptz not null default now()
);

create index photos_day_id_order_idx on public.photos (day_id, order_index);

create table public.places (
  id          uuid primary key default gen_random_uuid(),
  day_id      uuid not null references public.days (id) on delete cascade,
  name        text not null,
  kind        text not null check (kind in ('restaurant','beach','cafe','bar','hotel','sight','other')),
  maps_url    text not null,
  notes       text,
  order_index int not null default 0,
  created_at  timestamptz not null default now()
);

create index places_day_id_order_idx on public.places (day_id, order_index);

----------------------------------------------------------------------
-- Row Level Security
-- Reads: public (anyone, including anonymous).
-- Writes: any authenticated user. Since this is a single-admin blog,
-- DO NOT enable public sign-ups in Supabase Auth settings — only invite
-- your own account from the Supabase dashboard.
----------------------------------------------------------------------

alter table public.trips  enable row level security;
alter table public.days   enable row level security;
alter table public.photos enable row level security;
alter table public.places enable row level security;

create policy "trips_public_read"
  on public.trips for select
  to anon, authenticated
  using (true);

create policy "trips_admin_write"
  on public.trips for all
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

create policy "days_public_read"
  on public.days for select
  to anon, authenticated
  using (true);

create policy "days_admin_write"
  on public.days for all
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

create policy "photos_public_read"
  on public.photos for select
  to anon, authenticated
  using (true);

create policy "photos_admin_write"
  on public.photos for all
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

create policy "places_public_read"
  on public.places for select
  to anon, authenticated
  using (true);

create policy "places_admin_write"
  on public.places for all
  to authenticated
  using (auth.uid() is not null)
  with check (auth.uid() is not null);

----------------------------------------------------------------------
-- Storage bucket policies
-- Create a PUBLIC bucket named "photos" in the Supabase dashboard first.
-- These policies let anyone read; only authenticated users can upload/delete.
----------------------------------------------------------------------

create policy "photos_bucket_public_read"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'photos');

create policy "photos_bucket_admin_write"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'photos');

create policy "photos_bucket_admin_update"
  on storage.objects for update
  to authenticated
  using (bucket_id = 'photos')
  with check (bucket_id = 'photos');

create policy "photos_bucket_admin_delete"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'photos');
