-- 006_photographer_locations.sql
-- Run in Supabase Dashboard → SQL editor

create table if not exists public.photographer_locations (
  id uuid primary key default gen_random_uuid(),
  photographer_id uuid references public.profiles(id),
  booking_id uuid references public.bookings(id),
  lat numeric not null,
  lng numeric not null,
  heading numeric,
  speed numeric,
  created_at timestamptz default now()
);

alter table public.photographer_locations enable row level security;

-- Authenticated users (photographer) can insert
create policy "photographer_locations_insert" on public.photographer_locations
  for insert to authenticated with check (true);

-- Public can read (for client live tracking)
create policy "photographer_locations_read" on public.photographer_locations
  for select using (true);
