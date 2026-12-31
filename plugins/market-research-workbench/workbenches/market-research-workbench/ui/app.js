const state = {
  lang: "zh",
  tab: "charts", // charts | ledger | report | audit
  chartWindow: "3y", // 1y | 3y | all
  activeDataset: null,
  datasets: [],
  config: {
    ruleType: "dual_ma",
    maType: "sma",
    shortPeriod: 20,
    longPeriod: 60,
    rsiPeriod: 14,
    rsiMaxEntry: 70,
    bbPeriod: 20,
    bbStdDev: 2,
    executionTiming: "t1_close",
    startDate: "",
    endDate: "",
    initialCapital: 100000,
    commissionBps: 0,
    slippageBps: 0,
    riskFreeRate: 0,
  },
  backtest: null,
  reports: [],
  activeReportId: null,
  reportError: "",
  nlPrompt: "",
  lastParse: null,
  busy: false,
  busyText: "",
  error: "",
  notice: "",
  highlightedId: null,
  showImportModal: false,
  importForm: {
    symbol: "",
    name: "",
    source: "",
    cutoffDate: "",
    isIntraday: false,
    csv: "",
  },
};

const I18N = {
  zh: {
    title: "AI 市场投研与策略回测工作台",
    subtitle: "无未来函数历史回测 · 基准对照 · 可溯源 AI 投研复盘",
    loadCh10: "一键复跑 DSH 第10章 (000985)",
    importCsv: "导入 OHLCV 行情",
    datasetSec: "历史行情与来源元数据",
    noDataset: "尚未加载历史行情",
    nlSec: "AI 自然语言策略配置",
    nlPlaceholder:
      "例：用中证全指 2020-01-01 至 2026-08-19，做 10/30 日 EMA 双均线，次日开盘成交，手续费万五，滑点万五",
    nlParseBtn: "Agent 解析并回测",
    paramsSec: "策略与无未来函数口径",
    ruleType: "规则类型",
    maType: "均线类型",
    shortP: "短周期",
    longP: "长周期",
    execTiming: "信号确认后成交时点",
    t1Close: "T+1 收盘成交 (DSH 第10章口径)",
    t1Open: "T+1 开盘成交",
    startDate: "开始日 (空=全历史)",
    endDate: "结束日 (空=截止日)",
    initCap: "初始资金",
    commBps: "单边手续费 (bps)",
    slipBps: "单边滑点 (bps)",
    runBacktest: "执行无未来函数回测",
    tabCharts: "K 线与净值曲线",
    tabLedger: "持有段与成交账本",
    tabReport: "AI 投研复盘报告",
    tabAudit: "数据审计与规则口径",
    genReport: "Agent 生成可溯源投研报告",
    exportMd: "导出 Markdown",
    exportJson: "导出 JSON",
    exportCsv: "导出成交 CSV",
    disclaimer:
      "边界说明：本工作台所有信号、净值与指标均由历史行情确定性计算，AI 报告仅依据回测账本生成并自动做溯源核验。结果仅用于研究演示，不构成任何投资建议。",
  },
  en: {
    title: "AI Market Research & Backtest Workbench",
    subtitle:
      "Lookahead-free backtesting · Benchmark comparison · Traceable AI review",
    loadCh10: "Load DSH Ch10 Preset (000985)",
    importCsv: "Import OHLCV CSV",
    datasetSec: "Market Data & Provenance",
    noDataset: "No dataset loaded",
    nlSec: "AI Natural-Language Strategy",
    nlPlaceholder:
      "e.g. Backtest 2020-01-01 to 2026-08-19 with 10/30 EMA, T+1 open fill, 5 bps commission and 5 bps slippage",
    nlParseBtn: "Parse & Run via Agent",
    paramsSec: "Strategy & Execution Parameters",
    ruleType: "Rule Template",
    maType: "MA Type",
    shortP: "Short Period",
    longP: "Long Period",
    execTiming: "Post-Signal Execution",
    t1Close: "T+1 Close (DSH Ch10 default)",
    t1Open: "T+1 Open",
    startDate: "Start Date (blank = full)",
    endDate: "End Date (blank = cutoff)",
    initCap: "Initial Capital",
    commBps: "Commission (bps/side)",
    slipBps: "Slippage (bps/side)",
    runBacktest: "Run Lookahead-Free Backtest",
    tabCharts: "K-Line & Equity Curves",
    tabLedger: "Segments & Trade Ledger",
    tabReport: "AI Research Report",
    tabAudit: "Data Audit & Rule Spec",
    genReport: "Generate Traceable AI Report",
    exportMd: "Export Markdown",
    exportJson: "Export JSON",
    exportCsv: "Export Trades CSV",
    disclaimer:
      "Research Disclaimer: Signals, fills, and metrics are computed deterministically from historical OHLCV data without lookahead; AI reports are audited against the ledger. For research demonstration only, not investment advice.",
  },
};

function t(key) {
  return (I18N[state.lang] && I18N[state.lang][key]) || I18N.zh[key] || key;
}

function esc(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function fmtPct(v, digits = 2, signed = true) {
  if (typeof v !== "number" || !Number.isFinite(v)) return "-";
  const s = signed && v > 0 ? "+" : "";
  return `${s}${(v * 100).toFixed(digits)}%`;
}

function fmtNum(v, digits = 2) {
  if (typeof v !== "number" || !Number.isFinite(v)) return "-";
  return v.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function numClass(v) {
  if (typeof v !== "number" || !Number.isFinite(v)) return "";
  if (v > 0) return "num-pos";
  if (v < 0) return "num-neg";
  return "";
}

async function apiFetch(path, options = {}) {
  const clean = path.startsWith("/api/") ? path.slice(4) : path;
  const url = `../api${clean}`;
  const res = await fetch(url, {
    cache: "no-store",
    headers: { "content-type": "application/json", ...(options.headers || {}) },
    ...options,
  });
  const text = await res.text();
  let data;
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { error: text };
  }
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

function setBusy(busy, text = "") {
  state.busy = busy;
  state.busyText = text;
  render();
}

function syncActiveReportForBacktest(bt, reports = state.reports) {
  state.reportError = "";
  const matched = bt
    ? (reports || []).find((r) => r.backtestId === bt.id) || null
    : null;
  state.activeReportId = matched ? matched.id : null;
}

async function loadInitialState() {
  try {
    const data = await apiFetch("/api/state");
    state.activeDataset = data.activeDataset || null;
    state.datasets = data.datasets || [];
    if (data.config) state.config = { ...state.config, ...data.config };
    state.backtest = data.backtest || null;
    state.reports = data.reports || [];
    syncActiveReportForBacktest(state.backtest, state.reports);
  } catch (err) {
    state.error = err.message;
  }
  render();
}

async function runDshPreset() {
  state.error = "";
  state.notice = "";
  setBusy(
    true,
    state.lang === "zh"
      ? "正在加载中证全指 000985 并复跑 DSH 第10章回测..."
      : "Loading CSI All Share 000985 & running DSH Ch10 preset...",
  );
  try {
    const data = await apiFetch("/api/presets/dsh-ch10", {
      method: "POST",
      body: "{}",
    });
    state.activeDataset = data.dataset;
    state.datasets = data.datasets || state.datasets;
    state.config = data.config;
    state.backtest = data.backtest;
    state.reports = data.reports || state.reports;
    syncActiveReportForBacktest(state.backtest, state.reports);
    state.notice =
      state.lang === "zh"
        ? `已加载中证全指（000985.CSI，${data.dataset.rowCount} 根完整日线，截止 ${data.dataset.cutoffDate}）并完成 20/60 SMA 无未来函数回测。`
        : `Loaded CSI All Share (000985.CSI, ${data.dataset.rowCount} closed daily bars through ${data.dataset.cutoffDate}) and ran 20/60 SMA backtest.`;
  } catch (err) {
    state.error = err.message;
  } finally {
    setBusy(false);
  }
}

async function runCurrentBacktest() {
  state.error = "";
  state.notice = "";
  setBusy(
    true,
    state.lang === "zh"
      ? "正在执行无未来函数回测..."
      : "Running lookahead-free backtest...",
  );
  try {
    const data = await apiFetch("/api/backtest/run", {
      method: "POST",
      body: JSON.stringify({ config: state.config }),
    });
    state.config = data.config;
    state.backtest = data.backtest;
    if (data.reports) state.reports = data.reports;
    syncActiveReportForBacktest(state.backtest, state.reports);
  } catch (err) {
    state.error = err.message;
  } finally {
    setBusy(false);
  }
}

async function selectDataset(datasetId) {
  state.error = "";
  setBusy(
    true,
    state.lang === "zh" ? "正在切换行情数据集..." : "Switching dataset...",
  );
  try {
    const data = await apiFetch("/api/datasets/select", {
      method: "POST",
      body: JSON.stringify({ datasetId }),
    });
    state.activeDataset = data.activeDataset;
    state.config = data.config;
    state.backtest = data.backtest;
    if (data.reports) state.reports = data.reports;
    syncActiveReportForBacktest(state.backtest, state.reports);
  } catch (err) {
    state.error = err.message;
  } finally {
    setBusy(false);
  }
}

async function parseNlStrategy() {
  if (!state.nlPrompt.trim()) {
    state.error =
      state.lang === "zh"
        ? "请先输入自然语言策略指令。"
        : "Please enter a natural-language strategy prompt first.";
    render();
    return;
  }
  state.error = "";
  state.notice = "";
  setBusy(
    true,
    state.lang === "zh"
      ? "正在调用 PenguinHarness Agent 解析策略参数并执行回测..."
      : "Invoking PenguinHarness Agent to parse strategy & run backtest...",
  );
  try {
    const data = await apiFetch("/api/agent/parse-strategy", {
      method: "POST",
      body: JSON.stringify({
        prompt: state.nlPrompt,
        config: state.config,
        autoRun: Boolean(state.activeDataset),
      }),
    });
    state.lastParse = data.parsed;
    state.config = data.config;
    if (data.reports) state.reports = data.reports;
    if (data.backtest) {
      state.backtest = data.backtest;
      syncActiveReportForBacktest(state.backtest, state.reports);
    }
    state.notice = data.parsed.explanation;
  } catch (err) {
    state.error = err.message;
  } finally {
    setBusy(false);
  }
}

async function generateAiReport() {
  state.error = "";
  state.notice = "";
  state.reportError = "";
  setBusy(
    true,
    state.lang === "zh"
      ? "正在调用 PenguinHarness Agent 生成投研复盘报告并进行账本溯源校验..."
      : "Invoking PenguinHarness Agent to generate & audit research report...",
  );
  try {
    const data = await apiFetch("/api/agent/report", {
      method: "POST",
      body: JSON.stringify({ language: state.lang }),
    });
    state.reports = data.reports || [data.report];
    state.activeReportId = data.report.id;
    state.reportError = "";
    state.tab = "report";
    state.notice = data.report.traceability.summary;
  } catch (err) {
    state.error = err.message;
    state.reportError = err.message;
    state.activeReportId = null;
    state.tab = "report";
  } finally {
    setBusy(false);
  }
}

async function submitImportCsv() {
  state.error = "";
  const f = state.importForm;
  if (!f.symbol.trim() || !f.source.trim() || !f.csv.trim()) {
    state.error =
      state.lang === "zh"
        ? "标的代码、数据来源与 CSV 行情正文均为必填项。"
        : "Symbol, data source, and CSV OHLCV content are required.";
    render();
    return;
  }
  setBusy(
    true,
    state.lang === "zh"
      ? "正在导入行情并执行数据质量审计..."
      : "Importing OHLCV and running data quality audit...",
  );
  try {
    const data = await apiFetch("/api/datasets/import", {
      method: "POST",
      body: JSON.stringify({
        symbol: f.symbol.trim(),
        name: f.name.trim() || f.symbol.trim(),
        source: f.source.trim(),
        cutoffDate: f.cutoffDate.trim(),
        isIntraday: f.isIntraday,
        csv: f.csv,
      }),
    });
    state.activeDataset = data.dataset;
    state.datasets = data.datasets || state.datasets;
    state.config = data.config;
    state.backtest = data.backtest;
    if (data.reports) state.reports = data.reports;
    syncActiveReportForBacktest(state.backtest, state.reports);
    state.showImportModal = false;
    state.notice = data.audit.summary;
    state.tab =
      data.audit.warningCount > 0 || data.audit.errorCount > 0
        ? "audit"
        : "charts";
  } catch (err) {
    state.error = err.message;
  } finally {
    setBusy(false);
  }
}

function downloadUrl(urlPath) {
  const clean = urlPath.startsWith("/api/") ? urlPath.slice(4) : urlPath;
  const a = document.createElement("a");
  a.href = `../api${clean}`;
  a.download = "";
  a.rel = "noopener";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/* ---------- Pure SVG Charts ---------- */

function sliceWindow(series) {
  if (!series || series.length === 0) return [];
  if (state.chartWindow === "1y") return series.slice(-252);
  if (state.chartWindow === "3y") return series.slice(-756);
  return series;
}

function renderKlineSvg(bt) {
  const full = sliceWindow(bt.klineSeries || []);
  if (full.length === 0) return "";

  const W = 860;
  const H = 310;
  const padL = 56;
  const padR = 36;
  const padT = 18;
  const padB = 26;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  let minP = Infinity;
  let maxP = -Infinity;
  for (const p of full) {
    minP = Math.min(minP, p.low);
    maxP = Math.max(maxP, p.high);
    if (bt.config.ruleType === "bollinger_reversion") {
      if (p.upperBand !== null) {
        minP = Math.min(minP, p.upperBand);
        maxP = Math.max(maxP, p.upperBand);
      }
      if (p.lowerBand !== null) {
        minP = Math.min(minP, p.lowerBand);
        maxP = Math.max(maxP, p.lowerBand);
      }
    } else {
      if (p.shortMa !== null) {
        minP = Math.min(minP, p.shortMa);
        maxP = Math.max(maxP, p.shortMa);
      }
      if (p.longMa !== null) {
        minP = Math.min(minP, p.longMa);
        maxP = Math.max(maxP, p.longMa);
      }
    }
  }
  const span = Math.max(1e-6, maxP - minP);
  const priceDecimals = span < 1 ? 4 : span < 20 ? 2 : span < 200 ? 1 : 0;
  minP -= span * 0.05;
  maxP += span * 0.05;

  const xOf = (i) =>
    padL + (full.length === 1 ? plotW / 2 : (i / (full.length - 1)) * plotW);
  const yOf = (v) => padT + ((maxP - v) / (maxP - minP)) * plotH;

  // Grid lines
  let grid = "";
  for (let k = 0; k <= 4; k++) {
    const val = minP + ((maxP - minP) * k) / 4;
    const y = yOf(val);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e9eef5" stroke-width="1" />`;
    grid += `<text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748b" font-family="monospace">${val.toFixed(priceDecimals)}</text>`;
  }

  // X ticks
  const tickCount = 6;
  let xTicks = "";
  for (let k = 0; k <= tickCount; k++) {
    const idx = Math.min(
      full.length - 1,
      Math.round((k * (full.length - 1)) / tickCount),
    );
    const x = xOf(idx);
    xTicks += `<text x="${x.toFixed(1)}" y="${H - 7}" text-anchor="middle" font-size="10" fill="#64748b" font-family="monospace">${esc(full[idx].date)}</text>`;
  }

  // Candlesticks (use full candles when <= 400 bars; OHLC bars / close line when > 400)
  let priceLayer = "";
  if (full.length <= 420) {
    const cw = Math.max(1.6, Math.min(6, (plotW / full.length) * 0.68));
    for (let i = 0; i < full.length; i++) {
      const p = full[i];
      const x = xOf(i);
      const isUp = p.close >= p.open;
      const color = isUp ? "#d63d2d" : "#12805c";
      const yH = yOf(p.high);
      const yL = yOf(p.low);
      const yTop = yOf(Math.max(p.open, p.close));
      const yBot = yOf(Math.min(p.open, p.close));
      const bodyH = Math.max(1, yBot - yTop);
      priceLayer += `<line x1="${x.toFixed(1)}" y1="${yH.toFixed(1)}" x2="${x.toFixed(1)}" y2="${yL.toFixed(1)}" stroke="${color}" stroke-width="1" />`;
      priceLayer += `<rect x="${(x - cw / 2).toFixed(1)}" y="${yTop.toFixed(1)}" width="${cw.toFixed(1)}" height="${bodyH.toFixed(1)}" fill="${color}" />`;
    }
  } else {
    // High-density mode: draw crisp close polyline (up to 600 points)
    const step = Math.max(1, Math.floor(full.length / 600));
    let pts = "";
    for (let i = 0; i < full.length; i += step) {
      pts += `${xOf(i).toFixed(1)},${yOf(full[i].close).toFixed(1)} `;
    }
    const last = full.length - 1;
    pts += `${xOf(last).toFixed(1)},${yOf(full[last].close).toFixed(1)}`;
    priceLayer = `<polyline fill="none" stroke="#334155" stroke-width="1.4" points="${pts}" />`;
  }

  const linePath = (getter, color, width = 1.5, dash = "") => {
    let d = "";
    const step = full.length > 900 ? Math.floor(full.length / 450) : 1;
    let started = false;
    let lastDrawn = -1;
    for (let i = 0; i < full.length; i += step) {
      const v = getter(full[i]);
      if (v === null || v === undefined) {
        started = false;
        continue;
      }
      d += `${started ? "L" : "M"}${xOf(i).toFixed(1)},${yOf(v).toFixed(1)} `;
      started = true;
      lastDrawn = i;
    }
    const lastIdx = full.length - 1;
    if (lastDrawn !== lastIdx && lastIdx >= 0) {
      const vLast = getter(full[lastIdx]);
      if (vLast !== null && vLast !== undefined) {
        d += `${started ? "L" : "M"}${xOf(lastIdx).toFixed(1)},${yOf(vLast).toFixed(1)} `;
      }
    }
    if (!d) return "";
    return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ""} />`;
  };

  const maShortPath =
    bt.config.ruleType === "bollinger_reversion"
      ? linePath((p) => p.upperBand, "#d97706", 1.2, "4,3")
      : linePath((p) => p.shortMa, "#d97706", 1.6);
  const maLongPath =
    bt.config.ruleType === "bollinger_reversion"
      ? linePath((p) => p.lowerBand, "#6d28d9", 1.2, "4,3")
      : linePath((p) => p.longMa, "#6d28d9", 1.6);

  // Signal / Fill markers
  const fillBasisLbl =
    bt.config.executionTiming === "t1_open" ? "T+1 Open" : "T+1 Close";
  let markers = "";
  for (let i = 0; i < full.length; i++) {
    const p = full[i];
    const fillPx = bt.config.executionTiming === "t1_open" ? p.open : p.close;
    if (p.fill === "BUY") {
      const x = xOf(i);
      const y = yOf(p.low) + 9;
      markers += `<polygon points="${x.toFixed(1)},${(y - 7).toFixed(1)} ${(x - 5).toFixed(1)},${(y + 2).toFixed(1)} ${(x + 5).toFixed(1)},${(y + 2).toFixed(1)}" fill="#d63d2d" stroke="#ffffff" stroke-width="0.8"><title>BUY Fill ${esc(p.date)} (${fillBasisLbl} @ ${fillPx.toFixed(2)})</title></polygon>`;
    } else if (p.fill === "SELL") {
      const x = xOf(i);
      const y = yOf(p.high) - 9;
      markers += `<polygon points="${x.toFixed(1)},${(y + 7).toFixed(1)} ${(x - 5).toFixed(1)},${(y - 2).toFixed(1)} ${(x + 5).toFixed(1)},${(y - 2).toFixed(1)}" fill="#12805c" stroke="#ffffff" stroke-width="0.8"><title>SELL Fill ${esc(p.date)} (${fillBasisLbl} @ ${fillPx.toFixed(2)})</title></polygon>`;
    }
  }

  return `
    <svg viewBox="0 0 ${W} ${H}" id="kline-svg" data-count="${full.length}">
      ${grid}
      ${priceLayer}
      ${maShortPath}
      ${maLongPath}
      ${markers}
      ${xTicks}
    </svg>
  `;
}

function renderEquityAndDrawdownSvg(bt) {
  const full = sliceWindow(bt.equitySeries || []);
  if (full.length === 0) return "";

  const W = 860;
  const H = 270;
  const padL = 56;
  const padR = 36;
  const padT = 14;
  const eqH = 148;
  const gap = 22;
  const ddTop = padT + eqH + gap;
  const ddH = 62;
  const plotW = W - padL - padR;

  // Rebase curves to 1.0 at start of visible window for crisp comparison
  const baseStrat = full[0].strategyNav || 1;
  const baseBench = full[0].benchmarkNav || 1;
  const sNavs = full.map((p) => p.strategyNav / baseStrat);
  const bNavs = full.map((p) => p.benchmarkNav / baseBench);

  let minN = Infinity;
  let maxN = -Infinity;
  let minDd = 0;
  for (let i = 0; i < full.length; i++) {
    minN = Math.min(minN, sNavs[i], bNavs[i]);
    maxN = Math.max(maxN, sNavs[i], bNavs[i]);
    minDd = Math.min(
      minDd,
      full[i].strategyDrawdown,
      full[i].benchmarkDrawdown,
    );
  }
  const nSpan = Math.max(0.05, maxN - minN);
  minN = Math.max(0, minN - nSpan * 0.06);
  maxN += nSpan * 0.06;
  minDd = Math.min(-0.05, minDd * 1.08);

  const xOf = (i) =>
    padL + (full.length === 1 ? plotW / 2 : (i / (full.length - 1)) * plotW);
  const yEq = (v) => padT + ((maxN - v) / (maxN - minN)) * eqH;
  const yDd = (v) => ddTop + ((0 - v) / (0 - minDd)) * ddH;

  let grid = "";
  for (let k = 0; k <= 3; k++) {
    const val = minN + ((maxN - minN) * k) / 3;
    const y = yEq(val);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#e9eef5" stroke-width="1" />`;
    grid += `<text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748b" font-family="monospace">${val.toFixed(2)}</text>`;
  }
  // Baseline 1.0 line
  if (minN <= 1 && maxN >= 1) {
    const y1 = yEq(1);
    grid += `<line x1="${padL}" y1="${y1.toFixed(1)}" x2="${W - padR}" y2="${y1.toFixed(1)}" stroke="#94a3b8" stroke-dasharray="3,3" stroke-width="1" />`;
  }

  // Drawdown grid
  for (const frac of [0, 0.5, 1]) {
    const v = minDd * frac;
    const y = yDd(v);
    grid += `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#eef2f6" stroke-width="1" />`;
    grid += `<text x="${padL - 6}" y="${(y + 3).toFixed(1)}" text-anchor="end" font-size="10" fill="#64748b" font-family="monospace">${(v * 100).toFixed(0)}%</text>`;
  }

  const step = full.length > 900 ? Math.floor(full.length / 450) : 1;
  const buildPts = (arr, yFn) => {
    let pts = "";
    for (let i = 0; i < arr.length; i += step) {
      pts += `${xOf(i).toFixed(1)},${yFn(arr[i]).toFixed(1)} `;
    }
    const last = arr.length - 1;
    pts += `${xOf(last).toFixed(1)},${yFn(arr[last]).toFixed(1)}`;
    return pts;
  };

  const benchPts = buildPts(bNavs, yEq);
  const stratPts = buildPts(sNavs, yEq);
  const benchDdPts = buildPts(
    full.map((p) => p.benchmarkDrawdown),
    yDd,
  );
  const stratDdPts = buildPts(
    full.map((p) => p.strategyDrawdown),
    yDd,
  );
  const stratDdArea = `${padL},${yDd(0).toFixed(1)} ${stratDdPts} ${xOf(full.length - 1).toFixed(1)},${yDd(0).toFixed(1)}`;

  let xTicks = "";
  for (let k = 0; k <= 6; k++) {
    const idx = Math.min(
      full.length - 1,
      Math.round((k * (full.length - 1)) / 6),
    );
    xTicks += `<text x="${xOf(idx).toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="10" fill="#64748b" font-family="monospace">${esc(full[idx].date)}</text>`;
  }

  return `
    <svg viewBox="0 0 ${W} ${H}" id="equity-svg">
      ${grid}
      <text x="${padL + 4}" y="${padT + 11}" font-size="10" fill="#475569" font-weight="600">Normalized NAV (Window Start = 1.00)</text>
      <polyline fill="none" stroke="#2563eb" stroke-width="1.6" points="${benchPts}" />
      <polyline fill="none" stroke="#d63d2d" stroke-width="1.8" points="${stratPts}" />
      <text x="${padL + 4}" y="${ddTop - 5}" font-size="10" fill="#475569" font-weight="600">Full-Sample Drawdown (Underwater Curve)</text>
      <polygon fill="rgba(214,61,45,0.14)" points="${stratDdArea}" />
      <polyline fill="none" stroke="#2563eb" stroke-width="1.1" stroke-dasharray="3,2" points="${benchDdPts}" />
      <polyline fill="none" stroke="#d63d2d" stroke-width="1.3" points="${stratDdPts}" />
      ${xTicks}
    </svg>
  `;
}

/* ---------- Safe Markdown Renderer ---------- */

function renderMarkdownSafe(md) {
  const lines = String(md || "")
    .replace(/\r\n/g, "\n")
    .split("\n");
  const out = [];
  let inList = false;
  let inTable = false;
  let inCode = false;
  let codeLines = [];

  const fmtInline = (text) => {
    let s = esc(text);
    s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    return s;
  };

  const closeOpen = () => {
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
    if (inTable) {
      out.push("</tbody></table></div>");
      inTable = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (trimmed.startsWith("```")) {
      if (inCode) {
        out.push(
          `<pre style="background:#f1f5f9;padding:10px;border-radius:6px;overflow-x:auto;font-family:var(--mono);font-size:12px;"><code>${esc(codeLines.join("\n"))}</code></pre>`,
        );
        inCode = false;
        codeLines = [];
      } else {
        closeOpen();
        inCode = true;
        codeLines = [];
      }
      continue;
    }
    if (inCode) {
      codeLines.push(raw);
      continue;
    }
    if (!trimmed) {
      closeOpen();
      continue;
    }
    if (trimmed.startsWith("|") && trimmed.endsWith("|")) {
      const cells = trimmed
        .slice(1, -1)
        .split("|")
        .map((c) => c.trim());
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      if (!inTable) {
        if (inList) {
          out.push("</ul>");
          inList = false;
        }
        out.push(
          '<div class="mr-table-wrap"><table class="mr-table"><thead><tr>',
        );
        out.push(cells.map((c) => `<th>${fmtInline(c)}</th>`).join(""));
        out.push("</tr></thead><tbody>");
        inTable = true;
      } else {
        out.push("<tr>");
        out.push(cells.map((c) => `<td>${fmtInline(c)}</td>`).join(""));
        out.push("</tr>");
      }
      continue;
    }
    if (inTable) {
      out.push("</tbody></table></div>");
      inTable = false;
    }

    if (/^###\s+/.test(trimmed)) {
      closeOpen();
      out.push(`<h3>${fmtInline(trimmed.replace(/^###\s+/, ""))}</h3>`);
    } else if (/^##\s+/.test(trimmed)) {
      closeOpen();
      out.push(`<h2>${fmtInline(trimmed.replace(/^##\s+/, ""))}</h2>`);
    } else if (/^#\s+/.test(trimmed)) {
      closeOpen();
      out.push(`<h1>${fmtInline(trimmed.replace(/^#\s+/, ""))}</h1>`);
    } else if (/^>\s?/.test(trimmed)) {
      closeOpen();
      out.push(
        `<blockquote>${fmtInline(trimmed.replace(/^>\s?/, ""))}</blockquote>`,
      );
    } else if (/^[-*]\s+/.test(trimmed) || /^\d+\.\s+/.test(trimmed)) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(
        `<li>${fmtInline(trimmed.replace(/^([-*]|\d+\.)\s+/, ""))}</li>`,
      );
    } else if (/^---+$/.test(trimmed)) {
      closeOpen();
      out.push("<hr />");
    } else {
      closeOpen();
      out.push(`<p>${fmtInline(trimmed)}</p>`);
    }
  }
  closeOpen();
  return out.join("\n");
}

/* ---------- UI Sections ---------- */

function renderKpiRibbon(bt) {
  const s = bt.strategy;
  const b = bt.benchmark;
  const ex = bt.extra;
  const zh = state.lang === "zh";
  const fillLabel =
    bt.config.executionTiming === "t1_open" ? "T+1 Open" : "T+1 Close";
  return `
    <div class="mr-kpi-grid">
      <div class="mr-kpi">
        <div class="mr-kpi-label">${zh ? "策略累计收益" : "Strategy Return"}</div>
        <div class="mr-kpi-val ${numClass(s.cumulativeReturn)}">${fmtPct(s.cumulativeReturn)}</div>
        <div class="mr-kpi-sub">${zh ? "净值" : "NAV"} ${s.finalNav.toFixed(4)} · ${zh ? "基准" : "Bench"} ${fmtPct(b.cumulativeReturn)}</div>
      </div>
      <div class="mr-kpi">
        <div class="mr-kpi-label">${zh ? "年化收益 (CAGR)" : "Annualized (CAGR)"}</div>
        <div class="mr-kpi-val ${numClass(s.annualizedReturn)}">${fmtPct(s.annualizedReturn)}</div>
        <div class="mr-kpi-sub">${zh ? "基准年化" : "Bench CAGR"} ${fmtPct(b.annualizedReturn)}</div>
      </div>
      <div class="mr-kpi">
        <div class="mr-kpi-label">${zh ? "策略最大回撤" : "Max Drawdown"}</div>
        <div class="mr-kpi-val num-neg">${fmtPct(s.maxDrawdown, 2, false)}</div>
        <div class="mr-kpi-sub">${esc(s.maxDrawdownPeakDate)} → ${esc(s.maxDrawdownTroughDate)} (${zh ? "基准" : "Bench"} ${fmtPct(b.maxDrawdown, 2, false)})</div>
      </div>
      <div class="mr-kpi">
        <div class="mr-kpi-label">${zh ? "上涨段占比 (DSH 口径)" : "Positive Segments"}</div>
        <div class="mr-kpi-val">${(ex.positiveSegmentRatio * 100).toFixed(1)}%</div>
        <div class="mr-kpi-sub">${ex.positiveSegmentCount}/${ex.closedSegmentCount} ${zh ? "完整持有段" : "closed segments"} · ${ex.totalTrades} ${zh ? "笔成交" : "fills"}</div>
      </div>
      <div class="mr-kpi">
        <div class="mr-kpi-label">${zh ? "夏普 / 仓位暴露" : "Sharpe / Exposure"}</div>
        <div class="mr-kpi-val">${s.sharpeRatio.toFixed(2)}</div>
        <div class="mr-kpi-sub">${zh ? "持仓天数占比" : "Invested"} ${(ex.exposureRatio * 100).toFixed(1)}% · ${fillLabel}</div>
      </div>
      <div class="mr-kpi">
        <div class="mr-kpi-label">${zh ? "无未来函数核验" : "Lookahead Audit"}</div>
        <div class="mr-kpi-val" style="font-size:14px;margin-top:6px;">
          <span class="mr-badge ${bt.lookaheadAudit.passed ? "mr-badge-good" : "mr-badge-bad"}">
            ${bt.lookaheadAudit.passed ? (zh ? "✓ 严格 T+1 零未来函数" : "✓ Zero Lookahead") : "✗ Violation"}
          </span>
        </div>
        <div class="mr-kpi-sub">${bt.lookaheadAudit.checkedFills} ${zh ? "笔成交全部通过校验" : "fills verified"}</div>
      </div>
    </div>
  `;
}

function renderChartsTab(bt) {
  const zh = state.lang === "zh";
  const maLabelS =
    bt.config.ruleType === "bollinger_reversion"
      ? `Upper(${bt.config.bbPeriod},${bt.config.bbStdDev}σ)`
      : `${bt.config.maType.toUpperCase()}${bt.config.shortPeriod}`;
  const maLabelL =
    bt.config.ruleType === "bollinger_reversion"
      ? `Lower(${bt.config.bbPeriod},${bt.config.bbStdDev}σ)`
      : `${bt.config.maType.toUpperCase()}${bt.config.longPeriod}`;

  return `
    <div class="mr-card">
      <div class="mr-chart-header">
        <div>
          <strong>${esc(bt.datasetName)} (${esc(bt.symbol)})</strong>
          <span class="mr-badge mr-badge-info" style="margin-left:6px;">${esc(bt.effectiveStartDate)} ~ ${esc(bt.effectiveEndDate)} (${bt.tradingDays} ${zh ? "交易日" : "bars"})</span>
        </div>
        <div style="display:flex;gap:6px;align-items:center;">
          <button class="mr-btn mr-btn-sm ${state.chartWindow === "1y" ? "mr-btn-primary" : ""}" data-win="1y">${zh ? "近 1 年" : "1Y"}</button>
          <button class="mr-btn mr-btn-sm ${state.chartWindow === "3y" ? "mr-btn-primary" : ""}" data-win="3y">${zh ? "近 3 年" : "3Y"}</button>
          <button class="mr-btn mr-btn-sm ${state.chartWindow === "all" ? "mr-btn-primary" : ""}" data-win="all">${zh ? "全部历史" : "All"}</button>
        </div>
      </div>
      <div class="mr-legend" style="margin-bottom:6px;">
        <span class="mr-legend-item"><span class="mr-swatch" style="background:#d97706"></span>${esc(maLabelS)}</span>
        <span class="mr-legend-item"><span class="mr-swatch" style="background:#6d28d9"></span>${esc(maLabelL)}</span>
        <span class="mr-legend-item" style="color:#d63d2d;font-weight:700;">▲ ${zh ? "买入成交 (T+1)" : "BUY Fill (T+1)"}</span>
        <span class="mr-legend-item" style="color:#12805c;font-weight:700;">▼ ${zh ? "卖出成交 (T+1)" : "SELL Fill (T+1)"}</span>
      </div>
      <div class="mr-svg-wrap">
        ${renderKlineSvg(bt)}
        <div id="kline-tooltip" class="mr-tooltip">${zh ? "将鼠标移到 K 线图上可查看每日开高低收、均线与买卖信号明细" : "Hover over the K-line chart to inspect daily OHLC, moving averages, and fill events."}</div>
      </div>
    </div>

    <div class="mr-card">
      <div class="mr-chart-header">
        <strong>${zh ? "策略与基准净值及回撤对比" : "Strategy vs. Benchmark Equity & Drawdown"}</strong>
        <div class="mr-legend">
          <span class="mr-legend-item"><span class="mr-swatch" style="background:#d63d2d"></span>${zh ? "规则策略 (空仓段水平)" : "Strategy (flat in cash)"}</span>
          <span class="mr-legend-item"><span class="mr-swatch" style="background:#2563eb"></span>${zh ? "同期持续持有基准" : "Buy & Hold Benchmark"}</span>
        </div>
      </div>
      <div class="mr-svg-wrap">
        ${renderEquityAndDrawdownSvg(bt)}
      </div>
    </div>
  `;
}

function renderLedgerTab(bt) {
  const zh = state.lang === "zh";
  const segCard = (title, items, badgeClass) => `
    <div class="mr-card">
      <div class="mr-section-title">
        <span>${title}</span>
        <span class="mr-badge ${badgeClass}">${items.length}</span>
      </div>
      ${
        items.length === 0
          ? `<div style="color:var(--ink-muted);font-size:12px;">${zh ? "无完整持有段" : "No closed segments"}</div>`
          : `<div class="mr-table-wrap"><table class="mr-table">
              <thead><tr>
                <th>ID</th><th>${zh ? "持有区间" : "Holding Window"}</th><th>${zh ? "收益" : "Return"}</th><th>${zh ? "天数" : "Days"}</th>
              </tr></thead>
              <tbody>
                ${items
                  .map(
                    (s) => `
                  <tr class="${state.highlightedId === s.id ? "highlighted" : ""}">
                    <td class="mono">${esc(s.id)}</td>
                    <td class="mono">${esc(s.entryDate)} → ${esc(s.exitDate)}</td>
                    <td class="mono ${numClass(s.returnPct)}">${fmtPct(s.returnPct)}</td>
                    <td class="mono">${s.holdingDays}</td>
                  </tr>`,
                  )
                  .join("")}
              </tbody>
            </table></div>`
      }
    </div>
  `;

  return `
    <div class="mr-grid-2">
      ${segCard(zh ? "收益最差三段 (DSH 第10章重点核验)" : "Worst 3 Holding Segments", bt.worstThreeSegments || [], "mr-badge-bad")}
      ${segCard(zh ? "收益最佳三段" : "Best 3 Holding Segments", bt.bestThreeSegments || [], "mr-badge-good")}
    </div>

    <div class="mr-card">
      <div class="mr-chart-header">
        <strong>${zh ? "完整持有段明细" : "Holding Segments Ledger"} (${bt.segments.length})</strong>
        <span style="font-size:11px;color:var(--ink-muted);">${zh ? "完整段正收益占比 = 正收益完整段数 / 完整持有段总数" : "Positive ratio = profitable closed segments / closed segments"}</span>
      </div>
      <div class="mr-table-wrap" style="max-height:280px;overflow-y:auto;">
        <table class="mr-table">
          <thead><tr>
            <th>ID</th><th>${zh ? "买入成交" : "Entry"}</th><th>${zh ? "卖出成交" : "Exit"}</th><th>${zh ? "买入信号→成交日" : "Buy Sig→Fill"}</th><th>${zh ? "卖出信号→成交日" : "Sell Sig→Fill"}</th><th>${zh ? "区间收益" : "Return"}</th><th>${zh ? "段内最大回撤" : "Intra DD"}</th><th>${zh ? "天数" : "Days"}</th><th>${zh ? "状态" : "Status"}</th>
          </tr></thead>
          <tbody>
            ${bt.segments
              .map(
                (s) => `
              <tr id="row-${esc(s.id)}" class="${state.highlightedId === s.id ? "highlighted" : ""}">
                <td class="mono"><strong>${esc(s.id)}</strong></td>
                <td class="mono">${esc(s.entryTradeId)} @ ${s.entryPrice.toFixed(2)}</td>
                <td class="mono">${s.exitTradeId ? `${esc(s.exitTradeId)} @ ${s.exitPrice.toFixed(2)}` : `MTM @ ${s.exitPrice.toFixed(2)}`}</td>
                <td class="mono">${esc(s.entrySignalDate)} → ${esc(s.entryDate)}</td>
                <td class="mono">${s.exitSignalDate ? `${esc(s.exitSignalDate)} → ${esc(s.exitDate)}` : "-"}</td>
                <td class="mono ${numClass(s.returnPct)}">${fmtPct(s.returnPct)}</td>
                <td class="mono num-neg">${fmtPct(s.maxDrawdownInSegment, 2, false)}</td>
                <td class="mono">${s.holdingDays}</td>
                <td><span class="mr-badge ${s.status === "closed" ? "mr-badge-info" : "mr-badge-warn"}">${esc(s.status)}</span></td>
              </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>

    <div class="mr-card">
      <div class="mr-chart-header">
        <strong>${zh ? "模拟成交明细账本" : "Simulated Trade Fills"} (${bt.trades.length})</strong>
        <div style="display:flex;gap:6px;">
          <button class="mr-btn mr-btn-sm" id="btn-export-csv">${t("exportCsv")}</button>
          <button class="mr-btn mr-btn-sm" id="btn-export-bt-json">${t("exportJson")}</button>
        </div>
      </div>
      <div class="mr-table-wrap" style="max-height:300px;overflow-y:auto;">
        <table class="mr-table">
          <thead><tr>
            <th>ID</th><th>${zh ? "方向" : "Side"}</th><th>${zh ? "信号日 (T)" : "Signal (T)"}</th><th>${zh ? "成交日 (T+1)" : "Fill (T+1)"}</th><th>${zh ? "成交口径" : "Basis"}</th><th>${zh ? "原始价" : "Raw Price"}</th><th>${zh ? "成本(bps)" : "Cost"}</th><th>${zh ? "净成交价" : "Net Price"}</th><th>${zh ? "成交后资产" : "Equity"}</th><th>T+1</th>
          </tr></thead>
          <tbody>
            ${bt.trades
              .map(
                (tr) => `
              <tr id="row-${esc(tr.id)}" class="${state.highlightedId === tr.id ? "highlighted" : ""}">
                <td class="mono"><strong>${esc(tr.id)}</strong></td>
                <td><span class="mr-badge ${tr.side === "BUY" ? "mr-badge-bad" : "mr-badge-good"}">${esc(tr.side)}</span></td>
                <td class="mono">${esc(tr.signalDate)} (${esc(tr.signalId)})</td>
                <td class="mono"><strong>${esc(tr.fillDate)}</strong></td>
                <td class="mono">${esc(tr.fillBasis)}</td>
                <td class="mono">${tr.rawPrice.toFixed(2)}</td>
                <td class="mono">${tr.costBps.toFixed(1)}</td>
                <td class="mono">${tr.netPrice.toFixed(2)}</td>
                <td class="mono">${fmtNum(tr.equityAfter, 2)}</td>
                <td>${tr.lookaheadVerified ? '<span class="mr-badge mr-badge-good">✓</span>' : '<span class="mr-badge mr-badge-bad">✗</span>'}</td>
              </tr>`,
              )
              .join("")}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function renderReportTab(bt) {
  const zh = state.lang === "zh";
  const activeReport = state.activeReportId
    ? state.reports.find((r) => r.id === state.activeReportId) || null
    : null;
  const isCurrentReport = Boolean(
    activeReport && bt && activeReport.backtestId === bt.id,
  );
  const currentReportsCount = bt
    ? state.reports.filter((r) => r.backtestId === bt.id).length
    : 0;
  const historyReportsCount = state.reports.length - currentReportsCount;

  return `
    <div class="mr-card">
      <div class="mr-chart-header">
        <div>
          <strong>${zh ? "AI 可溯源投研复盘报告" : "Traceable AI Research Review Report"}</strong>
          ${
            state.reports.length > 0
              ? `<select id="sel-report" class="mr-select" style="width:auto;display:inline-block;margin-left:8px;">
                  ${
                    !activeReport
                      ? `<option value="" selected>${zh ? "— 当前回测尚未生成报告（可切换查看历史） —" : "— No report for current backtest (select history) —"}</option>`
                      : ""
                  }
                  ${state.reports
                    .map((r) => {
                      const isCur = Boolean(bt && r.backtestId === bt.id);
                      const tag = isCur
                        ? zh
                          ? "[当前回测]"
                          : "[Current]"
                        : zh
                          ? "[历史回测]"
                          : "[Historical]";
                      return `<option value="${esc(r.id)}" ${activeReport && r.id === activeReport.id ? "selected" : ""}>${tag} ${esc(r.generatedAt.slice(0, 19).replace("T", " "))} · ${esc(r.symbol)}</option>`;
                    })
                    .join("")}
                </select>`
              : ""
          }
        </div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="mr-btn mr-btn-primary" id="btn-gen-report" ${state.busy ? "disabled" : ""}>${t("genReport")}</button>
          ${
            activeReport
              ? `<button class="mr-btn mr-btn-sm" id="btn-export-md">${t("exportMd")}</button>
                 <button class="mr-btn mr-btn-sm" id="btn-export-rep-json">${t("exportJson")}</button>`
              : ""
          }
        </div>
      </div>

      ${
        state.reportError
          ? `<div class="mr-side-card" style="margin-bottom:12px;border-color:var(--bad,#c0392b);">
              <div class="mr-section-title">
                <span>${zh ? "本次报告生成失败" : "Report Generation Failed"}</span>
                <span class="mr-badge mr-badge-warn">${zh ? "✗ 未生成当前回测报告" : "✗ GENERATION FAILED"}</span>
              </div>
              <div style="font-size:12px;color:var(--bad,#c0392b);">${esc(state.reportError)}</div>
              <div style="font-size:12px;color:var(--ink-muted);margin-top:4px;">${zh ? "旧回测或历史报告不会计为本次校验通过；请排查错误后重新生成。" : "Previous/historical reports are never shown as verified for this failed run."}</div>
            </div>`
          : ""
      }

      ${
        !activeReport
          ? `<div class="mr-empty">
              <h2>${zh ? "当前回测尚未生成 AI 投研复盘报告" : "No AI Research Report for Current Backtest"}</h2>
              <p>${
                historyReportsCount > 0
                  ? zh
                    ? `当前回测（${esc(bt?.id || "-")}）尚无对应报告；已有 ${historyReportsCount} 份历史回测报告，可在上方下拉框显式切换查看（仅作历史参考，不代表当前回测校验通过）。`
                    : `No report has been generated for the current backtest (${esc(bt?.id || "-")}). ${historyReportsCount} historical report(s) are available in the selector above for reference only.`
                  : zh
                    ? "点击上方按钮，PenguinHarness Agent 将严格依据当前回测账本（区间行情、信号与持有段、最差三段与最大回撤）撰写复盘报告，并由系统逐条核验所有引用的日期、成交编号与指标。"
                    : "Click above to invoke the PenguinHarness Agent to synthesize a structured research review strictly grounded in the backtest ledger, followed by automated citation & date verification."
              }</p>
            </div>`
          : `
            ${
              !isCurrentReport
                ? `<div class="mr-side-card" style="margin-bottom:12px;border-color:var(--warn,#d97706);">
                    <div class="mr-section-title">
                      <span>${zh ? "历史回测报告（非当前回测）" : "Historical Report (Not Current Backtest)"}</span>
                      <span class="mr-badge mr-badge-warn">${zh ? "历史记录 · 非当前回测" : "HISTORICAL · STALE"}</span>
                    </div>
                    <div style="font-size:12px;color:var(--ink-muted);">
                      ${
                        zh
                          ? `该报告绑定旧回测 ${esc(activeReport.backtestId)}，与当前回测 ${esc(bt?.id || "-")} 不一致，不能作为当前回测的「校验通过」结论；请点击「生成 AI 报告」为当前回测重新生成。`
                          : `This report belongs to an earlier backtest (${esc(activeReport.backtestId)}) rather than the current backtest (${esc(bt?.id || "-")}) and does not validate the current run.`
                      }
                    </div>
                  </div>`
                : ""
            }
            <div class="mr-side-card" style="margin-bottom:12px;">
              <div class="mr-section-title">
                <span>${zh ? (isCurrentReport ? "自动账本溯源校验结果（当前回测）" : "历史报告当时溯源校验记录") : isCurrentReport ? "Automated Ledger Traceability Audit (Current Backtest)" : "Historical Report Audit Snapshot"}</span>
                ${
                  isCurrentReport
                    ? `<span class="mr-badge ${activeReport.traceability.passed ? "mr-badge-good" : "mr-badge-warn"}">
                        ${activeReport.traceability.passed ? (zh ? "✓ 校验通过" : "✓ VERIFIED") : zh ? "⚠ 待复核" : "REVIEW NEEDED"} · ${activeReport.traceability.scorePct}%
                      </span>`
                    : `<span class="mr-badge mr-badge-warn">
                        ${zh ? `历史报告（当时 ${activeReport.traceability.passed ? "通过" : "待复核"} · ${activeReport.traceability.scorePct}%）` : `HISTORICAL (was ${activeReport.traceability.passed ? "VERIFIED" : "REVIEW NEEDED"} · ${activeReport.traceability.scorePct}%)`}
                      </span>`
                }
              </div>
              <div style="font-size:12px;color:var(--ink-muted);">${esc(activeReport.traceability.summary)}</div>
              <div class="mr-citation-list">
                ${activeReport.traceability.metricChecks
                  .map(
                    (m) =>
                      `<span class="mr-badge ${m.foundInReport ? "mr-badge-good" : "mr-badge-warn"}">${m.foundInReport ? "✓" : "?"} ${esc(m.label)}: ${esc(m.expected)}</span>`,
                  )
                  .join("")}
              </div>
              ${
                activeReport.traceability.citations.length > 0
                  ? `<div class="mr-citation-list">
                      ${activeReport.traceability.citations
                        .slice(0, 28)
                        .map(
                          (c) =>
                            `<button class="mr-cite-pill ${c.verified ? "ok" : "bad"}" data-cite="${esc(c.token)}" title="${esc(c.detail)}">${c.verified ? "✓" : "✗"} ${esc(c.token)}</button>`,
                        )
                        .join("")}
                    </div>`
                  : ""
              }
            </div>

            <div class="mr-report-body">
              <h1>${esc(activeReport.title)}</h1>
              ${renderMarkdownSafe(activeReport.markdown)}
            </div>
          `
      }
    </div>
  `;
}

function renderAuditTab(bt) {
  const zh = state.lang === "zh";
  const ds = state.activeDataset;
  const audit = ds ? ds.audit : null;
  const fillBasis = bt
    ? bt.config.executionTiming === "t1_open"
      ? "T+1 Open"
      : "T+1 Close"
    : "-";
  const ruleDetail = bt
    ? bt.config.ruleType === "bollinger_reversion"
      ? `Bollinger(${bt.config.bbPeriod}, ${bt.config.bbStdDev}σ)`
      : bt.config.ruleType === "ma_rsi_filter"
        ? `${bt.config.maType.toUpperCase()} ${bt.config.shortPeriod}/${bt.config.longPeriod} + RSI(${bt.config.rsiPeriod} <= ${bt.config.rsiMaxEntry})`
        : `${bt.config.maType.toUpperCase()} ${bt.config.shortPeriod}/${bt.config.longPeriod}`
    : "-";

  return `
    <div class="mr-grid-2">
      <div class="mr-card">
        <div class="mr-section-title">
          <span>${zh ? "数据来源与质量审计" : "Data Provenance & Quality Audit"}</span>
          ${audit ? `<span class="mr-badge ${audit.passed ? "mr-badge-good" : "mr-badge-bad"}">${audit.errorCount} err / ${audit.warningCount} warn</span>` : ""}
        </div>
        ${
          ds
            ? `<div style="font-size:12px;display:flex;flex-direction:column;gap:5px;">
                <div><strong>${zh ? "标的" : "Symbol"}:</strong> <span class="mono">${esc(ds.symbol)}</span> (${esc(ds.name)})</div>
                <div><strong>${zh ? "数据来源" : "Source"}:</strong> ${esc(ds.source)}</div>
                <div><strong>${zh ? "截止日期" : "Cutoff Date"}:</strong> <span class="mono">${esc(ds.cutoffDate)}</span> (${esc(ds.cutoffTimezone)}, ${ds.isIntraday ? (zh ? "含未收盘盘中数据" : "Intraday") : zh ? "完整收盘日线" : "Closed Daily"})</div>
                <div><strong>${zh ? "样本区间" : "Range"}:</strong> <span class="mono">${esc(ds.dateStart)} ~ ${esc(ds.dateEnd)}</span> (${ds.rowCount} bars)</div>
                <div><strong>${zh ? "审计结论" : "Audit"}:</strong> ${esc(audit?.summary || "")}</div>
              </div>`
            : ""
        }
      </div>

      ${
        bt
          ? `<div class="mr-card">
              <div class="mr-section-title">
                <span>${zh ? "当前回测规则与口径核对卡" : "Rule & Execution Specification"}</span>
                <span class="mr-badge mr-badge-good">${esc(fillBasis)}</span>
              </div>
              <div style="font-size:12px;display:flex;flex-direction:column;gap:5px;">
                <div><strong>${zh ? "主规则" : "Rule"}:</strong> <span class="mono">${esc(bt.config.ruleType)}</span> (${esc(ruleDetail)})</div>
                <div><strong>${zh ? "成交时点" : "Execution"}:</strong> ${bt.config.executionTiming === "t1_open" ? (zh ? "信号确认后 T+1 日开盘价成交" : "Fill strictly at T+1 Open after signal confirmation") : zh ? "信号确认后 T+1 日收盘价成交（DSH 第10章口径）" : "Fill strictly at T+1 Close after signal confirmation (DSH Ch10)"}</div>
                <div><strong>${zh ? "交易成本假设" : "Costs"}:</strong> ${zh ? "单边手续费" : "Commission"} ${bt.config.commissionBps} bps + ${zh ? "滑点" : "Slippage"} ${bt.config.slippageBps} bps (${zh ? "累计成本" : "Total"} ${fmtNum(bt.extra.totalTransactionCost, 2)})</div>
                <div><strong>${zh ? "有效检验区间" : "Evaluated Window"}:</strong> <span class="mono">${esc(bt.effectiveStartDate)} ~ ${esc(bt.effectiveEndDate)}</span> (${bt.tradingDays} ${zh ? "交易日" : "days"}, warmup ${bt.warmupBarsUsed})</div>
                <div><strong>${zh ? "无未来函数声明" : "Lookahead Audit"}:</strong> ${esc(bt.lookaheadAudit.statement)}</div>
              </div>
            </div>`
          : `<div class="mr-card">
              <div class="mr-section-title"><span>${zh ? "回测状态" : "Backtest Status"}</span><span class="mr-badge mr-badge-warn">${zh ? "待调整参数" : "Pending"}</span></div>
              <div style="font-size:12px;color:var(--ink-muted);">${zh ? "当前数据集尚未生成回测结果（可能是有效行数少于所选均线周期），请在左侧缩短周期后点击「执行无未来函数回测」。" : "No backtest result yet (dataset may have fewer bars than the selected indicator period). Adjust parameters and run backtest."}</div>
            </div>`
      }
    </div>

    ${
      audit && audit.issues.length > 0
        ? `<div class="mr-card">
            <div class="mr-section-title"><span>${zh ? "检测到的数据问题明细（精确到行与字段）" : "Detected Data Issues (Exact Row & Column)"}</span></div>
            <div class="mr-table-wrap"><table class="mr-table">
              <thead><tr><th>Severity</th><th>Code</th><th>Row</th><th>Column</th><th>Date</th><th>Message</th></tr></thead>
              <tbody>
                ${audit.issues
                  .map(
                    (it) => `<tr>
                      <td><span class="mr-badge ${it.severity === "error" ? "mr-badge-bad" : "mr-badge-warn"}">${esc(it.severity)}</span></td>
                      <td class="mono">${esc(it.code)}</td>
                      <td class="mono">${it.row}</td>
                      <td class="mono">${esc(it.column)}</td>
                      <td class="mono">${esc(it.date || "-")}</td>
                      <td style="white-space:normal;">${esc(it.message)}</td>
                    </tr>`,
                  )
                  .join("")}
              </tbody>
            </table></div>
          </div>`
        : ""
    }

    ${
      bt
        ? `<div class="mr-card">`
        : `<div class="mr-card" style="display:none;">`
    }
      <div class="mr-section-title"><span>${zh ? "分年度收益对比（策略 vs 基准）" : "Annual Performance Breakdown"}</span></div>
      <div class="mr-table-wrap"><table class="mr-table">
        <thead><tr>
          <th>${zh ? "年份" : "Year"}</th><th>${zh ? "交易日" : "Days"}</th><th>${zh ? "策略收益" : "Strategy"}</th><th>${zh ? "基准收益" : "Benchmark"}</th><th>${zh ? "超额收益" : "Excess"}</th><th>${zh ? "成交笔数" : "Trades"}</th>
        </tr></thead>
        <tbody>
          ${(bt ? bt.annualBreakdown : [])
            .map(
              (r) => `<tr>
                <td class="mono"><strong>${esc(r.year)}</strong></td>
                <td class="mono">${r.tradingDays}</td>
                <td class="mono ${numClass(r.strategyReturn)}">${fmtPct(r.strategyReturn)}</td>
                <td class="mono ${numClass(r.benchmarkReturn)}">${fmtPct(r.benchmarkReturn)}</td>
                <td class="mono ${numClass(r.excessReturn)}">${fmtPct(r.excessReturn)}</td>
                <td class="mono">${r.tradesCount}</td>
              </tr>`,
            )
            .join("")}
        </tbody>
      </table></div>
    </div>
  `;
}

function renderImportModal() {
  if (!state.showImportModal) return "";
  const zh = state.lang === "zh";
  const f = state.importForm;
  return `
    <div class="mr-modal-backdrop" id="import-backdrop">
      <div class="mr-modal">
        <div class="mr-section-title" style="font-size:14px;">
          <span>${zh ? "导入 OHLCV 历史行情（CSV）" : "Import Historical OHLCV Data (CSV)"}</span>
          <button class="mr-btn mr-btn-sm" id="btn-close-modal">✕</button>
        </div>
        <div class="mr-grid-2">
          <div class="mr-field">
            <label>${zh ? "标的代码 *" : "Symbol *"}</label>
            <input id="imp-symbol" class="mr-input" value="${esc(f.symbol)}" placeholder="000300.CSI / 601899.SH" />
          </div>
          <div class="mr-field">
            <label>${zh ? "名称" : "Name"}</label>
            <input id="imp-name" class="mr-input" value="${esc(f.name)}" placeholder="${zh ? "沪深300 / 紫金矿业" : "CSI 300"}" />
          </div>
        </div>
        <div class="mr-grid-2">
          <div class="mr-field">
            <label>${zh ? "数据来源（必填）*" : "Data Source (Required) *"}</label>
            <input id="imp-source" class="mr-input" value="${esc(f.source)}" placeholder="${zh ? "如：腾讯财经 / 东方财富 / 中证指数官网" : "e.g. Tencent Finance / Eastmoney"}" />
          </div>
          <div class="mr-field">
            <label>${zh ? "截止日期 (YYYY-MM-DD)" : "Cutoff Date (YYYY-MM-DD)"}</label>
            <input id="imp-cutoff" class="mr-input" value="${esc(f.cutoffDate)}" placeholder="2026-08-19" />
          </div>
        </div>
        <div class="mr-field">
          <label style="display:flex;align-items:center;gap:6px;cursor:pointer;">
            <input type="checkbox" id="imp-intraday" ${f.isIntraday ? "checked" : ""} />
            <span>${zh ? "标记为包含未收盘盘中记录（审计时将提示避免混入正式日线回测）" : "Flag as containing an unclosed intraday bar"}</span>
          </label>
        </div>
        <div class="mr-field">
          <label>${zh ? "选择本地 CSV 文件或直接粘贴（需含 date,open,high,low,close,volume 列）*" : "Pick a CSV file or paste OHLCV rows (date,open,high,low,close,volume) *"}</label>
          <input type="file" id="imp-file" accept=".csv,text/csv" style="margin-bottom:6px;font-size:12px;" />
          <textarea id="imp-csv" class="mr-textarea mono" style="min-height:150px;" placeholder="date,open,high,low,close,volume&#10;2025-01-02,4500.00,4550.00,4480.00,4535.20,620000000">${esc(f.csv)}</textarea>
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:10px;">
          <button class="mr-btn" id="btn-cancel-modal">${zh ? "取消" : "Cancel"}</button>
          <button class="mr-btn mr-btn-primary" id="btn-submit-import" ${state.busy ? "disabled" : ""}>${zh ? "导入并审计" : "Import & Audit"}</button>
        </div>
      </div>
    </div>
  `;
}

function render() {
  const root = document.getElementById("app");
  if (!root) return;
  const zh = state.lang === "zh";
  const ds = state.activeDataset;
  const bt = state.backtest;

  const nlPresets = zh
    ? [
        {
          label: "DSH 第10章 (20/60 SMA, T+1收盘)",
          text: "使用中证全指全历史数据，按 20/60 日简单移动平均（SMA）双均线策略，次日收盘成交，不计手续费与滑点。",
        },
        {
          label: "2020-2026 EMA 10/30 (T+1开盘+成本)",
          text: "回测 2020-01-01 到 2026-08-19，改用 10/30 日 EMA 双均线，次日开盘成交，单边手续费万五（5 bps），滑点万五（5 bps）。",
        },
        {
          label: "布林带 20日 2σ 均值回归",
          text: "切换为布林带均值回归策略（20日周期，2倍标准差），次日收盘成交，单边手续费 3 bps。",
        },
      ]
    : [
        {
          label: "DSH Ch10 (20/60 SMA, T+1 Close)",
          text: "Run full-history 20/60 SMA dual moving average with T+1 close execution and zero commission/slippage.",
        },
        {
          label: "2020-2026 10/30 EMA (T+1 Open)",
          text: "Backtest 2020-01-01 to 2026-08-19 with 10/30 EMA, T+1 open fill, 5 bps commission and 5 bps slippage.",
        },
        {
          label: "Bollinger (20, 2σ) Reversion",
          text: "Switch to Bollinger band mean reversion (20-day, 2 std dev), T+1 close fill, 3 bps commission.",
        },
      ];

  root.innerHTML = `
    <header class="mr-header">
      <div class="mr-brand">
        <img src="icon.svg" alt="icon" />
        <div style="min-width:0;">
          <div class="mr-brand-title">${t("title")}</div>
          <div class="mr-brand-meta">
            ${
              ds
                ? `${esc(ds.symbol)} · ${esc(ds.name)} · ${zh ? "截止" : "Cutoff"} ${esc(ds.cutoffDate)} · ${ds.rowCount} bars`
                : t("subtitle")
            }
          </div>
        </div>
      </div>
      <div class="mr-header-actions">
        <button class="mr-btn mr-btn-primary" id="btn-load-ch10" ${state.busy ? "disabled" : ""}>${t("loadCh10")}</button>
        <button class="mr-btn mr-btn-ghost" id="btn-open-import" ${state.busy ? "disabled" : ""}>${t("importCsv")}</button>
        <button class="mr-btn mr-btn-ghost" id="btn-toggle-lang">${zh ? "EN" : "中文"}</button>
      </div>
    </header>

    <div class="mr-body">
      <aside class="mr-sidebar">
        <div class="mr-side-card">
          <div class="mr-section-title">
            <span>${t("datasetSec")}</span>
            ${
              ds
                ? `<span class="mr-badge ${ds.audit.passed ? "mr-badge-good" : "mr-badge-bad"}">${ds.audit.passed ? "✓ Clean" : `${ds.audit.errorCount} err`}</span>`
                : ""
            }
          </div>
          ${
            state.datasets.length > 0
              ? `<div class="mr-field">
                  <select id="sel-dataset" class="mr-select">
                    ${state.datasets
                      .map(
                        (d) =>
                          `<option value="${esc(d.id)}" ${ds && d.id === ds.id ? "selected" : ""}>${esc(d.symbol)} · ${esc(d.name)} (${d.rowCount})</option>`,
                      )
                      .join("")}
                  </select>
                </div>
                ${
                  ds
                    ? `<div style="font-size:11px;color:var(--ink-muted);line-height:1.45;">
                  <div><strong>${zh ? "来源" : "Source"}:</strong> ${esc(ds.source)}</div>
                  <div><strong>${zh ? "区间" : "Range"}:</strong> <span class="mono">${esc(ds.dateStart)} ~ ${esc(ds.dateEnd)}</span></div>
                </div>`
                    : ""
                }`
              : `<div style="font-size:12px;color:var(--ink-muted);">${t("noDataset")}</div>`
          }
        </div>

        <div class="mr-side-card">
          <div class="mr-section-title"><span>${t("nlSec")}</span><span class="mr-badge mr-badge-info">Agent</span></div>
          <div class="mr-chips">
            ${nlPresets
              .map(
                (p, idx) =>
                  `<button class="mr-chip" data-nl-preset="${idx}">${esc(p.label)}</button>`,
              )
              .join("")}
          </div>
          <div class="mr-field">
            <textarea id="inp-nl-prompt" class="mr-textarea" placeholder="${esc(t("nlPlaceholder"))}">${esc(state.nlPrompt)}</textarea>
          </div>
          <button class="mr-btn mr-btn-primary" id="btn-parse-nl" style="width:100%;" ${state.busy ? "disabled" : ""}>${t("nlParseBtn")}</button>
          ${
            state.lastParse
              ? `<div style="margin-top:8px;font-size:11px;color:var(--ink-muted);background:#fff;border:1px solid var(--border);border-radius:6px;padding:6px 8px;">
                  <div><strong>${zh ? "已解析" : "Parsed"}:</strong> ${esc(state.lastParse.explanation)}</div>
                  ${
                    state.lastParse.changes.length > 0
                      ? `<div class="mono" style="margin-top:4px;">${state.lastParse.changes.map((c) => `${esc(c.field)}: ${esc(c.from)} → ${esc(c.to)}`).join(" | ")}</div>`
                      : ""
                  }
                </div>`
              : ""
          }
        </div>

        <div class="mr-side-card">
          <div class="mr-section-title"><span>${t("paramsSec")}</span></div>
          <div class="mr-grid-2">
            <div class="mr-field">
              <label>${t("ruleType")}</label>
              <select id="cfg-rule" class="mr-select">
                <option value="dual_ma" ${state.config.ruleType === "dual_ma" ? "selected" : ""}>${zh ? "双均线趋势 (DSH Ch10)" : "Dual MA Trend"}</option>
                <option value="ma_rsi_filter" ${state.config.ruleType === "ma_rsi_filter" ? "selected" : ""}>${zh ? "双均线 + RSI 过滤" : "Dual MA + RSI"}</option>
                <option value="bollinger_reversion" ${state.config.ruleType === "bollinger_reversion" ? "selected" : ""}>${zh ? "布林带均值回归" : "Bollinger Reversion"}</option>
              </select>
            </div>
            <div class="mr-field">
              <label>${t("maType")}</label>
              <select id="cfg-matype" class="mr-select">
                <option value="sma" ${state.config.maType === "sma" ? "selected" : ""}>SMA</option>
                <option value="ema" ${state.config.maType === "ema" ? "selected" : ""}>EMA</option>
              </select>
            </div>
          </div>

          ${
            state.config.ruleType === "bollinger_reversion"
              ? `<div class="mr-grid-2">
                  <div class="mr-field">
                    <label>BB Period</label>
                    <input id="cfg-bbp" type="number" class="mr-input mono" value="${state.config.bbPeriod}" min="5" max="200" />
                  </div>
                  <div class="mr-field">
                    <label>BB StdDev (σ)</label>
                    <input id="cfg-bbs" type="number" step="0.1" class="mr-input mono" value="${state.config.bbStdDev}" min="0.5" max="4" />
                  </div>
                </div>`
              : `<div class="mr-grid-2">
                  <div class="mr-field">
                    <label>${t("shortP")}</label>
                    <input id="cfg-short" type="number" class="mr-input mono" value="${state.config.shortPeriod}" min="2" max="250" />
                  </div>
                  <div class="mr-field">
                    <label>${t("longP")}</label>
                    <input id="cfg-long" type="number" class="mr-input mono" value="${state.config.longPeriod}" min="3" max="500" />
                  </div>
                </div>`
          }

          ${
            state.config.ruleType === "ma_rsi_filter"
              ? `<div class="mr-grid-2">
                  <div class="mr-field">
                    <label>RSI Period</label>
                    <input id="cfg-rsip" type="number" class="mr-input mono" value="${state.config.rsiPeriod}" min="2" max="100" />
                  </div>
                  <div class="mr-field">
                    <label>RSI Max Entry</label>
                    <input id="cfg-rsimax" type="number" class="mr-input mono" value="${state.config.rsiMaxEntry}" min="30" max="95" />
                  </div>
                </div>`
              : ""
          }

          <div class="mr-field">
            <label>${t("execTiming")}</label>
            <select id="cfg-exec" class="mr-select">
              <option value="t1_close" ${state.config.executionTiming === "t1_close" ? "selected" : ""}>${t("t1Close")}</option>
              <option value="t1_open" ${state.config.executionTiming === "t1_open" ? "selected" : ""}>${t("t1Open")}</option>
            </select>
          </div>

          <div class="mr-grid-2">
            <div class="mr-field">
              <label>${t("startDate")}</label>
              <input id="cfg-start" class="mr-input mono" value="${esc(state.config.startDate)}" placeholder="YYYY-MM-DD" />
            </div>
            <div class="mr-field">
              <label>${t("endDate")}</label>
              <input id="cfg-end" class="mr-input mono" value="${esc(state.config.endDate)}" placeholder="YYYY-MM-DD" />
            </div>
          </div>

          <div class="mr-field">
            <label>${t("initCap")}</label>
            <input id="cfg-cap" type="number" class="mr-input mono" value="${state.config.initialCapital}" min="1000" step="10000" />
          </div>

          <div class="mr-grid-2">
            <div class="mr-field">
              <label>${t("commBps")}</label>
              <input id="cfg-comm" type="number" step="0.5" class="mr-input mono" value="${state.config.commissionBps}" min="0" max="200" />
            </div>
            <div class="mr-field">
              <label>${t("slipBps")}</label>
              <input id="cfg-slip" type="number" step="0.5" class="mr-input mono" value="${state.config.slippageBps}" min="0" max="200" />
            </div>
          </div>

          <button class="mr-btn mr-btn-primary" id="btn-run-bt" style="width:100%;margin-top:4px;" ${state.busy || !ds ? "disabled" : ""}>${t("runBacktest")}</button>
        </div>
      </aside>

      <main class="mr-main">
        ${state.busy ? `<div class="mr-banner mr-banner-info"><span>⏳ ${esc(state.busyText)}</span></div>` : ""}
        ${state.error ? `<div class="mr-banner mr-banner-err"><span>⚠ ${esc(state.error)}</span><button class="mr-btn mr-btn-sm" id="btn-clear-err">✕</button></div>` : ""}
        ${state.notice && !state.busy ? `<div class="mr-banner mr-banner-info"><span>✓ ${esc(state.notice)}</span><button class="mr-btn mr-btn-sm" id="btn-clear-notice">✕</button></div>` : ""}

        ${
          !bt
            ? ds
              ? renderAuditTab(null)
              : `<div class="mr-empty">
                <h2>${zh ? "开始你的无未来函数量化投研与回测" : "Start Your Lookahead-Free Market Research & Backtest"}</h2>
                <p style="max-width:560px;margin:0 auto 16px auto;">
                  ${
                    zh
                      ? "点击右上角「一键复跑 DSH 第10章 (000985)」加载已交叉核验的中证全指历史日线（2011-08-02 至 2026-08-19，共 3,655 根完整收盘日线），或导入你自己的 OHLCV CSV 行情数据。"
                      : "Click 'Load DSH Ch10 Preset (000985)' to run the verified CSI All Share 20/60 SMA case (3,655 closed daily bars through 2026-08-19), or import your own OHLCV CSV."
                  }
                </p>
                <div style="display:flex;justify-content:center;gap:10px;">
                  <button class="mr-btn mr-btn-primary" id="btn-empty-ch10" ${state.busy ? "disabled" : ""}>${t("loadCh10")}</button>
                  <button class="mr-btn" id="btn-empty-import" ${state.busy ? "disabled" : ""}>${t("importCsv")}</button>
                </div>
              </div>`
            : `
              ${renderKpiRibbon(bt)}
              <div class="mr-tabs">
                <div class="mr-tab-list">
                  <button class="mr-tab ${state.tab === "charts" ? "active" : ""}" data-tab="charts">${t("tabCharts")}</button>
                  <button class="mr-tab ${state.tab === "ledger" ? "active" : ""}" data-tab="ledger">${t("tabLedger")}</button>
                  <button class="mr-tab ${state.tab === "report" ? "active" : ""}" data-tab="report">${t("tabReport")}</button>
                  <button class="mr-tab ${state.tab === "audit" ? "active" : ""}" data-tab="audit">${t("tabAudit")}</button>
                </div>
                <button class="mr-btn mr-btn-sm mr-btn-primary" id="btn-quick-report" ${state.busy ? "disabled" : ""}>${t("genReport")}</button>
              </div>
              ${
                state.tab === "charts"
                  ? renderChartsTab(bt)
                  : state.tab === "ledger"
                    ? renderLedgerTab(bt)
                    : state.tab === "report"
                      ? renderReportTab(bt)
                      : renderAuditTab(bt)
              }
              <div class="mr-disclaimer">${t("disclaimer")}</div>
            `
        }
      </main>
    </div>

    ${renderImportModal()}
  `;

  bindEvents(nlPresets);
}

function bindEvents(nlPresets) {
  const on = (id, ev, fn) => {
    const el = document.getElementById(id);
    if (el) el.addEventListener(ev, fn);
  };

  on("btn-load-ch10", "click", runDshPreset);
  on("btn-empty-ch10", "click", runDshPreset);
  on("btn-open-import", "click", () => {
    state.showImportModal = true;
    render();
  });
  on("btn-empty-import", "click", () => {
    state.showImportModal = true;
    render();
  });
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

  on("sel-dataset", "change", (e) => selectDataset(e.target.value));
  on("inp-nl-prompt", "input", (e) => {
    state.nlPrompt = e.target.value;
  });
  on("btn-parse-nl", "click", parseNlStrategy);

  document.querySelectorAll("[data-nl-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-nl-preset"));
      if (nlPresets[idx]) {
        state.nlPrompt = nlPresets[idx].text;
        const ta = document.getElementById("inp-nl-prompt");
        if (ta) ta.value = state.nlPrompt;
      }
    });
  });

  const bindCfg = (id, key, parser = (v) => v, rerender = false) => {
    on(id, "change", (e) => {
      state.config[key] = parser(e.target.value);
      if (rerender) render();
    });
  };
  bindCfg("cfg-rule", "ruleType", (v) => v, true);
  bindCfg("cfg-matype", "maType");
  bindCfg("cfg-short", "shortPeriod", Number);
  bindCfg("cfg-long", "longPeriod", Number);
  bindCfg("cfg-rsip", "rsiPeriod", Number);
  bindCfg("cfg-rsimax", "rsiMaxEntry", Number);
  bindCfg("cfg-bbp", "bbPeriod", Number);
  bindCfg("cfg-bbs", "bbStdDev", Number);
  bindCfg("cfg-exec", "executionTiming");
  bindCfg("cfg-start", "startDate", (v) => v.trim());
  bindCfg("cfg-end", "endDate", (v) => v.trim());
  bindCfg("cfg-cap", "initialCapital", Number);
  bindCfg("cfg-comm", "commissionBps", Number);
  bindCfg("cfg-slip", "slippageBps", Number);

  on("btn-run-bt", "click", runCurrentBacktest);

  document.querySelectorAll("[data-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tab = btn.getAttribute("data-tab");
      render();
    });
  });

  document.querySelectorAll("[data-win]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.chartWindow = btn.getAttribute("data-win");
      render();
    });
  });

  on("btn-gen-report", "click", generateAiReport);
  on("btn-quick-report", "click", generateAiReport);
  on("sel-report", "change", (e) => {
    state.activeReportId = e.target.value || null;
    render();
  });

  on("btn-export-csv", "click", () =>
    downloadUrl("/api/export/ledger?format=csv"),
  );
  on("btn-export-bt-json", "click", () =>
    downloadUrl("/api/export/ledger?format=json"),
  );
  on("btn-export-md", "click", () =>
    downloadUrl(
      `/api/export/report?format=md${state.activeReportId ? `&id=${encodeURIComponent(state.activeReportId)}` : ""}`,
    ),
  );
  on("btn-export-rep-json", "click", () =>
    downloadUrl(
      `/api/export/report?format=json${state.activeReportId ? `&id=${encodeURIComponent(state.activeReportId)}` : ""}`,
    ),
  );

  // Citation jump to ledger row (supports 2+ digits and guards matching backtestId)
  document.querySelectorAll("[data-cite]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const token = btn.getAttribute("data-cite");
      const activeReport = state.activeReportId
        ? state.reports.find((r) => r.id === state.activeReportId) || null
        : null;
      if (
        token &&
        /^[HT]-\d{2,}$/.test(token) &&
        (!activeReport ||
          !state.backtest ||
          activeReport.backtestId === state.backtest.id)
      ) {
        state.highlightedId = token;
        state.tab = "ledger";
        render();
        setTimeout(() => {
          const row = document.getElementById(`row-${token}`);
          if (row) row.scrollIntoView({ behavior: "smooth", block: "center" });
        }, 40);
      }
    });
  });

  // Hover tooltip on K-line SVG
  const klineSvg = document.getElementById("kline-svg");
  const tooltip = document.getElementById("kline-tooltip");
  if (klineSvg && tooltip && state.backtest) {
    const visible = sliceWindow(state.backtest.klineSeries || []);
    const ruleType = state.backtest.config.ruleType;
    klineSvg.addEventListener("mousemove", (e) => {
      if (visible.length === 0) return;
      const rect = klineSvg.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
      const frac = Math.min(
        1,
        Math.max(0, (relX - 56 / 860) / ((860 - 92) / 860)),
      );
      const idx = Math.min(
        visible.length - 1,
        Math.round(frac * (visible.length - 1)),
      );
      const p = visible[idx];
      if (!p) return;
      const indInfo =
        ruleType === "bollinger_reversion"
          ? p.upperBand !== null && p.lowerBand !== null
            ? `BB_U=${p.upperBand.toFixed(2)} BB_L=${p.lowerBand.toFixed(2)}`
            : ""
          : p.shortMa !== null && p.longMa !== null
            ? `MA_S=${p.shortMa.toFixed(2)} MA_L=${p.longMa.toFixed(2)}${ruleType === "ma_rsi_filter" && p.rsi !== null ? ` RSI=${p.rsi.toFixed(1)}` : ""}`
            : "";
      const sigInfo = p.signal ? ` | SIGNAL=${p.signal}` : "";
      const fillInfo = p.fill ? ` | T+1 FILL=${p.fill}` : "";
      tooltip.textContent = `${p.date}  O:${p.open.toFixed(2)}  H:${p.high.toFixed(2)}  L:${p.low.toFixed(2)}  C:${p.close.toFixed(2)}  ${indInfo}${sigInfo}${fillInfo}`;
    });
  }

  // Import modal bindings
  on("import-backdrop", "click", (e) => {
    if (e.target && e.target.id === "import-backdrop") {
      state.showImportModal = false;
      render();
    }
  });
  on("btn-close-modal", "click", () => {
    state.showImportModal = false;
    render();
  });
  on("btn-cancel-modal", "click", () => {
    state.showImportModal = false;
    render();
  });
  on("imp-symbol", "input", (e) => (state.importForm.symbol = e.target.value));
  on("imp-name", "input", (e) => (state.importForm.name = e.target.value));
  on("imp-source", "input", (e) => (state.importForm.source = e.target.value));
  on(
    "imp-cutoff",
    "input",
    (e) => (state.importForm.cutoffDate = e.target.value),
  );
  on(
    "imp-intraday",
    "change",
    (e) => (state.importForm.isIntraday = e.target.checked),
  );
  on("imp-csv", "input", (e) => (state.importForm.csv = e.target.value));
  on("imp-file", "change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      state.error =
        state.lang === "zh"
          ? "CSV 文件超过 5 MiB 上限，请精简后再导入。"
          : "CSV file exceeds 5 MiB limit.";
      render();
      return;
    }
    state.importForm.csv = await file.text();
    if (!state.importForm.symbol) {
      state.importForm.symbol = file.name.replace(/\.csv$/i, "").slice(0, 24);
    }
    const ta = document.getElementById("imp-csv");
    if (ta) ta.value = state.importForm.csv;
    const sym = document.getElementById("imp-symbol");
    if (sym && !sym.value) sym.value = state.importForm.symbol;
  });
  on("btn-submit-import", "click", submitImportCsv);
}

window.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && state.showImportModal) {
    state.showImportModal = false;
    render();
  }
});

loadInitialState();
