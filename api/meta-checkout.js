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
import { getSupabase, slugify } from "./_supabase.js";
import { SITE_URL, parseCheckoutQuery } from "./_meta-shop.js";

export default async function handler(req, res) {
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
