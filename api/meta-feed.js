// FEED DE PRODUTOS PARA A META — GET /api/meta-feed
// Devolve os produtos ativos da loja no formato TSV do Google Shopping,
// aceito pelo Gerenciador de Comercio da Meta como fonte de dados do
// catalogo (URL de feed com atualizacao programada).
// Cada linha usa o id do produto no painel como `id`, o link da pagina do
// produto na loja e a foto com fundo preto/laranja servida do proprio site.
// So entram produtos vendaveis (nome, preco > 0 e link de checkout https).
import { getSupabase, sendJson } from "./_supabase.js";
import { SITE_URL, toTsv } from "./_meta-shop.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return sendJson(res, 405, { error: "Method not allowed" });
  const supabase = getSupabase();
  if (!supabase) return sendJson(res, 503, { error: "Supabase not configured" });

  const { data, error } = await supabase
    .from("products")
    .select("id,title,price,old_price,short_description,description,image_url,checkout_url,active")
    .eq("active", true)
    .order("display_order", { ascending: true });
  if (error) return sendJson(res, 500, { error: error.message });

  const products = (data || []).map((row) => ({
    id: row.id,
    title: row.title,
    price: Number(row.price || 0),
    old_price: row.old_price ? Number(row.old_price) : null,
    short_description: row.short_description || "",
    description: row.description || "",
    image: row.image_url || "",
    checkoutUrl: row.checkout_url || ""
  }));

  const { tsv, count } = toTsv(products);
  res.statusCode = 200;
  res.setHeader("Content-Type", "text/tab-separated-values; charset=utf-8");
  res.setHeader("Cache-Control", "s-maxage=3600, stale-while-revalidate=86400");
  res.setHeader("X-Kairos-Feed-Products", String(count));
  res.setHeader("X-Kairos-Feed-Site", SITE_URL);
  res.end(tsv);
}
