# Enabling Live Gemini AI (Zero Image Storage)

All 5 Smart AI features already work immediately in the browser with built-in local engines (`Paste-to-Handover`, `SMS/Text Receipt Extractor`, `Ask SalesOps AI`, `Duplicate / Anomaly Guard`, and `WhatsApp Drafts`).

To enable **image screenshot OCR** and **AI quote parsing** with Gemini while keeping your API key hidden and using **0 MB** of Supabase Storage:

1. In Supabase Dashboard → **Edge Functions** → create a function named **`salesops-ai`**.
2. Paste the contents of `supabase_ai_edge_function.ts` and deploy it.
3. Under **Edge Functions → Secrets**, add `GEMINI_API_KEY` with your Google AI Studio key.

Receipt screenshots are sent in memory only, parsed to text (`amount`, `date`, `mode`, `ref`), and immediately discarded—nothing is ever saved to Supabase Storage or your 500 MB Postgres database.
