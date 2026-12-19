// Supabase Edge Function: Salesops-ai
// Processes WhatsApp quotes and receipt screenshots IN MEMORY ONLY (0 bytes stored in DB or Storage).
// Set secret in Supabase: GEMINI_API_KEY
// Note: Turn "Verify JWT with legacy secret" OFF if your app uses Supabase's newer sb_publishable_... key.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const authHeader = req.headers.get("Authorization") || "";
  const apiKeyHdr = req.headers.get("apikey") || "";
  if (!authHeader.startsWith("Bearer ") && !apiKeyHdr) {
    return new Response(JSON.stringify({ error: "Unauthorized: missing API key or Bearer token" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
  try {
    const apiKey = Deno.env.get("GEMINI_API_KEY");
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "GEMINI_API_KEY secret not set in Supabase Edge Functions" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const body = await req.json();
    const { action, text, imageBase64, mimeType, catalog } = body || {};

    let parts: any[] = [];
    if (action === "scan_receipt" && imageBase64) {
      parts = [
        {
          text: "Extract payment details from this UPI/bank transfer screenshot (GPay, PhonePe, Paytm, HDFC, etc.). Return ONLY valid JSON with keys: amount (integer INR), date (YYYY-MM-DD or empty string), mode ('Current Account' | 'Savings Account' | 'Cash' | ''), ref (UTR/RRN/UPI transaction ID string or ''). Do not include markdown fences.",
        },
        { inline_data: { mime_type: mimeType || "image/jpeg", data: imageBase64 } },
      ];
    } else if (action === "parse_quote" && text) {
      parts = [
        {
          text: `Parse this tour operator WhatsApp/email quote into JSON ONLY with keys: clientName, clientPhone, nights (number), startDate (YYYY-MM-DD or ''), sellingPrice (number), advancePaid (number), hotels (array of {island, name, checkIn, nights, cost, charged}), ferries (array of {name, loc, checkIn, cost, charged}). Match hotel names to this catalog when possible: ${JSON.stringify(Object.keys(catalog || {}))}. Quote:\n${text}`,
        },
      ];
    } else {
      return new Response(JSON.stringify({ error: "Unsupported action or missing payload" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
    let aiJson: any = null;
    let lastErr = "";
    for (const model of models) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
      const aiRes = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
        }),
      });
      const json = await aiRes.json().catch(() => ({}));
      if (aiRes.ok && json?.candidates?.[0]?.content?.parts?.[0]?.text) {
        aiJson = json;
        break;
      }
      lastErr = json?.error?.message || `Gemini HTTP ${aiRes.status} on ${model}`;
    }

    if (!aiJson) {
      return new Response(JSON.stringify({ error: lastErr || "Gemini returned an empty response" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rawText = String(aiJson.candidates[0].content.parts[0].text || "{}")
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
    const parsed = JSON.parse(rawText);

    return new Response(
      JSON.stringify(action === "scan_receipt" ? { receipt: parsed } : { parsed }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
