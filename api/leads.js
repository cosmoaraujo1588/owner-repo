// Troca D1: leads via Worker Cloudflare (mesma rota/formato de antes).
import { isAdmin, sendJson } from "./_supabase.js";

const API = process.env.KAIROS_API_URL || "https://kairos-api-prod.cosmoaraujofirmino.workers.dev";

export default async function handler(req, res) {
  if (req.method === "GET") {
    if (!isAdmin(req)) return sendJson(res, 401, { error: "Unauthorized" });
    const response = await fetch(`${API}/api/leads`, {
      headers: { "x-admin-token": process.env.KAIROS_API_ADMIN_TOKEN || "" }, cache: "no-store"
    }).catch(() => null);
    if (!response || !response.ok) return sendJson(res, 502, { error: "API indisponivel" });
    return sendJson(res, 200, await response.json());
  }
  if (req.method !== "POST") return sendJson(res, 405, { error: "Method not allowed" });
  const body = await readBody(req);
  const response = await fetch(`${API}/api/leads`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  }).catch(() => null);
  if (!response || !response.ok) return sendJson(res, 502, { error: "API indisponivel" });
  return sendJson(res, 200, { ok: true });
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
