-- ============================================================================
-- TryTrabby SalesOps v2 — Safe, Additive Migration SQL
-- Run safely in Supabase Dashboard -> SQL Editor
-- NEVER drops or alters existing trytrabby_app_state or trytrabby_cab_forms data!
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. Dynamic Staff Profiles & Role Management (replaces hardcoded team list)
create table if not exists public.staff_profiles (
  id text primary key,
  user_id uuid unique references auth.users(id) on delete set null,
  full_name text not null,
  email text not null unique,
  role text not null check (role in ('super_admin', 'ops', 'sales', 'accounts')),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Seed core TryTrabby team (update emails to match your Supabase Auth accounts)
insert into public.staff_profiles (id, full_name, email, role, is_active) values
  ('staff-rishab', 'Rishab Kumar Nandi', 'info@trytrabby.com', 'super_admin', true),
  ('staff-rajiv',  'Rajiv',              'rajiv053611@gmail.com',  'ops',         true),
  ('staff-anish',  'Anish',              'dharmaanish79@gmail.com',  'sales',       true),
  ('staff-pavan',  'Pavan',              'phanipavan7245@gmail.com',  'sales',       true)
on conflict (id) do nothing;

-- 2. Normalized Bookings Table (eliminates single-JSON-row bottleneck)
create table if not exists public.bookings (
  id text primary key,
  status text not null default 'active' check (status in ('active', 'completed', 'cancelled')),
  client_name text not null default '',
  client_phone text not null default '',
  start_date date,
  end_date date,
  is_legacy boolean not null default false,
  sales_owner text not null default '',
  package_total numeric(12,2) not null default 0,
  data jsonb not null default '{}'::jsonb,
  version integer not null default 1,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists idx_bookings_status_start on public.bookings (status, start_date desc);
create index if not exists idx_bookings_updated_at on public.bookings (updated_at desc);

-- 3. Normalized Vendors / Service Line Items Table
create table if not exists public.vendors (
  id text primary key,
  booking_id text not null references public.bookings(id) on delete cascade,
  type text not null default 'extra',
  name text not null default '',
  service_date date,
  billing_scope text not null default 'package',
  addon_pool_id text,
  vendor_cost numeric(12,2) not null default 0,
  paid_amount numeric(12,2) not null default 0,
  status text not null default 'pending',
  is_delayed boolean not null default false,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create index if not exists idx_vendors_booking_id on public.vendors (booking_id);
create index if not exists idx_vendors_service_date on public.vendors (service_date);

-- 4. Normalized Accounting Ledger Table
create table if not exists public.ledger_txns (
  id text primary key,
  booking_id text,
  txn_date date,
  kind text not null,
  amount numeric(12,2) not null default 0,
  mode text not null default '',
  party text not null default '',
  funding_source text,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create index if not exists idx_ledger_booking_id on public.ledger_txns (booking_id);
create index if not exists idx_ledger_txn_date on public.ledger_txns (txn_date desc);

-- 5. Ops Petty Cash / Imprest Ledger Table
create table if not exists public.imprest_entries (
  id text primary key,
  coordinator text not null,
  entry_type text not null check (entry_type in ('issued', 'spent', 'returned')),
  amount numeric(12,2) not null check (amount >= 0),
  entry_date date not null default current_date,
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected')),
  booking_id text,
  notes text not null default '',
  approved_by text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_imprest_coord on public.imprest_entries (coordinator, entry_date desc);

-- 6. Unlimited Append-Only Audit Logs Table (replaces 500-entry JSON cap)
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id text,
  actor_name text not null default 'System',
  actor_role text not null default '',
  action text not null,
  booking_id text,
  detail text not null default '',
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists idx_audit_logs_created_at on public.audit_logs (created_at desc);
create index if not exists idx_audit_logs_booking_id on public.audit_logs (booking_id);

-- 7. Safe Additive Columns on trytrabby_cab_forms (20-day expiry + DDMM PIN + lock)
alter table public.trytrabby_cab_forms add column if not exists expires_at timestamptz;
alter table public.trytrabby_cab_forms add column if not exists pin_code text;
alter table public.trytrabby_cab_forms add column if not exists is_locked boolean not null default false;

-- 8. Credit Notes, Locked Months & App Settings
create table if not exists public.credit_notes (
  id text primary key,
  vendor_name text not null default '',
  booking_id text,
  amount numeric(12,2) not null default 0,
  remaining numeric(12,2) not null default 0,
  status text not null default 'active',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.locked_months (
  month_key text primary key,
  locked_by text,
  locked_at timestamptz not null default now()
);

-- 9. Private Storage Bucket for Scheduled Daily Off-Site Backups
insert into storage.buckets (id, name, public)
values ('salesops-backups', 'salesops-backups', false)
on conflict (id) do nothing;

-- 10. Helper Functions for RLS Role Enforcement
create or replace function public.current_staff_role()
returns text language sql stable security definer as $$
  select role from public.staff_profiles
  where user_id = auth.uid() and is_active = true
  limit 1;
$$;

create or replace function public.is_active_staff()
returns boolean language sql stable security definer as $$
  select exists (
    select 1 from public.staff_profiles
    where user_id = auth.uid() and is_active = true
  );
$$;

-- 11. Scoped Server-Side RPC for External Vendor ?cabForm= Links (Expiry + DDMM PIN)
create or replace function public.get_cab_form_secure(p_id text, p_pin text default null)
returns jsonb language plpgsql security definer as $$
declare
  v_row public.trytrabby_cab_forms%rowtype;
begin
  select * into v_row from public.trytrabby_cab_forms where id = p_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found', 'message', 'Cab sheet link not found.');
  end if;
  if v_row.is_locked then
    return jsonb_build_object('ok', false, 'error', 'locked', 'message', 'This cab billing link has been locked by TryTrabby Ops.');
  end if;
  if v_row.expires_at is not null and now() > v_row.expires_at then
    return jsonb_build_object('ok', false, 'error', 'expired', 'message', 'This cab billing link expired (20 days after the last duty). Ask Ops to reopen it.');
  end if;
  if v_row.pin_code is not null and length(trim(v_row.pin_code)) > 0 then
    if coalesce(trim(p_pin), '') <> trim(v_row.pin_code) then
      return jsonb_build_object('ok', false, 'error', 'pin_required', 'message', 'Enter the 4-digit PIN (package start date DDMM) to unlock this duty sheet.');
    end if;
  end if;
  return jsonb_build_object('ok', true, 'id', v_row.id, 'booking_id', v_row.booking_id, 'data', v_row.data, 'updated_at', v_row.updated_at);
end;
$$;

create or replace function public.submit_cab_form_secure(p_id text, p_pin text, p_payload jsonb)
returns jsonb language plpgsql security definer as $$
declare
  v_row public.trytrabby_cab_forms%rowtype;
begin
  select * into v_row from public.trytrabby_cab_forms where id = p_id;
  if not found then
    return jsonb_build_object('ok', false, 'error', 'not_found', 'message', 'Cab sheet link not found.');
  end if;
  if v_row.is_locked then
    return jsonb_build_object('ok', false, 'error', 'locked', 'message', 'This cab billing link is locked.');
  end if;
  if v_row.expires_at is not null and now() > v_row.expires_at then
    return jsonb_build_object('ok', false, 'error', 'expired', 'message', 'This cab billing link has expired.');
  end if;
  if v_row.pin_code is not null and length(trim(v_row.pin_code)) > 0 then
    if coalesce(trim(p_pin), '') <> trim(v_row.pin_code) then
      return jsonb_build_object('ok', false, 'error', 'invalid_pin', 'message', 'Invalid PIN.');
    end if;
  end if;
  update public.trytrabby_cab_forms
    set data = p_payload, updated_at = now()
  where id = p_id;
  return jsonb_build_object('ok', true, 'id', p_id, 'updated_at', now());
end;
$$;

grant execute on function public.get_cab_form_secure(text, text) to anon, authenticated;
grant execute on function public.submit_cab_form_secure(text, text, jsonb) to anon, authenticated;

-- 12. Enable RLS on all new tables
alter table public.staff_profiles  enable row level security;
alter table public.bookings        enable row level security;
alter table public.vendors         enable row level security;
alter table public.ledger_txns     enable row level security;
alter table public.imprest_entries enable row level security;
alter table public.audit_logs      enable row level security;
alter table public.credit_notes    enable row level security;
alter table public.locked_months   enable row level security;

-- Temporary transition policies (keeps app working during migration before Auth cutover)
drop policy if exists "Transition read/write bookings" on public.bookings;
create policy "Transition read/write bookings" on public.bookings for all using (true) with check (true);
drop policy if exists "Transition read/write vendors" on public.vendors;
create policy "Transition read/write vendors" on public.vendors for all using (true) with check (true);
drop policy if exists "Transition read/write ledger" on public.ledger_txns;
create policy "Transition read/write ledger" on public.ledger_txns for all using (true) with check (true);
drop policy if exists "Transition read/write imprest" on public.imprest_entries;
create policy "Transition read/write imprest" on public.imprest_entries for all using (true) with check (true);
drop policy if exists "Transition read/write credit_notes" on public.credit_notes;
create policy "Transition read/write credit_notes" on public.credit_notes for all using (true) with check (true);
drop policy if exists "Transition read/write locked_months" on public.locked_months;
create policy "Transition read/write locked_months" on public.locked_months for all using (true) with check (true);
drop policy if exists "Transition read/write staff_profiles" on public.staff_profiles;
create policy "Transition read/write staff_profiles" on public.staff_profiles for all using (true) with check (true);
drop policy if exists "Append-only audit insert" on public.audit_logs;
create policy "Append-only audit insert" on public.audit_logs for insert with check (true);
drop policy if exists "Audit log read" on public.audit_logs;
create policy "Audit log read" on public.audit_logs for select using (true);

-- ============================================================================
-- PHASE 3 FINAL LOCK-DOWN (Run ONLY AFTER all 4 staff accounts exist in
-- Supabase Auth AND you verified every login works in ops.trytrabby.com!)
-- ============================================================================
/*
-- 1. Link auth.users IDs to staff_profiles:
update public.staff_profiles sp
set user_id = u.id
from auth.users u
where lower(sp.email) = lower(u.email);

-- 2. Lock legacy JSON blob table to active staff only:
drop policy if exists "Allow app state access" on public.trytrabby_app_state;
create policy "Staff only app state" on public.trytrabby_app_state
  for all using (public.is_active_staff()) with check (public.is_active_staff());

-- 3. Lock external cab table direct access (vendors use get_cab_form_secure / submit_cab_form_secure RPC only):
drop policy if exists "Allow cab form read/submit" on public.trytrabby_cab_forms;
create policy "Staff only cab forms" on public.trytrabby_cab_forms
  for all using (public.is_active_staff()) with check (public.is_active_staff());

-- 4. Lock normalized tables to active staff + Super Admin destructive actions:
drop policy if exists "Transition read/write bookings" on public.bookings;
create policy "Staff read/upsert bookings" on public.bookings
  for select using (public.is_active_staff());
create policy "Staff insert bookings" on public.bookings
  for insert with check (public.is_active_staff());
create policy "Staff update bookings" on public.bookings
  for update using (public.is_active_staff());
create policy "Super admin delete bookings" on public.bookings
  for delete using (public.current_staff_role() = 'super_admin');

drop policy if exists "Transition read/write vendors" on public.vendors;
create policy "Staff all vendors" on public.vendors
  for all using (public.is_active_staff()) with check (public.is_active_staff());

drop policy if exists "Transition read/write ledger" on public.ledger_txns;
create policy "Staff read/insert ledger" on public.ledger_txns
  for select using (public.is_active_staff());
create policy "Staff insert ledger" on public.ledger_txns
  for insert with check (public.is_active_staff());
create policy "Super admin update/delete ledger" on public.ledger_txns
  for delete using (public.current_staff_role() = 'super_admin');

drop policy if exists "Transition read/write imprest" on public.imprest_entries;
create policy "Staff all imprest" on public.imprest_entries
  for all using (public.is_active_staff()) with check (public.is_active_staff());

drop policy if exists "Transition read/write staff_profiles" on public.staff_profiles;
create policy "Staff read profiles" on public.staff_profiles
  for select using (public.is_active_staff());
create policy "Super admin manage profiles" on public.staff_profiles
  for all using (public.current_staff_role() = 'super_admin')
  with check (public.current_staff_role() = 'super_admin');

drop policy if exists "Transition read/write locked_months" on public.locked_months;
create policy "Staff read locked months" on public.locked_months
  for select using (public.is_active_staff());
create policy "Super admin manage locked months" on public.locked_months
  for all using (public.current_staff_role() = 'super_admin')
  with check (public.current_staff_role() = 'super_admin');

-- 5. Keep audit_logs strictly append-only (NO update/delete policy):
drop policy if exists "Append-only audit insert" on public.audit_logs;
create policy "Staff insert audit logs" on public.audit_logs
  for insert with check (public.is_active_staff());
drop policy if exists "Audit log read" on public.audit_logs;
create policy "Staff read audit logs" on public.audit_logs
  for select using (public.is_active_staff());
*/
