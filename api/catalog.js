// Troca D1 (24/12/2026): catálogo e salvamento do painel via Worker Cloudflare.
// O painel continua igual (login próprio + PUT /api/catalog); o ADMIN_TOKEN do
// Worker fica só no servidor (env KAIROS_API_ADMIN_TOKEN na Vercel).
import { isAdmin, sendJson } from "./_supabase.js";
import { handleGroupPlanner } from "../lib/group-planner.js";

const API = process.env.KAIROS_API_URL || "https://kairos-api-prod.cosmoaraujofirmino.workers.dev";

export default async function handler(req, res) {
  if (req.query?.resource === "group-planner") return handleGroupPlanner(req, res);
  if (req.method === "GET") return getCatalog(req, res);
  if (req.method === "PUT") return putCatalog(req, res);
  return sendJson(res, 405, { error: "Method not allowed" });
}

async function getCatalog(req, res) {
  res.setHeader("Cache-Control", "no-store, max-age=0, must-revalidate");
  const includeInactive = req.query?.includeInactive === "1";
  if (includeInactive && !isAdmin(req)) return sendJson(res, 401, { error: "Unauthorized" });
  const response = await fetch(`${API}/api/catalog${includeInactive ? "?includeInactive=1" : ""}`, {
    headers: includeInactive ? { "x-admin-token": process.env.KAIROS_API_ADMIN_TOKEN || "" } : {},
    cache: "no-store"
  }).catch(() => null);
  if (!response || !response.ok) return sendJson(res, 502, { error: "API do catalogo indisponivel" });
  return sendJson(res, 200, await response.json());
}

async function putCatalog(req, res) {
  if (!isAdmin(req)) return sendJson(res, 401, { error: "Unauthorized" });
  const body = await readBody(req);
  const response = await fetch(`${API}/api/admin/catalog`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", "x-admin-token": process.env.KAIROS_API_ADMIN_TOKEN || "" },
    body: JSON.stringify(body)
  }).catch(() => null);
  if (!response) return sendJson(res, 502, { error: "API do catalogo indisponivel" });
  const data = await response.json().catch(() => ({}));
  return sendJson(res, response.status, data);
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
