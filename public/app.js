(function () {
  "use strict";

  const FALLBACK_IMAGE = "/images/placeholder.svg";
  // FOTOS-FUNDO-PRETO-LARANJA: fotos dos 33 produtos aprovados, com o fundo
  // branco removido e o produto sobre o fundo diagonal preto/laranja, servidas
  // pelo ImageKit (https://ik.imagekit.io/noz7mzntg/produtos/). A chave e o nome do arquivo original
  // no Supabase. As fotos locais em ./assets/produtos/ ficam como reserva (fallback).
  const KAIROS_LOCAL_PRODUCT_IMAGES = {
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
  function kairosLocalImage(value) {
    const src = String(value || "");
    if (!src) return src;
    const file = src.split("?")[0].split("/").pop();
    return KAIROS_LOCAL_PRODUCT_IMAGES[file] || src;
  }
  document.addEventListener("error", function (event) { const img = event.target; if (!img || img.tagName !== "IMG") return; const src = String(img.src || ""); if (!src.startsWith("https://ik.imagekit.io/noz7mzntg/produtos/") || img.dataset.imagekitFallback) return; const base = src.split("/").pop(); if (!base) return; img.dataset.imagekitFallback = "1"; img.src = "./assets/produtos/" + base; }, true); const DEFAULT_HERO_BANNERS = [
    {
    id: "kairos-capa-2026",
      title: "Kairos Shopping",
    desktopImage: "./assets/capa-kairos-2026.webp",
    mobileImage: "./assets/capa-kairos-2026.webp",
      link: "#produtos",
      active: true,
      order: 1
    }
  ];;
  // CORRECAO-REGRESSOES: a imagem de abertura aprovada e o primeiro banner
  // SEMPRE — os banners vindos do Supabase (settings.banners) ignoravam o
  // DEFAULT_HERO_BANNERS e o banner antigo continuava no ar.
  const HERO_OPENING_BANNER = {
    id: "kairos-capa-2026",
    title: "Kairos Shopping",
    desktopImage: "./assets/capa-kairos-2026.webp",
    mobileImage: "./assets/capa-kairos-2026.webp",
    link: "#produtos",
    active: true,
    order: 0
  };
  const FAVORITES_KEY = "kairos:favorites";
  const CART_KEY = "kairos:cart";
  const SESSION_KEY = "kairos:session";
  const SCARCITY_DEADLINE_KEY = "kairos:scarcity-deadline";
  const PUBLIC_SITE_URL = "https://www.kairosshopping.com.br";
  const WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/HULOSXTZ7JoKi0yhfj5UMJ?s=cl&p=a&mlu=0";
  const DEFAULT_SETTINGS = window.KAIROS_DEFAULT_SETTINGS || {};
  const SEED_PRODUCTS = Array.isArray(window.KAIROS_SEED_PRODUCTS) ? window.KAIROS_SEED_PRODUCTS : [];
  const DEFAULT_MOBILE_NAV_ITEMS = [
    { icon: "&#127968;", label: "Inicio", href: "#inicio" },
    { icon: "&#128194;", label: "Departamentos", href: "#produtos" },
    { icon: "&#128269;", label: "Busca", href: "#produtos" },
    { icon: "&#128717;", label: "Sacolinha", href: "/carrinho" },
    { icon: "&#128100;", label: "Conta", href: "/contato" }
  ];

  const state = {
    products: [],
    settings: normalizeSettings(DEFAULT_SETTINGS),
    categories: [],
    subcategories: [],
    category: "Todos",
    categoryKey: "todos",
    subcategory: "Todas",
    subcategoryKey: "todas",
    search: "",
    sort: "relevance",
    priceRange: "all",
    catalogPage: 1,
    loadedPages: 1,
    favorites: readJson(FAVORITES_KEY, []),
    cart: readJson(CART_KEY, []),
    sessionId: getSessionId(),
    supabaseConfig: null,
    bannerTimer: null,
    bannerIndex: 0,
    reviewTimer: null,
    countdownTimer: null,
    heroTimer: null,
    heroIndex: 0,
    heroCount: 0
  };

  const els = {
    promoBar: document.getElementById("promoBar"),
    footerPromoBar: document.getElementById("footerPromoBar"),
    heroCarousel: document.getElementById("heroCarousel"),
    heroStage: document.getElementById("heroStage"),
    heroSide: document.getElementById("heroSide"),
    siteHeader: document.getElementById("siteHeader"),
    menuToggle: document.getElementById("menuToggle"),
    deptButton: document.getElementById("deptButton"),
    deptMenu: document.getElementById("deptMenu"),
    deptLinks: document.getElementById("deptLinks"),
    categoryRail: document.getElementById("categoryRail"),
    subcategoryRail: document.getElementById("subcategoryRail"),
    bestSellerGrid: document.getElementById("bestSellerGrid"),
    flashGrid: document.getElementById("flashGrid"),
    catalogGrid: document.getElementById("catalogGrid"),
    catalogPagination: document.getElementById("catalogPagination"),
    catalogCount: document.getElementById("catalogCount"),
    filterSidebar: document.getElementById("filterSidebar"),
    emptyProducts: document.getElementById("emptyProducts"),
    searchForm: document.getElementById("searchForm"),
    searchInput: document.getElementById("searchInput"),
    searchSuggestions: document.getElementById("searchSuggestions"),
    sortSelect: document.getElementById("sortSelect"),
    priceFilter: document.getElementById("priceFilter"),
    productModal: document.getElementById("productModal"),
    shareMenu: document.getElementById("shareMenu"),
    reviewGrid: document.getElementById("reviewGrid"),
    faqList: document.getElementById("faqList"),
    trackingForm: document.getElementById("trackingForm"),
    trackingCode: document.getElementById("trackingCode"),
    trackingPortal: document.getElementById("trackingPortal"),
    leadForm: document.getElementById("leadForm"),
    assistantWidget: document.getElementById("assistantWidget"),
    activityPopup: document.getElementById("activityPopup"),
    socialLinks: document.getElementById("socialLinks"),
    footerWhatsapp: document.getElementById("footerWhatsapp"),
    headerWhatsapp: document.getElementById("headerWhatsapp"),
    floatingWhatsapp: document.getElementById("floatingWhatsapp"),
    cartCount: document.getElementById("cartCount"),
    mobileBottomNav: document.getElementById("mobileBottomNav")
  };

  document.addEventListener("DOMContentLoaded", init);

  /* NATAL: tema natalino automático em dezembro (mês 12); desliga sozinho
     em janeiro. ?natal=1 força ligar e ?natal=0 força desligar (prévia).
     Sem movimento para quem pede menos movimento no sistema. */
  function applyChristmasTheme() {
    try {
      var params = new URLSearchParams(location.search || "");
      var force = params.get("natal");
      var enabled = force === "1" ? true : force === "0" ? false : new Date().getMonth() === 11;
      if (!enabled) return;
      document.documentElement.classList.add("kairos-natal");
      if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      var flakes = window.innerWidth <= 760 ? 8 : 14;
      var snow = document.createElement("div");
      snow.className = "kairos-snow";
      snow.setAttribute("aria-hidden", "true");
      /* Neve colorida de Natal: flocos e estrelinhas em vermelho, verde
         e dourado neon, com brilho — visiveis tambem nas partes brancas
         da pagina, no computador e no celular. */
      var snowColors = ["#ff3b30", "#22c55e", "#ffd166", "#ff5e5e", "#4ade80", "#ffffff"];
      var snowShapes = ["❄", "✦", "★", "❄", "✦"];
      for (var i = 0; i < flakes; i++) {
        var flake = document.createElement("span");
        var snowColor = snowColors[i % snowColors.length];
        flake.textContent = snowShapes[Math.floor(Math.random() * snowShapes.length)];
        flake.style.left = (Math.random() * 100).toFixed(1) + "%";
        flake.style.animationDuration = (9 + Math.random() * 8).toFixed(1) + "s";
        flake.style.animationDelay = (-Math.random() * 12).toFixed(1) + "s";
        flake.style.fontSize = (12 + Math.random() * 10).toFixed(0) + "px";
        flake.style.color = snowColor;
        flake.style.textShadow = "0 0 6px " + snowColor + ", 0 0 14px " + snowColor;
        snow.appendChild(flake);
      }
      document.body.appendChild(snow);
    } catch (e) { /* tema natalino é decorativo: nunca quebra a loja */ }
  }

  /* NATAL: produto natalino (título, categoria ou subcategoria com "natal"). */
  function isChristmasProduct(product) {
    if (!product) return false;
    return normalizeTerm([product.title, product.category, product.subcategory].join(" ")).indexOf("natal") !== -1;
  }

  async function init() {
    applyChristmasTheme();
    bindEvents();
    await loadCatalog();
    renderAll();
    renderCartCount();
    openProductFromLocation();
    trackEvent("page_view", { page: location.pathname || "/" });
    startPresence();
    startActivityPopup();
    startRealtimeRefresh();
    window.addEventListener("popstate", openProductFromLocation);
  }

  async function loadCatalog() {
    try {
      const response = await fetch(`https://kairos-api-prod.cosmoaraujofirmino.workers.dev/api/catalog?t=${Date.now()}`, { cache: "no-store" }).catch(() => null)
        .then((r) => (r && r.ok ? r : fetch(`/api/catalog?t=${Date.now()}`, { cache: "no-store" })));
      if (!response.ok) throw new Error("Catalog API unavailable");
      const catalog = await response.json();
      const apiProducts = sanitizeProducts(catalog.products || []);
const seedProducts = sanitizeProducts(SEED_PRODUCTS || []);

state.products = apiProducts.some((product) => product.visible !== false && product.active !== false)
  ? apiProducts
  : seedProducts;
      state.categories = normalizeCategories(catalog.categories || []);
      state.subcategories = normalizeSubcategories(catalog.subcategories || []);
      const settingsBanners = Array.isArray(catalog.settings?.banners) ? catalog.settings.banners : [];
      const apiReviews = Array.isArray(catalog.reviews) ? catalog.reviews : [];
      const settingsReviews = Array.isArray(catalog.settings?.reviews) ? catalog.settings.reviews : [];
      state.settings = normalizeSettings({ ...DEFAULT_SETTINGS, ...(catalog.settings || {}), banners: settingsBanners, reviews: apiReviews.length ? apiReviews : settingsReviews });
    } catch {
      const localProducts = readJson("kairos:local-products", null);
      const localSettings = readJson("kairos:local-settings", null);
      state.products = sanitizeProducts(localProducts || SEED_PRODUCTS);
      state.categories = normalizeCategories([]);
      state.subcategories = normalizeSubcategories([]);
      state.settings = normalizeSettings({ ...DEFAULT_SETTINGS, ...(localSettings || {}) });
    }

    try {
      const configResponse = await fetch("/api/config", { cache: "no-store" });
      if (configResponse.ok) state.supabaseConfig = await configResponse.json();
    } catch {
      state.supabaseConfig = null;
    }
  }

  function bindEvents() {
    els.searchForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      state.search = (els.searchInput?.value || "").trim();
      searchAllDepartments();
      trackEvent("search", { query: state.search });
      if (state.search) trackPixel("Search", { search_string: state.search });
      if (state.search) {
        const matches = filterProducts(state.products.filter(isVisible));
        const exactMatches = matches.filter(
          (product) => normalizeTerm(product.title) === normalizeTerm(state.search)
        );
        const target =
          matches.length === 1 ? matches[0] : exactMatches.length === 1 ? exactMatches[0] : null;
        if (target) {
          resetCatalogPagination();
          hideSuggestions();
          openProduct(target.id);
          return;
        }
      }
      resetCatalogPagination();
      hideSuggestions();
      renderProducts();
      document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth" });
    });

    els.searchInput?.addEventListener("input", () => {
      state.search = (els.searchInput.value || "").trim();
      searchAllDepartments();
      resetCatalogPagination();
      renderSearchSuggestions();
      renderProducts();
    });

    els.searchInput?.addEventListener("focus", renderSearchSuggestions);

    els.sortSelect?.addEventListener("change", () => {
      state.sort = els.sortSelect.value;
      resetCatalogPagination();
      renderProducts();
    });

    document.addEventListener("change", (event) => {
      const radio = event.target.closest("[data-price]");
      if (!radio) return;
      state.priceRange = radio.dataset.price;
      if (els.priceFilter) els.priceFilter.value = state.priceRange;
      resetCatalogPagination();
      renderProducts();
    });

    els.priceFilter?.addEventListener("change", () => {
      state.priceRange = els.priceFilter.value;
      resetCatalogPagination();
      renderProducts();
    });

    els.productModal?.addEventListener("click", (event) => {
      const target = event.target.closest("[data-modal-action]");
      if (!target) return;
      const action = target.dataset.modalAction;
      if (action === "close") closeModal();
      if (action === "buy") buyProduct(target.dataset.productId);
      if (action === "cart") toggleCart(target.dataset.productId);
      if (action === "share") shareProduct(target.dataset.productId);
      if (action === "favorite") toggleFavorite(target.dataset.productId);
    });

    document.addEventListener("click", (event) => {
      trackGenericClick(event.target.closest("a,button"));
      const link = event.target.closest("a[href]");
      if (link) trackLinkAnalytics(link);

      const groupLink = event.target.closest("[data-whatsapp-group]");
      if (groupLink) {
        trackEvent("whatsapp_group_click", { source: groupLink.dataset.whatsappGroup || "home" });
        return;
      }

      if (els.shareMenu && !event.target.closest(".share-menu") && !event.target.closest("[data-action='share']") && !event.target.closest("[data-modal-action='share']")) {
        hideShareMenu();
      }

      const suggestion = event.target.closest("[data-suggestion]");
      if (suggestion) {
        event.preventDefault();
        applySuggestion(suggestion.dataset.suggestion, suggestion.dataset.kind);
        return;
      }

      const shareButton = event.target.closest("[data-share-network]");
      if (shareButton) {
        event.preventDefault();
        handleShareNetwork(shareButton.dataset.shareNetwork, shareButton.dataset.productId);
        return;
      }

      const heroNav = event.target.closest("[data-hero-nav]");
      if (heroNav && state.heroCount) {
        setHeroSlide((state.heroIndex + Number(heroNav.dataset.heroNav) + state.heroCount) % state.heroCount);
        if (state.heroTimer) clearInterval(state.heroTimer);
        return;
      }

      const heroThumb = event.target.closest("[data-hero-index]");
      if (heroThumb) {
        setHeroSlide(Number(heroThumb.dataset.heroIndex));
        if (state.heroTimer) clearInterval(state.heroTimer);
        return;
      }

      const dept = event.target.closest("[data-dept]");
      if (dept) {
        const label = dept.dataset.dept;
        selectCategory(label, dept.dataset.sub || "");
        return;
      }

      if (event.target.closest("#deptButton, #menuToggle")) {
        toggleDepartments();
        return;
      }
      if (els.deptMenu && !els.deptMenu.hidden && !event.target.closest(".dept-trigger")) closeDepartments();

      const button = event.target.closest("[data-action]");
      if (!button) return;
      if (button.tagName === "A" && !(event.metaKey || event.ctrlKey || event.shiftKey || event.button === 1)) event.preventDefault();
      else if (button.tagName === "A") return;
      const id = button.dataset.productId;
      if (button.dataset.action === "details") openProduct(id);
      if (button.dataset.action === "buy") buyProduct(id);
      if (button.dataset.action === "cart") toggleCart(id);
      if (button.dataset.action === "share") shareProduct(id);
      if (button.dataset.action === "favorite") toggleFavorite(id);
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (els.productModal && !els.productModal.hidden) closeModal();
      closeDepartments();
    });

    els.trackingForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const code = (els.trackingCode?.value || "").trim();
      const url = state.settings.trackingUrl || "https://app.kaiross.com.br/rastreio";
      trackEvent("tracking_open", { code: code ? "filled" : "empty" });
      window.open(code ? `${url}?codigo=${encodeURIComponent(code)}` : url, "_blank", "noopener");
    });

    els.leadForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(els.leadForm).entries());
      try {
        await sendLead(data);
        trackPixel("Lead");
        els.leadForm.reset();
        toast("Cadastro recebido. Obrigado por fazer parte da Kairos Shopping.");
      } catch (error) {
        toast(error.message || "Nao foi possivel salvar seu cadastro agora.");
      }
    });
  }

  function searchAllDepartments() {
    if (!state.search || state.categoryKey === "todos") return;
    state.category = "Todos";
    state.categoryKey = "todos";
    state.subcategory = "Todas";
    state.subcategoryKey = "todas";
    renderCategories();
  }

  function renderAll() {
    applySettings();
    renderDepartments();
    renderHero();
    renderBanners();
    renderCategories();
    renderProducts();
    renderReviews();
    renderFaq();
    renderAssistant();
    renderSocial();
    renderMobileBottomNav();
  }

  function applySettings() {
    const promo = state.settings.promoBar || {};
    const promoText = state.settings.promoBar?.text || "FRETE GRATIS PARA TODO O BRASIL";
    setMarquee(els.promoBar, promo, promoText || "FRETE GRATIS PARA TODO O BRASIL");
    setMarquee(els.footerPromoBar, promo, promoText || "FRETE GRATIS PARA TODO O BRASIL");
    startScarcityCountdown();

    if (els.trackingPortal) els.trackingPortal.href = state.settings.trackingUrl;
    if (els.footerWhatsapp) els.footerWhatsapp.href = whatsappUrl();
    if (els.headerWhatsapp) els.headerWhatsapp.href = whatsappUrl();
    if (els.floatingWhatsapp) els.floatingWhatsapp.href = whatsappUrl();
    document.querySelectorAll("[data-whatsapp-group]").forEach((link) => {
      link.href = whatsappGroupUrl();
    });
  }

  function setMarquee(container, promo, fallbackText) {
    if (!container) return;
    const enabled = promo.enabled !== false;
    const text = promo.text || fallbackText;
    container.hidden = !enabled;
    container.style.background = promo.backgroundColor || "#ff6b00";
    container.style.color = promo.textColor || "#111827";
    container.style.setProperty("--marquee-speed", `${Math.max(8, Number(promo.speedSeconds || promo.speed || 22))}s`);
    // MARQUEE CONTINUO: duas metades identicas; animacao -50% fecha o loop
    // sem salto. Cache evita remontar a faixa (e reiniciar a animacao).
    const key = `${text}|${promo.backgroundColor || ""}|${promo.textColor || ""}`;
    if (container.dataset.marqueeKey === key) return;
    container.dataset.marqueeKey = key;
    const group = `<span>&#128666; ${escapeHtml(text)}</span><span>&#9889; ${escapeHtml(text)}</span><span>&#128230; ${escapeHtml(text)}</span><span>&#128666; ${escapeHtml(text)}</span>`;
    container.innerHTML = `<div class="marquee-track"><div class="marquee-group">${group}</div><div class="marquee-group" aria-hidden="true">${group}</div></div>`;
  }

  function promoTextWithCountdown() {
    const conversion = conversionConfig();
    const base = state.settings.promoBar?.text || "FRETE GRATIS PARA TODO O BRASIL";
    if (conversion.scarcityEnabled === false) return base;
    return `${conversion.scarcityText || "Ofertas limitadas terminam em"} ${formatCountdownRemaining()}`;
  }

  function startScarcityCountdown() {
    if (state.countdownTimer) clearInterval(state.countdownTimer);
    const conversion = conversionConfig();
    if (conversion.scarcityEnabled === false) return;
    ensureScarcityDeadline();
    // O contador nao remonta mais a faixa: remontar a cada segundo
    // reiniciava a animacao e travava a rolagem. A faixa usa o texto
    // fixo do Frete gratis e rola continuo.
    state.countdownTimer = setInterval(() => {}, 1000);
  }

  function ensureScarcityDeadline() {
    const conversion = conversionConfig();
    const minutes = Math.max(1, Math.min(240, Number(conversion.countdownMinutes || 15)));
    const current = Number(sessionStorage.getItem(SCARCITY_DEADLINE_KEY) || 0);
    if (!current || current <= Date.now()) {
      sessionStorage.setItem(SCARCITY_DEADLINE_KEY, String(Date.now() + minutes * 60 * 1000));
    }
  }

  function formatCountdownRemaining() {
    ensureScarcityDeadline();
    const deadline = Number(sessionStorage.getItem(SCARCITY_DEADLINE_KEY) || 0);
    const remaining = Math.max(0, deadline - Date.now());
    const totalSeconds = Math.floor(remaining / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return [hours, minutes, seconds].map((value) => String(value).padStart(2, "0")).join(":");
  }

  function renderMobileBottomNav() {
    if (!els.mobileBottomNav) return;
    const conversion = conversionConfig();
    els.mobileBottomNav.hidden = conversion.mobileNavEnabled === false;
    if (els.mobileBottomNav.hidden) return;
    const items = normalizeMobileNavItems(conversion.mobileNavItems);
    els.mobileBottomNav.innerHTML = items.map((item) => {
      let href = item.href || "#inicio";
      if (href === "#categoryRail" || href === "#categorias") href = "#produtos";
      const opensGroup = normalizeTerm(item.label).includes("ofertas") && (href === "#promocoes" || /chat\.whatsapp\.com/i.test(href));
      if (opensGroup) href = whatsappGroupUrl();
      const external = /^https?:\/\//i.test(href);
      return `
        <a href="${escapeHtml(href)}" ${external ? 'target="_blank" rel="noopener"' : ""} ${opensGroup ? 'data-whatsapp-group="mobile_bottom_nav"' : ""}>
          <span aria-hidden="true">${item.icon || "&#128717;"}</span>
          <small>${escapeHtml(item.label || "Loja")}</small>
        </a>
      `;
    }).join("");
  }

  function renderHero() {
    if (!els.heroStage) return;
    const hasBanners = normalizeBanners().length > 0;
    els.heroStage.hidden = hasBanners;
    const visible = state.products.filter(isVisible).filter((item) => item.image && item.image !== FALLBACK_IMAGE);
    const pool = [...visible.filter((item) => item.featured && item.bestSeller), ...visible.filter((item) => item.featured), ...visible];
    const seenCategories = new Set();
    const picks = [];
    pool.forEach((item) => {
      if (picks.length >= 5 || picks.includes(item)) return;
      const key = categoryKey(item.category);
      if (seenCategories.has(key)) return;
      seenCategories.add(key);
      picks.push(item);
    });
    renderHeroSide(visible, picks);
    if (state.heroTimer) clearInterval(state.heroTimer);
    if (hasBanners || !picks.length) {
      els.heroStage.innerHTML = "";
      return;
    }
    state.heroIndex = Math.min(state.heroIndex, picks.length - 1);
    els.heroStage.innerHTML = `
      ${picks.map((product, index) => {
        const discount = getDiscount(product);
        const id = escapeHtml(product.id);
        const href = `/produto/${encodeURIComponent(product.slug)}`;
        const badge = badgeInfo(product);
        return `
          <article class="stage-slide ${index === state.heroIndex ? "active" : ""}" data-hero-slide="${index}">
            <div class="stage-copy">
              <span class="stage-tag">${escapeHtml(badge ? badge.text : displayName(product.category))}</span>
              <h2>${escapeHtml(product.title)}</h2>
              <div class="price-row"><strong>${formatCurrency(product.price)}</strong>${product.oldPrice && discount ? `<del>${formatCurrency(product.oldPrice)}</del><span class="off">${discount}% OFF</span>` : ""}</div>
              <span class="installment">${installmentText(product.price)} · Frete grátis</span>
              <a class="btn btn-primary" href="${href}" data-action="details" data-product-id="${id}">Ver oferta ${icon("arrow")}</a>
            </div>
            <a class="stage-photo" href="${href}" data-action="details" data-product-id="${id}" aria-label="${escapeHtml(product.title)}"><img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.title)}" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async"></a>
          </article>`;
      }).join("")}
      ${picks.length > 1 ? `
        <button type="button" class="stage-nav prev" data-hero-nav="-1" aria-label="Anterior">${icon("chev")}</button>
        <button type="button" class="stage-nav next" data-hero-nav="1" aria-label="Próximo">${icon("chev")}</button>
        <div class="stage-dots" role="tablist" aria-label="Produtos em destaque">
          ${picks.map((product, index) => `<button type="button" role="tab" class="${index === state.heroIndex ? "active" : ""}" data-hero-index="${index}" aria-selected="${index === state.heroIndex}" aria-label="${escapeHtml(shortTitle(product.title))}"></button>`).join("")}
        </div>` : ""}
    `;
    state.heroCount = picks.length;
    if (picks.length > 1) {
      state.heroTimer = setInterval(() => setHeroSlide((state.heroIndex + 1) % picks.length), 6000);
    }
  }

  function renderHeroSide(visible, picks) {
    if (!els.heroSide) return;
    const used = new Set(picks.slice(0, 1).map((item) => item.id));
    const best = visible.find((item) => item.bestSeller && !used.has(item.id));
    if (best) used.add(best.id);
    const flash = visible.find((item) => item.flashOffer && !used.has(item.id)) || visible.find((item) => !used.has(item.id) && item !== best);
    const tiles = [
      best && { product: best, label: "Mais vendido" },
      flash && { product: flash, label: "Oferta relâmpago" }
    ].filter(Boolean);
    els.heroSide.innerHTML = tiles.map(({ product, label }) => {
      const discount = getDiscount(product);
      const id = escapeHtml(product.id);
      return `
        <a class="side-tile" href="/produto/${encodeURIComponent(product.slug)}" data-action="details" data-product-id="${id}">
          <div class="side-info">
            <span class="side-label">${label}</span>
            <h3>${escapeHtml(product.title)}</h3>
            <div class="price-row"><strong>${formatCurrency(product.price)}</strong>${discount ? `<span class="off">${discount}% OFF</span>` : ""}</div>
            <span class="pc-ship">Frete grátis</span><span class="pc-ship">🔒 Pagamento seguro · Pix ou cartão</span>
          </div>
          <img src="${escapeHtml(product.image)}" alt="" loading="lazy" decoding="async">
        </a>`;
    }).join("");
  }

  function setHeroSlide(index) {
    state.heroIndex = index;
    els.heroStage?.querySelectorAll("[data-hero-slide]").forEach((node) => node.classList.toggle("active", Number(node.dataset.heroSlide) === index));
    els.heroStage?.querySelectorAll("[data-hero-index]").forEach((node) => {
      const on = Number(node.dataset.heroIndex) === index;
      node.classList.toggle("active", on);
      node.setAttribute("aria-selected", String(on));
    });
  }

  function selectCategory(label, sub) {
    state.category = label || "Todos";
    state.categoryKey = categoryKey(state.category);
    state.subcategory = sub || "Todas";
    state.subcategoryKey = sub ? categoryKey(sub) : "todas";
    state.priceRange = "all";
    state.search = "";
    if (els.searchInput) els.searchInput.value = "";
    resetCatalogPagination();
    trackEvent("category_filter", { category: state.category, subcategory: state.subcategory });
    closeDepartments();
    renderCategories();
    renderProducts();
    document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function departmentData() {
    const visible = state.products.filter(isVisible);
    const map = new Map();
    visible.forEach((product) => {
      const key = categoryKey(product.category);
      if (!map.has(key)) map.set(key, { label: product.category, count: 0, subs: new Map() });
      const entry = map.get(key);
      entry.count += 1;
      if (product.subcategory) entry.subs.set(product.subcategory, (entry.subs.get(product.subcategory) || 0) + 1);
    });
    // ORDEM-PAINEL: o menu de departamentos respeita o campo Ordem das
    // categorias do painel (Natal em 1o, Copa do Mundo por ultimo). Categoria
    // sem ordem no painel vai para o fim e desempata por quantidade e nome.
    const panelOrder = new Map();
    (state.categories || []).forEach((category) => {
      if (category && category.active !== false) panelOrder.set(categoryKey(category.name), Number(category.order || 0));
    });
    const orderOf = (label) => (panelOrder.has(categoryKey(label)) ? panelOrder.get(categoryKey(label)) : 9999);
    return Array.from(map.values()).sort((a, b) => orderOf(a.label) - orderOf(b.label) || b.count - a.count || a.label.localeCompare(b.label, "pt-BR"));
  }

  function renderDepartments() {
    const departments = departmentData();
    if (els.deptLinks) {
      els.deptLinks.innerHTML = departments.slice(0, 6).map((entry) => `<button type="button" data-dept="${escapeHtml(entry.label)}">${escapeHtml(displayName(entry.label))}</button>`).join("");
    }
    if (els.deptMenu) {
      els.deptMenu.innerHTML = `
        <div class="dept-grid">
          ${departments.map((entry) => `
            <div class="dept-col">
              <button type="button" class="dept-title" data-dept="${escapeHtml(entry.label)}">${escapeHtml(displayName(entry.label))} <small>${formatNumber(entry.count)}</small></button>
              ${Array.from(entry.subs.keys()).slice(0, 5).map((sub) => `<button type="button" class="dept-sub" data-dept="${escapeHtml(entry.label)}" data-sub="${escapeHtml(sub)}">${escapeHtml(sub)}</button>`).join("")}
            </div>`).join("")}
        </div>
        <button type="button" class="dept-all" data-dept="Todos">Ver todos os produtos ${icon("arrow")}</button>
      `;
    }
  }

  function toggleDepartments(force) {
    const open = typeof force === "boolean" ? force : els.deptMenu?.hidden;
    if (els.deptMenu) els.deptMenu.hidden = !open;
    els.deptButton?.setAttribute("aria-expanded", String(Boolean(open)));
    els.menuToggle?.setAttribute("aria-expanded", String(Boolean(open)));
    els.siteHeader?.classList.toggle("nav-open", Boolean(open));
    if (open && els.siteHeader) {
      const main = els.siteHeader.querySelector(".header-main");
      els.siteHeader.style.setProperty("--hdr", `${Math.round(main.getBoundingClientRect().bottom)}px`);
    }
  }

  function closeDepartments() {
    toggleDepartments(false);
  }

  function renderBanners() {
    if (!els.heroCarousel) return;
    const banners = normalizeBanners();
    stopBannerTimer();
    if (!banners.length) {
      els.heroCarousel.hidden = true;
      els.heroCarousel.innerHTML = "";
      return;
    }
    const cfg = carouselConfig();
    const shown = cfg.enabled ? banners : banners.slice(0, 1);
    els.heroCarousel.hidden = false;
    state.bannerIndex = Math.min(state.bannerIndex, shown.length - 1);
    els.heroCarousel.innerHTML = shown.map((banner, index) => {
      const desktop = banner.desktopImage || banner.image || state.settings.bannerUrl;
      const mobile = banner.mobileImage || desktop;
      const desktopVideo = banner.videoUrl || banner.desktopVideoUrl || state.settings.bannerVideoUrl || "";
      const mobileVideo = banner.mobileVideoUrl || desktopVideo || state.settings.bannerMobileVideoUrl || "";
      const href = banner.link || banner.buttonLink || "#produtos";
      return `
        <a class="banner-slide ${index === state.bannerIndex ? "active" : ""}" href="${escapeHtml(href)}" ${/^https?:/i.test(href) ? 'target="_blank" rel="noopener"' : ""}>
          ${desktopVideo || mobileVideo ? bannerVideoMarkup(desktopVideo, mobileVideo, desktop, banner.title) : `
            <picture>
              <source media="(max-width: 640px)" srcset="${escapeHtml(mobile)}">
              <img src="${escapeHtml(desktop)}" alt="${escapeHtml(banner.title || "Campanha Kairos Shopping")}" ${index === 0 ? 'fetchpriority="high"' : 'loading="lazy"'}>
            </picture>
          `}
        </a>
      `;
    }).join("") + (shown.length > 1 && cfg.arrows ? `
      <button type="button" class="banner-nav prev" data-banner-nav="-1" aria-label="Banner anterior">&#8249;</button>
      <button type="button" class="banner-nav next" data-banner-nav="1" aria-label="Próximo banner">&#8250;</button>
    ` : "") + (shown.length > 1 && cfg.dots ? `
      <div class="banner-dots" role="tablist" aria-label="Banners">
        ${shown.map((banner, index) => `<button type="button" role="tab" class="${index === state.bannerIndex ? "active" : ""}" data-banner-index="${index}" aria-selected="${index === state.bannerIndex}" aria-label="${escapeHtml(banner.title || "Banner " + (index + 1))}"></button>`).join("")}
      </div>
    ` : "") + (shown.some((banner) => banner.videoUrl || banner.desktopVideoUrl || banner.mobileVideoUrl) ? `
      <button type="button" class="banner-sound" data-banner-sound aria-label="Ativar som do vídeo" hidden>Ativar som</button>
    ` : "");
    els.heroCarousel.querySelectorAll("[data-banner-nav]").forEach((btn) => btn.addEventListener("click", (event) => {
      event.preventDefault();
      setBannerSlide(state.bannerIndex + Number(btn.dataset.bannerNav));
      startBannerTimer();
    }));
    els.heroCarousel.querySelectorAll("[data-banner-index]").forEach((dot) => dot.addEventListener("click", (event) => {
      event.preventDefault();
      setBannerSlide(Number(dot.dataset.bannerIndex));
      startBannerTimer();
    }));
    // Botao de som do video: o video comeca mudo (regra do navegador
    // para autoplay); o visitante toca para ouvir a voz do CTA.
    const soundBtn = els.heroCarousel.querySelector("[data-banner-sound]");
    if (soundBtn) soundBtn.addEventListener("click", (event) => {
      event.preventDefault();
      const video = els.heroCarousel.querySelector(".banner-slide.active video");
      if (!video) return;
      video.muted = !video.muted;
      soundBtn.textContent = video.muted ? "Ativar som" : "Silenciar";
      soundBtn.setAttribute("aria-pressed", String(!video.muted));
      if (!video.muted) video.play().catch(() => {});
    });
    // Som automatico na primeira interacao: o navegador bloqueia autoplay
    // com som, mas depois que o visitante toca, rola ou clica na pagina,
    // o video do slide ativo ja comeca com som; o botao vira "Silenciar".
    const unmuteOnFirstInteraction = () => {
      const video = els.heroCarousel.querySelector(".banner-slide.active video");
      const btn = els.heroCarousel.querySelector("[data-banner-sound]");
      if (video && video.muted) {
        video.muted = false;
        video.play().catch(() => {});
        if (btn) { btn.textContent = "Silenciar"; btn.setAttribute("aria-pressed", "true"); }
      }
    };
    ["pointerdown", "touchstart", "keydown", "wheel"].forEach((evt) => document.addEventListener(evt, unmuteOnFirstInteraction, { once: true, passive: true }));

    els.heroCarousel.onmouseenter = () => stopBannerTimer();
    els.heroCarousel.onmouseleave = () => startBannerTimer();
    setBannerSlide(state.bannerIndex);
    startBannerTimer();
  }

  function setBannerSlide(index) {
    const banners = normalizeBanners();
    if (!banners.length || !els.heroCarousel) return;
    state.bannerIndex = ((index % banners.length) + banners.length) % banners.length;
    els.heroCarousel.querySelectorAll(".banner-slide").forEach((slide, i) => {
      const on = i === state.bannerIndex;
      slide.classList.toggle("active", on);
      const video = slide.querySelector("video");
      if (video) { if (on) video.play().catch(() => {}); else video.pause(); }
    });
    els.heroCarousel.querySelectorAll("[data-banner-index]").forEach((dot) => {
      const on = Number(dot.dataset.bannerIndex) === state.bannerIndex;
      dot.classList.toggle("active", on);
      dot.setAttribute("aria-selected", String(on));
    });
    // Botao de som so aparece no slide de video; o rotulo acompanha o
    // estado (mudo ou com som) do video ativo.
    const soundBtn = els.heroCarousel.querySelector("[data-banner-sound]");
    if (soundBtn) {
      const video = els.heroCarousel.querySelector(".banner-slide.active video");
      soundBtn.hidden = !video;
      if (video) {
        soundBtn.textContent = video.muted ? "Ativar som" : "Silenciar";
        soundBtn.setAttribute("aria-pressed", String(!video.muted));
      }
    }
  }

  function displayName(label) {
    const text = String(label || "");
    return text.length > 3 && text === text.toUpperCase() ? text.charAt(0) + text.slice(1).toLowerCase() : text;
  }

  function icon(name) {
    return `<svg class="ic" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  }

  function badgeInfo(product) {
    if (isChristmasProduct(product)) return { text: "🎄 Natal", cls: "b-natal" };
    if (product.bestSeller) return { text: "Mais vendido", cls: "b-best" };
    const tag = String(product.tag || "").replace(/[^\p{L}\p{N}\s%$.,-]/gu, "").trim();
    if (product.flashOffer) return { text: "Oferta relâmpago", cls: "b-flash" };
    if (tag && !/frete/i.test(tag)) return { text: tag.slice(0, 28), cls: "b-flash" };
    return null;
  }

  // HERO-VIDEO-PRIMEIRO: sem "loop" — o video precisa terminar para o
  // carrossel avancar no evento 'ended' (ver startBannerTimer). Com
  // loop o video nunca terminaria e o slide ficaria preso nele.
  function bannerVideoMarkup(desktopVideo, mobileVideo, poster, title) {
    return `
      <video class="hero-video" autoplay muted playsinline preload="metadata" poster="${escapeHtml(poster || "./assets/capa-kairos-2026.webp")}" aria-label="${escapeHtml(title || "Banner Kairos Shopping")}">
        ${mobileVideo ? `<source media="(max-width: 640px)" src="${escapeHtml(mobileVideo)}">` : ""}
        <source src="${escapeHtml(desktopVideo || mobileVideo)}">
      </video>
    `;
  }

  function renderGrid(container, products, emptyText) {
    if (!container) return;
    if (!products.length) {
      container.innerHTML = emptyText ? `<p class="empty-state">${escapeHtml(emptyText)}</p>` : "";
      return;
    }
    container.innerHTML = products.map(productCard).join("");
  }

  function openProduct(id, options = {}) {
    const product = findProduct(id);
    if (!product) return;
    if (!options.keepUrl) {
      const url = productUrl(product);
      try { history.pushState({ productId: product.id }, "", new URL(url, location.href).pathname); } catch { /* shortcut: URL nao atualizada se o navegador bloquear */ }
      applyProductSeo(product);
    }
    if (!options.silent) {
      trackEvent("product_view", { product_id: product.id, product_name: product.title, category: product.category, price: Number(product.price || 0) });
      trackPixel("ViewContent", { content_ids: [product.id], content_name: product.title, content_category: product.category, value: Number(product.price || 0), currency: "BRL" });
    }
    const favorite = state.favorites.includes(product.id);
    const inCart = state.cart.includes(product.id);
    const related = relatedProducts(product);
    els.productModal.hidden = false;
    els.productModal.innerHTML = `
      <div class="modal-backdrop" data-modal-action="close"></div>
      <article class="modal-card">
        <button class="modal-close" type="button" data-modal-action="close">×</button>
        <div class="modal-media">
          ${(() => {
            const imgs = [product.image || FALLBACK_IMAGE, ...(product.gallery || []).filter(Boolean)];
            const unique = [...new Set(imgs)];
            if (unique.length <= 1) {
              return `<img id="modalMainImg" src="${escapeHtml(unique[0])}" alt="${escapeHtml(product.title)}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'">`;
            }
            const thumbs = unique.map((src, i) => `
              <button type="button" class="gallery-thumb${i === 0 ? " active" : ""}" data-src="${escapeHtml(src)}" aria-label="Imagem ${i + 1}" onclick="
                document.getElementById('modalMainImg').src=this.dataset.src;
                document.querySelectorAll('.gallery-thumb').forEach(t=>t.classList.remove('active'));
                this.classList.add('active');
              ">
                <img src="${escapeHtml(src)}" alt="Foto ${i + 1}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'">
              </button>
            `).join("");
            return `
              <img id="modalMainImg" src="${escapeHtml(unique[0])}" alt="${escapeHtml(product.title)}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'">
              <div class="gallery-thumbs">${thumbs}</div>
            `;
          })()}
          ${product.videoUrl ? `<a class="video-link" href="${escapeHtml(product.videoUrl)}" target="_blank" rel="noopener">Assistir video do produto</a>` : ""}
        </div>
        <div class="modal-content">
          <span class="product-category">${escapeHtml(product.category)}${product.subcategory ? ` · ${escapeHtml(product.subcategory)}` : ""}</span>
          <h2>${escapeHtml(product.title)}</h2>
          <div class="rating">${stars(product.reviewRating)} <span>${formatNumber(displayReviewCount(product))} avaliacoes</span></div>
          <div class="price-row large"><strong>${formatCurrency(product.price)}</strong>${product.oldPrice ? `<del>${formatCurrency(product.oldPrice)}</del>` : ""}</div>
          <p class="installment">${installmentText(product.price)}</p>
          <span class="free-shipping">Frete gratis para todo o Brasil</span>
          <p class="delivery-note">Entrega estimada: 3 a 15 dias úteis após o envio. Pedido processado em até 2 dias úteis.</p>
          <p class="modal-short">${escapeHtml(product.shortDescription || "")}</p>
          ${related.length ? `
            <section class="related-products">
              <h3>Complete sua compra</h3>
              <p>Produtos relacionados selecionados para complementar sua escolha.</p>
              <div class="related-grid">
                ${related.map((item) => `
                  <button type="button" class="related-card" data-modal-action="cart" data-product-id="${escapeHtml(item.id)}">
                    <img src="${escapeHtml(item.image || FALLBACK_IMAGE)}" alt="${escapeHtml(item.title)}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'">
                    <span>${escapeHtml(item.title)}</span>
                    <strong>${formatCurrency(item.price)}</strong>
                    <small>Adicionar à sacolinha</small>
                  </button>
                `).join("")}
              </div>
            </section>
          ` : ""}
          <div class="modal-actions">
            <button class="primary-button" type="button" data-modal-action="buy" data-product-id="${escapeHtml(product.id)}">Comprar agora</button>
            <button class="cart-button" type="button" data-modal-action="cart" data-product-id="${escapeHtml(product.id)}">${inCart ? "Remover da sacolinha" : "Adicionar a sacolinha"}</button>
            <button class="secondary-button" type="button" data-modal-action="share" data-product-id="${escapeHtml(product.id)}">Compartilhar</button>
            <button class="secondary-button" type="button" data-modal-action="favorite" data-product-id="${escapeHtml(product.id)}">${favorite ? "Remover favorito" : "Favoritar"}</button>
          </div>
          <p class="secure-note"><svg class="ic"><use href="#i-lock"/></svg>Você finaliza o pagamento na página segura da loja, com rastreamento do pedido.</p>
          ${accordion("Descricao completa", product.description)}
          ${accordion("Entrega", "Logo após o pagamento, o pedido será processado em até 2 dias úteis. O tempo total para recebimento do seu produto varia entre 3 e 15 dias úteis, dependendo da sua localidade. Você poderá acompanhar o seu pedido pelo rastreamento direto no site.")}
          ${accordion("Trocas e devolucoes", state.settings.content?.returns || "Consulte a politica de trocas e devolucoes da loja.")}
        </div>
      </article>
    `;
  }

  function closeModal() {
    els.productModal.hidden = true;
    els.productModal.innerHTML = "";
    if (location.pathname.startsWith("/produto/")) {
      history.pushState({}, "", "/");
      applyProductSeo(null);
    }
  }

  async function buyProduct(id) {
    const product = findProduct(id);
    if (!product) return;
    trackEvent("checkout_click", {
      product_id: product.id,
      product_name: product.title,
      category: product.category,
      price: Number(product.price || 0),
      checkout_url: product.checkoutUrl
    });
    if (!product.checkoutUrl) {
      toast("Checkout ainda nao configurado para este produto.");
      return;
    }
    trackPixel("InitiateCheckout", { content_ids: [product.id], content_name: product.title, content_category: product.category, value: Number(product.price || 0), currency: "BRL" });
    window.open(product.checkoutUrl, "_blank", "noopener");
  }

  async function shareProduct(id) {
    const product = findProduct(id);
    if (!product) return;
    const url = productUrl(product);
    await trackEvent("share_product", { product_id: product.id, product_name: product.title });
    showShareMenu(product, url);
  }

  function showShareMenu(product, url) {
    if (!els.shareMenu) return;
    els.shareMenu.hidden = false;
    // COMPARTILHAMENTO: no celular, o compartilhamento nativo abre a folha do
    // sistema (WhatsApp, Instagram, etc.) direto; sem ele, cai no menu abaixo.
    const nativeShare = typeof navigator !== "undefined" && typeof navigator.share === "function"
      ? `<button type="button" class="share-native" data-share-network="native" data-product-id="${escapeHtml(product.id)}">Compartilhar...</button>`
      : "";
    els.shareMenu.innerHTML = `
      <div class="share-menu-card">
        <button class="share-close" type="button" data-share-network="close" data-product-id="${escapeHtml(product.id)}">x</button>
        <div class="share-product">
          <img src="${escapeHtml(product.image || FALLBACK_IMAGE)}" alt="${escapeHtml(product.title)}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'">
          <div>
            <strong>${escapeHtml(product.title)}</strong>
            <span>${formatCurrency(product.price)}</span>
          </div>
        </div>
        <div class="share-options">
          ${nativeShare}
          ${["whatsapp", "facebook", "x", "telegram", "pinterest", "copy"].map((network) => `
            <button type="button" data-share-network="${network}" data-product-id="${escapeHtml(product.id)}">${shareLabel(network)}</button>
          `).join("")}
        </div>
        <input readonly value="${escapeHtml(url)}" aria-label="Link do produto">
      </div>
    `;
  }

  async function handleShareNetwork(network, id) {
    if (network === "close") {
      hideShareMenu();
      return;
    }
    const product = findProduct(id);
    if (!product) return;
    const url = productUrl(product);
    const text = `${product.title} - ${product.shortDescription || "Oferta Kairos Shopping"}`;
    if (network === "native" && typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title: product.title, text, url });
      } catch (e) { return; /* cancelado pelo usuário: volta ao menu */ }
      hideShareMenu();
      return;
    }
    const image = product.image || "";
    const shareUrls = {
      whatsapp: `https://wa.me/5519997607078?text=${encodeURIComponent(`${text} ${url}`)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      x: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      pinterest: `https://www.pinterest.com/pin/create/button/?url=${encodeURIComponent(url)}&media=${encodeURIComponent(image)}&description=${encodeURIComponent(text)}`
    };
    if (network === "copy") {
      await navigator.clipboard?.writeText(url);
      toast("Link do produto copiado.");
      hideShareMenu();
      return;
    }
    if (shareUrls[network]) window.open(shareUrls[network], "_blank", "noopener");
    hideShareMenu();
  }

  function hideShareMenu() {
    if (!els.shareMenu) return;
    els.shareMenu.hidden = true;
    els.shareMenu.innerHTML = "";
  }

  function shareLabel(network) {
    return { whatsapp: "WhatsApp", facebook: "Facebook", x: "X", telegram: "Telegram", pinterest: "Pinterest", copy: "Copiar link" }[network] || network;
  }

  function toggleFavorite(id) {
    const product = findProduct(id);
    if (!product) return;
    const exists = state.favorites.includes(id);
    state.favorites = exists ? state.favorites.filter((item) => item !== id) : [...state.favorites, id];
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(state.favorites));
    trackEvent(exists ? "favorite_remove" : "favorite_add", { product_id: id, product_name: product.title });
    renderProducts();
  }

  function renderReviews() {
    const reviews = normalizeReviews(state.settings.reviews);
    if (!els.reviewGrid) return;
    els.reviewGrid.innerHTML = reviews.map((review) => `
      <article class="review-card">
        <div>${stars(review.rating)} <strong>${escapeHtml(review.name)}</strong></div>
        <p>${escapeHtml(review.text)}</p>
        <span>${escapeHtml(review.product || "Compra Kairos")}${review.city ? ` - ${escapeHtml(review.city)}` : ""}${review.date ? ` - ${formatReviewDate(review.date)}` : ""}</span>
      </article>
    `).join("");
    if (state.reviewTimer) clearInterval(state.reviewTimer);
    state.reviewTimer = setInterval(() => {
      if (!els.reviewGrid || els.reviewGrid.scrollWidth <= els.reviewGrid.clientWidth) return;
      const next = els.reviewGrid.scrollLeft + Math.min(320, els.reviewGrid.clientWidth);
      const resetAt = els.reviewGrid.scrollWidth - els.reviewGrid.clientWidth - 8;
      els.reviewGrid.scrollTo({ left: next >= resetAt ? 0 : next, behavior: "smooth" });
    }, 5000);
  }

  function renderFaq() {
    const faq = [
      ["Qual o prazo de entrega?", "Após a confirmação do pagamento, seu pedido é processado em até 2 dias úteis. O tempo total para recebimento varia entre 3 e 15 dias úteis, dependendo da sua localidade, com frete grátis para todo o Brasil. Você acompanha tudo pelo rastreamento direto no site."],
      ["Como recebo o código de rastreamento?", "Após a confirmação da compra, você receberá um e-mail com o código de rastreamento do seu pedido. Com ele, você acompanha cada etapa da entrega direto no site, até o recebimento do produto."],
      ["A compra é segura?", "Sua compra é finalizada no checkout oficial do produto, em ambiente seguro e protegido por criptografia SSL. Você pode pagar no Pix ou no cartão de crédito em até 12x, com frete grátis para todo o Brasil."],
      ["Como funciona troca ou devolucao?", state.settings.content?.returns || "As regras ficam disponiveis na pagina de trocas e devolucoes."]
    ];
    els.faqList.innerHTML = faq.map(([question, answer]) => accordion(question, answer)).join("");
  }

  function renderAssistant() {
    const assistant = state.settings.assistant || {};
    els.assistantWidget.innerHTML = `
      <button class="assistant-toggle" type="button" aria-label="Abrir assistente virtual">?</button>
      <div class="assistant-panel" hidden>
        <strong>Assistente Virtual Kairos</strong>
        <p>${escapeHtml(assistant.greeting || "Ola! Sou a Assistente Virtual da Kairos Shopping. Como posso ajudar?")}</p>
        <div class="assistant-buttons">
          <button data-answer="delivery">Prazo de entrega</button>
          <button data-answer="payment">Formas de pagamento</button>
          <button data-answer="returns">Trocas</button>
          <button data-answer="tracking">Rastrear pedido</button>
          <button data-answer="support">Falar com atendimento</button>
        </div>
        <p class="assistant-answer"></p>
      </div>
    `;
    const toggle = els.assistantWidget.querySelector(".assistant-toggle");
    const panel = els.assistantWidget.querySelector(".assistant-panel");
    const answer = els.assistantWidget.querySelector(".assistant-answer");
    toggle.addEventListener("click", () => panel.hidden = !panel.hidden);
    panel.querySelectorAll("[data-answer]").forEach((button) => {
      button.addEventListener("click", () => {
        const key = button.dataset.answer;
        if (key === "support") {
          window.open(whatsappUrl(), "_blank", "noopener");
          trackEvent("whatsapp_click", { source: "assistant" });
          return;
        }
        answer.textContent = assistant[key] || "Nossa equipe pode ajudar voce pelo WhatsApp.";
      });
    });
  }

  function renderSocial() {
    const social = state.settings.social || {};
    const icons = {
      Instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>',
      Facebook: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.3 0-1.1-.1-2.1-.1-2.1 0-3.6 1.3-3.6 3.7V11H8.3v3h2.4v7h2.8z"/></svg>',
      TikTok: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16.6 3c.4 2 1.8 3.6 3.9 3.9v3c-1.5 0-2.9-.5-3.9-1.3v6.6c0 3.4-2.5 5.8-5.7 5.8A5.6 5.6 0 0 1 5.2 15c0-3.2 2.6-5.7 5.9-5.5v3.1c-1.5-.3-2.8.8-2.8 2.4 0 1.4 1.1 2.5 2.6 2.5 1.6 0 2.7-1.1 2.7-2.9V3h3z"/></svg>',
      YouTube: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.6 7.2a2.8 2.8 0 0 0-2-2C17.9 4.8 12 4.8 12 4.8s-5.9 0-7.6.4a2.8 2.8 0 0 0-2 2A29 29 0 0 0 2 12a29 29 0 0 0 .4 4.8 2.8 2.8 0 0 0 2 2c1.7.4 7.6.4 7.6.4s5.9 0 7.6-.4a2.8 2.8 0 0 0 2-2A29 29 0 0 0 22 12a29 29 0 0 0-.4-4.8zM10 15.2V8.8L15.5 12z"/></svg>',
      WhatsApp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z"/></svg>'
    };
    const links = [
      ["Instagram", social.instagram],
      ["Facebook", social.facebook],
      ["TikTok", social.tiktok],
      ["YouTube", social.youtube],
      ["WhatsApp", social.whatsapp || whatsappUrl()]
    ].filter(([, url]) => url);
    els.socialLinks.innerHTML = links.map(([name, url]) => `<a href="${escapeHtml(url)}" target="_blank" rel="noopener" aria-label="${escapeHtml(name)}" title="${escapeHtml(name)}">${icons[name] || escapeHtml(name)}</a>`).join("");
  }

  function startActivityPopup() {
    const config = state.settings.purchasePopup || {};
    if (config.enabled === false) return;
    const delay = Math.max(3, Number(config.delaySeconds || 8)) * 1000;
    const interval = Math.max(20, Number(config.intervalSeconds || 36)) * 1000;
    setTimeout(showActivityPopup, delay);
    setInterval(showActivityPopup, interval);
  }

  function showActivityPopup() {
    const products = state.products.filter(isVisible).slice(0, 20);
    if (!products.length || !els.activityPopup) return;
    const product = products[Math.floor(Math.random() * products.length)];
    const soldToday = soldCount(product);
    els.activityPopup.hidden = false;
    els.activityPopup.innerHTML = `
      <button type="button" class="activity-close" aria-label="Fechar">x</button>
      <img src="${escapeHtml(product.image || FALLBACK_IMAGE)}" alt="${escapeHtml(product.title)}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'">
      <div>
        <strong>${formatNumber(soldToday)} clientes compraram</strong>
        <span>${escapeHtml(shortTitle(product.title))}</span>
      </div>
      <button type="button" class="activity-link" data-action="details" data-product-id="${escapeHtml(product.id)}">Ver produto</button>
    `;
    els.activityPopup.querySelector("button").onclick = () => els.activityPopup.hidden = true;
    setTimeout(() => { if (els.activityPopup) els.activityPopup.hidden = true; }, Math.max(4, Number(state.settings.purchasePopup?.visibleSeconds || 6)) * 1000);
  }

  function startRealtimeRefresh() {
    setInterval(async () => {
      await loadCatalog();
      renderAll();
    }, 45000);
  }

  function startPresence() {
    const tick = () => trackEvent("presence", { page: location.pathname, product_id: currentProductFromUrl(), session_id: state.sessionId });
    tick();
    setInterval(tick, 30000);
  }

  async function sendLead(data) {
    const response = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, source: "home", session_id: state.sessionId })
    });
    if (!response.ok) throw new Error("Nao foi possivel salvar o cadastro agora.");
    await trackEvent("lead", { source: "whatsapp_group" });
  }

  async function trackEvent(type, payload = {}) {
    if (isAdminPath(location.pathname)) return;
    if (isBotSession()) return; // robo/rastreador nao conta como visita nem como clique
    trackGa4(type, payload);
    const body = {
      type,
      payload,
      session_id: state.sessionId,
      page: location.pathname,
      referrer: document.referrer || "",
      device: getDevice(),
      created_at: new Date().toISOString()
    };
    try {
      await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        keepalive: true
      });
    } catch {
      const localEvents = readJson("kairos:local-events", []);
      localEvents.push(body);
      localStorage.setItem("kairos:local-events", JSON.stringify(localEvents.slice(-500)));
    }
  }

  function toggleCart(id) {
    const product = findProduct(id);
    if (!product) return;
    const exists = state.cart.includes(id);
    state.cart = exists ? state.cart.filter((item) => item !== id) : [...state.cart, id];
    localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
    renderCartCount();
    renderProducts();
    if (!els.productModal?.hidden) openProduct(id, { keepUrl: true, silent: true });
    toast(exists ? "Produto removido da sacolinha." : "Produto adicionado a sacolinha.");
    trackEvent(exists ? "cart_remove" : "cart_add", { product_id: id, product_name: product.title, price: product.price });
  }

  function renderCartCount() {
    if (els.cartCount) els.cartCount.textContent = String(state.cart.length);
    const mobileCart = els.mobileBottomNav?.querySelector('a[href="/carrinho"]');
    if (mobileCart) mobileCart.dataset.count = String(state.cart.length);
  }

  function trackGa4(type, payload = {}) {
    if (typeof window.gtag !== "function") return;
    const eventMap = {
      product_view: "view_product",
      checkout_click: "add_to_checkout",
      whatsapp_click: "whatsapp_click",
      whatsapp_group_click: "whatsapp_click",
      search: "search_products",
      category_filter: "view_category",
      lead: "generate_lead"
    };
    const eventName = eventMap[type];
    if (!eventName) return;
    window.gtag("event", eventName, {
      product_id: payload.product_id || "",
      product_name: payload.product_name || "",
      category: payload.category || "",
      price: Number(payload.price || 0),
      search_term: payload.query || "",
      source: payload.source || ""
    });
  }

  function trackLinkAnalytics(link) {
    if (typeof window.gtag !== "function") return;
    const href = String(link.href || "");
    if (!href) return;
    if (/wa\.me|whatsapp\.com/i.test(href)) {
      window.gtag("event", "whatsapp_click", { source: link.dataset.whatsappGroup || link.id || "link" });
    }
    if (/\.(pdf|xlsx?|csv|docx?|zip)(?:[?#]|$)/i.test(href)) {
      window.gtag("event", "file_download", { file_name: href.split("/").pop(), link_url: href });
    }
    try {
      if (new URL(href, location.href).origin !== location.origin) {
        window.gtag("event", "outbound_click", { link_url: href, link_text: link.textContent?.trim() || "" });
      }
    } catch {}
  }

  function trackGenericClick(control) {
    if (!control || typeof window.gtag !== "function") return;
    window.gtag("event", "click", {
      element_id: control.id || "",
      element_text: control.textContent?.trim().slice(0, 120) || "",
      link_url: control.href || ""
    });
  }

  function isAdminPath(path) {
    const value = String(path || "").toLowerCase();
    return value.includes("/admin") || value.includes("/admin.html") || value.includes("/painel") || value.includes("/dashboard");
  }

  // Robo/rastreador declarado ou navegador headless: nao conta como visita.
  // Navegador embutido de WhatsApp/Telegram/Facebook/Instagram COM motor
  // Mozilla/5.0 e gente de verdade clicando no link — nao e robo (antes
  // esses cliques sumiam dos relatorios e so sobravam os rastreadores).
  function isBotSession() {
    try {
      if (navigator.webdriver) return true;
      const ua = String(navigator.userAgent || "");
      if (/mozilla\/5\.0/i.test(ua) && /(whatsapp|telegram|fbav|fban|instagram)/i.test(ua)) return false;
      return /bot|crawler|spider|headlesschrome|lighthouse|pagespeed|phantomjs|puppeteer|playwright|facebookexternalhit|meta-external|googlebot|bingbot|baiduspider|yandexbot|duckduckbot|ahrefsbot|semrushbot|mj12bot|petalbot|bytespider|gptbot|claudebot|oai-searchbot|perplexitybot|slurp|applebot|twitterbot|linkedinbot|pinterestbot/i.test(ua);
    } catch { return false; }
  }

  function sortProducts(products) {
    const sorted = [...products];
    if (state.sort === "price-low") sorted.sort((a, b) => a.price - b.price);
    if (state.sort === "price-high") sorted.sort((a, b) => b.price - a.price);
    if (state.sort === "rating") sorted.sort((a, b) => (b.reviewRating || 0) - (a.reviewRating || 0));
    if (state.sort === "relevance") sorted.sort((a, b) => Number(b.featured) - Number(a.featured) || (a.order || 0) - (b.order || 0));
    return sorted;
  }

  function sanitizeProducts(products) {
    return products.map((product, index) => ({
      ...product,
      id: String(product.id || `produto-${index + 1}`),
      title: String(product.title || product.name || `Produto ${index + 1}`),
      category: String(product.category || "Ofertas"),
      subcategory: String(product.subcategory || ""),
      price: Number(product.price || 0),
      oldPrice: product.oldPrice ? Number(product.oldPrice) : null,
      image: safeImage(kairosLocalImage(product.image || product.imageUrl)),
      gallery: Array.isArray(product.gallery) ? product.gallery.map((item) => kairosLocalImage(item)) : [],
      checkoutUrl: String(product.checkoutUrl || ""),
      slug: product.slug || slugify(product.title || product.name || `produto-${index + 1}`),
      keywords: Array.isArray(product.keywords) ? product.keywords : String(product.keywords || product.tags || "").split(",").map((item) => item.trim()).filter(Boolean),
      tag: String(product.tag || ""),
      reviewRating: Number(product.reviewRating || product.rating || 4.8),
      reviewCount: Number(product.reviewCount || product.reviewsCount || 0),
      visible: toBool(product.visible, true) && toBool(product.active, true),
      featured: toBool(product.featured, true),
      bestSeller: toBool(product.bestSeller),
      flashOffer: toBool(product.flashOffer),
      order: Number(product.order || product.position || index),
      shortDescription: String(product.shortDescription || product.description || "").slice(0, 220),
      description: String(product.description || product.shortDescription || "")
    }));
  }

  function normalizeSettings(settings) {
    return {
      storeName: settings.storeName || "Kairos Shopping",
      storeEmail: settings.storeEmail || "kairosshopping.com.br@gmail.com",
      siteUrl: settings.siteUrl || "",
      whatsappGroupUrl: settings.whatsappGroupUrl || settings.social?.whatsappGroupUrl || WHATSAPP_GROUP_URL,
      logoUrl: settings.logoUrl || "/assets/logo-kairos-oficial.png",
      bannerUrl: settings.bannerUrl || "./assets/kairos-hero-abertura.webp",
      bannerMobileUrl: settings.bannerMobileUrl || settings.bannerUrl || "./assets/capa-kairos-2026.webp",
      bannerVideoUrl: settings.bannerVideoUrl || "",
      bannerMobileVideoUrl: settings.bannerMobileVideoUrl || "",
      banners: Array.isArray(settings.banners) ? settings.banners : [],
      orderBump: settings.orderBump || {},
      trackingUrl: settings.trackingUrl || "https://app.kaiross.com.br/rastreio",
      promoBar: settings.promoBar || { enabled: true, text: "Frete gratis para todo o Brasil", backgroundColor: "#ff6b00", textColor: "#111827" },
      assistant: settings.assistant || {},
      purchasePopup: settings.purchasePopup || { enabled: true, delaySeconds: 8, intervalSeconds: 36, visibleSeconds: 6 },
      conversion: {
        ...defaultConversionConfig(),
        ...(settings.conversion || {}),
        mobileNavItems: normalizeMobileNavItems(settings.conversion?.mobileNavItems)
      },
      social: settings.social || {},
      content: settings.content || {},
      storefront: settings.storefront || {},
      reviews: Array.isArray(settings.reviews) ? settings.reviews : defaultReviews()
    };
  }

  function defaultConversionConfig() {
    return {
      scarcityEnabled: true,
      scarcityText: "Ofertas limitadas terminam em",
      countdownMinutes: 15,
      visitorCounterEnabled: true,
      visitorCounterType: "total",
      visitorCounterText: "Produtos com alto interesse dos clientes",
      mobileNavEnabled: true,
      socialProofEnabled: true,
      mobileNavItems: DEFAULT_MOBILE_NAV_ITEMS
    };
  }

  function conversionConfig() {
    return {
      ...defaultConversionConfig(),
      ...(state.settings.conversion || {}),
      mobileNavItems: normalizeMobileNavItems(state.settings.conversion?.mobileNavItems)
    };
  }

  function normalizeMobileNavItems(items) {
    const source = Array.isArray(items) && items.length ? items : DEFAULT_MOBILE_NAV_ITEMS;
    const normalized = source.slice(0, 5).map((item, index) => ({
      icon: String(item.icon || DEFAULT_MOBILE_NAV_ITEMS[index]?.icon || "&#128717;"),
      label: String(item.label || DEFAULT_MOBILE_NAV_ITEMS[index]?.label || "Loja"),
      href: String(item.href || DEFAULT_MOBILE_NAV_ITEMS[index]?.href || "#inicio")
    }));
    if (!normalized.some((item) => item.href === "/carrinho")) normalized[Math.max(0, normalized.length - 2)] = DEFAULT_MOBILE_NAV_ITEMS[3];
    if (!normalized.some((item) => item.href === "/contato")) normalized[normalized.length - 1] = DEFAULT_MOBILE_NAV_ITEMS[4];
    return normalized;
  }

  function normalizeReviews(value) {
    const reviews = Array.isArray(value) ? value : [];
    return reviews
      .filter((item) => item.featured !== false)
      .sort((a, b) => new Date(b.date || b.created_at || 0) - new Date(a.date || a.created_at || 0));
  }

  function defaultReviews() {
    return [
      { name: "Ana Clara", product: "Compra online", city: "SP", rating: 5, text: "Loja organizada e facil de comprar pelo celular.", featured: true },
      { name: "Marcos Silva", product: "Atendimento", city: "MG", rating: 5, text: "Encontrei o produto rapido e o checkout abriu certinho.", featured: true },
      { name: "Juliana Rocha", product: "Rastreamento", city: "RJ", rating: 4.5, text: "Gostei das informacoes de entrega e rastreio.", featured: true }
    ];
  }

  function safeImage(value) {
    const src = String(value || "");
    if (!src || /^(data:|blob:|file:)/i.test(src) || /^[a-z]:\\/i.test(src)) return FALLBACK_IMAGE;
    return /^(https?:|\/|\/\/)/i.test(src) ? src : "/" + src.replace(/^\.\//, "");
  }

  function findProduct(id) {
    const value = String(id || "");
    return state.products.find((product) => product.id === value || product.slug === value || slugify(product.title) === value);
  }

  function isVisible(product) {
    return product.visible !== false && product.active !== false;
  }

  function getDiscount(product) {
    if (!product.oldPrice || product.oldPrice <= product.price) return 0;
    return Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100);
  }

  function accordion(title, text) {
    return `<details class="accordion-item"><summary>${escapeHtml(title)}</summary><p>${escapeHtml(text || "")}</p></details>`;
  }

  function toBool(v, fallback = false) { if (v === undefined || v === null) return fallback; if (typeof v === "string") { const s = v.trim().toLowerCase(); if (s === "true" || s === "1" || s === "sim") return true; if (s === "false" || s === "0" || s === "nao" || s === "não" || s === "") return false; } return Boolean(v); } function whatsappUrl(product) {
    let phone = String(state.settings.social?.whatsapp || "").replace(/\D/g, ""); if (!phone || phone === "5519000000000") phone = "5519997607078";
    const text = product
      ? `Ola, tenho interesse no produto: ${product.title} - ${productUrl(product)}`
      : state.settings.whatsappMessage || "Ola, vim pelo site da Kairos Shopping e gostaria de atendimento.";
    return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
  }

  function whatsappGroupUrl() {
    const configured = String(state.settings.whatsappGroupUrl || state.settings.social?.whatsappGroupUrl || "").trim();
    return /^https:\/\/chat\.whatsapp\.com\//i.test(configured) ? configured : WHATSAPP_GROUP_URL;
  }

  function currentProductFromUrl() {
    const pathMatch = location.pathname.match(/^\/produto\/([^/?#]+)/);
    if (pathMatch) return decodeURIComponent(pathMatch[1]);
    return new URLSearchParams(location.search).get("produto") || "";
  }

  function productUrl(product) {
    const base = publicSiteUrl();
    return `${base}/produto/${encodeURIComponent(product.slug || slugify(product.title || product.id))}`;
  }

  function publicSiteUrl() {
    const configured = String(state.settings.siteUrl || "").replace(/\/+$/, "");
    return configured && !/\.vercel\.app$/i.test(configured) ? configured : PUBLIC_SITE_URL;
  }

  function slugify(value) {
    return normalizeTerm(value)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 90) || "produto";
  }

  function categoryKey(value) {
    return value === "Todos" ? "todos" : slugify(value || "ofertas");
  }

  function normalizeTerm(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function searchIndex(product) {
    return normalizeTerm([
      product.title,
      product.category,
      product.subcategory,
      product.description,
      product.shortDescription,
      product.tag,
      ...(product.keywords || [])
    ].join(" "));
  }

  function renderSearchSuggestions() {
    if (!els.searchSuggestions) return;
    const term = normalizeTerm(els.searchInput?.value || "");
    if (term.length < 2) {
      hideSuggestions();
      return;
    }
    const products = state.products.filter(isVisible).filter((product) => term.split(/\s+/).filter(Boolean).every((token) => searchIndex(product).includes(token))).slice(0, 6);
    const categories = unique(state.products.filter(isVisible).map((product) => product.category))
      .filter((category) => normalizeTerm(category).includes(term))
      .slice(0, 3);
    const rows = [
      ...products.map((product) => ({ kind: "product", value: product.id, label: product.title, meta: formatCurrency(product.price) })),
      ...categories.map((category) => ({ kind: "category", value: category, label: category, meta: "Categoria" }))
    ];
    els.searchSuggestions.hidden = rows.length === 0;
    els.searchSuggestions.innerHTML = rows.map((row) => `
      <button type="button" data-suggestion="${escapeHtml(row.value)}" data-kind="${escapeHtml(row.kind)}">
        <span>${escapeHtml(row.label)}</span>
        <small>${escapeHtml(row.meta)}</small>
      </button>
    `).join("");
  }

  function applySuggestion(value, kind) {
    if (kind === "product") {
      hideSuggestions();
      openProduct(value);
      return;
    }
    state.category = value;
    state.categoryKey = categoryKey(value);
    state.search = "";
    if (els.searchInput) els.searchInput.value = "";
    hideSuggestions();
    renderCategories();
    renderProducts();
    document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function hideSuggestions() {
    if (!els.searchSuggestions) return;
    els.searchSuggestions.hidden = true;
    els.searchSuggestions.innerHTML = "";
  }

  function openProductFromLocation() {
    const value = currentProductFromUrl();
    if (!value) return;
    const product = findProduct(value);
    if (product) {
      openProduct(product.id, { keepUrl: true });
      applyProductSeo(product);
    }
  }

  function relatedProducts(product) {
    const config = state.settings.orderBump || {};
    if (config.enabled === false || config.disabled?.[product.id]) return [];
    const visible = (item) => isVisible(item) && String(item.id) !== String(product.id);
    const ids = Array.isArray(config.links?.[product.id]) ? config.links[product.id] : [];
    const manual = ids.map((id) => state.products.find((item) => String(item.id) === String(id))).filter(visible);
    const sameCategory = state.products.filter((item) =>
      visible(item) && categoryKey(item.category) === categoryKey(product.category)
    );
    const fallback = config.autoByCategory === false ? [] : [
      ...sameCategory,
      ...state.products.filter((item) => visible(item) && !sameCategory.some((same) => String(same.id) === String(item.id)))
    ];
    const unique = [...manual, ...fallback.filter((item) => !manual.some((picked) => String(picked.id) === String(item.id)))];
    return unique.slice(0, Math.min(Math.max(Number(config.max) || 3, 1), 6));
  }

  // Nome do arquivo da imagem (sem pasta, sem query): a mesma imagem pode
  // chegar por URLs diferentes (local ./assets/... x Supabase) — o nome do
  // arquivo e o que denuncia a duplicata.
  function bannerImageKey(value) {
    const clean = String(value || "").split(/[?#]/)[0];
    return (clean.split("/").pop() || "").toLowerCase();
  }

  function normalizeBanners() {
    const active = (state.settings.banners || [])
      .filter((banner) => banner && banner.active !== false)
      .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
    // CARROSSEL UNICO: a capa nova (2026) e o primeiro slide; depois vem os
    // banners ativos do painel, na ordem do painel (no maximo 5 no total).
    // A abertura antiga (kairos-hero-abertura) foi removida a pedido do dono:
    // ela nao entra nem como slide nem como duplicata vinda do painel.
    // CARROSSEL-UNICO: sem slides duplicados — o item "Kairos Shopping" do
    // painel e a mesma imagem da capa nova, so que hospedada no Supabase
    // (URL diferente, titulo igual). Por isso a duplicata e cortada por
    // TRES chaves: id, titulo normalizado (sem acento, minusculas) e nome
    // do arquivo da imagem. O slide de Natal (imagem ou video) entra no
    // giro quando existir um banner de Natal ativo no painel; sem ele, o
    // carrossel segue sem slide de Natal — nunca como banner estatico fora
    // do carrossel.
    const seenIds = new Set([HERO_OPENING_BANNER.id, "kairos-hero-abertura"]);
    const seenTitles = new Set([normalizeTerm(HERO_OPENING_BANNER.title)]);
    const seenImages = new Set([bannerImageKey(HERO_OPENING_BANNER.desktopImage || HERO_OPENING_BANNER.image)]);
    const panel = active.filter((banner) => {
      const id = String(banner.id || "");
      const img = String(banner.desktopImage || banner.image || "");
      const title = normalizeTerm(banner.title);
      const imageKey = bannerImageKey(img);
      // Slide de video nunca e duplicata de um slide de imagem: o video
      // tem poster proprio (ou nenhum) e o que importa nele e o video.
      const isVideo = Boolean(banner.videoUrl || banner.desktopVideoUrl || banner.mobileVideoUrl);
      if (seenIds.has(id) || /kairos-hero-abertura/i.test(img)) return false;
      if (title && seenTitles.has(title)) return false;
      if (imageKey && !isVideo && seenImages.has(imageKey)) return false;
      seenIds.add(id || img);
      if (title) seenTitles.add(title);
      if (imageKey) seenImages.add(imageKey);
      return true;
    });
    // HERO-VIDEO-PRIMEIRO: slides de video primeiro (o video de Natal
    // abre o carrossel; a capa passa a ser o segundo slide). Entre videos
    // mantem a ordem do painel. O sort do JS e estavel, entao a ordem
    // relativa dentro de cada grupo nao muda. A ordem dos banners no
    // painel NAO muda — so a ordem de exibicao no carrossel.
    const isVideoBanner = (banner) => Boolean(banner.videoUrl || banner.desktopVideoUrl || banner.mobileVideoUrl);
    const ordered = [HERO_OPENING_BANNER, ...panel];
    ordered.sort((a, b) => Number(isVideoBanner(b)) - Number(isVideoBanner(a)));
    return ordered.slice(0, 5);
  }

  // Config do carrossel salva no painel (settings.carousel): intervalo em
  // segundos (padrao 5), autoplay, setas e indicadores. O painel permite
  // de 3 a 30 segundos.
  function carouselConfig() {
    const saved = state.settings.carousel || {};
    return {
      enabled: saved.enabled !== false,
      autoplay: saved.autoplay !== false,
      interval: Math.min(30, Math.max(3, Number(saved.interval) || 5)),
      arrows: saved.arrows !== false,
      dots: saved.dots !== false
    };
  }

  function stopBannerTimer() {
    if (state.bannerTimer) { clearInterval(state.bannerTimer); clearTimeout(state.bannerTimer); state.bannerTimer = null; }
  }

  // HERO-VIDEO-PRIMEIRO: slide de imagem avanca no intervalo do painel
  // (padrao 5s); slide de video toca ate o fim (a voz do CTA em
  // portugues) e avanca no evento 'ended'. Se o video falhar ao carregar,
  // avanca no intervalo normal; e ha um teto de seguranca para o
  // carrossel nunca travar num slide.
  function startBannerTimer() {
    stopBannerTimer();
    const cfg = carouselConfig();
    if (!cfg.enabled || !cfg.autoplay || normalizeBanners().length < 2) return;
    const slide = els.heroCarousel && els.heroCarousel.querySelector(".banner-slide.active");
    const video = slide && slide.querySelector("video");
    if (video) {
      const advance = () => { setBannerSlide(state.bannerIndex + 1); startBannerTimer(); };
      video.onended = advance;
      const onFail = () => {
        const current = els.heroCarousel && els.heroCarousel.querySelector(".banner-slide.active");
        if (!current || !current.contains(video)) return;
        stopBannerTimer();
        state.bannerTimer = setTimeout(advance, cfg.interval * 1000);
      };
      video.onerror = onFail;
      video.querySelectorAll("source").forEach((source) => { source.onerror = onFail; });
      const durationMs = Number(video.duration) > 0 ? video.duration * 1000 : 15000;
      state.bannerTimer = setTimeout(advance, durationMs + 5000);
      return;
    }
    state.bannerTimer = setInterval(() => setBannerSlide(state.bannerIndex + 1), cfg.interval * 1000);
  }

  // OG LARGO 1200x630: a previa de link usa a versao larga
  // /assets/produtos/og/<base>-og.webp quando a foto do produto for local;
  // sem ela, mantem a foto original.
  function ogShareImage(image) {
    const value = String(image || "");
    const match = value.match(/^(\/?assets\/produtos\/)([^/]+)\.webp$/i);
    return match ? `${match[1]}og/${match[2]}-og.webp` : value;
  }

  function applyProductSeo(product) {
    document.title = product ? `${product.title} | Kairos Shopping` : "Kairos Shopping | Produtos selecionados com frete gratis para todo o Brasil";
    setMeta("description", product ? (product.shortDescription || product.description || "Produto Kairos Shopping").slice(0, 155) : "Compre produtos selecionados na Kairos Shopping. Frete gratis para todo o Brasil, pedido com rastreamento e checkout externo oficial por produto.");
    setMeta("og:title", product ? product.title : "Kairos Shopping", true);
    setMeta("og:description", product ? (product.shortDescription || product.description || "Produto Kairos Shopping").slice(0, 180) : "Tudo que voce procura, em um so lugar. Produtos selecionados, frete gratis e rastreamento.", true);
    setMeta("og:image", absoluteUrl(ogShareImage(product?.image) || "./assets/kairos-hero-abertura.webp"), true);
    const url = product ? productUrl(product) : `${publicSiteUrl()}/`;
    setMeta("og:url", url, true);
    setMeta("twitter:url", url);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute("href", url);
  }

  function setMeta(name, content, property = false) {
    const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
    const node = document.querySelector(selector);
    if (node) node.setAttribute("content", content);
  }

  function absoluteUrl(value) {
    try {
      return new URL(value || "/", publicSiteUrl()).href;
    } catch {
      return `${PUBLIC_SITE_URL}/assets/kairos-hero-abertura.webp`;
    }
  }

  function soldCount(product) {
    const base = Array.from(String(product.id || product.title || "")).reduce((sum, char) => sum + char.charCodeAt(0), 0);
    return 18 + (base % 43);
  }

  function shortTitle(value) {
    const text = String(value || "");
    return text.length > 42 ? `${text.slice(0, 39)}...` : text;
  }

  function formatReviewDate(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit" });
  }

  function getDevice() {
    const width = window.innerWidth;
    if (width < 640) return "mobile";
    if (width < 1024) return "tablet";
    return "desktop";
  }

  function getSessionId() {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
    localStorage.setItem(SESSION_KEY, id);
    return id;
  }

  function readJson(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch {
      return fallback;
    }
  }

  function unique(values) {
    return Array.from(new Set(values.filter(Boolean)));
  }

  function formatCurrency(value) {
    return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function displayReviewCount(product) { const count = Number(product && product.reviewCount); if (count !== 1200) return product ? product.reviewCount : count; const key = String((product && (product.slug || product.id)) || ''); let hash = 0; for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) >>> 0; return 800 + (hash % 4201); }
  function formatNumber(value) {
    return Number(value || 0).toLocaleString("pt-BR");
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function renderCategories() {
    // Repaginacao: a secao de categorias do meio da home foi removida — a
    // navegacao de departamentos do topo e a unica lista. Sem o trilho,
    // so renderiza as subcategorias (filtro fino dentro do catalogo).
    if (!els.categoryRail) { renderSubcategories(); return; }
    const visible = state.products.filter(isVisible);
    const counts = visible.reduce((acc, product) => {
      const label = product.category || "Ofertas";
      const key = categoryKey(label);
      if (!acc[key]) acc[key] = { label, count: 0 };
      acc[key].count += 1;
      return acc;
    }, {});
    const merged = new Map();
    state.categories
      .filter((category) => category.active !== false)
      .sort((a, b) => Number(a.order || 0) - Number(b.order || 0))
      .forEach((category) => {
        const key = categoryKey(category.name);
        merged.set(key, { id: category.id, label: category.name, key, order: Number(category.order || 0), count: counts[key]?.count || 0 });
      });
    Object.values(counts).forEach((category) => {
      const key = categoryKey(category.label);
      if (!merged.has(key)) merged.set(key, { label: category.label, key, order: 9999, count: category.count });
    });
    const categories = [
      { label: "Todos", key: "todos", count: visible.length },
      ...Array.from(merged.values()).filter((entry) => entry.count > 0).sort((a, b) => (a.order || 9999) - (b.order || 9999) || (b.count || 0) - (a.count || 0) || a.label.localeCompare(b.label, "pt-BR"))
    ];
    els.categoryRail.innerHTML = categories.map((category) => `
      <button class="category-chip ${state.categoryKey === category.key ? "active" : ""}" type="button" data-category="${escapeHtml(category.label)}" data-category-key="${escapeHtml(category.key)}">
        <span>${categoryIcon(category.label)}</span>
        <strong>${escapeHtml(category.label)}</strong>
        <small>${formatNumber(category.count)}</small>
      </button>
    `).join("");
    els.categoryRail.querySelectorAll("[data-category-key]").forEach((button) => {
      button.addEventListener("click", () => {
        state.category = button.dataset.category;
        state.categoryKey = button.dataset.categoryKey || categoryKey(state.category);
        state.subcategory = "Todas";
        state.subcategoryKey = "todas";
        resetCatalogPagination();
        trackEvent("category_filter", { category: state.category });
        renderCategories();
        renderSubcategories();
        renderProducts();
        document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    renderSubcategories();
  }

  function renderSubcategories() {
    if (!els.subcategoryRail) return;
    const visible = state.products.filter(isVisible);
    const selectedCategory = state.categories.find((category) => categoryKey(category.name) === state.categoryKey);
    const productsInCategory = visible.filter((product) => state.categoryKey === "todos" || categoryKey(product.category) === state.categoryKey);
    const counts = productsInCategory.reduce((acc, product) => {
      if (!product.subcategory) return acc;
      const key = categoryKey(product.subcategory);
      if (!acc[key]) acc[key] = { label: product.subcategory, count: 0 };
      acc[key].count += 1;
      return acc;
    }, {});
    const merged = new Map();
    state.subcategories
      .filter((subcategory) => subcategory.active !== false)
      .filter((subcategory) => state.categoryKey === "todos" || !subcategory.categoryId || subcategory.categoryId === selectedCategory?.id)
      .sort((a, b) => Number(a.order || 0) - Number(b.order || 0))
      .forEach((subcategory) => {
        const key = categoryKey(subcategory.name);
        merged.set(key, { label: subcategory.name, key, count: counts[key]?.count || 0 });
      });
    Object.values(counts).forEach((subcategory) => {
      const key = categoryKey(subcategory.label);
      if (!merged.has(key)) merged.set(key, { label: subcategory.label, key, count: subcategory.count });
    });
    const subcategories = [
      { label: "Todas", key: "todas", count: productsInCategory.length },
      ...Array.from(merged.values()).sort((a, b) => (b.count || 0) - (a.count || 0) || a.label.localeCompare(b.label, "pt-BR"))
    ];
    els.subcategoryRail.hidden = subcategories.length <= 1;
    els.subcategoryRail.innerHTML = subcategories.map((subcategory) => `
      <button class="subcategory-chip ${state.subcategoryKey === subcategory.key ? "active" : ""}" type="button" data-subcategory="${escapeHtml(subcategory.label)}" data-subcategory-key="${escapeHtml(subcategory.key)}">
        ${escapeHtml(subcategory.label)}
        <small>${formatNumber(subcategory.count)}</small>
      </button>
    `).join("");
    els.subcategoryRail.querySelectorAll("[data-subcategory-key]").forEach((button) => {
      button.addEventListener("click", () => {
        state.subcategory = button.dataset.subcategory || "Todas";
        state.subcategoryKey = button.dataset.subcategoryKey || categoryKey(state.subcategory);
        state.priceRange = "all";
        state.search = "";
        if (els.searchInput) els.searchInput.value = "";
        resetCatalogPagination();
        trackEvent("category_filter", { category: state.category, subcategory: state.subcategory });
        renderSubcategories();
        renderProducts();
        document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
  }

  function renderSidebar() {
    if (!els.filterSidebar) return;
    // Repaginacao: a lista de Departamentos NAO se repete aqui — ela ja esta
    // na navegacao do topo (unica). A lateral fica so com Preco e Entrega.
    const prices = [["all", "Todos os preços"], ["under-100", "Até R$ 100"], ["100-200", "R$ 100 a R$ 200"], ["over-200", "Acima de R$ 200"]];
    els.filterSidebar.innerHTML = `
      <section>
        <h3>Preço</h3>
        <ul>
          ${prices.map(([value, label]) => `<li><label class="radio"><input type="radio" name="priceRange" data-price="${value}" ${state.priceRange === value ? "checked" : ""}><span>${label}</span></label></li>`).join("")}
        </ul>
      </section>
      <section>
        <h3>Entrega</h3>
        <p class="filter-note">${icon("truck")}Frete grátis em todos os produtos</p>
      </section>
    `;
  }

  // Secoes da home por categoria: titulo + Ver todos + carrossel compacto.
  // Ordem dos departamentos (state.categories); categoria com menos de 3
  // produtos visiveis nao vira secao. Reutiliza productCard() e o mesmo
  // filtro de visibilidade (isVisible) das outras vitrines.
  function renderCategorySections() {
    const host = document.getElementById("categorySections");
    if (!host) return;
    const groups = new Map();
    state.products.filter(isVisible).forEach((item) => {
      const label = String(item.category || "").trim();
      if (!label || categoryKey(label) === "todos") return;
      if (!groups.has(label)) groups.set(label, []);
      groups.get(label).push(item);
    });
    const order = new Map();
    (state.categories || []).filter((cat) => cat.active !== false).forEach((cat, index) => {
      const label = String(cat.name || cat.label || cat.title || "").trim();
      if (label && !order.has(categoryKey(label))) order.set(categoryKey(label), cat.order == null ? index : Number(cat.order));
    });
    const rank = (label) => (order.has(categoryKey(label)) ? order.get(categoryKey(label)) : 9999);
    const sections = Array.from(groups.entries())
      .filter((entry) => entry[1].length >= 3)
      .sort((a, b) => rank(a[0]) - rank(b[0]) || a[0].localeCompare(b[0], "pt-BR"));
    host.innerHTML = sections.map((entry) => {
      const label = entry[0];
      const items = entry[1].slice().sort((a, b) =>
        Number(Boolean(b.bestSeller)) - Number(Boolean(a.bestSeller)) ||
        (Number(a.order || 9999) - Number(b.order || 9999))
      ).slice(0, 6);
      return '<section class="block category-section">' +
        '<div class="block-head"><div><h2>' + escapeHtml(displayName(label)) + '</h2></div>' +
        '<button type="button" class="see-all category-see-all" data-category-section="' + escapeHtml(label) + '">Ver todos <svg class="ic" aria-hidden="true"><use href="#i-arrow"></use></svg></button></div>' +
        '<div class="product-grid scroller category-scroller">' + items.map(productCard).join("") + '</div>' +
        '</section>';
    }).join("");
    host.querySelectorAll("[data-category-section]").forEach((button) => {
      button.addEventListener("click", () => selectCategory(button.dataset.categorySection, ""));
    });
    const wrap = document.getElementById("categorias-home");
    if (wrap) wrap.hidden = sections.length === 0;
  }

  function renderProducts() {
    const visible = state.products.filter(isVisible);
    const best = visible.filter((item) => item.bestSeller).slice(0, 8);
    const flash = visible.filter((item) => item.flashOffer || item.oldPrice).slice(0, 8);
    const catalog = sortProducts(filterProducts(visible));
    const pagedCatalog = paginateProducts(catalog);
    const bestSection = els.bestSellerGrid?.closest(".block");
    const flashSection = els.flashGrid?.closest(".block");
    renderGrid(els.bestSellerGrid, best.length ? best : visible.slice(0, 8), "Novos produtos serao destacados em breve.");
    renderGrid(els.flashGrid, flash, "");
    renderGrid(els.catalogGrid, pagedCatalog, "");
    renderPagination(catalog.length, pagedCatalog.length);
    if (bestSection) bestSection.hidden = visible.length === 0;
    if (flashSection) flashSection.hidden = flash.length === 0;
    if (els.catalogCount) {
      const scope = state.subcategoryKey !== "todas" ? `em ${state.subcategory}` : state.categoryKey === "todos" ? "produtos ativos" : `em ${state.category}`;
      els.catalogCount.textContent = `${formatNumber(catalog.length)} ${scope}`;
    }
    if (els.emptyProducts) els.emptyProducts.hidden = catalog.length > 0;
    renderCategorySections();
    renderSidebar();
  }

  function productCard(product) {
    const discount = getDiscount(product);
    const favorite = state.favorites.includes(product.id);
    const inCart = state.cart.includes(product.id);
    const storefront = storefrontConfig();
    const badge = storefront.showCardBadge !== false ? badgeInfo(product) : null;
    const href = `/produto/${encodeURIComponent(product.slug || slugify(product.title))}`;
    const id = escapeHtml(product.id);
    return `
      <article class="product-card" data-product-id="${id}">
        <a class="pc-media" href="${href}" data-action="details" data-product-id="${id}" aria-label="${escapeHtml(product.title)}">
          <img src="${escapeHtml(product.image || FALLBACK_IMAGE)}" alt="${escapeHtml(product.title)}" width="600" height="600" loading="lazy" decoding="async" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'">
          ${badge ? `<span class="pc-badge ${badge.cls}">${escapeHtml(badge.text)}</span>` : ""}
          ${product.videoUrl ? `<span class="pc-video">${icon("play")}Vídeo</span>` : ""}
        </a>
        <button class="pc-fav ${favorite ? "active" : ""}" type="button" data-action="favorite" data-product-id="${id}" aria-label="${favorite ? "Remover dos favoritos" : "Favoritar"}" aria-pressed="${favorite}">${icon("heart")}</button>
        <div class="pc-body">
          <span class="pc-cat">${escapeHtml(displayName(product.subcategory || product.category))}</span>
          <h3><a href="${href}" data-action="details" data-product-id="${id}">${escapeHtml(product.title)}</a></h3>
          ${storefront.showCardRating !== false && product.reviewCount > 0 ? `<div class="rating">${stars(product.reviewRating)}<span>${formatNumber(displayReviewCount(product))}</span></div>` : ""}
          <div class="price-row">
            <strong>${formatCurrency(product.price)}</strong>
            ${product.oldPrice && discount ? `<del>${formatCurrency(product.oldPrice)}</del><span class="off">${discount}% OFF</span>` : ""}
          </div>
          <span class="installment">${installmentText(product.price)}</span>
          <span class="pc-ship">Frete grátis</span><span class="pc-ship">🔒 Pagamento seguro · Pix ou cartão</span>
          <div class="pc-actions">
            <button type="button" class="btn btn-primary" data-action="buy" data-product-id="${id}">Comprar agora</button>
            <button type="button" class="btn-icon ${inCart ? "active" : ""}" data-action="cart" data-product-id="${id}" aria-label="${inCart ? "Remover da sacolinha" : "Adicionar à sacolinha"}" title="${inCart ? "Na sacolinha" : "Adicionar à sacolinha"}">${icon("bag")}</button>
            <button type="button" class="btn-icon" data-action="share" data-product-id="${id}" aria-label="Compartilhar produto" title="Compartilhar">${icon("share")}</button>
          </div>
        </div>
      </article>
    `;
  }

  function filterProducts(products) {
    const term = normalizeTerm(state.search);
    return products.filter((product) => {
      const matchCategory = state.categoryKey === "todos" || categoryKey(product.category) === state.categoryKey;
      const matchSubcategory = state.subcategoryKey === "todas" || categoryKey(product.subcategory) === state.subcategoryKey;
      const searchText = searchIndex(product);
      const matchPrice = state.priceRange === "all"
        || (state.priceRange === "under-100" && product.price < 100)
        || (state.priceRange === "100-200" && product.price >= 100 && product.price <= 200)
        || (state.priceRange === "over-200" && product.price > 200);
      return matchCategory && matchSubcategory && matchPrice && (!term || term.split(/\s+/).filter(Boolean).every((token) => searchText.includes(token)));
    });
  }

  function paginateProducts(products) {
    const config = storefrontConfig();
    applyCatalogGridLayout(config);
    if (config.paginationEnabled === false) return products;
    const size = pageSizeForViewport(config);
    const totalPages = Math.max(1, Math.ceil(products.length / size));
    state.catalogPage = Math.min(Math.max(1, state.catalogPage), totalPages);
    if (config.loadMoreEnabled && getDevice() === "mobile") {
      return products.slice(0, size * Math.max(1, state.loadedPages));
    }
    const start = (state.catalogPage - 1) * size;
    return products.slice(start, start + size);
  }

  function renderPagination(total, shown) {
    if (!els.catalogPagination) return;
    const config = storefrontConfig();
    const size = pageSizeForViewport(config);
    const totalPages = Math.max(1, Math.ceil(total / size));
    if (config.paginationEnabled === false || total <= size) {
      els.catalogPagination.innerHTML = "";
      return;
    }
    if (config.loadMoreEnabled && getDevice() === "mobile") {
      els.catalogPagination.innerHTML = shown < total
        ? `<button class="secondary-button" type="button" data-page-action="more">Ver mais produtos</button>`
        : `<span class="pagination-status">Todos os produtos carregados</span>`;
    } else {
      const pages = Array.from({ length: totalPages }, (_, index) => index + 1)
        .map((page) => `<button class="${page === state.catalogPage ? "active" : ""}" type="button" data-page="${page}">${page}</button>`)
        .join("");
      els.catalogPagination.innerHTML = `
        <button type="button" data-page-action="prev" ${state.catalogPage <= 1 ? "disabled" : ""}>Anterior</button>
        ${pages}
        <button type="button" data-page-action="next" ${state.catalogPage >= totalPages ? "disabled" : ""}>Proxima</button>
      `;
    }
    els.catalogPagination.querySelectorAll("[data-page], [data-page-action]").forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.pageAction;
        if (action === "more") state.loadedPages += 1;
        if (action === "prev") state.catalogPage -= 1;
        if (action === "next") state.catalogPage += 1;
        if (button.dataset.page) state.catalogPage = Number(button.dataset.page);
        renderProducts();
        if (action !== "more") {
          document.getElementById("produtos")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    });
  }

  function resetCatalogPagination() {
    state.catalogPage = 1;
    state.loadedPages = 1;
  }

  function storefrontConfig() {
    return {
      desktopPerPage: 12,
      tabletPerPage: 9,
      mobilePerPage: 6,
      desktopColumns: 4,
      tabletColumns: 3,
      mobileColumns: 2,
      paginationEnabled: true,
      loadMoreEnabled: true,
      showCardDescription: true,
      showCardRating: true,
      showCardBadge: true,
      ...(state.settings.storefront || {})
    };
  }

  function pageSizeForViewport(config) {
    const device = getDevice();
    if (device === "mobile") return Math.max(2, Number(config.mobilePerPage || 6));
    if (device === "tablet") return Math.max(3, Number(config.tabletPerPage || 9));
    return Math.max(4, Number(config.desktopPerPage || 12));
  }

  function applyCatalogGridLayout(config) {
    if (!els.catalogGrid) return;
    const device = getDevice();
    const columns = device === "mobile"
      ? Math.max(2, Math.min(3, Number(config.mobileColumns || 2)))
      : device === "tablet"
        ? Math.max(2, Math.min(4, Number(config.tabletColumns || 3)))
        : Math.max(3, Math.min(6, Number(config.desktopColumns || 4)));
    els.catalogGrid.style.setProperty("--catalog-columns", columns);
  }

  function normalizeCategories(categories) {
    return (Array.isArray(categories) ? categories : []).map((category, index) => ({
      id: String(category.id || slugify(category.name || `categoria-${index + 1}`)),
      name: String(category.name || category.title || `Categoria ${index + 1}`),
      image: safeImage(category.image || category.imageUrl),
      active: category.active !== false,
      order: Number(category.order || category.position || index)
    }));
  }

  function normalizeSubcategories(subcategories) {
    return (Array.isArray(subcategories) ? subcategories : []).map((subcategory, index) => ({
      id: String(subcategory.id || slugify(subcategory.name || `subcategoria-${index + 1}`)),
      categoryId: String(subcategory.categoryId || subcategory.category_id || ""),
      name: String(subcategory.name || subcategory.title || `Subcategoria ${index + 1}`),
      image: safeImage(subcategory.image || subcategory.imageUrl),
      active: subcategory.active !== false,
      order: Number(subcategory.order || subcategory.position || index)
    }));
  }

  function categoryIcon(category) {
    const text = normalizeTerm(category);
    const rules = [["eletr", "phone"], ["roup|moda", "shirt"], ["util|casa", "home"], ["brinqu|infantil", "toy"], ["auto", "car"], ["promo|oferta", "bolt"], ["belez|cuidad|manicure", "sparkle"], ["saude|bem", "heart"], ["copa|evento", "trophy"], ["sazon", "gift"]];
    const hit = rules.find(([pattern]) => new RegExp(pattern).test(text));
    return icon(hit ? hit[1] : "tag");
  }

  function stars(value) {
    const rating = Math.round(Number(value || 5) * 2) / 2;
    return `<span class="stars" aria-label="${rating} de 5">&#9733;&#9733;&#9733;&#9733;&#9733;</span>`;
  }

  function installmentText(price) {
    return `Pague no Pix ou em até 12x no cartão`;
  }

  function trackPixel(event, payload) {
    if (typeof window.fbq === "function") window.fbq("track", event, payload || {});
  }

  function toast(message) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }
}());
