// Shared Multi-Page Chrome, Bilingual State & Cross-Page Query Persistence
(function (global) {
  "use strict";

  const I18N = global.HUIDIAN_I18N;
  const PAGE_ORDER = [
    "home",
    "reigns",
    "chronicle",
    "architecture",
    "ranks",
    "sources",
    "quiz"
  ];

  function getInitialState() {
    const params = new URLSearchParams(window.location.search);
    let lang = params.get("lang");
    let mode = params.get("mode");
    try {
      if (!lang) lang = localStorage.getItem("huidian_lang");
      if (!mode) mode = localStorage.getItem("huidian_mode");
    } catch (_) {
      // Ignore storage access restrictions on file://
    }
    if (lang !== "zh" && lang !== "en") lang = "zh";
    if (mode !== "dual" && mode !== "learning" && mode !== "research") mode = "dual";
    return { lang, mode };
  }

  const state = getInitialState();

  function saveState() {
    try {
      localStorage.setItem("huidian_lang", state.lang);
      localStorage.setItem("huidian_mode", state.mode);
    } catch (_) {
      // Ignore storage errors
    }
  }

  function showToast(msg) {
    const t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => t.classList.remove("show"), 2300);
  }

  function buildPageHref(rawHref) {
    if (!rawHref || rawHref.startsWith("http") || rawHref.startsWith("#") || rawHref.startsWith("data:")) {
      return rawHref;
    }
    const [baseAndQuery, hash] = rawHref.split("#");
    const base = baseAndQuery.split("?")[0];
    if (!base.endsWith(".html")) return rawHref;
    const qs = `?lang=${state.lang}&mode=${state.mode}`;
    return base + qs + (hash ? "#" + hash : "");
  }

  function refreshAllPageLinks() {
    document.querySelectorAll("a[href]").forEach((a) => {
      const orig = a.getAttribute("data-base-href") || a.getAttribute("href");
      if (!a.getAttribute("data-base-href")) {
        a.setAttribute("data-base-href", orig);
      }
      if (orig && (orig.includes(".html") || orig.endsWith(".html"))) {
        a.setAttribute("href", buildPageHref(orig));
      }
    });
  }

  function applyPageTextTranslations() {
    const dict = I18N[state.lang];
    const pageId = document.body.getAttribute("data-page") || "home";
    const pageDict = dict.pages[pageId] || {};

    document.documentElement.lang = state.lang === "en" ? "en" : "zh-CN";
    document.body.setAttribute("data-lang", state.lang);
    document.body.setAttribute("data-mode", state.mode);
    if (pageDict.title) document.title = pageDict.title;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (pageDict[key] !== undefined) {
        el.textContent = pageDict[key];
      } else if (dict[key] !== undefined) {
        el.textContent = dict[key];
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const key = el.getAttribute("data-i18n-html");
      const val = pageDict[key] !== undefined ? pageDict[key] : dict[key];
      if (Array.isArray(val)) {
        el.innerHTML = val.map((li) => `<li>${li}</li>`).join("");
      } else if (val !== undefined) {
        el.innerHTML = val;
      }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
      const key = el.getAttribute("data-i18n-placeholder");
      if (pageDict[key] !== undefined) {
        el.setAttribute("placeholder", pageDict[key]);
      }
    });
  }

  function renderHeader() {
    const mount = document.getElementById("siteHeader");
    if (!mount) return;
    const dict = I18N[state.lang];
    const currentPage = document.body.getAttribute("data-page") || "home";

    const navHtml = dict.nav
      .map((item) => {
        const active = item.id === currentPage ? "active" : "";
        return `<li><a href="${buildPageHref(item.href)}" class="${active}">${item.label}</a></li>`;
      })
      .join("");

    const modeButtonsHtml = ["dual", "learning", "research"]
      .map((m) => `<button type="button" class="mode-btn ${state.mode === m ? "active" : ""}" data-set-mode="${m}">${dict.modes[m]}</button>`)
      .join("");

    mount.innerHTML = `
      <header class="top-nav">
        <div class="top-nav-inner">
          <a href="${buildPageHref("index.html")}" class="brand-seal">
            <span class="seal-stamp">${dict.sealText}</span>
            <span class="brand-title-wrap">
              <span class="brand-title">${dict.siteTitle}</span>
              <span class="brand-sub">${dict.siteSub}</span>
            </span>
          </a>

          <nav aria-label="Primary navigation">
            <ul class="nav-links">${navHtml}</ul>
          </nav>

          <div class="nav-controls">
            <button type="button" class="nav-search-btn" id="globalSearchTrigger" aria-label="${dict.searchBtn || "Search"}" title="Ctrl+K">
              🔍 <span class="nav-search-text">${dict.searchBtn || "全馆检索"}</span>
            </button>
            <div class="mode-switcher" role="group" aria-label="Perspective switcher">
              ${modeButtonsHtml}
            </div>
            <div class="lang-switcher" role="group" aria-label="Language switcher">
              <button type="button" class="lang-btn ${state.lang === "zh" ? "active" : ""}" data-set-lang="zh">中文</button>
              <button type="button" class="lang-btn ${state.lang === "en" ? "active" : ""}" data-set-lang="en">EN</button>
            </div>
            <button type="button" class="mobile-menu-btn" id="mobileMenuToggle" aria-expanded="false" aria-controls="mobileNavDrawer">
              ☰ <span>${dict.menuLabel}</span>
            </button>
          </div>
        </div>
        <div class="mobile-nav-drawer" id="mobileNavDrawer">
          <ul class="mobile-nav-list">${navHtml}</ul>
        </div>
      </header>
    `;

    // Bind mode buttons
    mount.querySelectorAll("[data-set-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.mode = btn.getAttribute("data-set-mode");
        saveState();
        document.body.setAttribute("data-mode", state.mode);
        mount.querySelectorAll("[data-set-mode]").forEach((b) => b.classList.toggle("active", b === btn));
        refreshAllPageLinks();
        showToast(I18N[state.lang].toastMode[state.mode]);
      });
    });

    // Bind language buttons
    mount.querySelectorAll("[data-set-lang]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-set-lang");
        if (nextLang === state.lang) return;
        state.lang = nextLang;
        saveState();
        renderChrome();
        applyPageTextTranslations();
        refreshAllPageLinks();
        if (typeof global.HUIDIAN_ON_LANG_CHANGE === "function") {
          global.HUIDIAN_ON_LANG_CHANGE(state.lang);
        }
        enhanceExpandableVisuals();
        showToast(I18N[state.lang].toastLang);
      });
    });

    // Mobile drawer toggle
    const toggleBtn = document.getElementById("mobileMenuToggle");
    const drawer = document.getElementById("mobileNavDrawer");
    if (toggleBtn && drawer) {
      toggleBtn.addEventListener("click", () => {
        const isOpen = drawer.classList.toggle("open");
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
      });
    }

    // Global instant search button
    const searchTrigger = document.getElementById("globalSearchTrigger");
    if (searchTrigger) {
      searchTrigger.addEventListener("click", () => openSearchModal());
    }
  }

  function renderPager() {
    const mount = document.getElementById("pagePager");
    if (!mount) return;
    const currentPage = document.body.getAttribute("data-page") || "home";
    const idx = PAGE_ORDER.indexOf(currentPage);
    if (idx < 0) return;

    const dict = I18N[state.lang];
    const prevNav = idx > 0 ? dict.nav[idx - 1] : null;
    const nextNav = idx < PAGE_ORDER.length - 1 ? dict.nav[idx + 1] : null;

    mount.innerHTML = `
      <div class="container page-pager-inner">
        <div>
          ${prevNav ? `<a href="${buildPageHref(prevNav.href)}" class="pager-link">← ${dict.prevLabel}：<strong>${prevNav.label}</strong></a>` : `<span class="pager-muted">${dict.siteTitle}</span>`}
        </div>
        <div>
          <a href="${buildPageHref("index.html")}" class="btn btn-outline-dark btn-sm">${dict.backHome}</a>
        </div>
        <div>
          ${nextNav ? `<a href="${buildPageHref(nextNav.href)}" class="pager-link">${dict.nextLabel}：<strong>${nextNav.label}</strong> →</a>` : `<a href="${buildPageHref("index.html")}" class="pager-link"><strong>${dict.backHome}</strong> →</a>`}
        </div>
      </div>
    `;
  }

  function renderFooter() {
    const mount = document.getElementById("siteFooter");
    if (!mount) return;
    const dict = I18N[state.lang];
    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container" style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:18px;">
          <div>
            <strong style="color:#FDFBF6;font-family:var(--font-serif);font-size:1rem;">${dict.footerTitle}</strong>
            <p style="margin:6px 0 0;max-width:60ch;">${dict.footerDesc}</p>
          </div>
          <div style="text-align:right;">
            <div><code>${dict.footerRight1}</code></div>
            <div style="margin-top:6px;">${dict.footerRight2}</div>
          </div>
        </div>
      </footer>
    `;
  }

  function renderChrome() {
    renderHeader();
    renderPager();
    renderFooter();
  }

  // Immersive Museum Lightbox & Pan-Zoom Inspector
  const lbState = {
    isOpen: false,
    mode: "image",
    plateIndex: -1,
    scale: 1,
    tx: 0,
    ty: 0,
    dragging: false,
    moved: false,
    startX: 0,
    startY: 0,
    startTx: 0,
    startTy: 0,
    infoHidden: false,
    svgDarkBg: false,
    customTitle: "",
    customCaption: ""
  };

  function getLbDict() {
    return I18N[state.lang].lightbox;
  }

  function clampScale(s) {
    return Math.max(0.75, Math.min(4.0, Math.round(s * 100) / 100));
  }

  function applyLbTransform() {
    const wrap = document.getElementById("lbCanvasWrap");
    const stage = document.getElementById("lbStage");
    const zoomVal = document.getElementById("lbZoomVal");
    if (wrap) {
      wrap.style.transform = `translate3d(${lbState.tx}px, ${lbState.ty}px, 0) scale(${lbState.scale})`;
    }
    if (zoomVal) {
      zoomVal.textContent = `${Math.round(lbState.scale * 100)}%`;
    }
    if (stage) {
      stage.classList.toggle("is-zoomed", lbState.scale > 1.02);
    }
  }

  function setLbZoom(nextScale, resetPanWhenFit) {
    lbState.scale = clampScale(nextScale);
    if (lbState.scale <= 1.01 && resetPanWhenFit) {
      lbState.tx = 0;
      lbState.ty = 0;
    }
    applyLbTransform();
  }

  function resetLbView() {
    lbState.scale = 1;
    lbState.tx = 0;
    lbState.ty = 0;
    applyLbTransform();
  }

  function updateLightboxLabels() {
    const root = document.getElementById("immersiveLightbox");
    if (!root) return;
    const L = getLbDict();
    const setTxt = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    setTxt("lbZoomOut", `− ${L.zoomOut}`);
    setTxt("lbZoomIn", `+ ${L.zoomIn}`);
    setTxt("lbReset", L.reset);
    setTxt("lbActual", L.actual);
    setTxt("lbBgToggle", L.toggleBg);
    setTxt("lbInfoToggle", lbState.infoHidden ? L.showInfo : L.toggleInfo);
    setTxt("lbClose", `✕ ${L.close}`);
    setTxt("lbHint", L.hintPan);

    const prevBtn = document.getElementById("lbPrevBtn");
    const nextBtn = document.getElementById("lbNextBtn");
    if (prevBtn) prevBtn.setAttribute("aria-label", L.prevPlate);
    if (nextBtn) nextBtn.setAttribute("aria-label", L.nextPlate);

    if (lbState.mode === "image" && lbState.plateIndex >= 0) {
      const plates = I18N[state.lang].galleryPlates || [];
      const p = plates[lbState.plateIndex];
      if (p) {
        setTxt("lbTitleTop", p.title);
        setTxt("lbCounter", `${lbState.plateIndex + 1} / ${plates.length}`);
        setTxt("lbCapTitle", p.title);
        setTxt("lbCapBody", p.caption);
      }
    } else {
      setTxt("lbTitleTop", lbState.customTitle);
      setTxt("lbCounter", "");
      setTxt("lbCapTitle", lbState.customTitle);
      setTxt("lbCapBody", lbState.customCaption);
    }
  }

  function closeLightbox() {
    const root = document.getElementById("immersiveLightbox");
    if (!root || !lbState.isOpen) return;
    lbState.isOpen = false;
    lbState.dragging = false;
    root.classList.remove("open");
    root.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lb-open");
  }

  function stepPlate(delta) {
    if (lbState.mode !== "image" || lbState.plateIndex < 0) return;
    const plates = I18N[state.lang].galleryPlates || [];
    if (!plates.length) return;
    const nextIdx = (lbState.plateIndex + delta + plates.length) % plates.length;
    openImageLightbox(plates[nextIdx].src);
  }

  function ensureLightboxDom() {
    let root = document.getElementById("immersiveLightbox");
    if (root) return root;

    root = document.createElement("div");
    root.id = "immersiveLightbox";
    root.className = "immersive-lightbox";
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-modal", "true");
    root.setAttribute("aria-hidden", "true");

    root.innerHTML = `
      <div class="lb-topbar">
        <div class="lb-title-group">
          <span class="lb-counter" id="lbCounter"></span>
          <span class="lb-title-top" id="lbTitleTop"></span>
        </div>
        <div class="lb-controls">
          <button type="button" class="lb-btn" id="lbZoomOut"></button>
          <span class="lb-zoom-readout" id="lbZoomVal">100%</span>
          <button type="button" class="lb-btn" id="lbZoomIn"></button>
          <button type="button" class="lb-btn" id="lbReset"></button>
          <button type="button" class="lb-btn" id="lbActual"></button>
          <button type="button" class="lb-btn" id="lbBgToggle"></button>
          <button type="button" class="lb-btn" id="lbInfoToggle"></button>
          <button type="button" class="lb-btn lb-btn-close" id="lbClose"></button>
        </div>
      </div>
      <div class="lb-stage" id="lbStage">
        <button type="button" class="lb-nav-btn lb-prev" id="lbPrevBtn">‹</button>
        <div class="lb-canvas-wrap" id="lbCanvasWrap"></div>
        <button type="button" class="lb-nav-btn lb-next" id="lbNextBtn">›</button>
      </div>
      <div class="lb-caption-bar" id="lbCaptionBar">
        <div class="lb-caption-inner">
          <div>
            <h4 class="lb-cap-title" id="lbCapTitle"></h4>
            <p class="lb-cap-body" id="lbCapBody"></p>
          </div>
          <div class="lb-hint" id="lbHint"></div>
        </div>
      </div>
    `;
    document.body.appendChild(root);

    document.getElementById("lbZoomOut").addEventListener("click", () => setLbZoom(lbState.scale - 0.35, true));
    document.getElementById("lbZoomIn").addEventListener("click", () => setLbZoom(lbState.scale + 0.35, false));
    document.getElementById("lbReset").addEventListener("click", resetLbView);
    document.getElementById("lbActual").addEventListener("click", () => {
      lbState.tx = 0;
      lbState.ty = 0;
      setLbZoom(2.0, false);
    });
    document.getElementById("lbBgToggle").addEventListener("click", () => {
      lbState.svgDarkBg = !lbState.svgDarkBg;
      const card = document.querySelector("#lbCanvasWrap .lb-svg-card");
      if (card) card.classList.toggle("is-dark-paper", lbState.svgDarkBg);
    });
    document.getElementById("lbInfoToggle").addEventListener("click", () => {
      lbState.infoHidden = !lbState.infoHidden;
      root.classList.toggle("lb-info-hidden", lbState.infoHidden);
      updateLightboxLabels();
    });
    document.getElementById("lbClose").addEventListener("click", closeLightbox);
    document.getElementById("lbPrevBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      stepPlate(-1);
    });
    document.getElementById("lbNextBtn").addEventListener("click", (e) => {
      e.stopPropagation();
      stepPlate(1);
    });

    const stage = document.getElementById("lbStage");
    stage.addEventListener("wheel", (e) => {
      if (!lbState.isOpen) return;
      e.preventDefault();
      const delta = e.deltaY < 0 ? 0.22 : -0.22;
      setLbZoom(lbState.scale + delta, true);
    }, { passive: false });

    stage.addEventListener("dblclick", (e) => {
      if (e.target.closest(".lb-nav-btn")) return;
      if (lbState.scale > 1.2) {
        resetLbView();
      } else {
        setLbZoom(2.2, false);
      }
    });

    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".lb-nav-btn")) return;
      lbState.dragging = true;
      lbState.moved = false;
      lbState.startX = e.clientX;
      lbState.startY = e.clientY;
      lbState.startTx = lbState.tx;
      lbState.startTy = lbState.ty;
      if (lbState.scale > 1.02) {
        stage.classList.add("is-dragging");
      }
      try {
        stage.setPointerCapture(e.pointerId);
      } catch (_) {}
    });

    stage.addEventListener("pointermove", (e) => {
      if (!lbState.dragging) return;
      const dx = e.clientX - lbState.startX;
      const dy = e.clientY - lbState.startY;
      if (Math.hypot(dx, dy) > 4) lbState.moved = true;
      if (lbState.scale > 1.02) {
        lbState.tx = lbState.startTx + dx;
        lbState.ty = lbState.startTy + dy;
        applyLbTransform();
      }
    });

    const endDrag = (e) => {
      if (!lbState.dragging) return;
      const wasMoved = lbState.moved;
      lbState.dragging = false;
      stage.classList.remove("is-dragging");
      try {
        stage.releasePointerCapture(e.pointerId);
      } catch (_) {}
      if (!wasMoved && lbState.scale <= 1.02 && !e.target.closest(".lb-media-img, .lb-svg-card, .lb-nav-btn")) {
        closeLightbox();
      }
    };
    stage.addEventListener("pointerup", endDrag);
    stage.addEventListener("pointercancel", endDrag);

    document.addEventListener("keydown", (e) => {
      if (!lbState.isOpen) return;
      if (e.key === "Escape") {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === "+" || e.key === "=") {
        e.preventDefault();
        setLbZoom(lbState.scale + 0.35, false);
      } else if (e.key === "-") {
        e.preventDefault();
        setLbZoom(lbState.scale - 0.35, true);
      } else if (e.key === "0") {
        e.preventDefault();
        resetLbView();
      } else if (e.key === "ArrowLeft") {
        stepPlate(-1);
      } else if (e.key === "ArrowRight") {
        stepPlate(1);
      } else if (e.key === "i" || e.key === "I") {
        document.getElementById("lbInfoToggle").click();
      }
    });

    return root;
  }

  function openImageLightbox(src, fallbackTitle, fallbackCaption) {
    const root = ensureLightboxDom();
    const plates = I18N[state.lang].galleryPlates || [];
    const normalized = (src || "").split("?")[0].split("#")[0];
    const plateIdx = plates.findIndex((p) => normalized.endsWith(p.src) || p.src.endsWith(normalized));

    lbState.isOpen = true;
    lbState.mode = "image";
    lbState.plateIndex = plateIdx;
    lbState.scale = 1;
    lbState.tx = 0;
    lbState.ty = 0;

    const plate = plateIdx >= 0 ? plates[plateIdx] : null;
    lbState.customTitle = plate ? plate.title : (fallbackTitle || "");
    lbState.customCaption = plate ? plate.caption : (fallbackCaption || "");

    const wrap = document.getElementById("lbCanvasWrap");
    wrap.innerHTML = "";
    const img = document.createElement("img");
    img.src = plate ? plate.src : src;
    img.alt = lbState.customTitle;
    img.className = "lb-media-img";
    img.setAttribute("draggable", "false");
    wrap.appendChild(img);

    const prevBtn = document.getElementById("lbPrevBtn");
    const nextBtn = document.getElementById("lbNextBtn");
    const bgBtn = document.getElementById("lbBgToggle");
    if (prevBtn) prevBtn.style.display = plateIdx >= 0 ? "flex" : "none";
    if (nextBtn) nextBtn.style.display = plateIdx >= 0 ? "flex" : "none";
    if (bgBtn) bgBtn.style.display = "none";

    updateLightboxLabels();
    applyLbTransform();
    root.classList.add("open");
    root.setAttribute("aria-hidden", "false");
    document.body.classList.add("lb-open");
  }

  function openChartLightbox(svgEl, chartTitle, chartDesc) {
    if (!svgEl) return;
    const root = ensureLightboxDom();
    lbState.isOpen = true;
    lbState.mode = "svg";
    lbState.plateIndex = -1;
    lbState.scale = 1;
    lbState.tx = 0;
    lbState.ty = 0;
    lbState.svgDarkBg = false;
    lbState.customTitle = chartTitle || "";
    lbState.customCaption = chartDesc || "";

    const wrap = document.getElementById("lbCanvasWrap");
    wrap.innerHTML = "";
    const card = document.createElement("div");
    card.className = "lb-svg-card";
    const clone = svgEl.cloneNode(true);
    clone.style.width = "100%";
    clone.style.height = "auto";
    clone.style.maxHeight = "68vh";
    clone.style.display = "block";
    card.appendChild(clone);
    wrap.appendChild(card);

    const prevBtn = document.getElementById("lbPrevBtn");
    const nextBtn = document.getElementById("lbNextBtn");
    const bgBtn = document.getElementById("lbBgToggle");
    if (prevBtn) prevBtn.style.display = "none";
    if (nextBtn) nextBtn.style.display = "none";
    if (bgBtn) bgBtn.style.display = "inline-flex";

    updateLightboxLabels();
    applyLbTransform();
    root.classList.add("open");
    root.setAttribute("aria-hidden", "false");
    document.body.classList.add("lb-open");
  }

  function enhanceExpandableVisuals() {
    const L = getLbDict();

    document.querySelectorAll(".museum-figure").forEach((fig) => {
      fig.classList.add("is-expandable");
      fig.setAttribute("tabindex", "0");
      fig.setAttribute("role", "button");
      let badge = fig.querySelector(".expand-badge");
      if (!badge) {
        badge = document.createElement("span");
        badge.className = "expand-badge";
        fig.appendChild(badge);
      }
      badge.textContent = `🔍 ${L.inspectImg}`;

      if (!fig.getAttribute("data-lb-bound")) {
        fig.setAttribute("data-lb-bound", "1");
        const triggerOpen = () => {
          const img = fig.querySelector("img");
          const cap = fig.querySelector("figcaption");
          if (img) {
            openImageLightbox(img.getAttribute("src"), img.getAttribute("alt"), cap ? cap.textContent : "");
          }
        };
        fig.addEventListener("click", triggerOpen);
        fig.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            triggerOpen();
          }
        });
      }
    });

    const heroBtn = document.getElementById("heroInspectBtn");
    if (heroBtn) {
      heroBtn.textContent = `🔍 ${L.heroInspect}`;
      if (!heroBtn.getAttribute("data-lb-bound")) {
        heroBtn.setAttribute("data-lb-bound", "1");
        heroBtn.addEventListener("click", () => {
          openImageLightbox("assets/images/hero_forbidden_city_archive.png");
        });
      }
    }

    document.querySelectorAll(".chart-wrap").forEach((cw) => {
      let row = cw.previousElementSibling;
      if (!row || !row.classList.contains("chart-expand-row")) {
        row = document.createElement("div");
        row.className = "chart-expand-row";
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "chart-expand-btn";
        btn.addEventListener("click", () => {
          const svg = cw.querySelector("svg");
          if (!svg) return;
          const card = cw.closest(".card, .card-imperial, section");
          const hEl = card ? card.querySelector("h3, h2, h4") : null;
          const pEl = card ? card.querySelector("p") : null;
          openChartLightbox(svg, hEl ? hEl.textContent.trim() : "", pEl ? pEl.textContent.trim() : "");
        });
        row.appendChild(btn);
        cw.parentNode.insertBefore(row, cw);
      }
      const btn = row.querySelector(".chart-expand-btn");
      if (btn) btn.textContent = `⤢ ${L.expandChart}`;
    });

    if (lbState.isOpen) {
      updateLightboxLabels();
    }
  }

  function initScrollProgress() {
    const bar = document.getElementById("scrollProgressBar");
    window.addEventListener("scroll", () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const pct = max > 0 ? (h.scrollTop / max) * 100 : 0;
      if (bar) bar.style.width = pct.toFixed(1) + "%";
    });
  }

  // Global Instant Search Modal (Ctrl+K across 350+ Bilingual Institutional Records)
  const searchState = { isOpen: false };

  function getSearchDict() {
    return I18N[state.lang].searchModal || {
      title: "全馆典章词条即时检索",
      placeholder: "输入关键词检索（如：秋审、军机处、知县、养廉银、两江、卷三）…",
      hint: "支持检索百卷目录、56 个司署、十八行省、19 级品阶、60 条术语及 16 篇原典",
      empty: "没有找到匹配的典章词条，请换用更短的关键词（如：礼部、巡抚、科举）。",
      countLabel: "条命中记录（展示前 24 条）",
      close: "关闭",
      categories: {
        volume: "百卷目录",
        timeline: "制度大事",
        institution: "中枢地方署",
        bureau: "六部司署",
        workflow: "政务流程",
        province: "十八省与边疆",
        rank: "品级与养廉",
        source: "原典精选",
        glossary: "制度术语",
        biblio: "经典书目"
      }
    };
  }

  function collectSearchIndex() {
    const isEn = state.lang === "en";
    const S = isEn ? global.HUIDIAN_STATIC_DATA_EN : global.HUIDIAN_STATIC_DATA;
    const E = isEn ? global.HUIDIAN_ENCYCLOPEDIA_EN : global.HUIDIAN_ENCYCLOPEDIA_ZH;
    const items = [];
    if (!S) return items;

    (S.institutional_timeline || []).forEach((ev) => {
      items.push({
        cat: "timeline",
        title: `${ev.year} · ${ev.title}`,
        meta: `${ev.reign_date} | ${ev.huidian_ref}`,
        body: `${ev.plain_summary} ${ev.research_note}`,
        href: `reigns.html?focus=${encodeURIComponent(ev.id)}#institutional-timeline`
      });
    });

    (S.institutions || []).forEach((inst) => {
      items.push({
        cat: "institution",
        title: inst.name,
        meta: `${inst.huidian_vol} | ${inst.rank}`,
        body: `${inst.staffing} ${inst.plain_summary} ${inst.exam_tip}`,
        href: `architecture.html?inst=${encodeURIComponent(inst.id)}#architecture`
      });
    });

    (S.primary_sources || []).forEach((ps) => {
      items.push({
        cat: "source",
        title: ps.title,
        meta: ps.source_ref,
        body: `${ps.original_text} ${ps.plain_translation} ${ps.research_value}`,
        href: `sources.html?src=${encodeURIComponent(ps.id)}#primary-sources`
      });
    });

    if (E) {
      (E.volumes_100 || []).forEach((v) => {
        items.push({
          cat: "volume",
          title: `${v.vol_label} · ${v.dept_name}`,
          meta: v.topics,
          body: `${v.summary} ${v.gx_note}`,
          href: `reigns.html?vol=${v.vol}#vol-explorer`
        });
      });

      (E.sub_bureau_groups || []).forEach((grp) => {
        (grp.bureaus || []).forEach((b) => {
          items.push({
            cat: "bureau",
            title: `${b.name}（${grp.name.split(" · ")[0]}）`,
            meta: grp.huidian_ref,
            body: `${b.role} ${b.highlight}`,
            href: `architecture.html?bureau=${encodeURIComponent(grp.id)}#sub-bureaus`
          });
        });
      });

      (E.workflows || []).forEach((wf) => {
        const stepsTxt = (wf.steps || []).map((st) => `${st.title} ${st.detail}`).join(" ");
        items.push({
          cat: "workflow",
          title: wf.title,
          meta: wf.huidian_ref,
          body: `${wf.summary} ${stepsTxt}`,
          href: `architecture.html?wf=${encodeURIComponent(wf.id)}#imperial-workflows`
        });
      });

      (E.provinces_18 || []).forEach((p) => {
        items.push({
          cat: "province",
          title: `${p.name} · ${p.capital}`,
          meta: p.gov_general,
          body: `${p.governor_note} ${p.treasurer_judge} ${p.feature}`,
          href: `architecture.html?prov=${encodeURIComponent(p.id)}#provinces-matrix`
        });
      });

      (E.frontier_posts || []).forEach((fp) => {
        items.push({
          cat: "province",
          title: fp.name,
          meta: fp.area,
          body: fp.detail,
          href: `architecture.html#provinces-matrix`
        });
      });

      (E.rank_matrix_19 || []).forEach((rm) => {
        items.push({
          cat: "rank",
          title: `${rm.grade} · ${rm.honorific}`,
          meta: isEn ? `Base Pay ${rm.base_salary_tael} taels` : `法定正俸 ${rm.base_salary_tael} 两`,
          body: `${rm.civil_capital} ${rm.civil_provincial} ${rm.military_posts}`,
          href: `ranks.html#rank-matrix`
        });
      });

      (E.yanglian_schedule || []).forEach((yl) => {
        items.push({
          cat: "rank",
          title: `${yl.post} · ${yl.yanglian_tael}`,
          meta: `${yl.region} | ${yl.grade}`,
          body: yl.source_note,
          href: `ranks.html#yanglian-schedule`
        });
      });

      (E.glossary_terms || []).forEach((gt) => {
        items.push({
          cat: "glossary",
          title: `${gt.term} · ${gt.pinyin_en}`,
          meta: gt.huidian_ref,
          body: gt.definition,
          href: `sources.html?term=${encodeURIComponent(gt.id)}#glossary-hub`
        });
      });

      (E.classic_bibliography || []).forEach((bk) => {
        items.push({
          cat: "biblio",
          title: `${bk.author} ${bk.title}`,
          meta: bk.publisher_year,
          body: `${bk.topic} ${bk.annotation}`,
          href: `sources.html#classic-biblio`
        });
      });
    }

    return items;
  }

  function renderSearchResults(rawQuery) {
    const sd = getSearchDict();
    const isEn = state.lang === "en";
    const listEl = document.getElementById("globalSearchResults");
    const statusEl = document.getElementById("globalSearchStatus");
    if (!listEl || !statusEl) return;

    const q = (rawQuery || "").trim().toLowerCase();
    const index = collectSearchIndex();
    const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
    const matched = tokens.length
      ? index.filter((item) => {
          const hay = `${item.title} ${item.meta} ${item.body}`.toLowerCase();
          return tokens.every((tk) => hay.includes(tk));
        })
      : index.slice(0, 14);

    statusEl.textContent = tokens.length
      ? `${matched.length} ${sd.countLabel}`
      : `${sd.hint} (${index.length})`;

    const cats = sd.categories || {};
    const trimmedRaw = (rawQuery || "").trim();
    const jumpCardHtml = tokens.length
      ? (() => {
          const chrHref = `chronicle.html?lang=${state.lang}&mode=${state.mode}&q=${encodeURIComponent(trimmedRaw)}#chronicle-ledger-sec`;
          return `
            <a href="${chrHref}" class="gs-result-item" style="background:rgba(158,42,34,0.06);border-color:rgba(158,42,34,0.35);">
              <div class="gs-res-head">
                <span class="tag tag-cinnabar">${cats.chronicle || "Chronicle"}</span>
                <span class="gs-res-meta">1736–1796 · 2,330 ${isEn ? "events" : "条"}</span>
              </div>
              <div class="gs-res-title">${sd.chronicleJump || "Search 2,330 Qianlong Events"} “${trimmedRaw.replace(/</g, "&lt;")}” →</div>
              <div class="gs-res-body">${isEn ? "Open full-database multi-facet ledger with 60-year heatmap, province filter, and organ links." : "直达乾隆六十年编年实验室（支持年份热力图、十八省边疆、六部司署与导出）。"}</div>
            </a>`;
        })()
      : "";

    let chrMatches = [];
    if (tokens.length && global.HUIDIAN_CHRONICLE && Array.isArray(global.HUIDIAN_CHRONICLE.events)) {
      const C = global.HUIDIAN_CHRONICLE;
      const qlZh = (q) => {
        const d = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
        if (q === 1) return "乾隆元年";
        if (q < 10) return "乾隆" + d[q] + "年";
        if (q === 10) return "乾隆十年";
        if (q < 20) return "乾隆十" + d[q % 10] + "年";
        const t = Math.floor(q / 10);
        const o = q % 10;
        return "乾隆" + d[t] + "十" + (o ? d[o] : "") + "年";
      };
      for (let i = 0; i < C.events.length && chrMatches.length < 8; i++) {
        const ev = C.events[i];
        const topic = C.topics[ev[8]];
        const qStr = qlZh(ev[2]);
        const errObj = C.errata && C.errata[String(ev[0])] ? C.errata[String(ev[0])] : null;
        const hay = `${ev[1]} ql${ev[2]} ${qStr} p.${ev[7]} ${ev[5]} ${ev[6]} ${(ev[12] || []).join(" ")} ${topic ? topic.name_zh + " " + topic.name_en : ""} ${errObj ? errObj.zh + " " + errObj.en : ""}`.toLowerCase();
        if (tokens.every((tk) => hay.includes(tk))) {
          chrMatches.push({
            cat: "chronicle",
            title: isEn
              ? (ev[13] ? ev[13][0] : `${ev[1]} (QL ${ev[2]}) · ${(ev[12] && ev[12].length) ? ev[12].join(" / ") : (topic ? topic.name_en : "")}`)
              : `${ev[1]}（${qStr}）· ${ev[5]}`,
            meta: isEn ? `Shidian p.${ev[7]} · ${topic ? topic.name_en : ""}` : `《乾隆事典》第 ${ev[7]} 页 · ${topic ? topic.name_zh : ""}`,
            body: ev[13] && isEn ? `${ev[13][1]} [${ev[6]}]` : ev[6],
            href: `chronicle.html?year=${ev[2]}&q=${encodeURIComponent(trimmedRaw)}#chronicle-ledger-sec`
          });
        }
      }
    }

    const combined = [...chrMatches, ...matched];

    if (!combined.length && !jumpCardHtml) {
      listEl.innerHTML = `<div class="gs-empty">${sd.empty}</div>`;
      return;
    }

    listEl.innerHTML = jumpCardHtml + combined
      .slice(0, 24)
      .map((item) => {
        const snippet = item.body.length > 105 ? item.body.slice(0, 104) + "…" : item.body;
        const baseParts = item.href.split("?");
        const pageOnly = baseParts[0].split("#")[0];
        const queryAndHash = baseParts[1] ? baseParts[1] : "";
        const [extraQs, hashPart] = queryAndHash.split("#");
        const finalHref = `${pageOnly}?lang=${state.lang}&mode=${state.mode}${extraQs ? "&" + extraQs : ""}${hashPart ? "#" + hashPart : ""}`;
        return `
          <a href="${finalHref}" class="gs-result-item">
            <div class="gs-res-head">
              <span class="tag tag-cinnabar">${cats[item.cat] || item.cat}</span>
              <span class="gs-res-meta">${item.meta}</span>
            </div>
            <div class="gs-res-title">${item.title}</div>
            <div class="gs-res-body">${snippet}</div>
          </a>`;
      })
      .join("");
  }

  function closeSearchModal() {
    const root = document.getElementById("globalSearchModal");
    searchState.isOpen = false;
    if (root) {
      root.classList.remove("open");
      root.setAttribute("aria-hidden", "true");
    }
    document.body.classList.remove("lb-open");
  }

  function ensureSearchModalDom() {
    let root = document.getElementById("globalSearchModal");
    if (root) return root;
    const sd = getSearchDict();
    root = document.createElement("div");
    root.id = "globalSearchModal";
    root.className = "search-modal";
    root.setAttribute("aria-hidden", "true");
    root.innerHTML = `
      <div class="search-modal-card" role="dialog" aria-modal="true" aria-labelledby="gsModalTitle">
        <div class="gs-modal-top">
          <strong id="gsModalTitle">${sd.title}</strong>
          <button type="button" class="btn btn-outline-dark btn-sm" id="gsCloseBtn">${sd.close || "✕"}</button>
        </div>
        <div class="gs-input-wrap">
          <input type="search" id="globalSearchInput" class="search-input gs-input" placeholder="${sd.placeholder}" autocomplete="off">
        </div>
        <div class="gs-status" id="globalSearchStatus"></div>
        <div class="gs-results" id="globalSearchResults"></div>
      </div>
    `;
    document.body.appendChild(root);

    root.addEventListener("click", (e) => {
      if (e.target === root) closeSearchModal();
    });
    document.getElementById("gsCloseBtn").addEventListener("click", closeSearchModal);
    document.getElementById("globalSearchInput").addEventListener("input", (e) => {
      renderSearchResults(e.target.value);
    });
    document.getElementById("globalSearchResults").addEventListener("click", (e) => {
      if (e.target.closest("a.gs-result-item")) closeSearchModal();
    });
    return root;
  }

  function openSearchModal(prefill) {
    if (lbState.isOpen) closeLightbox();
    const root = ensureSearchModalDom();
    const sd = getSearchDict();
    document.getElementById("gsModalTitle").textContent = sd.title;
    document.getElementById("gsCloseBtn").textContent = sd.close || "✕";
    const inp = document.getElementById("globalSearchInput");
    inp.placeholder = sd.placeholder;
    if (typeof prefill === "string") inp.value = prefill;
    searchState.isOpen = true;
    root.classList.add("open");
    root.setAttribute("aria-hidden", "false");
    document.body.classList.add("lb-open");
    renderSearchResults(inp.value);
    setTimeout(() => inp.focus(), 40);
  }

  function initGlobalShortcuts() {
    if (initGlobalShortcuts._bound) return;
    initGlobalShortcuts._bound = true;
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        if (searchState.isOpen) closeSearchModal();
        else openSearchModal();
      } else if (e.key === "Escape" && searchState.isOpen) {
        e.preventDefault();
        closeSearchModal();
      }
    });
  }

  function initChrome() {
    renderChrome();
    applyPageTextTranslations();
    refreshAllPageLinks();
    initScrollProgress();
    initGlobalShortcuts();
    enhanceExpandableVisuals();
  }

  global.HUIDIAN_LAYOUT = {
    getState: () => state,
    initChrome,
    showToast,
    buildPageHref,
    refreshAllPageLinks,
    openImageLightbox,
    openChartLightbox,
    openSearchModal,
    enhanceExpandableVisuals
  };
})(window);
