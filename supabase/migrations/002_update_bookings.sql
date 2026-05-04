-- 002_update_bookings.sql
-- Adds payment + status columns to existing bookings table.
-- All new columns are nullable to preserve existing rows (mobile app compat).
-- Run in Supabase Dashboard → SQL editor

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
