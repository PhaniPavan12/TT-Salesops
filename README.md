# TryTrabby SalesOps & Daily Accounting

Internal operations and accounting web app I built for **TryTrabby** (Andaman & Nicobar Islands) to manage the full lifecycle of a trip—from Sales handover and Ops vendor verification to vendor payouts, client payment installments, cab logistics, petty cash, and daily ledger reconciliation.

## What It Covers

- **Payment Radar & SLAs**: Tracks overdue, due-today, and upcoming vendor payouts with role-based action queues:
  - **Hotels**: 50% advance within 24 hours of Ops approval, remaining 50% balance 3 days before check-in (T-3).
  - **Ferries**: 100% one-time payment within 24 hours of Ops approval.
  - **Cabs**: Isolated `?cabForm=` billing link for cab vendors, synced to a 3-day clearance SLA.
  - **Ops Petty Refunds**: 2-day SLA for reimbursing on-spot expenses paid by Ops executives.
- **Sales Handover & Installments**: Logs each service item with both **Price Charged (to client)** and **Vendor Cost**, builds client payment installment schedules (`25%`, `30%`, `50%`, `100%`, or custom), and tracks our 5th-to-5th monthly sales cycle targets.
- **Operations Pipeline**: Live trip-by-trip view of client collections, vendor settlements, on-trip add-ons (paid via Company Account or Ops Petty), and WhatsApp reminder/group message generators.
- **Daily Accounting & Reports**: Records client receipts with automatic FIFO installment settlement, tracks company vs. Ops petty ledger entries, and exports per-vendor P&L reports to CSV.

## Team Access & Roles

- **Super Admin (Rishab Kumar Nandi)**: Full access across all tabs, approvals, accounts, petty refunds, reports, CSV import, and cloud sync settings.
- **Ops (Rajiv)**: Payment Radar, Operations Pipeline, Cab Logistics, and Daily Accounting (including Petty Accounting).
- **Sales (Anish & Pavan)**: Sales Handover, Operations Pipeline, and Payment Radar (Sales Cycle tracking).
- **Cab Vendors**: Restricted to their dedicated `?cabForm=` submission page.

## Repository Structure

- `index.html` — App layout, modals, and UI components (Tailwind CSS, Chart.js, Lucide Icons)
- `styles.css` — Custom styling and scrollbar rules
- `app.js` — Core application logic, hotel/ferry catalogs, SLA radar, installment & ledger engine, and Supabase sync
- `logo.png` — TryTrabby brand logo
- `supabase_setup.sql` — PostgreSQL schema and RLS policies for Supabase
- `SETUP_FULLSTACK.md` — Notes on our GitHub Pages + Supabase configuration

## Hosting & Sync

The frontend runs as a static site on **GitHub Pages** and syncs state across the team in real time using **Supabase** (`trytrabby_app_state` and `trytrabby_cab_forms`). Whenever I push updates to `index.html`, `styles.css`, or `app.js` on GitHub, the live app updates automatically without touching the database.
