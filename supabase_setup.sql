-- TryTrabby SalesOps — Safe Non-Breaking Supabase Setup SQL
-- Run safely in Supabase Dashboard -> SQL Editor (NEVER drops or alters existing data)

-- 1. Shared TryTrabby SalesOps State Table
create table if not exists public.trytrabby_app_state (
  id text primary key,
  data jsonb not null,
  updated_at timestamptz default now()
);

-- 2. External Cab Vendor Billing Forms Table
create table if not exists public.trytrabby_cab_forms (
  id text primary key,
  booking_id text not null,
  data jsonb not null,
  updated_at timestamptz default now()
);

-- 3. Helpful performance indexes (safe if already exists)
create index if not exists idx_cab_forms_booking_id on public.trytrabby_cab_forms (booking_id);
create index if not exists idx_cab_forms_updated_at on public.trytrabby_cab_forms (updated_at desc);

-- 4. Enable Row-Level Security
alter table public.trytrabby_app_state enable row level security;
alter table public.trytrabby_cab_forms enable row level security;

-- 5. Current Live Policies (keeps existing app running with zero disruption)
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

-- =========================================================================
-- OPTIONAL HARDENING (Run ONLY AFTER creating staff accounts in Supabase Auth)
-- Uncomment the block below once Rishab, Rajiv, Anish & Pavan sign in via Supabase Auth:
--
-- drop policy if exists "Allow app state access" on public.trytrabby_app_state;
-- create policy "Staff authenticated app state"
--   on public.trytrabby_app_state
--   for all
--   using (auth.role() = 'authenticated')
--   with check (auth.role() = 'authenticated');
-- =========================================================================
