-- 004_refund_requests.sql
-- Run in Supabase Dashboard → SQL editor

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

create policy "refund_requests_client_insert" on public.refund_requests
  for insert with check (auth.uid() = client_id);

create policy "refund_requests_client_read" on public.refund_requests
  for select using (auth.uid() = client_id);
