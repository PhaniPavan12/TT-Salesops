// Supabase Edge Function: Salesops-ai
// Processes WhatsApp quotes and receipt screenshots IN MEMORY ONLY (0 bytes stored in DB or Storage).
// Set secret in Supabase: GEMINI_API_KEY
// Supports new Google AI Studio AQ. auth keys + auto-discovers available Flash model for your project.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

async function discoverCandidateModels(apiKey: string): Promise<string[]> {
  const defaults = [
    "gemini-flash-latest",
    "gemini-3-flash-preview",
    "gemini-2.5-flash",
    "gemini-2.5-flash-lite",
    "gemini-2.0-flash",
  ];
  try {
    const res = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
      headers: { "x-goog-api-key": apiKey },
    });
    if (!res.ok) return defaults;
    const data = await res.json();
    const list: string[] = (data?.models || [])
      .filter((m: any) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
      .map((m: any) => String(m.name || "").replace(/^models\//, ""))
      .filter((n: string) => n && /gemini/i.test(n) && /flash/i.test(n) && !/image|tts|audio|live|embedding|robotics/i.test(n));
    // Prefer newest stable/latest flash models first
    list.sort((a, b) => {
      const score = (x: string) => (x.includes("latest") ? 0 : x.includes("3.") || x.includes("3-") ? 1 : x.includes("2.5-flash") && !x.includes("lite") ? 2 : 3);
      return score(a) - score(b);
    });
    return Array.from(new Set([...list, ...defaults])).slice(0, 6);
  } catch {
    return defaults;
  }
}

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
    const apiKey = (Deno.env.get("GEMINI_API_KEY") || "").trim();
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

    const reqPayload = JSON.stringify({
      contents: [{ parts }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.1 },
    });

    const models = await discoverCandidateModels(apiKey);
    let aiJson: any = null;
    let lastErr = "";

    for (const model of models) {
      // Try header auth first (official for AQ. keys), then ?key= fallback
      const attempts = [
        { url: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey } },
        { url: `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`, headers: { "Content-Type": "application/json" } },
      ];
      for (const a of attempts) {
        const aiRes = await fetch(a.url, { method: "POST", headers: a.headers, body: reqPayload });
        const json = await aiRes.json().catch(() => ({}));
        if (aiRes.ok && json?.candidates?.[0]?.content?.parts?.[0]?.text) {
          aiJson = json;
          break;
        }
        lastErr = `[${model} HTTP ${aiRes.status}] ${json?.error?.message || "Empty response"}`;
        // Don't retry same model with query param if it's a quota/404-model error
        if (aiRes.status === 429) break;
      }
      if (aiJson) break;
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
