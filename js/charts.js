// Bilingual Interactive SVG Charts & Illustrations Renderer for 《欽定大清會典》 Multi-Page Portal
// Zero external dependencies — renders crisp responsive SVGs straight from verified data.
(function (global) {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";

  function el(tag, attrs, text) {
    const node = document.createElementNS(NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => node.setAttribute(k, attrs[k]));
    }
    if (text !== undefined && text !== null) {
      node.textContent = String(text);
    }
    return node;
  }

  function showTooltip(evt, html) {
    const tip = document.getElementById("svgTooltip");
    if (!tip) return;
    tip.innerHTML = html;
    tip.style.display = "block";
    const x = Math.min(evt.clientX + 14, window.innerWidth - 300);
    const y = Math.min(evt.clientY + 14, window.innerHeight - 130);
    tip.style.left = Math.max(8, x) + "px";
    tip.style.top = Math.max(8, y) + "px";
  }

  function hideTooltip() {
    const tip = document.getElementById("svgTooltip");
    if (tip) tip.style.display = "none";
  }

  // 1. Five Reigns Stacked Volume Chart
  function renderFiveReignsChart(containerId, reigns, activeId, onSelect, lang) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = "";
    const isEn = lang === "en";

    const W = 640, H = 315;
    const pad = { top: 38, right: 24, bottom: 54, left: 58 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const maxTotal = 1700;

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "chart-svg",
      role: "img",
      "aria-label": isEn ? "Five Qing Editions Volume Comparison" : "五朝大清会典卷数演变柱状图"
    });

    [0, 400, 800, 1200, 1600].forEach((val) => {
      const y = pad.top + plotH - (val / maxTotal) * plotH;
      svg.appendChild(el("line", { x1: pad.left, x2: W - pad.right, y1: y, y2: y, stroke: "#E4DCC8", "stroke-dasharray": val === 0 ? "" : "3,3" }));
      svg.appendChild(el("text", { x: pad.left - 8, y: y + 4, "text-anchor": "end", fill: "#5A6470", "font-size": "11" }, val));
    });
    svg.appendChild(el("text", { x: pad.left, y: 18, fill: "#5A6470", "font-size": "10.8", "font-weight": "600" },
      isEn ? "Volumes (Statutes + Shili + Tu)" : "卷数（正典 + 则例/事例 + 会典图）"));

    const legendItems = isEn
      ? [
          { label: "Statutes", color: "#254656" },
          { label: "Zeli / Shili", color: "#9E2A22" },
          { label: "Illustrations", color: "#B58338" }
        ]
      : [
          { label: "正典卷数", color: "#254656" },
          { label: "则例 / 事例卷数", color: "#9E2A22" },
          { label: "会典图卷数", color: "#B58338" }
        ];

    legendItems.forEach((lg, idx) => {
      const lx = W - 280 + idx * 92;
      svg.appendChild(el("rect", { x: lx, y: 8, width: 11, height: 11, rx: 2, fill: lg.color }));
      svg.appendChild(el("text", { x: lx + 15, y: 18, fill: "#39424C", "font-size": "10.8" }, lg.label));
    });

    const barWidth = 54;
    const step = plotW / reigns.length;

    reigns.forEach((r, i) => {
      const cx = pad.left + step * i + step / 2;
      const x = cx - barWidth / 2;
      const isActive = r.id === activeId;

      const g = el("g", { style: "cursor:pointer;" });
      if (isActive) {
        g.appendChild(el("rect", {
          x: x - 6, y: pad.top - 4, width: barWidth + 12, height: plotH + 8,
          rx: 6, fill: "rgba(158, 42, 34, 0.07)", stroke: "#9E2A22", "stroke-width": "1.2", "stroke-dasharray": "4,2"
        }));
      }

      let curY = pad.top + plotH;
      [
        { val: r.vol_dian, color: "#254656" },
        { val: r.vol_li, color: "#9E2A22" },
        { val: r.vol_tu, color: "#B58338" }
      ].forEach((seg) => {
        if (seg.val <= 0) return;
        const h = Math.max(2, (seg.val / maxTotal) * plotH);
        curY -= h;
        g.appendChild(el("rect", { x: x, y: curY, width: barWidth, height: h, fill: seg.color, rx: 1.5 }));
      });

      g.appendChild(el("text", {
        x: cx, y: curY - 7, "text-anchor": "middle", fill: isActive ? "#9E2A22" : "#1C232B",
        "font-size": "11.5", "font-weight": "700"
      }, r.total_vols + (isEn ? " juan" : " 卷")));

      g.appendChild(el("text", {
        x: cx, y: pad.top + plotH + 18, "text-anchor": "middle",
        fill: isActive ? "#9E2A22" : "#1C232B", "font-size": "12", "font-weight": isActive ? "700" : "600"
      }, r.reign_zh));

      g.appendChild(el("text", {
        x: cx, y: pad.top + plotH + 34, "text-anchor": "middle", fill: "#5A6470", "font-size": "10.5"
      }, isEn ? `${r.finish_year}` : `${r.finish_year}年`));

      g.addEventListener("click", () => onSelect(r.id));
      g.addEventListener("mousemove", (evt) => {
        const msg = isEn
          ? `<strong>${r.title}</strong><br>Statutes ${r.vol_dian} · Precedents ${r.vol_li} · Plates ${r.vol_tu}<br>${r.structure_label}`
          : `<strong>${r.title}</strong><br>正典 ${r.vol_dian} 卷 · 则例/事例 ${r.vol_li} 卷 · 图 ${r.vol_tu} 卷<br>${r.structure_label}`;
        showTooltip(evt, msg);
      });
      g.addEventListener("mouseleave", hideTooltip);
      svg.appendChild(g);
    });

    container.appendChild(svg);
  }

  // 2. Interactive Institution Architecture SVG
  function renderOrgChart(containerId, activeId, onSelect, lang) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = "";
    const isEn = lang === "en";

    const W = 680, H = 470;
    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "chart-svg",
      role: "img",
      "aria-label": isEn ? "Qing Imperial & Provincial Architecture Diagram" : "大清会典中央与地方职官运行架构图"
    });

    const bands = [
      { y: 12, h: 66, label: isEn ? "Imperial Crown" : "最高皇权", fill: "rgba(181,131,56,0.10)" },
      { y: 92, h: 82, label: isEn ? "Dual Pivot" : "中枢二元", fill: "rgba(158,42,34,0.06)" },
      { y: 188, h: 152, label: isEn ? "Six Boards & Courts" : "六部院寺监", fill: "rgba(37,70,86,0.06)" },
      { y: 356, h: 100, label: isEn ? "18 Provinces" : "十八省地方", fill: "rgba(45,106,91,0.07)" }
    ];
    bands.forEach((b) => {
      svg.appendChild(el("rect", { x: 8, y: b.y, width: W - 16, height: b.h, rx: 6, fill: b.fill }));
      svg.appendChild(el("text", { x: 18, y: b.y + 16, fill: "#5A6470", "font-size": "10", "font-weight": "700" }, b.label));
    });

    const lines = [
      [340, 68, 215, 108],
      [340, 68, 465, 108],
      [340, 68, 100, 108],
      [340, 68, 590, 108],
      [215, 162, 340, 204],
      [465, 162, 340, 204],
      [340, 326, 220, 372],
      [340, 326, 460, 372]
    ];
    lines.forEach(([x1, y1, x2, y2]) => {
      svg.appendChild(el("line", { x1, y1, x2, y2, stroke: "#B8AE99", "stroke-width": "1.5" }));
    });

    const nodes = isEn
      ? [
          { id: "emperor", x: 245, y: 20, w: 190, h: 48, title: "The Emperor", sub: "Final Rescripts & Vermilion Notes" },
          { id: "zongrenfu", x: 26, y: 108, w: 118, h: 52, title: "Imperial Clan (J.1)", sub: "Yudie Genealogy" },
          { id: "neige", x: 154, y: 108, w: 132, h: 52, title: "Grand Secretariat", sub: "Public Tiben Drafts" },
          { id: "junjichu", x: 394, y: 108, w: 136, h: 52, title: "Grand Council", sub: "Secret Zouzhe & Letters" },
          { id: "neiwufu", x: 540, y: 108, w: 120, h: 52, title: "Imperial Household", sub: "Palace & Textiles" },

          { id: "libu_personnel", x: 24, y: 204, w: 98, h: 52, title: "Personnel", sub: "Ranks & Avoidance" },
          { id: "hubu", x: 130, y: 204, w: 98, h: 52, title: "Revenue", sub: "Tax, Grain & Audit" },
          { id: "libu_rites", x: 236, y: 204, w: 98, h: 52, title: "Rites", sub: "Exams & Protocol" },
          { id: "bingbu", x: 342, y: 204, w: 98, h: 52, title: "War", sub: "Relay & Garrisons" },
          { id: "xingbu", x: 448, y: 204, w: 98, h: 52, title: "Justice", sub: "Capital Reviews" },
          { id: "gongbu", x: 554, y: 204, w: 102, h: 52, title: "Works", sub: "Dikes & Workshops" },

          { id: "lifanyuan", x: 76, y: 274, w: 158, h: 52, title: "Lifanyuan", sub: "Mongol, Tibet & Xinjiang" },
          { id: "duchayuan", x: 250, y: 274, w: 184, h: 52, title: "Censorate & Transmission", sub: "Audits & Tiben Gate" },
          { id: "zongliyamen", x: 450, y: 274, w: 182, h: 52, title: "Zongli Yamen (1861)", sub: "Treaties & Telegraphy" },

          { id: "dufu", x: 102, y: 374, w: 222, h: 62, title: "Gov.-Gen. & Governors", sub: "Regional Civil & Military Rule" },
          { id: "fannie", x: 350, y: 374, w: 238, h: 62, title: "Treasurers, Judges & Prefects", sub: "Finance, Justice & Prefectures" }
        ]
      : [
          { id: "emperor", x: 265, y: 20, w: 150, h: 48, title: "皇帝（乾纲独断）", sub: "批红与朱批裁决" },
          { id: "zongrenfu", x: 30, y: 108, w: 112, h: 52, title: "宗人府（卷一）", sub: "皇族属籍《玉牒》" },
          { id: "neige", x: 154, y: 108, w: 126, h: 52, title: "内阁（卷二）", sub: "公开题本票拟" },
          { id: "junjichu", x: 398, y: 108, w: 132, h: 52, title: "办理军机处", sub: "秘密奏折与廷寄" },
          { id: "neiwufu", x: 542, y: 108, w: 118, h: 52, title: "内务府", sub: "宫禁皇室总管" },

          { id: "libu_personnel", x: 24, y: 204, w: 98, h: 52, title: "吏部", sub: "铨选回避考课" },
          { id: "hubu", x: 130, y: 204, w: 98, h: 52, title: "户部", sub: "田赋户口奏销" },
          { id: "libu_rites", x: 236, y: 204, w: 98, h: 52, title: "礼部", sub: "朝仪科举冠服" },
          { id: "bingbu", x: 342, y: 204, w: 98, h: 52, title: "兵部", sub: "武选驿传营制" },
          { id: "xingbu", x: 448, y: 204, w: 98, h: 52, title: "刑部", sub: "刑律三法司核" },
          { id: "gongbu", x: 554, y: 204, w: 102, h: 52, title: "工部", sub: "河工营缮织造" },

          { id: "lifanyuan", x: 86, y: 274, w: 150, h: 52, title: "理藩院", sub: "蒙藏新疆边疆政教" },
          { id: "duchayuan", x: 256, y: 274, w: 174, h: 52, title: "都察院·通政司·大理寺", sub: "纠察百官与题本转呈" },
          { id: "zongliyamen", x: 450, y: 274, w: 174, h: 52, title: "总理各国事务衙门", sub: "晚清增设·条约与电奏" },

          { id: "dufu", x: 112, y: 374, w: 206, h: 62, title: "总督 / 巡抚（封疆大吏）", sub: "统辖一省或数省军政民事" },
          { id: "fannie", x: 356, y: 374, w: 222, h: 62, title: "布政使·按察使·道府州县", sub: "藩司掌钱粮，臬司主刑名" }
        ];

    nodes.forEach((n) => {
      const g = el("g", { class: "org-node-btn" + (n.id === activeId ? " active" : ""), "data-inst-id": n.id });
      const fill = n.id === "junjichu" || n.id === "emperor" ? "#FFF7F3" : "#FDFBF6";
      const stroke = n.id === "zongliyamen" ? "#254656" : "#C9BEAA";
      g.appendChild(el("rect", {
        class: "node-box",
        x: n.x, y: n.y, width: n.w, height: n.h, rx: 5,
        fill: fill, stroke: stroke, "stroke-width": "1.2"
      }));
      g.appendChild(el("text", {
        class: "node-title", x: n.x + n.w / 2, y: n.y + 22,
        "text-anchor": "middle", fill: "#1C232B", "font-size": isEn ? "11.2" : "12", "font-weight": "700"
      }, n.title));
      g.appendChild(el("text", {
        class: "node-sub", x: n.x + n.w / 2, y: n.y + 39,
        "text-anchor": "middle", fill: "#5A6470", "font-size": isEn ? "9.2" : "9.8"
      }, n.sub));

      g.addEventListener("click", () => onSelect(n.id));
      svg.appendChild(g);
    });

    container.appendChild(svg);
  }

  // 4. Rank Badge Heraldic SVG (Keeps authentic Qing Chinese motif on the textile square)
  function createRankBadgeSvg(item, category, zhRefItem) {
    const isXiezhi = item.rank_num === 0;
    const isMil = category === "military" && !isXiezhi;
    const ref = zhRefItem || item;
    const emblemLabel = isXiezhi ? "獬豸" : (isMil ? ref.military_beast : ref.civil_bird);
    const bgTone = isXiezhi ? "#1C4940" : (isMil ? "#4B2220" : "#1D3447");
    const accent = item.dingdai_color || "#C89B3C";

    return `
      <svg viewBox="0 0 80 80" class="buzi-svg-wrap" aria-label="${item.rank_zh} ${isXiezhi ? item.civil_bird : (isMil ? item.military_beast : item.civil_bird)}">
        <rect x="4" y="14" width="72" height="62" rx="4" fill="${bgTone}" stroke="#C89B3C" stroke-width="2.2"/>
        <rect x="8" y="18" width="64" height="54" rx="2" fill="none" stroke="rgba(229,193,109,0.55)" stroke-width="1" stroke-dasharray="3,2"/>
        <path d="M10 64 Q20 56 30 64 T50 64 T70 64 L70 71 L10 71 Z" fill="rgba(215,179,106,0.28)"/>
        <circle cx="40" cy="43" r="15" fill="rgba(253,251,246,0.12)" stroke="#E4BE74" stroke-width="1"/>
        <text x="40" y="48" text-anchor="middle" fill="#FDFBF6" font-family="Noto Serif SC, SimSun, serif" font-size="${emblemLabel.length > 2 ? 12 : 16}" font-weight="700">${emblemLabel}</text>
        <circle cx="40" cy="11" r="7.5" fill="${accent}" stroke="#D4AF37" stroke-width="2"/>
        <circle cx="38" cy="9" r="2" fill="rgba(255,255,255,0.6)"/>
      </svg>`;
  }

  // 5. Salary vs Yanglian Comparator SVG
  function renderSalaryChart(containerId, lang) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = "";
    const isEn = lang === "en";

    const rows = isEn
      ? [
          { label: "1b Gov.-Gen.", base: 180, yanglian: 15000, ylText: "Yanglian ~13k–20k taels" },
          { label: "2b Governor", base: 155, yanglian: 12000, ylText: "Yanglian ~10k–15k taels" },
          { label: "2b Treasurer", base: 155, yanglian: 7500, ylText: "Yanglian ~6k–9k taels" },
          { label: "4a Prefect", base: 105, yanglian: 2400, ylText: "Yanglian ~800–4,000 taels" },
          { label: "7a Magistrate", base: 45, yanglian: 1000, ylText: "Yanglian ~400–2,000 taels" }
        ]
      : [
          { label: "一品总督（例）", base: 180, yanglian: 15000, ylText: "养廉银约 1.3万–2万两" },
          { label: "二品巡抚（例）", base: 155, yanglian: 12000, ylText: "养廉银约 1万–1.5万两" },
          { label: "从二品布政使", base: 155, yanglian: 7500, ylText: "养廉银约 6,000–9,000两" },
          { label: "正四品知府", base: 105, yanglian: 2400, ylText: "养廉银约 800–4,000两" },
          { label: "正七品知县", base: 45, yanglian: 1000, ylText: "养廉银约 400–2,000两" }
        ];

    const W = 640, H = 260;
    const pad = { top: 28, right: isEn ? 210 : 175, bottom: 26, left: 118 };
    const plotW = W - pad.left - pad.right;
    const maxVal = 16000;
    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "chart-svg",
      role: "img",
      "aria-label": isEn ? "Base Salary vs. Yanglian Stipends" : "清代正俸银与养廉银悬殊对比图"
    });

    svg.appendChild(el("text", { x: pad.left, y: 16, fill: "#5A6470", "font-size": "10.5" },
      isEn ? "Silver taels / year (Base Salary in blue vs. Yanglian Stipend in gold)"
           : "单位：两白银/年（蓝色=《会典》正俸银，金色=雍正后养廉银典型值）"));

    rows.forEach((r, i) => {
      const y = pad.top + 14 + i * 44;
      svg.appendChild(el("text", { x: pad.left - 8, y: y + 14, "text-anchor": "end", fill: "#1C232B", "font-size": "11", "font-weight": "600" }, r.label));
      const ylW = Math.max(8, (r.yanglian / maxVal) * plotW);
      const baseW = Math.max(3, (r.base / maxVal) * plotW);

      svg.appendChild(el("rect", { x: pad.left, y: y, width: ylW, height: 14, rx: 2, fill: "#B58338" }));
      svg.appendChild(el("rect", { x: pad.left, y: y + 16, width: baseW, height: 9, rx: 1.5, fill: "#254656" }));

      const tagText = isEn ? `Base ${r.base} | ${r.ylText}` : `正俸 ${r.base} 两 | ${r.ylText}`;
      svg.appendChild(el("text", { x: pad.left + ylW + 8, y: y + 12, fill: "#39424C", "font-size": "10.2" }, tagText));
    });

    container.appendChild(svg);
  }

  // 6. Five-Reign Codification Windows vs. Historical Coverage Gantt (1636-1899)
  function renderCodificationGantt(containerId, reigns, activeId, onSelect, lang) {
    const container = document.getElementById(containerId);
    if (!container || !reigns || !reigns.length) return;
    container.innerHTML = "";
    const isEn = lang === "en";

    const W = 840, H = 290;
    const pad = { top: 48, right: 24, bottom: 34, left: isEn ? 98 : 88 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const minY = 1630, maxY = 1906;
    const xFor = (yr) => pad.left + ((yr - minY) / (maxY - minY)) * plotW;

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "chart-svg",
      role: "img",
      "aria-label": isEn ? "Five Editions Codification vs. Coverage Gantt Chart" : "五朝大清会典修纂工期与记事断限甘特图"
    });

    // Legend Row
    svg.appendChild(el("rect", { x: pad.left, y: 8, width: 12, height: 11, rx: 2, fill: "rgba(37,70,86,0.24)", stroke: "#254656", "stroke-width": "1.2" }));
    svg.appendChild(el("text", { x: pad.left + 16, y: 17, fill: "#254656", "font-size": "10.5", "font-weight": "700" },
      isEn ? "Historical Coverage Span" : "记事断限区间（收史起止）"));

    const lx2 = pad.left + (isEn ? 175 : 190);
    svg.appendChild(el("rect", { x: lx2, y: 8, width: 12, height: 11, rx: 2, fill: "#9E2A22" }));
    svg.appendChild(el("text", { x: lx2 + 16, y: 17, fill: "#9E2A22", "font-size": "10.5", "font-weight": "700" },
      isEn ? "Compilation Window" : "修典馆编纂工期（开修—告成）"));

    const lx3 = lx2 + (isEn ? 155 : 210);
    svg.appendChild(el("rect", { x: lx3, y: 8, width: 12, height: 11, rx: 2, fill: "rgba(181,131,56,0.28)", stroke: "#B58338", "stroke-dasharray": "2,2", "stroke-width": "1.2" }));
    svg.appendChild(el("text", { x: lx3 + 16, y: 17, fill: "#825818", "font-size": "10.5", "font-weight": "700" },
      isEn ? "Lifanyuan Extended Cutoff (1762)" : "乾隆本理藩院破例延至 1762 年"));

    // Reign Backdrops
    const eraBands = [
      { s: 1636, e: 1661, label: isEn ? "CD–SZ" : "崇德顺治", fill: "rgba(181,131,56,0.05)" },
      { s: 1661, e: 1722, label: isEn ? "Kangxi" : "康熙朝", fill: "rgba(37,70,86,0.04)" },
      { s: 1722, e: 1735, label: isEn ? "YZ" : "雍正", fill: "rgba(181,131,56,0.06)" },
      { s: 1735, e: 1795, label: isEn ? "Qianlong" : "乾隆朝", fill: "rgba(158,42,34,0.04)" },
      { s: 1795, e: 1820, label: isEn ? "Jiaqing" : "嘉庆朝", fill: "rgba(37,70,86,0.04)" },
      { s: 1820, e: 1875, label: isEn ? "DG–TZ" : "道咸同", fill: "rgba(181,131,56,0.05)" },
      { s: 1875, e: 1905, label: isEn ? "Guangxu" : "光绪朝", fill: "rgba(45,106,91,0.05)" }
    ];
    eraBands.forEach((b) => {
      const bx = xFor(b.s), bw = xFor(b.e) - bx;
      svg.appendChild(el("rect", { x: bx, y: pad.top - 16, width: bw, height: plotH + 16, fill: b.fill }));
      svg.appendChild(el("text", { x: bx + bw / 2, y: pad.top - 4, "text-anchor": "middle", fill: "#6C747E", "font-size": "9.2", "font-weight": "600" }, b.label));
    });

    // Bottom X Ticks
    [1640, 1680, 1720, 1760, 1800, 1840, 1880, 1900].forEach((yr) => {
      const x = xFor(yr);
      svg.appendChild(el("line", { x1: x, x2: x, y1: pad.top, y2: pad.top + plotH, stroke: "#E6DFCE", "stroke-dasharray": "3,3" }));
      svg.appendChild(el("text", { x: x, y: pad.top + plotH + 18, "text-anchor": "middle", fill: "#5A6470", "font-size": "10.2" }, `${yr}`));
    });

    const rowH = plotH / reigns.length;
    reigns.forEach((r, idx) => {
      const ry = pad.top + idx * rowH;
      const isActive = r.id === activeId;
      const g = el("g", { style: "cursor:pointer;" });

      if (isActive) {
        g.appendChild(el("rect", {
          x: 6, y: ry + 2, width: W - 12, height: rowH - 4, rx: 5,
          fill: "rgba(158,42,34,0.06)", stroke: "#9E2A22", "stroke-width": "1.1", "stroke-dasharray": "4,2"
        }));
      }

      g.appendChild(el("text", {
        x: pad.left - 10, y: ry + rowH / 2 + 4, "text-anchor": "end",
        fill: isActive ? "#9E2A22" : "#1C232B", "font-size": "11.5", "font-weight": isActive ? "700" : "600"
      }, r.reign_zh));

      const xCov1 = xFor(r.coverage_start);
      const xCov2 = xFor(r.coverage_end);
      g.appendChild(el("rect", {
        x: xCov1, y: ry + 7, width: Math.max(6, xCov2 - xCov1), height: 13, rx: 3,
        fill: "rgba(37,70,86,0.26)", stroke: "#254656", "stroke-width": "1.2"
      }));

      if (r.coverage_ext_end) {
        const xExt = xFor(r.coverage_ext_end);
        g.appendChild(el("rect", {
          x: xCov2, y: ry + 7, width: Math.max(5, xExt - xCov2), height: 13, rx: 2,
          fill: "rgba(181,131,56,0.34)", stroke: "#B58338", "stroke-dasharray": "2,2", "stroke-width": "1.2"
        }));
      }

      const xEdit1 = xFor(r.start_year);
      const xEdit2 = xFor(r.finish_year);
      g.appendChild(el("rect", {
        x: xEdit1, y: ry + 23, width: Math.max(8, xEdit2 - xEdit1), height: 10, rx: 2,
        fill: isActive ? "#9E2A22" : "#B2483F"
      }));

      const rightEnd = Math.max(xCov2, xEdit2, r.coverage_ext_end ? xFor(r.coverage_ext_end) : 0);
      const spanTxt = isEn
        ? `Cov. ${r.coverage_start}–${r.coverage_ext_end || r.coverage_end} | Edit ${r.start_year}–${r.finish_year}`
        : `记事 ${r.coverage_start}–${r.coverage_ext_end || r.coverage_end} · 修典 ${r.start_year}–${r.finish_year}`;
      if (r.coverage_start >= 1755) {
        g.appendChild(el("text", { x: xCov1 - 8, y: ry + 24, "text-anchor": "end", fill: "#39424C", "font-size": "9.8", "font-weight": "600" }, spanTxt));
      } else {
        g.appendChild(el("text", { x: rightEnd + 8, y: ry + 24, "text-anchor": "start", fill: "#39424C", "font-size": "9.8", "font-weight": "600" }, spanTxt));
      }

      g.addEventListener("click", () => onSelect(r.id));
      g.addEventListener("mousemove", (evt) => {
        const dur = r.finish_year - r.start_year;
        const msg = isEn
          ? `<strong>${r.title}</strong><br>Coverage: ${r.coverage}<br>Edited: ${r.start_year}–${r.finish_year} (${dur} yrs)`
          : `<strong>${r.title}</strong><br>记事断限：${r.coverage}<br>修纂工期：${r.start_year}–${r.finish_year} 年（历时 ${dur} 年）`;
        showTooltip(evt, msg);
      });
      g.addEventListener("mouseleave", hideTooltip);
      svg.appendChild(g);
    });

    container.appendChild(svg);
  }

  // 7. Cross-Reign Multi-Track Institutional Timeline (1636-1905, 30+ milestones with collision-free labels)
  function renderInstitutionalTimeline(containerId, events, reigns, activeTrack, activeEventId, onSelectEvent, lang) {
    const container = document.getElementById(containerId);
    if (!container || !events || !events.length) return;
    container.innerHTML = "";
    const isEn = lang === "en";

    const W = 980, H = 350;
    const pad = { top: 46, right: 34, bottom: 40, left: isEn ? 112 : 94 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;
    const minY = 1628, maxY = 1916;
    const xFor = (yr) => pad.left + ((yr - minY) / (maxY - minY)) * plotW;

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "chart-svg",
      role: "img",
      "aria-label": isEn ? "Cross-Reign Daqing Huidian Institutional Timeline" : "大清会典跨朝代制度演进多轨大事年表"
    });

    // Edition Completion Vertical Milestones
    (reigns || []).forEach((r) => {
      const mx = xFor(r.finish_year);
      svg.appendChild(el("line", { x1: mx, x2: mx, y1: pad.top - 10, y2: pad.top + plotH, stroke: "#C9BEAA", "stroke-dasharray": "4,3", "stroke-width": "1.1" }));
      svg.appendChild(el("text", { x: mx, y: pad.top - 18, "text-anchor": "middle", fill: "#7A5B21", "font-size": "9.4", "font-weight": "700" },
        isEn ? `${r.reign_zh} (${r.finish_year})` : `${r.reign_zh.replace("朝", "")}典 ${r.finish_year}`));
    });

    // Bottom X Year Axis
    [1640, 1680, 1720, 1760, 1800, 1840, 1880, 1905].forEach((yr) => {
      const tx = xFor(yr);
      svg.appendChild(el("text", { x: tx, y: pad.top + plotH + 23, "text-anchor": "middle", fill: "#5A6470", "font-size": "10.2" }, `${yr}`));
    });

    const lanes = [
      { key: "pivot", label: isEn ? "Central Pivots" : "中枢政治", color: "#9E2A22" },
      { key: "fiscal", label: isEn ? "Fiscal & Law" : "财税与法纪", color: "#254656" },
      { key: "frontier", label: isEn ? "Frontier" : "边疆治理", color: "#2D6A5B" },
      { key: "diplomacy", label: isEn ? "Exams & Dip." : "科举与外交", color: "#B58338" }
    ];
    const laneH = plotH / lanes.length;

    lanes.forEach((ln, idx) => {
      const cy = pad.top + idx * laneH + laneH / 2;
      const dimmed = activeTrack !== "all" && activeTrack !== ln.key;
      svg.appendChild(el("rect", {
        x: pad.left, y: pad.top + idx * laneH + 3, width: plotW, height: laneH - 6, rx: 4,
        fill: idx % 2 === 0 ? "rgba(255,255,255,0.45)" : "rgba(235,227,210,0.38)",
        opacity: dimmed ? "0.4" : "1"
      }));
      svg.appendChild(el("line", {
        x1: pad.left + 8, x2: W - pad.right - 8, y1: cy, y2: cy,
        stroke: ln.color, "stroke-width": "1.6", "stroke-opacity": dimmed ? "0.18" : "0.42"
      }));
      svg.appendChild(el("text", {
        x: pad.left - 10, y: cy + 4, "text-anchor": "end", fill: dimmed ? "#9AA3AC" : ln.color,
        "font-size": "11", "font-weight": "700"
      }, ln.label));
    });

    // Track last labeled X per lane (top & bottom half slots) to prevent collisions
    const laneLabelXs = {
      pivot: { top: -999, bottom: -999 },
      fiscal: { top: -999, bottom: -999 },
      frontier: { top: -999, bottom: -999 },
      diplomacy: { top: -999, bottom: -999 }
    };

    // Draw inactive nodes first, then active node on top
    const ordered = events
      .filter((ev) => activeTrack === "all" || activeTrack === ev.track)
      .sort((a, b) => (a.id === activeEventId ? 1 : b.id === activeEventId ? -1 : a.year - b.year));

    let activeEventObj = null;

    ordered.forEach((ev) => {
      const laneIdx = lanes.findIndex((l) => l.key === ev.track);
      if (laneIdx < 0) return;
      const ln = lanes[laneIdx];
      const cx = xFor(ev.year);
      const cy = pad.top + laneIdx * laneH + laneH / 2;
      const isActive = ev.id === activeEventId;
      if (isActive) activeEventObj = { ev, ln, cx, cy };

      const g = el("g", { style: "cursor:pointer;", "data-timeline-event": ev.id });
      if (isActive) {
        g.appendChild(el("circle", { cx: cx, cy: cy, r: 10.5, fill: "rgba(158,42,34,0.16)", stroke: ln.color, "stroke-width": "1.6" }));
      }
      g.appendChild(el("circle", {
        cx: cx, cy: cy, r: isActive ? 6.5 : 4.8, fill: isActive ? ln.color : "#FDFBF6",
        stroke: ln.color, "stroke-width": "2"
      }));

      // Decide inline label placement without overlaps
      if (!isActive) {
        const slot = ev.label_offset === "bottom" ? "bottom" : "top";
        const minGap = activeTrack === "all" ? 86 : 64;
        if (cx - laneLabelXs[ev.track][slot] >= minGap) {
          laneLabelXs[ev.track][slot] = cx;
          let textAnchor = "middle";
          if (cx < pad.left + 44) textAnchor = "start";
          else if (cx > W - pad.right - 44) textAnchor = "end";
          const ly = slot === "bottom" ? cy + 18 : cy - 12;
          g.appendChild(el("text", {
            x: cx, y: ly, "text-anchor": textAnchor,
            fill: "#39424C", "font-size": "9.1", "font-weight": "600"
          }, `${ev.year} ${ev.short_label}`));
        }
      }

      g.addEventListener("click", () => onSelectEvent(ev.id));
      g.addEventListener("mousemove", (evt) => {
        const msg = `<strong>${ev.reign_date}（${ev.year}）</strong><br>${ev.title}`;
        showTooltip(evt, msg);
      });
      g.addEventListener("mouseleave", hideTooltip);
      svg.appendChild(g);
    });

    // Always draw active event pill label last on highest layer so it never hides behind anything
    if (activeEventObj) {
      const { ev, ln, cx, cy } = activeEventObj;
      const lbl = `${ev.year} · ${ev.short_label}`;
      const approxW = Math.max(76, lbl.length * (isEn ? 6.1 : 8.6) + 16);
      const pillX = Math.max(pad.left + 2, Math.min(W - pad.right - approxW - 2, cx - approxW / 2));
      const slotTop = cy - 30 >= pad.top;
      const pillY = slotTop ? cy - 29 : cy + 12;

      svg.appendChild(el("rect", {
        x: pillX, y: pillY, width: approxW, height: 18, rx: 9,
        fill: ln.color, stroke: "#FDFBF6", "stroke-width": "1.2"
      }));
      svg.appendChild(el("text", {
        x: pillX + approxW / 2, y: pillY + 12.2, "text-anchor": "middle",
        fill: "#FDFBF6", "font-size": "9.6", "font-weight": "700"
      }, lbl));
    }

    container.appendChild(svg);
  }

  // 8. Imperial Annual Administrative Clock SVG (12 Lunar Months)
  function renderAdministrativeClock(containerId, annualItems, activeId, onSelect, lang) {
    const container = document.getElementById(containerId);
    if (!container || !annualItems || !annualItems.length) return;
    container.innerHTML = "";
    const isEn = lang === "en";

    const W = 420, H = 420, cx = 210, cy = 210;
    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "chart-svg",
      role: "img",
      "aria-label": isEn ? "Qing Empire Annual Administrative Clock" : "大清会典全年十二月周期性政务时钟"
    });

    svg.appendChild(el("circle", { cx: cx, cy: cy, r: 184, fill: "rgba(253,251,246,0.7)", stroke: "#D6CEC0", "stroke-width": "1.2" }));
    svg.appendChild(el("circle", { cx: cx, cy: cy, r: 132, fill: "none", stroke: "#254656", "stroke-width": "1.8", "stroke-opacity": "0.35" }));
    svg.appendChild(el("circle", { cx: cx, cy: cy, r: 66, fill: "#FAF6EC", stroke: "#B58338", "stroke-width": "1.6" }));

    const seasons = isEn
      ? [{ deg: 30, txt: "Spring" }, { deg: 90, txt: "Summer" }, { deg: 180, txt: "Autumn" }, { deg: 300, txt: "Winter" }]
      : [{ deg: 30, txt: "春令" }, { deg: 90, txt: "夏令" }, { deg: 180, txt: "秋令" }, { deg: 300, txt: "冬令" }];
    seasons.forEach((s) => {
      const rad = ((s.deg - 90) * Math.PI) / 180;
      svg.appendChild(el("text", {
        x: cx + Math.cos(rad) * 84, y: cy + Math.sin(rad) * 84 + 3,
        "text-anchor": "middle", fill: "#9A9080", "font-size": "9.5", "font-weight": "700"
      }, s.txt));
    });

    const zhMonths = ["正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "十一月", "腊月"];
    for (let m = 1; m <= 12; m++) {
      const rad = (((m - 1) * 30 - 90) * Math.PI) / 180;
      const x1 = cx + Math.cos(rad) * 127;
      const y1 = cy + Math.sin(rad) * 127;
      const x2 = cx + Math.cos(rad) * 140;
      const y2 = cy + Math.sin(rad) * 140;
      svg.appendChild(el("line", { x1: x1, y1: y1, x2: x2, y2: y2, stroke: "#B8AE99", "stroke-width": "1.2" }));

      const tx = cx + Math.cos(rad) * 161;
      const ty = cy + Math.sin(rad) * 161 + 4;
      svg.appendChild(el("text", {
        x: tx, y: ty, "text-anchor": "middle", fill: "#5A6470", "font-size": "10.2", "font-weight": "600"
      }, isEn ? `M${m}` : zhMonths[m - 1]));
    }

    const shortClockTags = isEn
      ? { cyc_m1_kaiyin: "Unseal", cyc_m2_huishi: "Met. Exam", cyc_m5_zouxiao: "Zouxiao", cyc_m6_reshen: "Reshen", cyc_m8_xiangshi: "Prov. Exam", cyc_m10_qiushen: "Assizes", cyc_m12_fengyin: "Seal Recess" }
      : { cyc_m1_kaiyin: "开印", cyc_m2_huishi: "会试大祀", cyc_m5_zouxiao: "户部奏销", cyc_m6_reshen: "盛夏热审", cyc_m8_xiangshi: "仲秋乡试", cyc_m10_qiushen: "秋审朝审", cyc_m12_fengyin: "封印休沐" };

    const activeNode = annualItems.find((a) => a.id === activeId);
    svg.appendChild(el("text", { x: cx, y: cy - 8, "text-anchor": "middle", fill: "#9E2A22", "font-size": "12", "font-weight": "700" },
      activeNode ? activeNode.month_label : (isEn ? "Multi-Yr" : "多年大比")));
    svg.appendChild(el("text", { x: cx, y: cy + 11, "text-anchor": "middle", fill: "#1C232B", "font-size": "10.8", "font-weight": "600" },
      activeNode ? shortClockTags[activeNode.id] : (isEn ? "Statutory Cycle" : "周期定制")));

    annualItems.forEach((item) => {
      const rad = (((item.month - 1) * 30 - 90) * Math.PI) / 180;
      const nx = cx + Math.cos(rad) * 132;
      const ny = cy + Math.sin(rad) * 132;
      const isActive = item.id === activeId;
      const g = el("g", { style: "cursor:pointer;", "data-clock-node": item.id });

      if (isActive) {
        g.appendChild(el("circle", { cx: nx, cy: ny, r: 14.5, fill: "rgba(158,42,34,0.16)", stroke: "#9E2A22", "stroke-width": "1.5" }));
      }
      g.appendChild(el("circle", {
        cx: nx, cy: ny, r: isActive ? 9 : 7,
        fill: isActive ? "#9E2A22" : "#254656", stroke: "#FDFBF6", "stroke-width": "2"
      }));

      const cos = Math.cos(rad), sin = Math.sin(rad);
      const lx = cx + cos * (isEn ? 105 : 108);
      const ly = cy + sin * (isEn ? 105 : 108) + 3;
      const tAnchor = cos > 0.3 ? "end" : (cos < -0.3 ? "start" : "middle");
      g.appendChild(el("text", {
        x: cos > 0.3 ? nx - 12 : (cos < -0.3 ? nx + 12 : lx),
        y: Math.abs(cos) <= 0.3 ? (sin < 0 ? ny + 22 : ny - 16) : ly,
        "text-anchor": tAnchor,
        fill: isActive ? "#9E2A22" : "#254656",
        "font-size": isActive ? "10.5" : "9.5",
        "font-weight": "700"
      }, shortClockTags[item.id]));

      g.addEventListener("click", () => onSelect(item.id));
      g.addEventListener("mousemove", (evt) => {
        showTooltip(evt, `<strong>${item.month_label}</strong><br>${item.title}`);
      });
      g.addEventListener("mouseleave", hideTooltip);
      svg.appendChild(g);
    });

    container.appendChild(svg);
  }

  // 9. 100-Juan Proportional Distribution Bar (Interactive Filter for Volume Explorer)
  function renderVolumeDistributionBar(containerId, volumes, activeGroup, onSelectGroup, lang) {
    const container = document.getElementById(containerId);
    if (!container || !volumes || !volumes.length) return;
    container.innerHTML = "";
    const isEn = lang === "en";

    const groups = [
      { key: "pivot", label: isEn ? "Crown & Pivot (2)" : "宗人府·内阁(2)", color: "#7B1E18" },
      { key: "libu_p", label: isEn ? "Personnel (5)" : "吏部(5)", color: "#9E2A22" },
      { key: "hubu", label: isEn ? "Revenue (12)" : "户部(12)", color: "#254656" },
      { key: "libu_r", label: isEn ? "Rites & Music (39)" : "礼乐二部(39)", color: "#B58338" },
      { key: "bingbu", label: isEn ? "War (9)" : "兵部(9)", color: "#395D6E" },
      { key: "xingbu", label: isEn ? "Justice (2)" : "刑部(2)", color: "#6F3E37" },
      { key: "gongbu", label: isEn ? "Works (8)" : "工部(8)", color: "#2D6A5B" },
      { key: "supervision", label: isEn ? "Colonial/Sup. (9)" : "理藩·三院寺监(9)", color: "#526370" },
      { key: "palace_banner", label: isEn ? "Palace & Banners (14)" : "内务府·八旗(14)", color: "#7A5B21" }
    ];

    const W = 880, H = 96;
    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "chart-svg",
      role: "img",
      "aria-label": isEn ? "Qianlong 100-Juan Share by Ministry Group" : "乾隆大清会典百卷分部比例图"
    });

    svg.appendChild(el("text", { x: 14, y: 18, fill: "#5A6470", "font-size": "10.6", "font-weight": "700" },
      isEn ? "Share of 100 Statutory Juan (Click any block to filter the index below)" : "乾隆《钦定大清会典》百卷比例分布（点击任一色块筛选下方目录）"));

    const barX = 14, barW = W - 28, barY = 28, barH = 34;
    let curX = barX;

    groups.forEach((grp) => {
      const count = volumes.filter((v) => v.dept_group === grp.key).length;
      if (!count) return;
      const segW = (count / 100) * barW;
      const isSelected = activeGroup === grp.key;
      const dimmed = activeGroup !== "all" && !isSelected;

      const g = el("g", { style: "cursor:pointer;" });
      g.appendChild(el("rect", {
        x: curX, y: barY, width: Math.max(8, segW - 1.5), height: barH, rx: 3,
        fill: grp.color, opacity: dimmed ? "0.35" : "1",
        stroke: isSelected ? "#1C232B" : "#FDFBF6", "stroke-width": isSelected ? "2.2" : "1"
      }));

      if (segW >= 46) {
        g.appendChild(el("text", {
          x: curX + segW / 2, y: barY + 21, "text-anchor": "middle",
          fill: "#FDFBF6", "font-size": "10.4", "font-weight": "700"
        }, count + (isEn ? " j." : "卷")));
      }

      if (segW >= 54) {
        g.appendChild(el("text", {
          x: curX + segW / 2, y: barY + barH + 17, "text-anchor": "middle",
          fill: isSelected ? "#9E2A22" : "#39424C", "font-size": "9.4", "font-weight": "600"
        }, grp.label.replace(/\s*\(\d+\)$/, "").replace(/\(\d+\)$/, "")));
      }

      g.addEventListener("click", () => onSelectGroup(isSelected ? "all" : grp.key));
      g.addEventListener("mousemove", (evt) => {
        showTooltip(evt, `<strong>${grp.label}</strong><br>${isEn ? `${count} of 100 juan (${count}%)` : `占正典百卷中 ${count} 卷（${count}%）`}`);
      });
      g.addEventListener("mouseleave", hideTooltip);
      svg.appendChild(g);
      curX += segW;
    });

    container.appendChild(svg);
  }

  // 10. Five-Stage Interactive Institutional Workflow Diagram
  function renderWorkflowDiagram(containerId, workflow, activeStepIdx, onSelectStep, lang) {
    const container = document.getElementById(containerId);
    if (!container || !workflow || !workflow.steps) return;
    container.innerHTML = "";
    const isEn = lang === "en";

    const W = 900, H = 178;
    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "chart-svg",
      role: "img",
      "aria-label": workflow.title
    });

    const defs = el("defs");
    const marker = el("marker", { id: "wfArrowHead", viewBox: "0 0 10 10", refX: "8", refY: "5", markerWidth: "6", markerHeight: "6", orient: "auto-start-reverse" });
    marker.appendChild(el("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "#9E2A22" }));
    defs.appendChild(marker);
    svg.appendChild(defs);

    const n = workflow.steps.length;
    const marginX = 16;
    const gap = 22;
    const cardW = (W - marginX * 2 - gap * (n - 1)) / n;
    const cardH = 126;
    const topY = 26;

    workflow.steps.forEach((st, idx) => {
      const x = marginX + idx * (cardW + gap);
      const isActive = idx === activeStepIdx;
      const g = el("g", { style: "cursor:pointer;", "data-workflow-step": idx });

      if (idx < n - 1) {
        const ax1 = x + cardW + 2;
        const ax2 = x + cardW + gap - 3;
        const ay = topY + cardH / 2;
        svg.appendChild(el("line", {
          x1: ax1, y1: ay, x2: ax2, y2: ay,
          stroke: "#9E2A22", "stroke-width": "2", "marker-end": "url(#wfArrowHead)"
        }));
      }

      g.appendChild(el("rect", {
        x: x, y: topY, width: cardW, height: cardH, rx: 7,
        fill: isActive ? "#FFF6F0" : "#FDFBF6",
        stroke: isActive ? "#9E2A22" : "#CFC5B2",
        "stroke-width": isActive ? "2.4" : "1.2"
      }));

      g.appendChild(el("rect", {
        x: x + 10, y: topY + 10, width: isEn ? 56 : 54, height: 18, rx: 9,
        fill: isActive ? "#9E2A22" : "#254656"
      }));
      g.appendChild(el("text", {
        x: x + 10 + (isEn ? 28 : 27), y: topY + 22.5, "text-anchor": "middle",
        fill: "#FDFBF6", "font-size": "9.4", "font-weight": "700"
      }, isEn ? `Step ${st.step_no}` : `第 ${st.step_no} 步`));

      const words = st.short_label.split(" · ");
      const line1 = words[0] || st.short_label;
      const line2 = words[1] || "";

      g.appendChild(el("text", {
        x: x + cardW / 2, y: topY + 55, "text-anchor": "middle",
        fill: "#1C232B", "font-size": isEn ? "11.2" : "12.4", "font-weight": "700"
      }, line1));

      if (line2) {
        g.appendChild(el("text", {
          x: x + cardW / 2, y: topY + 75, "text-anchor": "middle",
          fill: isActive ? "#9E2A22" : "#39424C", "font-size": isEn ? "10.1" : "10.8", "font-weight": "600"
        }, line2));
      }

      const actorClip = st.actor.length > (isEn ? 24 : 14) ? st.actor.slice(0, isEn ? 23 : 13) + "…" : st.actor;
      g.appendChild(el("text", {
        x: x + cardW / 2, y: topY + 106, "text-anchor": "middle",
        fill: "#6C7680", "font-size": "9.2"
      }, actorClip));

      g.addEventListener("click", () => onSelectStep(idx));
      g.addEventListener("mousemove", (evt) => {
        showTooltip(evt, `<strong>${st.title}</strong><br>${st.actor}`);
      });
      g.addEventListener("mouseleave", hideTooltip);
      svg.appendChild(g);
    });

    container.appendChild(svg);
  }

  function formatQlYearZh(q) {
    const d = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
    if (q === 1) return "乾隆元年";
    if (q < 10) return "乾隆" + d[q] + "年";
    if (q === 10) return "乾隆十年";
    if (q < 20) return "乾隆十" + d[q % 10] + "年";
    const tens = Math.floor(q / 10);
    const ones = q % 10;
    return "乾隆" + d[tens] + "十" + (ones ? d[ones] : "") + "年";
  }

  function bindSvgAction(node, ariaLabel, handler) {
    node.setAttribute("tabindex", "0");
    node.setAttribute("role", "button");
    if (ariaLabel) node.setAttribute("aria-label", ariaLabel);
    node.addEventListener("click", handler);
    node.addEventListener("keydown", (evt) => {
      if (evt.key === "Enter" || evt.key === " ") {
        evt.preventDefault();
        handler();
      }
    });
  }

  // 11. Qianlong 60-Year x 9-Topic Chronicle Matrix Heatmap
  function renderChronicleHeatmap(containerId, data, lang, activeYear, activeTopic, onSelectCell) {
    const container = document.getElementById(containerId);
    if (!container || !data || !data.year_topic_matrix) return;
    container.innerHTML = "";
    const isEn = lang === "en";

    const W = 1060, H = 358;
    const padL = 172, padR = 54, padT = 32;
    const gridW = W - padL - padR;
    const nYears = data.year_totals.length;
    const nTopics = data.topics.length;
    const cellW = gridW / nYears;
    const rowH = 24;
    const gridH = nTopics * rowH;

    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "chart-svg",
      role: "img",
      "aria-label": isEn
        ? "Qianlong 60-Year by 9-Topic Chronicle Heatmap"
        : "乾隆六十年九大主题史事密度热力图"
    });

    svg.appendChild(el("text", { x: padL, y: 17, fill: "#5A6470", "font-size": "10.6", "font-weight": "700" },
      isEn
        ? "Click or press Enter on any cell, year bar, or theme label to filter the index below"
        : "点击（或键盘聚焦回车）任意年份×主题色块、底部年柱或左侧主题名，即时筛选下方史事索引"
    ));

    const rowMax = data.topics.map((_, ti) => {
      let mx = 1;
      for (let yi = 0; yi < nYears; yi++) {
        if (data.year_topic_matrix[yi][ti] > mx) mx = data.year_topic_matrix[yi][ti];
      }
      return mx;
    });

    if (activeYear >= 1 && activeYear <= nYears) {
      svg.appendChild(el("rect", {
        x: padL + (activeYear - 1) * cellW - 1,
        y: padT - 3,
        width: cellW + 2,
        height: gridH + 54,
        rx: 2,
        fill: "rgba(158,42,34,0.08)",
        stroke: "#9E2A22",
        "stroke-width": "1.2",
        "stroke-dasharray": "3 2"
      }));
    }

    data.topics.forEach((topic, ti) => {
      const ry = padT + ti * rowH;
      const isTopicActive = activeTopic === ti;
      const topicName = isEn ? topic.name_en : topic.name_zh;

      const labelBtn = el("g", { style: "cursor:pointer;" });
      labelBtn.appendChild(el("rect", {
        x: 6, y: ry + 2, width: padL - 14, height: rowH - 4, rx: 4,
        fill: isTopicActive ? "#F9EFE4" : "transparent",
        stroke: isTopicActive ? topic.color : "transparent",
        "stroke-width": "1.2"
      }));
      labelBtn.appendChild(el("circle", { cx: 16, cy: ry + rowH / 2, r: 4.5, fill: topic.color }));
      labelBtn.appendChild(el("text", {
        x: 26, y: ry + rowH / 2 + 4,
        fill: isTopicActive ? "#9E2A22" : "#1C232B",
        "font-size": isEn ? "10.3" : "11.2",
        "font-weight": isTopicActive ? "700" : "600"
      }, topicName));
      bindSvgAction(labelBtn, `${topicName} (${topic.primary_count})`, () => onSelectCell(0, isTopicActive ? -1 : ti));
      labelBtn.addEventListener("mousemove", (evt) => {
        showTooltip(evt, `<strong>${topicName}</strong><br>${topic.primary_count} ${isEn ? "primary" : "条主类"} · ${topic.multi_count} ${isEn ? "multi-tag hits" : "条全关联"}`);
      });
      labelBtn.addEventListener("mouseleave", hideTooltip);
      svg.appendChild(labelBtn);

      for (let yi = 0; yi < nYears; yi++) {
        const val = data.year_topic_matrix[yi][ti];
        const qYear = yi + 1;
        const gYear = (data.year_gregorian_spans && data.year_gregorian_spans[yi]) || (1735 + qYear);
        const cx = padL + yi * cellW;
        const isCellActive = activeYear === qYear && activeTopic === ti;
        const dimmed = (activeTopic >= 0 && activeTopic !== ti) || (activeYear > 0 && activeYear !== qYear);
        const ttl = isEn
          ? `QL ${qYear} (${gYear}) · ${topic.name_en}`
          : `${formatQlYearZh(qYear)}（${gYear}）· ${topic.name_zh}`;

        const cellG = el("g", { style: "cursor:pointer;" });
        cellG.appendChild(el("rect", {
          x: cx + 1,
          y: ry + 2,
          width: Math.max(4, cellW - 2),
          height: rowH - 4,
          rx: 2,
          fill: val === 0 ? "#F4EFE3" : topic.color,
          opacity: val === 0 ? (dimmed ? "0.45" : "0.85") : (dimmed ? "0.24" : (0.24 + 0.76 * (val / rowMax[ti])).toFixed(2)),
          stroke: isCellActive ? "#1C232B" : "none",
          "stroke-width": isCellActive ? "1.8" : "0"
        }));
        bindSvgAction(cellG, `${ttl}: ${val}`, () => {
          if (isCellActive) onSelectCell(0, -1);
          else onSelectCell(qYear, ti);
        });
        cellG.addEventListener("mousemove", (evt) => {
          showTooltip(evt, `<strong>${ttl}</strong><br>${val} ${isEn ? "entries in category" : "条史事（当年总计 " + data.year_totals[yi] + " 条）"}`);
        });
        cellG.addEventListener("mouseleave", hideTooltip);
        svg.appendChild(cellG);
      }

      svg.appendChild(el("text", {
        x: padL + gridW + 8,
        y: ry + rowH / 2 + 4,
        fill: isTopicActive ? "#9E2A22" : "#5A6470",
        "font-size": "10.2",
        "font-weight": "700"
      }, String(topic.primary_count)));
    });

    const barTop = padT + gridH + 14;
    const barMaxH = 38;
    const maxYearTotal = Math.max(...data.year_totals, 1);

    svg.appendChild(el("text", {
      x: padL - 10, y: barTop + barMaxH - 8,
      "text-anchor": "end", fill: "#5A6470", "font-size": "9.8", "font-weight": "700"
    }, isEn ? "Year Total" : "逐年总条数"));

    data.year_totals.forEach((tot, yi) => {
      const qYear = yi + 1;
      const gYear = (data.year_gregorian_spans && data.year_gregorian_spans[yi]) || (1735 + qYear);
      const cx = padL + yi * cellW;
      const bh = Math.max(3, (tot / maxYearTotal) * barMaxH);
      const isYr = activeYear === qYear;
      const yrLabel = isEn ? `QL ${qYear} (${gYear})` : `${formatQlYearZh(qYear)}（${gYear}）`;

      const bg = el("g", { style: "cursor:pointer;" });
      bg.appendChild(el("rect", {
        x: cx + 1.5,
        y: barTop + barMaxH - bh,
        width: Math.max(3, cellW - 3),
        height: bh,
        rx: 1.5,
        fill: isYr ? "#9E2A22" : "#254656",
        opacity: activeYear > 0 && !isYr ? "0.42" : "0.88"
      }));
      bindSvgAction(bg, `${yrLabel}: ${tot}`, () => onSelectCell(isYr ? 0 : qYear, activeTopic));
      bg.addEventListener("mousemove", (evt) => {
        showTooltip(evt, `<strong>${yrLabel}</strong><br>${tot} ${isEn ? "indexed entries" : "条编年史事"}`);
      });
      bg.addEventListener("mouseleave", hideTooltip);
      svg.appendChild(bg);

      if (qYear === 1 || qYear % 10 === 0) {
        const tickZh = qYear === 1 ? "元年" : formatQlYearZh(qYear).replace("乾隆", "");
        svg.appendChild(el("text", {
          x: cx + cellW / 2,
          y: barTop + barMaxH + 16,
          "text-anchor": "middle",
          fill: isYr ? "#9E2A22" : "#39424C",
          "font-size": "9.6",
          "font-weight": "700"
        }, isEn ? `'${String(gYear).slice(2)} (Q${qYear})` : `${gYear} (${tickZh})`));
      }
    });

    container.appendChild(svg);
  }

  // 12. Dual-Panel Geographic Distribution Chart (18 Inner Provinces + 8 Maritime/Frontier Zones)
  function renderChronicleGeoChart(containerId, data, lang, activeRegion, onSelectRegion) {
    const container = document.getElementById(containerId);
    if (!container || !data || !data.regions) return;
    container.innerHTML = "";
    const isEn = lang === "en";

    const innerList = data.regions
      .map((r, idx) => ({ ...r, idx }))
      .filter((r) => r.group === "inner")
      .sort((a, b) => b.count - a.count);
    const frontierList = data.regions
      .map((r, idx) => ({ ...r, idx }))
      .filter((r) => r.group === "frontier")
      .sort((a, b) => b.count - a.count);

    const W = 620, H = 438;
    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "chart-svg",
      role: "img",
      "aria-label": isEn ? "Provincial, Maritime & Frontier Event Distribution" : "十八省与边疆海疆外事分布图"
    });

    const maxInner = Math.max(...innerList.map((r) => r.count), 1);
    const maxFrontier = Math.max(...frontierList.map((r) => r.count), 1);

    svg.appendChild(el("text", { x: 14, y: 20, fill: "#254656", "font-size": "11.2", "font-weight": "700" },
      isEn ? "18 Inner Provinces (Click to filter)" : "内地十八省涉及频次（点击筛选）"));
    svg.appendChild(el("text", { x: 326, y: 20, fill: "#9E2A22", "font-size": "11.2", "font-weight": "700" },
      isEn ? "Frontiers, Maritime & Foreign (Click)" : "边疆、海疆与外藩涉外（点击筛选）"));

    innerList.forEach((reg, i) => {
      const y = 34 + i * 21.5;
      const bw = Math.max(4, (reg.count / maxInner) * 175);
      const isAct = activeRegion === reg.idx;
      const dim = activeRegion >= 0 && !isAct;
      const rName = isEn ? reg.name_en : reg.name_zh;
      const g = el("g", { style: "cursor:pointer;" });
      g.appendChild(el("text", {
        x: 68, y: y + 12, "text-anchor": "end",
        fill: isAct ? "#9E2A22" : "#1C232B", "font-size": "10.2", "font-weight": isAct ? "700" : "500"
      }, rName));
      g.appendChild(el("rect", {
        x: 74, y: y + 2, width: bw, height: 13.5, rx: 3,
        fill: isAct ? "#9E2A22" : "#254656", opacity: dim ? "0.35" : "0.9"
      }));
      g.appendChild(el("text", {
        x: 74 + bw + 5, y: y + 12, fill: "#39424C", "font-size": "9.6", "font-weight": "700"
      }, String(reg.count)));
      bindSvgAction(g, `${rName}: ${reg.count}`, () => onSelectRegion(isAct ? -1 : reg.idx));
      g.addEventListener("mousemove", (evt) => showTooltip(evt, `<strong>${rName}</strong><br>${reg.count} ${isEn ? "matched entries" : "条相关史事"}`));
      g.addEventListener("mouseleave", hideTooltip);
      svg.appendChild(g);
    });

    frontierList.forEach((reg, i) => {
      const y = 38 + i * 38;
      const bw = Math.max(4, (reg.count / maxFrontier) * 142);
      const isAct = activeRegion === reg.idx;
      const dim = activeRegion >= 0 && !isAct;
      const label = isEn ? reg.name_en : reg.name_zh;
      const g = el("g", { style: "cursor:pointer;" });
      g.appendChild(el("text", {
        x: 326, y: y + 11, fill: isAct ? "#9E2A22" : "#1C232B", "font-size": "10.4", "font-weight": isAct ? "700" : "600"
      }, label));
      g.appendChild(el("rect", {
        x: 326, y: y + 16, width: bw, height: 14, rx: 3,
        fill: isAct ? "#1C232B" : "#9E2A22", opacity: dim ? "0.35" : "0.9"
      }));
      g.appendChild(el("text", {
        x: 326 + bw + 6, y: y + 26, fill: "#39424C", "font-size": "9.8", "font-weight": "700"
      }, String(reg.count)));
      bindSvgAction(g, `${label}: ${reg.count}`, () => onSelectRegion(isAct ? -1 : reg.idx));
      g.addEventListener("mousemove", (evt) => showTooltip(evt, `<strong>${label}</strong><br>${reg.count} ${isEn ? "matched entries" : "条相关史事"}`));
      g.addEventListener("mouseleave", hideTooltip);
      svg.appendChild(g);
    });

    container.appendChild(svg);
  }

  // 13. Lunar Month Seasonal Rhythm Bar Chart
  function renderChronicleLunarChart(containerId, data, lang, activeMonth, onSelectMonth) {
    const container = document.getElementById(containerId);
    if (!container || !data || !data.lunar_month_counts) return;
    container.innerHTML = "";
    const isEn = lang === "en";

    const W = 470, H = 232;
    const svg = el("svg", {
      viewBox: `0 0 ${W} ${H}`,
      class: "chart-svg",
      role: "img",
      "aria-label": isEn ? "Lunar Month Distribution of Chronicle Events" : "农历月份史事节律分布图"
    });

    const mLabelsZh = ["岁计", "正月", "二月", "三月", "四月", "五月", "六月", "七月", "八月", "九月", "十月", "冬月", "腊月", "闰月"];
    const mLabelsEn = ["Yr", "M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9", "M10", "M11", "M12", "Leap"];
    const order = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
    const maxCnt = Math.max(...order.map((mi) => data.lunar_month_counts[mi] || 0), 1);

    svg.appendChild(el("text", { x: 14, y: 18, fill: "#5A6470", "font-size": "10.6", "font-weight": "700" },
      isEn
        ? `Monthly court cadence (Click bar to filter; ${data.lunar_month_counts[0]} undated entries)`
        : `农历月份分布（点击柱条按月筛选；另有 ${data.lunar_month_counts[0]} 条系年/季节条目）`
    ));

    const padL = 18, padR = 14, topY = 38, chartH = 144;
    const stepW = (W - padL - padR) / order.length;

    order.forEach((mi, idx) => {
      const cnt = data.lunar_month_counts[mi] || 0;
      const cx = padL + idx * stepW;
      const bw = stepW * 0.68;
      const bh = Math.max(4, (cnt / maxCnt) * chartH);
      const isAct = activeMonth === mi;
      const baseColor = mi === 13 ? "#B58338" : "#254656";
      const mName = isEn ? mLabelsEn[mi] : mLabelsZh[mi];

      const g = el("g", { style: "cursor:pointer;" });
      g.appendChild(el("rect", {
        x: cx + (stepW - bw) / 2,
        y: topY + chartH - bh,
        width: bw,
        height: bh,
        rx: 3,
        fill: isAct ? "#9E2A22" : baseColor,
        opacity: activeMonth > 0 && !isAct ? "0.38" : "0.92"
      }));
      g.appendChild(el("text", {
        x: cx + stepW / 2, y: topY + chartH - bh - 5,
        "text-anchor": "middle", fill: "#39424C", "font-size": "8.8", "font-weight": "700"
      }, String(cnt)));
      g.appendChild(el("text", {
        x: cx + stepW / 2, y: topY + chartH + 17,
        "text-anchor": "middle",
        fill: isAct ? "#9E2A22" : "#1C232B",
        "font-size": "9.4",
        "font-weight": isAct ? "700" : "600"
      }, mName));
      bindSvgAction(g, `${mName}: ${cnt}`, () => onSelectMonth(isAct ? 0 : mi));
      g.addEventListener("mousemove", (evt) => {
        showTooltip(evt, `<strong>${mName}</strong><br>${cnt} ${isEn ? "entries across 60 years" : "条史事（乾隆六十朝累计）"}`);
      });
      g.addEventListener("mouseleave", hideTooltip);
      svg.appendChild(g);
    });

    container.appendChild(svg);
  }

  global.HUIDIAN_CHARTS = {
    renderFiveReignsChart,
    renderOrgChart,
    createRankBadgeSvg,
    renderSalaryChart,
    renderCodificationGantt,
    renderInstitutionalTimeline,
    renderAdministrativeClock,
    renderVolumeDistributionBar,
    renderWorkflowDiagram,
    renderChronicleHeatmap,
    renderChronicleGeoChart,
    renderChronicleLunarChart
  };
})(window);
