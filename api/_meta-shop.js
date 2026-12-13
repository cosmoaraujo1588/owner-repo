// FEED E CHECKOUT DA META — funcoes puras (sem Supabase), testaveis com node.
// Usado por api/meta-feed.js (feed do catalogo) e api/meta-checkout.js
// (endpoint que recebe o carrinho da Loja do Facebook/Instagram).
//
// Decisao do dono (2026-12-08): o checkout da Meta NAO vai direto para o
// link de pagamento externo de cada produto. Ele leva o cliente para a
// pagina do produto NA LOJA (/produto/<slug>), onde o botao Comprar leva
// ao checkout de pagamento daquele produto. Assim o cliente cai na loja,
// ve o produto com foto/preco e finaliza pelo fluxo normal da loja.

export const SITE_URL = "https://www.kairosshopping.com.br";

export function cleanText(value, limit = 5000) {
  return String(value ?? "")
    .replace(/[\u0000-\u001f<>]/g, "")
    .trim()
    .slice(0, limit);
}

export function slugify(value) {
  return cleanText(value, 160)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "produto";
}

// Link da pagina do produto na loja (mesma regra de api/product-page.js).
export function productPageUrl(product) {
  return `${SITE_URL}/produto/${encodeURIComponent(slugify(product.title || product.id))}`;
}

// Foto do produto com fundo preto/laranja servida pelo ImageKit.
// Os arquivos locais seguem o nome da foto original do Supabase sem o
// sufixo numerico e com extensao .webp. Sem foto local, retorna null e
// quem chama usa a URL original do Supabase.
export function localProductImageUrl(imageUrl) {
  const file = String(imageUrl || "").split("?")[0].split("/").pop();
  if (!file) return null;
  const base = file.replace(/\.[^.]+$/, "").replace(/-\d{10,}$/, "");
  if (!base) return null;
  return `https://ik.imagekit.io/noz7mzntg/produtos/${base}.webp`;
}

export function productImageUrl(product) {
  return localProductImageUrl(product.image || product.image_url) || product.image || product.image_url || "";
}

export function priceBrl(value) {
  const price = Number(value || 0);
  return `${(Number.isFinite(price) ? price : 0).toFixed(2)} BRL`;
}

// Produto pode ir para o feed da Meta: nome, preco > 0 e checkout https valido
// (mesma regra de isPublishable em api/catalog.js).
export function isFeedable(product) {
  const checkout = cleanText(product.checkoutUrl || product.checkout_url, 1400);
  const price = Number(product.price || 0);
  return Boolean(cleanText(product.title, 240)) && price > 0 && /^https:\/\/[^\s?]+(\?[^?\s]*)?$/i.test(checkout);
}

// Uma linha do feed no formato Google Shopping / Meta.
export function feedRow(product) {
  const price = Number(product.price || 0);
  const oldPrice = Number(product.old_price ?? product.oldPrice ?? 0);
  const description = cleanText(
    product.shortDescription || product.short_description || product.description || "Produto Kairos Shopping",
    5000
  );
  return {
    id: String(product.id),
    title: cleanText(product.title, 200),
    description,
    link: productPageUrl(product),
    image_link: productImageUrl(product),
    price: priceBrl(oldPrice > price ? oldPrice : price),
    sale_price: oldPrice > price ? priceBrl(price) : "",
    availability: "in stock",
    condition: "new",
    brand: "Kairos Shopping"
  };
}

const FEED_COLUMNS = [
  "id",
  "title",
  "description",
  "link",
  "image_link",
  "price",
  "sale_price",
  "availability",
  "condition",
  "brand"
];

function tsvCell(value) {
  return String(value ?? "").replace(/[\t\r\n]+/g, " ").trim();
}

export function toTsv(products) {
  const rows = products.filter(isFeedable).map(feedRow);
  const lines = [FEED_COLUMNS.join("\t")];
  for (const row of rows) lines.push(FEED_COLUMNS.map((col) => tsvCell(row[col])).join("\t"));
  return { tsv: lines.join("\n") + "\n", count: rows.length };
}

// Parametro `products` da Meta: "ID:quantidade,ID:quantidade" (ex.: "abc:2,xyz:1").
// Aceita tambem so o ID sem quantidade (vira 1) e ignora pedacos vazios.
export function parseProductsParam(value) {
  return String(value || "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [id, qty] = part.split(":");
      const quantity = Math.max(1, parseInt(qty, 10) || 1);
      return { id: String(id || "").trim(), quantity };
    })
    .filter((item) => item.id);
}

// Le os parametros que a Meta pode enviar ao endpoint de checkout:
// `products` (formato atual), `content_ids` (lista separada por virgula,
// formato antigo) e `id`/`product_id`/`sku` (produto unico).
export function parseCheckoutQuery(query = {}) {
  if (query.products) return parseProductsParam(query.products);
  if (query.content_ids) {
    return String(query.content_ids)
      .split(",")
      .map((id) => String(id || "").trim())
      .filter(Boolean)
      .map((id) => ({ id, quantity: 1 }));
  }
  const single = query.id || query.product_id || query.sku;
  if (single) return [{ id: String(single).trim(), quantity: 1 }];
  return [];
}
