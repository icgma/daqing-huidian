// Page-Aware & Bilingual Interactive Controller for 《欽定大清會典》 Multi-Page Portal
(function () {
  "use strict";

  const LAYOUT = window.HUIDIAN_LAYOUT;
  const CHARTS = window.HUIDIAN_CHARTS;

  let activeReignId = "qianlong";
  let activeTimelineTrack = "all";
  let activeTimelineEventId = window.HUIDIAN_STATIC_DATA.institutional_timeline[0].id;
  let activeCycleId = window.HUIDIAN_STATIC_DATA.administrative_cycles.annual_clock[0].id;
  let activeInstId = "neige";
  let activeRankFilter = "civil";
  let activeSourceId = window.HUIDIAN_STATIC_DATA.primary_sources[0].id;
  let quizIndex = 0;
  let quizScore = 0;
  let quizAnswered = false;

  function lang() {
    return LAYOUT.getState().lang;
  }

  function getStatic() {
    return lang() === "en" ? window.HUIDIAN_STATIC_DATA_EN : window.HUIDIAN_STATIC_DATA;
  }

  function getI18nPage(pageId) {
    return window.HUIDIAN_I18N[lang()].pages[pageId];
  }

  // Home Page: Hero KPIs + Pathways + 5 Gallery Exhibition Cards
  function renderHome() {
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

  // Page 1: Reigns & Catalog Diff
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

    const box = document.getElementById("timelineEventDetail");
    if (!box) return;
    const trackNames = isEn
      ? { pivot: "Central Pivots", fiscal: "Fiscal & Audits", frontier: "Frontier Governance", diplomacy: "Exams & Diplomacy" }
      : { pivot: "中枢政治", fiscal: "财税与考课", frontier: "边疆治理", diplomacy: "科举与外交" };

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

  // Page 2: Institution Architecture Inspector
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

  // Page 3: Ranks & Salaries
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

  // Page 4: Primary Sources & Research Guide
  function renderSourceTabs() {
    const srcTabs = document.getElementById("sourceTabs");
    if (!srcTabs) return;
    const S = getStatic();
    const isEn = lang() === "en";
    srcTabs.innerHTML = S.primary_sources
      .map((s, idx) => {
        const shortLabel = isEn
          ? `Doc ${idx + 1}: ${s.title.split(":")[0].replace("Qianlong ", "").replace("Guangxu ", "")}`
          : `典章 ${idx + 1}：${s.title.split("：")[0].replace("《钦定大清会典·", "《").replace("乾隆《钦定大清会典·", "《乾隆").replace("光绪《钦定大清会典·", "《光绪")}`;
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

  // Page 5: Interactive Quiz
  function renderQuiz() {
    const S = getStatic();
    const isEn = lang() === "en";
    const questions = S.quiz_questions;
    const total = questions.length;
    const fill = document.getElementById("quizProgressFill");
    const label = document.getElementById("quizProgressText");
    const body = document.getElementById("quizBody");
    if (!body) return;

    if (quizIndex >= total) {
      if (fill) fill.style.width = "100%";
      if (label) label.textContent = isEn ? `All ${total} questions completed! Score: ${quizScore} / ${total}` : `全部 ${total} 题完成！最终成绩：${quizScore} / ${total}`;
      const rankTitle = isEn
        ? (quizScore >= 7 ? "Hanlin Compiler / Huidian Bureau Editor" : quizScore >= 5 ? "Jinshi Scholar (Master of Statutes)" : quizScore >= 3 ? "Provincial Juren (Solid Foundation)" : "Apprentice Scholar (Review Recommended)")
        : (quizScore >= 7 ? "翰林院编修 / 会典馆纂修官" : quizScore >= 5 ? "进士及第（熟悉典例门径）" : quizScore >= 3 ? "乡试举人（初通官制脉络）" : "童生起步（建议重温重点章节）");

      body.innerHTML = `
        <div class="card-imperial" style="text-align:center;">
          <span class="tag tag-cinnabar">${isEn ? "Assessment Rank Awarded" : "研学结业授衔"}</span>
          <h3 style="margin:12px 0 8px;font-size:1.6rem;">${rankTitle}</h3>
          <p class="prose" style="margin:0 auto 18px;">
            ${isEn
              ? `You answered <strong>${quizScore}</strong> of ${total} questions correctly across Qing codification, bureaucratic hierarchy, and primary-source methodology.`
              : `你在 ${total} 道分层研学测试中答对了 <strong>${quizScore}</strong> 题，同时跨过了《大清会典》体例、官制架构与原典考据三道关卡。`}
          </p>
          <button type="button" class="btn btn-primary" id="quizRestartBtn">${isEn ? "Retake Quiz" : "重新挑战一次"}</button>
        </div>`;
      document.getElementById("quizRestartBtn").addEventListener("click", () => {
        quizIndex = 0;
        quizScore = 0;
        quizAnswered = false;
        renderQuiz();
      });
      return;
    }

    const q = questions[quizIndex];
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
              <button type="button" class="btn btn-primary btn-sm" id="quizNextBtn">${quizIndex + 1 === total ? (isEn ? "See Final Rank" : "查看授衔成绩") : (isEn ? "Next Question →" : "下一题 →")}</button>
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

  function renderActivePage() {
    const pageId = document.body.getAttribute("data-page") || "home";
    if (pageId === "home") {
      renderHome();
    } else if (pageId === "reigns") {
      renderReignTabs();
      renderReignDetail(activeReignId);
      renderTimelineSection(activeTimelineEventId);
      renderAdministrativeCycles(activeCycleId);
      const searchEl = document.getElementById("catalogSearchInput");
      renderCatalogTable(searchEl ? searchEl.value : "");
    } else if (pageId === "architecture") {
      selectInstitution(activeInstId);
    } else if (pageId === "ranks") {
      renderRankAtlas(activeRankFilter);
      CHARTS.renderSalaryChart("salaryComparatorChart", lang());
    } else if (pageId === "sources") {
      renderSourceTabs();
      renderPrimarySource(activeSourceId);
      renderResearchGuide();
    } else if (pageId === "quiz") {
      renderQuiz();
    }
  }

  function init() {
    LAYOUT.initChrome();
    const pageId = document.body.getAttribute("data-page") || "home";

    if (pageId === "reigns") {
      const catalogSearch = document.getElementById("catalogSearchInput");
      if (catalogSearch) {
        catalogSearch.addEventListener("input", (e) => renderCatalogTable(e.target.value));
      }
    } else if (pageId === "ranks") {
      document.querySelectorAll("[data-rank-filter]").forEach((btn) => {
        btn.addEventListener("click", () => renderRankAtlas(btn.getAttribute("data-rank-filter")));
      });
    }

    renderActivePage();
    window.HUIDIAN_ON_LANG_CHANGE = () => renderActivePage();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
