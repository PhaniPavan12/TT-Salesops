-- Run this once in your Supabase Dashboard -> SQL Editor

-- 1. Shared TryTrabby SalesOps State Table (Staff Only)
create table if not exists public.trytrabby_app_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);

-- 2. External Cab Vendor Billing Forms Table (Vendors can submit without internal app access)
create table if not exists public.trytrabby_cab_forms (
  id text primary key,
  booking_id text not null,
  data jsonb not null,
  updated_at timestamptz default now()
);

-- Enable Row-Level Security
alter table public.trytrabby_app_state enable row level security;
alter table public.trytrabby_cab_forms enable row level security;

-- Staff policies (authenticated users or demo anon access; tighten to authenticated once staff accounts are created)
drop policy if exists "Allow app state access" on public.trytrabby_app_state;
create policy "Allow app state access"
  on public.trytrabby_app_state
  for all
  using (true)
  with check (true);

drop policy if exists "Allow cab form read/submit" on public.trytrabby_cab_forms;
create policy "Allow cab form read/submit"
  on public.trytrabby_cab_forms
  for all
  using (true)
  with check (true);
