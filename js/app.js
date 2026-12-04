// Page-Aware & Bilingual Interactive Controller for 《欽定大清會典》 Multi-Page Portal
(function () {
  "use strict";

  const LAYOUT = window.HUIDIAN_LAYOUT;
  const CHARTS = window.HUIDIAN_CHARTS;

  let activeThreeBodyId = "exam";
  let activeReignId = "qianlong";
  let activeTimelineTrack = "all";
  let activeTimelineEventId = window.HUIDIAN_STATIC_DATA.institutional_timeline[0].id;
  let activeCycleId = window.HUIDIAN_STATIC_DATA.administrative_cycles.annual_clock[0].id;
  let activeVolGroup = "all";
  let highlightVolNum = 0;

  let activeInstId = "neige";
  let activeSubBureauId = "hubu";
  let activeWorkflowId = "keju";
  let activeWorkflowStep = 0;
  let activeProvRegion = "all";
  let highlightProvId = "";

  let activeRankFilter = "civil";
  let activeMatrixTier = "all";
  let activeRegaliaTab = "occasions";

  let activeSrcCat = "all";
  let activeSourceId = window.HUIDIAN_STATIC_DATA.primary_sources[0].id;
  let activeGlossaryCat = "all";
  let highlightTermId = "";

  let quizTrack = "all";
  let quizPool = [];
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;
  let quizWrongLog = [];

  function lang() {
    return LAYOUT.getState().lang;
  }

  function getStatic() {
    return lang() === "en" ? window.HUIDIAN_STATIC_DATA_EN : window.HUIDIAN_STATIC_DATA;
  }

  function getEncyclopedia() {
    return lang() === "en" ? window.HUIDIAN_ENCYCLOPEDIA_EN : window.HUIDIAN_ENCYCLOPEDIA_ZH;
  }

  function getI18nPage(pageId) {
    return window.HUIDIAN_I18N[lang()].pages[pageId];
  }

  // Deep-link parameter loader (when navigating from Ctrl+K search)
  function applyInitialUrlParams() {
    const p = new URLSearchParams(window.location.search);
    if (p.get("focus")) activeTimelineEventId = p.get("focus");
    if (p.get("vol")) highlightVolNum = Number(p.get("vol")) || 0;
    if (p.get("inst")) activeInstId = p.get("inst");
    if (p.get("bureau")) activeSubBureauId = p.get("bureau");
    if (p.get("wf")) { activeWorkflowId = p.get("wf"); activeWorkflowStep = 0; }
    if (p.get("prov")) highlightProvId = p.get("prov");
    if (p.get("src")) activeSourceId = p.get("src");
    if (p.get("term")) highlightTermId = p.get("term");
  }

  // =========================================================================
  // Home Page: Gallery Cards + Three-Body Comparison + Quick Jump Shortcuts
  // =========================================================================
  function renderThreeBodySection() {
    const tabsEl = document.getElementById("threeBodyTabs");
    const stageEl = document.getElementById("threeBodyStage");
    if (!tabsEl || !stageEl) return;
    const E = getEncyclopedia();
    const isEn = lang() === "en";
    if (!E || !E.three_body_cases) return;

    tabsEl.innerHTML = E.three_body_cases
      .map((c) => `<button type="button" class="pill-btn ${c.id === activeThreeBodyId ? "active" : ""}" data-tb-tab="${c.id}">${c.tab}</button>`)
      .join("");
    tabsEl.querySelectorAll("[data-tb-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeThreeBodyId = btn.getAttribute("data-tb-tab");
        renderThreeBodySection();
      });
    });

    const cur = E.three_body_cases.find((c) => c.id === activeThreeBodyId) || E.three_body_cases[0];
    stageEl.innerHTML = `
      <h3 style="margin:0 0 6px;">${cur.topic}</h3>
      <div class="three-body-grid">
        <div class="three-body-card tb-dian">
          <span class="tag tag-indigo">${isEn ? "Core Statutes (Dian)" : "正典《大清会典》"}</span>
          <div style="font-size:0.78rem;color:var(--ink-muted);margin:6px 0 4px;">${cur.dian_ref}</div>
          <p style="font-size:0.89rem;margin:0;color:var(--ink-primary);">${cur.dian_text}</p>
        </div>
        <div class="three-body-card tb-li">
          <span class="tag tag-cinnabar">${isEn ? "Precedents (Shili)" : "历年《会典事例》"}</span>
          <div style="font-size:0.78rem;color:var(--ink-muted);margin:6px 0 4px;">${cur.li_ref}</div>
          <p style="font-size:0.89rem;margin:0;color:var(--ink-primary);">${cur.li_text}</p>
        </div>
        <div class="three-body-card tb-tu">
          <span class="tag tag-gold">${isEn ? "Illustrations (Tu)" : "配图《会典图》"}</span>
          <div style="font-size:0.78rem;color:var(--ink-muted);margin:6px 0 4px;">${cur.tu_ref}</div>
          <p style="font-size:0.89rem;margin:0;color:var(--ink-primary);">${cur.tu_text}</p>
        </div>
      </div>
      <div class="callout callout-learning" style="margin-top:14px;">
        <div class="callout-title">${isEn ? "How to Read Together" : "三体合读要点"}</div>
        ${cur.takeaway}
      </div>
    `;
  }

  function renderQuickJumps() {
    const row = document.getElementById("quickJumpRow");
    if (!row) return;
    const isEn = lang() === "en";
    const links = isEn
      ? [
          { href: "reigns.html#vol-explorer", label: "100-Juan Catalog Explorer" },
          { href: "reigns.html#institutional-timeline", label: "30-Event Timeline (1636–1905)" },
          { href: "architecture.html#sub-bureaus", label: "56 Ministerial Sub-Bureaus" },
          { href: "architecture.html#imperial-workflows", label: "Keju / Assizes / Tiben Flows" },
          { href: "architecture.html#provinces-matrix", label: "All 18 Provinces Matrix" },
          { href: "ranks.html#rank-matrix", label: "19-Grade Official Post Table" },
          { href: "ranks.html#yanglian-schedule", label: "Yanglian Silver Ledgers" },
          { href: "sources.html#glossary-hub", label: "60-Term Qing Glossary" },
          { href: "sources.html#classic-biblio", label: "10 Classic Monographs" }
        ]
      : [
          { href: "reigns.html#vol-explorer", label: "百卷全目检索器" },
          { href: "reigns.html#institutional-timeline", label: "1636–1905 三十大节点" },
          { href: "architecture.html#sub-bureaus", label: "六部九卿 56 司署" },
          { href: "architecture.html#imperial-workflows", label: "科举与秋审五步链" },
          { href: "architecture.html#provinces-matrix", label: "内地十八省督抚表" },
          { href: "ranks.html#rank-matrix", label: "19 级京外官职全表" },
          { href: "ranks.html#yanglian-schedule", label: "督抚司道养廉实额" },
          { href: "sources.html#glossary-hub", label: "60 词条清制词典" },
          { href: "sources.html#classic-biblio", label: "十部清史经典书目" }
        ];
    row.innerHTML = links
      .map((l) => `<a href="${LAYOUT.buildPageHref(l.href)}" class="quick-jump-pill">${l.label} ↗</a>`)
      .join("");
  }

  function renderHome() {
    renderThreeBodySection();
    renderQuickJumps();
    const grid = document.getElementById("homeGalleryGrid");
    if (!grid) return;
    const pDict = getI18nPage("home");
    grid.innerHTML = pDict.galleryCards
      .map(
        (c) => `
      <a href="${LAYOUT.buildPageHref(c.page + ".html")}" class="gallery-card">
        <img src="${c.img}" alt="${c.title}" class="gallery-card-thumb">
        <div class="gallery-card-body">
          <span class="tag tag-cinnabar" style="align-self:flex-start;">${c.badge}</span>
          <h3 class="gallery-card-title">${c.title}</h3>
          <p class="gallery-card-desc">${c.desc}</p>
        </div>
      </a>`
      )
      .join("");
    LAYOUT.refreshAllPageLinks();
  }

  // =========================================================================
  // Page 1: Reigns, 30-Event Timeline, Clock, 100-Juan Explorer & Catalog Diff
  // =========================================================================
  function renderReignTabs() {
    const reignTabsEl = document.getElementById("reignTabs");
    if (!reignTabsEl) return;
    const S = getStatic();
    const unit = lang() === "en" ? " juan" : "卷";
    reignTabsEl.innerHTML = S.five_reigns
      .map((r) => `<button type="button" class="pill-btn ${r.id === activeReignId ? "active" : ""}" data-reign-tab="${r.id}">${r.reign_zh} (${r.total_vols}${unit})</button>`)
      .join("");
    reignTabsEl.querySelectorAll("[data-reign-tab]").forEach((btn) => {
      btn.addEventListener("click", () => renderReignDetail(btn.getAttribute("data-reign-tab")));
    });
  }

  function renderReignDetail(reignId) {
    activeReignId = reignId;
    const S = getStatic();
    const isEn = lang() === "en";
    const r = S.five_reigns.find((x) => x.id === reignId) || S.five_reigns[0];

    document.querySelectorAll("[data-reign-tab]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-reign-tab") === reignId);
    });
    CHARTS.renderFiveReignsChart("fiveReignsChart", S.five_reigns, reignId, renderReignDetail, lang());
    CHARTS.renderCodificationGantt("codificationGanttChart", S.five_reigns, reignId, renderReignDetail, lang());

    const box = document.getElementById("reignDetailCard");
    if (!box) return;
    box.innerHTML = `
      <div class="tag tag-cinnabar">${isEn ? `${r.finish_reign} (${r.finish_year})` : `${r.finish_reign}（${r.finish_year}年）`}</div>
      <h3 style="margin-top:8px;">${r.title}</h3>
      <p style="font-size:0.9rem;color:var(--ink-muted);margin:0 0 12px;">
        <strong>${isEn ? "Compilation Span: " : "纂修时间："}</strong>${isEn ? `${r.start_reign} (${r.start_year})` : `${r.start_reign}（${r.start_year}年）`} → ${r.finish_reign}<br>
        <strong>${isEn ? "Temporal Scope: " : "记事断限："}</strong>${r.coverage}<br>
        <strong>${isEn ? "Chief Editors: " : "领衔总裁："}</strong>${r.editors}<br>
        <strong>${isEn ? "Physical Format: " : "函册版本："}</strong>${r.format_note || ""}<br>
        <strong>${isEn ? "Structure: " : "编纂体例："}</strong>${r.structure_label}${isEn ? ` (Total <strong>${r.total_vols.toLocaleString()}</strong> juan)` : `（合计 <strong>${r.total_vols.toLocaleString()}</strong> 卷）`}
      </p>
      <p class="prose" style="font-size:0.95rem;">${r.innovation}</p>
      <div class="callout callout-learning learning-only learning-accent">
        <div class="callout-title">${isEn ? "Study Takeaway" : "学习抓重点"}</div>
        ${r.highlight_student}
      </div>
      <div class="callout callout-research research-only research-accent">
        <div class="callout-title">${isEn ? "Research Caveat" : "科研史料提示"}</div>
        ${r.highlight_researcher}
      </div>
    `;
  }

  function renderTimelineFilters() {
    document.querySelectorAll("[data-timeline-track]").forEach((btn) => {
      const tk = btn.getAttribute("data-timeline-track");
      btn.classList.toggle("active", tk === activeTimelineTrack);
      btn.onclick = () => {
        activeTimelineTrack = tk;
        const S = getStatic();
        const visible = tk === "all"
          ? S.institutional_timeline
          : S.institutional_timeline.filter((e) => e.track === tk);
        if (visible.length && !visible.some((e) => e.id === activeTimelineEventId)) {
          activeTimelineEventId = visible[0].id;
        }
        renderTimelineSection(activeTimelineEventId);
      };
    });
  }

  function renderTimelineSection(eventId) {
    const chartEl = document.getElementById("institutionalTimelineChart");
    if (!chartEl) return;
    const S = getStatic();
    const isEn = lang() === "en";
    if (eventId) activeTimelineEventId = eventId;
    const ev = S.institutional_timeline.find((e) => e.id === activeTimelineEventId) || S.institutional_timeline[0];
    activeTimelineEventId = ev.id;

    renderTimelineFilters();
    CHARTS.renderInstitutionalTimeline(
      "institutionalTimelineChart",
      S.institutional_timeline,
      S.five_reigns,
      activeTimelineTrack,
      activeTimelineEventId,
      (pickedId) => renderTimelineSection(pickedId),
      lang()
    );

    const strip = document.getElementById("timelineBrowseStrip");
    if (strip) {
      const vis = activeTimelineTrack === "all"
        ? S.institutional_timeline
        : S.institutional_timeline.filter((e) => e.track === activeTimelineTrack);
      strip.innerHTML = vis
        .map((item) => `<button type="button" class="tl-chip-btn ${item.id === activeTimelineEventId ? "active" : ""}" data-tl-chip="${item.id}">${item.year} ${item.short_label}</button>`)
        .join("");
      strip.querySelectorAll("[data-tl-chip]").forEach((b) => {
        b.addEventListener("click", () => renderTimelineSection(b.getAttribute("data-tl-chip")));
      });
    }

    const box = document.getElementById("timelineEventDetail");
    if (!box) return;
    const trackNames = isEn
      ? { pivot: "Central Pivots", fiscal: "Fiscal & Law", frontier: "Frontier Governance", diplomacy: "Exams & Diplomacy" }
      : { pivot: "中枢政治", fiscal: "财税与法纪", frontier: "边疆治理", diplomacy: "科举与外交" };

    box.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <span class="tag tag-cinnabar">${ev.reign_date} · ${ev.year}</span>
        <span class="tag tag-indigo">${trackNames[ev.track] || ev.track}</span>
        <span class="tag tag-gold">${ev.huidian_ref}</span>
      </div>
      <h4 style="margin:10px 0 8px;font-size:1.12rem;">${ev.title}</h4>
      <div class="callout callout-learning learning-only learning-accent" style="margin-top:8px;">
        <div class="callout-title">${isEn ? "Plain Breakdown" : "制度白话拆解"}</div>
        ${ev.plain_summary}
      </div>
      <div class="callout callout-research research-only research-accent" style="margin-top:8px;">
        <div class="callout-title">${isEn ? "Archival & Institutional Context" : "文献脉络提示"}</div>
        ${ev.research_note}
      </div>
    `;
  }

  function renderAdministrativeCycles(cycleId) {
    const clockEl = document.getElementById("administrativeClockChart");
    if (!clockEl) return;
    const S = getStatic();
    const isEn = lang() === "en";
    const ac = S.administrative_cycles;
    if (cycleId) activeCycleId = cycleId;
    const allCycles = [...ac.annual_clock, ...ac.multi_year_cycles];
    const item = allCycles.find((x) => x.id === activeCycleId) || ac.annual_clock[0];
    activeCycleId = item.id;

    CHARTS.renderAdministrativeClock(
      "administrativeClockChart",
      ac.annual_clock,
      activeCycleId,
      (pickedId) => renderAdministrativeCycles(pickedId),
      lang()
    );

    const multiGrid = document.getElementById("multiYearCycleGrid");
    if (multiGrid) {
      multiGrid.innerHTML = ac.multi_year_cycles
        .map(
          (mc) => `
        <button type="button" class="cycle-mini-card ${mc.id === activeCycleId ? "active" : ""}" data-cycle-card="${mc.id}">
          <span class="tag tag-gold">${mc.period}</span>
          <div style="font-weight:700;font-size:0.94rem;margin:6px 0 3px;color:var(--ink-primary);">${mc.title}</div>
          <div style="font-size:0.8rem;color:var(--ink-muted);">${mc.agency}</div>
        </button>`
        )
        .join("");

      multiGrid.querySelectorAll("[data-cycle-card]").forEach((btn) => {
        btn.addEventListener("click", () => renderAdministrativeCycles(btn.getAttribute("data-cycle-card")));
      });
    }

    const panel = document.getElementById("cycleDetailPanel");
    if (!panel) return;
    const timeBadge = item.month_label || item.period;
    panel.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <span class="tag tag-cinnabar">${timeBadge}</span>
        <span class="tag tag-indigo">${item.agency}</span>
        <span class="tag tag-gold">${item.huidian_ref}</span>
      </div>
      <h4 style="margin:10px 0 8px;font-size:1.12rem;">${item.title}</h4>
      <div class="callout callout-learning learning-only learning-accent" style="margin-top:8px;">
        <div class="callout-title">${isEn ? "How It Operated" : "周期运行规矩"}</div>
        ${item.plain_summary}
      </div>
      <div class="callout callout-research research-only research-accent" style="margin-top:8px;">
        <div class="callout-title">${isEn ? "Huidian Citation Note" : "科研史料备注"}</div>
        ${item.research_note}
      </div>
    `;
  }

  function renderVolumeExplorer() {
    const grid = document.getElementById("volExplorerGrid");
    const tabsEl = document.getElementById("volDeptTabs");
    const countEl = document.getElementById("volCountStatus");
    if (!grid || !tabsEl) return;
    const E = getEncyclopedia();
    const isEn = lang() === "en";
    if (!E || !E.volumes_100) return;

    CHARTS.renderVolumeDistributionBar("volDistChart", E.volumes_100, activeVolGroup, (grp) => {
      activeVolGroup = grp;
      renderVolumeExplorer();
    }, lang());

    const tabList = isEn
      ? [
          { key: "all", label: "All 100 Juan" },
          { key: "pivot", label: "Clan & Secretariat (2)" },
          { key: "libu_p", label: "Personnel (5)" },
          { key: "hubu", label: "Revenue (12)" },
          { key: "libu_r", label: "Rites & Music (39)" },
          { key: "bingbu", label: "War (9)" },
          { key: "xingbu", label: "Justice (2)" },
          { key: "gongbu", label: "Works (8)" },
          { key: "supervision", label: "Lifanyuan/Censors (9)" },
          { key: "palace_banner", label: "Household & Banners (14)" }
        ]
      : [
          { key: "all", label: "全书 100 卷" },
          { key: "pivot", label: "宗人府·内阁 (2)" },
          { key: "libu_p", label: "吏部 (5)" },
          { key: "hubu", label: "户部 (12)" },
          { key: "libu_r", label: "礼部与乐部 (39)" },
          { key: "bingbu", label: "兵部 (9)" },
          { key: "xingbu", label: "刑部 (2)" },
          { key: "gongbu", label: "工部 (8)" },
          { key: "supervision", label: "理藩院·三院寺监 (9)" },
          { key: "palace_banner", label: "内务府与八旗 (14)" }
        ];

    tabsEl.innerHTML = tabList
      .map((t) => `<button type="button" class="pill-btn ${t.key === activeVolGroup ? "active" : ""}" data-vol-grp="${t.key}">${t.label}</button>`)
      .join("");
    tabsEl.querySelectorAll("[data-vol-grp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeVolGroup = btn.getAttribute("data-vol-grp");
        highlightVolNum = 0;
        renderVolumeExplorer();
      });
    });

    const inp = document.getElementById("volSearchInput");
    const q = inp ? inp.value.trim().toLowerCase() : "";
    const filtered = E.volumes_100.filter((v) => {
      if (activeVolGroup !== "all" && v.dept_group !== activeVolGroup) return false;
      if (!q) return true;
      return (
        v.vol_label.toLowerCase().includes(q) ||
        String(v.vol) === q ||
        v.dept_name.toLowerCase().includes(q) ||
        v.topics.toLowerCase().includes(q) ||
        v.summary.toLowerCase().includes(q)
      );
    });

    if (countEl) {
      countEl.textContent = isEn
        ? `Showing ${filtered.length} of 100 statutory juan`
        : `当前展示百卷总目中的 ${filtered.length} 卷（共 100 卷）`;
    }

    grid.innerHTML = filtered
      .map(
        (v) => `
      <article class="vol-item-card ${v.vol === highlightVolNum ? "is-highlighted" : ""}">
        <div class="vol-item-head">
          <span class="tag tag-cinnabar">${v.vol_label}</span>
          <strong style="font-size:0.95rem;">${v.dept_name}</strong>
        </div>
        <div class="vol-item-topics">${v.topics}</div>
        <p class="vol-item-summary">${v.summary}</p>
        <div class="vol-item-gx">${isEn ? "Guangxu Contrast: " : "光绪本对照："}${v.gx_note}</div>
      </article>`
      )
      .join("");
  }

  function renderCatalogTable(query) {
    const tbody = document.getElementById("catalogTableBody");
    if (!tbody) return;
    const S = getStatic();
    const q = (query || "").trim().toLowerCase();
    const rows = S.catalog_comparison.filter((item) => {
      if (!q) return true;
      return (
        item.section.toLowerCase().includes(q) ||
        item.ql_title.toLowerCase().includes(q) ||
        item.gx_title.toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q)
      );
    });

    tbody.innerHTML = rows
      .map(
        (item) => `
      <tr class="${item.shift_type === "shift" ? "row-shift" : ""}">
        <td><strong>${item.section}</strong></td>
        <td><span class="tag tag-indigo">${item.ql_vols}</span><br>${item.ql_title}</td>
        <td><span class="tag ${item.shift_type === "shift" ? "tag-cinnabar" : "tag-indigo"}">${item.gx_vols}</span><br>${item.gx_title}</td>
        <td style="font-size:0.86rem;color:var(--ink-secondary);">${item.note}</td>
      </tr>`
      )
      .join("");
  }

  // =========================================================================
  // Page 2: Architecture — Org Chart, 56 Sub-Bureaus, 4 Workflows, 18 Provinces & Military
  // =========================================================================
  function selectInstitution(instId) {
    activeInstId = instId;
    const S = getStatic();
    const isEn = lang() === "en";
    CHARTS.renderOrgChart("orgChartContainer", instId, selectInstitution, lang());
    const inst = S.institutions.find((x) => x.id === instId) || S.institutions[0];
    const drawer = document.getElementById("institutionInspector");
    if (!drawer) return;
    drawer.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <span class="tag tag-cinnabar">${inst.huidian_vol}</span>
        <span class="tag tag-indigo">${inst.rank}</span>
      </div>
      <h3 style="margin:10px 0 6px;">${inst.name}</h3>
      <p style="font-size:0.86rem;color:var(--ink-muted);margin:0 0 10px;"><strong>${isEn ? "Staffing: " : "人员配置："}</strong>${inst.staffing}</p>
      <div class="inspector-quote">${inst.primary_quote}</div>
      <p class="prose" style="font-size:0.95rem;"><strong>${isEn ? "Plain Summary: " : "大白话职能："}</strong>${inst.plain_summary}</p>
      <div class="callout callout-learning learning-only learning-accent">
        <div class="callout-title">${isEn ? "Curriculum Highlight" : "高中与通史考点"}</div>
        ${inst.exam_tip}
      </div>
      <div class="callout callout-research research-only research-accent">
        <div class="callout-title">${isEn ? "Archival Research Trail" : "科研档案检索线索"}</div>
        ${inst.research_note}
      </div>
    `;
  }

  function renderSubBureaus() {
    const tabsEl = document.getElementById("subBureauTabs");
    const stageEl = document.getElementById("subBureauStage");
    if (!tabsEl || !stageEl) return;
    const E = getEncyclopedia();
    const isEn = lang() === "en";
    if (!E || !E.sub_bureau_groups) return;

    tabsEl.innerHTML = E.sub_bureau_groups
      .map((g) => `<button type="button" class="pill-btn ${g.id === activeSubBureauId ? "active" : ""}" data-sb-tab="${g.id}">${g.name.split(" · ")[0]}</button>`)
      .join("");
    tabsEl.querySelectorAll("[data-sb-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeSubBureauId = btn.getAttribute("data-sb-tab");
        renderSubBureaus();
      });
    });

    const cur = E.sub_bureau_groups.find((g) => g.id === activeSubBureauId) || E.sub_bureau_groups[0];
    stageEl.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0 8px;">
        <span class="tag tag-cinnabar">${cur.total_count_label}</span>
        <span class="tag tag-gold">${cur.huidian_ref}</span>
      </div>
      <p style="font-size:0.93rem;color:var(--ink-secondary);margin:0 0 12px;">${cur.intro}</p>
      <div class="sub-bureau-grid">
        ${cur.bureaus
          .map(
            (b) => `
          <article class="sub-bureau-card">
            <h4>${b.name}</h4>
            <p style="font-size:0.86rem;margin:0 0 6px;color:var(--ink-primary);"><strong>${isEn ? "Mandate: " : "专责职掌："}</strong>${b.role}</p>
            <p style="font-size:0.82rem;margin:0;color:var(--ink-muted);"><strong>${isEn ? "Key Check: " : "制衡玄机："}</strong>${b.highlight}</p>
          </article>`
          )
          .join("")}
      </div>
    `;
  }

  function renderWorkflows(stepIdx) {
    const tabsEl = document.getElementById("workflowTabs");
    const introEl = document.getElementById("workflowIntro");
    const miniGrid = document.getElementById("workflowMiniGrid");
    const detailEl = document.getElementById("workflowStepDetail");
    if (!tabsEl || !detailEl) return;
    const E = getEncyclopedia();
    const isEn = lang() === "en";
    if (!E || !E.workflows) return;

    if (typeof stepIdx === "number") activeWorkflowStep = stepIdx;
    const wf = E.workflows.find((w) => w.id === activeWorkflowId) || E.workflows[0];
    if (activeWorkflowStep < 0 || activeWorkflowStep >= wf.steps.length) activeWorkflowStep = 0;

    tabsEl.innerHTML = E.workflows
      .map((w) => `<button type="button" class="pill-btn ${w.id === wf.id ? "active" : ""}" data-wf-tab="${w.id}">${w.tab}</button>`)
      .join("");
    tabsEl.querySelectorAll("[data-wf-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeWorkflowId = btn.getAttribute("data-wf-tab");
        activeWorkflowStep = 0;
        renderWorkflows(0);
      });
    });

    if (introEl) {
      introEl.innerHTML = `<span class="tag tag-gold" style="margin-right:8px;">${wf.huidian_ref}</span><strong>${wf.title}</strong> · ${wf.summary}`;
    }

    CHARTS.renderWorkflowDiagram("workflowDiagramChart", wf, activeWorkflowStep, (idx) => renderWorkflows(idx), lang());

    if (miniGrid) {
      miniGrid.innerHTML = wf.steps
        .map(
          (st, idx) => `
        <button type="button" class="wf-mini-card ${idx === activeWorkflowStep ? "active" : ""}" data-wf-step="${idx}">
          <span class="tag ${idx === activeWorkflowStep ? "tag-cinnabar" : "tag-indigo"}">${isEn ? `Step ${st.step_no}` : `第 ${st.step_no} 步`}</span>
          <div style="font-weight:700;font-size:0.86rem;margin-top:6px;color:var(--ink-primary);">${st.short_label}</div>
          <div style="font-size:0.75rem;color:var(--ink-muted);margin-top:2px;">${st.actor}</div>
        </button>`
        )
        .join("");
      miniGrid.querySelectorAll("[data-wf-step]").forEach((b) => {
        b.addEventListener("click", () => renderWorkflows(Number(b.getAttribute("data-wf-step"))));
      });
    }

    const st = wf.steps[activeWorkflowStep];
    detailEl.innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;">
        <span class="tag tag-cinnabar">${isEn ? `Stage ${st.step_no} of ${wf.steps.length}` : `第 ${st.step_no} / ${wf.steps.length} 步`}</span>
        <span class="tag tag-indigo">${st.actor}</span>
      </div>
      <h4 style="margin:8px 0 6px;font-size:1.08rem;">${st.title}</h4>
      <div class="callout callout-learning learning-only learning-accent">
        <div class="callout-title">${isEn ? "Operational Rule" : "法定操作步骤"}</div>
        ${st.detail}
      </div>
      <div class="callout callout-research research-only research-accent" style="margin-top:8px;">
        <div class="callout-title">${isEn ? "Archival & Legal Insight" : "制度研究提示"}</div>
        ${st.research_note}
      </div>
    `;
  }

  function renderProvincesAndFrontier() {
    const tabsEl = document.getElementById("provRegionTabs");
    const headEl = document.getElementById("provTableHeadRow");
    const bodyEl = document.getElementById("provTableBody");
    const fSubEl = document.getElementById("frontierSubheading");
    const fGridEl = document.getElementById("frontierPostsGrid");
    if (!tabsEl || !bodyEl) return;
    const E = getEncyclopedia();
    const isEn = lang() === "en";
    if (!E || !E.provinces_18) return;

    const regs = isEn
      ? [
          { key: "all", label: "All 18 Provinces" },
          { key: "north", label: "North & Capital Corridor (4)" },
          { key: "east", label: "Lower Yangzi & Coast (4)" },
          { key: "central", label: "Huguang Basin (2)" },
          { key: "south", label: "Southeast & Lingnan (3)" },
          { key: "west", label: "Northwest & Southwest (5)" }
        ]
      : [
          { key: "all", label: "内地十八省全览" },
          { key: "north", label: "京畿华北 (4)" },
          { key: "east", label: "江南两浙 (4)" },
          { key: "central", label: "湖广两湖 (2)" },
          { key: "south", label: "闽粤桂南疆 (3)" },
          { key: "west", label: "西北与西南 (5)" }
        ];

    tabsEl.innerHTML = regs
      .map((r) => `<button type="button" class="pill-btn ${r.key === activeProvRegion ? "active" : ""}" data-prov-reg="${r.key}">${r.label}</button>`)
      .join("");
    tabsEl.querySelectorAll("[data-prov-reg]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeProvRegion = btn.getAttribute("data-prov-reg");
        highlightProvId = "";
        renderProvincesAndFrontier();
      });
    });

    if (headEl) {
      headEl.innerHTML = isEn
        ? `<th>Province & Seat</th><th>Viceroy (Governor-General)</th><th>Governor Setup</th><th>Treasurers, Judges & Garrisons</th><th>Key Characteristics</th>`
        : `<th>省分与省城</th><th>所属总督（兼辖或单领）</th><th>巡抚建制特点</th><th>藩臬两司暨特种兼差</th><th>政治经济方位特点</th>`;
    }

    const inp = document.getElementById("provSearchInput");
    const q = inp ? inp.value.trim().toLowerCase() : "";
    const filtered = E.provinces_18.filter((p) => {
      if (activeProvRegion !== "all" && p.region !== activeProvRegion) return false;
      if (!q) return true;
      return `${p.name} ${p.capital} ${p.gov_general} ${p.governor_note} ${p.treasurer_judge} ${p.feature}`.toLowerCase().includes(q);
    });

    bodyEl.innerHTML = filtered
      .map(
        (p) => `
      <tr class="${p.id === highlightProvId ? "row-shift" : ""}">
        <td><strong>${p.name}</strong><br><span style="font-size:0.8rem;color:var(--ink-muted);">${p.capital}</span></td>
        <td><span class="tag tag-indigo">${p.gov_general}</span></td>
        <td style="font-size:0.85rem;">${p.governor_note}</td>
        <td style="font-size:0.84rem;color:var(--ink-secondary);">${p.treasurer_judge}</td>
        <td style="font-size:0.84rem;color:var(--ink-muted);">${p.feature}</td>
      </tr>`
      )
      .join("");

    if (fSubEl) {
      fSubEl.textContent = isEn
        ? "Frontier Generals, Ambans, Taiwan (1885) & Specialized Viceroys (8 Entries)"
        : "边疆五大将军、驻藏大臣、晚清台湾行省与漕运河道总督（8 大专署）";
    }
    if (fGridEl && E.frontier_posts) {
      fGridEl.innerHTML = E.frontier_posts
        .map(
          (fp) => `
        <article class="frontier-card">
          <span class="tag tag-celadon">${fp.area}</span>
          <h4 style="margin:7px 0 4px;font-size:0.93rem;">${fp.name}</h4>
          <p style="margin:0;font-size:0.82rem;color:var(--ink-secondary);">${fp.detail}</p>
        </article>`
        )
        .join("");
    }
  }

  function renderMilitarySystem() {
    const container = document.getElementById("militarySplitContainer");
    if (!container) return;
    const E = getEncyclopedia();
    if (!E || !E.military_comparison) return;
    const mc = E.military_comparison;
    const isEn = lang() === "en";

    container.innerHTML = `
      <div class="card" style="background:#FAF6EC;">
        <h4 style="margin:0 0 6px;color:var(--cinnabar-deep);">${mc.banners.title}</h4>
        <p style="font-size:0.86rem;color:var(--ink-secondary);margin:0 0 12px;">${mc.banners.structure_note}</p>
        <div class="table-scroll">
          <table class="huidian-table">
            <thead><tr><th>${isEn ? "Wing" : "左右两翼"}</th><th>${isEn ? "Banner" : "旗色地位"}</th><th>${isEn ? "Beijing Inner Gate" : "京城内门防区"}</th><th>${isEn ? "Duty Note" : "宿卫要略"}</th></tr></thead>
            <tbody>
              ${mc.banners.gates
                .map(
                  (g) => `
                <tr>
                  <td style="font-size:0.8rem;">${g.wing}</td>
                  <td><strong>${g.banner}</strong></td>
                  <td><span class="tag tag-gold">${g.gate}</span></td>
                  <td style="font-size:0.82rem;color:var(--ink-muted);">${g.note}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="card" style="background:#FAF6EC;">
        <h4 style="margin:0 0 6px;color:var(--indigo-official);">${mc.green_standard.title}</h4>
        <p style="font-size:0.86rem;color:var(--ink-secondary);margin:0 0 12px;">${mc.green_standard.structure_note}</p>
        <div class="table-scroll">
          <table class="huidian-table">
            <thead><tr><th>${isEn ? "Rank Grade" : "品级"}</th><th>${isEn ? "Command Tier" : "绿营武职"}</th><th>${isEn ? "Jurisdiction" : "统辖职责"}</th></tr></thead>
            <tbody>
              ${mc.green_standard.ladder
                .map(
                  (l) => `
                <tr>
                  <td><span class="tag tag-indigo">${l.grade}</span></td>
                  <td><strong>${l.post}</strong></td>
                  <td style="font-size:0.83rem;color:var(--ink-secondary);">${l.scope}</td>
                </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // Page 3: Ranks, 19-Grade Matrix, Nobility, Regalia Rules, Yanglian Table
  // =========================================================================
  function renderRankAtlas(filter) {
    activeRankFilter = filter;
    const S = getStatic();
    const zhS = window.HUIDIAN_STATIC_DATA;
    const isEn = lang() === "en";

    document.querySelectorAll("[data-rank-filter]").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-rank-filter") === filter);
    });

    const grid = document.getElementById("rankGrid");
    if (!grid) return;
    let list = S.rank_system;
    if (filter === "civil" || filter === "military") {
      list = S.rank_system.filter((r) => r.rank_num >= 1);
    } else if (filter === "xiezhi") {
      list = S.rank_system.filter((r) => r.rank_num === 0);
    }

    grid.innerHTML = list
      .map((r) => {
        const zhRef = zhS.rank_system.find((zr) => zr.rank_num === r.rank_num);
        const badgeSvg = CHARTS.createRankBadgeSvg(r, filter === "military" ? "military" : "civil", zhRef);
        const birdBeast = r.rank_num === 0
          ? r.civil_bird
          : filter === "military"
            ? `${r.military_beast}${isEn ? " (Military)" : "（武职补服）"}`
            : `${r.civil_bird}${isEn ? " (Civil)" : "（文职补服）"}`;
        const subNote = r.rank_num === 0
          ? r.civil_note
          : filter === "military"
            ? r.military_note
            : r.civil_note;

        return `
        <article class="rank-card">
          <div class="rank-card-top">
            ${badgeSvg}
            <div>
              <span class="tag tag-gold">${r.rank_zh}</span>
              <h4 style="margin:6px 0 2px;font-size:1.05rem;">${birdBeast}</h4>
              <div style="font-size:0.82rem;color:var(--ink-muted);">${isEn ? "Finial: " : "顶戴："}${r.dingdai}</div>
            </div>
          </div>
          <div class="rank-meta-line">${subNote}</div>
          <div class="rank-meta-line">
            <strong>${isEn ? "Representative Posts (a / b):" : "正从代表官职："}</strong><br>${r.posts_1a}<br>${r.posts_1b}
          </div>
          <div class="rank-salary-bar">
            <strong>${isEn ? "Base Salary: " : "《会典》正俸："}</strong>${isEn ? `${r.salary_tael} taels/yr` : `岁支 ${r.salary_tael} 两`}${r.salary_note ? " (" + r.salary_note + ")" : ""}<br>
            <strong>${isEn ? "Typical Yanglian: " : "典型养廉银："}</strong>${r.yanglian_range}
          </div>
        </article>`;
      })
      .join("");
  }

  function renderRankMatrix19() {
    const tabsEl = document.getElementById("rankMatrixTierTabs");
    const headEl = document.getElementById("rankMatrixHeadRow");
    const bodyEl = document.getElementById("rankMatrixBody");
    const nobHeadEl = document.getElementById("nobilitySubheading");
    const nobGridEl = document.getElementById("nobilityGrid");
    if (!tabsEl || !bodyEl) return;
    const E = getEncyclopedia();
    const isEn = lang() === "en";
    if (!E || !E.rank_matrix_19) return;

    const tiers = isEn
      ? [
          { key: "all", label: "All 19 Grades" },
          { key: "high", label: "High Officials (1a–3b)" },
          { key: "mid", label: "Mid-Rank Corps (4a–6b)" },
          { key: "low", label: "Local & Subalterns (7a–Unranked)" }
        ]
      : [
          { key: "all", label: "全部 19 级（正一至未入流）" },
          { key: "high", label: "三品以上堂官督抚 (6)" },
          { key: "mid", label: "四至六品部曹守令 (6)" },
          { key: "low", label: "七至九品及未入流基层官 (7)" }
        ];

    tabsEl.innerHTML = tiers
      .map((t) => `<button type="button" class="pill-btn ${t.key === activeMatrixTier ? "active" : ""}" data-rm-tier="${t.key}">${t.label}</button>`)
      .join("");
    tabsEl.querySelectorAll("[data-rm-tier]").forEach((b) => {
      b.addEventListener("click", () => {
        activeMatrixTier = b.getAttribute("data-rm-tier");
        renderRankMatrix19();
      });
    });

    if (headEl) {
      headEl.innerHTML = isEn
        ? `<th>Grade</th><th>Honorific Patent & Base Pay</th><th>Metropolitan Civil Posts</th><th>Provincial Civil Posts</th><th>Military Posts</th>`
        : `<th>品级</th><th>文职散阶暨法定正俸</th><th>在京文职代表缺</th><th>外省文职代表缺</th><th>满汉武职代表缺</th>`;
    }

    const inp = document.getElementById("rankMatrixSearchInput");
    const q = inp ? inp.value.trim().toLowerCase() : "";
    const filtered = E.rank_matrix_19.filter((r) => {
      if (activeMatrixTier !== "all" && r.tier !== activeMatrixTier) return false;
      if (!q) return true;
      return `${r.grade} ${r.honorific} ${r.civil_capital} ${r.civil_provincial} ${r.military_posts}`.toLowerCase().includes(q);
    });

    bodyEl.innerHTML = filtered
      .map(
        (r) => `
      <tr>
        <td><span class="tag tag-cinnabar">${r.grade}</span></td>
        <td style="font-size:0.84rem;"><strong>${r.honorific}</strong><br><span style="color:var(--indigo-official);font-weight:700;">${r.base_salary_tael} ${isEn ? "taels/yr" : "两/年"}</span></td>
        <td style="font-size:0.83rem;">${r.civil_capital}</td>
        <td style="font-size:0.83rem;">${r.civil_provincial}</td>
        <td style="font-size:0.83rem;color:var(--ink-muted);">${r.military_posts}</td>
      </tr>`
      )
      .join("");

    if (nobHeadEl) {
      nobHeadEl.textContent = isEn
        ? "Imperial Clan Nobility Annual Stipends (Huidian Juan 18 · Silver + Rice)"
        : "《大清会典》卷十八 · 宗室八等爵位法定岁俸对照表（俸银配禄米）";
    }
    if (nobGridEl && E.imperial_nobility) {
      nobGridEl.innerHTML = E.imperial_nobility
        .map(
          (nb) => `
        <article class="frontier-card">
          <span class="tag tag-gold">${nb.rank}</span>
          <div style="font-weight:700;font-size:0.95rem;margin:6px 0 3px;color:var(--cinnabar-deep);">${nb.salary_tael} · ${nb.rice_hu}</div>
          <p style="margin:0;font-size:0.81rem;color:var(--ink-secondary);">${nb.note}</p>
        </article>`
        )
        .join("");
    }
  }

  function renderRegaliaRules() {
    const tabsEl = document.getElementById("regaliaTabs");
    const stageEl = document.getElementById("regaliaStage");
    if (!tabsEl || !stageEl) return;
    const E = getEncyclopedia();
    if (!E || !E.regalia_rules) return;

    tabsEl.innerHTML = E.regalia_rules
      .map((rg) => `<button type="button" class="pill-btn ${rg.id === activeRegaliaTab ? "active" : ""}" data-rg-tab="${rg.id}">${rg.tab}</button>`)
      .join("");
    tabsEl.querySelectorAll("[data-rg-tab]").forEach((b) => {
      b.addEventListener("click", () => {
        activeRegaliaTab = b.getAttribute("data-rg-tab");
        renderRegaliaRules();
      });
    });

    const cur = E.regalia_rules.find((x) => x.id === activeRegaliaTab) || E.regalia_rules[0];
    stageEl.innerHTML = `
      <div style="margin:8px 0 6px;"><span class="tag tag-gold">${cur.huidian_ref}</span></div>
      <h4 style="margin:0 0 10px;font-size:1.08rem;">${cur.title}</h4>
      <div class="regalia-points-grid">
        ${cur.points.map((pt) => `<div class="regalia-point-card" style="font-size:0.88rem;line-height:1.6;">${pt}</div>`).join("")}
      </div>
    `;
  }

  function renderYanglianTable() {
    const headEl = document.getElementById("yanglianHeadRow");
    const bodyEl = document.getElementById("yanglianBody");
    const budgetEl = document.getElementById("magistrateBudgetCard");
    if (!bodyEl) return;
    const E = getEncyclopedia();
    const isEn = lang() === "en";
    if (!E || !E.yanglian_schedule) return;

    if (headEl) {
      headEl.innerHTML = isEn
        ? `<th>Post / Office</th><th>Statutory Rank & Base Pay</th><th>Huidian Shili Yanglian Allotment</th><th>Region</th><th>Policy & Archival Note</th>`
        : `<th>地方官缺名称</th><th>品级暨《会典》正俸</th><th>《会典事例》等文献载养廉银实额</th><th>辖区范围</th><th>制度演进考证备注</th>`;
    }

    bodyEl.innerHTML = E.yanglian_schedule
      .map(
        (yl) => `
      <tr>
        <td><strong>${yl.post}</strong></td>
        <td style="font-size:0.84rem;">${yl.grade}<br><span style="color:var(--ink-muted);">${isEn ? "Base " : "正俸 "}${yl.base_tael}${isEn ? " t." : "两"}</span></td>
        <td><span class="tag tag-cinnabar" style="white-space:normal;">${yl.yanglian_tael}</span></td>
        <td style="font-size:0.83rem;">${yl.region}</td>
        <td style="font-size:0.83rem;color:var(--ink-secondary);">${yl.source_note}</td>
      </tr>`
      )
      .join("");

    if (budgetEl && E.magistrate_budget) {
      const mb = E.magistrate_budget;
      budgetEl.innerHTML = `
        <h4 style="margin:0 0 4px;">${mb.title}</h4>
        <div style="font-size:0.8rem;color:var(--ink-muted);margin-bottom:8px;">${mb.subtitle}</div>
        <p style="font-size:0.9rem;margin:0 0 10px;color:var(--indigo-official);"><strong>${mb.statutory_in}</strong></p>
        <div class="budget-grid">
          ${mb.must_pay_out
            .map(
              (o) => `
            <div style="background:#FAF6EC;padding:11px 13px;border-radius:6px;border:1px solid var(--border-hairline);font-size:0.85rem;">
              <strong style="color:var(--cinnabar-deep);display:block;margin-bottom:4px;">${o.item}</strong>
              ${o.cost}
            </div>`
            )
            .join("")}
        </div>
      `;
    }
  }

  // =========================================================================
  // Page 4: Primary Sources (16), 60-Term Glossary, Bibliography (10) & Guide
  // =========================================================================
  function bindSourceCategoryFilter() {
    document.querySelectorAll("[data-src-cat]").forEach((btn) => {
      const cat = btn.getAttribute("data-src-cat");
      btn.classList.toggle("active", cat === activeSrcCat);
      btn.onclick = () => {
        activeSrcCat = cat;
        const S = getStatic();
        const vis = cat === "all" ? S.primary_sources : S.primary_sources.filter((x) => x.category === cat);
        if (vis.length && !vis.some((x) => x.id === activeSourceId)) {
          activeSourceId = vis[0].id;
        }
        renderSourceTabs();
        renderPrimarySource(activeSourceId);
        bindSourceCategoryFilter();
      };
    });
  }

  function renderSourceTabs() {
    const srcTabs = document.getElementById("sourceTabs");
    if (!srcTabs) return;
    const S = getStatic();
    const isEn = lang() === "en";
    const vis = activeSrcCat === "all" ? S.primary_sources : S.primary_sources.filter((x) => x.category === activeSrcCat);
    srcTabs.innerHTML = vis
      .map((s) => {
        const shortLabel = isEn
          ? s.title.replace(/^Qianlong /, "").replace(/^Guangxu /, "").slice(0, 46)
          : s.title.split("：")[0].replace("《钦定大清会典·", "《").replace("乾隆《钦定大清会典·", "《乾隆").replace("光绪《钦定大清会典·", "《光绪");
        return `<button type="button" class="source-tab-btn ${s.id === activeSourceId ? "active" : ""}" data-source-id="${s.id}">${shortLabel}</button>`;
      })
      .join("");
    srcTabs.querySelectorAll(".source-tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => renderPrimarySource(btn.getAttribute("data-source-id")));
    });
  }

  function renderPrimarySource(sourceId) {
    activeSourceId = sourceId;
    const S = getStatic();
    const isEn = lang() === "en";
    document.querySelectorAll(".source-tab-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-source-id") === sourceId);
    });
    const s = S.primary_sources.find((x) => x.id === sourceId) || S.primary_sources[0];
    const stage = document.getElementById("primarySourceStage");
    if (!stage) return;
    stage.innerHTML = `
      <span class="tag tag-gold">${s.source_ref}</span>
      <h3 style="margin:10px 0 8px;">${s.title}</h3>
      <div class="inspector-quote">${s.original_text.replace(/\n/g, "<br>")}</div>
      <div class="callout callout-learning" style="margin-top:14px;">
        <div class="callout-title">${isEn ? "English Translation & Plain Explanation" : "白话串讲（给高中生与入门读者）"}</div>
        ${s.plain_translation}
      </div>
      <div style="margin:14px 0;">
        <strong style="font-size:0.9rem;">${isEn ? "Key Institutional Terms:" : "核心术语微百科："}</strong>
        <div style="display:grid;gap:8px;margin-top:8px;">
          ${s.glossary.map((g) => `<div style="background:#FAF6EC;padding:8px 12px;border-radius:4px;font-size:0.88rem;"><strong>${g.term}${isEn ? ": " : "："}</strong>${g.desc}</div>`).join("")}
        </div>
      </div>
      <div class="callout callout-research research-only research-accent">
        <div class="callout-title">${isEn ? "Scholarly Value" : "学术研究点评"}</div>
        ${s.research_value}
      </div>
      <div class="citation-box research-only">
        <div style="font-weight:700;margin-bottom:6px;">${isEn ? "One-Click Standard Academic Citations" : "一键复制学术参考文献格式"}</div>
        <div class="citation-row">
          <div><strong>GB/T 7714${isEn ? ": " : "："}</strong><span id="citeGbtText">${s.cite_gbt}</span></div>
          <button type="button" class="btn btn-outline-dark btn-sm" data-copy-target="citeGbtText">${isEn ? "Copy GB/T" : "复制国标"}</button>
        </div>
        <div class="citation-row">
          <div><strong>Chicago${isEn ? ": " : "："}</strong><span id="citeChiText">${s.cite_chicago}</span></div>
          <button type="button" class="btn btn-outline-dark btn-sm" data-copy-target="citeChiText">${isEn ? "Copy Chicago" : "复制 Chicago"}</button>
        </div>
      </div>
    `;

    stage.querySelectorAll("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const text = document.getElementById(btn.getAttribute("data-copy-target")).textContent;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => LAYOUT.showToast(isEn ? "Citation copied to clipboard!" : "引文已复制到剪贴板！")).catch(() => LAYOUT.showToast(text));
        } else {
          LAYOUT.showToast(text);
        }
      });
    });
  }

  function renderGlossaryHub() {
    const tabsEl = document.getElementById("glossaryCatTabs");
    const gridEl = document.getElementById("glossaryGrid");
    const statusEl = document.getElementById("glossaryCountStatus");
    if (!tabsEl || !gridEl) return;
    const E = getEncyclopedia();
    const isEn = lang() === "en";
    if (!E || !E.glossary_terms) return;

    const cats = isEn
      ? [
          { key: "all", label: "All 60 Terms" },
          { key: "pivot", label: "Pivots & Memorials (10)" },
          { key: "exam", label: "Exams & Appointments (10)" },
          { key: "fiscal", label: "Tax & Stipends (10)" },
          { key: "justice", label: "Law & Assizes (10)" },
          { key: "frontier", label: "Frontiers & Banners (10)" },
          { key: "ritual", label: "Dress & Codification (10)" }
        ]
      : [
          { key: "all", label: "全部 60 词条" },
          { key: "pivot", label: "中枢与文书 (10)" },
          { key: "exam", label: "科举与选官 (10)" },
          { key: "fiscal", label: "财税与薪酬 (10)" },
          { key: "justice", label: "司法与秋审 (10)" },
          { key: "frontier", label: "边疆与军制 (10)" },
          { key: "ritual", label: "冠服与体例 (10)" }
        ];

    tabsEl.innerHTML = cats
      .map((c) => `<button type="button" class="pill-btn ${c.key === activeGlossaryCat ? "active" : ""}" data-gl-cat="${c.key}">${c.label}</button>`)
      .join("");
    tabsEl.querySelectorAll("[data-gl-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeGlossaryCat = btn.getAttribute("data-gl-cat");
        highlightTermId = "";
        renderGlossaryHub();
      });
    });

    const inp = document.getElementById("glossarySearchInput");
    const q = inp ? inp.value.trim().toLowerCase() : "";
    const filtered = E.glossary_terms.filter((gt) => {
      if (activeGlossaryCat !== "all" && gt.category !== activeGlossaryCat) return false;
      if (!q) return true;
      return `${gt.term} ${gt.pinyin_en} ${gt.definition} ${gt.huidian_ref}`.toLowerCase().includes(q);
    });

    if (statusEl) {
      statusEl.textContent = isEn
        ? `Showing ${filtered.length} of 60 encyclopedic terms`
        : `当前命中 ${filtered.length} 个词条（全馆词库 60 词）`;
    }

    gridEl.innerHTML = filtered
      .map(
        (gt) => `
      <article class="glossary-card ${gt.id === highlightTermId ? "is-highlighted" : ""}">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <strong style="font-size:1rem;color:var(--cinnabar-deep);">${gt.term}</strong>
          <span class="tag tag-gold">${gt.huidian_ref}</span>
        </div>
        <div style="font-size:0.76rem;color:var(--ink-muted);margin:3px 0 6px;">${gt.pinyin_en}</div>
        <p style="font-size:0.84rem;color:var(--ink-secondary);margin:0 0 8px;line-height:1.55;">${gt.definition}</p>
        <a href="${LAYOUT.buildPageHref(gt.page_link)}" style="font-size:0.79rem;font-weight:700;color:var(--indigo-official);text-decoration:none;">
          ${isEn ? "Open Related Gallery ↗" : "直达对应专题 ↗"}
        </a>
      </article>`
      )
      .join("");
  }

  function renderClassicBibliography() {
    const gridEl = document.getElementById("classicBiblioGrid");
    if (!gridEl) return;
    const E = getEncyclopedia();
    const isEn = lang() === "en";
    if (!E || !E.classic_bibliography) return;

    gridEl.innerHTML = E.classic_bibliography
      .map(
        (bk) => `
      <article class="biblio-card">
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px;">
          <span class="tag tag-indigo">${bk.lang_tag}</span>
          <span class="tag tag-celadon">${bk.topic}</span>
        </div>
        <h4 style="margin:0 0 4px;font-size:0.98rem;">${bk.title}</h4>
        <div style="font-size:0.82rem;font-weight:700;color:var(--cinnabar-deep);margin-bottom:3px;">${bk.author}</div>
        <div style="font-size:0.78rem;color:var(--ink-muted);margin-bottom:7px;">${bk.publisher_year}</div>
        <p style="margin:0;font-size:0.85rem;color:var(--ink-secondary);line-height:1.58;">${bk.annotation}</p>
      </article>`
      )
      .join("");
  }

  function renderResearchGuide() {
    const S = getStatic();
    const isEn = lang() === "en";
    const debatesEl = document.getElementById("academicDebatesGrid");
    if (debatesEl) {
      debatesEl.innerHTML = S.research_guide.debates
        .map(
          (d) => `
        <article class="card">
          <span class="tag tag-indigo">${d.tagline}</span>
          <h4 style="margin:10px 0 8px;">${d.school}</h4>
          <p style="font-size:0.9rem;color:var(--ink-secondary);margin:0 0 10px;">${d.summary}</p>
          <p style="font-size:0.82rem;color:var(--ink-muted);margin:0;"><strong>${isEn ? "Key Reference: " : "代表线索："}</strong>${d.representative}</p>
        </article>`
        )
        .join("");
    }

    const editionsEl = document.getElementById("editionsList");
    if (editionsEl) {
      editionsEl.innerHTML = S.research_guide.editions
        .map((e) => `<li style="margin-bottom:8px;"><strong>${e.name}${isEn ? ": " : "："}</strong>${e.detail}</li>`)
        .join("");
    }

    const dbEl = document.getElementById("databasesGrid");
    if (dbEl) {
      dbEl.innerHTML = S.research_guide.databases
        .map(
          (db) => `
        <article class="card" style="padding:18px;">
          <span class="tag tag-celadon">${db.tag}</span>
          <h4 style="margin:8px 0 6px;font-size:1rem;">${db.name}</h4>
          <p style="font-size:0.86rem;color:var(--ink-secondary);margin:0 0 12px;">${db.desc}</p>
          <a href="${db.url}" target="_blank" rel="noopener noreferrer" class="btn btn-outline-dark btn-sm">${isEn ? "Open Repository ↗" : "前往官方库 ↗"}</a>
        </article>`
        )
        .join("");
    }
  }

  // =========================================================================
  // Page 5: 24-Question Tiered Challenge & Error Review
  // =========================================================================
  function buildQuizPool() {
    const S = getStatic();
    const allQ = S.quiz_questions;
    if (quizTrack === "random10") {
      quizPool = [...allQ].sort(() => Math.random() - 0.5).slice(0, 10);
    } else if (quizTrack === "all") {
      quizPool = [...allQ];
    } else {
      quizPool = allQ.filter((q) => q.track === quizTrack);
    }
    if (!quizPool.length) quizPool = [...allQ];
  }

  function renderQuizTrackBar() {
    const bar = document.getElementById("quizTrackBar");
    if (!bar) return;
    const isEn = lang() === "en";
    const tracks = isEn
      ? [
          { key: "all", label: "Full 24 Questions" },
          { key: "highschool", label: "High School Essentials (8)" },
          { key: "institutions", label: "Six Boards & Provinces (8)" },
          { key: "research", label: "Research & Archives (8)" },
          { key: "random10", label: "Random 10-Q Drill" }
        ]
      : [
          { key: "all", label: "全套 24 题通关" },
          { key: "highschool", label: "高中历史核心 (8 题)" },
          { key: "institutions", label: "六部十八省细制 (8 题)" },
          { key: "research", label: "科研文献与司法 (8 题)" },
          { key: "random10", label: "随机十题快测" }
        ];
    bar.innerHTML = tracks
      .map((t) => `<button type="button" class="pill-btn ${t.key === quizTrack ? "active" : ""}" data-qz-track="${t.key}">${t.label}</button>`)
      .join("");
    bar.querySelectorAll("[data-qz-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        quizTrack = btn.getAttribute("data-qz-track");
        quizIndex = 0;
        quizScore = 0;
        quizAnswered = false;
        quizWrongLog = [];
        buildQuizPool();
        renderQuiz();
      });
    });
  }

  function renderQuiz() {
    const S = getStatic();
    const isEn = lang() === "en";
    renderQuizTrackBar();
    if (!quizPool.length) buildQuizPool();
    // Re-sync localized question objects by ID on language switch
    const localizedPool = quizPool.map((pq) => S.quiz_questions.find((sq) => sq.id === pq.id) || pq);
    const total = localizedPool.length;
    const fill = document.getElementById("quizProgressFill");
    const label = document.getElementById("quizProgressText");
    const body = document.getElementById("quizBody");
    if (!body) return;

    if (quizIndex >= total) {
      if (fill) fill.style.width = "100%";
      if (label) label.textContent = isEn ? `Completed all ${total} questions! Score: ${quizScore} / ${total}` : `完成本轮 ${total} 题挑战！最终成绩：${quizScore} / ${total}`;
      const pct = total > 0 ? quizScore / total : 0;
      const rankTitle = isEn
        ? (pct >= 0.85 ? "Grand Huidian Compiler" : pct >= 0.65 ? "Jinshi Scholar (Master of Statutes)" : pct >= 0.4 ? "Provincial Juren" : "Apprentice Scholar")
        : (pct >= 0.85 ? "会典馆总纂官 · 翰林院侍读学士" : pct >= 0.65 ? "殿试进士 · 谙熟典例成法" : pct >= 0.4 ? "乡试举人 · 初通官制脉络" : "儒学童生 · 建议重温专题展厅");

      const wrongIds = new Set(quizWrongLog);
      const wrongItems = localizedPool.filter((item) => wrongIds.has(item.id));
      const reviewHtml = wrongItems.length
        ? `<div class="quiz-review-grid">
            <h4 style="margin:6px 0 0;color:var(--cinnabar-deep);">${isEn ? `Missed Questions Review (${wrongItems.length})` : `错题复盘卡（共 ${wrongItems.length} 题）`}</h4>
            ${wrongItems
              .map(
                (w) => `
              <div class="quiz-review-card">
                <div style="font-weight:700;font-size:0.93rem;margin-bottom:4px;">${w.question}</div>
                <div style="font-size:0.84rem;color:var(--celadon);margin-bottom:4px;"><strong>${isEn ? "Answer: " : "正确答案："}</strong>${w.options[w.answer]}</div>
                <p style="font-size:0.84rem;color:var(--ink-secondary);margin:0 0 8px;">${w.explanation}</p>
                <a href="${LAYOUT.buildPageHref(w.anchor)}" class="btn btn-outline-dark btn-sm">${isEn ? "Review Relevant Gallery" : "前往展厅复习"}</a>
              </div>`
              )
              .join("")}
          </div>`
        : `<p style="color:var(--celadon);font-weight:700;">${isEn ? "Zero mistakes—flawless archival mastery!" : "本轮零失误全部答对！"}</p>`;

      body.innerHTML = `
        <div class="card-imperial" style="text-align:center;">
          <span class="tag tag-cinnabar">${isEn ? "Assessment Rank Awarded" : "研学结业授衔"}</span>
          <h3 style="margin:12px 0 8px;font-size:1.6rem;">${rankTitle}</h3>
          <p class="prose" style="margin:0 auto 16px;">
            ${isEn
              ? `You answered <strong>${quizScore}</strong> of ${total} questions correctly across Qing codification, administrative workflows, and primary sources.`
              : `你在本轮 ${total} 道测试中答对 <strong>${quizScore}</strong> 题。`}
          </p>
          <button type="button" class="btn btn-primary" id="quizRestartBtn">${isEn ? "Retake Current Track" : "再测一次当前赛道"}</button>
          ${reviewHtml}
        </div>`;
      document.getElementById("quizRestartBtn").addEventListener("click", () => {
        quizIndex = 0;
        quizScore = 0;
        quizAnswered = false;
        quizWrongLog = [];
        buildQuizPool();
        renderQuiz();
      });
      return;
    }

    const q = localizedPool[quizIndex];
    quizAnswered = false;
    if (fill) fill.style.width = Math.round((quizIndex / total) * 100) + "%";
    if (label) {
      label.textContent = isEn
        ? `Question ${quizIndex + 1} / ${total} · Correct: ${quizScore}`
        : `第 ${quizIndex + 1} / ${total} 题 · 当前答对 ${quizScore} 题`;
    }

    body.innerHTML = `
      <span class="tag tag-gold">${q.level}</span>
      <h3 style="margin:10px 0 16px;">${q.question}</h3>
      <div id="quizOptions">
        ${q.options.map((opt, idx) => `<button type="button" class="quiz-option" data-opt-idx="${idx}">${opt}</button>`).join("")}
      </div>
      <div id="quizFeedback"></div>
    `;

    body.querySelectorAll(".quiz-option").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const chosen = Number(btn.getAttribute("data-opt-idx"));
        const isCorrect = chosen === q.answer;
        if (isCorrect) quizScore += 1;
        else quizWrongLog.push(q.id);

        body.querySelectorAll(".quiz-option").forEach((b, idx) => {
          b.disabled = true;
          if (idx === q.answer) b.classList.add("is-correct");
          else if (idx === chosen) b.classList.add("is-wrong");
        });

        const fb = document.getElementById("quizFeedback");
        fb.innerHTML = `
          <div class="sim-verdict">
            <strong style="color:${isCorrect ? "var(--celadon)" : "var(--cinnabar)"};">${isCorrect ? (isEn ? "Correct!" : "回答正确！") : (isEn ? "Not quite." : "本题答错了。")}</strong>
            <p style="margin:6px 0 10px;font-size:0.92rem;">${q.explanation}</p>
            <div style="display:flex;gap:10px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm" id="quizNextBtn">${quizIndex + 1 === total ? (isEn ? "See Final Rank & Review" : "查看授衔成绩与错题") : (isEn ? "Next Question →" : "下一题 →")}</button>
              <a href="${LAYOUT.buildPageHref(q.anchor)}" class="btn btn-outline-dark btn-sm">${isEn ? "Review Relevant Gallery" : "回看对应展厅"}</a>
            </div>
          </div>`;
        document.getElementById("quizNextBtn").addEventListener("click", () => {
          quizIndex += 1;
          renderQuiz();
        });
      });
    });
  }

  // =========================================================================
  // Master Dispatch
  // =========================================================================
  function renderActivePage() {
    const pageId = document.body.getAttribute("data-page") || "home";
    if (pageId === "home") {
      renderHome();
    } else if (pageId === "reigns") {
      renderReignTabs();
      renderReignDetail(activeReignId);
      renderTimelineSection(activeTimelineEventId);
      renderAdministrativeCycles(activeCycleId);
      renderVolumeExplorer();
      const searchEl = document.getElementById("catalogSearchInput");
      renderCatalogTable(searchEl ? searchEl.value : "");
    } else if (pageId === "architecture") {
      selectInstitution(activeInstId);
      renderSubBureaus();
      renderWorkflows(activeWorkflowStep);
      renderProvincesAndFrontier();
      renderMilitarySystem();
    } else if (pageId === "ranks") {
      renderRankAtlas(activeRankFilter);
      CHARTS.renderSalaryChart("salaryComparatorChart", lang());
      renderRankMatrix19();
      renderRegaliaRules();
      renderYanglianTable();
    } else if (pageId === "sources") {
      bindSourceCategoryFilter();
      renderSourceTabs();
      renderPrimarySource(activeSourceId);
      renderGlossaryHub();
      renderClassicBibliography();
      renderResearchGuide();
    } else if (pageId === "quiz") {
      renderQuiz();
    }
    LAYOUT.refreshAllPageLinks();
    LAYOUT.enhanceExpandableVisuals();
  }

  function init() {
    applyInitialUrlParams();
    LAYOUT.initChrome();
    const pageId = document.body.getAttribute("data-page") || "home";

    if (pageId === "reigns") {
      const catalogSearch = document.getElementById("catalogSearchInput");
      if (catalogSearch) catalogSearch.addEventListener("input", (e) => renderCatalogTable(e.target.value));
      const volSearch = document.getElementById("volSearchInput");
      if (volSearch) volSearch.addEventListener("input", () => renderVolumeExplorer());
    } else if (pageId === "architecture") {
      const provSearch = document.getElementById("provSearchInput");
      if (provSearch) provSearch.addEventListener("input", () => renderProvincesAndFrontier());
    } else if (pageId === "ranks") {
      document.querySelectorAll("[data-rank-filter]").forEach((btn) => {
        btn.addEventListener("click", () => renderRankAtlas(btn.getAttribute("data-rank-filter")));
      });
      const matrixSearch = document.getElementById("rankMatrixSearchInput");
      if (matrixSearch) matrixSearch.addEventListener("input", () => renderRankMatrix19());
    } else if (pageId === "sources") {
      const glSearch = document.getElementById("glossarySearchInput");
      if (glSearch) glSearch.addEventListener("input", () => renderGlossaryHub());
    }

    renderActivePage();
    window.HUIDIAN_ON_LANG_CHANGE = () => renderActivePage();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
