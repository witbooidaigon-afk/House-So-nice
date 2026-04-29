create extension if not exists pgcrypto;

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  property_address text,
  property_type text,
  timing_preference text,
  client_name text,
  client_email text,
  add_ons text[] default '{}'::text[],
  notes text,
  submitted_at timestamptz default now(),
  reviewed boolean default false
);

create table if not exists public.shoots (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete set null,
  title text not null,
  property_address text not null,
  location_suburb text,
  property_type text,
  timing_preference text,
  client_name text,
  client_email text,
  add_ons text[] default '{}'::text[],
  notes text,
  booked_at timestamptz default now(),
  scheduled_for timestamptz,
  status text not null default 'pending' check (
    status in (
      'pending',
      'confirmed',
      'travelling',
      'on_site',
      'shooting',
      'editing',
      'delivered',
      'cancelled'
    )
  ),
  stage_detail text,
  photographer_lat numeric,
  photographer_lng numeric,
  location_updated_at timestamptz,
  image_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.photographer_config (
  id int primary key default 1 check (id = 1),
  push_token text,
  updated_at timestamptz default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

drop trigger if exists set_shoots_updated_at on public.shoots;
create trigger set_shoots_updated_at
before update on public.shoots
for each row
execute function public.set_updated_at();

drop trigger if exists set_photographer_config_updated_at on public.photographer_config;
create trigger set_photographer_config_updated_at
before update on public.photographer_config
for each row
execute function public.set_updated_at();

alter table public.bookings enable row level security;
alter table public.shoots enable row level security;
alter table public.photographer_config enable row level security;

drop policy if exists "public_read_shoots" on public.shoots;
create policy "public_read_shoots"
on public.shoots
for select
using (true);

drop policy if exists "authenticated_insert_shoots" on public.shoots;
create policy "authenticated_insert_shoots"
on public.shoots
for insert
to authenticated
with check (true);

drop policy if exists "authenticated_update_shoots" on public.shoots;
create policy "authenticated_update_shoots"
on public.shoots
for update
to authenticated
using (true)
with check (true);

drop policy if exists "authenticated_delete_shoots" on public.shoots;
create policy "authenticated_delete_shoots"
on public.shoots
for delete
to authenticated
using (true);

drop policy if exists "authenticated_read_bookings" on public.bookings;
create policy "authenticated_read_bookings"
on public.bookings
for select
to authenticated
using (true);

drop policy if exists "authenticated_insert_bookings" on public.bookings;
create policy "authenticated_insert_bookings"
on public.bookings
for insert
to authenticated
with check (true);

drop policy if exists "authenticated_update_bookings" on public.bookings;
create policy "authenticated_update_bookings"
on public.bookings
for update
to authenticated
using (true)
with check (true);

drop policy if exists "authenticated_read_photographer_config" on public.photographer_config;
create policy "authenticated_read_photographer_config"
on public.photographer_config
for select
to authenticated
using (true);

drop policy if exists "authenticated_insert_photographer_config" on public.photographer_config;
create policy "authenticated_insert_photographer_config"
on public.photographer_config
for insert
to authenticated
with check (true);

drop policy if exists "authenticated_update_photographer_config" on public.photographer_config;
create policy "authenticated_update_photographer_config"
on public.photographer_config
for update
to authenticated
using (true)
with check (true);

insert into public.photographer_config (id, push_token)
values (1, null)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'shoots'
  ) then
    execute 'alter publication supabase_realtime add table public.shoots';
  end if;

  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'bookings'
  ) then
    execute 'alter publication supabase_realtime add table public.bookings';
  end if;
end
$$;
