// Shared Multi-Page Chrome, Bilingual State & Cross-Page Query Persistence
(function (global) {
  "use strict";

  const I18N = global.HUIDIAN_I18N;
  const PAGE_ORDER = [
    "home",
    "reigns",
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

  function initChrome() {
    renderChrome();
    applyPageTextTranslations();
    refreshAllPageLinks();
    initScrollProgress();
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
    enhanceExpandableVisuals
  };
})(window);
