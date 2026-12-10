# GitHub Pages + Supabase Setup

Notes on how I set up live multi-user sync for **TryTrabby SalesOps** using GitHub Pages for hosting and Supabase for our backend database and authentication.

## Team Hierarchy

- **Super Admin — Rishab Kumar Nandi**: Full access to all 6 tabs, Quote Approvals, Accounts, Petty Refunds, Reports, CSV Migration, and Cloud Database Setup.
- **Ops — Rajiv**: Access to Payment Radar, Operations Pipeline, Cab Logistics, and Daily Accounting (including Petty Accounting).
- **Sales — Anish & Pavan**: Access to Sales Handover (auto-tagged with their own name), Operations Pipeline, and Payment Radar (Sales Cycle Cups).
- **Cab Vendors (External)**: Only see their isolated `?cabForm=...` billing page.

## Backend Configuration (Supabase)

1. In the Supabase project, run `supabase_setup.sql` in the **SQL Editor** to create `public.trytrabby_app_state` and `public.trytrabby_cab_forms` along with their RLS policies.
2. Under **Authentication -> Users**, create accounts for Rishab Kumar Nandi (Super Admin), Rajiv (Ops), Anish (Sales), and Pavan (Sales).
3. Copy the **Project URL** and **anon / publishable key** from **Project Settings -> API**.
4. Sign in to TryTrabby SalesOps as **Rishab Kumar Nandi**, open **Cloud** in the header, enter the Project URL and key, and run **Connect & Sync Now**.
