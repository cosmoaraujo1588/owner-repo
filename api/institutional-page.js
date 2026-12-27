import { getSupabase, cleanText } from "./_supabase.js";
import { trackingBody, contactBody, EXTRA_CSS, TRACK_JS } from "./_institutional-views.js";

// Como cleanText, mas preserva quebras de linha para separar paragrafos.
export function cleanBlock(value, limit = 12000) {
  return String(value ?? "").replace(/\r\n?/g, "\n").replace(/[\u0000-\u0009\u000b-\u001f<>]/g, "").trim().slice(0, limit);
}
export function paragraphs(text) {
  return String(text).split(/\n{2,}/).map((part) => part.trim()).filter(Boolean).map((part) => `<p>${escapeHtml(part).replace(/\n/g, "<br>")}</p>`).join("");
}

const SITE_URL = "https://www.kairosshopping.com.br";
const EMAIL = "kairosshopping.com.br@gmail.com";
const TRACKING_URL = "https://app.kaiross.com.br/rastreio";

const PAGE_CONFIG = {
  "quem-somos": {
    title: "Quem Somos",
    dbSlugs: ["quem-somos", "sobre"],
    fallback: "A Kairos Shopping e uma loja online criada para oferecer praticidade, variedade e boas oportunidades de compra. Trabalhamos com produtos selecionados, atendimento proximo ao cliente e envio para todo o Brasil."
  },
  privacidade: {
    title: "Politica de Privacidade",
    dbSlugs: ["politica-de-privacidade", "privacidade"],
    fallback: "Respeitamos a privacidade dos clientes. Os dados enviados pelo site sao utilizados para atendimento, comunicacoes solicitadas, seguranca e melhoria da experiencia. Nao vendemos dados pessoais."
  },
  termos: {
    title: "Termos de Uso",
    dbSlugs: ["termos-de-uso", "termos"],
    fallback: "Os produtos podem ser vendidos por plataformas parceiras externas. Cada botao Comprar agora direciona para o checkout oficial configurado no produto. Ao utilizar a loja, o cliente concorda com as regras apresentadas no checkout correspondente."
  },
  "trocas-e-devolucoes": {
    title: "Trocas e Devolucoes",
    dbSlugs: ["trocas-e-devolucoes", "trocas"],
    fallback: "Solicitacoes de troca, devolucao ou suporte devem seguir as regras da plataforma responsavel pelo checkout do produto. A Kairos Shopping auxilia o cliente com orientacoes pelos canais de atendimento."
  },
  contato: {
    title: "Contato",
    dbSlugs: ["contato"],
    fallback: `Fale com a Kairos Shopping pelo e-mail ${EMAIL} ou pelos canais sociais oficiais exibidos na loja.`
  },
  rastreio: {
    title: "Rastreio de Pedido",
    dbSlugs: ["rastreio", "rastreamento"],
    fallback: "Acompanhe o seu pedido usando o codigo de rastreio recebido apos a compra. O processamento do pedido pode levar ate 2 dias uteis, e o envio geralmente varia entre 3 e 15 dias uteis."
  }
};

export default async function handler(req, res) {
  const pageKey = cleanText(req.query?.page || "", 80);
  const config = PAGE_CONFIG[pageKey];
  if (!config) return sendPage(res, 404, "Pagina nao encontrada", "A pagina solicitada nao existe.");

  const page = await loadPage(config.dbSlugs);
  if (pageKey === "rastreio") return sendRich(res, pageKey, config, page);
  const content = cleanBlock(page?.content || config.fallback);
  const title = cleanText(page?.seo_title || page?.title || config.title, 180);
  const description = cleanText(page?.seo_description || content, 180);
  return sendPage(res, 200, title, content, description, pageKey);
}

async function loadPage(slugs) {
  const supabase = getSupabase();
  if (!supabase) return null;
  const { data } = await supabase.from("pages").select("title,slug,content,seo_title,seo_description,active").in("slug", slugs).eq("active", true).limit(1).maybeSingle();
  return data || null;
}

async function loadContacts() {
  const out = { whatsapp: "", email: EMAIL, trackingUrl: TRACKING_URL };
  try {
    const supabase = getSupabase();
    if (!supabase) return out;
    const { data } = await supabase.from("settings").select("value").eq("key", "store").maybeSingle();
    const v = data?.value || {};
    out.whatsapp = String(v.social?.whatsapp || "").replace(/\D/g, "").slice(0, 15);
    out.email = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(v.storeEmail || "") ? v.storeEmail : EMAIL;
    if (/^https:\/\//i.test(v.trackingUrl || "")) out.trackingUrl = v.trackingUrl;
  } catch { /* usa padroes */ }
  return out;
}

async function sendRich(res, pageKey, config, page) {
  const contacts = await loadContacts();
  const title = cleanText(page?.seo_title || config.title, 180);
  const body = pageKey === "rastreio" ? trackingBody(contacts) : contactBody(contacts);
  const description = pageKey === "rastreio"
    ? "Informe seu código de rastreamento e acompanhe as atualizações da entrega diretamente pela Kairos Shopping."
    : "Precisa de ajuda com seu pedido ou deseja tirar alguma dúvida? Nossa equipe está pronta para orientar você.";
  return sendPage(res, 200, title, "", description, pageKey, { body, css: EXTRA_CSS, js: pageKey === "rastreio" ? TRACK_JS : "" });
}

function sendPage(res, status, title, content, description = content, pageKey = "", rich = null) {
  const url = `${SITE_URL}/${pageKey}`;
  res.statusCode = status;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "s-maxage=60, stale-while-revalidate=300");
  res.end(`<!doctype html>
<html lang="pt-BR">
<head>
  <!-- Google tag (gtag.js) -->
  <script async src="https://www.googletagmanager.com/gtag/js?id=G-CZWKPVVG9H"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-CZWKPVVG9H', (function () { try { if (/[?&]ga_debug=1(&|$)/.test(location.search)) sessionStorage.setItem('kairos:ga_debug', '1'); if (/[?&]ga_debug=0(&|$)/.test(location.search)) sessionStorage.removeItem('kairos:ga_debug'); if (sessionStorage.getItem('kairos:ga_debug') === '1') return { debug_mode: true }; } catch (e) {} return {}; })());
  </script>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(title)} | Kairos Shopping</title>
  <meta name="description" content="${escapeHtml(description)}">
  <meta property="og:title" content="${escapeHtml(title)} | Kairos Shopping">
  <meta property="og:description" content="${escapeHtml(description)}">
  <meta property="og:url" content="${escapeHtml(url)}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="${SITE_URL}/assets/capa-kairos-2026.webp">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:url" content="${escapeHtml(url)}">
  <link rel="canonical" href="${escapeHtml(url)}">
  <link rel="alternate" hreflang="pt-BR" href="${escapeHtml(url)}">
  <link rel="alternate" hreflang="x-default" href="${escapeHtml(url)}">
  <link rel="icon" type="image/svg+xml" href="/assets/favicon-k.svg">
  <style>
    *{box-sizing:border-box}body{margin:0;background:#f5f7fb;color:#102a43;font-family:Arial,sans-serif;line-height:1.65}header,footer{background:#101827;color:#fff}header{padding:18px}nav,main,.footer-inner{width:min(960px,calc(100% - 28px));margin:auto}.footer-inner{display:flex;flex-direction:column;align-items:center;gap:14px;text-align:center}.footer-logo{width:min(260px,70vw);height:auto;border-radius:10px;object-fit:contain}.footer-inner p{margin:0;max-width:560px;color:#dbe4f0}.footer-social{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}.footer-social a{width:42px;height:42px;display:inline-flex;align-items:center;justify-content:center;border-radius:50%;background:rgba(255,255,255,.08);color:#fff;transition:background .2s ease,transform .2s ease}.footer-social a:hover{background:#f97316;transform:translateY(-2px)}.footer-social a svg{width:20px;height:20px}.footer-email{color:#ffb36b;font-weight:700;text-decoration:none}.footer-email:hover{text-decoration:underline}nav{display:flex;align-items:center;gap:18px;flex-wrap:wrap}nav img{width:min(220px,55vw);height:auto;border-radius:8px;object-fit:contain}nav strong{font-size:1.2rem}nav a{color:#fff;text-decoration:none;font-weight:700}nav a:first-of-type{margin-left:auto}main{min-height:65vh;padding:44px 0}article{background:#fff;border:1px solid #e1e7ef;border-top:5px solid #ff6b00;border-radius:8px;padding:clamp(22px,5vw,52px);box-shadow:0 12px 36px rgba(16,42,67,.08)}h1{font-size:clamp(2rem,7vw,3.4rem);line-height:1.05;margin:0 0 24px}p{white-space:pre-line}.actions{display:flex;gap:12px;flex-wrap:wrap;margin-top:30px}.button{display:inline-block;padding:13px 18px;border-radius:6px;background:#ff6b00;color:#101827;text-decoration:none;font-weight:800}.button.secondary{background:#102a43;color:#fff}footer{padding:28px 0;margin-top:30px}.footer-inner a{color:#ffb36b}@media(max-width:600px){nav a:first-of-type{margin-left:0}nav{gap:12px}article{padding:22px}.actions .button{width:100%;text-align:center}}
  </style>
  ${rich ? `<style>${rich.css}</style>` : ""}
</head>
<body${rich ? ' class="k"' : ""}>
  <header><nav><img class="logo-kairos" src="/assets/logo-kairos-nova.webp" alt="Kairós Shopping" width="220" height="58"><a href="/">Inicio</a><a href="/#produtos">Produtos</a><a href="/#categorias">Categorias</a><a href="/rastreio">Rastreio</a></nav></header>
  ${rich ? `<main>${rich.body}</main>` : `<main><article><h1>${escapeHtml(title)}</h1>${paragraphs(content)}<div class="actions">${pageKey === "rastreio" ? `<a class="button" href="${TRACKING_URL}" target="_blank" rel="noopener">Abrir portal de rastreio</a>` : ""}<a class="button secondary" href="/#produtos">Ver produtos</a><a class="button secondary" href="/contato">Contato</a></div></article></main>`}
  <footer><div class="footer-inner"><img class="footer-logo" src="/assets/logo-kairos-nova.webp" alt="Kairós Shopping"><p>Envio para todo o Brasil, pedido com rastreamento e atendimento pelos canais oficiais.</p><div class="footer-social"><a href="https://www.instagram.com/kairosachou" target="_blank" rel="noopener" aria-label="Instagram" title="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg></a><a href="https://www.facebook.com/kairosachou" target="_blank" rel="noopener" aria-label="Facebook" title="Facebook"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7V11H8.3v3h2.4v7h2.8z"/></svg></a><a href="https://www.tiktok.com/@kairos.shopping0" target="_blank" rel="noopener" aria-label="TikTok" title="TikTok"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.4 2 1.8 3.6 3.9 3.9v3c-1.5 0-2.9-.5-3.9-1.3v6.6c0 3.4-2.5 5.8-5.7 5.8A5.6 5.6 0 0 1 5.2 15c0-3.2 2.6-5.7 5.9-5.5v3.1c-1.5-.3-2.8.8-2.8 2.4 0 1.4 1.1 2.5 2.6 2.5 1.6 0 2.7-1.1 2.7-2.9V3h3z"/></svg></a><a href="https://wa.me/5519997607078" target="_blank" rel="noopener" aria-label="WhatsApp" title="WhatsApp"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z"/></svg></a></div><a class="footer-email" href="mailto:${EMAIL}">${EMAIL}</a></div></footer>
  ${rich && rich.js ? `<script>${rich.js}</script>` : ""}
  <script>
    // GA4: clique no WhatsApp nas paginas institucionais (mesmo evento e origem da loja).
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest && e.target.closest("a[href]");
      if (!a || typeof window.gtag !== "function" || !/wa\\.me|whatsapp\\.com/i.test(a.href)) return;
      window.gtag("event", "click_whatsapp", { source: "pagina_" + (location.pathname.replace(/[^a-z0-9]+/gi, "") || "institucional") });
    }, true);
  </script>
  <script src="/cookie-notice.js?v=20261115-ck" defer></script>
</body>
</html>`);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
