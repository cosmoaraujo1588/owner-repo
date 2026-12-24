// Troca D1: eventos do front e relatório do painel via Worker Cloudflare.
// O relatório GA4 (admin, ?ga=1) continua direto, como antes.
import { isAdmin, sendJson } from "./_supabase.js";
import { gaReport } from "./_ga4.js";

const API = process.env.KAIROS_API_URL || "https://kairos-api-prod.cosmoaraujofirmino.workers.dev";

export default async function handler(req, res) {
  if (req.method === "POST") {
    const body = await readBody(req);
    const response = await fetch(`${API}/api/eventos`, {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
    }).catch(() => null);
    if (!response || !response.ok) return sendJson(res, 202, { ok: true, local: true });
    return sendJson(res, 200, { ok: true });
  }
  if (req.method !== "GET") return sendJson(res, 405, { error: "Method not allowed" });
  if (!isAdmin(req)) return sendJson(res, 401, { error: "Unauthorized" });
  if (req.query?.ga) return sendJson(res, 200, await gaReport({ days: req.query.days }));
  const response = await fetch(`${API}/api/eventos`, {
    headers: { "x-admin-token": process.env.KAIROS_API_ADMIN_TOKEN || "" }, cache: "no-store"
  }).catch(() => null);
  if (!response || !response.ok) return sendJson(res, 502, { error: "API indisponivel" });
  return sendJson(res, 200, await response.json());
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => raw += chunk);
    req.on("end", () => {
      try { resolve(JSON.parse(raw || "{}")); }
      catch { resolve({}); }
    });
  });
}
