(function () {
  "use strict";

  const FALLBACK_IMAGE = "./images/placeholder.svg";
  const LOCAL_PRODUCTS_KEY = "kairos:local-products";
  const LOCAL_SETTINGS_KEY = "kairos:local-settings";
  const TOKEN_KEY = "kairos:admin-token";
  const DEFAULT_WHATSAPP_GROUP_URL = "https://chat.whatsapp.com/HULOSXTZ7JoKi0yhfj5UMJ?s=cl&p=a&mlu=0";
  const DEFAULT_MOBILE_NAV_ITEMS = [
    { icon: "&#127968;", label: "Inicio", href: "#inicio" },
    { icon: "&#128717;&#65039;", label: "Produtos", href: "#produtos" },
    { icon: "&#128194;", label: "Categorias", href: "#categorias" },
    { icon: "&#128172;", label: "Ofertas", href: DEFAULT_WHATSAPP_GROUP_URL },
    { icon: "&#128230;", label: "Rastreio", href: "/rastreio" }
  ];
  const BASE_CATEGORIES = [
    "Eletrônicos",
    "Roupas",
    "Utilidades",
    "Brinquedos",
    "Automotivo",
    "Promoções"
  ];

  const state = {
    products: [],
    settings: window.KAIROS_DEFAULT_SETTINGS || {},
    categories: [],
    subcategories: [],
    token: localStorage.getItem(TOKEN_KEY) || "",
    reports: [],
    reportSummary: {},
    leads: [],
    reportTimer: null
  };

  const forms = {};
  const els = {};

  document.addEventListener("DOMContentLoaded", init);

  async function init() {
    cacheEls();
    await ensureAdminAccess();
    document.getElementById("adminLogout")?.addEventListener("click", logoutAdmin);
    bindNavigation();
    bindForms();
    await loadCatalog();
    await loadReports();
    await loadLeads();
    renderAll();
    state.reportTimer = setInterval(async () => {
      await loadReports();
      await loadLeads();
      renderReports();
      renderMetrics();
      renderLeads();
    }, 15000);
  }

  // ---- Autenticacao do painel (mesmo mecanismo: /api/admin-login + token Bearer) ----
  let loginPromise = null;

  function tokenExpired(token) {
    try {
      const body = String(token || "").split(".")[0];
      const json = atob(body.replace(/-/g, "+").replace(/_/g, "/"));
      return !(Number(JSON.parse(json).exp) > Date.now());
    } catch {
      return true;
    }
  }

  function clearToken() {
    state.token = "";
    try { localStorage.removeItem(TOKEN_KEY); } catch { /* ignore */ }
  }

  function setLocked(locked) {
    document.body.classList.toggle("admin-locked", locked);
    const overlay = document.getElementById("adminLogin");
    if (overlay) overlay.hidden = !locked;
    const shell = document.querySelector(".admin-shell");
    if (shell) shell.inert = locked;
  }

  function showLoginMessage(text, tone) {
    const box = document.getElementById("adminLoginMsg");
    if (!box) return;
    box.textContent = text || "";
    box.hidden = !text;
    box.classList.toggle("is-info", tone === "info");
  }

  function requestLogin(notice) {
    if (loginPromise) return loginPromise;
    loginPromise = new Promise((resolve) => {
      const form = document.getElementById("adminLoginForm");
      const submit = document.getElementById("adminLoginSubmit");
      const userInput = document.getElementById("adminUser");
      const passInput = document.getElementById("adminPassword");
      if (!form) { resolve(); return; }

      setLocked(true);
      showLoginMessage(notice || "", "info");
      passInput.value = "";
      setTimeout(() => (userInput.value ? passInput : userInput).focus(), 0);

      form.onsubmit = async (event) => {
        event.preventDefault();
        if (submit.disabled) return;
        if (!userInput.value || !passInput.value) {
          showLoginMessage("Informe o usuário e a senha.");
          return;
        }
        submit.disabled = true;
        submit.textContent = "Entrando...";
        showLoginMessage("");
        try {
          const response = await fetch("/api/admin-login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ user: userInput.value, password: passInput.value })
          });
          if (response.status === 401) {
            showLoginMessage("Usuário ou senha incorretos.");
            passInput.value = "";
            passInput.focus();
          } else if (response.status === 503) {
            showLoginMessage("Painel administrativo não configurado neste ambiente. Defina ADMIN_PASSWORD e ADMIN_SECRET na Vercel para este deployment.");
          } else if (!response.ok) {
            showLoginMessage(`O servidor respondeu com erro inesperado (código ${response.status}). Tente novamente em instantes.`);
          } else {
            const data = await response.json().catch(() => ({}));
            if (!data.token) {
              showLoginMessage("O servidor não devolveu um acesso válido. Tente novamente.");
            } else {
              state.token = data.token;
              try { localStorage.setItem(TOKEN_KEY, state.token); } catch { /* ignore */ }
              passInput.value = "";
              setLocked(false);
              resolve();
            }
          }
        } catch {
          showLoginMessage("Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.");
        } finally {
          submit.disabled = false;
          submit.textContent = "Entrar";
        }
      };
    }).finally(() => { loginPromise = null; });
    return loginPromise;
  }

  async function ensureAdminAccess() {
    let protectedPanel = true;
    try {
      const config = await fetch("/api/config", { cache: "no-store" }).then((res) => res.json());
      if (config && config.adminProtected === false) protectedPanel = false;
    } catch {
      // Sem resposta do servidor: mantem o painel protegido e deixa o login informar o erro.
    }
    if (!protectedPanel) { setLocked(false); return; }
    if (state.token && !tokenExpired(state.token)) { setLocked(false); return; }
    clearToken();
    await requestLogin();
  }

  // Fetch autenticado: se o token for recusado (expirado/invalido), pede novo login e repete uma vez.
  async function authFetch(url, options = {}, retry = true) {
    const headers = { ...(options.headers || {}), ...(state.token ? { Authorization: `Bearer ${state.token}` } : {}) };
    const response = await fetch(url, { ...options, headers });
    if (response.status === 401 && retry) {
      clearToken();
      await requestLogin("Sua sessão expirou ou não é válida. Entre novamente.");
      return authFetch(url, options, false);
    }
    return response;
  }

  function logoutAdmin() {
    clearToken();
    location.reload();
  }

  function cacheEls() {
    [
      "metricGrid", "connectionStatus", "productList", "productCount", "categoryList",
      "reviewList", "categoryOptions", "subcategoryOptions", "subcategoryList", "productReportRows",
      "visitsChart", "liveMetricGrid", "storeHealthGrid", "topProductRows",
      "leadRows", "leadCount", "bannerList"
    ].forEach((id) => els[id] = document.getElementById(id));

    [
      "productForm", "categoryForm", "subcategoryForm", "bannerForm", "reviewForm", "contentForm",
      "marketingForm", "settingsForm", "conversionForm"
    ].forEach((id) => forms[id] = document.getElementById(id));
  }

  async function loadCatalog() {
    try {
      const response = await authFetch(`/api/catalog?includeInactive=1&t=${Date.now()}`, { cache: "no-store" });
      if (!response.ok) throw new Error("API indisponivel");
      const catalog = await response.json();
      state.products = normalizeProducts(catalog.products || []);
      const apiReviews = Array.isArray(catalog.reviews) ? catalog.reviews : [];
      state.settings = normalizeSettings({ ...(window.KAIROS_DEFAULT_SETTINGS || {}), ...(catalog.settings || {}) });
      if (apiReviews.length) state.settings.reviews = apiReviews;
      state.categories = normalizeCategories(catalog.categories || []);
      state.subcategories = normalizeSubcategories(catalog.subcategories || []);
      setStatus("Conectado ao backend Supabase/Vercel quando as variaveis estiverem configuradas. Produtos carregados.");
    } catch {
      state.products = normalizeProducts(readJson(LOCAL_PRODUCTS_KEY, window.KAIROS_SEED_PRODUCTS || []));
      state.settings = normalizeSettings({ ...(window.KAIROS_DEFAULT_SETTINGS || {}), ...readJson(LOCAL_SETTINGS_KEY, {}) });
      state.categories = normalizeCategories([]);
      state.subcategories = normalizeSubcategories([]);
      setStatus("Modo local ativo. O painel funciona para edicao local e esta pronto para Supabase/Vercel quando as variaveis forem configuradas.");
    }

    ensureCategoriesFromProducts();
    ensureSubcategoriesFromProducts();
    fillForms();
  }

  async function saveCatalog() {
    if (!ensureProductImagesArePublic()) return;
    const payload = {
      products: state.products,
      categories: state.categories,
      subcategories: state.subcategories,
      settings: state.settings,
      deletedIds: state.deletedIds || []
    };

    try {
      const response = await authFetch("/api/catalog", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!response.ok) throw new Error(await response.text());
      state.deletedIds = [];
      const saved = await response.json().catch(() => ({}));
      await loadCatalog();
      if (saved.archived) toast(`${saved.deleted || 0} excluido(s); ${saved.archived} arquivado(s) por terem historico de cliques/carrinho.`);
      else toast(saved.forcedDraft ? `Salvo. ${saved.forcedDraft} produto(s) sem preco/checkout valido ficaram como rascunho.` : "Alteracoes salvas no backend.");
    } catch (error) {
      if (location.protocol === "https:") {
        alert(`Nao foi possivel salvar no Supabase/Vercel. Nada foi publicado para os clientes. Erro: ${error.message || "falha desconhecida"}`);
        throw error;
      }
      localStorage.setItem(LOCAL_PRODUCTS_KEY, JSON.stringify(state.products));
      localStorage.setItem(LOCAL_SETTINGS_KEY, JSON.stringify(state.settings));
      toast("Alteracoes salvas localmente. Configure Supabase/Vercel para salvar em producao.");
    }

    renderAll();
  }

  async function loadReports() {
    try {
      const range = document.getElementById("reportRange")?.value || "today";
      const response = await authFetch(`/api/events?range=${encodeURIComponent(range)}&t=${Date.now()}`, {
        cache: "no-store"
      });
      if (!response.ok) throw new Error("reports unavailable");
      const data = await response.json();
      state.reports = Array.isArray(data.events) ? data.events : [];
      state.reportSummary = data.summary || {};
    } catch {
      state.reports = readJson("kairos:local-events", []);
      state.reportSummary = {};
    }
  }

  async function loadLeads() {
    try {
      const response = await authFetch(`/api/leads?t=${Date.now()}`, {
        cache: "no-store"
      });
      if (!response.ok) throw new Error("leads unavailable");
      const data = await response.json();
      state.leads = Array.isArray(data.leads) ? data.leads : [];
    } catch {
      state.leads = readJson("kairos:local-leads", []);
    }
  }

  function bindNavigation() {
    document.getElementById("adminNav")?.addEventListener("click", (event) => {
      const button = event.target.closest("[data-section]");
      if (!button) return;
      document.querySelectorAll(".admin-nav button").forEach((item) => item.classList.remove("active"));
      document.querySelectorAll(".admin-section").forEach((section) => section.classList.remove("active"));
      button.classList.add("active");
      document.getElementById(`section-${button.dataset.section}`)?.classList.add("active");
      document.body.classList.remove("admin-menu-open");
    });

    document.getElementById("adminMenuToggle")?.addEventListener("click", () => {
      document.body.classList.toggle("admin-menu-open");
    });
    document.getElementById("saveAllButton")?.addEventListener("click", saveCatalog);
    document.getElementById("newProductButton")?.addEventListener("click", () => forms.productForm.reset());
    forms.productForm?.addEventListener("reset", () => setTimeout(() => { loadProdComp(""); fillProductCategorySelects(); document.dispatchEvent(new CustomEvent("kairos:product-loaded", { detail: null })); }, 0));
    document.getElementById("prodComp")?.addEventListener("click", onProdCompClick);
    document.getElementById("prodComp")?.addEventListener("input", (e) => { if (e.target.id === "compSearch") renderProdComp(); });
    document.getElementById("prodComp")?.addEventListener("change", (e) => { if (e.target.id === "compEnabled") comp.disabled = !e.target.checked; });
    document.getElementById("newCategoryButton")?.addEventListener("click", () => forms.categoryForm.reset());
    document.getElementById("newSubcategoryButton")?.addEventListener("click", () => forms.subcategoryForm?.reset());
    document.getElementById("newReviewButton")?.addEventListener("click", () => forms.reviewForm.reset());
    document.getElementById("newBannerButton")?.addEventListener("click", () => resetBannerCarouselFields());
    document.getElementById("refreshReports")?.addEventListener("click", async () => {
      await loadReports();
      renderReports();
    });
    document.getElementById("refreshLeads")?.addEventListener("click", async () => {
      await loadLeads();
      renderLeads();
    });
    document.getElementById("exportCsv")?.addEventListener("click", exportReportsCsv);
    document.getElementById("exportLeadsCsv")?.addEventListener("click", exportLeadsCsv);
  }

  function bindFilePreviews() {
    document.addEventListener("change", (event) => {
      const input = event.target;
      if (!(input instanceof HTMLInputElement) || input.type !== "file" || !/^image/.test(input.accept || "")) return;
      let preview = input.parentElement.querySelector(".file-preview");
      const file = input.files && input.files[0];
      if (!file) { if (preview) preview.remove(); return; }
      if (file.type && !/^image\/(jpeg|jpg|pjpeg|png|webp)$/i.test(file.type)) { toast("Formato nao aceito. Use JPG, PNG ou WebP."); input.value = ""; return; }
      if (!preview) { preview = document.createElement("img"); preview.className = "file-preview"; preview.alt = "Previa"; input.parentElement.appendChild(preview); }
      preview.src = URL.createObjectURL(file);
    });
  }

  function bindForms() {
    bindFilePreviews();
    bindAssociations();
    document.getElementById("shortSearch")?.addEventListener("input", renderShortLinks);
    document.getElementById("saveShortLinks")?.addEventListener("click", saveShortLinks);
    forms.productForm?.elements.category?.addEventListener("change", syncProductSubcategorySelect);
    forms.productForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = Object.fromEntries(new FormData(form).entries());
      const file = form.elements.imageFile.files?.[0];
      let productImage = clean(data.image);
      try {
        if (file) {
          productImage = await uploadMedia(file, data.title, "product-image");
          form.elements.image.value = productImage;
        } else {
          productImage = normalizePublicImageUrl(productImage || FALLBACK_IMAGE);
        }
      } catch (error) {
        alert(error.message || "Nao foi possivel enviar a imagem para o storage publico.");
        return;
      }
      if (!productImage) {
        alert("Imagem invalida. Envie um arquivo de imagem ou use uma URL publica https.");
        return;
      }
      const id = data.id || slugify(data.title);
      const product = {
        id,
        title: clean(data.title),
        category: clean(data.category),
        subcategory: clean(data.subcategory),
        sku: clean(data.sku),
        price: number(data.price),
        oldPrice: data.oldPrice ? number(data.oldPrice) : null,
        tag: clean(data.tag),
        shortDescription: clean(data.shortDescription),
        description: clean(data.description),
        checkoutUrl: clean(data.checkoutUrl),
        image: productImage,
        gallery: galleryFromForm(data.galleryJson, state.products.find((item) => item.id === id)?.gallery || []),
        videoUrl: clean(data.videoUrl),
        videoThumb: clean(data.videoThumb),
        reviewRating: number(data.reviewRating) || 5,
        reviewCount: Math.round(number(data.reviewCount)),
        featured: Boolean(form.elements.featured.checked),
        bestSeller: Boolean(form.elements.bestSeller.checked),
        flashOffer: Boolean(form.elements.flashOffer.checked),
        visible: Boolean(form.elements.visible.checked),
        order: state.products.find((item) => item.id === id)?.order ?? state.products.length
      };
      upsert(state.products, { ...(state.products.find((item) => item.id === id) || {}), ...product });
      saveProdComp(id);
      ensureCategoriesFromProducts();
      ensureSubcategoriesFromProducts();
      form.reset();
      await saveCatalog();
    });

    forms.categoryForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = Object.fromEntries(new FormData(form).entries());
      upsert(state.categories, {
        id: data.id || slugify(data.name),
        name: clean(data.name),
        image: clean(data.image),
        order: number(data.order),
        active: Boolean(form.elements.active.checked)
      });
      form.reset();
      await saveCatalog();
    });

    forms.subcategoryForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = Object.fromEntries(new FormData(form).entries());
      const category = state.categories.find((item) => item.name === clean(data.category) || item.id === clean(data.category));
      upsert(state.subcategories, {
        id: data.id || slugify(`${data.category}-${data.name}`),
        categoryId: category?.id || slugify(data.category),
        categoryName: clean(data.category),
        name: clean(data.name),
        image: clean(data.image),
        order: number(data.order),
        active: Boolean(form.elements.active.checked)
      });
      form.reset();
      await saveCatalog();
    });

    forms.bannerForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = Object.fromEntries(new FormData(form).entries());
      try {
        data.bannerUrl = await mediaValue(form, "bannerFile", data.bannerUrl, "banner-principal-desktop", "banner-image");
        data.bannerMobileUrl = await mediaValue(form, "bannerMobileFile", data.bannerMobileUrl, "banner-principal-mobile", "banner-image");
        data.bannerVideoUrl = await mediaValue(form, "bannerVideoFile", data.bannerVideoUrl, "video-banner-principal-desktop", "banner-video");
        data.bannerMobileVideoUrl = await mediaValue(form, "bannerMobileVideoFile", data.bannerMobileVideoUrl, "video-banner-principal-mobile", "banner-video");
        data.carouselDesktopImage = await mediaValue(form, "carouselDesktopFile", data.carouselDesktopImage, data.carouselTitle || "banner-desktop", "banner-image");
        data.carouselMobileImage = await mediaValue(form, "carouselMobileFile", data.carouselMobileImage, data.carouselTitle || "banner-mobile", "banner-image");
        data.carouselVideoUrl = await mediaValue(form, "carouselVideoFile", data.carouselVideoUrl, data.carouselTitle || "video-banner-desktop", "banner-video");
        data.carouselMobileVideoUrl = await mediaValue(form, "carouselMobileVideoFile", data.carouselMobileVideoUrl, data.carouselTitle || "video-banner-mobile", "banner-video");
      } catch (error) {
        alert(error.message || "Nao foi possivel enviar a midia do banner.");
        return;
      }
      state.settings.bannerUrl = clean(data.bannerUrl) || state.settings.bannerUrl;
      state.settings.bannerMobileUrl = clean(data.bannerMobileUrl);
      state.settings.bannerVideoUrl = clean(data.bannerVideoUrl);
      state.settings.bannerMobileVideoUrl = clean(data.bannerMobileVideoUrl);
      state.settings.heroTitle = clean(data.heroTitle);
      state.settings.heroSubtitle = clean(data.heroSubtitle);
      state.settings.heroButtonText = clean(data.heroButtonText);
      state.settings.heroButtonLink = clean(data.heroButtonLink);
      state.settings.promoBar = {
        ...(state.settings.promoBar || {}),
        enabled: Boolean(form.elements.promoEnabled.checked),
        text: clean(data.promoText) || "Frete gratis para todo o Brasil",
        backgroundColor: data.promoColor || "#ff6b00",
        textColor: data.promoTextColor || "#111827",
        speedSeconds: number(data.promoSpeed) || 22
      };
      const desktopImage = clean(data.carouselDesktopImage);
      const mobileImage = clean(data.carouselMobileImage);
      const videoUrl = clean(data.carouselVideoUrl);
      const mobileVideoUrl = clean(data.carouselMobileVideoUrl);
      if (desktopImage || mobileImage || videoUrl || mobileVideoUrl || clean(data.bannerId)) {
        const banners = Array.isArray(state.settings.banners) ? state.settings.banners : [];
        upsert(banners, {
          id: clean(data.bannerId) || slugify(`${data.carouselTitle || "banner"}-${Date.now()}`),
          title: clean(data.carouselTitle) || "Kairos Shopping",
          subtitle: clean(data.carouselSubtitle),
          desktopImage: desktopImage || state.settings.bannerUrl,
          mobileImage: mobileImage || desktopImage || state.settings.bannerMobileUrl,
          videoUrl,
          mobileVideoUrl: mobileVideoUrl || videoUrl,
          link: clean(data.carouselLink) || "#produtos",
          order: number(data.carouselOrder) || banners.length + 1,
          active: Boolean(form.elements.carouselActive.checked),
          altText: clean(data.carouselAlt),
          startAt: localToIso(data.carouselStart),
          endAt: localToIso(data.carouselEnd)
        });
        if (banners.filter((item) => item.active !== false).length > 5) toast("Atencao: a loja exibe no maximo 5 banners ativos.");
        state.settings.banners = banners;
        resetBannerCarouselFields();
      }
      await saveCatalog();
    });

    forms.conversionForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const el = form.elements;
      const campEnd = localToIso(el.campEnd.value);
      if (el.campEnabled.checked && !campEnd) { toast("Informe a data e hora de termino da campanha."); return; }
      const campStart = localToIso(el.campStart.value);
      if (campStart && campEnd && Date.parse(campStart) >= Date.parse(campEnd)) { toast("O inicio da campanha deve ser anterior ao termino."); return; }
      state.settings.socialProof = {
        enabled: el.proofEnabled.checked,
        firstDelay: Math.max(2, number(el.proofFirstDelay.value) || 8),
        interval: Math.max(10, number(el.proofInterval.value) || 25),
        duration: Math.max(3, number(el.proofDuration.value) || 6),
        maxPerVisit: Math.min(20, Math.max(1, number(el.proofMax.value) || 5))
      };
      state.settings.orderBump = {
        enabled: el.bumpEnabled.checked,
        autoByCategory: el.bumpAuto.checked,
        title: clean(el.bumpTitle.value) || "Complete sua compra",
        max: Math.min(6, Math.max(1, number(el.bumpMax.value) || 3)),
        links: (state.settings.orderBump && state.settings.orderBump.links) || {},
        disabled: (state.settings.orderBump && state.settings.orderBump.disabled) || {}
      };
      state.settings.campaign = {
        enabled: el.campEnabled.checked,
        title: clean(el.campTitle.value),
        text: clean(el.campText.value),
        category: clean(el.campCategory.value),
        link: clean(el.campLink.value),
        startAt: campStart,
        endAt: campEnd
      };
      await saveCatalog();
    });

    forms.reviewForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = Object.fromEntries(new FormData(form).entries());
      const reviews = Array.isArray(state.settings.reviews) ? state.settings.reviews : [];
      upsert(reviews, {
        id: data.id || slugify(`${data.name}-${Date.now()}`),
        name: clean(data.name),
        city: clean(data.city),
        product: clean(data.product),
        rating: number(data.rating),
        text: clean(data.text),
        date: new Date().toISOString(),
        featured: Boolean(form.elements.featured.checked)
      });
      state.settings.reviews = reviews;
      form.reset();
      await saveCatalog();
    });

    forms.contentForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      state.settings.content = { ...(state.settings.content || {}), ...Object.fromEntries(new FormData(event.currentTarget).entries()) };
      await saveCatalog();
    });

    forms.marketingForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      state.settings.trackingPixels = Object.fromEntries(new FormData(event.currentTarget).entries());
      await saveCatalog();
    });

    forms.settingsForm?.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = Object.fromEntries(new FormData(event.currentTarget).entries());
      state.settings.storeName = clean(data.storeName);
      state.settings.storeEmail = clean(data.storeEmail);
      state.settings.siteUrl = clean(data.siteUrl);
      state.settings.trackingUrl = clean(data.trackingUrl);
      state.settings.whatsappGroupUrl = clean(data.whatsappGroupUrl) || DEFAULT_WHATSAPP_GROUP_URL;
      state.settings.social = {
        ...(state.settings.social || {}),
        whatsapp: clean(data.whatsapp),
        whatsappGroupUrl: clean(data.whatsappGroupUrl) || DEFAULT_WHATSAPP_GROUP_URL,
        instagram: clean(data.instagram),
        facebook: clean(data.facebook),
        tiktok: clean(data.tiktok),
        youtube: clean(data.youtube)
      };
      state.settings.seo = {
        ...(state.settings.seo || {}),
        metaTitle: clean(data.metaTitle),
        metaDescription: clean(data.metaDescription),
        keywords: clean(data.keywords)
      };
      state.settings.storefront = {
        desktopPerPage: number(data.desktopPerPage) || 12,
        tabletPerPage: number(data.tabletPerPage) || 9,
        mobilePerPage: number(data.mobilePerPage) || 6,
        desktopColumns: number(data.desktopColumns) || 4,
        tabletColumns: number(data.tabletColumns) || 3,
        mobileColumns: number(data.mobileColumns) || 2,
        paginationEnabled: Boolean(event.currentTarget.elements.paginationEnabled.checked),
        loadMoreEnabled: Boolean(event.currentTarget.elements.loadMoreEnabled.checked),
        showCardDescription: Boolean(event.currentTarget.elements.showCardDescription.checked),
        showCardRating: Boolean(event.currentTarget.elements.showCardRating.checked),
        showCardBadge: Boolean(event.currentTarget.elements.showCardBadge.checked)
      };
      state.settings.conversion = {
        ...defaultConversionConfig(),
        scarcityEnabled: Boolean(event.currentTarget.elements.scarcityEnabled.checked),
        scarcityText: clean(data.scarcityText) || "Ofertas limitadas terminam em",
        countdownMinutes: number(data.countdownMinutes) || 15,
        visitorCounterEnabled: Boolean(event.currentTarget.elements.visitorCounterEnabled.checked),
        visitorCounterType: clean(data.visitorCounterType) || "total",
        visitorCounterText: clean(data.visitorCounterText) || "Produtos com alto interesse dos clientes",
        mobileNavEnabled: Boolean(event.currentTarget.elements.mobileNavEnabled.checked),
        socialProofEnabled: Boolean(event.currentTarget.elements.socialProofEnabled.checked),
        mobileNavItems: mobileNavItemsFromForm(event.currentTarget)
      };
      await saveCatalog();
    });
  }

  // Todo upload passa por KairosMedia: valida pelo conteudo, otimiza, envia direto ao Storage e confere a URL publica.
  async function uploadMedia(file, title = "arquivo", purpose = "product-image") {
    if (!file || !file.size) throw new Error("Selecione um arquivo valido para enviar.");
    window.KairosMedia.configure({ authFetch, videoMaxMb: (state.settings.carousel && state.settings.carousel.videoMaxMb) || 30 });
    try {
      if (purpose.includes("video")) return (await window.KairosMedia.uploadVideo(file, { name: title })).url;
      const kind = purpose === "banner-image" ? "banner-desktop" : purpose;
      return (await window.KairosMedia.uploadImage(file, { purpose: kind, name: title })).url;
    } catch (error) {
      throw new Error(error.userMessage || error.message || "Falha ao enviar o arquivo.");
    }
  }

  function showBannerPreview(url) {
    const box = document.getElementById("bannerPreview");
    if (!box) return;
    box.hidden = !url;
    const img = box.querySelector("img");
    if (img) img.src = url || "";
  }

  function localToIso(value) {
    if (!value) return "";
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "" : date.toISOString();
  }

  function isoToLocal(value) {
    if (!value) return "";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
  }

  function fillConversion() {
    const form = forms.conversionForm;
    if (!form) return;
    const sp = state.settings.socialProof || {};
    const ob = state.settings.orderBump || {};
    const cp = state.settings.campaign || {};
    const set = (name, value) => { if (form.elements[name] !== undefined && value !== undefined && value !== null) form.elements[name].value = value; };
    form.elements.proofEnabled.checked = sp.enabled !== false;
    set("proofFirstDelay", sp.firstDelay ?? 8); set("proofInterval", sp.interval ?? 25); set("proofDuration", sp.duration ?? 6); set("proofMax", sp.maxPerVisit ?? 5);
    form.elements.bumpEnabled.checked = ob.enabled !== false;
    form.elements.bumpAuto.checked = ob.autoByCategory !== false;
    set("bumpTitle", ob.title || "Complete sua compra"); set("bumpMax", ob.max ?? 3);
    form.elements.campEnabled.checked = cp.enabled === true;
    set("campTitle", cp.title || ""); set("campText", cp.text || ""); set("campCategory", cp.category || ""); set("campLink", cp.link || "");
    form.elements.campStart.value = isoToLocal(cp.startAt);
    form.elements.campEnd.value = isoToLocal(cp.endAt);
    renderAssociations();
    renderShortLinks();
  }

  // ---- Associacoes de produtos (settings.orderBump.links / disabled) ----
  const assoc = { main: "", draft: null, dirty: false };

  function assocData() {
    if (!assoc.draft) {
      const ob = state.settings.orderBump || {};
      assoc.draft = { links: JSON.parse(JSON.stringify(ob.links || {})), disabled: { ...(ob.disabled || {}) } };
    }
    return assoc.draft;
  }

  function productById(id) { return state.products.find((p) => String(p.id) === String(id)); }

  function productRow(p, actions, active) {
    return `<div class="assoc-row ${active ? "active" : ""}"><img src="${escapeHtml(p.image || "")}" alt="" onerror="this.style.visibility='hidden'"><div><b>${escapeHtml(p.title)}</b><br><small>${escapeHtml(p.category || "")} - ${formatCurrency(p.price)}${p.visible === false || p.active === false ? " - INATIVO" : ""}</small></div><div class="row-actions">${actions}</div></div>`;
  }

  function renderAssociations() {
    const results = document.getElementById("assocMainResults");
    const editor = document.getElementById("assocEditor");
    const overview = document.getElementById("assocOverview");
    if (!results || !editor || !overview) return;
    const data = assocData();
    const term = (document.getElementById("assocSearchMain")?.value || "").toLowerCase().trim();
    results.innerHTML = state.products
      .filter((p) => !term || `${p.title} ${p.category}`.toLowerCase().includes(term))
      .slice(0, 60)
      .map((p) => productRow(p, `<button class="secondary-button compact" type="button" data-assoc-main="${escapeHtml(p.id)}">${(data.links[p.id] || []).length ? `Editar (${data.links[p.id].length})` : "Selecionar"}</button>`, String(p.id) === String(assoc.main)))
      .join("") || '<p class="admin-hint" style="padding:10px">Nenhum produto encontrado.</p>';
    const main = productById(assoc.main);
    if (!main) {
      editor.innerHTML = '<h2>2. Produtos complementares</h2><p class="admin-hint">Selecione um produto principal ao lado.</p>';
    } else {
      const ids = data.links[main.id] || [];
      const addTerm = (document.getElementById("assocSearchAdd")?.value || "").toLowerCase().trim();
      const candidates = addTerm ? state.products.filter((p) => String(p.id) !== String(main.id) && !ids.map(String).includes(String(p.id)) && `${p.title} ${p.category}`.toLowerCase().includes(addTerm)).slice(0, 8) : [];
      editor.innerHTML = `
        <h2>2. Complementares de: ${escapeHtml(main.title)}</h2>
        <label class="bump-check"><input type="checkbox" id="assocEnabled" ${data.disabled[main.id] ? "" : "checked"}> Recomendações ativas para este produto</label>
        <h3>Ordem de exibição</h3>
        ${ids.length ? ids.map((id, i) => { const p = productById(id); return p ? productRow(p, `<button class="secondary-button compact" type="button" data-assoc-up="${i}" ${i === 0 ? "disabled" : ""}>↑</button><button class="secondary-button compact" type="button" data-assoc-down="${i}" ${i === ids.length - 1 ? "disabled" : ""}>↓</button><button class="danger-button compact" type="button" data-assoc-remove="${i}">Remover</button>`) : productRow({ title: "Produto removido do catalogo", price: 0 }, `<button class="danger-button compact" type="button" data-assoc-remove="${i}">Remover</button>`); }).join("") : '<p class="admin-hint">Nenhum complementar. Sem vínculo manual, a loja sugere produtos da mesma categoria (se a opção automática estiver ligada).</p>'}
        <h3>Adicionar complementar</h3>
        <input id="assocSearchAdd" type="search" placeholder="Pesquisar produto para adicionar..." value="${escapeHtml(addTerm)}" autocomplete="off">
        <div class="assoc-results">${candidates.map((p) => productRow(p, `<button class="secondary-button compact" type="button" data-assoc-add="${escapeHtml(p.id)}">Adicionar</button>`)).join("")}</div>
        <div class="admin-actions" style="margin-top:12px"><button class="primary-button" type="button" id="assocSave">Salvar associações</button>${assoc.dirty ? '<span class="admin-hint"> Alterações não salvas</span>' : ""}</div>`;
    }
    const rows = Object.keys(data.links).filter((id) => (data.links[id] || []).length);
    overview.innerHTML = rows.map((id) => { const p = productById(id); if (!p) return ""; return productRow(p, `<span class="admin-hint">${data.links[id].length} associado(s) - ${data.disabled[id] ? "desativado" : "ativo"}</span><button class="secondary-button compact" type="button" data-assoc-main="${escapeHtml(id)}">Editar</button><button class="danger-button compact" type="button" data-assoc-clear="${escapeHtml(id)}">Remover tudo</button>`); }).join("") || '<p class="admin-hint">Nenhuma associação manual cadastrada.</p>';
  }

  async function saveAssociations() {
    const data = assocData();
    Object.keys(data.links).forEach((id) => { data.links[id] = data.links[id].filter((x) => productById(x)); if (!data.links[id].length) { delete data.links[id]; delete data.disabled[id]; } });
    state.settings.orderBump = { ...(state.settings.orderBump || {}), links: data.links, disabled: data.disabled };
    assoc.dirty = false;
    await saveCatalog();
    assoc.draft = null;
    renderAssociations();
  }

  function bindAssociations() {
    const root = document.getElementById("section-associations");
    if (!root) return;
    root.addEventListener("input", (event) => {
      if (event.target.id === "assocSearchMain" || event.target.id === "assocSearchAdd") {
        const id = event.target.id, pos = event.target.selectionStart;
        renderAssociations();
        const field = document.getElementById(id); if (field) { field.focus(); field.setSelectionRange(pos, pos); }
      }
    });
    root.addEventListener("change", (event) => {
      if (event.target.id === "assocEnabled" && assoc.main) {
        const d = assocData();
        if (event.target.checked) delete d.disabled[assoc.main]; else d.disabled[assoc.main] = true;
        assoc.dirty = true; renderAssociations();
      }
    });
    root.addEventListener("click", async (event) => {
      const t = event.target.closest("button");
      if (!t) return;
      const d = assocData();
      const list = () => (d.links[assoc.main] = d.links[assoc.main] || []);
      if (t.dataset.assocMain) { assoc.main = t.dataset.assocMain; renderAssociations(); return; }
      if (t.dataset.assocClear) {
        if (!confirm("Remover todas as associações deste produto?")) return;
        delete d.links[t.dataset.assocClear]; delete d.disabled[t.dataset.assocClear];
        assoc.dirty = true; await saveAssociations(); return;
      }
      if (!assoc.main) return;
      if (t.dataset.assocAdd) { list().push(t.dataset.assocAdd); assoc.dirty = true; renderAssociations(); }
      else if (t.dataset.assocRemove !== undefined) { list().splice(Number(t.dataset.assocRemove), 1); assoc.dirty = true; renderAssociations(); }
      else if (t.dataset.assocUp !== undefined) { const i = Number(t.dataset.assocUp), l = list(); [l[i - 1], l[i]] = [l[i], l[i - 1]]; assoc.dirty = true; renderAssociations(); }
      else if (t.dataset.assocDown !== undefined) { const i = Number(t.dataset.assocDown), l = list(); [l[i + 1], l[i]] = [l[i], l[i + 1]]; assoc.dirty = true; renderAssociations(); }
      else if (t.id === "assocSave") await saveAssociations();
    });
  }

  // ---- Links curtos (settings.shortLinks = { produtoId: codigo }) ----
  function renderShortLinks() {
    const box = document.getElementById("shortRows");
    if (!box || !window.KairosShort) return;
    const term = (document.getElementById("shortSearch")?.value || "").toLowerCase().trim();
    const { byId } = window.KairosShort.buildCodes(state.products.map((p) => ({ id: p.id, title: p.title })), state.settings.shortLinks || {});
    box.innerHTML = state.products.filter((p) => !term || p.title.toLowerCase().includes(term)).map((p) => `
      <div class="short-row"><div>${escapeHtml(p.title)}<small>kairosshopping.com.br/p/${escapeHtml(byId[p.id])}</small></div><input data-short-id="${escapeHtml(p.id)}" value="${escapeHtml(byId[p.id])}" maxlength="40" aria-label="Codigo do link curto"></div>`).join("");
  }

  async function saveShortLinks() {
    if (!window.KairosShort) return;
    const items = state.products.map((p) => ({ id: p.id, title: p.title }));
    const overrides = { ...(state.settings.shortLinks || {}) };
    document.querySelectorAll("[data-short-id]").forEach((input) => {
      const id = input.dataset.shortId;
      const code = window.KairosShort.cleanOverride(input.value);
      if (!code) delete overrides[id]; else overrides[id] = code; // grava todos os codigos: o link compartilhado nao muda se o nome do produto mudar
    });
    const { byId } = window.KairosShort.buildCodes(items, overrides);
    const conflict = state.products.find((p) => overrides[p.id] && byId[p.id] !== overrides[p.id]);
    if (conflict) { toast(`O código "${overrides[conflict.id]}" já está em uso por outro produto.`); return; }
    state.settings.shortLinks = overrides;
    await saveCatalog();
  }

  // ---- Produtos complementares no cadastro (mesma estrutura de dados: settings.orderBump.links/disabled) ----
  const comp = { ids: [], disabled: false };
  const COMP_MAX = 3;

  function loadProdComp(productId) {
    const ob = state.settings.orderBump || {};
    const d = assoc.draft && assoc.dirty ? assoc.draft : { links: ob.links || {}, disabled: ob.disabled || {} };
    comp.ids = productId ? [...(d.links[productId] || [])] : [];
    comp.disabled = productId ? Boolean(d.disabled[productId]) : false;
    const search = document.getElementById("compSearch");
    if (search) search.value = "";
    renderProdComp();
  }

  function renderProdComp() {
    const sel = document.getElementById("compSelected");
    const res = document.getElementById("compResults");
    if (!sel || !res) return;
    const self = forms.productForm?.elements.id.value || "";
    document.getElementById("compEnabled").checked = !comp.disabled;
    sel.innerHTML = comp.ids.length ? comp.ids.map((id, i) => {
      const p = productById(id);
      return productRow(p || { title: "Produto removido do catalogo", price: 0 }, `<button class="secondary-button compact" type="button" data-comp-up="${i}" ${i === 0 ? "disabled" : ""}>↑</button><button class="secondary-button compact" type="button" data-comp-down="${i}" ${i === comp.ids.length - 1 ? "disabled" : ""}>↓</button><button class="danger-button compact" type="button" data-comp-remove="${i}">Remover</button>`);
    }).join("") : '<p class="admin-hint">Nenhum complementar selecionado.</p>';
    const term = (document.getElementById("compSearch")?.value || "").toLowerCase().trim();
    const full = comp.ids.length >= COMP_MAX;
    res.innerHTML = term ? (full ? '<p class="admin-hint" style="padding:8px">Limite de 3 complementares atingido. Remova um para adicionar outro.</p>' : state.products
      .filter((p) => String(p.id) !== String(self) && !comp.ids.map(String).includes(String(p.id)) && `${p.title} ${p.category}`.toLowerCase().includes(term))
      .slice(0, 8).map((p) => productRow(p, `<button class="secondary-button compact" type="button" data-comp-add="${escapeHtml(p.id)}">Adicionar</button>`)).join("") || '<p class="admin-hint" style="padding:8px">Nenhum produto encontrado.</p>') : "";
  }

  function onProdCompClick(event) {
    const t = event.target.closest("button");
    if (!t) return;
    if (t.dataset.compAdd && comp.ids.length < COMP_MAX) comp.ids.push(t.dataset.compAdd);
    else if (t.dataset.compRemove !== undefined) comp.ids.splice(Number(t.dataset.compRemove), 1);
    else if (t.dataset.compUp !== undefined) { const i = Number(t.dataset.compUp); [comp.ids[i - 1], comp.ids[i]] = [comp.ids[i], comp.ids[i - 1]]; }
    else if (t.dataset.compDown !== undefined) { const i = Number(t.dataset.compDown); [comp.ids[i + 1], comp.ids[i]] = [comp.ids[i], comp.ids[i + 1]]; }
    else return;
    renderProdComp();
  }

  // Grava as associacoes do formulario junto com o produto (e sincroniza o rascunho da tela independente).
  function saveProdComp(id) {
    const ob = { ...(state.settings.orderBump || {}) };
    const links = { ...(ob.links || {}) };
    const disabled = { ...(ob.disabled || {}) };
    const ids = comp.ids.filter((x) => String(x) !== String(id) && productById(x));
    if (ids.length) links[id] = ids; else delete links[id];
    if (comp.disabled && ids.length) disabled[id] = true; else delete disabled[id];
    state.settings.orderBump = { ...ob, links, disabled };
    if (assoc.draft) {
      if (ids.length) assoc.draft.links[id] = [...ids]; else delete assoc.draft.links[id];
      if (comp.disabled && ids.length) assoc.draft.disabled[id] = true; else delete assoc.draft.disabled[id];
    }
  }

  // ---- Menu: icones e indicadores ----
  const NAV_ICONS = {
    dashboard: '<path d="M3 12 12 4l9 8M5 10v10h14V10"/>', leads: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.500 6 6M17 5.500a3 3 0 0 1 0 5.500M21 20c0-2.500-1.300-4.500-3.500-5.500"/>',
    products: '<path d="m12 3 8 4.500v9L12 21l-8-4.500v-9L12 3Z"/><path d="m4 7.500 8 4.500 8-4.500M12 12v9"/>', categories: '<rect x="4" y="4" width="7" height="7" rx="1"/><rect x="13" y="4" width="7" height="7" rx="1"/><rect x="4" y="13" width="7" height="7" rx="1"/><rect x="13" y="13" width="7" height="7" rx="1"/>',
    associations: '<path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1"/>', reports: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    live: '<circle cx="12" cy="12" r="3"/><path d="M6.300 6.300a8 8 0 0 0 0 11.400M17.700 6.300a8 8 0 0 1 0 11.400"/>', performance: '<path d="m3 17 6-6 4 4 8-8M15 7h6v6"/>',
    banners: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 15 5-4 4 3 3-2 6 4"/>', conversion: '<path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z"/>', marketing: '<path d="M3 11v2l14 6V5L3 11ZM17 8a4 4 0 0 1 0 8"/>',
    content: '<path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h7"/>', reviews: '<path d="m12 3 2.800 5.800 6.200.9-4.500 4.400 1.100 6.200L12 17.400 6.400 20.300l1.100-6.200L3 9.700l6.200-.9L12 3Z"/>', settings: '<circle cx="12" cy="12" r="3"/><path d="M19.400 15a1.700 1.700 0 0 0 .3 1.800l.1.1a2 2 0 1 1-2.800 2.800l-.1-.1a1.700 1.700 0 0 0-1.800-.3 1.700 1.700 0 0 0-1 1.500V21a2 2 0 1 1-4 0v-.1a1.700 1.700 0 0 0-1-1.500 1.700 1.700 0 0 0-1.800.3l-.1.100a2 2 0 1 1-2.800-2.800l.1-.1a1.700 1.700 0 0 0 .3-1.800 1.700 1.700 0 0 0-1.500-1H3a2 2 0 1 1 0-4h.1a1.700 1.700 0 0 0 1.500-1 1.700 1.700 0 0 0-.3-1.800l-.1-.1a2 2 0 1 1 2.800-2.800l.1.1a1.700 1.700 0 0 0 1.800.3h0a1.700 1.700 0 0 0 1-1.500V3a2 2 0 1 1 4 0v.1a1.700 1.700 0 0 0 1 1.500 1.700 1.700 0 0 0 1.800-.3l.1-.1a2 2 0 1 1 2.800 2.800l-.1.100a1.700 1.700 0 0 0-.3 1.800v0a1.700 1.700 0 0 0 1.500 1H21a2 2 0 1 1 0 4h-.1a1.700 1.700 0 0 0-1.500 1Z"/>'
  };

  function decorateNav() {
    const badges = {
      products: state.products.length,
      leads: state.leads.length,
      associations: Object.keys((state.settings.orderBump && state.settings.orderBump.links) || {}).length,
      banners: ((state.settings.banners) || []).filter((b) => b.active !== false).length
    };
    document.querySelectorAll("#adminNav button[data-section]").forEach((button) => {
      const key = button.dataset.section;
      if (!button.querySelector(".nav-ic") && NAV_ICONS[key]) button.insertAdjacentHTML("afterbegin", `<svg class="nav-ic" viewBox="0 0 24 24" aria-hidden="true">${NAV_ICONS[key]}</svg>`);
      let badge = button.querySelector(".nav-badge");
      if (badges[key]) {
        if (!badge) { badge = document.createElement("span"); badge.className = "nav-badge"; button.appendChild(badge); }
        badge.textContent = badges[key];
      } else if (badge) badge.remove();
    });
  }

  async function mediaValue(form, fileField, urlValue, title, purpose) {
    const file = form.elements[fileField]?.files?.[0];
    if (file) return uploadMedia(file, title, purpose);
    const value = clean(urlValue);
    if (!value) return "";
    const type = purpose.includes("video") ? "video" : "image";
    const publicUrl = normalizePublicMediaUrl(value, type);
    if (!publicUrl) {
      throw new Error(type === "video" ? "Use uma URL publica https para o video do banner." : "Use uma URL publica https para a imagem do banner.");
    }
    return publicUrl;
  }

  function renderAll() {
    renderMetrics();
    renderProducts();
    renderCategories();
    renderSubcategories();
    renderBanners();
    fillConversion();
    renderProdComp();
    decorateNav();
    renderReviews();
    renderReports();
    renderLeads();
    fillDatalists();
    fillProductCategorySelects();
  }

  function renderMetrics() {
    const active = state.products.filter((item) => item.visible !== false);
    const inactive = state.products.filter((item) => item.visible === false);
    const flash = active.filter((item) => item.flashOffer);
    const views = state.reports.filter((event) => event.type === "page_view" || event.type === "product_view");
    const clicks = state.reports.filter((event) => ["checkout_click", "buy_click", "product_click", "whatsapp_click", "whatsapp_group_click", "share_product"].includes(event.type));
    const checkoutClicks = state.reports.filter((event) => event.type === "checkout_click");
    const subs = unique(state.products.map((item) => item.subcategory).filter(Boolean));
    const conversion = views.length ? Math.round((checkoutClicks.length / views.length) * 100) : 0;
    const mostViewed = state.reportSummary.mostViewedProduct?.name || productStats(state.reports)[0]?.name || "Sem dados";
    if (els.metricGrid) els.metricGrid.innerHTML = [
      ["Online agora", Number(state.reportSummary.onlineNow || 0)],
      ["Visitas do dia", Number(state.reportSummary.visitsToday || views.length)],
      ["Ultimos 7 dias", Number(state.reportSummary.visits7d || 0)],
      ["Visitas no mes", Number(state.reportSummary.visitsMonth || 0)],
      ["Visitas no ano", Number(state.reportSummary.visitsYear || 0)],
      ["Total geral de visitas", Number(state.reportSummary.visitsTotal || views.length)],
      ["Produto mais visto", mostViewed],
      ["Cliques checkout", Number(state.reportSummary.checkoutClicks || checkoutClicks.length)],
      ["Taxa de interesse", `${Number(state.reportSummary.interestRate ?? conversion)}%`],
      ["Produtos ativos", active.length],
      ["Produtos inativos", inactive.length],
      ["Promocoes", flash.length],
      ["Categorias", state.categories.length],
      ["Subcategorias", subs.length],
      ["Leads", state.leads.length],
      ["Cliques gerais", clicks.length]
    ].map(([label, value]) => `<div class="metric-card"><span>${label}</span><strong>${typeof value === "number" ? formatNumber(value) : escapeHtml(value)}</strong></div>`).join("");

    const missingImage = active.filter((item) => !item.image || item.image === FALLBACK_IMAGE).length;
    const missingCheckout = active.filter((item) => !item.checkoutUrl).length;
    const missingDescription = active.filter((item) => !item.description && !item.shortDescription).length;
    const missingCategory = active.filter((item) => !item.category).length;
    if (els.storeHealthGrid) els.storeHealthGrid.innerHTML = [
      ["Sem imagem", missingImage],
      ["Sem checkout", missingCheckout],
      ["Sem descricao", missingDescription],
      ["Sem categoria", missingCategory]
    ].map(([label, value]) => `<div class="metric-card ${value ? "warning" : "ok"}"><span>${label}</span><strong>${formatNumber(value)}</strong></div>`).join("");

    if (els.topProductRows) {
      els.topProductRows.innerHTML = productStats(state.reports).slice(0, 10).map((item) => `
        <tr><td>${escapeHtml(item.name)}</td><td>${formatNumber(item.views)}</td><td>${formatNumber(item.checkouts)}</td><td>${item.rate}%</td></tr>
      `).join("");
    }
  }

  function renderProducts() {
    if (window.KairosCatalog) return window.KairosCatalog.render();
    els.productCount.textContent = String(state.products.length);
    els.productList.innerHTML = state.products
      .slice()
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((product) => `
        <article class="admin-item">
          <img src="${escapeHtml(product.image || FALLBACK_IMAGE)}" alt="${escapeHtml(product.title)}" onerror="this.onerror=null;this.src='${FALLBACK_IMAGE}'">
          <div>
            <h3>${escapeHtml(product.title)}</h3>
            <p>${escapeHtml(product.category)} · ${formatCurrency(product.price)} · ${product.visible === false ? "Inativo" : "Ativo"}</p>
          </div>
          <div class="admin-item-actions">
            <button class="secondary-button compact" type="button" data-product-edit="${escapeHtml(product.id)}">Editar</button>
            <button class="danger-button compact" type="button" data-product-delete="${escapeHtml(product.id)}">Excluir</button>
          </div>
        </article>
      `).join("");

    els.productList.querySelectorAll("[data-product-edit]").forEach((button) => {
      button.addEventListener("click", () => fillProductForm(state.products.find((item) => item.id === button.dataset.productEdit)));
    });
    els.productList.querySelectorAll("[data-product-delete]").forEach((button) => {
      button.addEventListener("click", async () => {
        if (!confirm("Excluir este produto?")) return;
        state.products = state.products.filter((item) => item.id !== button.dataset.productDelete);
        await saveCatalog();
      });
    });
  }

  function renderCategories() {
    els.categoryList.innerHTML = state.categories.map((category) => `
      <article class="admin-item">
        <img src="${escapeHtml(category.image || "./assets/logo-kairos-oficial.png")}" alt="${escapeHtml(category.name)}">
        <div>
          <h3>${escapeHtml(category.name)}</h3>
          <p>${category.active === false ? "Inativa" : "Ativa"} · ordem ${category.order || 0}</p>
        </div>
        <div class="admin-item-actions">
          <button class="secondary-button compact" type="button" data-category-edit="${escapeHtml(category.id)}">Editar</button>
          <button class="danger-button compact" type="button" data-category-delete="${escapeHtml(category.id)}">Excluir</button>
        </div>
      </article>
    `).join("");

    els.categoryList.querySelectorAll("[data-category-edit]").forEach((button) => {
      button.addEventListener("click", () => fillCategoryForm(state.categories.find((item) => item.id === button.dataset.categoryEdit)));
    });
    els.categoryList.querySelectorAll("[data-category-delete]").forEach((button) => {
      button.addEventListener("click", async () => {
        if (!confirm("Excluir esta categoria?")) return;
        state.categories = state.categories.filter((item) => item.id !== button.dataset.categoryDelete);
        await saveCatalog();
      });
    });
  }

  function renderSubcategories() {
    if (!els.subcategoryList) return;
    els.subcategoryList.innerHTML = state.subcategories.map((subcategory) => `
      <article class="admin-item">
        <img src="${escapeHtml(subcategory.image || "./assets/logo-kairos-oficial.png")}" alt="${escapeHtml(subcategory.name)}">
        <div>
          <h3>${escapeHtml(subcategory.name)}</h3>
          <p>${escapeHtml(categoryNameById(subcategory.categoryId) || subcategory.categoryName || "Categoria")} - ${subcategory.active === false ? "Inativa" : "Ativa"} - ordem ${subcategory.order || 0}</p>
        </div>
        <div class="admin-item-actions">
          <button class="secondary-button compact" type="button" data-subcategory-edit="${escapeHtml(subcategory.id)}">Editar</button>
          <button class="danger-button compact" type="button" data-subcategory-delete="${escapeHtml(subcategory.id)}">Excluir</button>
        </div>
      </article>
    `).join("");

    els.subcategoryList.querySelectorAll("[data-subcategory-edit]").forEach((button) => {
      button.addEventListener("click", () => fillSubcategoryForm(state.subcategories.find((item) => item.id === button.dataset.subcategoryEdit)));
    });
    els.subcategoryList.querySelectorAll("[data-subcategory-delete]").forEach((button) => {
      button.addEventListener("click", async () => {
        if (!confirm("Excluir esta subcategoria?")) return;
        state.subcategories = state.subcategories.filter((item) => item.id !== button.dataset.subcategoryDelete);
        await saveCatalog();
      });
    });
  }

  function renderBanners() {
    if (!els.bannerList) return;
    const banners = Array.isArray(state.settings.banners) ? state.settings.banners : [];
    els.bannerList.innerHTML = banners
      .slice()
      .sort((a, b) => Number(a.order || 0) - Number(b.order || 0))
      .map((banner) => `
        <article class="admin-item">
          <img src="${escapeHtml(banner.desktopImage || banner.mobileImage || state.settings.bannerUrl || "./assets/banner-principal-kairos.jpg")}" alt="${escapeHtml(banner.title || "Banner")}" onerror="this.onerror=null;this.src='./assets/banner-principal-kairos.jpg'">
          <div>
            <h3>${escapeHtml(banner.title || "Banner Kairos")}</h3>
            <p>${banner.active === false ? "Inativo" : "Ativo"} - ordem ${banner.order || 0}${banner.startAt || banner.endAt ? ` - periodo: ${escapeHtml(formatDateTime(banner.startAt) || "sempre")} ate ${escapeHtml(formatDateTime(banner.endAt) || "sem fim")}` : ""}</p>
          </div>
          <div class="admin-item-actions">
            <button class="secondary-button compact" type="button" data-banner-toggle="${escapeHtml(banner.id)}">${banner.active === false ? "Ativar" : "Desativar"}</button>
            <button class="secondary-button compact" type="button" data-banner-edit="${escapeHtml(banner.id)}">Editar</button>
            <button class="danger-button compact" type="button" data-banner-delete="${escapeHtml(banner.id)}">Excluir</button>
          </div>
        </article>
      `).join("");

    els.bannerList.querySelectorAll("[data-banner-edit]").forEach((button) => {
      button.addEventListener("click", () => fillBannerForm(banners.find((item) => item.id === button.dataset.bannerEdit)));
    });
    els.bannerList.querySelectorAll("[data-banner-toggle]").forEach((button) => {
      button.addEventListener("click", async () => {
        const item = banners.find((entry) => entry.id === button.dataset.bannerToggle);
        if (!item) return;
        item.active = item.active === false;
        await saveCatalog();
      });
    });
    els.bannerList.querySelectorAll("[data-banner-delete]").forEach((button) => {
      button.addEventListener("click", async () => {
        if (!confirm("Excluir este banner do carrossel?")) return;
        state.settings.banners = banners.filter((item) => item.id !== button.dataset.bannerDelete);
        await saveCatalog();
      });
    });
  }

  function renderReviews() {
    const reviews = Array.isArray(state.settings.reviews) ? state.settings.reviews : [];
    els.reviewList.innerHTML = reviews.map((review) => `
      <article class="admin-item">
        <img src="./assets/logo-kairos-oficial.png" alt="">
        <div>
          <h3>${escapeHtml(review.name)}</h3>
          <p>${escapeHtml(review.product || "Compra Kairos")} · ${review.rating || 5} estrelas</p>
        </div>
        <div class="admin-item-actions">
          <button class="secondary-button compact" type="button" data-review-edit="${escapeHtml(review.id)}">Editar</button>
          <button class="danger-button compact" type="button" data-review-delete="${escapeHtml(review.id)}">Excluir</button>
        </div>
      </article>
    `).join("");

    els.reviewList.querySelectorAll("[data-review-edit]").forEach((button) => {
      button.addEventListener("click", () => fillReviewForm(reviews.find((item) => item.id === button.dataset.reviewEdit)));
    });
    els.reviewList.querySelectorAll("[data-review-delete]").forEach((button) => {
      button.addEventListener("click", async () => {
        if (!confirm("Excluir esta avaliacao?")) return;
        state.settings.reviews = reviews.filter((item) => item.id !== button.dataset.reviewDelete);
        await saveCatalog();
      });
    });
  }

  function renderReports() {
    const events = state.reports;
    const online = unique(events.filter((event) => event.type === "presence").map((event) => event.session_id)).length;
    const views = events.filter((event) => event.type === "page_view" || event.type === "product_view").length;
    const checkouts = events.filter((event) => event.type === "checkout_click").length;
    const leads = events.filter((event) => event.type === "lead").length;
    const stats = productStats(events);
    els.liveMetricGrid.innerHTML = [
      ["Online agora", Number(state.reportSummary.onlineNow || online)],
      ["Visitas do dia", Number(state.reportSummary.visitsToday || views)],
      ["Ultimos 7 dias", Number(state.reportSummary.visits7d || 0)],
      ["Mes atual", Number(state.reportSummary.visitsMonth || 0)],
      ["Ano atual", Number(state.reportSummary.visitsYear || 0)],
      ["Total geral", Number(state.reportSummary.visitsTotal || views)],
      ["Produto mais visto", state.reportSummary.mostViewedProduct?.name || stats[0]?.name || "Sem dados"],
      ["Cliques checkout", Number(state.reportSummary.checkoutClicks || checkouts)],
      ["Taxa interesse", `${Number(state.reportSummary.interestRate || 0)}%`],
      ["Leads", leads],
      ["Fuso horario", "Brasilia"]
    ].map(([label, value]) => `<div class="metric-card"><span>${label}</span><strong>${typeof value === "number" ? formatNumber(value) : escapeHtml(value)}</strong></div>`).join("");

    els.productReportRows.innerHTML = stats.map((item) => `
      <tr>
        <td>${escapeHtml(item.name)}</td>
        <td>${formatNumber(item.views)}</td>
        <td>${formatNumber(item.checkouts)}</td>
        <td>${formatNumber(item.favorites)}</td>
        <td>${item.rate}%</td>
      </tr>
    `).join("");
    drawLineChart(events);
  }

  function renderLeads() {
    if (els.leadCount) els.leadCount.textContent = `${formatNumber(state.leads.length)} leads`;
    if (!els.leadRows) return;
    els.leadRows.innerHTML = state.leads.map((lead) => `
      <tr>
        <td>${escapeHtml(lead.name || "")}</td>
        <td>${escapeHtml(lead.whatsapp || "")}</td>
        <td>${escapeHtml(lead.city || "")}</td>
        <td>${formatDateTime(lead.created_at || lead.date || "")}</td>
        <td>${escapeHtml(lead.source || "home")}</td>
      </tr>
    `).join("");
  }

  function drawLineChart(events) {
    const canvas = els.visitsChart;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#e5e7eb";
    for (let i = 0; i < 5; i++) {
      const y = 30 + i * 55;
      ctx.beginPath();
      ctx.moveTo(40, y);
      ctx.lineTo(width - 20, y);
      ctx.stroke();
    }

    const minuteMap = new Map();
    events.forEach((event) => {
      const date = new Date(event.created_at || Date.now());
      if (Number.isNaN(date.getTime())) return;
      const key = `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
      minuteMap.set(key, (minuteMap.get(key) || 0) + 1);
    });
    const buckets = Array.from(minuteMap.entries()).sort((a, b) => a[0].localeCompare(b[0])).slice(-14);
    if (!buckets.length) buckets.push([new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }), 0]);
    const max = Math.max(1, ...buckets.map(([, value]) => value));
    ctx.strokeStyle = "#ff6b00";
    ctx.lineWidth = 4;
    ctx.beginPath();
    buckets.forEach(([, value], index) => {
      const x = 42 + index * ((width - 80) / Math.max(1, buckets.length - 1));
      const y = height - 34 - (value / max) * (height - 70);
      if (index === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.stroke();
    buckets.forEach(([, value], index) => {
      const x = 42 + index * ((width - 80) / Math.max(1, buckets.length - 1));
      const y = height - 34 - (value / max) * (height - 70);
      ctx.beginPath();
      ctx.fillStyle = "#ff6b00";
      ctx.arc(x, y, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffffff";
      ctx.stroke();
      ctx.fillStyle = "#102a43";
      ctx.font = "800 12px sans-serif";
      const label = String(value);
      ctx.fillText(label, Math.max(8, x - ctx.measureText(label).width / 2), Math.max(14, y - 12));
    });
    ctx.fillStyle = "#102a43";
    ctx.font = "700 18px sans-serif";
    ctx.fillText("Visitas e eventos por minuto", 42, 28);
    ctx.font = "12px sans-serif";
    buckets.forEach(([label], index) => {
      const x = 42 + index * ((width - 80) / Math.max(1, buckets.length - 1));
      ctx.fillText(label, Math.max(8, x - 16), height - 10);
    });
  }

  function fillForms() {
    const s = state.settings || {};
    if (forms.bannerForm) {
      forms.bannerForm.elements.bannerUrl.value = s.bannerUrl || "./assets/banner-kairos-claro-1.png";
      forms.bannerForm.elements.bannerMobileUrl.value = s.bannerMobileUrl || "";
      forms.bannerForm.elements.bannerVideoUrl.value = s.bannerVideoUrl || "";
      forms.bannerForm.elements.bannerMobileVideoUrl.value = s.bannerMobileVideoUrl || "";
      forms.bannerForm.elements.heroTitle.value = s.heroTitle || "";
      forms.bannerForm.elements.heroSubtitle.value = s.heroSubtitle || "";
      forms.bannerForm.elements.heroButtonText.value = s.heroButtonText || "Ver produtos";
      forms.bannerForm.elements.heroButtonLink.value = s.heroButtonLink || "#produtos";
      forms.bannerForm.elements.promoText.value = s.promoBar?.text || "Frete gratis para todo o Brasil";
      forms.bannerForm.elements.promoColor.value = s.promoBar?.backgroundColor || "#ff6b00";
      forms.bannerForm.elements.promoTextColor.value = s.promoBar?.textColor || "#111827";
      forms.bannerForm.elements.promoSpeed.value = s.promoBar?.speedSeconds || 22;
      forms.bannerForm.elements.promoEnabled.checked = s.promoBar?.enabled !== false;
    }

    fillObjectForm(forms.contentForm, s.content || {});
    fillObjectForm(forms.marketingForm, s.trackingPixels || {});
    fillObjectForm(forms.settingsForm, {
      storeName: s.storeName,
      storeEmail: s.storeEmail,
      siteUrl: s.siteUrl,
      trackingUrl: s.trackingUrl,
      whatsapp: s.social?.whatsapp,
      whatsappGroupUrl: s.whatsappGroupUrl || s.social?.whatsappGroupUrl || DEFAULT_WHATSAPP_GROUP_URL,
      instagram: s.social?.instagram,
      facebook: s.social?.facebook,
      tiktok: s.social?.tiktok,
      youtube: s.social?.youtube,
      metaTitle: s.seo?.metaTitle,
      metaDescription: s.seo?.metaDescription,
      keywords: s.seo?.keywords,
      desktopPerPage: s.storefront?.desktopPerPage || 12,
      tabletPerPage: s.storefront?.tabletPerPage || 9,
      mobilePerPage: s.storefront?.mobilePerPage || 6,
      desktopColumns: s.storefront?.desktopColumns || 4,
      tabletColumns: s.storefront?.tabletColumns || 3,
      mobileColumns: s.storefront?.mobileColumns || 2,
      scarcityText: s.conversion?.scarcityText || "Ofertas limitadas terminam em",
      countdownMinutes: s.conversion?.countdownMinutes || 15,
      visitorCounterType: s.conversion?.visitorCounterType || "total",
      visitorCounterText: s.conversion?.visitorCounterText || "Produtos com alto interesse dos clientes"
    });
    if (forms.settingsForm) {
      forms.settingsForm.elements.paginationEnabled.checked = s.storefront?.paginationEnabled !== false;
      forms.settingsForm.elements.loadMoreEnabled.checked = s.storefront?.loadMoreEnabled !== false;
      forms.settingsForm.elements.showCardDescription.checked = s.storefront?.showCardDescription !== false;
      forms.settingsForm.elements.showCardRating.checked = s.storefront?.showCardRating !== false;
      forms.settingsForm.elements.showCardBadge.checked = s.storefront?.showCardBadge !== false;
      forms.settingsForm.elements.scarcityEnabled.checked = s.conversion?.scarcityEnabled !== false;
      forms.settingsForm.elements.visitorCounterEnabled.checked = s.conversion?.visitorCounterEnabled !== false;
      forms.settingsForm.elements.mobileNavEnabled.checked = s.conversion?.mobileNavEnabled !== false;
      forms.settingsForm.elements.socialProofEnabled.checked = s.conversion?.socialProofEnabled !== false;
      normalizeMobileNavItems(s.conversion?.mobileNavItems).forEach((item, index) => {
        forms.settingsForm.elements[`mobileNavIcon${index}`].value = item.icon;
        forms.settingsForm.elements[`mobileNavLabel${index}`].value = item.label;
        forms.settingsForm.elements[`mobileNavHref${index}`].value = item.href;
      });
    }

    const rating = forms.reviewForm?.elements.rating;
    if (rating && !rating.options.length) {
      [1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].forEach((value) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = `${value} estrelas`;
        if (value === 5) option.selected = true;
        rating.appendChild(option);
      });
    }
  }

  function fillProductForm(product) {
    if (!product) return;
    fillObjectForm(forms.productForm, product);
    fillProductCategorySelects();
    forms.productForm.elements.featured.checked = product.featured !== false;
    forms.productForm.elements.bestSeller.checked = Boolean(product.bestSeller);
    forms.productForm.elements.flashOffer.checked = Boolean(product.flashOffer);
    forms.productForm.elements.visible.checked = product.visible !== false;
    loadProdComp(product.id);
    document.dispatchEvent(new CustomEvent("kairos:product-loaded", { detail: product }));
  }

  function galleryFromForm(json, fallback) {
    if (json === undefined || json === "") return fallback;
    try { const list = JSON.parse(json); return Array.isArray(list) ? list.filter((url) => /^https:\/\//i.test(url)).slice(0, 11) : fallback; } catch { return fallback; }
  }

  function fillCategoryForm(category) {
    fillObjectForm(forms.categoryForm, category || {});
    forms.categoryForm.elements.active.checked = category?.active !== false;
  }

  function fillSubcategoryForm(subcategory) {
    fillObjectForm(forms.subcategoryForm, {
      ...(subcategory || {}),
      category: categoryNameById(subcategory?.categoryId) || subcategory?.categoryName || ""
    });
    if (forms.subcategoryForm?.elements.active) forms.subcategoryForm.elements.active.checked = subcategory?.active !== false;
  }

  function fillReviewForm(review) {
    fillObjectForm(forms.reviewForm, review || {});
    forms.reviewForm.elements.featured.checked = review?.featured !== false;
  }

  function fillBannerForm(banner) {
    if (!banner || !forms.bannerForm) return;
    forms.bannerForm.elements.bannerId.value = banner.id || "";
    forms.bannerForm.elements.carouselTitle.value = banner.title || "";
    forms.bannerForm.elements.carouselSubtitle.value = banner.subtitle || "";
    forms.bannerForm.elements.carouselDesktopImage.value = banner.desktopImage || banner.image || "";
    forms.bannerForm.elements.carouselMobileImage.value = banner.mobileImage || "";
    forms.bannerForm.elements.carouselVideoUrl.value = banner.videoUrl || banner.desktopVideoUrl || "";
    forms.bannerForm.elements.carouselMobileVideoUrl.value = banner.mobileVideoUrl || "";
    forms.bannerForm.elements.carouselLink.value = banner.link || "#produtos";
    forms.bannerForm.elements.carouselOrder.value = banner.order || 1;
    forms.bannerForm.elements.carouselActive.checked = banner.active !== false;
    forms.bannerForm.elements.carouselAlt.value = banner.altText || "";
    forms.bannerForm.elements.carouselStart.value = isoToLocal(banner.startAt);
    forms.bannerForm.elements.carouselEnd.value = isoToLocal(banner.endAt);
    showBannerPreview(banner.desktopImage || banner.image || "");
    forms.bannerForm.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetBannerCarouselFields() {
    if (!forms.bannerForm) return;
    ["bannerId", "carouselTitle", "carouselSubtitle", "carouselDesktopImage", "carouselMobileImage", "carouselVideoUrl", "carouselMobileVideoUrl", "carouselLink", "carouselAlt", "carouselStart", "carouselEnd"].forEach((name) => {
      if (forms.bannerForm.elements[name]) forms.bannerForm.elements[name].value = "";
    });
    showBannerPreview("");
    ["carouselDesktopFile", "carouselMobileFile", "carouselVideoFile", "carouselMobileVideoFile"].forEach((name) => {
      if (forms.bannerForm.elements[name]) forms.bannerForm.elements[name].value = "";
    });
    if (forms.bannerForm.elements.carouselOrder) forms.bannerForm.elements.carouselOrder.value = (state.settings.banners || []).length + 1;
    if (forms.bannerForm.elements.carouselActive) forms.bannerForm.elements.carouselActive.checked = true;
  }

  function fillObjectForm(form, values) {
    if (!form) return;
    Object.entries(values || {}).forEach(([key, value]) => {
      if (form.elements[key] && form.elements[key].type !== "file") {
        form.elements[key].value = value ?? "";
      }
    });
  }

  // FORM-PRODUTO: Categoria e Subcategoria como listas fechadas, so com as
  // ativas do painel e na ordem do painel; a subcategoria segue a categoria
  // escolhida. O valor ja gravado do produto e preservado mesmo que a sua
  // categoria esteja inativa, para a edicao nao trocar nada sozinha.
  function fillProductCategorySelects() {
    const form = forms.productForm;
    if (!form) return;
    const catSel = form.elements.category;
    const subSel = form.elements.subcategory;
    if (!catSel || catSel.tagName !== "SELECT" || !subSel || subSel.tagName !== "SELECT") return;
    const activeCats = state.categories.filter((c) => c.active !== false).sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
    const prevCat = catSel.value;
    catSel.innerHTML = activeCats.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join("");
    if (prevCat && !activeCats.some((c) => c.name === prevCat)) {
      const extra = document.createElement("option");
      extra.value = prevCat;
      extra.textContent = prevCat;
      catSel.prepend(extra);
    }
    if (prevCat) catSel.value = prevCat;
    syncProductSubcategorySelect();
  }

  function syncProductSubcategorySelect() {
    const form = forms.productForm;
    if (!form) return;
    const catSel = form.elements.category;
    const subSel = form.elements.subcategory;
    if (!catSel || !subSel || subSel.tagName !== "SELECT") return;
    const cat = state.categories.find((c) => c.name === catSel.value);
    const prevSub = subSel.value;
    const subs = state.subcategories
      .filter((s) => s.active !== false && (s.categoryId === (cat && cat.id) || s.categoryName === catSel.value))
      .sort((a, b) => Number(a.order || 0) - Number(b.order || 0));
    subSel.innerHTML = `<option value="">Sem subcategoria</option>` + subs.map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`).join("");
    if (prevSub && !subs.some((s) => s.name === prevSub) && prevSub !== "") {
      const extra = document.createElement("option");
      extra.value = prevSub;
      extra.textContent = prevSub;
      subSel.appendChild(extra);
    }
    if (prevSub) subSel.value = prevSub;
  }

  function fillDatalists() {
    els.categoryOptions.innerHTML = state.categories.map((cat) => `<option value="${escapeHtml(cat.name)}"></option>`).join("");
    const subs = unique([
      ...state.subcategories.map((subcategory) => subcategory.name),
      ...state.products.map((product) => product.subcategory)
    ].filter(Boolean));
    els.subcategoryOptions.innerHTML = subs.map((sub) => `<option value="${escapeHtml(sub)}"></option>`).join("");
  }

  function ensureCategoriesFromProducts() {
    const existing = new Set(state.categories.map((item) => item.name));
    BASE_CATEGORIES.forEach((name, index) => {
      if (!existing.has(name)) {
        state.categories.push({ id: slugify(name), name, image: "", order: index, active: true });
        existing.add(name);
      }
    });
    unique(state.products.map((item) => item.category)).forEach((name, index) => {
      if (!existing.has(name)) {
        state.categories.push({ id: slugify(name), name, image: "", order: state.categories.length + index, active: true });
        existing.add(name);
      }
    });
  }

  function ensureSubcategoriesFromProducts() {
    const existing = new Set(state.subcategories.map((item) => `${item.categoryId}:${item.name}`));
    state.products.forEach((product, index) => {
      if (!product.subcategory) return;
      const category = state.categories.find((item) => item.name === product.category) || { id: slugify(product.category), name: product.category };
      const key = `${category.id}:${product.subcategory}`;
      if (existing.has(key)) return;
      state.subcategories.push({
        id: slugify(`${category.id}-${product.subcategory}`),
        categoryId: category.id,
        categoryName: category.name,
        name: product.subcategory,
        image: "",
        order: state.subcategories.length + index,
        active: true
      });
      existing.add(key);
    });
  }

  function categoryNameById(id) {
    return state.categories.find((category) => category.id === id)?.name || "";
  }

  function productStats(events) {
    const map = new Map();
    const names = Object.fromEntries(state.products.map((product) => [product.id, product.title]));
    events.forEach((event) => {
      const id = event.payload?.product_id || event.product_id;
      if (!id) return;
      const row = map.get(id) || { id, name: names[id] || id, views: 0, checkouts: 0, favorites: 0, rate: 0 };
      if (event.payload?.product_name && !names[id]) row.name = event.payload.product_name;
      if (event.type === "product_view") row.views += 1;
      if (event.type === "checkout_click" || event.type === "buy_click") row.checkouts += 1;
      if (event.type === "favorite_add") row.favorites += 1;
      map.set(id, row);
    });
    return Array.from(map.values())
      .map((row) => ({ ...row, rate: row.views ? Math.round((row.checkouts / row.views) * 100) : 0 }))
      .sort((a, b) => b.views + b.checkouts - (a.views + a.checkouts))
      .slice(0, 20);
  }

  function exportReportsCsv() {
    const rows = [["tipo", "data", "sessao", "pagina", "payload"]];
    state.reports.forEach((event) => rows.push([
      event.type,
      event.created_at,
      event.session_id,
      event.page,
      JSON.stringify(event.payload || {})
    ]));
    const csv = rows.map((row) => row.map((cell) => `"${String(cell || "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `kairos-relatorio-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function exportLeadsCsv() {
    const rows = [["nome", "whatsapp", "cidade", "data", "origem"]];
    state.leads.forEach((lead) => rows.push([
      lead.name || "",
      lead.whatsapp || "",
      lead.city || "",
      lead.created_at || lead.date || "",
      lead.source || "home"
    ]));
    downloadCsv(rows, `kairos-leads-${new Date().toISOString().slice(0, 10)}.csv`);
  }

  function normalizeSettings(settings) {
    return {
      ...(settings || {}),
      storeName: settings?.storeName || "Kairos Shopping",
      storeEmail: settings?.storeEmail || "kairosshopping.com.br@gmail.com",
      whatsappGroupUrl: settings?.whatsappGroupUrl || settings?.social?.whatsappGroupUrl || DEFAULT_WHATSAPP_GROUP_URL,
      promoBar: settings?.promoBar || { enabled: true, text: "Frete gratis para todo o Brasil", backgroundColor: "#ff6b00", textColor: "#111827", speedSeconds: 22 },
      conversion: {
        ...defaultConversionConfig(),
        ...(settings?.conversion || {}),
        mobileNavItems: normalizeMobileNavItems(settings?.conversion?.mobileNavItems)
      }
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

  function normalizeMobileNavItems(items) {
    const source = Array.isArray(items) && items.length ? items : DEFAULT_MOBILE_NAV_ITEMS;
    return source.slice(0, 5).map((item, index) => ({
      icon: clean(item.icon || DEFAULT_MOBILE_NAV_ITEMS[index]?.icon || "&#128717;"),
      label: clean(item.label || DEFAULT_MOBILE_NAV_ITEMS[index]?.label || "Loja"),
      href: clean(item.href || DEFAULT_MOBILE_NAV_ITEMS[index]?.href || "#inicio")
    }));
  }

  function mobileNavItemsFromForm(form) {
    return DEFAULT_MOBILE_NAV_ITEMS.map((fallback, index) => ({
      icon: clean(form.elements[`mobileNavIcon${index}`]?.value) || fallback.icon,
      label: clean(form.elements[`mobileNavLabel${index}`]?.value) || fallback.label,
      href: clean(form.elements[`mobileNavHref${index}`]?.value) || fallback.href
    }));
  }

  function downloadCsv(rows, filename) {
    const csv = rows.map((row) => row.map((cell) => `"${String(cell || "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  function normalizeProducts(products) {
    return products.map((product, index) => ({
      ...product,
      id: String(product.id || slugify(product.title || `produto-${index}`)),
      title: clean(product.title || product.name || `Produto ${index + 1}`),
      category: clean(product.category || "Ofertas"),
      price: number(product.price),
      image: normalizePublicImageUrl(product.image || product.imageUrl) || defaultPublicImageUrl(),
      visible: product.visible !== false && product.active !== false,
      order: Number(product.order || product.position || index)
    }));
  }

  function normalizeCategories(categories) {
    const list = Array.isArray(categories) ? categories : [];
    return list.map((category, index) => ({
      id: category.id || slugify(category.name || `categoria-${index}`),
      name: clean(category.name || category.title || `Categoria ${index + 1}`),
      image: clean(category.image || category.imageUrl),
      order: number(category.order || category.position || index),
      active: category.active !== false
    }));
  }

  function normalizeSubcategories(subcategories) {
    const list = Array.isArray(subcategories) ? subcategories : [];
    return list.map((subcategory, index) => ({
      id: subcategory.id || slugify(subcategory.name || `subcategoria-${index}`),
      categoryId: clean(subcategory.categoryId || subcategory.category_id),
      categoryName: clean(subcategory.categoryName || subcategory.category),
      name: clean(subcategory.name || subcategory.title || `Subcategoria ${index + 1}`),
      image: clean(subcategory.image || subcategory.imageUrl),
      order: number(subcategory.order || subcategory.position || index),
      active: subcategory.active !== false
    }));
  }

  function upsert(list, item) {
    const index = list.findIndex((entry) => entry.id === item.id);
    if (index >= 0) list[index] = item;
    else list.push(item);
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

  function clean(value) {
    return String(value ?? "").trim();
  }

  function normalizePublicImageUrl(value) {
    return normalizePublicMediaUrl(value, "image");
  }

  function normalizePublicMediaUrl(value, type = "image") {
    const image = clean(value);
    if (!image) return "";
    if (isBlockedImageUrl(image)) return "";
    if (/^https:\/\//i.test(image)) return image;
    const localFolderPattern = type === "video" ? /^(?:\.\/|\/)?(?:assets|videos)\//i : /^(?:\.\/|\/)?(?:assets|images)\//i;
    if (localFolderPattern.test(image) && location.protocol === "https:") {
      return new URL(image, location.origin).href;
    }
    return "";
  }

  function defaultPublicImageUrl() {
    return normalizePublicImageUrl(FALLBACK_IMAGE) || FALLBACK_IMAGE;
  }

  function isBlockedImageUrl(value) {
    return /^(?:data:image|blob:|file:|[a-zA-Z]:\\|\\\\)/i.test(clean(value));
  }

  function ensureProductImagesArePublic() {
    if (location.protocol !== "https:") return true;
    for (const product of state.products) {
      const publicImage = normalizePublicImageUrl(product.image || FALLBACK_IMAGE);
      if (!publicImage) {
        alert(`Imagem invalida no produto "${product.title}". Envie uma imagem ou informe uma URL publica https antes de salvar.`);
        return false;
      }
      product.image = publicImage;
    }
    return true;
  }

  function number(value) {
    const parsed = Number(String(value ?? "0").replace(",", "."));
    return Number.isFinite(parsed) ? parsed : 0;
  }

  function slugify(value) {
    return clean(value)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || `item-${Date.now()}`;
  }

  function formatCurrency(value) {
    return Number(value || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  }

  function formatNumber(value) {
    return Number(value || 0).toLocaleString("pt-BR");
  }

  function formatDateTime(value) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  }

  function escapeHtml(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function setStatus(message) {
    if (els.connectionStatus) els.connectionStatus.textContent = message;
  }

  function toast(message) {
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = message;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3200);
  }
  window.KairosAdmin = {
    state, saveCatalog, authFetch, toast, uploadMedia, slugify, escapeHtml, formatCurrency, renderAll, fillProductForm, ensureCategoriesFromProducts, productById
  };
}());
