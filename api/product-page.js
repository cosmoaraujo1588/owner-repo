import { readFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { cleanText, slugify } from "./_supabase.js";
const API = process.env.KAIROS_API_URL || "https://kairos-api-prod.cosmoaraujofirmino.workers.dev";

const PUBLIC_SITE_URL = "https://www.kairosshopping.com.br";

// FOTOS-FUNDO-PRETO-LARANJA: os 33 produtos aprovados usam a foto com fundo
// preto/laranja servida pelo ImageKit; a chave e o nome do arquivo original
// no Supabase. As fotos locais em /assets/produtos/ ficam como reserva (fallback).
const LOCAL_PRODUCT_IMAGES = {
  "par-de-joelheiras-de-compressao-ortopedica-mwks-6906-1780784064961.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/par-de-joelheiras-de-compressao-ortopedica-mwks-6906.webp",
  "baba-eletronica-digital-com-camera-vb601-visao-noturna-monitoramento-1781391491317.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/baba-eletronica-digital-com-camera-vb601-visao-noturna-monitoramento.webp",
  "bolsa-termica-lancheira-para-marmita-com-bolso-lateral-cores-sortidas-1792434134843.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/bolsa-termica-lancheira-para-marmita-com-bolso-lateral-cores-sortidas.webp",
  "massageador-eletrico-cabeca-e-corpo-recarregavel-3-velocidades-com-4-cabecas-de-massagem-bivolt-cores-sortidas-a-jf24-1780511736081.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/massageador-eletrico-cabeca-e-corpo-recarregavel-3-velocidades-com-4-cabecas-de-massagem-bivolt-cores-sortidas-a-jf24.webp",
  "removedor-de-pelos-e-papa-bolinha-eletrico-recarregavel-alta-performance-1780511771147.png": "https://ik.imagekit.io/noz7mzntg/produtos/removedor-de-pelos-e-papa-bolinha-eletrico-recarregavel-alta-performance.webp",
  "kit-10-envelopes-oficiais-panini-copa-do-mundo-fifa-2026-70-figurinhas-1780511789405.png": "https://ik.imagekit.io/noz7mzntg/produtos/kit-10-envelopes-oficiais-panini-copa-do-mundo-fifa-2026-70-figurinhas.webp",
  "album-copa-do-mundo-fifa-2026-livro-ilustrado-colecionavel-1780511814422.png": "https://ik.imagekit.io/noz7mzntg/produtos/album-copa-do-mundo-fifa-2026-livro-ilustrado-colecionavel.webp",
  "1-envelope-panini-de-figurinhas-com-7-cromos-copa-do-mundo-fifa-2026-1780511835597.png": "https://ik.imagekit.io/noz7mzntg/produtos/1-envelope-panini-de-figurinhas-com-7-cromos-copa-do-mundo-fifa-2026.webp",
  "mini-aspirador-automotivo-portatil-recarregavel-premium-potencia-e-praticidade-ao-seu-alcance-1780511853257.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/mini-aspirador-automotivo-portatil-recarregavel-premium-potencia-e-praticidade-ao-seu-alcance.webp",
  "conjunto-de-12-pecas-torcedor-copa-do-mundo-2026-1780511988994.png": "https://ik.imagekit.io/noz7mzntg/produtos/conjunto-de-12-pecas-torcedor-copa-do-mundo-2026.webp",
  "jarra-garrafa-termica-1l-preto-com-termometro-digital-1780512001712.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/jarra-garrafa-termica-1l-preto-com-termometro-digital.webp",
  "p9-fone-de-ouvido-bluetooth-air-s-fio-wireless-headphone-aj-d24-preto-1780512017660.png": "https://ik.imagekit.io/noz7mzntg/produtos/p9-fone-de-ouvido-bluetooth-air-s-fio-wireless-headphone-aj-d24-preto.webp",
  "controle-sem-fio-para-playstation-4-com-iluminacao-led-e-conexao-wireless-1780512032963.png": "https://ik.imagekit.io/noz7mzntg/produtos/controle-sem-fio-para-playstation-4-com-iluminacao-led-e-conexao-wireless.webp",
  "mini-pistola-de-massagem-eletrica-com-acessorios-e-6-modos-de-velocidade-cores-sortidas-1780512052325.png": "https://ik.imagekit.io/noz7mzntg/produtos/mini-pistola-de-massagem-eletrica-com-acessorios-e-6-modos-de-velocidade-cores-sortidas.webp",
  "relogio-digital-skmei-1780512071089.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/relogio-digital-skmei.webp",
  "mini-projetor-portatil-led-1080p-600-lumens-hdmi-yg300-1780897340916.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/mini-projetor-portatil-led-1080p-600-lumens-hdmi-yg300.webp",
  "preto-escova-alisadora-eletrica-bivolt-1781240023594.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/preto-escova-alisadora-eletrica-bivolt.webp",
  "calcinha-feminina-tamanho-grande-respiravel-com-embalagem-individual-1781246213919.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/calcinha-feminina-tamanho-grande-respiravel-com-embalagem-individual.webp",
  "mini-massageador-eletrico-portatil-recarregavel-eletroterapia-pescoco-1781310548090.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/mini-massageador-eletrico-portatil-recarregavel-eletroterapia-pescoco.webp",
  "gel-de-massagem-corporal-para-joelhos-ombros-e-articulacoes-1781378700412.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/gel-de-massagem-corporal-para-joelhos-ombros-e-articulacoes.webp",
  "camisa-masculina-manga-longa-stretch-antiamassado-corte-europeu-tam-43-1781936214302.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/camisa-masculina-manga-longa-stretch-antiamassado-corte-europeu-tam-43.webp",
  "jogo-de-ferramentas-com-46-pecas-soquete-aco-c-maleta-uso-automotivel-e-domestico-cores-sortidas-1782002027189.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/jogo-de-ferramentas-com-46-pecas-soquete-aco-c-maleta-uso-automotivel-e-domestico-cores-sortidas.webp",
  "adesivo-de-silicone-anti-rugas-1783641525686.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/adesivo-de-silicone-anti-rugas.webp",
  "bracelete-feminino-vintage-com-perolas-e-detalhes-dourados-estilo-europeu-1793653110147.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/bracelete-feminino-vintage-com-perolas-e-detalhes-dourados-estilo-europeu.webp",
  "rede-pisca-pisca-natal-96-leds-1-5m-branco-frio-110v-bp-n016-1793650361856.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/rede-pisca-pisca-natal-96-leds-1-5m-branco-frio-110v-bp-n016.webp",
  "projetor-de-natal-astronauta-bivolt-1794711769817.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/projetor-de-natal-astronauta-bivolt.webp",
  "esfoliante-facial-2-0-para-skincare-1794963234031.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/esfoliante-facial-2-0-para-skincare.webp",
  "fone-de-ouvido-bluetooth-air-s-fio-wireless-headphone-aj-d24-prata-p9-1795150993480.png": "https://ik.imagekit.io/noz7mzntg/produtos/fone-de-ouvido-bluetooth-air-s-fio-wireless-headphone-aj-d24-prata-p9.webp",
  "produto-ferro-de-passar-a-vapor-aj-120-cores-sortidas-1796176908803.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/produto-ferro-de-passar-a-vapor-aj-120-cores-sortidas.webp",
  "kit-skincare-completo-com-serum-de-niacinamida-limpeza-tonico-e-creme-facial-1796436194745.png": "https://ik.imagekit.io/noz7mzntg/produtos/kit-skincare-completo-com-serum-de-niacinamida-limpeza-tonico-e-creme-facial.webp",
  "pincel-de-base-170-chanfrado-para-contorno-e-acabamento-1781398557382.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/pincel-de-base-170-chanfrado-para-contorno-e-acabamento.webp",
  "calca-legging-academia-suplex-lisa-premium-nao-transparece-rosa-g-1780511749374.jpg": "https://ik.imagekit.io/noz7mzntg/produtos/calca-legging-academia-suplex-lisa-premium-nao-transparece-rosa-g.webp",
  "aparador-de-pelos-nariz-1780641691442.png": "https://ik.imagekit.io/noz7mzntg/produtos/aparador-de-pelos-nariz.webp",
};
function localProductImage(imageUrl, siteUrl) {
  const file = String(imageUrl || "").split("?")[0].split("/").pop();
  const local = LOCAL_PRODUCT_IMAGES[file];
  return local ? (local.startsWith("http") ? local : `${siteUrl}${local}`) : absoluteUrl(imageUrl, siteUrl);
}

// OG LARGO 1200x630: a previa do Facebook/WhatsApp usa a versao larga
// /assets/produtos/og/<base>-og.webp (foto quadrada 630x630 centralizada
// num canvas preto 1200x630) quando o arquivo existir em public/; sem
// ela, volta para a foto quadrada.
function wideOgImage(image, siteUrl) {
  const prefix = image.startsWith("https://ik.imagekit.io/noz7mzntg/produtos/") ? "https://ik.imagekit.io/noz7mzntg/produtos/" : `${siteUrl}/assets/produtos/`;
  if (!image.startsWith(prefix) || !image.toLowerCase().endsWith(".webp")) return image;
  const base = image.slice(prefix.length, -".webp".length);
  if (!base || base.includes("/") || base.includes("..")) return image;
  const widePath = path.join(process.cwd(), "public", "assets", "produtos", "og", `${base}-og.webp`);
  return existsSync(widePath) ? `${siteUrl}/assets/produtos/og/${base}-og.webp` : image;
}

export default async function handler(req, res) {
  const slug = cleanText(req.query?.slug || "", 180);
  const product = await findProduct(slug, req);
  const html = await readFile(path.join(process.cwd(), "public", "index.html"), "utf8");
  const siteUrl = requestOrigin(req);
  const finalHtml = product ? injectProductMeta(html, product, slug, siteUrl) : injectBase(html);
  res.statusCode = product ? 200 : 404;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  res.end(finalHtml);
}

/* Correcao 2026-12-23: o seed ganhou um IIFE (topo Mais vendidos) depois do array; usar lastIndexOf("]") capturava o fechamento desse script e o JSON.parse falhava, gerando 404. Parsear so o primeiro array, balanceando chaves e ignorando strings. */ function parseSeedProducts(seed) { const start = seed.indexOf("["); if (start < 0) return []; let depth = 0; let inString = false; let escaped = false; for (let i = start; i < seed.length; i += 1) { const ch = seed[i]; if (inString) { if (escaped) escaped = false; else if (ch.charCodeAt(0) === 92) escaped = true; else if (ch === '"') inString = false; continue; } if (ch === '"') inString = true; else if (ch === "[" || ch === "{") depth += 1; else if (ch === "]" || ch === "}") { depth -= 1; if (depth === 0) return JSON.parse(seed.slice(start, i + 1)); } } return []; } async function loadSeedText(req) { try { return await readFile(path.join(process.cwd(), "public/data/seed-products.js"), "utf8"); } catch { const host = req && req.headers && req.headers.host; const origins = [host ? `https://${host}` : null, PUBLIC_SITE_URL].filter(Boolean); for (const origin of origins) { try { const response = await fetch(`${origin}/data/seed-products.js`); if (response.ok) return await response.text(); } catch { /* tenta a proxima origem */ } } throw new Error("seed indisponivel"); } } async function findProduct(slug, req) {
  if (!slug) return null;
  const response = await fetch(`${API}/api/catalog`, { cache: "no-store" }).catch(() => null);
  if (response && response.ok) {
    const catalog = await response.json().catch(() => ({}));
    const found = (catalog.products || []).find((product) => slugify(product.title || product.id) === slug || product.id === slug);
    if (found) return { ...found, old_price: found.oldPrice, short_description: found.shortDescription, image_url: found.image, checkout_url: found.checkoutUrl };
  }
  // Emergencia 2026-12-21: com o Supabase restrito, a pagina do produto usa
  // o catalogo reserva (seed) para nao retornar 404 nos links compartilhados.
  try {
    const seed = await loadSeedText(req);
    const products = parseSeedProducts(seed);
    const item = products.find((product) => product.visible !== false && (product.id === slug || slugify(product.title || product.id) === slug));
    if (!item) return null;
    return {
      id: item.id,
      title: item.title,
      category: item.category,
      subcategory: item.subcategory,
      price: item.price,
      old_price: item.oldPrice,
      short_description: item.shortDescription,
      description: item.description,
      image_url: item.image,
      checkout_url: item.checkoutUrl,
      active: true
    };
  } catch {
    return null;
  }
}

function injectProductMeta(html, product, slug, siteUrl) {
  const title = cleanText(product.title, 180);
  const description = cleanText(product.short_description || product.description || "Produto Kairos Shopping", 180);
  const image = localProductImage(product.image_url || "/assets/kairos-hero-abertura.webp", siteUrl);
  const url = `${siteUrl}/produto/${encodeURIComponent(slug)}`;
  const category = cleanText(product.category || "Produtos", 100);
  const price = Number(product.price || 0).toFixed(2);
  // COMPARTILHAMENTO: a foto do produto no site e quadrada 800x800, mas a
  // previa de link (og:image) usa a versao larga 1200x630 de
  // /assets/produtos/og/ quando existir — o Facebook exibe imagem quadrada
  // de link bem grande e alta, e o formato largo deixa o cartao mais baixo
  // e compacto. Sem versao larga, a foto quadrada continua como fallback.
  // A capa da home continua 1200x630. Foto original (fora do lote) nao tem
  // dimensao conhecida aqui: as tags de largura/altura sao removidas e o
  // Facebook e o WhatsApp leem o tamanho real da imagem.
  const ogImage = wideOgImage(image, siteUrl);
  const isWideOgImage = ogImage !== image;
  const isLocalProductImage = image.startsWith(`${siteUrl}/assets/produtos/`) || image.startsWith("https://ik.imagekit.io/noz7mzntg/produtos/");
  const isImageKitImage = image.includes("ik.imagekit.io");
  const imageWidth = isWideOgImage ? "1200" : isLocalProductImage ? "800" : isImageKitImage ? "1200" : "";
  const imageHeight = isWideOgImage ? "630" : isLocalProductImage ? "800" : isImageKitImage ? "1200" : "";
  const imageType = /\.png(\?|$)/i.test(ogImage) ? "image/png" : /\.webp(\?|$)/i.test(ogImage) ? "image/webp" : "image/jpeg";
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Product",
        "@id": `${url}#product`,
        name: title,
        image,
        description,
        category,
        brand: { "@type": "Brand", name: "Kairos Shopping" },
        offers: {
          "@type": "Offer",
          priceCurrency: "BRL",
          price: Number(product.price || 0).toFixed(2),
          availability: "https://schema.org/InStock",
          url
        }
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${siteUrl}/` },
          { "@type": "ListItem", position: 2, name: category, item: `${siteUrl}/#categorias` },
          { "@type": "ListItem", position: 3, name: title, item: url }
        ]
      }
    ]
  };
  return injectBase(html)
    .replace(/<title>.*?<\/title>/, `<title>${escapeHtml(title)} | Kairos Shopping</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${escapeHtml(description)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${escapeHtml(title)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${escapeHtml(description)}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${escapeHtml(ogImage)}">`)
    .replace(/<meta property="og:image:secure_url" content="[^"]*">/, `<meta property="og:image:secure_url" content="${escapeHtml(ogImage)}">`)
    .replace(/<meta property="og:image:type" content="[^"]*">/, `<meta property="og:image:type" content="${imageType}">`)
    .replace(/<meta property="og:image:width" content="[^"]*">/, imageWidth ? `<meta property="og:image:width" content="${imageWidth}">` : "")
    .replace(/<meta property="og:image:height" content="[^"]*">/, imageHeight ? `<meta property="og:image:height" content="${imageHeight}">` : "")
    .replace(/<meta property="og:image:alt" content="[^"]*">/, `<meta property="og:image:alt" content="${escapeHtml(title)}">`)
    .replace(/<meta property="og:type" content="[^"]*">/, `<meta property="og:type" content="product">
    <meta property="product:price:amount" content="${price}">
    <meta property="product:price:currency" content="BRL">
    <meta property="product:availability" content="instock">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${escapeHtml(url)}">`)
    .replace(/<meta name="twitter:title" content="[^"]*">/, `<meta name="twitter:title" content="${escapeHtml(title)}">`)
    .replace(/<meta name="twitter:description" content="[^"]*">/, `<meta name="twitter:description" content="${escapeHtml(description)}">`)
    .replace(/<meta name="twitter:image" content="[^"]*">/, `<meta name="twitter:image" content="${escapeHtml(image)}">`)
    .replace(/<meta name="twitter:url" content="[^"]*">/, `<meta name="twitter:url" content="${escapeHtml(url)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${escapeHtml(url)}">`)
    .replace(/<link rel="alternate" hreflang="pt-BR" href="[^"]*">/, `<link rel="alternate" hreflang="pt-BR" href="${escapeHtml(url)}">`)
    .replace(/<link rel="alternate" hreflang="x-default" href="[^"]*">/, `<link rel="alternate" hreflang="x-default" href="${escapeHtml(url)}">`)
    .replace(/<script type="application\/ld\+json" id="structuredData">[\s\S]*?<\/script>/, `<script type="application/ld+json" id="structuredData">${JSON.stringify(jsonLd)}</script>`);
}

function injectBase(html) {
  return html.includes("<base href=") ? html : html.replace("<head>", '<head><base href="/">');
}

function requestOrigin(req) {
  const configured = process.env.PUBLIC_SITE_URL || process.env.SITE_URL || process.env.APP_URL || process.env.BASE_URL || PUBLIC_SITE_URL;
  return String(configured).replace(/\/+$/, "");
}

function absoluteUrl(value, siteUrl) {
  try {
    return new URL(value || "/", siteUrl).href;
  } catch {
    return `${siteUrl}/assets/kairos-hero-abertura.webp`;
  }
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
