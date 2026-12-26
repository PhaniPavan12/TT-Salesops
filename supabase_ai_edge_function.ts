// Supabase Edge Function: Salesops-ai
// Processes WhatsApp quotes, receipt screenshots (IN MEMORY ONLY - 0 bytes stored), and Smart Assistant chat.
// Set secret in Supabase: GEMINI_API_KEY
// Uses active Gemini 3.5+/3.8+ Flash models (gemini-2.5-flash deprecated Dec 1, 2026; gemini-2.0-flash shut down Jun 1, 2026).
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const ACTIVE_DEFAULT_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-3.8-flash",
  "gemini-3.1-flash-lite",
  "gemini-flash-latest",
];

async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs = 12000): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function discoverFallbackModels(apiKey: string): Promise<string[]> {
  try {
    const res = await fetchWithTimeout(
      "https://generativelanguage.googleapis.com/v1beta/models",
      { headers: { "x-goog-api-key": apiKey } },
      6000
    );
    if (!res.ok) return [];
    const data = await res.json();
    const list: string[] = (data?.models || [])
      .filter((m: any) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
      .map((m: any) => String(m.name || "").replace(/^models\//, ""))
      .filter((n: string) =>
        n &&
        /gemini/i.test(n) &&
        /flash/i.test(n) &&
        !/image|tts|audio|live|embedding|robotics|1\.5|2\.0|2\.5-pro|2\.5-flash(?!-lite)/i.test(n)
      );
    const score = (x: string) => {
      if (x.includes("3.5-flash-lite")) return 0;
      if (x.includes("3.8-flash")) return 1;
      if (x.includes("3.5-flash")) return 2;
      if (x.includes("3.1-flash-lite")) return 3;
      if (x.includes("flash-latest")) return 4;
      return 5;
    };
    list.sort((a, b) => score(a) - score(b));
    return list.filter((m) => !ACTIVE_DEFAULT_MODELS.includes(m)).slice(0, 3);
  } catch {
    return [];
  }
}

function extractFirstJsonObject(raw: string): Record<string, any> {
  const cleaned = String(raw || "{}")
    .replace(/```(?:json)?/gi, "")
    .replace(/```/g, "")
    .trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("Model did not return valid JSON");
  }
}

async function callModelOnce(model: string, apiKey: string, reqPayload: string): Promise<{ ok: boolean; json?: any; err?: string; status?: number }> {
  const baseUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
  try {
    let aiRes = await fetchWithTimeout(
      baseUrl,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
        body: reqPayload,
      },
      12000
    );
    if (aiRes.status === 401 || aiRes.status === 403) {
      aiRes = await fetchWithTimeout(
        `${baseUrl}?key=${encodeURIComponent(apiKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: reqPayload,
        },
        12000
      );
    }
    const json = await aiRes.json().catch(() => ({}));
    if (aiRes.ok && json?.candidates?.[0]?.content?.parts?.[0]?.text) {
      return { ok: true, json };
    }
    return {
      ok: false,
      status: aiRes.status,
      err: `[${model} HTTP ${aiRes.status}] ${json?.error?.message || "Empty response"}`,
    };
  } catch (e: any) {
    const isAbort = e?.name === "AbortError";
    return {
      ok: false,
      status: isAbort ? 504 : 502,
      err: `[${model}] ${isAbort ? "Timed out after 12s" : String(e?.message || e)}`,
    };
  }
}

async function runWithModelFallback(apiKey: string, reqPayload: string): Promise<{ aiJson: any; modelUsed: string; lastErr: string }> {
  let aiJson: any = null;
  let modelUsed = "";
  let lastErr = "";
  let sawNotFound = false;

  for (const model of ACTIVE_DEFAULT_MODELS) {
    const attempt = await callModelOnce(model, apiKey, reqPayload);
    if (attempt.ok && attempt.json) {
      aiJson = attempt.json;
      modelUsed = model;
      break;
    }
    lastErr = attempt.err || lastErr;
    if (attempt.status === 404) sawNotFound = true;
  }

  if (!aiJson && sawNotFound) {
    const fallbackModels = await discoverFallbackModels(apiKey);
    for (const model of fallbackModels) {
      const attempt = await callModelOnce(model, apiKey, reqPayload);
      if (attempt.ok && attempt.json) {
        aiJson = attempt.json;
        modelUsed = model;
        break;
      }
      lastErr = attempt.err || lastErr;
    }
  }
  return { aiJson, modelUsed, lastErr };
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
    const { action, text, imageBase64, mimeType, catalog, question, history, contextSummary } = body || {};

    if (action === "assistant_chat" && question) {
      const systemPrompt = [
        "You are TryTrabby SalesOps AI — a sharp, concise internal operations & accounting assistant for TryTrabby, a tour operator in the Andaman & Nicobar Islands (Port Blair / Sri Vijaya Puram, Havelock, Neil).",
        "Rules:",
        "- Answer STRICTLY using the LIVE DATA SNAPSHOT provided below. Never invent bookings, vendors, dates, or rupee amounts.",
        "- If a detail isn't in the snapshot, say so clearly and briefly.",
        "- Format responses concisely using short bullet points (•), **bold** key labels/totals, exact INR formatting (₹), Trip IDs, dates, and vendor names.",
        "- When asked to draft a WhatsApp message (for a vendor, hotel, cab vendor, or guest), output a clean, polite, ready-to-send message with real booking/amount details from the snapshot.",
        "- Keep answers tight and actionable — staff read this on phones and tablets.",
      ].join("\n");

      const contents: any[] = [];
      const safeHistory = Array.isArray(history) ? history.slice(-6) : [];
      for (const h of safeHistory) {
        if (!h || !h.text) continue;
        contents.push({
          role: h.role === "user" ? "user" : "model",
          parts: [{ text: String(h.text).slice(0, 1500) }],
        });
      }
      const userPrompt = `LIVE DATA SNAPSHOT (JSON):\n${JSON.stringify(contextSummary || {}).slice(0, 18000)}\n\nUSER QUESTION:\n${String(question).slice(0, 1200)}`;
      contents.push({ role: "user", parts: [{ text: userPrompt }] });

      const reqPayload = JSON.stringify({
        system_instruction: { parts: [{ text: systemPrompt }] },
        contents,
        generationConfig: { temperature: 0.2, maxOutputTokens: 900 },
      });

      const { aiJson, modelUsed, lastErr } = await runWithModelFallback(apiKey, reqPayload);
      if (!aiJson) {
        return new Response(JSON.stringify({ error: lastErr || "Gemini returned an empty response" }), {
          status: 502,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const reply = String(aiJson.candidates[0].content.parts[0].text || "").trim();
      return new Response(JSON.stringify({ reply, modelUsed }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    let parts: any[] = [];
    if (action === "scan_receipt" && imageBase64) {
      parts = [
        {
          text: "Extract payment details from this UPI/bank transfer screenshot (GPay, PhonePe, Paytm, HDFC, etc.). Return ONLY valid JSON with keys: amount (integer INR), date (YYYY-MM-DD or empty string), mode ('Current Account' | 'Savings Account' | 'Cash' | ''), ref (UTR/RRN/UPI transaction ID string or ''). Do not include markdown fences or extra commentary.",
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

    const { aiJson, modelUsed, lastErr } = await runWithModelFallback(apiKey, reqPayload);
    if (!aiJson) {
      return new Response(JSON.stringify({ error: lastErr || "Gemini returned an empty response" }), {
        status: 502,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const rawText = String(aiJson.candidates[0].content.parts[0].text || "{}");
    const parsed = extractFirstJsonObject(rawText);

    return new Response(
      JSON.stringify(action === "scan_receipt" ? { receipt: parsed, modelUsed } : { parsed, modelUsed }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
