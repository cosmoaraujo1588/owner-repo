// META — funcao unica (o plano Hobby da Vercel permite no maximo 12 funcoes
// serverless por deploy; a loja ja tinha 12 e o feed + o checkout somariam 14).
// As duas rotas continuam com os mesmos enderecos publicos, via rewrite em
// vercel.json:
//   /api/meta-feed     -> /api/meta?route=feed
//   /api/meta-checkout -> /api/meta?route=checkout
// O comportamento e o mesmo dos antigos api/meta-feed.js e api/meta-checkout.js.
import { getSupabase, sendJson, slugify } from "./_supabase.js";
import { SITE_URL, toTsv, parseCheckoutQuery } from "./_meta-shop.js";

export default async function handler(req, res) {
  const route = String(req.query?.route || "");
  if (route === "feed") return handleFeed(req, res);
  if (route === "checkout") return handleCheckout(req, res);
  return sendJson(res, 404, { error: "Not found" });
}

// FEED DE PRODUTOS PARA A META — GET /api/meta-feed
// Devolve os produtos ativos da loja no formato TSV do Google Shopping,
// aceito pelo Gerenciador de Comercio da Meta como fonte de dados do
// catalogo (URL de feed com atualizacao programada). Cada linha usa o id
// do produto no painel como `id`, o link da pagina do produto na loja e
// a foto com fundo preto/laranja servida do proprio site. So entram
// produtos vendaveis (nome, preco > 0 e link de checkout https).
async function handleFeed(req, res) {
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

// CHECKOUT DA META — GET /api/meta-checkout
// URL de finalizacao da compra da Loja do Facebook/Instagram, cadastrada no
// Gerenciador de Comercio. A Meta abre esta URL com o carrinho na query:
//   ?products=ID:quantidade,ID:quantidade [&coupon=CUPOM] [&cart_origin=facebook|instagram]
// (formato antigo: ?content_ids=ID,ID)
//
// Cada produto da loja tem seu proprio checkout de pagamento externo, entao
// nao existe um carrinho unico no site. Por decisao do dono, o cliente e
// levado para a PAGINA DO PRODUTO NA LOJA (/produto/<slug>) do primeiro
// produto do carrinho — la ele ve foto, preco e o botao Comprar, que abre
// o checkout de pagamento daquele produto. Com varios produtos, vai para a
// pagina do primeiro; sem produto reconhecido (ou sem parametros, como no
// teste da Meta), vai para a pagina inicial da loja.
// O cupom da Meta nao e aplicado: os checkouts externos nao recebem cupom.
async function handleCheckout(req, res) {
  if (req.method !== "GET") {
    res.statusCode = 405;
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    return res.end("Method not allowed");
  }
  res.setHeader("Cache-Control", "no-store, max-age=0, must-revalidate");

  const items = parseCheckoutQuery(req.query || {});
  let target = `${SITE_URL}/`;

  if (items.length) {
    const supabase = getSupabase();
    if (supabase) {
      const ids = [...new Set(items.map((item) => item.id))];
      const { data } = await supabase
        .from("products")
        .select("id,title")
        .eq("active", true)
        .in("id", ids);
      const byId = new Map((data || []).map((row) => [String(row.id), row]));
      const first = items.map((item) => byId.get(item.id)).find(Boolean);
      if (first) target = `${SITE_URL}/produto/${encodeURIComponent(slugify(first.title || first.id))}`;
    }
  }

  res.statusCode = 302;
  res.setHeader("Location", target);
  res.end();
}
