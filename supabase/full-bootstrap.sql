-- full-bootstrap.sql
-- Purpose:
-- 1. Apply the original base schema.
-- 2. Apply the newer app migrations required by the current codebase.
-- 3. Stay as rerunnable as practical for partial/half-migrated projects.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Base schema
-- ---------------------------------------------------------------------------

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

create or replace function public.current_user_role()
returns text
language sql
security definer
stable
set search_path = public
as $$
  select role from public.profiles where id = auth.uid()
$$;

drop policy if exists "authenticated_insert_shoots" on public.shoots;
create policy "photographer_insert_shoots"
on public.shoots
for insert
to authenticated
with check (public.current_user_role() = 'photographer');

drop policy if exists "authenticated_update_shoots" on public.shoots;
create policy "photographer_update_shoots"
on public.shoots
for update
to authenticated
using (public.current_user_role() = 'photographer')
with check (public.current_user_role() = 'photographer');

drop policy if exists "authenticated_delete_shoots" on public.shoots;
create policy "photographer_delete_shoots"
on public.shoots
for delete
to authenticated
using (public.current_user_role() = 'photographer');

drop policy if exists "authenticated_read_bookings" on public.bookings;
create policy "client_or_photographer_read_bookings"
on public.bookings
for select
to authenticated
using (
  client_id = auth.uid()
  or public.current_user_role() = 'photographer'
);

drop policy if exists "authenticated_insert_bookings" on public.bookings;
create policy "anyone_insert_bookings"
on public.bookings
for insert
with check (true);

drop policy if exists "authenticated_update_bookings" on public.bookings;
create policy "photographer_update_bookings"
on public.bookings
for update
to authenticated
using (public.current_user_role() = 'photographer')
with check (public.current_user_role() = 'photographer');

drop policy if exists "authenticated_read_photographer_config" on public.photographer_config;
create policy "photographer_read_config"
on public.photographer_config
for select
to authenticated
using (public.current_user_role() = 'photographer');

drop policy if exists "authenticated_insert_photographer_config" on public.photographer_config;
create policy "photographer_insert_config"
on public.photographer_config
for insert
to authenticated
with check (public.current_user_role() = 'photographer');

drop policy if exists "authenticated_update_photographer_config" on public.photographer_config;
create policy "photographer_update_config"
on public.photographer_config
for update
to authenticated
using (public.current_user_role() = 'photographer')
with check (public.current_user_role() = 'photographer');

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

-- ---------------------------------------------------------------------------
-- 001_profiles.sql
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  role text not null default 'client' check (role in ('client', 'photographer', 'admin')),
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles_self_read" on public.profiles;
create policy "profiles_self_read" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles_self_update" on public.profiles;
create policy "profiles_self_update" on public.profiles
  for update using (auth.uid() = id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', '')
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 002_update_bookings.sql
-- ---------------------------------------------------------------------------

alter table public.bookings
  add column if not exists client_id uuid references public.profiles(id),
  add column if not exists photographer_id uuid references public.profiles(id),
  add column if not exists service_name text default 'Real Estate Photography',
  add column if not exists amount_cents int default 300000,
  add column if not exists currency text default 'ZAR',
  add column if not exists preferred_date date,
  add column if not exists preferred_time time,
  add column if not exists booking_status text default 'pending'
    check (booking_status in ('pending', 'pending_payment', 'confirmed', 'assigned', 'in_progress', 'delivered', 'cancelled')),
  add column if not exists payment_status text default 'unpaid'
    check (payment_status in ('unpaid', 'initiated', 'paid', 'failed', 'cancelled', 'refunded')),
  add column if not exists payfast_payment_id text,
  add column if not exists payfast_m_payment_id text,
  add column if not exists cancellation_status text
    check (cancellation_status in ('requested', 'approved', 'rejected') or cancellation_status is null),
  add column if not exists updated_at timestamptz default now();

drop trigger if exists set_bookings_updated_at on public.bookings;
create trigger set_bookings_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 003_payments.sql
-- ---------------------------------------------------------------------------

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  provider text not null default 'payfast',
  amount_cents int not null,
  status text not null default 'initiated'
    check (status in ('initiated', 'paid', 'failed', 'cancelled', 'refunded')),
  merchant_reference text,
  provider_reference text,
  raw_itn jsonb,
  created_at timestamptz default now()
);

alter table public.payments enable row level security;

-- ---------------------------------------------------------------------------
-- 004_refund_requests.sql
-- ---------------------------------------------------------------------------

create table if not exists public.refund_requests (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  client_id uuid not null references public.profiles(id),
  reason text not null,
  status text not null default 'requested'
    check (status in ('requested', 'approved', 'rejected', 'refunded')),
  admin_notes text,
  created_at timestamptz default now()
);

alter table public.refund_requests enable row level security;

drop policy if exists "refund_requests_client_insert" on public.refund_requests;
create policy "refund_requests_client_insert" on public.refund_requests
  for insert with check (auth.uid() = client_id);

drop policy if exists "refund_requests_client_read" on public.refund_requests;
create policy "refund_requests_client_read" on public.refund_requests
  for select using (auth.uid() = client_id);

-- ---------------------------------------------------------------------------
-- 005_booking_events.sql
-- ---------------------------------------------------------------------------

create table if not exists public.booking_events (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  actor_id uuid references public.profiles(id),
  event_type text not null,
  message text,
  metadata jsonb,
  created_at timestamptz default now()
);

alter table public.booking_events enable row level security;

drop policy if exists "booking_events_client_read" on public.booking_events;
create policy "booking_events_client_read" on public.booking_events
  for select using (
    booking_id in (
      select id from public.bookings where client_id = auth.uid()
    )
  );

-- ---------------------------------------------------------------------------
-- 006_photographer_locations.sql
-- ---------------------------------------------------------------------------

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

drop policy if exists "photographer_locations_insert" on public.photographer_locations;
create policy "photographer_locations_insert" on public.photographer_locations
  for insert to authenticated with check (true);

drop policy if exists "photographer_locations_read" on public.photographer_locations;
create policy "photographer_locations_read" on public.photographer_locations
  for select using (true);
