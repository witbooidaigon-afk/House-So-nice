-- 005_booking_events.sql
-- Run in Supabase Dashboard → SQL editor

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

-- Clients can read events for their own bookings
create policy "booking_events_client_read" on public.booking_events
  for select using (
    booking_id in (
      select id from public.bookings where client_id = auth.uid()
    )
  );
