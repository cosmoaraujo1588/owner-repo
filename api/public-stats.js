// Troca D1: contador público via Worker Cloudflare.
import { sendJson } from "./_supabase.js";

const API = process.env.KAIROS_API_URL || "https://kairos-api-prod.cosmoaraujofirmino.workers.dev";

export default async function handler(req, res) {
  if (req.method !== "GET") return sendJson(res, 405, { error: "Method not allowed" });
  const response = await fetch(`${API}/api/public-stats`, { cache: "no-store" }).catch(() => null);
  if (!response || !response.ok) return sendJson(res, 200, { onlineNow: 0, visitsTotal: 0 });
  return sendJson(res, 200, await response.json());
}
