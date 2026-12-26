# TryTrabby SalesOps v2 — Complete 3-Phase Upgrade Guide

Everything is backward-compatible with your existing `trytrabby_app_state` and `trytrabby_cab_forms` data. Nothing is dropped or overwritten.

## Step 1: Run the Additive Migration SQL (2 minutes)
1. Open **Supabase Dashboard → SQL Editor → New query**.
2. Paste and run **`supabase_migration_v2.sql`** (lines 1–205).
   - This **leaves your existing `trytrabby_app_state` and `trytrabby_cab_forms` tables intact**.
   - Creates `staff_profiles`, `bookings`, `vendors`, `ledger_txns`, `imprest_entries`, `audit_logs`, `credit_notes`, `locked_months`, and the private Storage bucket `salesops-backups`.
   - Adds `expires_at`, `pin_code`, and `is_locked` columns to `trytrabby_cab_forms`.
   - Installs server-side RPCs `get_cab_form_secure` and `submit_cab_form_secure` enforcing **20-day expiry after last duty** and **default `DDMM` package start date PIN**.

## Step 2: Upload App Files to GitHub Pages (1 minute)
Upload these updated files to `PhaniPavan12/TT-Salesops`:
- `index.html`
- `app.js`
- `styles.css`

Then hard-refresh (`Ctrl+Shift+R` / `Cmd+Shift+R`) on all staff devices.

## Step 3: Migrate Existing Data to Normalized Tables (1 click)
1. Sign in as **Rishab Kumar Nandi (Super Admin)**.
2. Go to **Reports → SalesOps v2 Cloud Controls**.
3. Click **Migrate State to Normalized Tables**.
   - Copies every booking, vendor, ledger row, credit note, locked month, imprest entry, staff profile, and audit log into the new normalized tables.
   - Verifies counts on screen. Your original `trytrabby_app_state` row stays untouched as a backup.

## Step 4: Deploy Automated Daily Backups Edge Function (3 minutes)
1. In **Supabase Dashboard → Edge Functions → Create new function**, name it **`salesops-backup`**.
2. Paste the contents of **`supabase_backup_edge_function.ts`** and deploy.
3. Schedule it daily (02:00 IST / 20:30 UTC) using **pg_cron** in SQL Editor (or GitHub Actions cron calling `POST https://dfnjqifpvendfcwwtynz.supabase.co/functions/v1/salesops-backup`).
4. Snapshots are stored privately in **`salesops-backups`** bucket with automatic **90-day retention**.

## Step 5: Lock Down Auth & RLS Policies (FINAL Step — After Verifying Logins!)
1. Go to **Supabase Dashboard → Authentication → Users → Add User** and create accounts for:
   - `rishab@trytrabby.com` (Super Admin)
   - `rajiv@trytrabby.com` (Ops)
   - `anish@trytrabby.com` (Sales)
   - `pavan@trytrabby.com` (Sales)
   *(If you use different emails, update them in `Reports → Team & Access` first.)*
2. Verify each person can sign in on `https://ops.trytrabby.com`.
3. Only **after all 4 logins succeed**, uncomment and run the **PHASE 3 FINAL LOCK-DOWN** block at the bottom of `supabase_migration_v2.sql`.
   - Locks every internal table to active staff only.
   - Restricts `Delete Package`, `Reverse Client Receipt`, `Unlock Month`, and `Team & Access` strictly server-side to `super_admin`.
   - Forces external `?cabForm=` links through the PIN + expiry RPC.
   - Makes `audit_logs` permanently append-only.

## Quick Verification Checklist
- Open any Cab Sheet link: verify **4-digit PIN = package start date (`DDMM`)** and **expiry = 20 days after last duty**.
- Click **On-Island Today** in Action Radar: verify Arrivals, Departures, Ferries, Hotels & Tours group properly.
- Edit any ferry row to add Vessel / PNR / Slot / **Delayed** flag and verify the badge appears.
- Go to **Accounting → Cash-in-Hand (Imprest)**: add a test entry, approve it, and confirm the coordinator's live balance updates.
- On a test trip in Pipeline, click **Mark Completed**, check the **Completed** tab, and test the **WhatsApp Review** message and **NPS (1–5)** rating.
