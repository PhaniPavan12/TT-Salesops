# TryTrabby Full-Stack Setup (GitHub Pages + Supabase)

## Team Hierarchy
- **Super Admin — Rishab Kumar Nandi**: Full access to all 6 tabs, Quote Approvals, Accounts, Petty Refunds, Reports, CSV Migration, and Cloud Database Setup.
- **Ops — Rajiv**: Access to Payment Radar, Operations Pipeline, Cab Logistics, and Daily Accounting (including Petty Accounting).
- **Sales — Anish & Pavan**: Access to Sales Handover (auto-tagged with their own name), Operations Pipeline, and Payment Radar (Sales Cycle Cups).
- **Cab Vendors (External)**: Only see their isolated `?cabForm=...` billing page.

## How to Connect Live Cloud Sync (5 Minutes, Free)
1. Create a free project at https://supabase.com.
2. Open **SQL Editor** in Supabase, paste `supabase_setup.sql`, and click **Run**.
3. Go to **Authentication -> Users** in Supabase and create logins for:
   - Rishab Kumar Nandi (Super Admin)
   - Rajiv (Ops)
   - Anish (Sales)
   - Pavan (Sales)
4. Go to **Project Settings -> API** and copy your **Project URL** and **anon public key**.
5. Log into TryTrabby SalesOps as **Rishab Kumar Nandi (Super Admin)**, click **Cloud** in the header, paste the URL & Key, and click **Connect & Sync Now**.
