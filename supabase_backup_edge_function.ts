// TryTrabby SalesOps — Automated Daily Off-Site Backup Edge Function
// Deploy in Supabase Dashboard -> Edge Functions -> Name: salesops-backup
// Settings -> Verify JWT with legacy secret = OFF (when calling from anon/cron)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const BUCKET = 'salesops-backups';
const RETENTION_DAYS = 90;

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';
    if (!supabaseUrl || !serviceKey) {
      const msg = `Missing env vars (SUPABASE_URL=${!!supabaseUrl}, SUPABASE_SERVICE_ROLE_KEY=${!!serviceKey})`;
      console.error(msg);
      return new Response(JSON.stringify({ ok: false, stage: 'env', error: msg }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const sb = createClient(supabaseUrl, serviceKey);

    // Ensure private backup bucket exists (safe if already created)
    const { data: buckets, error: listBucketErr } = await sb.storage.listBuckets();
    if (listBucketErr) console.error('listBuckets error:', listBucketErr.message);
    if (!buckets || !buckets.some((b) => b.id === BUCKET || b.name === BUCKET)) {
      const { error: createErr } = await sb.storage.createBucket(BUCKET, { public: false });
      if (createErr && !String(createErr.message).toLowerCase().includes('already')) {
        console.error('createBucket error:', createErr.message);
        return new Response(JSON.stringify({ ok: false, stage: 'create_bucket', error: createErr.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    const tables = [
      'trytrabby_app_state',
      'trytrabby_cab_forms',
      'bookings',
      'vendors',
      'ledger_txns',
      'imprest_entries',
      'credit_notes',
      'locked_months',
      'staff_profiles',
      'audit_logs',
    ];

    const snapshot: Record<string, unknown> = {
      schemaVersion: 2,
      capturedAt: new Date().toISOString(),
      tables: {},
    };

    const counts: Record<string, number> = {};
    for (const table of tables) {
      const { data, error } = await sb.from(table).select('*');
      if (error) {
        (snapshot.tables as Record<string, unknown>)[table] = { skipped: error.message };
        counts[table] = 0;
      } else {
        (snapshot.tables as Record<string, unknown>)[table] = data || [];
        counts[table] = (data || []).length;
      }
    }

    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `snapshot-${stamp}.json`;
    const body = new TextEncoder().encode(JSON.stringify(snapshot, null, 2));

    const { error: uploadErr } = await sb.storage
      .from(BUCKET)
      .upload(filename, body, { contentType: 'application/json', upsert: true });

    if (uploadErr) {
      console.error('upload error:', uploadErr.message);
      return new Response(JSON.stringify({ ok: false, stage: 'upload', error: uploadErr.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Prune snapshots older than RETENTION_DAYS
    const cutoff = Date.now() - RETENTION_DAYS * 86400 * 1000;
    const { data: files } = await sb.storage.from(BUCKET).list('', { limit: 200 });
    const expired = (files || [])
      .filter((f) => f.name.startsWith('snapshot-') && new Date(f.created_at || 0).getTime() < cutoff)
      .map((f) => f.name);
    if (expired.length > 0) {
      await sb.storage.from(BUCKET).remove(expired);
    }

    console.log('Backup saved:', filename, counts);
    return new Response(JSON.stringify({ ok: true, filename, counts, pruned: expired.length }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    console.error('Backup exception:', err);
    return new Response(JSON.stringify({ ok: false, stage: 'exception', error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
