const MAX_CLIENT_FILE_BYTES = 5 * 1024 * 1024;
const FORBIDDEN_KEYS = new Set([
  "__proto__",
  "constructor",
  "prototype",
  "toString",
  "valueOf",
  "hasOwnProperty",
]);

const state = {
  lang: "zh",
  tab: "compare", // compare | promo | report | audit
  sortBy: "selectionScore",
  sortDir: "desc",
  selectedSkuId: null,
  activeDataset: null,
  datasets: [],
  promoConfig: {
    mode: "discount_rate",
    discountRate: 0.15,
    targetPrice: null,
    extraPromoCostPerUnit: 0,
    skuOverrides: {},
  },
  analysis: null,
  reports: [],
  activeReportId: null,
  reportError: "",
  nlPromoPrompt: "",
  nlPromoExplanation: "",
  reportFocusPrompt: "",
  reviewFilterSku: "ALL",
  reviewFilterSource: "ALL",
  reviewFilterNegOnly: false,
  reviewSearch: "",
  showImportModal: false,
  importModalError: "",
  importAuditErrors: null,
  importForm: {
    name: "",
    source: "CSV Upload",
    currency: "CNY",
    productsFormat: "csv",
    productsText: "",
    reviewsFormat: "csv",
    reviewsText: "",
  },
  busy: false,
  busyText: "",
  error: "",
  notice: "",
};

const I18N = {
  zh: {
    title: "AI 电商选品与策略分析工作台",
    subtitle:
      "多维毛利与库存压力对比 · 促销保本增幅试算 · 数据可溯源 AI 痛点聚类与营销文案",
    loadSample: "加载 8 SKU / 48 评论样表",
    importData: "导入经营表与评论",
    datasetSec: "商品与评论数据集",
    promoSec: "促销毛利试算参数",
    nlPromoSec: "AI 自然语言促销情景",
    nlPromoPlaceholder:
      "例：全店默认 85 折，SKU-105 打 8 折再送 5 元赠品，SKU-104 清仓打 6 折",
    nlPromoBtn: "Agent 解析并试算",
    applyPromo: "重新计算促销保本阈值",
    resetOverrides: "清空单品覆盖",
    tabCompare: "多维选品对比",
    tabPromo: "促销毛利试算",
    tabReport: "AI 痛点聚类与报告",
    tabAudit: "数据校验与评论库",
    genReport: "Agent 生成可溯源选品与营销报告",
    exportMd: "导出报告 MD",
    exportReportJson: "导出报告 JSON",
    exportLedgerCsv: "导出试算账本 CSV",
    exportLedgerJson: "导出账本 JSON",
    disclaimer:
      "口径与边界说明：所有毛利、净贡献与保本销量增幅均由经营表确定性公式计算，AI 报告自动核验所引用的 SKU 与评论编号。本工具用于商业选品推演，不构成实际履约或财务盈利承诺。",
  },
  en: {
    title: "AI E-Commerce Selection & Strategy Workbench",
    subtitle:
      "Unit economics & inventory pressure · Promotion break-even simulator · Evidence-cited AI copy",
    loadSample: "Load 8-SKU / 48-Review Sample",
    importData: "Import Products & Reviews",
    datasetSec: "Dataset & Audit Status",
    promoSec: "Promotion Margin Simulator",
    nlPromoSec: "AI Natural-Language Promo Scenario",
    nlPromoPlaceholder:
      "e.g. 15% off globally, 20% off + 5 gift cost on SKU-105, 40% clearance on SKU-104",
    nlPromoBtn: "Parse & Simulate via Agent",
    applyPromo: "Run Promotion Simulation",
    resetOverrides: "Clear SKU Overrides",
    tabCompare: "SKU Comparison",
    tabPromo: "Promo Margin Simulator",
    tabReport: "AI Insights & Copy Report",
    tabAudit: "Data Audit & Reviews",
    genReport: "Generate Traceable AI Strategy Report",
    exportMd: "Export Report MD",
    exportReportJson: "Export Report JSON",
    exportLedgerCsv: "Export Ledger CSV",
    exportLedgerJson: "Export Ledger JSON",
    disclaimer:
      "Disclosure: Unit gross profit, net contribution, and break-even lift are computed deterministically from explicit formulas; AI reports are citation-audited against active SKU & review IDs.",
  },
};

function t(k) {
  return (I18N[state.lang] && I18N[state.lang][k]) || I18N.zh[k] || k;
}

function esc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtNum(v, d = 2) {
  if (typeof v !== "number" || !Number.isFinite(v)) return "-";
  return v.toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
}

function fmtPct(v, d = 2, signed = false) {
  if (typeof v !== "number" || !Number.isFinite(v)) return "-";
  const sign = signed && v > 0 ? "+" : "";
  return `${sign}${(v * 100).toFixed(d)}%`;
}

function fmtDiscountDelta(effectiveDiscountRate) {
  if (
    typeof effectiveDiscountRate !== "number" ||
    !Number.isFinite(effectiveDiscountRate)
  ) {
    return "-";
  }
  if (Math.abs(effectiveDiscountRate) < 1e-6) return "0.0%";
  if (effectiveDiscountRate > 0) {
    return `-${(effectiveDiscountRate * 100).toFixed(1)}%`;
  }
  return `+${(Math.abs(effectiveDiscountRate) * 100).toFixed(1)}%`;
}

function discountLabelText(rate) {
  if (state.lang === "zh") {
    return `折扣力度：立减 ${(rate * 100).toFixed(0)}%（${(10 - rate * 10).toFixed(1)} 折）`;
  }
  return `Discount Off: ${(rate * 100).toFixed(0)}%`;
}

function tierBadge(tier) {
  const labels = {
    hero_push:
      state.lang === "zh"
        ? ["主推爆款 Hero", "badge-hero"]
        : ["Hero Push", "badge-hero"],
    promo_growth:
      state.lang === "zh"
        ? ["促销放量", "badge-promo"]
        : ["Promo Growth", "badge-promo"],
    watch_fix:
      state.lang === "zh"
        ? ["观察整改", "badge-watch"]
        : ["Watch & Fix", "badge-watch"],
    clearance_avoid:
      state.lang === "zh"
        ? ["清仓/规避", "badge-clear"]
        : ["Clearance / Avoid", "badge-clear"],
  };
  const [label, cls] = labels[tier] || [tier, "badge-neutral"];
  return `<span class="badge ${cls}">${esc(label)}</span>`;
}

function pressureBadge(level, dos) {
  const dosStr = dos === null ? "∞" : `${fmtNum(dos, 1)}d`;
  const map = {
    stockout_risk: [
      state.lang === "zh" ? `补货预警 ${dosStr}` : `Stockout ${dosStr}`,
      "badge-watch",
    ],
    healthy: [
      state.lang === "zh" ? `健康 ${dosStr}` : `Healthy ${dosStr}`,
      "badge-hero",
    ],
    elevated: [
      state.lang === "zh" ? `偏高 ${dosStr}` : `Elevated ${dosStr}`,
      "badge-promo",
    ],
    severe_overstock: [
      state.lang === "zh" ? `严重滞销 ${dosStr}` : `Overstock ${dosStr}`,
      "badge-clear",
    ],
  };
  const [label, cls] = map[level] || [dosStr, "badge-neutral"];
  return `<span class="badge ${cls}">${esc(label)}</span>`;
}

async function apiFetch(path, options = {}) {
  const clean = path.startsWith("/api/") ? path.slice(4) : path;
  const res = await fetch(`../api${clean}`, {
    cache: "no-store",
    headers: { "content-type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const text = await res.text();
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    data = { raw: text };
  }
  if (!res.ok) {
    const err = new Error(data.error || `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

function downloadApi(path, fallbackName) {
  const clean = path.startsWith("/api/") ? path.slice(4) : path;
  const a = document.createElement("a");
  a.href = `../api${clean}`;
  a.download = fallbackName || "";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function renderMarkdownSafe(md) {
  const lines = String(md || "")
    .replace(/\r\n/g, "\n")
    .split("\n");
  const out = [];
  let inCode = false;
  let codeBuf = [];
  let inList = false;
  let tableRows = [];

  const flushList = () => {
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
  };
  const flushTable = () => {
    if (tableRows.length === 0) return;
    const rows = tableRows;
    tableRows = [];
    const parseCells = (ln) =>
      ln
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((c) => formatInline(c.trim()));
    if (rows.length >= 2 && /^\|?[\s:-]+\|/.test(rows[1])) {
      const head = parseCells(rows[0]);
      const body = rows.slice(2).map(parseCells);
      out.push(
        `<div class="table-wrap"><table><thead><tr>${head
          .map((h) => `<th>${h}</th>`)
          .join("")}</tr></thead><tbody>${body
          .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`)
          .join("")}</tbody></table></div>`,
      );
    } else {
      for (const r of rows) out.push(`<p>${formatInline(r)}</p>`);
    }
  };

  function formatInline(raw) {
    let s = esc(raw);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return s;
  }

  for (const line of lines) {
    if (line.trim().startsWith("```")) {
      flushList();
      flushTable();
      if (!inCode) {
        inCode = true;
        codeBuf = [];
      } else {
        out.push(`<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`);
        inCode = false;
        codeBuf = [];
      }
      continue;
    }
    if (inCode) {
      codeBuf.push(line);
      continue;
    }
    if (line.trim().startsWith("|") && line.trim().endsWith("|")) {
      flushList();
      tableRows.push(line);
      continue;
    }
    flushTable();

    const hm = /^(#{1,4})\s+(.*)$/.exec(line);
    if (hm) {
      flushList();
      const lvl = hm[1].length;
      out.push(`<h${lvl}>${formatInline(hm[2])}</h${lvl}>`);
      continue;
    }
    const lm = /^[-*]\s+(.*)$/.exec(line.trim());
    if (lm) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${formatInline(lm[1])}</li>`);
      continue;
    }
    flushList();
    if (!line.trim()) continue;
    if (line.trim() === "---") {
      out.push("<hr/>");
      continue;
    }
    out.push(`<p>${formatInline(line)}</p>`);
  }
  if (inCode) {
    out.push(`<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`);
  }
  flushList();
  flushTable();
  return out.join("\n");
}

function renderScatterSvg(products) {
  if (!products || products.length === 0) return "";
  const w = 720;
  const h = 265;
  const padL = 56;
  const padR = 28;
  const padT = 30;
  const padB = 40;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const maxSales = Math.max(100, ...products.map((p) => p.sales30d)) * 1.12;
  const minMargin = Math.min(
    0,
    ...products.map((p) => p.grossMarginRate * 100),
  );
  const maxMargin = Math.max(
    80,
    ...products.map((p) => p.grossMarginRate * 100 + 10),
  );
  const maxInv = Math.max(1, ...products.map((p) => p.inventory));

  const xOf = (s) => padL + (s / maxSales) * plotW;
  const yOf = (m) =>
    padT + (1 - (m - minMargin) / Math.max(1, maxMargin - minMargin)) * plotH;

  const tierColor = {
    hero_push: "#059669",
    promo_growth: "#0284c7",
    watch_fix: "#d97706",
    clearance_avoid: "#dc2626",
  };

  const yTicks = [0, 20, 40, 60, 80].filter(
    (v) => v >= minMargin && v <= maxMargin,
  );
  const grid = yTicks
    .map((v) => {
      const y = yOf(v);
      return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3"/>
        <text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="11" fill="#64748b">${v}%</text>`;
    })
    .join("");

  const xTicks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(maxSales * f));
  const xGrid = xTicks
    .map((v) => {
      const x = xOf(v);
      return `<line x1="${x}" y1="${padT}" x2="${x}" y2="${h - padB}" stroke="#f1f5f9"/>
        <text x="${x}" y="${h - 15}" text-anchor="middle" font-size="11" fill="#64748b">${v}</text>`;
    })
    .join("");

  // Place bubble labels without clipping above padT or colliding with nearby labels
  const placedLabels = [];
  const points = products
    .map((p) => ({
      p,
      cx: xOf(p.sales30d),
      cy: yOf(p.grossMarginRate * 100),
      r: 7 + Math.sqrt(p.inventory / maxInv) * 14,
    }))
    .sort((a, b) => a.cx - b.cx);

  const dots = points
    .map(({ p, cx, cy, r }) => {
      const color = tierColor[p.tier] || "#475569";
      const active = state.selectedSkuId === p.productId;
      let labelY = Math.max(14, cy - r - 5);
      const collidesAbove = placedLabels.some(
        (pos) => Math.abs(pos.x - cx) < 52 && Math.abs(pos.y - labelY) < 14,
      );
      if (collidesAbove && cy + r + 13 < h - padB - 2) {
        labelY = cy + r + 13;
      }
      placedLabels.push({ x: cx, y: labelY });

      return `<g class="svg-sku-dot" data-sku="${esc(p.productId)}" style="cursor:pointer">
        <circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(1)}" fill="${color}" fill-opacity="${active ? "0.88" : "0.62"}" stroke="${active ? "#0f172a" : color}" stroke-width="${active ? "2.5" : "1.5"}">
          <title>${esc(`${p.productId} ${p.title} | Gross Margin ${fmtPct(p.grossMarginRate)} | 30d Sales ${p.sales30d} | Inv ${p.inventory} | Score ${p.selectionScore}`)}</title>
        </circle>
        <text x="${cx.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#0f172a">${esc(p.productId)}</text>
      </g>`;
    })
    .join("");

  const xAxisTitle =
    state.lang === "zh"
      ? "30日销量（件）· 气泡大小 = 当前库存"
      : "30d Sales Volume (units) · Bubble radius = Inventory";
  const yAxisTitle = state.lang === "zh" ? "毛利率 (%)" : "Gross Margin (%)";

  return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-height:270px;display:block">
    ${grid}${xGrid}
    <line x1="${padL}" y1="${h - padB}" x2="${w - padR}" y2="${h - padB}" stroke="#94a3b8"/>
    <line x1="${padL}" y1="${padT}" x2="${padL}" y2="${h - padB}" stroke="#94a3b8"/>
    <text x="${padL + plotW / 2}" y="${h - 2}" text-anchor="middle" font-size="11" fill="#475569">${esc(xAxisTitle)}</text>
    <text x="14" y="${padT + plotH / 2}" text-anchor="middle" font-size="11" fill="#475569" transform="rotate(-90 14 ${padT + plotH / 2})">${esc(yAxisTitle)}</text>
    ${dots}
  </svg>`;
}

function renderPromoBarSvg(sims) {
  if (!sims || sims.length === 0) return "";
  const w = 720;
  const h = 248;
  const padL = 52;
  const padR = 20;
  const padT = 34;
  const padB = 42;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const vals = sims.flatMap((s) => [
    s.preGrossMarginRate * 100,
    s.postGrossMarginRate * 100,
  ]);
  const minV = Math.min(0, ...vals);
  const maxV = Math.max(75, ...vals, 10) + 6;
  const span = Math.max(1, maxV - minV);
  const yOf = (v) => padT + ((maxV - v) / span) * plotH;
  const zeroY = yOf(0);
  const slotW = plotW / sims.length;
  const barW = Math.min(24, slotW * 0.34);

  const yTicks = [-25, 0, 25, 50, 75].filter((v) => v >= minV && v <= maxV);
  const yGrid = yTicks
    .map((v) => {
      const y = yOf(v);
      return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${w - padR}" y2="${y.toFixed(1)}" stroke="${v === 0 ? "#64748b" : "#e2e8f0"}" ${v === 0 ? "" : 'stroke-dasharray="3 3"'}/>
        <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" font-size="10.5" fill="#64748b">${v}%</text>`;
    })
    .join("");

  const bars = sims
    .map((s, idx) => {
      const cx = padL + idx * slotW + slotW / 2;
      const preV = s.preGrossMarginRate * 100;
      const postV = s.postGrossMarginRate * 100;
      const y1 = Math.min(zeroY, yOf(preV));
      const h1 = Math.abs(zeroY - yOf(preV));
      const y2 = Math.min(zeroY, yOf(postV));
      const h2 = Math.abs(zeroY - yOf(postV));
      const postColor =
        s.postUnitGrossProfit <= 0
          ? "#dc2626"
          : s.postNetUnitContribution <= 0
            ? "#d97706"
            : "#0f766e";
      const valY = postV >= 0 ? Math.max(padT - 2, y2 - 3) : y2 + h2 + 10;
      return `<g>
        <rect x="${(cx - barW - 2).toFixed(1)}" y="${y1.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, h1).toFixed(1)}" rx="3" fill="#94a3b8">
          <title>${esc(`${s.productId} Pre-Promo GM: ${fmtPct(s.preGrossMarginRate)} (Unit GP ${fmtNum(s.preUnitGrossProfit)})`)}</title>
        </rect>
        <rect x="${(cx + 2).toFixed(1)}" y="${y2.toFixed(1)}" width="${barW.toFixed(1)}" height="${Math.max(1, h2).toFixed(1)}" rx="3" fill="${postColor}">
          <title>${esc(`${s.productId} Post-Promo GM: ${fmtPct(s.postGrossMarginRate)} (Unit GP ${fmtNum(s.postUnitGrossProfit)})`)}</title>
        </rect>
        <text x="${(cx + 2 + barW / 2).toFixed(1)}" y="${valY.toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${postColor}">${postV.toFixed(0)}%</text>
        <text x="${cx.toFixed(1)}" y="${h - 14}" text-anchor="middle" font-size="10.5" fill="#334155">${esc(s.productId)}</text>
      </g>`;
    })
    .join("");

  const preLabel = state.lang === "zh" ? "促销前毛利率" : "Pre-Promo GM%";
  const postLabel = state.lang === "zh" ? "促销后毛利率" : "Post-Promo GM%";
  const netWarnLabel =
    state.lang === "zh" ? "净贡献转负" : "Net Contribution <= 0";
  const grossWarnLabel = state.lang === "zh" ? "毛利亏损" : "Gross Loss";

  return `<svg viewBox="0 0 ${w} ${h}" width="100%" style="max-height:255px;display:block">
    <rect x="${padL}" y="6" width="10" height="10" rx="2" fill="#94a3b8"/>
    <text x="${padL + 14}" y="15" font-size="11" fill="#475569">${esc(preLabel)}</text>
    <rect x="${padL + 115}" y="6" width="10" height="10" rx="2" fill="#0f766e"/>
    <text x="${padL + 129}" y="15" font-size="11" fill="#475569">${esc(postLabel)}</text>
    <rect x="${padL + 235}" y="6" width="10" height="10" rx="2" fill="#d97706"/>
    <text x="${padL + 249}" y="15" font-size="11" fill="#475569">${esc(netWarnLabel)}</text>
    <rect x="${padL + 375}" y="6" width="10" height="10" rx="2" fill="#dc2626"/>
    <text x="${padL + 389}" y="15" font-size="11" fill="#475569">${esc(grossWarnLabel)}</text>
    ${yGrid}
    ${bars}
  </svg>`;
}

function getSortedProducts() {
  const list = [...(state.analysis?.products || [])];
  const key = state.sortBy;
  const dir = state.sortDir === "asc" ? 1 : -1;
  list.sort((a, b) => {
    let va = a[key];
    let vb = b[key];
    if (key === "daysOfInventory") {
      va = va === null ? (a.inventory > 0 ? Number.POSITIVE_INFINITY : -1) : va;
      vb = vb === null ? (b.inventory > 0 ? Number.POSITIVE_INFINITY : -1) : vb;
    } else {
      va = va ?? -Infinity;
      vb = vb ?? -Infinity;
    }
    if (typeof va === "string" && typeof vb === "string") {
      return va.localeCompare(vb) * dir;
    }
    return (Number(va) - Number(vb)) * dir;
  });
  return list;
}

function renderCompareTab() {
  const analysis = state.analysis;
  if (!analysis) {
    return `<div class="panel"><p class="muted">${esc(state.lang === "zh" ? "请先加载样表或导入商品数据。" : "Load sample data or import a product table.")}</p></div>`;
  }
  const products = getSortedProducts();
  const cols = [
    ["productId", "SKU", false],
    ["title", state.lang === "zh" ? "商品名称" : "Product", false],
    ["category", state.lang === "zh" ? "品类" : "Category", false],
    ["salePrice", state.lang === "zh" ? "售价" : "Price", true],
    ["unitCost", state.lang === "zh" ? "成本" : "Cost", true],
    ["unitGrossProfit", state.lang === "zh" ? "单位毛利" : "Unit GP", true],
    ["grossMarginRate", state.lang === "zh" ? "毛利率" : "Gross %", true],
    [
      "netUnitContribution",
      state.lang === "zh" ? "净贡献/件" : "Net/Unit",
      true,
    ],
    ["sales30d", state.lang === "zh" ? "30日销量" : "Sales 30d", true],
    [
      "daysOfInventory",
      state.lang === "zh" ? "库存压力 (DOS)" : "Inventory DOS",
      false,
    ],
    ["returnRate", state.lang === "zh" ? "退货率" : "Return %", true],
    ["conversionRate", state.lang === "zh" ? "转化率" : "CVR %", true],
    ["selectionScore", state.lang === "zh" ? "选品分" : "Score", true],
    ["tier", state.lang === "zh" ? "分级" : "Tier", false],
  ];

  const rowsHtml = products
    .map((p) => {
      const hi = state.selectedSkuId === p.productId ? "row-highlight" : "";
      const netCls = p.netUnitContribution > 0 ? "num-pos" : "num-neg";
      const retCls = p.returnRate >= 0.1 ? "num-neg" : "";
      return `<tr class="${hi}" data-select-sku="${esc(p.productId)}">
        <td><strong>${esc(p.productId)}</strong> <span class="muted">#${p.rowNumber}</span></td>
        <td>${esc(p.title)}</td>
        <td>${esc(p.category)}</td>
        <td class="num">${fmtNum(p.salePrice)}</td>
        <td class="num">${fmtNum(p.unitCost)}</td>
        <td class="num">${fmtNum(p.unitGrossProfit)}</td>
        <td class="num">${fmtPct(p.grossMarginRate)}</td>
        <td class="num ${netCls}">${fmtNum(p.netUnitContribution)}</td>
        <td class="num">${fmtNum(p.sales30d, 0)}</td>
        <td>${pressureBadge(p.inventoryPressure, p.daysOfInventory)} <span class="muted">(${p.inventory})</span></td>
        <td class="num ${retCls}">${fmtPct(p.returnRate, 1)}</td>
        <td class="num">${fmtPct(p.conversionRate, 1)}</td>
        <td class="num"><strong>${fmtNum(p.selectionScore, 1)}</strong></td>
        <td>${tierBadge(p.tier)}</td>
      </tr>`;
    })
    .join("");

  return `
    <div class="panel">
      <div class="panel-title">
        <span>${esc(state.lang === "zh" ? "毛利率 × 30日销量 × 库存压力分布" : "Gross Margin vs. 30d Velocity & Inventory")}</span>
        <span class="muted">${esc(state.lang === "zh" ? "点击列头可排序，点击气泡或行高亮商品" : "Click headers to sort; click dots/rows to inspect")}</span>
      </div>
      <div class="chart-box" id="scatter-chart">${renderScatterSvg(products)}</div>
    </div>
    <div class="panel">
      <div class="panel-title">
        <span>${esc(state.lang === "zh" ? "候选商品多维经营对比表" : "Multi-SKU Unit Economics & Inventory Comparison")}</span>
        <div style="display:flex;gap:6px">
          <button class="btn btn-sm" id="btn-export-csv">${esc(t("exportLedgerCsv"))}</button>
          <button class="btn btn-sm" id="btn-export-json">${esc(t("exportLedgerJson"))}</button>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr>${cols
            .map(([k, lbl, isNum]) => {
              const arrow =
                state.sortBy === k
                  ? state.sortDir === "asc"
                    ? " ▲"
                    : " ▼"
                  : "";
              return `<th class="${isNum ? "num" : ""}" data-sort="${esc(k)}">${esc(lbl)}${arrow}</th>`;
            })
            .join("")}</tr></thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      <div class="formula-box" style="margin-top:12px">
        <strong>${esc(state.lang === "zh" ? "确定性指标计算口径" : "Explicit Calculation Assumptions")}</strong>
        <ul>
          <li>${esc(analysis.assumptions.grossProfitFormula)}</li>
          <li>${esc(analysis.assumptions.netContributionFormula)}</li>
          <li>${esc(analysis.assumptions.inventoryFormula)}</li>
          <li>${esc(analysis.assumptions.selectionScoreFormula)}</li>
        </ul>
      </div>
    </div>
  `;
}

function renderBreakEvenCell(status, liftPct, units) {
  if (status === "post_unprofitable") {
    return `<span class="badge badge-clear">${esc(state.lang === "zh" ? "无法保本（负收益）" : "UNPROFITABLE")}</span>`;
  }
  if (status === "pre_unprofitable") {
    return `<span class="badge badge-clear">${esc(state.lang === "zh" ? "原价已亏损" : "PRE-LOSS")}</span>`;
  }
  if (status === "no_discount") {
    return `<span class="muted">0.00% (${units ?? "-"})</span>`;
  }
  const cls =
    liftPct > 0.5 ? "num-neg" : liftPct > 0.25 ? "num-warn" : "num-pos";
  return `<span class="${cls}">${fmtPct(liftPct, 2, true)}</span> <span class="muted">(${units ?? "-"})</span>`;
}

function renderPromoTab() {
  const analysis = state.analysis;
  if (!analysis) {
    return `<div class="panel"><p class="muted">${esc(state.lang === "zh" ? "请先加载商品数据。" : "Load dataset first.")}</p></div>`;
  }
  const sims = analysis.promoSimulations;
  const overrides = state.promoConfig.skuOverrides || {};
  const promoSummaryText =
    state.promoConfig.mode === "target_price" &&
    state.promoConfig.targetPrice !== null
      ? state.lang === "zh"
        ? `当前统一目标价 ${fmtNum(state.promoConfig.targetPrice)} · 单件赠品/券成本 ${fmtNum(state.promoConfig.extraPromoCostPerUnit)}`
        : `Default Target Price ${fmtNum(state.promoConfig.targetPrice)} · Extra promo cost ${fmtNum(state.promoConfig.extraPromoCostPerUnit)}`
      : state.lang === "zh"
        ? `当前默认折扣 -${fmtPct(state.promoConfig.discountRate, 1)} · 单件赠品/券成本 ${fmtNum(state.promoConfig.extraPromoCostPerUnit)}`
        : `Default -${fmtPct(state.promoConfig.discountRate, 1)} · Extra promo cost ${fmtNum(state.promoConfig.extraPromoCostPerUnit)}`;

  const rowsHtml = sims
    .map((s) => {
      const ov = Object.prototype.hasOwnProperty.call(overrides, s.productId)
        ? overrides[s.productId]
        : undefined;
      const rawDiscPct =
        ov && ov.mode === "discount_rate"
          ? Math.round((ov.discountRate ?? 0) * 100)
          : Math.round(s.effectiveDiscountRate * 100);
      const inputDiscPct = Math.min(95, Math.max(0, rawDiscPct));
      const covBadge =
        s.inventoryCoversGrossBreakEven === null
          ? "-"
          : s.inventoryCoversGrossBreakEven
            ? `<span class="badge badge-hero">${esc(state.lang === "zh" ? "库存覆盖" : "Covered")}</span>`
            : `<span class="badge badge-watch">${esc(state.lang === "zh" ? "需补货" : "Shortfall")}</span>`;
      return `<tr>
        <td><strong>${esc(s.productId)}</strong><div class="muted">${esc(s.title)}</div></td>
        <td class="num">${fmtNum(s.preSalePrice)}</td>
        <td class="num"><strong>${fmtNum(s.postSalePrice)}</strong><div class="muted">${esc(fmtDiscountDelta(s.effectiveDiscountRate))}${s.extraPromoCostPerUnit > 0 ? ` · +${fmtNum(s.extraPromoCostPerUnit)}` : ""}</div></td>
        <td class="num">
          <input type="number" class="inline-input sku-ov-disc" data-sku="${esc(s.productId)}" min="0" max="95" step="1" value="${esc(inputDiscPct)}" ${state.busy ? "disabled" : ""} title="Discount % off"/>%
        </td>
        <td class="num">${fmtNum(s.preUnitGrossProfit)} → <span class="${s.postUnitGrossProfit > 0 ? "num-pos" : "num-neg"}">${fmtNum(s.postUnitGrossProfit)}</span></td>
        <td class="num">${fmtPct(s.preGrossMarginRate)} → <span class="${s.postGrossMarginRate > 0 ? "" : "num-neg"}">${fmtPct(s.postGrossMarginRate)}</span></td>
        <td class="num">${renderBreakEvenCell(s.grossBreakEvenStatus, s.grossBreakEvenLiftPct, s.grossBreakEvenUnits30d)}</td>
        <td>${covBadge}</td>
        <td class="num">${fmtNum(s.preNetUnitContribution)} → <span class="${s.postNetUnitContribution > 0 ? "num-pos" : "num-neg"}">${fmtNum(s.postNetUnitContribution)}</span></td>
        <td class="num">${renderBreakEvenCell(s.netBreakEvenStatus, s.netBreakEvenLiftPct, s.netBreakEvenUnits30d)}</td>
      </tr>`;
    })
    .join("");

  return `
    <div class="panel">
      <div class="panel-title">
        <span>${esc(state.lang === "zh" ? "促销前后毛利率对比图" : "Pre- vs. Post-Promotion Gross Margin")}</span>
        <span class="muted">${esc(promoSummaryText)}</span>
      </div>
      <div class="chart-box" id="promo-chart">${renderPromoBarSvg(sims)}</div>
    </div>
    <div class="panel">
      <div class="panel-title">
        <span>${esc(state.lang === "zh" ? "促销毛利与保本销量增幅试算明细" : "Promotion Unit Economics & Break-Even Lift Table")}</span>
        <button class="btn btn-sm" id="btn-reset-overrides" ${state.busy ? "disabled" : ""}>${esc(t("resetOverrides"))}</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>SKU</th>
              <th class="num">${esc(state.lang === "zh" ? "原价" : "Pre Price")}</th>
              <th class="num">${esc(state.lang === "zh" ? "促销价" : "Promo Price")}</th>
              <th class="num">${esc(state.lang === "zh" ? "单品折扣%" : "SKU Off%")}</th>
              <th class="num">${esc(state.lang === "zh" ? "单位毛利变化" : "Unit GP Δ")}</th>
              <th class="num">${esc(state.lang === "zh" ? "毛利率变化" : "Gross % Δ")}</th>
              <th class="num">${esc(state.lang === "zh" ? "毛利保本增幅 (销量)" : "Gross BE Lift (Units)")}</th>
              <th>${esc(state.lang === "zh" ? "库存覆盖" : "Stock")}</th>
              <th class="num">${esc(state.lang === "zh" ? "净贡献/件变化" : "Net/Unit Δ")}</th>
              <th class="num">${esc(state.lang === "zh" ? "净贡献保本增幅" : "Net BE Lift")}</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
      <div class="formula-box" style="margin-top:12px">
        <strong>${esc(state.lang === "zh" ? "保本试算公式口径" : "Break-Even Formulas")}</strong>
        <ul>
          <li>${esc(analysis.assumptions.grossBreakEvenFormula)}</li>
          <li>${esc(analysis.assumptions.netBreakEvenFormula)}</li>
        </ul>
      </div>
    </div>
  `;
}

function syncActiveReportForAnalysis(analysis, reports = state.reports) {
  state.reportError = "";
  const matched = analysis
    ? (reports || []).find((r) => r.analysisId === analysis.id) || null
    : null;
  state.activeReportId = matched ? matched.id : null;
}

function renderReportTab() {
  const activeReport = state.activeReportId
    ? state.reports.find((r) => r.id === state.activeReportId) || null
    : null;
  const currentAnalysisId = state.analysis?.id || null;
  const isCurrentReport = Boolean(
    activeReport &&
    currentAnalysisId &&
    activeReport.analysisId === currentAnalysisId,
  );
  const currentCount = currentAnalysisId
    ? state.reports.filter((r) => r.analysisId === currentAnalysisId).length
    : 0;
  const historyCount = state.reports.length - currentCount;

  const citationCap = 36;
  const hiddenCitations = activeReport
    ? Math.max(0, activeReport.traceability.citations.length - citationCap)
    : 0;

  const staleBannerHtml =
    activeReport && !isCurrentReport
      ? `<div class="audit-scorecard warn" style="margin-bottom:10px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
            <strong>${esc(state.lang === "zh" ? "历史分析报告（非当前促销试算）" : "Historical Report (Not Current Analysis)")}</strong>
            <span class="muted">${esc(state.lang === "zh" ? `绑定旧分析 ${activeReport.analysisId} ≠ 当前 ${currentAnalysisId || "-"}` : `Bound to ${activeReport.analysisId} ≠ current ${currentAnalysisId || "-"}`)}</span>
          </div>
          <div class="muted" style="margin-top:4px;font-size:12px">${esc(state.lang === "zh" ? "该报告属于变更促销参数前的历史分析，不能代表当前分析「校验通过」；请重新点击生成报告。" : "This report belongs to an earlier analysis snapshot and does not validate the current promotion settings.")}</div>
        </div>`
      : "";

  const auditHeadingText = activeReport
    ? isCurrentReport
      ? activeReport.traceability.passed
        ? state.lang === "zh"
          ? "可溯源校验通过"
          : "Traceability Audit PASS"
        : state.lang === "zh"
          ? "存在待复核引用"
          : "Traceability Review Needed"
      : state.lang === "zh"
        ? `历史报告当时校验：${activeReport.traceability.passed ? "通过" : "待复核"}（非当前分析）`
        : `Historical Snapshot (was ${activeReport.traceability.passed ? "PASS" : "REVIEW"} — Not Current)`
    : "";

  const auditHtml = activeReport
    ? `${staleBannerHtml}<div class="audit-scorecard ${isCurrentReport && activeReport.traceability.passed ? "pass" : "warn"}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
          <strong>${esc(auditHeadingText)} · ${activeReport.traceability.scorePct}%</strong>
          <span class="muted">${esc(activeReport.traceability.summary)}</span>
        </div>
        <div class="pill-list">
          ${activeReport.traceability.metricChecks
            .map(
              (m) =>
                `<span class="pill ${m.foundInReport ? "pill-ok" : "pill-bad"}">${m.foundInReport ? "✓" : "✗"} ${esc(m.label)}: ${esc(m.expected)}</span>`,
            )
            .join("")}
        </div>
        <div class="pill-list">
          ${activeReport.traceability.citations
            .slice(0, citationCap)
            .map((c) => {
              const tag =
                c.kind === "review" && c.sourceType === "competitor"
                  ? ` (${state.lang === "zh" ? "竞品对照" : "contrast"}→${c.productId || "?"})`
                  : c.kind === "review" && c.productId
                    ? ` (${c.productId})`
                    : "";
              return `<span class="pill ${c.verified ? "pill-ok" : "pill-bad"}" title="${esc(c.detail)}">${c.verified ? "✓" : "✗"} ${esc(c.token)}${esc(tag)}</span>`;
            })
            .join("")}
          ${
            hiddenCitations > 0
              ? `<span class="pill">+${hiddenCitations} ${esc(state.lang === "zh" ? "条已核验引用" : "more citations")}</span>`
              : ""
          }
        </div>
        ${
          (activeReport.traceability.evidenceBindings || []).some(
            (b) => !b.verified,
          )
            ? `<div style="margin-top:8px;font-size:12px;color:#b42318">
                <strong>${esc(state.lang === "zh" ? "待复核证据绑定明细：" : "Flagged SKU Evidence Bindings:")}</strong>
                <ul style="margin:4px 0 0 18px;padding:0">
                  ${activeReport.traceability.evidenceBindings
                    .filter((b) => !b.verified)
                    .slice(0, 8)
                    .map(
                      (b) =>
                        `<li><code>${esc(b.skuId)}</code> (${esc(b.location)}): ${esc(b.issues.join(" ; "))}</li>`,
                    )
                    .join("")}
                </ul>
              </div>`
            : ""
        }
      </div>`
    : "";

  return `
    <div class="panel">
      <div class="panel-title">
        <span>${esc(state.lang === "zh" ? "Agent 驱动的评论痛点聚类、选品推荐与卖点文案" : "Agent Pain-Point Clustering, SKU Ranking & Selling-Point Copy")}</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          ${
            activeReport
              ? `<button class="btn btn-sm" id="btn-export-report-md">${esc(t("exportMd"))}</button>
                 <button class="btn btn-sm" id="btn-export-report-json">${esc(t("exportReportJson"))}</button>`
              : ""
          }
        </div>
      </div>
      <div class="field">
        <label>${esc(state.lang === "zh" ? "可选侧重点指令（如：重点规划双十二大促主推组合与清仓止损方案）" : "Optional Focus Instruction")}</label>
        <input id="inp-report-focus" type="text" value="${esc(state.reportFocusPrompt)}" placeholder="${esc(state.lang === "zh" ? "留空则按标准 5 章节全面生成选品、痛点、促销与卖点文案报告" : "Leave blank for full 5-section report")}" />
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:14px">
        <button class="btn btn-primary" id="btn-gen-report" ${state.busy ? "disabled" : ""}>${esc(state.busy ? state.busyText : t("genReport"))}</button>
        ${
          state.reports.length > 0
            ? `<select id="sel-report-history" style="padding:6px 9px;border-radius:6px;border:1px solid var(--border-strong)">
                ${
                  !activeReport
                    ? `<option value="" selected>${esc(state.lang === "zh" ? "— 当前分析尚未生成报告（可切换查看历史） —" : "— No report for current analysis (select history) —")}</option>`
                    : ""
                }
                ${state.reports
                  .map((r) => {
                    const isCur = Boolean(
                      currentAnalysisId && r.analysisId === currentAnalysisId,
                    );
                    const tag = isCur
                      ? state.lang === "zh"
                        ? "[当前分析]"
                        : "[Current]"
                      : state.lang === "zh"
                        ? "[历史分析]"
                        : "[Historical]";
                    return `<option value="${esc(r.id)}" ${activeReport && r.id === activeReport.id ? "selected" : ""}>${tag} ${esc(r.generatedAt.slice(0, 19).replace("T", " "))} (${r.traceability.scorePct}%)</option>`;
                  })
                  .join("")}
              </select>`
            : ""
        }
      </div>
      ${
        state.reportError
          ? `<div class="audit-scorecard warn" style="margin-bottom:10px;border-color:#b42318">
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">
                <strong>${esc(state.lang === "zh" ? "本次报告生成失败" : "Report Generation Failed")}</strong>
                <span class="muted">${esc(state.lang === "zh" ? "✗ 未生成当前分析报告" : "✗ GENERATION FAILED")}</span>
              </div>
              <div style="margin-top:4px;font-size:12px;color:#b42318">${esc(state.reportError)}</div>
              <div class="muted" style="margin-top:4px;font-size:12px">${esc(state.lang === "zh" ? "历史报告不会显示为本次校验通过；请修复错误后重新生成。" : "Historical reports are never displayed as passing for a failed generation.")}</div>
            </div>`
          : ""
      }
      ${
        activeReport
          ? `${auditHtml}<div class="md-body">${renderMarkdownSafe(activeReport.markdown)}</div>`
          : `<p class="muted">${esc(
              historyCount > 0
                ? state.lang === "zh"
                  ? `当前分析（${currentAnalysisId || "-"}）尚未生成报告；上方下拉框中共有 ${historyCount} 份历史分析报告可供参考（不代表当前分析校验通过）。`
                  : `No report has been generated for the current analysis (${currentAnalysisId || "-"}). ${historyCount} historical report(s) are available in the selector above for reference only.`
                : state.lang === "zh"
                  ? "尚未生成 AI 策略报告。点击上方按钮调用宿主 PenguinHarness Agent（严格 deny-all 只读会话）基于当前经营账本与评论语料生成报告。"
                  : "No AI strategy report generated yet. Click the button above to invoke PenguinHarness Agent (strict deny-all session).",
            )}</p>`
      }
    </div>
  `;
}

function getFilteredReviews() {
  const reviews = state.activeDataset?.reviews || [];
  const q = state.reviewSearch.trim().toLowerCase();
  return reviews.filter((r) => {
    if (
      state.reviewFilterSku !== "ALL" &&
      r.productId !== state.reviewFilterSku
    )
      return false;
    if (
      state.reviewFilterSource !== "ALL" &&
      r.sourceType !== state.reviewFilterSource
    )
      return false;
    if (state.reviewFilterNegOnly && r.rating > 2) return false;
    if (
      q &&
      !r.content.toLowerCase().includes(q) &&
      !r.reviewId.toLowerCase().includes(q)
    ) {
      return false;
    }
    return true;
  });
}

function renderReviewCardsHtml(filteredReviews) {
  if (filteredReviews.length === 0) {
    return `<p class="muted">${esc(state.lang === "zh" ? "当前筛选条件下无评论。" : "No matching reviews.")}</p>`;
  }
  const cap = 60;
  const cards = filteredReviews
    .slice(0, cap)
    .map(
      (r) => `<div class="review-card">
        <div class="review-meta">
          <strong>${esc(r.reviewId)}</strong>
          <span class="badge badge-neutral">${esc(r.productId)}</span>
          <span class="badge ${r.sourceType === "competitor" ? "badge-promo" : "badge-hero"}">${esc(r.sourceType)}</span>
          <span class="badge ${r.rating <= 2 ? "badge-clear" : r.rating === 3 ? "badge-watch" : "badge-hero"}">${r.rating}★</span>
          <span>#${r.rowNumber} · ${esc(r.reviewDate || "-")} · ${esc(r.channel)}</span>
        </div>
        <div>${esc(r.content)}</div>
      </div>`,
    )
    .join("");
  const extra =
    filteredReviews.length > cap
      ? `<p class="muted" style="margin-top:8px">${esc(state.lang === "zh" ? `仅展示前 ${cap} 条，另有 ${filteredReviews.length - cap} 条匹配评论（请使用上方筛选进一步聚焦）。` : `Showing first ${cap} of ${filteredReviews.length} matching reviews.`)}</p>`
      : "";
  return cards + extra;
}

function renderAuditTab() {
  const ds = state.activeDataset;
  const audit = state.importAuditErrors || ds?.audit || null;
  const issues = audit?.issues || [];
  const reviews = ds?.reviews || [];
  const skuIds = Array.from(
    new Set((ds?.products || []).map((p) => p.productId)),
  );
  const filteredReviews = getFilteredReviews();

  return `
    <div class="panel">
      <div class="panel-title">
        <span>${esc(state.lang === "zh" ? "行列级数据质量校验报告" : "Row & Column Data Validation Audit")}</span>
        <span class="muted">${audit ? esc(`Products: ${audit.productRowCount} | Reviews: ${audit.reviewRowCount} | Errors: ${audit.errorCount} | Warnings: ${audit.warningCount}`) : ""}</span>
      </div>
      ${
        issues.length === 0
          ? `<p class="muted">${esc(state.lang === "zh" ? "全部必填字段与数值范围校验通过，未发现错误或告警。" : "All required fields and value bounds passed with zero issues.")}</p>`
          : `<div class="table-wrap"><table>
              <thead><tr>
                <th>${esc(state.lang === "zh" ? "数据表" : "Dataset")}</th>
                <th class="num">${esc(state.lang === "zh" ? "原始行号" : "Row")}</th>
                <th>${esc(state.lang === "zh" ? "字段列" : "Column")}</th>
                <th>${esc(state.lang === "zh" ? "级别" : "Severity")}</th>
                <th>${esc(state.lang === "zh" ? "问题代码" : "Code")}</th>
                <th>${esc(state.lang === "zh" ? "原始值" : "Raw")}</th>
                <th>${esc(state.lang === "zh" ? "说明" : "Detail")}</th>
              </tr></thead>
              <tbody>${issues
                .map(
                  (i) => `<tr>
                    <td>${esc(i.dataset)}</td>
                    <td class="num">#${i.row}</td>
                    <td><code>${esc(i.column)}</code></td>
                    <td><span class="badge ${i.severity === "error" ? "badge-clear" : "badge-watch"}">${esc(i.severity.toUpperCase())}</span></td>
                    <td><code>${esc(i.code)}</code></td>
                    <td>${esc(i.rawValue)}</td>
                    <td style="white-space:normal">${esc(i.message)}</td>
                  </tr>`,
                )
                .join("")}</tbody>
            </table></div>`
      }
    </div>
    <div class="panel">
      <div class="panel-title">
        <span id="review-count-label">${esc(state.lang === "zh" ? `用户与竞品评论证据库（显示 ${filteredReviews.length} / ${reviews.length} 条）` : `Customer & Competitor Reviews (${filteredReviews.length} / ${reviews.length})`)}</span>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;align-items:center">
        <select id="flt-rev-sku" style="padding:5px 8px;border:1px solid var(--border-strong);border-radius:6px">
          <option value="ALL">${esc(state.lang === "zh" ? "全部 SKU" : "All SKUs")}</option>
          ${skuIds.map((id) => `<option value="${esc(id)}" ${state.reviewFilterSku === id ? "selected" : ""}>${esc(id)}</option>`).join("")}
        </select>
        <select id="flt-rev-src" style="padding:5px 8px;border:1px solid var(--border-strong);border-radius:6px">
          <option value="ALL">${esc(state.lang === "zh" ? "自有 + 竞品" : "Own + Competitor")}</option>
          <option value="own" ${state.reviewFilterSource === "own" ? "selected" : ""}>${esc(state.lang === "zh" ? "仅自有商品" : "Own Only")}</option>
          <option value="competitor" ${state.reviewFilterSource === "competitor" ? "selected" : ""}>${esc(state.lang === "zh" ? "仅竞品评价" : "Competitor Only")}</option>
        </select>
        <label style="display:inline-flex;align-items:center;gap:4px;font-size:12px">
          <input type="checkbox" id="flt-rev-neg" ${state.reviewFilterNegOnly ? "checked" : ""}/>
          ${esc(state.lang === "zh" ? "仅看 1–2 星差评痛点" : "1–2★ Pain Points Only")}
        </label>
        <input id="flt-rev-search" type="text" value="${esc(state.reviewSearch)}" placeholder="${esc(state.lang === "zh" ? "按关键词或 R-xxx 检索" : "Filter text or R-xxx")}" style="padding:5px 9px;border:1px solid var(--border-strong);border-radius:6px;min-width:180px"/>
      </div>
      <div id="review-list-container">${renderReviewCardsHtml(filteredReviews)}</div>
    </div>
  `;
}

function renderImportModal() {
  if (!state.showImportModal) return "";
  const modalErrBanner = state.importModalError
    ? `<div class="banner banner-error" style="margin:0 0 12px">${esc(state.importModalError)}</div>`
    : "";
  const errBox = state.importAuditErrors
    ? `<div class="banner banner-error" style="margin:0 0 12px;display:block">
        <strong>${esc(state.lang === "zh" ? `校验未通过（${state.importAuditErrors.errorCount} 处错误）` : `Validation Failed (${state.importAuditErrors.errorCount} error(s))`)}</strong>
        <ul style="margin:6px 0 0;padding-left:18px">
          ${state.importAuditErrors.issues
            .slice(0, 10)
            .map(
              (i) =>
                `<li><code>${esc(i.dataset)}</code> #${i.row} [${esc(i.column)}]: ${esc(i.message)}</li>`,
            )
            .join("")}
        </ul>
      </div>`
    : "";

  return `<div class="modal-backdrop" id="import-backdrop">
    <div class="modal-card" role="dialog" aria-modal="true">
      <div class="panel-title">
        <span>${esc(t("importData"))}</span>
        <button class="btn btn-sm" id="btn-close-modal">✕</button>
      </div>
      ${modalErrBanner}${errBox}
      <div class="field-row">
        <div class="field">
          <label>${esc(state.lang === "zh" ? "数据集名称" : "Dataset Name")}</label>
          <input id="imp-name" type="text" value="${esc(state.importForm.name)}" placeholder="Q4 Selection Batch"/>
        </div>
        <div class="field">
          <label>${esc(state.lang === "zh" ? "币种" : "Currency")}</label>
          <input id="imp-currency" type="text" value="${esc(state.importForm.currency)}" placeholder="CNY"/>
        </div>
      </div>
      <div class="field">
        <label>${esc(state.lang === "zh" ? "商品经营表（必填：product_id, category, sale_price, unit_cost, sales_30d, inventory）" : "Product Operations Table (required: product_id, category, sale_price, unit_cost, sales_30d, inventory)")}</label>
        <div style="display:flex;gap:8px;margin-bottom:6px;align-items:center">
          <select id="imp-prod-fmt" style="width:110px">
            <option value="csv" ${state.importForm.productsFormat === "csv" ? "selected" : ""}>CSV</option>
            <option value="json" ${state.importForm.productsFormat === "json" ? "selected" : ""}>JSON</option>
          </select>
          <input type="file" id="imp-prod-file" accept=".csv,.json,.txt"/>
        </div>
        <textarea id="imp-prod-text" rows="5" placeholder="product_id,title,category,sale_price,unit_cost,shipping_fee,platform_fee_rate,sales_30d,inventory,return_rate,conversion_rate,rating_avg,ad_spend_30d">${esc(state.importForm.productsText)}</textarea>
      </div>
      <div class="field">
        <label>${esc(state.lang === "zh" ? "用户与竞品评论语料（可选：review_id, product_id, source_type, rating, review_date, channel, content）" : "Reviews Corpus (optional: review_id, product_id, source_type, rating, review_date, channel, content)")}</label>
        <div style="display:flex;gap:8px;margin-bottom:6px;align-items:center">
          <select id="imp-rev-fmt" style="width:110px">
            <option value="csv" ${state.importForm.reviewsFormat === "csv" ? "selected" : ""}>CSV</option>
            <option value="json" ${state.importForm.reviewsFormat === "json" ? "selected" : ""}>JSON</option>
          </select>
          <input type="file" id="imp-rev-file" accept=".csv,.json,.txt"/>
        </div>
        <textarea id="imp-rev-text" rows="4" placeholder="review_id,product_id,source_type,rating,review_date,channel,content">${esc(state.importForm.reviewsText)}</textarea>
      </div>
      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:12px">
        <button class="btn" id="btn-cancel-modal">${esc(state.lang === "zh" ? "取消" : "Cancel")}</button>
        <button class="btn btn-primary" id="btn-submit-import" ${state.busy ? "disabled" : ""}>${esc(state.lang === "zh" ? "校验并导入" : "Validate & Import")}</button>
      </div>
    </div>
  </div>`;
}

function render() {
  const root = document.getElementById("app");
  const p = state.analysis?.portfolio;
  const ds = state.activeDataset;
  const cur = state.analysis?.currency || "CNY";

  const kpiHtml = p
    ? `<div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">${esc(state.lang === "zh" ? "组合 30 日 GMV" : "Portfolio 30d GMV")}</div>
          <div class="kpi-val">${esc(cur)} ${fmtNum(p.totalGmv30d, 0)}</div>
          <div class="kpi-sub">${p.skuCount} SKUs · ${ds ? ds.audit.reviewRowCount : 0} ${esc(state.lang === "zh" ? "条评论" : "reviews")}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(state.lang === "zh" ? "加权商品毛利率" : "Weighted Gross Margin")}</div>
          <div class="kpi-val ${p.weightedGrossMarginRate >= 0 ? "num-pos" : "num-neg"}">${fmtPct(p.weightedGrossMarginRate)}</div>
          <div class="kpi-sub">${esc(state.lang === "zh" ? "30日毛利" : "30d GP")} ${fmtNum(p.totalGrossProfit30d, 0)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(state.lang === "zh" ? "组合 30 日净贡献利润" : "30d Net Profit")}</div>
          <div class="kpi-val ${p.totalNetProfit30d >= 0 ? "num-pos" : "num-neg"}">${esc(cur)} ${fmtNum(p.totalNetProfit30d, 0)}</div>
          <div class="kpi-sub">${esc(state.lang === "zh" ? "扣退货/佣金/运费/广告" : "After returns, fees & ads")}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(state.lang === "zh" ? "首选主推 SKU" : "Top Ranked SKU")}</div>
          <div class="kpi-val">${esc(p.topSelectionSkuId || "-")}</div>
          <div class="kpi-sub">${esc(state.lang === "zh" ? `最高毛利 ${p.highestMarginSkuId || "-"}` : `Max GM ${p.highestMarginSkuId || "-"}`)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">${esc(state.lang === "zh" ? "库存与风险预警" : "Inventory & Risk Alerts")}</div>
          <div class="kpi-val ${p.severeOverstockCount > 0 ? "num-neg" : ""}">${p.severeOverstockCount} ${esc(state.lang === "zh" ? "滞销" : "Overstock")} / ${p.stockoutRiskCount} ${esc(state.lang === "zh" ? "紧缺" : "Low")}</div>
          <div class="kpi-sub">${esc(state.lang === "zh" ? `高风险款 ${p.highestRiskSkuId || "-"}` : `Risk SKU ${p.highestRiskSkuId || "-"}`)}</div>
        </div>
      </div>`
    : "";

  let tabContent = "";
  if (state.tab === "compare") tabContent = renderCompareTab();
  else if (state.tab === "promo") tabContent = renderPromoTab();
  else if (state.tab === "report") tabContent = renderReportTab();
  else tabContent = renderAuditTab();

  root.innerHTML = `
    <header class="topbar">
      <div class="brand">
        <img src="./icon.svg" alt="icon"/>
        <div>
          <h1>${esc(t("title"))}</h1>
          <p>${esc(t("subtitle"))}</p>
        </div>
      </div>
      <div class="topbar-actions">
        <button class="btn btn-dark" id="btn-load-sample" ${state.busy ? "disabled" : ""}>${esc(t("loadSample"))}</button>
        <button class="btn btn-dark" id="btn-open-import" ${state.busy ? "disabled" : ""}>${esc(t("importData"))}</button>
        <button class="btn btn-dark" id="btn-toggle-lang">${state.lang === "zh" ? "EN" : "中文"}</button>
      </div>
    </header>
    ${state.error ? `<div class="banner banner-error"><span>${esc(state.error)}</span><button class="btn btn-sm" id="btn-clear-err">✕</button></div>` : ""}
    ${state.notice ? `<div class="banner banner-notice"><span>${esc(state.notice)}</span><button class="btn btn-sm" id="btn-clear-notice">✕</button></div>` : ""}
    <div class="workspace">
      <aside class="sidebar">
        <div class="panel">
          <div class="panel-title"><span>${esc(t("datasetSec"))}</span></div>
          <div class="field">
            <select id="sel-dataset" ${state.busy ? "disabled" : ""}>
              ${
                state.datasets.length === 0
                  ? `<option value="">${esc(state.lang === "zh" ? "暂无数据" : "No dataset")}</option>`
                  : state.datasets
                      .map(
                        (d) =>
                          `<option value="${esc(d.id)}" ${ds && d.id === ds.id ? "selected" : ""}>${esc(d.name)}</option>`,
                      )
                      .join("")
              }
            </select>
          </div>
          ${
            ds
              ? `<div class="muted">
                  <div>${esc(ds.source)}</div>
                  <div style="margin-top:4px">SKUs: <strong>${ds.audit.productRowCount}</strong> · Reviews: <strong>${ds.audit.reviewRowCount}</strong> (${ds.audit.ownReviewCount} own / ${ds.audit.competitorReviewCount} comp) · Warnings: <strong>${ds.audit.warningCount}</strong></div>
                </div>`
              : ""
          }
        </div>
        <div class="panel">
          <div class="panel-title"><span>${esc(t("promoSec"))}</span></div>
          <div class="chip-row">
            <button class="chip promo-preset" data-disc="0.10" ${state.busy ? "disabled" : ""}>9折 (-10%)</button>
            <button class="chip promo-preset" data-disc="0.15" ${state.busy ? "disabled" : ""}>85折 (-15%)</button>
            <button class="chip promo-preset" data-disc="0.20" ${state.busy ? "disabled" : ""}>8折 (-20%)</button>
            <button class="chip promo-preset" data-disc="0.30" ${state.busy ? "disabled" : ""}>7折 (-30%)</button>
            <button class="chip promo-preset" data-disc="0.50" ${state.busy ? "disabled" : ""}>5折清仓 (-50%)</button>
          </div>
          <div class="field">
            <label>${esc(state.lang === "zh" ? "促销方式" : "Promotion Mode")}</label>
            <select id="inp-promo-mode" ${state.busy ? "disabled" : ""}>
              <option value="discount_rate" ${state.promoConfig.mode === "discount_rate" ? "selected" : ""}>${esc(state.lang === "zh" ? "统一折扣率 (%)" : "Discount Rate (%)")}</option>
              <option value="target_price" ${state.promoConfig.mode === "target_price" ? "selected" : ""}>${esc(state.lang === "zh" ? "统一目标促销价" : "Target Promo Price")}</option>
            </select>
          </div>
          ${
            state.promoConfig.mode === "discount_rate"
              ? `<div class="field">
                  <label id="disc-range-label">${esc(discountLabelText(state.promoConfig.discountRate))}</label>
                  <input id="inp-disc-range" type="range" min="0" max="95" step="1" value="${Math.round(state.promoConfig.discountRate * 100)}" ${state.busy ? "disabled" : ""}/>
                </div>`
              : `<div class="field">
                  <label>${esc(state.lang === "zh" ? "目标统一促销价" : "Target Promo Price")}</label>
                  <input id="inp-target-price" type="number" min="0.01" step="1" value="${esc(state.promoConfig.targetPrice ?? 99)}" ${state.busy ? "disabled" : ""}/>
                </div>`
          }
          <div class="field">
            <label>${esc(state.lang === "zh" ? "额外单件促销成本（赠品/满减券）" : "Extra Promo Cost / Unit")}</label>
            <input id="inp-extra-cost" type="number" min="0" step="1" value="${esc(state.promoConfig.extraPromoCostPerUnit)}" ${state.busy ? "disabled" : ""}/>
          </div>
          <button class="btn btn-primary" style="width:100%" id="btn-run-promo" ${state.busy ? "disabled" : ""}>${esc(t("applyPromo"))}</button>
        </div>
        <div class="panel">
          <div class="panel-title"><span>${esc(t("nlPromoSec"))}</span></div>
          <div class="field">
            <textarea id="inp-nl-promo" placeholder="${esc(t("nlPromoPlaceholder"))}">${esc(state.nlPromoPrompt)}</textarea>
          </div>
          <button class="btn" style="width:100%" id="btn-nl-promo" ${state.busy ? "disabled" : ""}>${esc(t("nlPromoBtn"))}</button>
          ${state.nlPromoExplanation ? `<p class="muted" style="margin-top:8px">${esc(state.nlPromoExplanation)}</p>` : ""}
        </div>
      </aside>
      <main class="main-col">
        ${kpiHtml}
        <div class="tabs">
          <button class="tab-btn ${state.tab === "compare" ? "active" : ""}" data-tab="compare">${esc(t("tabCompare"))}</button>
          <button class="tab-btn ${state.tab === "promo" ? "active" : ""}" data-tab="promo">${esc(t("tabPromo"))}</button>
          <button class="tab-btn ${state.tab === "report" ? "active" : ""}" data-tab="report">${esc(t("tabReport"))}</button>
          <button class="tab-btn ${state.tab === "audit" ? "active" : ""}" data-tab="audit">${esc(t("tabAudit"))}</button>
        </div>
        ${tabContent}
      </main>
    </div>
    <footer class="disclaimer">${esc(t("disclaimer"))}</footer>
    ${renderImportModal()}
  `;

  bindEvents();
}

function resetDatasetViewFilters() {
  state.selectedSkuId = null;
  state.reviewFilterSku = "ALL";
  state.importAuditErrors = null;
  state.importModalError = "";
}

function bindEvents() {
  const on = (id, ev, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(ev, fn);
  };

  on("btn-toggle-lang", "click", () => {
    state.lang = state.lang === "zh" ? "en" : "zh";
    render();
  });
  on("btn-clear-err", "click", () => {
    state.error = "";
    render();
  });
  on("btn-clear-notice", "click", () => {
    state.notice = "";
    render();
  });

  on("btn-load-sample", "click", async () => {
    if (state.busy) return;
    state.busy = true;
    state.busyText = "...";
    state.error = "";
    state.notice = "";
    resetDatasetViewFilters();
    render();
    try {
      await apiFetch("/presets/sample", { method: "POST", body: "{}" });
      await refreshState();
      state.notice =
        state.lang === "zh"
          ? "已加载 8 SKU / 48 评论固定核验样表。"
          : "Loaded 8-SKU / 48-review fixed sample dataset.";
    } catch (e) {
      state.error = e.message;
    } finally {
      state.busy = false;
      render();
    }
  });

  on("btn-open-import", "click", () => {
    state.showImportModal = true;
    state.importAuditErrors = null;
    state.importModalError = "";
    render();
  });

  on("sel-dataset", "change", async (e) => {
    if (state.busy) return;
    const id = e.target.value;
    if (!id) return;
    state.busy = true;
    state.error = "";
    state.notice = "";
    resetDatasetViewFilters();
    render();
    try {
      await apiFetch("/datasets/select", {
        method: "POST",
        body: JSON.stringify({ datasetId: id }),
      });
      await refreshState();
    } catch (err) {
      state.error = err.message;
    } finally {
      state.busy = false;
      render();
    }
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tab = btn.dataset.tab;
      render();
    });
  });

  document.querySelectorAll("[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const k = th.dataset.sort;
      if (state.sortBy === k) {
        state.sortDir = state.sortDir === "asc" ? "desc" : "asc";
      } else {
        state.sortBy = k;
        state.sortDir = "desc";
      }
      render();
    });
  });

  document.querySelectorAll("[data-select-sku], .svg-sku-dot").forEach((el) => {
    el.addEventListener("click", () => {
      const sku = el.dataset.selectSku || el.dataset.sku;
      state.selectedSkuId = state.selectedSkuId === sku ? null : sku;
      render();
    });
  });

  document.querySelectorAll(".promo-preset").forEach((chip) => {
    chip.addEventListener("click", async () => {
      if (state.busy) return;
      state.promoConfig.mode = "discount_rate";
      state.promoConfig.discountRate = Number(chip.dataset.disc);
      state.promoConfig.skuOverrides = {};
      await runPromoSimulate();
    });
  });

  on("inp-promo-mode", "change", (e) => {
    state.notice = "";
    state.promoConfig.mode = e.target.value;
    if (
      state.promoConfig.mode === "target_price" &&
      !state.promoConfig.targetPrice
    ) {
      state.promoConfig.targetPrice = 99;
    }
    render();
  });

  // Update slider label in-place without re-rendering DOM (preserves smooth pointer drag)
  on("inp-disc-range", "input", (e) => {
    state.promoConfig.discountRate = Number(e.target.value) / 100;
    if (state.notice) {
      state.notice = "";
      document.querySelector(".banner-notice")?.remove();
    }
    const lbl = document.getElementById("disc-range-label");
    if (lbl)
      lbl.textContent = discountLabelText(state.promoConfig.discountRate);
  });

  on("inp-target-price", "change", (e) => {
    state.notice = "";
    const v = Number(e.target.value);
    if (Number.isFinite(v) && v >= 0.01) state.promoConfig.targetPrice = v;
    document.querySelector(".banner-notice")?.remove();
  });
  on("inp-extra-cost", "change", (e) => {
    state.notice = "";
    const v = Number(e.target.value);
    state.promoConfig.extraPromoCostPerUnit =
      Number.isFinite(v) && v >= 0 ? v : 0;
    document.querySelector(".banner-notice")?.remove();
  });
  on("btn-run-promo", "click", runPromoSimulate);
  on("btn-reset-overrides", "click", async () => {
    if (state.busy) return;
    state.promoConfig.skuOverrides = {};
    await runPromoSimulate();
  });

  document.querySelectorAll(".sku-ov-disc").forEach((inp) => {
    inp.addEventListener("change", async (e) => {
      if (state.busy) return;
      const sku = e.target.dataset.sku;
      if (!sku || FORBIDDEN_KEYS.has(sku)) return;
      const pct = Math.min(95, Math.max(0, Number(e.target.value) || 0));
      const existingOverrides = state.promoConfig.skuOverrides || {};
      const prev = Object.prototype.hasOwnProperty.call(existingOverrides, sku)
        ? existingOverrides[sku]
        : undefined;
      const nextOv = { mode: "discount_rate", discountRate: pct / 100 };
      if (prev && typeof prev.extraPromoCostPerUnit === "number") {
        nextOv.extraPromoCostPerUnit = prev.extraPromoCostPerUnit;
      }
      state.promoConfig.skuOverrides = {
        ...existingOverrides,
        [sku]: nextOv,
      };
      await runPromoSimulate();
    });
  });

  on("inp-nl-promo", "input", (e) => {
    state.nlPromoPrompt = e.target.value;
  });
  on("btn-nl-promo", "click", async () => {
    if (state.busy || !state.nlPromoPrompt.trim()) return;
    state.busy = true;
    state.busyText = state.lang === "zh" ? "Agent 解析中..." : "Parsing...";
    state.error = "";
    state.notice = "";
    render();
    try {
      const res = await apiFetch("/agent/parse-promo", {
        method: "POST",
        body: JSON.stringify({ prompt: state.nlPromoPrompt }),
      });
      state.promoConfig = res.promoConfig;
      state.analysis = res.analysis;
      if (res.reports) state.reports = res.reports;
      syncActiveReportForAnalysis(state.analysis, state.reports);
      state.nlPromoExplanation = res.explanation || "";
      state.tab = "promo";
      state.notice =
        state.lang === "zh"
          ? "Agent 已解析自然语言促销方案并完成保本试算。"
          : "Agent parsed promotion scenario and updated break-even metrics.";
    } catch (err) {
      state.error = err.message;
    } finally {
      state.busy = false;
      render();
    }
  });

  on("inp-report-focus", "input", (e) => {
    state.reportFocusPrompt = e.target.value;
  });
  on("btn-gen-report", "click", async () => {
    if (state.busy) return;
    state.busy = true;
    state.busyText =
      state.lang === "zh"
        ? "Agent 正在聚类评论并生成可溯源报告..."
        : "Generating traceable AI report...";
    state.error = "";
    state.reportError = "";
    state.notice = "";
    render();
    try {
      const res = await apiFetch("/agent/report", {
        method: "POST",
        body: JSON.stringify({
          language: state.lang,
          focusPrompt: state.reportFocusPrompt,
        }),
      });
      state.reports = res.reports || [res.report, ...state.reports];
      state.activeReportId = res.report.id;
      state.reportError = "";
      state.notice =
        state.lang === "zh"
          ? `AI 策略报告已生成，自动溯源核验得分 ${res.report.traceability.scorePct}%。`
          : `AI strategy report generated (traceability score ${res.report.traceability.scorePct}%).`;
    } catch (err) {
      state.notice = "";
      state.error = err.message;
      state.reportError = err.message;
      state.activeReportId = null;
    } finally {
      state.busy = false;
      render();
    }
  });

  on("sel-report-history", "change", (e) => {
    state.activeReportId = e.target.value || null;
    render();
  });

  on("btn-export-csv", "click", () =>
    downloadApi("/export/ledger?format=csv", "ecommerce-ledger.csv"),
  );
  on("btn-export-json", "click", () =>
    downloadApi("/export/ledger?format=json", "ecommerce-ledger.json"),
  );
  on("btn-export-report-md", "click", () => {
    const id = state.activeReportId || "";
    downloadApi(
      `/export/report?format=md${id ? `&id=${encodeURIComponent(id)}` : ""}`,
      "ecommerce-strategy-report.md",
    );
  });
  on("btn-export-report-json", "click", () => {
    const id = state.activeReportId || "";
    downloadApi(
      `/export/report?format=json${id ? `&id=${encodeURIComponent(id)}` : ""}`,
      "ecommerce-strategy-report.json",
    );
  });

  // Review filters (in-place DOM update for search box so IME & focus are never disrupted)
  const updateReviewListInPlace = () => {
    const filtered = getFilteredReviews();
    const total = state.activeDataset?.reviews?.length || 0;
    const lbl = document.getElementById("review-count-label");
    if (lbl) {
      lbl.textContent =
        state.lang === "zh"
          ? `用户与竞品评论证据库（显示 ${filtered.length} / ${total} 条）`
          : `Customer & Competitor Reviews (${filtered.length} / ${total})`;
    }
    const container = document.getElementById("review-list-container");
    if (container) container.innerHTML = renderReviewCardsHtml(filtered);
  };

  on("flt-rev-sku", "change", (e) => {
    state.reviewFilterSku = e.target.value;
    updateReviewListInPlace();
  });
  on("flt-rev-src", "change", (e) => {
    state.reviewFilterSource = e.target.value;
    updateReviewListInPlace();
  });
  on("flt-rev-neg", "change", (e) => {
    state.reviewFilterNegOnly = e.target.checked;
    updateReviewListInPlace();
  });
  let isComposing = false;
  on("flt-rev-search", "compositionstart", () => {
    isComposing = true;
  });
  on("flt-rev-search", "compositionend", (e) => {
    isComposing = false;
    state.reviewSearch = e.target.value;
    updateReviewListInPlace();
  });
  on("flt-rev-search", "input", (e) => {
    state.reviewSearch = e.target.value;
    if (!isComposing) updateReviewListInPlace();
  });

  // Import modal events
  const closeModal = () => {
    state.showImportModal = false;
    state.importAuditErrors = null;
    state.importModalError = "";
    render();
  };
  on("btn-close-modal", "click", closeModal);
  on("btn-cancel-modal", "click", closeModal);
  on("import-backdrop", "click", (e) => {
    if (e.target.id === "import-backdrop") closeModal();
  });
  on("imp-name", "input", (e) => {
    state.importForm.name = e.target.value;
  });
  on("imp-currency", "input", (e) => {
    state.importForm.currency = e.target.value;
  });
  on("imp-prod-fmt", "change", (e) => {
    state.importForm.productsFormat = e.target.value;
  });
  on("imp-prod-text", "input", (e) => {
    state.importForm.productsText = e.target.value;
  });
  on("imp-rev-fmt", "change", (e) => {
    state.importForm.reviewsFormat = e.target.value;
  });
  on("imp-rev-text", "input", (e) => {
    state.importForm.reviewsText = e.target.value;
  });

  const bindFileInput = (id, textKey, fmtKey) => {
    on(id, "change", async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      if (f.size > MAX_CLIENT_FILE_BYTES) {
        state.importModalError = `File "${f.name}" exceeds 5 MiB limit.`;
        render();
        return;
      }
      state.importModalError = "";
      state.importForm[textKey] = await f.text();
      if (f.name.toLowerCase().endsWith(".json")) {
        state.importForm[fmtKey] = "json";
      } else {
        state.importForm[fmtKey] = "csv";
      }
      if (!state.importForm.name && textKey === "productsText") {
        state.importForm.name = f.name.replace(/\.[^.]+$/, "");
      }
      render();
    });
  };
  bindFileInput("imp-prod-file", "productsText", "productsFormat");
  bindFileInput("imp-rev-file", "reviewsText", "reviewsFormat");

  on("btn-submit-import", "click", async () => {
    if (state.busy) return;
    state.busy = true;
    state.importModalError = "";
    state.importAuditErrors = null;
    render();
    try {
      await apiFetch("/datasets/import", {
        method: "POST",
        body: JSON.stringify(state.importForm),
      });
      state.showImportModal = false;
      resetDatasetViewFilters();
      await refreshState();
      state.tab = "compare";
      state.notice =
        state.lang === "zh"
          ? "数据导入并校验通过，已更新选品对比与促销试算。"
          : "Dataset imported and validated cleanly.";
    } catch (err) {
      if (err.data?.audit) {
        state.importAuditErrors = err.data.audit;
      } else {
        state.importModalError = err.message;
      }
    } finally {
      state.busy = false;
      render();
    }
  });
}

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && state.showImportModal) {
    state.showImportModal = false;
    state.importAuditErrors = null;
    state.importModalError = "";
    render();
  }
});

async function runPromoSimulate() {
  if (state.busy) return;
  state.busy = true;
  state.error = "";
  state.notice = "";
  render();
  try {
    const res = await apiFetch("/promo/simulate", {
      method: "POST",
      body: JSON.stringify(state.promoConfig),
    });
    state.promoConfig = res.promoConfig;
    state.analysis = res.analysis;
    if (res.reports) state.reports = res.reports;
    syncActiveReportForAnalysis(state.analysis, state.reports);
  } catch (err) {
    state.error = err.message;
  } finally {
    state.busy = false;
    render();
  }
}

async function refreshState() {
  const data = await apiFetch("/state");
  state.activeDataset = data.activeDataset || null;
  state.datasets = data.datasets || [];
  if (data.promoConfig) state.promoConfig = data.promoConfig;
  state.analysis = data.analysis || null;
  state.reports = data.reports || [];
  syncActiveReportForAnalysis(state.analysis, state.reports);
}

(async function init() {
  try {
    await refreshState();
  } catch (err) {
    state.error = err.message;
  }
  render();
})();
