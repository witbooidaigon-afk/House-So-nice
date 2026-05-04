-- 003_payments.sql
-- Run in Supabase Dashboard → SQL editor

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
-- No direct client access — only via service role API routes
