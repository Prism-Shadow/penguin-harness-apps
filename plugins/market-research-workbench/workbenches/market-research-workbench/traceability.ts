import type {
  BacktestResult,
  SignalEvent,
  TraceabilityAudit,
  TraceabilityCitationCheck,
  TraceabilityMetricCheck,
  TradeFill,
} from "./types.js";

function fmtPct(v: number, digits = 2): string {
  const sign = v > 0 ? "+" : "";
  return `${sign}${(v * 100).toFixed(digits)}%`;
}

function fmtPctAbs(v: number, digits = 2): string {
  return `${(v * 100).toFixed(digits)}%`;
}

/**
 * Build a concise, authoritative JSON-ready ledger packet passed to the Agent
 * so every cited date, trade ID, holding segment, and metric comes directly
 * from deterministic backtest calculations.
 */
export function buildLedgerContext(bt: BacktestResult): string {
  const fillBasis =
    bt.config.executionTiming === "t1_open" ? "T+1 Open" : "T+1 Close";
  const payload = {
    dataset: {
      symbol: bt.symbol,
      name: bt.datasetName,
      source: bt.source,
      cutoffDate: bt.cutoffDate,
      effectiveStartDate: bt.effectiveStartDate,
      effectiveEndDate: bt.effectiveEndDate,
      tradingDays: bt.tradingDays,
    },
    strategyConfig: {
      ruleType: bt.config.ruleType,
      maType: bt.config.maType.toUpperCase(),
      shortPeriod: bt.config.shortPeriod,
      longPeriod: bt.config.longPeriod,
      rsiPeriod: bt.config.rsiPeriod,
      rsiMaxEntry: bt.config.rsiMaxEntry,
      bbPeriod: bt.config.bbPeriod,
      bbStdDev: bt.config.bbStdDev,
      executionTiming: fillBasis,
      startDate: bt.config.startDate || bt.effectiveStartDate,
      endDate: bt.config.endDate || bt.effectiveEndDate,
      initialCapital: bt.config.initialCapital,
      commissionBps: bt.config.commissionBps,
      slippageBps: bt.config.slippageBps,
      riskFreeRate: bt.config.riskFreeRate,
    },
    lookaheadAudit: bt.lookaheadAudit.statement,
    metrics: {
      strategy: {
        finalNav: bt.strategy.finalNav.toFixed(4),
        finalEquity: bt.strategy.finalEquity.toFixed(2),
        cumulativeReturn: fmtPct(bt.strategy.cumulativeReturn),
        annualizedReturn: fmtPct(bt.strategy.annualizedReturn),
        annualizedVolatility: fmtPctAbs(bt.strategy.annualizedVolatility),
        sharpeRatio: bt.strategy.sharpeRatio.toFixed(2),
        maxDrawdown: fmtPctAbs(bt.strategy.maxDrawdown),
        maxDrawdownPeakDate: bt.strategy.maxDrawdownPeakDate,
        maxDrawdownTroughDate: bt.strategy.maxDrawdownTroughDate,
        maxDrawdownRecoveryDate:
          bt.strategy.maxDrawdownRecoveryDate ?? "Unrecovered",
      },
      benchmark: {
        finalNav: bt.benchmark.finalNav.toFixed(4),
        finalEquity: bt.benchmark.finalEquity.toFixed(2),
        cumulativeReturn: fmtPct(bt.benchmark.cumulativeReturn),
        annualizedReturn: fmtPct(bt.benchmark.annualizedReturn),
        maxDrawdown: fmtPctAbs(bt.benchmark.maxDrawdown),
        maxDrawdownPeakDate: bt.benchmark.maxDrawdownPeakDate,
        maxDrawdownTroughDate: bt.benchmark.maxDrawdownTroughDate,
      },
      activity: {
        totalSignals: bt.extra.totalSignals,
        buySignals: bt.extra.buySignals,
        sellSignals: bt.extra.sellSignals,
        totalTrades: bt.extra.totalTrades,
        closedSegmentCount: bt.extra.closedSegmentCount,
        positiveSegmentCount: bt.extra.positiveSegmentCount,
        positiveSegmentRatio: `${(bt.extra.positiveSegmentRatio * 100).toFixed(1)}%`,
        openSegmentCount: bt.extra.openSegmentCount,
        avgHoldingDays: bt.extra.avgHoldingDays,
        exposureRatio: `${(bt.extra.exposureRatio * 100).toFixed(1)}%`,
        totalTransactionCost: bt.extra.totalTransactionCost.toFixed(2),
        currentRegime: bt.extra.currentRegime,
        currentPosition: bt.extra.currentPosition,
      },
    },
    worstThreeSegments: bt.worstThreeSegments.map((s) => ({
      id: s.id,
      entryTradeId: s.entryTradeId,
      exitTradeId: s.exitTradeId,
      entryDate: s.entryDate,
      exitDate: s.exitDate,
      entryPrice: s.entryPrice,
      exitPrice: s.exitPrice,
      returnPct: fmtPct(s.returnPct),
      holdingDays: s.holdingDays,
    })),
    bestThreeSegments: bt.bestThreeSegments.map((s) => ({
      id: s.id,
      entryTradeId: s.entryTradeId,
      exitTradeId: s.exitTradeId,
      entryDate: s.entryDate,
      exitDate: s.exitDate,
      entryPrice: s.entryPrice,
      exitPrice: s.exitPrice,
      returnPct: fmtPct(s.returnPct),
      holdingDays: s.holdingDays,
    })),
    annualBreakdown: bt.annualBreakdown.map((r) => ({
      year: r.year,
      strategyReturn: fmtPct(r.strategyReturn),
      benchmarkReturn: fmtPct(r.benchmarkReturn),
      excessReturn: fmtPct(r.excessReturn),
      trades: r.tradesCount,
    })),
    pendingSignal: bt.pendingSignal,
    openSegment: bt.segments.find((s) => s.status === "open_mtm") ?? null,
    recentSignals: bt.signals.slice(-8).map((s) => ({
      id: s.id,
      date: s.date,
      type: s.type,
      close: s.close,
    })),
    recentTrades: bt.trades.slice(-10).map((t) => ({
      id: t.id,
      signalId: t.signalId,
      signalDate: t.signalDate,
      fillDate: t.fillDate,
      side: t.side,
      fillBasis: t.fillBasis,
      rawPrice: t.rawPrice,
      netPrice: Number(t.netPrice.toFixed(4)),
    })),
  };
  return JSON.stringify(payload, null, 2);
}

interface TradeClaimOccurrence {
  tradeId: string;
  span: string;
  tableCells?: { headers: string[]; cells: string[] };
}

const TRADE_ID_RE = /\bT-\d{2,}\b/g;

function splitMarkdownTableRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((c) => c.trim());
}

function isTableSeparatorLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("-")) return false;
  return /^\|?[\s:|-]+\|?$/.test(trimmed);
}

function isTableRowLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  return trimmed.startsWith("|") || (trimmed.match(/\|/g)?.length ?? 0) >= 2;
}

function collectTradeOccurrences(markdown: string): TradeClaimOccurrence[] {
  const lines = markdown.split(/\r?\n/);
  const out: TradeClaimOccurrence[] = [];
  let activeHeaders: string[] | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (isTableRowLine(line)) {
      if (isTableSeparatorLine(line)) continue;
      if (i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
        activeHeaders = splitMarkdownTableRow(line);
        continue;
      }
      const matches = [...line.matchAll(TRADE_ID_RE)];
      if (matches.length === 0) continue;
      const cells = splitMarkdownTableRow(line);
      if (matches.length === 1) {
        out.push({
          tradeId: matches[0][0],
          span: line,
          tableCells:
            activeHeaders && activeHeaders.length === cells.length
              ? { headers: activeHeaders, cells }
              : undefined,
        });
      } else {
        for (const cell of cells) {
          for (const cm of cell.matchAll(TRADE_ID_RE)) {
            out.push({ tradeId: cm[0], span: cell });
          }
        }
      }
      continue;
    }

    activeHeaders = null;
    if (!TRADE_ID_RE.test(line)) {
      TRADE_ID_RE.lastIndex = 0;
      continue;
    }
    TRADE_ID_RE.lastIndex = 0;

    // Split line into sentences on strong terminators (not commas so single-trade comma clauses stay intact)
    const sentences = line
      .split(/(?<=[。；;!！?？])|(?<=\S)\.\s+(?=[A-Z\u4e00-\u9fff])/)
      .filter((s) => s.length > 0);

    for (const sentence of sentences) {
      const matches = [...sentence.matchAll(TRADE_ID_RE)];
      if (matches.length === 0) continue;

      if (matches.length === 1) {
        let span = sentence;
        // Support multi-line single-trade bullet cards (e.g. "### T-001" followed by "- 方向：卖出 / - 价格：99元")
        const isSingleTradeCardHeader =
          !/\bH-\d{2,}\b/.test(line) &&
          sentences.length === 1 &&
          /^(?:#{1,4}\s+|[-*]\s+|\d+\.\s+)?(?:\*\*)?[^。\n]{0,40}\bT-\d{2,}\b/.test(
            line.trim(),
          );
        if (isSingleTradeCardHeader) {
          const extra: string[] = [];
          for (let j = i + 1; j < Math.min(lines.length, i + 7); j++) {
            const next = lines[j];
            if (!next.trim() || /^#{1,4}\s+/.test(next.trim())) break;
            if (/\b(?:T|H|S)-\d{2,}\b/.test(next)) break;
            if (
              /^\s*(?:[-*]|\d+\.)\s+.*(?:方向|买卖|成交|日期|时间|价格|买价|卖价|side|direction|date|price)/i.test(
                next,
              )
            ) {
              extra.push(next.trim());
            } else {
              break;
            }
          }
          if (extra.length > 0) {
            span = `${span} ; ${extra.join(" ; ")}`;
          }
        }
        out.push({ tradeId: matches[0][0], span });
      } else {
        // Partition multi-trade sentences at the strongest delimiter between adjacent trade IDs
        const boundaries: number[] = [0];
        for (let k = 0; k < matches.length - 1; k++) {
          const leftEnd = (matches[k].index ?? 0) + matches[k][0].length;
          const rightStart = matches[k + 1].index ?? leftEnd;
          const gap = sentence.slice(leftEnd, rightStart);
          const delimMatch =
            /([/／]|->|→|[，,]|[至到]|\bto\b|[、]|[与和及]|\band\b)/i.exec(gap);
          const splitAt = delimMatch
            ? leftEnd + delimMatch.index
            : leftEnd + Math.floor(gap.length / 2);
          boundaries.push(splitAt);
        }
        boundaries.push(sentence.length);

        for (let k = 0; k < matches.length; k++) {
          const slice = sentence.slice(boundaries[k], boundaries[k + 1]).trim();
          out.push({ tradeId: matches[k][0], span: slice });
        }
      }
    }
  }

  return out;
}

function normalizeIsoDate(y: string, m: string, d: string): string {
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

function extractDatesWithSignalFlag(
  span: string,
): Array<{ date: string; isSignalDate: boolean; index: number }> {
  const results: Array<{ date: string; isSignalDate: boolean; index: number }> =
    [];
  const checkSignalContext = (start: number, end: number): boolean => {
    const before = span.slice(Math.max(0, start - 14), start);
    const after = span.slice(end, Math.min(span.length, end + 14));
    const near = `${before} ${after}`;
    const hasSignalCue =
      /(?:信号日|信号日期|信号确认|signal\s*date|signal\b)/i.test(near);
    const hasFillCue =
      /(?:成交日|成交日期|fill\s*date|成交|买入|卖出|入场|离场)/i.test(near);
    return hasSignalCue && !hasFillCue;
  };

  for (const m of span.matchAll(/\b((?:19|20)\d{2})-(\d{2})-(\d{2})\b/g)) {
    const idx = m.index ?? 0;
    results.push({
      date: normalizeIsoDate(m[1], m[2], m[3]),
      isSignalDate: checkSignalContext(idx, idx + m[0].length),
      index: idx,
    });
  }
  for (const m of span.matchAll(
    /((?:19|20)\d{2})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/g,
  )) {
    const idx = m.index ?? 0;
    results.push({
      date: normalizeIsoDate(m[1], m[2], m[3]),
      isSignalDate: checkSignalContext(idx, idx + m[0].length),
      index: idx,
    });
  }
  return results.sort((a, b) => a.index - b.index);
}

function extractClaimedSide(
  span: string,
  tradeId: string,
): "BUY" | "SELL" | null {
  const buyRe =
    /买入|买进|开仓|建仓|入场|做多|\bBUY\b|\bBOUGHT\b|\bLONG\s+ENTRY\b|\bENTRY\b/gi;
  const sellRe =
    /卖出|卖掉|平仓|清仓|离场|出场|止损卖出|止盈卖出|\bSELL\b|\bSOLD\b|\bEXIT\b/gi;

  const hits: Array<{ side: "BUY" | "SELL"; index: number }> = [];
  for (const m of span.matchAll(buyRe)) {
    hits.push({ side: "BUY", index: m.index ?? 0 });
  }
  for (const m of span.matchAll(sellRe)) {
    hits.push({ side: "SELL", index: m.index ?? 0 });
  }
  if (hits.length === 0) return null;
  const distinct = new Set(hits.map((h) => h.side));
  if (distinct.size === 1) return hits[0].side;

  // If both buy & sell cues appear in one span, pick the cue closest to the trade ID
  const idIdx = span.indexOf(tradeId);
  if (idIdx < 0) return null;
  hits.sort((a, b) => Math.abs(a.index - idIdx) - Math.abs(b.index - idIdx));
  return hits[0].side;
}

type TradePriceField = "raw" | "net" | "either";

interface ClaimedTradePrice {
  value: number;
  field: TradePriceField;
}

const RAW_PRICE_CUE_RE =
  /(?:裸价|原始价格|原始价|未扣(?:成本|费用)?价|\braw\s*price\b|\brawPrice\b|\braw\b)\s*(?:为|是|:|：|=|约|约为)?\s*[¥￥$]?\s*$/i;
const NET_PRICE_CUE_RE =
  /(?:净价|净成交价|含费价|含成本价|扣费后?价|\bnet\s*price\b|\bnetPrice\b|\bnet\b)\s*(?:为|是|:|：|=|约|约为)?\s*[¥￥$]?\s*$/i;
const SUFFIX_RAW_CUE_RE =
  /^\s*(?:元|块|点|RMB|CNY|USD|HKD)?\s*(?:[（(]\s*(?:裸价|原始价格|原始价|raw(?:\s*price)?|rawPrice)\s*[）)]|(?:裸价|原始价格|原始价))/i;
const SUFFIX_NET_CUE_RE =
  /^\s*(?:元|块|点|RMB|CNY|USD|HKD)?\s*(?:[（(]\s*(?:净价|净成交价|含费价|net(?:\s*price)?|netPrice)\s*[）)]|(?:净价|净成交价|含费价))/i;

function detectPriceFieldContext(
  text: string,
  numStart: number,
  numEnd: number,
): TradePriceField {
  // Bound lookbehind to the current mini-clause so "裸价 10.50 元，净价 10.00 元" never bleeds across punctuation
  const windowBefore = text.slice(Math.max(0, numStart - 28), numStart);
  const clausePrefix = windowBefore.split(/[，,；;。、/|]/).pop() ?? "";
  if (RAW_PRICE_CUE_RE.test(clausePrefix)) return "raw";
  if (NET_PRICE_CUE_RE.test(clausePrefix)) return "net";
  const windowAfter = text.slice(numEnd, Math.min(text.length, numEnd + 24));
  if (SUFFIX_RAW_CUE_RE.test(windowAfter)) return "raw";
  if (SUFFIX_NET_CUE_RE.test(windowAfter)) return "net";
  return "either";
}

function extractClaimedPrices(
  span: string,
  tradeId: string,
  tableCells?: { headers: string[]; cells: string[] },
): ClaimedTradePrice[] {
  const prices: ClaimedTradePrice[] = [];
  const pushNum = (raw: string, field: TradePriceField): void => {
    const n = Number(raw.replace(/,/g, ""));
    if (Number.isFinite(n) && n > 0) prices.push({ value: n, field });
  };

  // Mask dates, IDs, percentages, and T+1 so they cannot be confused with prices
  const masked = span
    .replace(/\b(?:19|20)\d{2}-\d{2}-\d{2}\b/g, " [DATE] ")
    .replace(/(?:19|20)\d{2}\s*年\s*\d{1,2}\s*月\s*\d{1,2}\s*日/g, " [DATE] ")
    .replace(/\b[THS]-\d{2,}\b/g, " [ID] ")
    .replace(/[+-]?\d+(?:\.\d+)?\s*%/g, " [PCT] ")
    .replace(/\bT\+\d+\b/gi, " [TPLUS] ");

  const nonPricePrefixRe =
    /(?:资金|本金|初始资金|权益|市值|成本|费用|手续费|佣金|滑点|盈利|亏损|浮盈|浮亏|金额|净值|capital|equity|cost|fee|commission|slippage|pnl|nav)\s*(?:为|是|:|：|=|约|约为)?\s*$/i;

  const isExcludedPrefix = (idx: number): boolean => {
    const prefix = masked.slice(Math.max(0, idx - 24), idx);
    return nonPricePrefixRe.test(prefix);
  };

  // 1. Currency-suffixed numbers (e.g. "99元", "99元卖出", "裸价 10.50 元", "净价 10.00 元")
  for (const m of masked.matchAll(
    /(?<![\d.,])(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:元|块|点|(?:RMB|CNY|USD|HKD)\b)/gi,
  )) {
    const idx = m.index ?? 0;
    if (!isExcludedPrefix(idx)) {
      const field = detectPriceFieldContext(masked, idx, idx + m[1].length);
      pushNum(m[1], field);
    }
  }

  // 2. Currency-prefixed numbers (e.g. "¥99", "$99.5", "RMB 99")
  for (const m of masked.matchAll(
    /(?:[¥￥$]|\b(?:RMB|CNY|USD|HKD)\s*)(\d+(?:,\d{3})*(?:\.\d+)?)(?![\d.%])/gi,
  )) {
    const idx = m.index ?? 0;
    const numStart = idx + m[0].length - m[1].length;
    if (!isExcludedPrefix(idx)) {
      const field = detectPriceFieldContext(
        masked,
        numStart,
        numStart + m[1].length,
      );
      pushNum(m[1], field);
    }
  }

  // 3. Explicit price-keyword labeled numbers (preserving raw vs net distinction)
  for (const m of masked.matchAll(
    /(裸价|原始价格|原始价|未扣(?:成本|费用)?价|\braw\s*price\b|\brawPrice\b|\braw\b|净价|净成交价|含费价|含成本价|扣费后?价|\bnet\s*price\b|\bnetPrice\b|\bnet\b|成交价格|成交价|价格|买价|卖价|买入价|卖出价|入场价|离场价|开盘价|收盘价|均价|\bfill\s*price\b|\bentry\s*price\b|\bexit\s*price\b|\bprice\b)\s*(?:为|是|:|：|=|约|约为)?\s*[¥￥$]?\s*(\d+(?:,\d{3})*(?:\.\d+)?)(?!\s*(?:%|‰|bps|天|日|年|月|股|份|笔|次|手))/gi,
  )) {
    const kw = m[1];
    const field: TradePriceField = /^(?:裸价|原始价格|原始价|未扣|raw)/i.test(
      kw,
    )
      ? "raw"
      : /^(?:净价|净成交价|含费价|含成本价|扣费|net)/i.test(kw)
        ? "net"
        : "either";
    pushNum(m[2], field);
  }

  // 4. Preposition price cues ("以 99 卖出", "按 99.5 成交", "@ 99.00", "at 99.00")
  for (const m of masked.matchAll(
    /(?:以|按|@|\bat\b)\s*[¥￥$]?\s*(\d+(?:,\d{3})*(?:\.\d+)?)(?!\s*(?:%|‰|bps|天|日|年|月|股|份|笔|次|手|小时|分钟|d\b))/gi,
  )) {
    const idx = m.index ?? 0;
    const numStart = idx + m[0].length - m[1].length;
    if (!isExcludedPrefix(idx)) {
      const field = detectPriceFieldContext(
        masked,
        numStart,
        numStart + m[1].length,
      );
      pushNum(m[1], field);
    }
  }

  // 4b. Bare price immediately before trade action verb ("T-001 99 卖出", "99.50 买入")
  for (const m of masked.matchAll(
    /(?<![\d.,A-Za-z-])(\d+(?:,\d{3})*(?:\.\d+)?)\s*(?:买入|买进|卖出|卖掉|成交|开仓|平仓)/g,
  )) {
    const idx = m.index ?? 0;
    if (!isExcludedPrefix(idx)) {
      const field = detectPriceFieldContext(masked, idx, idx + m[1].length);
      pushNum(m[1], field);
    }
  }

  // 5. Parenthetical directly attached to tradeId (e.g. "T-001 (SELL, 2020-01-03, 99.00)")
  const parenRe = new RegExp(
    `\\b${tradeId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[（(]([^）)]{1,90})[）)]`,
  );
  const pm = parenRe.exec(span);
  if (pm) {
    const inner = pm[1]
      .replace(/\b(?:19|20)\d{2}-\d{2}-\d{2}\b/g, " ")
      .replace(/(?:19|20)\d{2}\s*年\s*\d{1,2}\s*月\s*\d{1,2}\s*日/g, " ")
      .replace(/[+-]?\d+(?:\.\d+)?\s*%/g, " ")
      .replace(/\bT\+\d+\b/gi, " ")
      .replace(/\d+(?:\.\d+)?\s*(?:天|日|股|份|笔|次|手|bps|d\b)/gi, " ");
    for (const nm of inner.matchAll(
      /(?<![\d.,A-Za-z-])(\d+(?:,\d{3})*(?:\.\d+)?)(?![\d.,A-Za-z%])/g,
    )) {
      const nIdx = nm.index ?? 0;
      const field = detectPriceFieldContext(inner, nIdx, nIdx + nm[1].length);
      pushNum(nm[1], field);
    }
  }

  // 6. Markdown table price columns (distinguishing explicit raw vs net columns)
  if (tableCells) {
    for (let c = 0; c < tableCells.headers.length; c++) {
      const h = tableCells.headers[c];
      if (
        /(?:价|price|raw|net)/i.test(h) &&
        !/(?:成本|费用|金额|净值|收益|capital|equity|cost|fee|return|nav|bps|股|share)/i.test(
          h,
        )
      ) {
        const cellVal = tableCells.cells[c].replace(/[¥￥$,元块点\s]/g, "");
        if (/^\d+(?:\.\d+)?$/.test(cellVal)) {
          const isRaw =
            /(?:裸价|原始价|\braw\b|raw\s*price|rawPrice)/i.test(h) &&
            !/(?:净价|\bnet\b)/i.test(h);
          const isNet =
            /(?:净价|含费价|\bnet\b|net\s*price|netPrice)/i.test(h) &&
            !/(?:裸价|\braw\b)/i.test(h);
          pushNum(cellVal, isRaw ? "raw" : isNet ? "net" : "either");
        }
      }
    }
  }

  return prices;
}

function verifyTradeOccurrence(
  occ: TradeClaimOccurrence,
  trade: TradeFill,
): string[] {
  const issues: string[] = [];

  // 1. Check direction (BUY vs SELL)
  let claimedSide = extractClaimedSide(occ.span, trade.id);
  if (!claimedSide && occ.tableCells) {
    for (let c = 0; c < occ.tableCells.headers.length; c++) {
      if (
        /(?:方向|买卖|类型|side|action|direction)/i.test(
          occ.tableCells.headers[c],
        )
      ) {
        claimedSide = extractClaimedSide(occ.tableCells.cells[c], trade.id);
        if (claimedSide) break;
      }
    }
  }
  if (claimedSide && claimedSide !== trade.side) {
    issues.push(`direction claimed ${claimedSide} (ledger is ${trade.side})`);
  }

  // 2. Check fill date (and explicit signal date if present)
  let checkedViaTableDate = false;
  if (occ.tableCells) {
    for (let c = 0; c < occ.tableCells.headers.length; c++) {
      const h = occ.tableCells.headers[c];
      const cellDates = extractDatesWithSignalFlag(occ.tableCells.cells[c]);
      if (cellDates.length === 0) continue;
      if (/(?:信号日|信号日期|signal\s*date)/i.test(h)) {
        checkedViaTableDate = true;
        for (const d of cellDates) {
          if (d.date !== trade.signalDate) {
            issues.push(
              `signal date claimed ${d.date} (ledger is ${trade.signalDate})`,
            );
          }
        }
      } else if (
        /(?:成交日|成交日期|交易日|日期|fill\s*date|trade\s*date|date)/i.test(h)
      ) {
        checkedViaTableDate = true;
        for (const d of cellDates) {
          if (d.date !== trade.fillDate) {
            issues.push(
              `fill date claimed ${d.date} (ledger is ${trade.fillDate})`,
            );
          }
        }
      }
    }
  }
  if (!checkedViaTableDate) {
    const dates = extractDatesWithSignalFlag(occ.span);
    // Allow explicit "signalDate -> fillDate" arrow pair in a single trade span
    const isSignalToFillPair =
      dates.length === 2 &&
      dates[0].date === trade.signalDate &&
      dates[1].date === trade.fillDate &&
      /(?:->|→|至|到)/.test(occ.span);
    if (!isSignalToFillPair) {
      for (const d of dates) {
        if (d.isSignalDate) {
          if (d.date !== trade.signalDate) {
            issues.push(
              `signal date claimed ${d.date} (ledger is ${trade.signalDate})`,
            );
          }
        } else if (d.date !== trade.fillDate) {
          issues.push(
            `fill date claimed ${d.date} (ledger is ${trade.fillDate})`,
          );
        }
      }
    }
  }

  // 3. Check claimed price(s) against rawPrice / netPrice (strict field match when raw or net is explicitly stated)
  const claimedPrices = extractClaimedPrices(
    occ.span,
    trade.id,
    occ.tableCells,
  );
  const rawTol = Math.max(0.02, Math.abs(trade.rawPrice) * 0.001);
  const netTol = Math.max(0.02, Math.abs(trade.netPrice) * 0.001);
  const matchesRaw = (v: number): boolean =>
    Math.abs(v - trade.rawPrice) <= rawTol;
  const matchesNet = (v: number): boolean =>
    Math.abs(v - trade.netPrice) <= netTol;

  const seenBadPrice = new Set<string>();
  for (const p of claimedPrices) {
    if (p.field === "raw") {
      if (!matchesRaw(p.value)) {
        const key = `raw:${p.value.toFixed(4)}`;
        if (seenBadPrice.has(key)) continue;
        seenBadPrice.add(key);
        issues.push(
          `raw price claimed ${p.value} (ledger rawPrice is ${trade.rawPrice.toFixed(2)})`,
        );
      }
    } else if (p.field === "net") {
      if (!matchesNet(p.value)) {
        const key = `net:${p.value.toFixed(4)}`;
        if (seenBadPrice.has(key)) continue;
        seenBadPrice.add(key);
        issues.push(
          `net price claimed ${p.value} (ledger netPrice is ${trade.netPrice.toFixed(2)})`,
        );
      }
    } else if (!matchesRaw(p.value) && !matchesNet(p.value)) {
      const key = `either:${p.value.toFixed(4)}`;
      if (seenBadPrice.has(key)) continue;
      seenBadPrice.add(key);
      const expectedStr =
        Math.abs(trade.netPrice - trade.rawPrice) > 1e-4
          ? `raw=${trade.rawPrice.toFixed(2)}, net=${trade.netPrice.toFixed(2)}`
          : `${trade.rawPrice.toFixed(2)}`;
      issues.push(`price claimed ${p.value} (ledger is ${expectedStr})`);
    }
  }

  return issues;
}

interface SignalClaimOccurrence {
  signalId: string;
  span: string;
  tableCells?: { headers: string[]; cells: string[] };
}

const SIGNAL_ID_RE = /\bS-\d{2,}\b/g;

function collectSignalOccurrences(markdown: string): SignalClaimOccurrence[] {
  const lines = markdown.split(/\r?\n/);
  const out: SignalClaimOccurrence[] = [];
  let activeHeaders: string[] | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (isTableRowLine(line)) {
      if (isTableSeparatorLine(line)) continue;
      if (i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
        activeHeaders = splitMarkdownTableRow(line);
        continue;
      }
      const matches = [...line.matchAll(SIGNAL_ID_RE)];
      if (matches.length === 0) continue;
      const cells = splitMarkdownTableRow(line);
      if (matches.length === 1) {
        out.push({
          signalId: matches[0][0],
          span: line,
          tableCells:
            activeHeaders && activeHeaders.length === cells.length
              ? { headers: activeHeaders, cells }
              : undefined,
        });
      } else {
        for (const cell of cells) {
          for (const cm of cell.matchAll(SIGNAL_ID_RE)) {
            out.push({ signalId: cm[0], span: cell });
          }
        }
      }
      continue;
    }

    activeHeaders = null;
    if (!SIGNAL_ID_RE.test(line)) {
      SIGNAL_ID_RE.lastIndex = 0;
      continue;
    }
    SIGNAL_ID_RE.lastIndex = 0;

    const sentences = line
      .split(/(?<=[。；;!！?？])|(?<=\S)\.\s+(?=[A-Z\u4e00-\u9fff])/)
      .filter((s) => s.length > 0);

    for (const sentence of sentences) {
      const matches = [...sentence.matchAll(SIGNAL_ID_RE)];
      if (matches.length === 0) continue;

      if (matches.length === 1) {
        let span = sentence;
        const isSingleSignalCardHeader =
          !/\b[TH]-\d{2,}\b/.test(line) &&
          sentences.length === 1 &&
          /^(?:#{1,4}\s+|[-*]\s+|\d+\.\s+)?(?:\*\*)?[^。\n]{0,40}\bS-\d{2,}\b/.test(
            line.trim(),
          );
        if (isSingleSignalCardHeader) {
          const extra: string[] = [];
          for (let j = i + 1; j < Math.min(lines.length, i + 7); j++) {
            const next = lines[j];
            if (!next.trim() || /^#{1,4}\s+/.test(next.trim())) break;
            if (/\b(?:T|H|S)-\d{2,}\b/.test(next)) break;
            if (
              /^\s*(?:[-*]|\d+\.)\s+.*(?:方向|类型|信号|买卖|日期|时间|收盘|side|type|direction|date|close)/i.test(
                next,
              )
            ) {
              extra.push(next.trim());
            } else {
              break;
            }
          }
          if (extra.length > 0) {
            span = `${span} ; ${extra.join(" ; ")}`;
          }
        }
        out.push({ signalId: matches[0][0], span });
      } else {
        const boundaries: number[] = [0];
        for (let k = 0; k < matches.length - 1; k++) {
          const leftEnd = (matches[k].index ?? 0) + matches[k][0].length;
          const rightStart = matches[k + 1].index ?? leftEnd;
          const gap = sentence.slice(leftEnd, rightStart);
          const delimMatch =
            /([/／]|->|→|[，,]|[至到]|\bto\b|[、]|[与和及]|\band\b)/i.exec(gap);
          const splitAt = delimMatch
            ? leftEnd + delimMatch.index
            : leftEnd + Math.floor(gap.length / 2);
          boundaries.push(splitAt);
        }
        boundaries.push(sentence.length);

        for (let k = 0; k < matches.length; k++) {
          const slice = sentence.slice(boundaries[k], boundaries[k + 1]).trim();
          out.push({ signalId: matches[k][0], span: slice });
        }
      }
    }
  }

  return out;
}

function scopeSpanAroundSignal(span: string, signalId: string): string {
  const idIdx = span.indexOf(signalId);
  if (idIdx < 0) return span;
  const idEnd = idIdx + signalId.length;
  // Cut before/after unrelated Trade/Holding-segment IDs so a paired T+1 fill clause
  // (e.g. "S-001（2012-02-22 买入）于次日 T-001（2012-02-23）成交") does not bleed into S-001.
  let left = 0;
  for (const m of span.slice(0, idIdx).matchAll(/\b[TH]-\d{2,}\b/g)) {
    const pos = (m.index ?? 0) + m[0].length;
    if (pos > left) left = pos;
  }
  let right = span.length;
  const after = span.slice(idEnd);
  const nextOther = /\b[TH]-\d{2,}\b/.exec(after);
  if (nextOther && nextOther.index !== undefined) {
    right = idEnd + nextOther.index;
  }
  return span.slice(left, right);
}

function extractClaimedSignalType(
  span: string,
  signalId: string,
): "BUY" | "SELL" | null {
  const scoped = scopeSpanAroundSignal(span, signalId);
  const buyRe =
    /买入|买进|买点|做多|金叉|上穿|看多|开仓|建仓|\bBUY\b|\bGOLDEN\s+CROSS\b|\bLONG\b/gi;
  const sellRe =
    /卖出|卖掉|卖点|平仓|清仓|死叉|下穿|看空|离场|出场|\bSELL\b|\bDEATH\s+CROSS\b|\bEXIT\b/gi;

  const hits: Array<{ side: "BUY" | "SELL"; index: number }> = [];
  for (const m of scoped.matchAll(buyRe)) {
    hits.push({ side: "BUY", index: m.index ?? 0 });
  }
  for (const m of scoped.matchAll(sellRe)) {
    hits.push({ side: "SELL", index: m.index ?? 0 });
  }
  if (hits.length === 0) return null;
  const distinct = new Set(hits.map((h) => h.side));
  if (distinct.size === 1) return hits[0].side;

  const idIdx = scoped.indexOf(signalId);
  if (idIdx < 0) return null;
  hits.sort((a, b) => Math.abs(a.index - idIdx) - Math.abs(b.index - idIdx));
  return hits[0].side;
}

function extractSignalDates(
  span: string,
  signalId: string,
): Array<{ date: string; isFillContext: boolean }> {
  const scoped = scopeSpanAroundSignal(span, signalId);
  const results: Array<{
    date: string;
    isFillContext: boolean;
    index: number;
  }> = [];
  const checkFillContext = (start: number, end: number): boolean => {
    const before = scoped.slice(Math.max(0, start - 14), start);
    const after = scoped.slice(end, Math.min(scoped.length, end + 14));
    const near = `${before} ${after}`;
    const hasFillCue = /(?:成交日|成交日期|次日|T\+1|fill\s*date)/i.test(near);
    const hasSignalCue = /(?:信号|发出|触发|signal)/i.test(near);
    return hasFillCue && !hasSignalCue;
  };
  for (const m of scoped.matchAll(/\b((?:19|20)\d{2})-(\d{2})-(\d{2})\b/g)) {
    const idx = m.index ?? 0;
    results.push({
      date: normalizeIsoDate(m[1], m[2], m[3]),
      isFillContext: checkFillContext(idx, idx + m[0].length),
      index: idx,
    });
  }
  for (const m of scoped.matchAll(
    /((?:19|20)\d{2})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*日/g,
  )) {
    const idx = m.index ?? 0;
    results.push({
      date: normalizeIsoDate(m[1], m[2], m[3]),
      isFillContext: checkFillContext(idx, idx + m[0].length),
      index: idx,
    });
  }
  return results
    .sort((a, b) => a.index - b.index)
    .map(({ date, isFillContext }) => ({ date, isFillContext }));
}

function verifySignalOccurrence(
  occ: SignalClaimOccurrence,
  signal: SignalEvent,
): string[] {
  const issues: string[] = [];

  // 1. Check signal direction (BUY vs SELL)
  let claimedType = extractClaimedSignalType(occ.span, signal.id);
  if (!claimedType && occ.tableCells) {
    for (let c = 0; c < occ.tableCells.headers.length; c++) {
      if (
        /(?:方向|类型|信号|买卖|side|type|action|direction)/i.test(
          occ.tableCells.headers[c],
        )
      ) {
        claimedType = extractClaimedSignalType(
          occ.tableCells.cells[c],
          signal.id,
        );
        if (claimedType) break;
      }
    }
  }
  if (claimedType && claimedType !== signal.type) {
    issues.push(`direction claimed ${claimedType} (ledger is ${signal.type})`);
  }

  // 2. Check signal date
  let checkedViaTableDate = false;
  if (occ.tableCells) {
    for (let c = 0; c < occ.tableCells.headers.length; c++) {
      const h = occ.tableCells.headers[c];
      if (/(?:成交日|成交日期|fill\s*date|trade\s*date)/i.test(h)) continue;
      if (!/(?:信号日|信号日期|日期|时间|signal\s*date|date)/i.test(h))
        continue;
      const cellDates = extractSignalDates(occ.tableCells.cells[c], signal.id);
      if (cellDates.length === 0) continue;
      checkedViaTableDate = true;
      for (const d of cellDates) {
        if (d.date !== signal.date) {
          issues.push(
            `signal date claimed ${d.date} (ledger is ${signal.date})`,
          );
        }
      }
    }
  }
  if (!checkedViaTableDate) {
    const dates = extractSignalDates(occ.span, signal.id);
    for (const d of dates) {
      if (d.isFillContext) continue;
      if (d.date !== signal.date) {
        issues.push(`signal date claimed ${d.date} (ledger is ${signal.date})`);
      }
    }
  }

  return issues;
}

/**
 * Programmatically audit every cited trade ID (including claimed side, fill date,
 * and execution price), holding segment ID, signal ID, ISO date, and core numeric
 * KPI in an AI-generated report against the exact backtest ledger.
 */
export function auditReportTraceability(
  markdown: string,
  bt: BacktestResult,
): TraceabilityAudit {
  const tradeMap = new Map(bt.trades.map((t) => [t.id, t]));
  const segMap = new Map(bt.segments.map((s) => [s.id, s]));
  const sigMap = new Map(bt.signals.map((s) => [s.id, s]));

  const eventDates = new Set<string>();
  eventDates.add(bt.cutoffDate);
  eventDates.add(bt.effectiveStartDate);
  eventDates.add(bt.effectiveEndDate);
  if (bt.config.startDate) eventDates.add(bt.config.startDate);
  if (bt.config.endDate) eventDates.add(bt.config.endDate);
  if (bt.runAt) eventDates.add(bt.runAt.slice(0, 10));
  if (bt.pendingSignal) eventDates.add(bt.pendingSignal.date);
  eventDates.add(bt.strategy.maxDrawdownPeakDate);
  eventDates.add(bt.strategy.maxDrawdownTroughDate);
  if (bt.strategy.maxDrawdownRecoveryDate) {
    eventDates.add(bt.strategy.maxDrawdownRecoveryDate);
  }
  eventDates.add(bt.benchmark.maxDrawdownPeakDate);
  eventDates.add(bt.benchmark.maxDrawdownTroughDate);
  for (const t of bt.trades) {
    eventDates.add(t.signalDate);
    eventDates.add(t.fillDate);
  }

  const validDates = new Set<string>(eventDates);
  for (const p of bt.equitySeries) validDates.add(p.date);

  const citations: TraceabilityCitationCheck[] = [];
  const seenTokens = new Set<string>();

  // 1. Audit every occurrence of every cited trade ID (existence + side + fill date + price)
  const tradeOccurrences = collectTradeOccurrences(markdown);
  const occurrencesByTrade = new Map<string, TradeClaimOccurrence[]>();
  for (const occ of tradeOccurrences) {
    const list = occurrencesByTrade.get(occ.tradeId) ?? [];
    list.push(occ);
    occurrencesByTrade.set(occ.tradeId, list);
  }

  for (const [id, occs] of occurrencesByTrade.entries()) {
    seenTokens.add(id);
    const trade = tradeMap.get(id);
    if (!trade) {
      citations.push({
        token: id,
        kind: "trade",
        verified: false,
        detail: `ID '${id}' does not exist in this backtest ledger.`,
      });
      continue;
    }
    const mismatches = new Set<string>();
    for (const occ of occs) {
      for (const issue of verifyTradeOccurrence(occ, trade)) {
        mismatches.add(issue);
      }
    }
    if (mismatches.size > 0) {
      citations.push({
        token: id,
        kind: "trade",
        verified: false,
        detail: `待复核 (Review needed) — ${id} detail mismatch: ${[...mismatches].join("; ")} [ledger: ${trade.side} on ${trade.fillDate}, raw=${trade.rawPrice.toFixed(2)}, net=${trade.netPrice.toFixed(2)}].`,
      });
    } else {
      citations.push({
        token: id,
        kind: "trade",
        verified: true,
        detail: `${trade.side} on ${trade.fillDate} (${trade.fillBasis}, raw=${trade.rawPrice.toFixed(2)}, signal ${trade.signalDate})`,
      });
    }
  }

  const scanIds = (
    re: RegExp,
    kind: "segment" | "signal",
    lookup: (id: string) => string | null,
  ): void => {
    let m: RegExpExecArray | null;
    while ((m = re.exec(markdown)) !== null) {
      const token = m[0];
      if (seenTokens.has(token)) continue;
      seenTokens.add(token);
      const detail = lookup(token);
      citations.push({
        token,
        kind,
        verified: detail !== null,
        detail:
          detail ?? `ID '${token}' does not exist in this backtest ledger.`,
      });
    }
  };

  scanIds(/\bH-\d{2,}\b/g, "segment", (id) => {
    const s = segMap.get(id);
    return s
      ? `${s.entryDate} -> ${s.exitDate} (${fmtPct(s.returnPct)}, ${s.holdingDays}d, ${s.status})`
      : null;
  });
  // Audit every occurrence of every cited signal ID (existence + direction + signal date)
  const signalOccurrences = collectSignalOccurrences(markdown);
  const occurrencesBySignal = new Map<string, SignalClaimOccurrence[]>();
  for (const occ of signalOccurrences) {
    const list = occurrencesBySignal.get(occ.signalId) ?? [];
    list.push(occ);
    occurrencesBySignal.set(occ.signalId, list);
  }
  for (const [id, occs] of occurrencesBySignal.entries()) {
    seenTokens.add(id);
    const sig = sigMap.get(id);
    if (!sig) {
      citations.push({
        token: id,
        kind: "signal",
        verified: false,
        detail: `ID '${id}' does not exist in this backtest ledger.`,
      });
      continue;
    }
    const mismatches = new Set<string>();
    for (const occ of occs) {
      for (const issue of verifySignalOccurrence(occ, sig)) {
        mismatches.add(issue);
      }
    }
    if (mismatches.size > 0) {
      citations.push({
        token: id,
        kind: "signal",
        verified: false,
        detail: `待复核 (Review needed) — ${id} detail mismatch: ${[...mismatches].join("; ")} [ledger: ${sig.type} signal on ${sig.date}, close=${sig.close.toFixed(2)}].`,
      });
    } else {
      citations.push({
        token: id,
        kind: "signal",
        verified: true,
        detail: `${sig.type} signal on ${sig.date} (close=${sig.close.toFixed(2)})`,
      });
    }
  }

  // Check every ISO YYYY-MM-DD date appearing in the report body
  const dateRe = /\b(19|20)\d{2}-\d{2}-\d{2}\b/g;
  const checkedDates = new Set<string>();
  const unmatchedDates: string[] = [];
  let dm: RegExpExecArray | null;
  while ((dm = dateRe.exec(markdown)) !== null) {
    const dt = dm[0];
    if (checkedDates.has(dt)) continue;
    checkedDates.add(dt);
    const ok = validDates.has(dt);
    if (!ok) unmatchedDates.push(dt);
    citations.push({
      token: dt,
      kind: "date",
      verified: ok,
      detail: eventDates.has(dt)
        ? `Confirmed ledger event date (signal/fill/drawdown/boundary) in ${bt.symbol}.`
        : ok
          ? `Confirmed trading date in ${bt.symbol} (${bt.effectiveStartDate}..${bt.effectiveEndDate}).`
          : `Date ${dt} is not in the active backtest date range or ledger.`,
    });
  }

  // Per-metric name-bound extraction & verification (prevents swapped Strategy vs Benchmark KPIs from passing)
  interface MetricClaim {
    raw: string;
    valuePct: number;
    hasExplicitPlus: boolean;
    hasExplicitMinus: boolean;
    lossCue: boolean;
  }

  const stripMd = (s: string): string => s.replace(/[*_`~]/g, "");

  const parsePctClaim = (
    rawToken: string,
    lossCue = false,
  ): MetricClaim | null => {
    const cleaned = rawToken.replace(/\s+/g, "").replace(/−/g, "-");
    const m = /^([+-])?(\d+(?:\.\d+)?)%$/.exec(cleaned);
    if (!m) return null;
    const sign = m[1] ?? "";
    const mag = Number(m[2]);
    if (!Number.isFinite(mag)) return null;
    const hasExplicitPlus = sign === "+";
    const hasExplicitMinus = sign === "-";
    const signedVal = hasExplicitMinus
      ? -mag
      : hasExplicitPlus
        ? mag
        : lossCue
          ? -mag
          : mag;
    return {
      raw: cleaned,
      valuePct: signedVal,
      hasExplicitPlus,
      hasExplicitMinus,
      lossCue,
    };
  };

  type MetricKey =
    | "strategyCumReturn"
    | "strategyAnnReturn"
    | "strategyMaxDrawdown"
    | "benchmarkCumReturn"
    | "benchmarkAnnReturn"
    | "benchmarkMaxDrawdown"
    | "positiveSegmentRatio";

  const metricClaims: Record<MetricKey, MetricClaim[]> = {
    strategyCumReturn: [],
    strategyAnnReturn: [],
    strategyMaxDrawdown: [],
    benchmarkCumReturn: [],
    benchmarkAnnReturn: [],
    benchmarkMaxDrawdown: [],
    positiveSegmentRatio: [],
  };
  const strategyPeakDateClaims: string[] = [];
  const strategyTroughDateClaims: string[] = [];
  const benchmarkPeakDateClaims: string[] = [];
  const benchmarkTroughDateClaims: string[] = [];
  const closedSegmentCountClaims: number[] = [];
  const positiveSegmentCountClaims: number[] = [];
  const totalSignalsClaims: number[] = [];
  const buySignalsClaims: number[] = [];
  const sellSignalsClaims: number[] = [];
  const totalTradesClaims: number[] = [];
  const avgHoldingDaysClaims: number[] = [];
  const exposureRatioClaims: MetricClaim[] = [];
  const strategyFinalNavClaims: number[] = [];
  const benchmarkFinalNavClaims: number[] = [];
  const strategyFinalEquityClaims: number[] = [];
  const benchmarkFinalEquityClaims: number[] = [];
  const executionTimingClaims: string[] = [];
  const initialCapitalClaims: number[] = [];
  const commissionBpsClaims: number[] = [];
  const slippageBpsClaims: number[] = [];
  const shortPeriodClaims: number[] = [];
  const longPeriodClaims: number[] = [];
  const maTypeClaims: Array<"sma" | "ema"> = [];
  const ruleTypeClaims: Array<
    "dual_ma" | "ma_rsi_filter" | "bollinger_reversion"
  > = [];
  const rsiPeriodClaims: number[] = [];
  const rsiMaxEntryClaims: number[] = [];
  const bbPeriodClaims: number[] = [];
  const bbStdDevClaims: number[] = [];
  const riskFreeRatePctClaims: number[] = [];
  const backtestStartDateClaims: string[] = [];
  const backtestEndDateClaims: string[] = [];
  const currentRegimeClaims: Array<"BULL" | "BEAR" | "NEUTRAL"> = [];
  const currentPositionClaims: Array<"LONG" | "CASH"> = [];
  const datasetSymbolClaims: string[] = [];
  const datasetAssetMismatchClaims: string[] = [];
  const CONTRAST_TIMING_PREFIX_RE =
    /(?:相比|对比|而非|而不是|并非|区别于|不同于|而非采用|非|无|杜绝|避免|禁止|不用|不采用|vs\.?|versus|compared\s+(?:to|with)|rather\s+than|instead\s+of|avoid(?:ing)?|without|\bnot\b|\bno\b)\s*$/i;
  const collectTimingClaimsFromText = (
    text: string,
    allowBareCloseOpen = false,
  ): void => {
    const tPlusExplicitRe =
      /\bT\s*\+\s*(\d+)\s*(Close|Open|收盘(?:价)?(?:成交)?|开盘(?:价)?(?:成交)?)/gi;
    const nextCloseRe =
      /(?:次日收盘(?:价)?(?:成交)?|下一交易日收盘(?:价)?(?:成交)?|\bnext[-\s]?day\s+close\b)/gi;
    const nextOpenRe =
      /(?:次日开盘(?:价)?(?:成交)?|下一交易日开盘(?:价)?(?:成交)?|\bnext[-\s]?day\s+open\b)/gi;
    const sameDayCloseRe =
      /(?:当日收盘(?:价)?(?:成交)?|当天收盘(?:价)?(?:成交)?|\bsame[-\s]?day\s+close\b)/gi;
    const sameDayOpenRe =
      /(?:当日开盘(?:价)?(?:成交)?|当天开盘(?:价)?(?:成交)?|\bsame[-\s]?day\s+open\b)/gi;
    let matchedExplicit = false;
    const matchedRanges: Array<[number, number]> = [];
    const overlapsMatched = (s: number, e: number): boolean =>
      matchedRanges.some(([rs, re]) => s < re && e > rs);

    for (const m of text.matchAll(tPlusExplicitRe)) {
      const idx = m.index ?? 0;
      const before = text.slice(Math.max(0, idx - 18), idx);
      if (CONTRAST_TIMING_PREFIX_RE.test(before)) continue;
      const day = Number(m[1]);
      const side = /^(?:open|开盘)/i.test(m[2]) ? "open" : "close";
      executionTimingClaims.push(`t${day}_${side}`);
      matchedRanges.push([idx, idx + m[0].length]);
      matchedExplicit = true;
    }
    for (const m of text.matchAll(nextCloseRe)) {
      const idx = m.index ?? 0;
      const before = text.slice(Math.max(0, idx - 18), idx);
      if (CONTRAST_TIMING_PREFIX_RE.test(before)) continue;
      executionTimingClaims.push("t1_close");
      matchedExplicit = true;
    }
    for (const m of text.matchAll(nextOpenRe)) {
      const idx = m.index ?? 0;
      const before = text.slice(Math.max(0, idx - 18), idx);
      if (CONTRAST_TIMING_PREFIX_RE.test(before)) continue;
      executionTimingClaims.push("t1_open");
      matchedExplicit = true;
    }
    for (const m of text.matchAll(sameDayCloseRe)) {
      const idx = m.index ?? 0;
      const before = text.slice(Math.max(0, idx - 18), idx);
      if (CONTRAST_TIMING_PREFIX_RE.test(before)) continue;
      executionTimingClaims.push("t0_close");
      matchedExplicit = true;
    }
    for (const m of text.matchAll(sameDayOpenRe)) {
      const idx = m.index ?? 0;
      const before = text.slice(Math.max(0, idx - 18), idx);
      if (CONTRAST_TIMING_PREFIX_RE.test(before)) continue;
      executionTimingClaims.push("t0_open");
      matchedExplicit = true;
    }
    // Catch bare non-T+1 day offsets like "执行时机：T+0 成交" or "T+2 execution"
    if (
      allowBareCloseOpen ||
      /(?:执行时机|成交|撮合|execution|fill|order)/i.test(text)
    ) {
      for (const m of text.matchAll(/\bT\s*\+\s*(0|[2-9]\d*)\b/gi)) {
        const idx = m.index ?? 0;
        const end = idx + m[0].length;
        if (overlapsMatched(idx, end)) continue;
        const before = text.slice(Math.max(0, idx - 18), idx);
        if (CONTRAST_TIMING_PREFIX_RE.test(before)) continue;
        executionTimingClaims.push(`t${Number(m[1])}`);
        matchedExplicit = true;
      }
    }
    if (allowBareCloseOpen && !matchedExplicit) {
      const hasClose = /(?:收盘价?|\bclose\b)/i.test(text);
      const hasOpen = /(?:开盘价?|\bopen\b)/i.test(text);
      if (hasClose && !hasOpen) executionTimingClaims.push("t1_close");
      else if (hasOpen && !hasClose) executionTimingClaims.push("t1_open");
    }
  };
  const parseSignedNumClaim = (raw: string): number | null => {
    const cleaned = raw.replace(/,/g, "").replace(/−/g, "-").trim();
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : null;
  };
  const parseBpsClaim = (numRaw: string, unitRaw: string): number | null => {
    const val = parseSignedNumClaim(numRaw);
    if (val === null) return null;
    const u = unitRaw.toLowerCase().trim();
    if (u === "%" || u === "％") return val * 100;
    if (u === "千分之") return val * 10;
    return val; // bps, bp, 基点, 万分之
  };
  const collectConfigClaimsFromText = (text: string): void => {
    const isContrasted = (idx: number): boolean =>
      CONTRAST_TIMING_PREFIX_RE.test(text.slice(Math.max(0, idx - 18), idx));

    // 0. Dataset Symbol & Asset Name (on titles or explicit asset declaration lines)
    const isAssetContext =
      /(?:标的资产|标的指数|标的|资产代码|基准指数|\bsymbol\b|\bticker\b|\basset\b|\bindex\b|策略投研复盘报告|量化投研复盘报告|策略复盘)/i.test(
        text,
      );
    if (isAssetContext) {
      const symRe = /\b(?:\d{6}\.(?:SH|SZ|CSI|BJ|HK)|(?:SH|SZ|BJ)\d{6})\b/gi;
      for (const m of text.matchAll(symRe)) {
        if (isContrasted(m.index ?? 0)) continue;
        datasetSymbolClaims.push(m[0].toUpperCase());
      }
      const KNOWN_CN_INDICES: Array<{
        name: string;
        re: RegExp;
        symbolHints: string[];
      }> = [
        {
          name: "沪深300",
          re: /沪深\s*300|\bCSI\s*300\b/i,
          symbolHints: ["000300", "399300", "沪深300", "CSI 300"],
        },
        {
          name: "中证全指",
          re: /中证全指|\bCSI\s*All[\s-]*Share\b/i,
          symbolHints: ["000985", "中证全指", "CSI ALL"],
        },
        {
          name: "中证500",
          re: /中证\s*500|\bCSI\s*500\b/i,
          symbolHints: ["000905", "399905", "中证500", "CSI 500"],
        },
        {
          name: "中证1000",
          re: /中证\s*1000|\bCSI\s*1000\b/i,
          symbolHints: ["000852", "中证1000", "CSI 1000"],
        },
        {
          name: "上证指数",
          re: /上证(?:综指|综合指数|指数)|\bSSE\s*Composite\b/i,
          symbolHints: ["000001.SH", "SH000001", "上证"],
        },
        {
          name: "创业板指",
          re: /创业板指|\bChiNext\b/i,
          symbolHints: ["399006", "创业板"],
        },
        {
          name: "科创50",
          re: /科创\s*50|\bSTAR\s*50\b/i,
          symbolHints: ["000688", "科创50"],
        },
        {
          name: "标普500",
          re: /标普\s*500|\bS&P\s*500\b/i,
          symbolHints: ["SPX", "SPY", "GSPC", "500"],
        },
        {
          name: "纳斯达克100",
          re: /纳斯达克\s*100|\bNASDAQ\s*100\b|\bNDX\b/i,
          symbolHints: ["NDX", "QQQ", "NASDAQ"],
        },
      ];
      const ledgerHay = `${bt.symbol} ${bt.datasetName}`.toUpperCase();
      for (const idxSpec of KNOWN_CN_INDICES) {
        const m = idxSpec.re.exec(text);
        if (!m || isContrasted(m.index ?? 0)) continue;
        const matchesLedger = idxSpec.symbolHints.some((h) =>
          ledgerHay.includes(h.toUpperCase()),
        );
        if (!matchesLedger) {
          datasetAssetMismatchClaims.push(m[0].trim());
        }
      }
    }

    // 1. Initial Capital (supports optional unit inside label parentheses & signed values like "初始资金：-100,000 元")
    const initCapRe =
      /(?:初始资金|初始本金|起始资金|本金规模|\binitial\s*(?:capital|cash)\b|\bstarting\s*(?:capital|cash)\b)\s*(?:[（(]\s*(元|万元|万|RMB|CNY|USD|\$|¥|￥)\s*[)）])?\s*(?:为|是|设为|设定为|:|：|=|\bis\b|\bof\b)?\s*([+−-])?\s*(?:¥|￥|\$|RMB|CNY)?\s*([+−-]?\d+(?:,\d{3})*(?:\.\d+)?)\s*(万)?/gi;
    for (const m of text.matchAll(initCapRe)) {
      if (isContrasted(m.index ?? 0)) continue;
      let raw = parseSignedNumClaim(m[3]);
      if (raw !== null) {
        if ((m[2] === "-" || m[2] === "−") && raw > 0) raw = -raw;
        const isWan = Boolean(m[4]) || m[1] === "万" || m[1] === "万元";
        initialCapitalClaims.push(isWan ? raw * 10000 : raw);
      }
    }

    // 2. Commission & Slippage (paired two-value, combined shared-value, & individual)
    const pairedCostRanges: Array<[number, number]> = [];
    const overlapsPairedCost = (s: number, e: number): boolean =>
      pairedCostRanges.some(([rs, re]) => s < re && e > rs);

    // 2a. Paired two-value phrasing (e.g. "佣金和滑点分别为 99 bps 和 99 bps", "commission and slippage are 5 bps and 10 bps")
    const pairedCostRe =
      /(?:((?:单边)?(?:交易佣金|佣金|手续费|\bcommission(?:\s*rate)?\b))\s*(?:[、,，/]|和|与|及|\band\b)\s*((?:单边)?(?:滑点|\bslippage\b))|((?:单边)?(?:滑点|\bslippage\b))\s*(?:[、,，/]|和|与|及|\band\b)\s*((?:单边)?(?:交易佣金|佣金|手续费|\bcommission(?:\s*rate)?\b)))\s*(?:率|费率)?\s*(?:[（(]\s*(bps|bp|基点|%|％)\s*[)）])?\s*(?:分别(?:为|是|设为|设定为)?|为|是|设为|设定为|:|：|=|\bare\s+(?:respectively\s+)?|\bis\b)?\s*(?:(万分之|千分之)\s*([+−-]?\d+(?:\.\d+)?)|([+−-]?\d+(?:\.\d+)?)\s*(bps|bp|基点|%|％)?)\s*(?:[、,，/]|和|与|及|\band\b)\s*(?:(万分之|千分之)\s*([+−-]?\d+(?:\.\d+)?)|([+−-]?\d+(?:\.\d+)?)\s*(bps|bp|基点|%|％)?)/gi;
    for (const m of text.matchAll(pairedCostRe)) {
      const idx = m.index ?? 0;
      if (isContrasted(idx)) continue;
      const commFirst = Boolean(m[1]);
      const labelUnit = m[5];
      const u1 = m[6] ?? m[9] ?? m[13] ?? labelUnit;
      const n1 = m[7] ?? m[8];
      const u2 = m[10] ?? m[13] ?? m[9] ?? labelUnit;
      const n2 = m[11] ?? m[12];
      if (!n1 || !n2 || (!u1 && !u2)) continue;
      const v1 = parseBpsClaim(n1, u1 ?? "bps");
      const v2 = parseBpsClaim(n2, u2 ?? "bps");
      if (v1 !== null && v2 !== null) {
        pairedCostRanges.push([idx, idx + m[0].length]);
        if (commFirst) {
          commissionBpsClaims.push(v1);
          slippageBpsClaims.push(v2);
        } else {
          slippageBpsClaims.push(v1);
          commissionBpsClaims.push(v2);
        }
      }
    }

    const combinedCostRe =
      /(?:(?:单边)?(?:佣金|手续费|commission)\s*(?:[、,，/]|和|与|及|\band\b)\s*(?:单边)?(?:滑点|slippage)|(?:单边)?(?:滑点|slippage)\s*(?:[、,，/]|和|与|及|\band\b)\s*(?:单边)?(?:佣金|手续费|commission))\s*(?:率|费率)?\s*(?!分别)(?:为|是|均为|设为|各为?|均|各|:|：|=|\bis\b|\bare\b|\bof\b)?\s*(?:(万分之|千分之)\s*([+−-]?\d+(?:\.\d+)?)|([+−-]?\d+(?:\.\d+)?)\s*(bps|bp|基点|%|％))/gi;
    for (const m of text.matchAll(combinedCostRe)) {
      const idx = m.index ?? 0;
      if (isContrasted(idx) || overlapsPairedCost(idx, idx + m[0].length))
        continue;
      const v = m[2] ? parseBpsClaim(m[2], m[1]) : parseBpsClaim(m[3], m[4]);
      if (v !== null) {
        commissionBpsClaims.push(v);
        slippageBpsClaims.push(v);
      }
    }
    if (
      /(?:不计(?:手续费|佣金)(?:与|和|及)?滑点|零佣金(?:[、,，与和及]|\s*)零滑点|zero\s+commission\s+and\s+slippage)/i.test(
        text,
      )
    ) {
      commissionBpsClaims.push(0);
      slippageBpsClaims.push(0);
    }

    const commRe =
      /(?:单边)?(?:交易佣金|佣金|手续费|\bcommission(?:\s*rate)?\b)\s*(?:率|费率)?\s*(?:为|是|设为|各为?|约|:|：|=|\bis\b|\bof\b)?\s*(?:(万分之|千分之)\s*([+−-]?\d+(?:\.\d+)?)|([+−-]?\d+(?:\.\d+)?)\s*(bps|bp|基点|%|％))/gi;
    for (const m of text.matchAll(commRe)) {
      const idx = m.index ?? 0;
      if (isContrasted(idx) || overlapsPairedCost(idx, idx + m[0].length))
        continue;
      const v = m[2] ? parseBpsClaim(m[2], m[1]) : parseBpsClaim(m[3], m[4]);
      if (v !== null) commissionBpsClaims.push(v);
    }
    const commLabelUnitRe =
      /(?:单边)?(?:交易佣金|佣金|手续费|\bcommission(?:\s*rate)?\b)\s*(?:率|费率)?\s*[（(]\s*(bps|bp|基点|%|％)\s*[)）]\s*(?:为|是|设为|各为?|约|:|：|=|\bis\b|\bof\b)?\s*([+−-]?\d+(?:\.\d+)?)/gi;
    for (const m of text.matchAll(commLabelUnitRe)) {
      const idx = m.index ?? 0;
      if (isContrasted(idx) || overlapsPairedCost(idx, idx + m[0].length))
        continue;
      const v = parseBpsClaim(m[2], m[1]);
      if (v !== null) commissionBpsClaims.push(v);
    }
    if (/(?:免佣金|零佣金|无佣金|\bzero\s+commission\b)/i.test(text)) {
      commissionBpsClaims.push(0);
    }

    const slipRe =
      /(?:单边)?(?:滑点|\bslippage\b)\s*(?:率|假设)?\s*(?:为|是|设为|各为?|约|:|：|=|\bis\b|\bof\b)?\s*(?:(万分之|千分之)\s*([+−-]?\d+(?:\.\d+)?)|([+−-]?\d+(?:\.\d+)?)\s*(bps|bp|基点|%|％))/gi;
    for (const m of text.matchAll(slipRe)) {
      const idx = m.index ?? 0;
      if (isContrasted(idx) || overlapsPairedCost(idx, idx + m[0].length))
        continue;
      const v = m[2] ? parseBpsClaim(m[2], m[1]) : parseBpsClaim(m[3], m[4]);
      if (v !== null) slippageBpsClaims.push(v);
    }
    const slipLabelUnitRe =
      /(?:单边)?(?:滑点|\bslippage\b)\s*(?:率|假设)?\s*[（(]\s*(bps|bp|基点|%|％)\s*[)）]\s*(?:为|是|设为|各为?|约|:|：|=|\bis\b|\bof\b)?\s*([+−-]?\d+(?:\.\d+)?)/gi;
    for (const m of text.matchAll(slipLabelUnitRe)) {
      const idx = m.index ?? 0;
      if (isContrasted(idx) || overlapsPairedCost(idx, idx + m[0].length))
        continue;
      const v = parseBpsClaim(m[2], m[1]);
      if (v !== null) slippageBpsClaims.push(v);
    }
    const combinedLabelUnitRe =
      /(?:(?:单边)?(?:佣金|手续费|commission)\s*(?:[、,，/]|和|与|及|\band\b)\s*(?:单边)?(?:滑点|slippage)|(?:单边)?(?:滑点|slippage)\s*(?:[、,，/]|和|与|及|\band\b)\s*(?:单边)?(?:佣金|手续费|commission))\s*[（(]\s*(bps|bp|基点|%|％)\s*[)）]\s*(?!分别)(?:为|是|均为|设为|各为?|均|各|:|：|=|\bis\b|\bare\b)?\s*([+−-]?\d+(?:\.\d+)?)/gi;
    for (const m of text.matchAll(combinedLabelUnitRe)) {
      const idx = m.index ?? 0;
      if (isContrasted(idx) || overlapsPairedCost(idx, idx + m[0].length))
        continue;
      const v = parseBpsClaim(m[2], m[1]);
      if (v !== null) {
        commissionBpsClaims.push(v);
        slippageBpsClaims.push(v);
      }
    }
    if (/(?:零滑点|无滑点|\bzero\s+slippage\b)/i.test(text)) {
      slippageBpsClaims.push(0);
    }

    // 3. Short / Long MA periods (individual labels + unit-in-label + explicit MA/周期 N/M pairs;
    //    capture signed & decimal numbers so invalid claims like -20, 0, or 20.5 are flagged)
    const shortRe =
      /(?:短(?:期|均线)?周期|短期均线(?:周期)?|\bshort\s*(?:ma\s*)?(?:period|window)\b|\bfast\s*(?:ma\s*)?(?:period|window)\b)\s*(?:[（(]\s*(?:日|天|根|bars?|days?)\s*[)）])?\s*(?:为|是|设为|:|：|=|\bis\b|\bof\b)?\s*([+−-]?\d{1,4}(?:\.\d+)?)(?!\s*%)\s*(?:日|天|根|bars?|days?)?/gi;
    for (const m of text.matchAll(shortRe)) {
      if (isContrasted(m.index ?? 0)) continue;
      const v = parseSignedNumClaim(m[1]);
      if (v !== null) shortPeriodClaims.push(v);
    }
    const longRe =
      /(?:长(?:期|均线)?周期|长期均线(?:周期)?|\blong\s*(?:ma\s*)?(?:period|window)\b|\bslow\s*(?:ma\s*)?(?:period|window)\b)\s*(?:[（(]\s*(?:日|天|根|bars?|days?)\s*[)）])?\s*(?:为|是|设为|:|：|=|\bis\b|\bof\b)?\s*([+−-]?\d{1,4}(?:\.\d+)?)(?!\s*%)\s*(?:日|天|根|bars?|days?)?/gi;
    for (const m of text.matchAll(longRe)) {
      if (isContrasted(m.index ?? 0)) continue;
      const v = parseSignedNumClaim(m[1]);
      if (v !== null) longPeriodClaims.push(v);
    }
    const pairPrefixRe =
      /(?:短长周期|短\s*[/／]\s*长周期|均线周期|均线参数|双均线(?:参数|周期)?|\b(?:SMA|EMA|Dual\s*MA)\b|\b(?:short\s*\/\s*long|fast\s*\/\s*slow)\s*(?:periods?|windows?)?\b)\s*(?:为|是|设为|:|：|=|[(（])?\s*([+−-]?\d{1,4}(?:\.\d+)?)\s*[/／]\s*([+−-]?\d{1,4}(?:\.\d+)?)(?!\s*%)/gi;
    for (const m of text.matchAll(pairPrefixRe)) {
      if (isContrasted(m.index ?? 0)) continue;
      const s = parseSignedNumClaim(m[1]);
      const l = parseSignedNumClaim(m[2]);
      if (s !== null && l !== null) {
        shortPeriodClaims.push(s);
        longPeriodClaims.push(l);
      }
    }
    const pairSuffixRe =
      /(?<![\d/.-])([+−-]?\d{1,4}(?:\.\d+)?)\s*[/／]\s*([+−-]?\d{1,4}(?:\.\d+)?)\s*(?:日|天)?\s*(?:SMA|EMA|双均线|均线|MA\b|短长周期)/gi;
    for (const m of text.matchAll(pairSuffixRe)) {
      if (isContrasted(m.index ?? 0)) continue;
      const s = parseSignedNumClaim(m[1]);
      const l = parseSignedNumClaim(m[2]);
      if (s !== null && l !== null) {
        shortPeriodClaims.push(s);
        longPeriodClaims.push(l);
      }
    }

    // 4. MA Type (SMA vs EMA — skip sentences explicitly comparing both)
    if (bt.config.ruleType !== "bollinger_reversion") {
      const smaRe = /(?:简单移动平均(?:线)?|\bSMA\b)/gi;
      const emaRe = /(?:指数移动平均(?:线)?|\bEMA\b)/gi;
      const hasSma = smaRe.test(text);
      const hasEma = emaRe.test(text);
      smaRe.lastIndex = 0;
      emaRe.lastIndex = 0;
      if (!(hasSma && hasEma)) {
        for (const m of text.matchAll(smaRe)) {
          if (!isContrasted(m.index ?? 0)) maTypeClaims.push("sma");
        }
        for (const m of text.matchAll(emaRe)) {
          if (!isContrasted(m.index ?? 0)) maTypeClaims.push("ema");
        }
      }
    }

    // 5. Strategy / Rule Type on explicit rule declaration lines
    if (
      /(?:策略类型|策略规则|规则类型|\bstrategy\s*type\b|\brule\s*type\b)\s*[:：=]/i.test(
        text,
      )
    ) {
      if (/(?:布林|bollinger)/i.test(text)) {
        ruleTypeClaims.push("bollinger_reversion");
      } else if (/\bRSI\b/i.test(text)) {
        ruleTypeClaims.push("ma_rsi_filter");
      } else if (/(?:双均线|\bdual\s*ma\b)/i.test(text)) {
        ruleTypeClaims.push("dual_ma");
      }
    }

    // 6. RSI & Bollinger parameters
    if (bt.config.ruleType === "ma_rsi_filter") {
      for (const m of text.matchAll(
        /\bRSI\s*[(（]\s*(\d{1,3})\s*(?:<=|≤|<)\s*(\d{1,3}(?:\.\d+)?)\s*[)）]/gi,
      )) {
        if (isContrasted(m.index ?? 0)) continue;
        const p = parseIntClaim(m[1]);
        const maxE = parseNumClaim(m[2]);
        if (p !== null && p > 0) rsiPeriodClaims.push(p);
        if (maxE !== null) rsiMaxEntryClaims.push(maxE);
      }
      for (const m of text.matchAll(
        /\bRSI\s*(?:周期|period)\s*(?:为|是|:|：|=)?\s*(\d{1,3})/gi,
      )) {
        if (isContrasted(m.index ?? 0)) continue;
        const p = parseIntClaim(m[1]);
        if (p !== null && p > 0) rsiPeriodClaims.push(p);
      }
      for (const m of text.matchAll(
        /\bRSI\s*(?:上限|入场阈值|阈值|max\s*entry)\s*(?:为|是|<=|≤|:|：|=)?\s*(\d{1,3}(?:\.\d+)?)/gi,
      )) {
        if (isContrasted(m.index ?? 0)) continue;
        const maxE = parseNumClaim(m[1]);
        if (maxE !== null) rsiMaxEntryClaims.push(maxE);
      }
    }
    if (bt.config.ruleType === "bollinger_reversion") {
      for (const m of text.matchAll(
        /(?:Bollinger|布林带?)\s*[(（]\s*(\d{1,3})\s*[,，]\s*(\d+(?:\.\d+)?)\s*[σ倍]?\s*[)）]/gi,
      )) {
        if (isContrasted(m.index ?? 0)) continue;
        const p = parseIntClaim(m[1]);
        const sd = parseNumClaim(m[2]);
        if (p !== null && p > 0) bbPeriodClaims.push(p);
        if (sd !== null && sd > 0) bbStdDevClaims.push(sd);
      }
      for (const m of text.matchAll(
        /(?:布林带?周期|\bBB\s*period\b|\bbollinger\s*period\b)\s*(?:为|是|:|：|=)?\s*(\d{1,3})/gi,
      )) {
        if (isContrasted(m.index ?? 0)) continue;
        const p = parseIntClaim(m[1]);
        if (p !== null && p > 0) bbPeriodClaims.push(p);
      }
      for (const m of text.matchAll(
        /(?:标准差倍数|布林带?标准差|\bstd\s*dev\b)\s*(?:为|是|:|：|=)?\s*(\d+(?:\.\d+)?)/gi,
      )) {
        if (isContrasted(m.index ?? 0)) continue;
        const sd = parseNumClaim(m[1]);
        if (sd !== null && sd > 0) bbStdDevClaims.push(sd);
      }
    }

    // 7. Risk-Free Rate (supports both "无风险利率：2%" and "无风险利率（%）：2")
    for (const m of text.matchAll(
      /(?:无风险利率|\brisk[-\s]?free\s*rate\b)\s*(?:(?:[（(]\s*[%％]\s*[)）])\s*(?:为|是|设为|:|：|=|\bis\b)?\s*(\d+(?:\.\d+)?)|(?:为|是|设为|:|：|=|\bis\b)?\s*(\d+(?:\.\d+)?)\s*[%％])/gi,
    )) {
      if (isContrasted(m.index ?? 0)) continue;
      const v = parseNumClaim(m[1] ?? m[2]);
      if (v !== null) riskFreeRatePctClaims.push(v);
    }

    // 8. Backtest Date Range
    for (const m of text.matchAll(
      /(?:回测区间|回测周期|回测时间范围|评估区间|\bbacktest\s*(?:period|range|window)\b)\s*(?:为|是|:|：|=)?\s*((?:19|20)\d{2}-\d{2}-\d{2})\s*(?:至|到|~|～|—|–|->|→|\bto\b|-)\s*((?:19|20)\d{2}-\d{2}-\d{2})/gi,
    )) {
      if (isContrasted(m.index ?? 0)) continue;
      backtestStartDateClaims.push(m[1]);
      backtestEndDateClaims.push(m[2]);
    }

    // 9. Current Regime & Current Position
    if (
      /(?:当前状态|市场状态|当前仓位|期末仓位|\bcurrent\s*(?:state|regime|position)\b)/i.test(
        text,
      )
    ) {
      const regM = /\b(BULL|BEAR|NEUTRAL)\b/.exec(text);
      if (regM) {
        currentRegimeClaims.push(regM[1] as "BULL" | "BEAR" | "NEUTRAL");
      }
      const posM =
        /(?:仓位|持仓状态|\bposition\b)[^。；;\n]{0,20}\b(LONG|CASH)\b/i.exec(
          text,
        );
      if (posM) {
        currentPositionClaims.push(posM[1].toUpperCase() as "LONG" | "CASH");
      }
    }
  };
  const parseIntClaim = (raw: string): number | null => {
    const n = Number(raw.replace(/,/g, ""));
    return Number.isInteger(n) && n >= 0 ? n : null;
  };
  const parseNumClaim = (raw: string): number | null => {
    const n = Number(raw.replace(/,/g, ""));
    return Number.isFinite(n) && n >= 0 ? n : null;
  };
  const extractFractionCounts = (text: string): void => {
    const fm = /\(\s*(\d+)\s*\/\s*(\d+)\s*\)|（\s*(\d+)\s*\/\s*(\d+)\s*）/.exec(
      text,
    );
    if (fm) {
      const num = parseIntClaim(fm[1] ?? fm[3]);
      const den = parseIntClaim(fm[2] ?? fm[4]);
      if (num !== null) positiveSegmentCountClaims.push(num);
      if (den !== null) closedSegmentCountClaims.push(den);
    }
  };
  const DD_DATE_RANGE_RE =
    /\b((?:19|20)\d{2}-\d{2}-\d{2})\b\s*(?:至|到|~|～|—|–|->|→|\bto\b|-)\s*\b((?:19|20)\d{2}-\d{2}-\d{2})\b/gi;
  let inDrawdownSection: "strategy" | "benchmark" | null = null;

  const pushClaim = (key: MetricKey, claim: MetricClaim | null): void => {
    if (!claim) return;
    metricClaims[key].push(claim);
  };

  const ANNUAL_TABLE_HDR_RE = /^(?:年份|年度|year)$/i;
  const SEGMENT_TABLE_HDR_RE = /(?:持有段|段编号|segment)/i;
  const STRAT_COL_RE = /(?:策略|组合|strategy)/i;
  const BENCH_COL_RE = /(?:基准|买入持有|benchmark|buy[-\s]*and[-\s]*hold)/i;
  const EXCESS_COL_RE = /(?:超额|excess|alpha|差值|diff)/i;

  const PCT_CAPTURE_RE = /([+−-]?\s*\d+(?:\.\d+)?)\s*%/;

  const lines = markdown.split(/\r?\n/);
  let activeHeaders: string[] | null = null;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    if (isTableRowLine(rawLine)) {
      if (isTableSeparatorLine(rawLine)) continue;
      if (i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
        activeHeaders = splitMarkdownTableRow(rawLine).map((h) =>
          stripMd(h).trim(),
        );
        continue;
      }
      const cells = splitMarkdownTableRow(rawLine).map((c) =>
        stripMd(c).trim(),
      );
      if (cells.length === 0) continue;

      const isAnnualRow =
        (activeHeaders?.some((h) => ANNUAL_TABLE_HDR_RE.test(h)) ?? false) ||
        /^(?:19|20)\d{2}\s*年?$/.test(cells[0]);
      const isSegmentRow =
        (activeHeaders?.some((h) => SEGMENT_TABLE_HDR_RE.test(h)) ?? false) ||
        /\bH-\d{2,}\b/.test(rawLine);

      // 1a. Multi-column comparison table (e.g. | 指标 | 策略 | 基准 |)
      let handledComparisonRow = false;
      if (
        activeHeaders &&
        activeHeaders.length === cells.length &&
        !isAnnualRow &&
        !isSegmentRow
      ) {
        const stratColIdx = activeHeaders.findIndex(
          (h) =>
            STRAT_COL_RE.test(h) &&
            !BENCH_COL_RE.test(h) &&
            !EXCESS_COL_RE.test(h),
        );
        const benchColIdx = activeHeaders.findIndex(
          (h) =>
            BENCH_COL_RE.test(h) &&
            !STRAT_COL_RE.test(h) &&
            !EXCESS_COL_RE.test(h),
        );
        const rowLabel = cells[0];
        if (stratColIdx >= 0 || benchColIdx >= 0) {
          if (
            /(?:累计收益|总收益|区间收益|cumulative\s*return|total\s*return)/i.test(
              rowLabel,
            ) &&
            !/(?:年化|annualized|年度|超额|excess)/i.test(rowLabel)
          ) {
            if (stratColIdx >= 0) {
              const m = PCT_CAPTURE_RE.exec(cells[stratColIdx]);
              if (m) pushClaim("strategyCumReturn", parsePctClaim(`${m[1]}%`));
              handledComparisonRow = true;
            }
            if (benchColIdx >= 0) {
              const m = PCT_CAPTURE_RE.exec(cells[benchColIdx]);
              if (m) pushClaim("benchmarkCumReturn", parsePctClaim(`${m[1]}%`));
              handledComparisonRow = true;
            }
          } else if (
            /(?:年化收益|年化回报|年化复合|复合年化|\bannualized\s+return\b|\bcagr\b)/i.test(
              rowLabel,
            ) &&
            !/(?:波动|volatility|超额|excess|夏普|sharpe)/i.test(rowLabel)
          ) {
            if (stratColIdx >= 0) {
              const m = PCT_CAPTURE_RE.exec(cells[stratColIdx]);
              if (m) pushClaim("strategyAnnReturn", parsePctClaim(`${m[1]}%`));
              handledComparisonRow = true;
            }
            if (benchColIdx >= 0) {
              const m = PCT_CAPTURE_RE.exec(cells[benchColIdx]);
              if (m) pushClaim("benchmarkAnnReturn", parsePctClaim(`${m[1]}%`));
              handledComparisonRow = true;
            }
          } else if (
            /(?:最大回撤|max(?:imum)?\s*drawdown)/i.test(rowLabel) &&
            !/(?:谷底|峰谷|峰日|谷日|起点|区间|起止|日期|date|trough|peak|window|period|峰值)/i.test(
              rowLabel,
            )
          ) {
            if (stratColIdx >= 0) {
              const m = PCT_CAPTURE_RE.exec(cells[stratColIdx]);
              if (m)
                pushClaim("strategyMaxDrawdown", parsePctClaim(`${m[1]}%`));
              for (const rm of cells[stratColIdx].matchAll(DD_DATE_RANGE_RE)) {
                strategyPeakDateClaims.push(rm[1]);
                strategyTroughDateClaims.push(rm[2]);
              }
              handledComparisonRow = true;
            }
            if (benchColIdx >= 0) {
              const m = PCT_CAPTURE_RE.exec(cells[benchColIdx]);
              if (m)
                pushClaim("benchmarkMaxDrawdown", parsePctClaim(`${m[1]}%`));
              for (const rm of cells[benchColIdx].matchAll(DD_DATE_RANGE_RE)) {
                benchmarkPeakDateClaims.push(rm[1]);
                benchmarkTroughDateClaims.push(rm[2]);
              }
              handledComparisonRow = true;
            }
          } else if (
            /(?:上涨段占比|正收益(?:持有)?段占比|盈利(?:持有)?段占比|胜率|positive\s+(?:holding[-\s]?)?segment\s+ratio|winning\s+segment\s+ratio|win\s*rate)/i.test(
              rowLabel,
            )
          ) {
            if (stratColIdx >= 0) {
              const m = PCT_CAPTURE_RE.exec(cells[stratColIdx]);
              if (m)
                pushClaim("positiveSegmentRatio", parsePctClaim(`${m[1]}%`));
              extractFractionCounts(cells[stratColIdx]);
              handledComparisonRow = true;
            }
          } else if (
            /(?:最大回撤峰谷|回撤峰谷|最大回撤区间|回撤区间|回撤起止|drawdown\s*(?:window|period|peak.*trough))/i.test(
              rowLabel,
            )
          ) {
            if (stratColIdx >= 0 && !BENCH_COL_RE.test(rowLabel)) {
              for (const rm of cells[stratColIdx].matchAll(DD_DATE_RANGE_RE)) {
                strategyPeakDateClaims.push(rm[1]);
                strategyTroughDateClaims.push(rm[2]);
              }
            }
            if (benchColIdx >= 0 && !STRAT_COL_RE.test(rowLabel)) {
              for (const rm of cells[benchColIdx].matchAll(DD_DATE_RANGE_RE)) {
                benchmarkPeakDateClaims.push(rm[1]);
                benchmarkTroughDateClaims.push(rm[2]);
              }
            }
            handledComparisonRow = true;
          } else if (
            /(?:最大回撤峰|回撤峰|回撤起点|峰值日期|peak\s*date)/i.test(
              rowLabel,
            )
          ) {
            if (stratColIdx >= 0 && !BENCH_COL_RE.test(rowLabel)) {
              const dm2 = /\b((?:19|20)\d{2}-\d{2}-\d{2})\b/.exec(
                cells[stratColIdx],
              );
              if (dm2) strategyPeakDateClaims.push(dm2[1]);
            }
            if (benchColIdx >= 0 && !STRAT_COL_RE.test(rowLabel)) {
              const dm2 = /\b((?:19|20)\d{2}-\d{2}-\d{2})\b/.exec(
                cells[benchColIdx],
              );
              if (dm2) benchmarkPeakDateClaims.push(dm2[1]);
            }
            handledComparisonRow = true;
          } else if (
            /(?:最大回撤谷底|回撤谷底|回撤低点|谷底日期|trough\s*date)/i.test(
              rowLabel,
            )
          ) {
            if (stratColIdx >= 0 && !BENCH_COL_RE.test(rowLabel)) {
              const dm2 = /\b((?:19|20)\d{2}-\d{2}-\d{2})\b/.exec(
                cells[stratColIdx],
              );
              if (dm2) strategyTroughDateClaims.push(dm2[1]);
            }
            if (benchColIdx >= 0 && !STRAT_COL_RE.test(rowLabel)) {
              const dm2 = /\b((?:19|20)\d{2}-\d{2}-\d{2})\b/.exec(
                cells[benchColIdx],
              );
              if (dm2) benchmarkTroughDateClaims.push(dm2[1]);
            }
            handledComparisonRow = true;
          } else if (
            /(?:期末(?:累计)?净值|最终(?:累计)?净值|累计净值|终值净值|final\s*nav|ending\s*nav)/i.test(
              rowLabel,
            ) &&
            !/(?:回撤|峰|谷|peak|trough|drawdown)/i.test(rowLabel)
          ) {
            if (stratColIdx >= 0) {
              const nm = /(?<![\d.,])(\d+(?:,\d{3})*(?:\.\d+)?)(?!\s*%)/.exec(
                cells[stratColIdx],
              );
              if (nm) {
                const v = parseNumClaim(nm[1]);
                if (v !== null) strategyFinalNavClaims.push(v);
              }
            }
            if (benchColIdx >= 0) {
              const nm = /(?<![\d.,])(\d+(?:,\d{3})*(?:\.\d+)?)(?!\s*%)/.exec(
                cells[benchColIdx],
              );
              if (nm) {
                const v = parseNumClaim(nm[1]);
                if (v !== null) benchmarkFinalNavClaims.push(v);
              }
            }
            handledComparisonRow = true;
          } else if (
            /(?:期末(?:总)?资金|期末(?:总)?权益|最终(?:总)?资金|最终(?:总)?权益|终值资金|终值权益|final\s*(?:equity|capital)|ending\s*(?:equity|capital))/i.test(
              rowLabel,
            ) &&
            !/(?:初始|initial)/i.test(rowLabel)
          ) {
            const extractEq = (cell: string): number | null => {
              const nm =
                /(?:¥|￥|\$|RMB|CNY)?\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*(万)?/i.exec(
                  cell,
                );
              if (!nm) return null;
              const v = parseNumClaim(nm[1]);
              if (v === null) return null;
              return nm[2] ? v * 10000 : v;
            };
            if (stratColIdx >= 0) {
              const v = extractEq(cells[stratColIdx]);
              if (v !== null) strategyFinalEquityClaims.push(v);
            }
            if (benchColIdx >= 0) {
              const v = extractEq(cells[benchColIdx]);
              if (v !== null) benchmarkFinalEquityClaims.push(v);
            }
            handledComparisonRow = true;
          }
        }

        // Also check column-oriented summary tables where each metric is its own column header
        if (!handledComparisonRow) {
          for (let c = 0; c < activeHeaders.length; c++) {
            const h = activeHeaders[c];
            const valCell = cells[c];
            if (
              /(?:策略|组合|strategy)/i.test(h) &&
              /(?:累计收益|总收益|区间收益|cumulative\s*return|total\s*return)/i.test(
                h,
              ) &&
              !/(?:基准|benchmark|年化|annualized|超额|excess)/i.test(h)
            ) {
              const m = PCT_CAPTURE_RE.exec(valCell);
              if (m) pushClaim("strategyCumReturn", parsePctClaim(`${m[1]}%`));
            } else if (
              /(?:基准|买入持有|benchmark|buy[-\s]*and[-\s]*hold)/i.test(h) &&
              /(?:累计收益|总收益|区间收益|收益|cumulative\s*return|total\s*return|return)/i.test(
                h,
              ) &&
              !/(?:策略|strategy|年化|annualized|回撤|drawdown|超额|excess)/i.test(
                h,
              )
            ) {
              const m = PCT_CAPTURE_RE.exec(valCell);
              if (m) pushClaim("benchmarkCumReturn", parsePctClaim(`${m[1]}%`));
            } else if (
              /(?:年化收益|年化回报|年化复合|复合年化|\bannualized\s+return\b|\bcagr\b)/i.test(
                h,
              ) &&
              !/(?:基准|买入持有|benchmark|buy[-\s]*and[-\s]*hold|波动|volatility|超额|excess|夏普|sharpe)/i.test(
                h,
              )
            ) {
              const m = PCT_CAPTURE_RE.exec(valCell);
              if (m) pushClaim("strategyAnnReturn", parsePctClaim(`${m[1]}%`));
            } else if (
              /(?:基准|买入持有|benchmark|buy[-\s]*and[-\s]*hold)/i.test(h) &&
              /(?:年化|annualized|\bcagr\b)/i.test(h) &&
              !/(?:策略|strategy|波动|volatility|超额|excess|夏普|sharpe)/i.test(
                h,
              )
            ) {
              const m = PCT_CAPTURE_RE.exec(valCell);
              if (m) pushClaim("benchmarkAnnReturn", parsePctClaim(`${m[1]}%`));
            } else if (
              /(?:基准|买入持有|benchmark|buy[-\s]*and[-\s]*hold)/i.test(h) &&
              /(?:最大回撤|max(?:imum)?\s*drawdown)/i.test(h) &&
              !/(?:谷底|日期|date)/i.test(h)
            ) {
              const m = PCT_CAPTURE_RE.exec(valCell);
              if (m)
                pushClaim("benchmarkMaxDrawdown", parsePctClaim(`${m[1]}%`));
            } else if (
              /(?:最大回撤|max(?:imum)?\s*drawdown)/i.test(h) &&
              !/(?:基准|benchmark|段内|持有段|谷底|日期|date)/i.test(h)
            ) {
              const m = PCT_CAPTURE_RE.exec(valCell);
              if (m)
                pushClaim("strategyMaxDrawdown", parsePctClaim(`${m[1]}%`));
            } else if (
              /(?:上涨段占比|正收益(?:持有)?段占比|盈利(?:持有)?段占比|胜率|positive\s+(?:holding[-\s]?)?segment\s+ratio|win\s*rate)/i.test(
                h,
              )
            ) {
              const m = PCT_CAPTURE_RE.exec(valCell);
              if (m)
                pushClaim("positiveSegmentRatio", parsePctClaim(`${m[1]}%`));
            }
          }
        }
      }

      // 1b. Key-value table rows (e.g. | 策略累计收益 | -8.14% |)
      if (
        !handledComparisonRow &&
        !isAnnualRow &&
        !isSegmentRow &&
        cells.length >= 2
      ) {
        const label = cells[0];
        const valueCells = cells.slice(1).join(" ");
        const firstPct = PCT_CAPTURE_RE.exec(valueCells);
        if (
          firstPct &&
          /(?:策略|组合|本策略|strategy)/i.test(label) &&
          /(?:累计收益|总收益|区间收益|收益|cumulative\s*return|total\s*return|return)/i.test(
            label,
          ) &&
          !/(?:基准|benchmark|年化|annualized|年度|超额|excess|回撤|drawdown|单笔|持有段)/i.test(
            label,
          )
        ) {
          pushClaim("strategyCumReturn", parsePctClaim(`${firstPct[1]}%`));
        } else if (
          firstPct &&
          /(?:基准|买入持有|benchmark|buy[-\s]*and[-\s]*hold)/i.test(label) &&
          !/(?:策略|strategy|年化|annualized|年度|超额|excess|回撤|drawdown|波动|夏普|sharpe)/i.test(
            label,
          )
        ) {
          pushClaim("benchmarkCumReturn", parsePctClaim(`${firstPct[1]}%`));
        } else if (
          firstPct &&
          /(?:年化收益|年化回报|年化复合|复合年化|\bannualized\s+return\b|\bcagr\b)/i.test(
            label,
          ) &&
          !/(?:基准|买入持有|benchmark|buy[-\s]*and[-\s]*hold|超额|excess|波动|volatility|夏普|sharpe)/i.test(
            label,
          )
        ) {
          pushClaim("strategyAnnReturn", parsePctClaim(`${firstPct[1]}%`));
        } else if (
          firstPct &&
          /(?:基准|买入持有|benchmark|buy[-\s]*and[-\s]*hold)/i.test(label) &&
          /(?:年化|annualized|\bcagr\b)/i.test(label) &&
          !/(?:策略|strategy|超额|excess|波动|volatility|夏普|sharpe)/i.test(
            label,
          )
        ) {
          pushClaim("benchmarkAnnReturn", parsePctClaim(`${firstPct[1]}%`));
        } else if (
          firstPct &&
          /(?:基准|买入持有|benchmark|buy[-\s]*and[-\s]*hold)/i.test(label) &&
          /(?:最大回撤|max(?:imum)?\s*drawdown)/i.test(label) &&
          !/(?:谷底|日期|date)/i.test(label)
        ) {
          pushClaim("benchmarkMaxDrawdown", parsePctClaim(`${firstPct[1]}%`));
        } else if (
          firstPct &&
          /(?:最大回撤|max(?:imum)?\s*drawdown)/i.test(label) &&
          !/(?:基准|benchmark|段内|持有段|谷底|峰谷|峰日|谷日|起点|区间|起止|日期|date|peak|trough|峰值)/i.test(
            label,
          )
        ) {
          pushClaim("strategyMaxDrawdown", parsePctClaim(`${firstPct[1]}%`));
          for (const rm of valueCells.matchAll(DD_DATE_RANGE_RE)) {
            strategyPeakDateClaims.push(rm[1]);
            strategyTroughDateClaims.push(rm[2]);
          }
        } else if (
          firstPct &&
          /(?:上涨段占比|正收益(?:持有)?段占比|盈利(?:持有)?段占比|胜率|positive\s+(?:holding[-\s]?)?segment\s+ratio|winning\s+segment\s+ratio|win\s*rate)/i.test(
            label,
          )
        ) {
          pushClaim("positiveSegmentRatio", parsePctClaim(`${firstPct[1]}%`));
          extractFractionCounts(valueCells);
        } else if (
          /(?:完整(?:交易)?持有段|已平仓持有段|完整交易段|closed\s+(?:holding[-\s]?)?segments?)/i.test(
            label,
          ) &&
          !/(?:占比|比例|胜率|ratio|rate)/i.test(label)
        ) {
          const im = /\b(\d+(?:,\d{3})*)\b/.exec(valueCells);
          if (im) {
            const v = parseIntClaim(im[1]);
            if (v !== null) closedSegmentCountClaims.push(v);
          }
        } else if (
          /(?:总信号(?:数|次数)?|累计信号(?:数|次数)?|total\s+signals?)/i.test(
            label,
          )
        ) {
          const im = /\b(\d+(?:,\d{3})*)\b/.exec(valueCells);
          if (im) {
            const v = parseIntClaim(im[1]);
            if (v !== null) totalSignalsClaims.push(v);
          }
          const bm = /(?:买入|buy)\s*(\d+(?:,\d{3})*)/i.exec(valueCells);
          if (bm) {
            const v = parseIntClaim(bm[1]);
            if (v !== null) buySignalsClaims.push(v);
          }
          const sm = /(?:卖出|sell)\s*(\d+(?:,\d{3})*)/i.exec(valueCells);
          if (sm) {
            const v = parseIntClaim(sm[1]);
            if (v !== null) sellSignalsClaims.push(v);
          }
        } else if (/(?:买入信号(?:数|次数)?|buy\s+signals?)/i.test(label)) {
          const im = /\b(\d+(?:,\d{3})*)\b/.exec(valueCells);
          if (im) {
            const v = parseIntClaim(im[1]);
            if (v !== null) buySignalsClaims.push(v);
          }
        } else if (/(?:卖出信号(?:数|次数)?|sell\s+signals?)/i.test(label)) {
          const im = /\b(\d+(?:,\d{3})*)\b/.exec(valueCells);
          if (im) {
            const v = parseIntClaim(im[1]);
            if (v !== null) sellSignalsClaims.push(v);
          }
        } else if (
          /(?:总成交(?:次数|笔数|数)?|累计成交(?:次数|笔数)?|模拟成交(?:次数|笔数)?|total\s+(?:trades?|fills?))/i.test(
            label,
          )
        ) {
          const im = /\b(\d+(?:,\d{3})*)\b/.exec(valueCells);
          if (im) {
            const v = parseIntClaim(im[1]);
            if (v !== null) totalTradesClaims.push(v);
          }
        } else if (
          /(?:平均(?:持有|持仓)(?:天数|时长|周期|日数)|avg\.?\s+holding\s+days?|average\s+holding\s+(?:days?|period))/i.test(
            label,
          )
        ) {
          const nm = /\b(\d+(?:\.\d+)?)\b/.exec(valueCells);
          if (nm) {
            const v = parseNumClaim(nm[1]);
            if (v !== null) avgHoldingDaysClaims.push(v);
          }
        } else if (
          firstPct &&
          /(?:(?:平均)?(?:仓位暴露率|持仓暴露率|仓位占比|持仓时间占比|市场暴露率)|exposure\s+ratio)/i.test(
            label,
          )
        ) {
          const c = parsePctClaim(`${firstPct[1]}%`);
          if (c) exposureRatioClaims.push(c);
        } else if (
          /(?:期末(?:累计)?净值|最终(?:累计)?净值|累计净值|终值净值|final\s*nav|ending\s*nav)/i.test(
            label,
          ) &&
          !/(?:回撤|峰|谷|peak|trough|drawdown)/i.test(label)
        ) {
          const nm = /(?<![\d.,])(\d+(?:,\d{3})*(?:\.\d+)?)(?!\s*%)/.exec(
            valueCells,
          );
          if (nm) {
            const v = parseNumClaim(nm[1]);
            if (v !== null) {
              if (
                /(?:基准|买入持有|benchmark)/i.test(label) &&
                !/(?:策略|组合|strategy)/i.test(label)
              ) {
                benchmarkFinalNavClaims.push(v);
              } else {
                strategyFinalNavClaims.push(v);
              }
            }
          }
        } else if (
          /(?:执行时机|成交时点|成交方式|成交基准|撮合方式|execution\s*timing|fill\s*basis)/i.test(
            label,
          )
        ) {
          collectTimingClaimsFromText(valueCells, true);
        } else if (
          /(?:初始资金|初始本金|起始资金|initial\s*(?:capital|cash)|starting\s*(?:capital|cash))/i.test(
            label,
          )
        ) {
          const nm =
            /([+−-])?\s*(?:¥|￥|\$|RMB|CNY)?\s*([+−-]?\d+(?:,\d{3})*(?:\.\d+)?)\s*(万)?/i.exec(
              valueCells,
            );
          if (nm) {
            let rawV = parseSignedNumClaim(nm[2]);
            if (rawV !== null) {
              if ((nm[1] === "-" || nm[1] === "−") && rawV > 0) rawV = -rawV;
              const labelWan = /[（(]\s*万元?\s*[)）]/.test(label);
              initialCapitalClaims.push(
                nm[3] || labelWan ? rawV * 10000 : rawV,
              );
            }
          }
        } else if (
          /(?:佣金|手续费|commission)/i.test(label) &&
          /(?:滑点|slippage)/i.test(label)
        ) {
          collectConfigClaimsFromText(`${label}：${valueCells}`);
        } else if (
          /(?:佣金|手续费|commission)/i.test(label) &&
          !/(?:总交易成本|total\s*transaction\s*cost)/i.test(label)
        ) {
          const cm =
            /(?:(万分之|千分之)\s*([+−-]?\d+(?:\.\d+)?)|([+−-]?\d+(?:\.\d+)?)\s*(bps|bp|基点|%|％)?)/i.exec(
              valueCells,
            );
          if (cm) {
            const v = cm[2]
              ? parseBpsClaim(cm[2], cm[1])
              : parseBpsClaim(cm[3], cm[4] ?? "bps");
            if (v !== null) commissionBpsClaims.push(v);
          }
        } else if (/(?:滑点|slippage)/i.test(label)) {
          const sm =
            /(?:(万分之|千分之)\s*([+−-]?\d+(?:\.\d+)?)|([+−-]?\d+(?:\.\d+)?)\s*(bps|bp|基点|%|％)?)/i.exec(
              valueCells,
            );
          if (sm) {
            const v = sm[2]
              ? parseBpsClaim(sm[2], sm[1])
              : parseBpsClaim(sm[3], sm[4] ?? "bps");
            if (v !== null) slippageBpsClaims.push(v);
          }
        } else if (
          /(?:标的资产|标的指数|标的|资产代码|\bsymbol\b|\bticker\b|\basset\b)/i.test(
            label,
          )
        ) {
          collectConfigClaimsFromText(`标的资产：${valueCells}`);
        } else if (
          /(?:短(?:期|均线)?周期|short\s*(?:ma\s*)?(?:period|window)|fast\s*(?:ma\s*)?(?:period|window))/i.test(
            label,
          )
        ) {
          const pm = /([+−-]?\d{1,4}(?:\.\d+)?)/.exec(valueCells);
          if (pm) {
            const v = parseSignedNumClaim(pm[1]);
            if (v !== null) shortPeriodClaims.push(v);
          }
        } else if (
          /(?:长(?:期|均线)?周期|long\s*(?:ma\s*)?(?:period|window)|slow\s*(?:ma\s*)?(?:period|window))/i.test(
            label,
          )
        ) {
          const pm = /([+−-]?\d{1,4}(?:\.\d+)?)/.exec(valueCells);
          if (pm) {
            const v = parseSignedNumClaim(pm[1]);
            if (v !== null) longPeriodClaims.push(v);
          }
        } else if (/(?:均线类型|ma\s*type)/i.test(label)) {
          collectConfigClaimsFromText(`均线类型：${valueCells}`);
        } else if (
          /(?:策略类型|策略规则|规则类型|strategy\s*type|rule\s*type)/i.test(
            label,
          )
        ) {
          collectConfigClaimsFromText(`策略类型：${valueCells}`);
        } else if (
          /(?:回测区间|回测周期|backtest\s*(?:period|range|window))/i.test(
            label,
          )
        ) {
          collectConfigClaimsFromText(`回测区间：${valueCells}`);
        } else if (/(?:无风险利率|risk[-\s]?free\s*rate)/i.test(label)) {
          collectConfigClaimsFromText(`无风险利率：${valueCells}`);
        } else if (
          /(?:交易成本|参数|配置|当前状态|市场状态|仓位|strategy\s*params?|config)/i.test(
            label,
          )
        ) {
          collectConfigClaimsFromText(`${label}：${valueCells}`);
        } else if (
          /(?:期末(?:总)?资金|期末(?:总)?权益|最终(?:总)?资金|最终(?:总)?权益|终值资金|终值权益|final\s*(?:equity|capital)|ending\s*(?:equity|capital))/i.test(
            label,
          ) &&
          !/(?:初始|initial)/i.test(label)
        ) {
          const nm =
            /(?:¥|￥|\$|RMB|CNY)?\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*(万)?/i.exec(
              valueCells,
            );
          if (nm) {
            const rawV = parseNumClaim(nm[1]);
            if (rawV !== null) {
              const v = nm[2] ? rawV * 10000 : rawV;
              if (
                /(?:基准|买入持有|benchmark)/i.test(label) &&
                !/(?:策略|组合|strategy)/i.test(label)
              ) {
                benchmarkFinalEquityClaims.push(v);
              } else {
                strategyFinalEquityClaims.push(v);
              }
            }
          }
        } else if (
          /(?:最大回撤峰谷|回撤峰谷|最大回撤区间|回撤区间|回撤起止|drawdown\s*(?:window|period|peak.*trough))/i.test(
            label,
          )
        ) {
          const isBench = /(?:基准|benchmark)/i.test(label);
          for (const rm of valueCells.matchAll(DD_DATE_RANGE_RE)) {
            if (isBench) {
              benchmarkPeakDateClaims.push(rm[1]);
              benchmarkTroughDateClaims.push(rm[2]);
            } else {
              strategyPeakDateClaims.push(rm[1]);
              strategyTroughDateClaims.push(rm[2]);
            }
          }
        } else if (
          /(?:最大回撤峰|回撤峰|回撤起点|峰值日期|peak\s*date)/i.test(label)
        ) {
          const isBench = /(?:基准|benchmark)/i.test(label);
          const dm2 = /\b((?:19|20)\d{2}-\d{2}-\d{2})\b/.exec(valueCells);
          if (dm2) {
            if (isBench) benchmarkPeakDateClaims.push(dm2[1]);
            else strategyPeakDateClaims.push(dm2[1]);
          }
        } else if (
          /(?:最大回撤谷底|回撤谷底|回撤低点|谷底日期|trough\s*date)/i.test(
            label,
          )
        ) {
          const isBench = /(?:基准|benchmark)/i.test(label);
          const dm2 = /\b((?:19|20)\d{2}-\d{2}-\d{2})\b/.exec(valueCells);
          if (dm2) {
            if (isBench) benchmarkTroughDateClaims.push(dm2[1]);
            else strategyTroughDateClaims.push(dm2[1]);
          }
        }
      }
      continue;
    }

    activeHeaders = null;
    const cleanLine = stripMd(rawLine);
    collectTimingClaimsFromText(
      cleanLine,
      /(?:执行时机|成交时点|成交方式|成交基准|execution\s*timing|fill\s*basis)\s*[:：=]/i.test(
        cleanLine,
      ),
    );
    collectConfigClaimsFromText(cleanLine);
    if (/^\s*#{1,6}\s+/.test(rawLine)) {
      if (/(?:最大回撤|drawdown)/i.test(cleanLine)) {
        inDrawdownSection =
          /(?:基准|benchmark)/i.test(cleanLine) &&
          !/(?:策略|组合|strategy)/i.test(cleanLine)
            ? "benchmark"
            : "strategy";
      } else {
        inDrawdownSection = null;
      }
    } else if (/^\s*[-*_]{3,}\s*$/.test(rawLine)) {
      inDrawdownSection = null;
    }
    // Split line into sentences so metric context stays scoped
    const sentences = cleanLine
      .split(/(?<=[。；;!！?？])/)
      .filter((s) => s.trim().length > 0);

    for (const sentence of sentences) {
      const sentenceMentionsCumReturn =
        /(?:累计收益|总收益|区间收益|cumulative\s+return|total\s+return)/i.test(
          sentence,
        ) && !/(?:年化|annualized|\bcagr\b)/i.test(sentence);
      const sentenceMentionsAnnReturn =
        /(?:年化收益|年化回报|年化复合|复合年化|\bannualized\s+return\b|\bcagr\b)/i.test(
          sentence,
        ) && !/(?:波动|volatility)/i.test(sentence);

      // Split into sub-clauses on Chinese/ASCII commas for clean scoped matching
      const clauses = sentence
        .split(/，|,(?!\d{3}\b)/)
        .map((c) => c.trim())
        .filter((c) => c.length > 0);

      for (const clause of clauses) {
        const isAnnualClause =
          /(?:(?:19|20)\d{2}\s*年(?:度)?|分年(?:度)?|各年(?:度)?|年度表现|单年)/.test(
            clause,
          );
        const isSegmentClause =
          /\bH-\d{2,}\b|最差(?:持有)?段|最佳(?:持有)?段|单段|该持有段/.test(
            clause,
          );

        if (!isAnnualClause && !isSegmentClause) {
          // Strategy Cumulative Return
          const stratCumRe =
            /(?:(?:本|该|双均线|均线|组合)?(?:策略|组合)|strategy)(?:[（(][^）)\n]{1,24}[）)])?\s*(?:的)?(?:累计收益(?:率)?|总收益(?:率)?|区间收益(?:率)?|累计(?:亏损|跌幅)|收益(?:率)?|\bcumulative\s+return\b|\btotal\s+return\b)\s*(?:为|是|达|达到|录得|约|约为|亏损|下跌|:|：|=|\bis\b|\bwas\b|\bof\b|\bat\b)?\s*([+−-]?\s*\d+(?:\.\d+)?)\s*%/gi;
          for (const m of clause.matchAll(stratCumRe)) {
            const full = m[0];
            if (/(?:年化|annualized|超额|excess|基准|benchmark)/i.test(full)) {
              continue;
            }
            const lossCue = /(?:亏损|跌幅|下跌)/.test(full);
            pushClaim("strategyCumReturn", parsePctClaim(`${m[1]}%`, lossCue));
          }

          // Shortened Strategy form when the sentence establishes Cumulative Return context
          // e.g. "累计收益方面，策略为 -8.14%，基准为 +88.44%。"
          if (sentenceMentionsCumReturn) {
            const shortStratRe =
              /(?:^|[\s（(vs/／])(?:本?策略|strategy)(?:[（(][^）)\n]{1,20}[）)])?\s*(?:为|是|达|达到|录得|:|：|=)\s*([+−-]?\s*\d+(?:\.\d+)?)\s*%/gi;
            for (const m of clause.matchAll(shortStratRe)) {
              pushClaim("strategyCumReturn", parsePctClaim(`${m[1]}%`));
            }
          }

          // Benchmark Cumulative Return (handles both full "基准累计收益 +88.44%" and concise "基准为 +88.44%")
          const benchCumRe =
            /(?:(?:同期)?(?:买入持有(?:基准)?|指数基准|基准)|buy[-\s]*and[-\s]*hold(?:\s+benchmark)?|\bbenchmark\b)(?:[（(][^）)\n]{1,24}[）)])?\s*(?:的)?(?:(?:累计|总|区间)?收益(?:率)?|\bcumulative\s+return\b|\btotal\s+return\b|\breturn\b)?\s*(?:为|是|达|达到|录得|约|约为|亏损|下跌|:|：|=|\bis\b|\bwas\b|\bof\b|\bat\b)?\s*([+−-]?\s*\d+(?:\.\d+)?)\s*%/gi;
          for (const m of clause.matchAll(benchCumRe)) {
            const full = m[0];
            // Guard against "基准最大回撤 -50%", "基准年化收益 +5%", "基准波动率 20%"
            if (
              /(?:年化|annualized|回撤|drawdown|波动|volatility|夏普|sharpe|超额|excess)/i.test(
                full,
              )
            ) {
              continue;
            }
            // If clause says "基准最大回撤 ..." right before the number, skip
            const matchIdx = m.index ?? 0;
            const afterLabel = clause.slice(matchIdx, matchIdx + full.length);
            if (
              /(?:回撤|drawdown|年化|annualized|波动|夏普|占比|胜率)/i.test(
                afterLabel,
              )
            ) {
              continue;
            }
            // Require either explicit return word OR verb/punctuation/short-clause proximity (e.g. "基准为 +88.44%", "基准 +88.44%")
            const hasNonReturnMetricInClause =
              /(?:最大回撤|回撤|年化|波动率|夏普|上涨段占比|胜率|drawdown|annualized|cagr|volatility|sharpe|win\s*rate)/i.test(
                clause,
              ) && !/(?:累计收益|总收益|收益|return)/i.test(full);
            if (hasNonReturnMetricInClause) continue;
            if (/(?:\bcagr\b)/i.test(full)) continue;
            if (
              sentenceMentionsAnnReturn &&
              !sentenceMentionsCumReturn &&
              !/(?:累计|总收益|区间|cumulative|total)/i.test(full)
            ) {
              continue;
            }
            const lossCue = /(?:亏损|跌幅|下跌)/.test(full);
            pushClaim("benchmarkCumReturn", parsePctClaim(`${m[1]}%`, lossCue));
          }
        }

        // Strategy & Benchmark Annualized Return (CAGR) in prose
        if (!isSegmentClause) {
          const stratAnnRe =
            /(?:(?:(?:本|该|双均线|均线|组合)?(?:策略|组合)|strategy)(?:[（(][^）)\n]{1,24}[）)])?\s*(?:的)?)?(?:复合)?(?:年化(?:收益(?:率)?|回报(?:率)?|复合收益(?:率)?)(?:[（(]\s*CAGR\s*[）)])?|\bannualized\s+return\b|\bcagr\b)\s*(?:为|是|达|达到|录得|约|约为|亏损|下跌|:|：|=|\bis\b|\bwas\b|\bof\b|\bat\b)?\s*([+−-]?\s*\d+(?:\.\d+)?)\s*%/gi;
          for (const m of clause.matchAll(stratAnnRe)) {
            const full = m[0];
            const start = m.index ?? 0;
            const before = clause.slice(Math.max(0, start - 18), start);
            if (
              /(?:基准|买入持有|benchmark|\bbench\b|超额|excess|alpha)/i.test(
                before,
              ) ||
              /(?:基准|买入持有|benchmark|\bbench\b|超额|excess|波动|volatility)/i.test(
                full,
              )
            ) {
              continue;
            }
            const lossCue = /(?:亏损|跌幅|下跌)/.test(full);
            pushClaim("strategyAnnReturn", parsePctClaim(`${m[1]}%`, lossCue));
          }

          // Compact form: "策略年化 -0.59%" / "策略年化为 +99.00%" (without repeating 收益/回报)
          const stratAnnShortRe =
            /(?:(?:本|该|双均线|均线|组合)?(?:策略|组合)|strategy)\s*年化(?!(?:收益|回报|复合|波动|夏普))\s*(?:为|是|达|达到|录得|约|约为|亏损|下跌|:|：|=)?\s*([+−-]?\s*\d+(?:\.\d+)?)\s*%/gi;
          for (const m of clause.matchAll(stratAnnShortRe)) {
            const lossCue = /(?:亏损|跌幅|下跌)/.test(m[0]);
            pushClaim("strategyAnnReturn", parsePctClaim(`${m[1]}%`, lossCue));
          }

          // Benchmark Annualized Return
          const benchAnnRe =
            /(?:(?:同期)?(?:买入持有(?:基准)?|指数基准|基准)|buy[-\s]*and[-\s]*hold(?:\s+benchmark)?|\bbench(?:mark)?\b)(?:[（(][^）)\n]{1,24}[）)])?\s*(?:的)?(?:复合)?(?:年化(?:收益(?:率)?|回报(?:率)?|复合收益(?:率)?)?(?:[（(]\s*CAGR\s*[）)])?|\bannualized\s+return\b|\bcagr\b)\s*(?:为|是|达|达到|录得|约|约为|亏损|下跌|:|：|=|\bis\b|\bwas\b|\bof\b|\bat\b)?\s*([+−-]?\s*\d+(?:\.\d+)?)\s*%/gi;
          for (const m of clause.matchAll(benchAnnRe)) {
            const full = m[0];
            if (/(?:波动|volatility|超额|excess|回撤|drawdown)/i.test(full)) {
              continue;
            }
            if (!/(?:年化|annualized|\bcagr\b)/i.test(full)) continue;
            const lossCue = /(?:亏损|跌幅|下跌)/.test(full);
            pushClaim("benchmarkAnnReturn", parsePctClaim(`${m[1]}%`, lossCue));
          }

          // Shortened forms when sentence establishes Annualized Return context
          // e.g. "年化收益率方面，策略为 +99.00%，基准为 +5.00%。"
          if (sentenceMentionsAnnReturn && !sentenceMentionsCumReturn) {
            const shortStratAnnRe =
              /(?:^|[\s（(vs/／])(?:本?策略|strategy)(?:[（(][^）)\n]{1,20}[）)])?\s*(?:为|是|达|达到|录得|约|约为|:|：|=)\s*([+−-]?\s*\d+(?:\.\d+)?)\s*%/gi;
            for (const m of clause.matchAll(shortStratAnnRe)) {
              pushClaim("strategyAnnReturn", parsePctClaim(`${m[1]}%`));
            }
            const shortBenchAnnRe =
              /(?:^|[\s（(vs/／])(?:同期)?(?:买入持有|基准|benchmark)(?:[（(][^）)\n]{1,20}[）)])?\s*(?:为|是|达|达到|录得|约|约为|:|：|=)\s*([+−-]?\s*\d+(?:\.\d+)?)\s*%/gi;
            for (const m of clause.matchAll(shortBenchAnnRe)) {
              pushClaim("benchmarkAnnReturn", parsePctClaim(`${m[1]}%`));
            }
          }
        }

        // Benchmark Max Drawdown (when explicitly stated)
        const benchDdRe =
          /(?:(?:同期)?(?:买入持有(?:基准)?|基准)|benchmark|buy[-\s]*and[-\s]*hold(?:\s+benchmark)?)\s*(?:的)?(?:最大回撤(?:率|幅度)?|max(?:imum)?\s+drawdown)\s*(?:为|是|达|达到|高达|约|约为|:|：|=|\bis\b|\bwas\b|\bof\b|\bat\b)?\s*([+−-]?\s*\d+(?:\.\d+)?)\s*%/gi;
        for (const m of clause.matchAll(benchDdRe)) {
          pushClaim("benchmarkMaxDrawdown", parsePctClaim(`${m[1]}%`));
        }

        // Strategy Max Drawdown (exclude explicit benchmark or holding-segment drawdowns)
        if (
          !/(?:基准(?:的)?最大回撤|同期基准最大回撤|benchmark\s+max(?:imum)?\s+drawdown|段内最大回撤|持有段(?:内)?最大回撤)/i.test(
            clause,
          )
        ) {
          const ddRe =
            /(?:(?:本|该)?(?:策略|组合)?(?:[（(][^）)\n]{1,20}[）)])?\s*最大回撤(?:率|幅度)?|(?:strategy\s+)?max(?:imum)?\s+drawdown)\s*(?:为|是|达|达到|高达|约|约为|:|：|=|\bis\b|\bwas\b|\bof\b|\bat\b)?\s*([+−-]?\s*\d+(?:\.\d+)?)\s*%/gi;
          for (const m of clause.matchAll(ddRe)) {
            const start = m.index ?? 0;
            const before = clause.slice(Math.max(0, start - 14), start);
            if (/(?:基准|买入持有|benchmark|段内|持有段)/i.test(before)) {
              continue;
            }
            pushClaim("strategyMaxDrawdown", parsePctClaim(`${m[1]}%`));
          }
        }

        // Positive Holding-Segment Ratio (and optional "(pos/closed)" fraction)
        const posRatioRe =
          /(?:(?:完整)?(?:持有段)?(?:上涨段占比|正收益(?:持有)?段占比|盈利(?:持有)?段占比|胜率)|\bpositive\s+(?:holding[-\s]?)?segment\s+ratio\b|\bwinning\s+segment\s+ratio\b|\bwin\s*rate\b)\s*(?:为|是|达|达到|约|约为|:|：|=|\bis\b|\bwas\b|\bof\b|\bat\b)?\s*([+−-]?\s*\d+(?:\.\d+)?)\s*%/gi;
        for (const m of clause.matchAll(posRatioRe)) {
          pushClaim("positiveSegmentRatio", parsePctClaim(`${m[1]}%`));
          const tail = clause.slice(
            (m.index ?? 0) + m[0].length,
            (m.index ?? 0) + m[0].length + 24,
          );
          extractFractionCounts(tail);
        }

        // Activity & Ledger Summary Statistics (scoped outside annual/segment clauses)
        if (!isAnnualClause && !isSegmentClause) {
          const closedSegRe =
            /(?:完整(?:交易)?持有段(?:数|数量)?|已平仓持有段(?:数|数量)?|完整交易段(?:数|数量)?|\bclosed\s+(?:holding[-\s]?)?segments?(?:\s+count)?\b)(?!\s*(?:占比|比例|胜率|ratio|rate))\s*(?:为|是|共|共计|达|有|:|：|=|\bis\b|\bof\b)?\s*(\d+(?:,\d{3})*)(?!\s*%)/gi;
          for (const m of clause.matchAll(closedSegRe)) {
            const v = parseIntClaim(m[1]);
            if (v !== null) closedSegmentCountClaims.push(v);
          }

          const totalSigRe =
            /(?:总信号(?:数|次数|数量)?|累计信号(?:数|次数|数量)?|共产生信号|\btotal\s+signals?\b)\s*(?:为|是|共|共计|达|有|:|：|=|\bis\b|\bof\b)?\s*(\d+(?:,\d{3})*)(?!\s*%)/gi;
          for (const m of clause.matchAll(totalSigRe)) {
            const v = parseIntClaim(m[1]);
            if (v !== null) totalSignalsClaims.push(v);
          }

          const buySigExplicitRe =
            /(?:买入信号(?:数|次数|数量)?|\bbuy\s+signals?\b)\s*(?:为|是|共|共计|达|有|:|：|=|\bis\b|\bof\b)?\s*(\d+(?:,\d{3})*)(?!\s*%)/gi;
          for (const m of clause.matchAll(buySigExplicitRe)) {
            const v = parseIntClaim(m[1]);
            if (v !== null) buySignalsClaims.push(v);
          }

          const sellSigExplicitRe =
            /(?:卖出信号(?:数|次数|数量)?|\bsell\s+signals?\b)\s*(?:为|是|共|共计|达|有|:|：|=|\bis\b|\bof\b)?\s*(\d+(?:,\d{3})*)(?!\s*%)/gi;
          for (const m of clause.matchAll(sellSigExplicitRe)) {
            const v = parseIntClaim(m[1]);
            if (v !== null) sellSignalsClaims.push(v);
          }

          if (
            /(?:总信号|累计信号|信号数|信号统计|\bsignals?\b)/i.test(
              sentence,
            ) &&
            !/\bS-\d{2,}\b/.test(sentence)
          ) {
            for (const m of clause.matchAll(
              /(?:买入|buy)\s*(?:信号)?\s*(?:为|是|:|：|=)?\s*(\d+(?:,\d{3})*)\s*(?:次|个|条|笔|signals?)?/gi,
            )) {
              const v = parseIntClaim(m[1]);
              if (v !== null) buySignalsClaims.push(v);
            }
            for (const m of clause.matchAll(
              /(?:卖出|sell)\s*(?:信号)?\s*(?:为|是|:|：|=)?\s*(\d+(?:,\d{3})*)\s*(?:次|个|条|笔|signals?)?/gi,
            )) {
              const v = parseIntClaim(m[1]);
              if (v !== null) sellSignalsClaims.push(v);
            }
          }

          const totalTradesRe =
            /(?:总成交(?:次数|笔数|数)?|累计成交(?:次数|笔数|数)?|模拟成交(?:次数|笔数|数)?|\btotal\s+(?:trades?|fills?)\b)\s*(?:为|是|共|共计|达|有|:|：|=|\bis\b|\bof\b)?\s*(\d+(?:,\d{3})*)(?!\s*%)/gi;
          for (const m of clause.matchAll(totalTradesRe)) {
            const v = parseIntClaim(m[1]);
            if (v !== null) totalTradesClaims.push(v);
          }
          const totalTradesPrefixRe =
            /(?:所有|共|共计|累计)\s*(\d+(?:,\d{3})*)\s*(?:次|笔)\s*(?:模拟)?(?:成交|交易|fills?|trades?)/gi;
          for (const m of clause.matchAll(totalTradesPrefixRe)) {
            const v = parseIntClaim(m[1]);
            if (v !== null) totalTradesClaims.push(v);
          }

          const avgHoldRe =
            /(?:平均(?:持有|持仓)(?:天数|时长|周期|日数)|\bavg\.?\s+holding\s+days?\b|\baverage\s+holding\s+(?:days?|period)\b)\s*(?:为|是|约|约为|达|:|：|=|\bis\b|\bof\b)?\s*(\d+(?:\.\d+)?)(?!\s*%)/gi;
          for (const m of clause.matchAll(avgHoldRe)) {
            const v = parseNumClaim(m[1]);
            if (v !== null) avgHoldingDaysClaims.push(v);
          }

          const exposureRe =
            /(?:(?:平均)?(?:仓位暴露率|持仓暴露率|仓位占比|持仓时间占比|市场暴露率)|\bexposure\s+ratio\b)\s*(?:为|是|约|约为|达|:|：|=|\bis\b|\bof\b)?\s*([+−-]?\s*\d+(?:\.\d+)?)\s*%/gi;
          for (const m of clause.matchAll(exposureRe)) {
            const c = parsePctClaim(`${m[1]}%`);
            if (c) exposureRatioClaims.push(c);
          }

          // Strategy & Benchmark Final NAV (e.g. "策略期末净值 88.00", "期末净值 0.9186", "基准期末净值 1.8844")
          const finalNavRe =
            /(?:(?:(?:同期)?(?:买入持有(?:基准)?|基准)|benchmark|(?:本|该|双均线|均线|组合)?(?:策略|组合)|strategy)(?:[（(][^）)\n]{1,20}[）)])?\s*(?:的)?)?(?:期末(?:累计)?净值|最终(?:累计)?净值|累计净值|终值净值|\bfinal\s+nav\b|\bending\s+nav\b)\s*(?:为|是|达|达到|升至|降至|约|约为|:|：|=|\bis\b|\bof\b|\bat\b)?\s*(\d+(?:,\d{3})*(?:\.\d+)?)(?!\s*(?:%|元|块|万|天|日|年|月|次|笔|段))/gi;
          for (const m of clause.matchAll(finalNavRe)) {
            const full = m[0];
            const sIdx = m.index ?? 0;
            const before = clause.slice(Math.max(0, sIdx - 12), sIdx);
            if (
              /(?:回撤|峰|谷|peak|trough|drawdown|初始|initial)/i.test(
                before + full,
              )
            ) {
              continue;
            }
            const v = parseNumClaim(m[1]);
            if (v === null) continue;
            const isBench =
              /(?:基准|买入持有|benchmark)/i.test(before + full) &&
              !/(?:策略|组合|strategy)/i.test(before + full);
            if (isBench) benchmarkFinalNavClaims.push(v);
            else strategyFinalNavClaims.push(v);
          }

          // Strategy & Benchmark Final Equity (e.g. "期末资金 8,800,000.00 元", "策略期末权益 91,864.33 元")
          const finalEquityRe =
            /(?:(?:(?:同期)?(?:买入持有(?:基准)?|基准)|benchmark|(?:本|该|双均线|均线|组合)?(?:策略|组合)|strategy)(?:[（(][^）)\n]{1,20}[）)])?\s*(?:的)?)?(?:期末(?:总)?资金|期末(?:总)?权益|最终(?:总)?资金|最终(?:总)?权益|终值资金|终值权益|\bfinal\s+(?:equity|capital)\b|\bending\s+(?:equity|capital)\b)\s*(?:为|是|达|达到|升至|降至|约|约为|:|：|=|\bis\b|\bof\b|\bat\b)?\s*(?:¥|￥|\$|RMB|CNY)?\s*(\d+(?:,\d{3})*(?:\.\d+)?)\s*(万)?(?:\s*(?:元|块|RMB|CNY))?(?!\s*(?:%|天|日|年|月|次|笔|段|bps))/gi;
          for (const m of clause.matchAll(finalEquityRe)) {
            const full = m[0];
            const sIdx = m.index ?? 0;
            const before = clause.slice(Math.max(0, sIdx - 12), sIdx);
            if (/(?:初始|initial)/i.test(before + full)) continue;
            const rawV = parseNumClaim(m[1]);
            if (rawV === null) continue;
            const v = m[2] ? rawV * 10000 : rawV;
            const isBench =
              /(?:基准|买入持有|benchmark)/i.test(before + full) &&
              !/(?:策略|组合|strategy)/i.test(before + full);
            if (isBench) benchmarkFinalEquityClaims.push(v);
            else strategyFinalEquityClaims.push(v);
          }
        }

        // Drawdown event peak -> trough date range attached to Max Drawdown in prose
        const ddRangeContextRe =
          /(?:(?:同期)?(?:买入持有(?:基准)?|基准)|benchmark|buy[-\s]*and[-\s]*hold|(?:本|该)?(?:策略|组合)|strategy)?(?:[（(][^）)\n]{1,20}[）)])?\s*(?:的)?(?:最大回撤(?:率|幅度|峰谷|区间|起止)?|max(?:imum)?\s+drawdown)[^。；;\n]{0,40}?\b((?:19|20)\d{2}-\d{2}-\d{2})\b\s*(?:至|到|~|～|—|–|->|→|\bto\b|-)\s*\b((?:19|20)\d{2}-\d{2}-\d{2})\b/gi;
        for (const m of clause.matchAll(ddRangeContextRe)) {
          const head = m[0].slice(
            0,
            m[0].search(/\b(?:19|20)\d{2}-\d{2}-\d{2}\b/),
          );
          if (/(?:段内|持有段|segment|H-\d{2,})/i.test(head)) continue;
          const isBench =
            /(?:基准|买入持有|benchmark|buy[-\s]*and[-\s]*hold)/i.test(head) &&
            !/(?:策略|组合|strategy)/i.test(head);
          if (isBench) {
            benchmarkPeakDateClaims.push(m[1]);
            benchmarkTroughDateClaims.push(m[2]);
          } else {
            strategyPeakDateClaims.push(m[1]);
            strategyTroughDateClaims.push(m[2]);
          }
        }

        // Explicit Max Drawdown Peak Date claims (prose or drawdown-section bullets like "峰值日期：2015-06-12")
        const peakRe =
          /(?:(?:策略|组合|基准|benchmark)?(?:最大)?回撤(?:峰值?|高点|起点|峰日)(?:日期|日)?|max(?:imum)?\s+drawdown\s+peak\s*date|(?:峰值|高点)(?:日期|日))\s*(?:为|是|在|于|位于|:|：|=|（|\(|\bis\b|\bon\b)?\s*((?:19|20)\d{2}-\d{2}-\d{2})/gi;
        for (const m of clause.matchAll(peakRe)) {
          const matchedText = m[0];
          const isBarePeakLabel =
            /^(?:峰值|高点)(?:日期|日)/.test(matchedText.trim()) &&
            !/(?:回撤|drawdown)/i.test(clause);
          if (isBarePeakLabel && !inDrawdownSection) continue;
          const start = m.index ?? 0;
          const before = clause.slice(Math.max(0, start - 12), start);
          const isBench =
            /(?:基准|benchmark)/i.test(before + matchedText) &&
            !/(?:策略|组合|strategy)/i.test(before + matchedText);
          if (
            isBench ||
            (isBarePeakLabel && inDrawdownSection === "benchmark")
          ) {
            benchmarkPeakDateClaims.push(m[1]);
          } else {
            strategyPeakDateClaims.push(m[1]);
          }
        }

        // Explicit Max Drawdown Trough Date claims (prose or drawdown-section bullets like "谷底日期：2025-04-07")
        const troughRe =
          /(?:(?:策略|组合|基准|benchmark)?(?:最大)?回撤(?:谷底|低点|谷日)(?:日期|日)?|max(?:imum)?\s+drawdown\s+trough\s*date|(?:谷底|低点)(?:日期|日)?(?:推迟至|落于|位于)?)\s*(?:为|是|在|于|位于|推迟至|至|:|：|=|（|\(|\bis\b|\bon\b)?\s*((?:19|20)\d{2}-\d{2}-\d{2})/gi;
        for (const m of clause.matchAll(troughRe)) {
          const matchedText = m[0];
          const isBareTroughLabel =
            /^(?:谷底|低点)/.test(matchedText.trim()) &&
            !/(?:回撤|drawdown)/i.test(clause);
          if (isBareTroughLabel && !inDrawdownSection) continue;
          const start = m.index ?? 0;
          const before = clause.slice(Math.max(0, start - 12), start);
          const isBench =
            /(?:基准|benchmark)/i.test(before + matchedText) &&
            !/(?:策略|组合|strategy)/i.test(before + matchedText);
          if (
            isBench ||
            (isBareTroughLabel && inDrawdownSection === "benchmark")
          ) {
            benchmarkTroughDateClaims.push(m[1]);
          } else {
            strategyTroughDateClaims.push(m[1]);
          }
        }
      }
    }
  }

  const evalSignedReturnMetric = (
    label: string,
    expectedFrac: number,
    claims: MetricClaim[],
  ): TraceabilityMetricCheck => {
    const expectedStr = fmtPct(expectedFrac);
    const expectedPct = expectedFrac * 100;
    const tol = 0.06;
    if (claims.length === 0) {
      return { label, expected: expectedStr, foundInReport: false };
    }
    const mismatches: MetricClaim[] = [];
    for (const c of claims) {
      const signOk =
        Math.abs(expectedPct) < 0.005
          ? true
          : expectedPct < 0
            ? c.valuePct < 0
            : c.valuePct >= 0 && !c.hasExplicitMinus;
      const valOk = Math.abs(c.valuePct - expectedPct) <= tol;
      if (!signOk || !valOk) {
        mismatches.push(c);
      }
    }
    if (mismatches.length > 0) {
      const bad = mismatches[0];
      return {
        label,
        expected: expectedStr,
        foundInReport: false,
        claimed: bad.raw,
        mismatchDetail: `待复核: ${label} claimed ${bad.raw}, ledger is ${expectedStr}`,
      };
    }
    return {
      label,
      expected: expectedStr,
      foundInReport: true,
      claimed: claims[0].raw,
    };
  };

  const evalDrawdownMetric = (
    label: string,
    expectedFrac: number,
    claims: MetricClaim[],
  ): TraceabilityMetricCheck => {
    const expectedStr = fmtPctAbs(expectedFrac);
    const expectedAbsPct = Math.abs(expectedFrac * 100);
    const tol = 0.06;
    if (claims.length === 0) {
      return { label, expected: expectedStr, foundInReport: false };
    }
    const mismatches: MetricClaim[] = [];
    for (const c of claims) {
      const badSign = expectedAbsPct > 0.005 && c.hasExplicitPlus;
      const valOk = Math.abs(Math.abs(c.valuePct) - expectedAbsPct) <= tol;
      if (badSign || !valOk) {
        mismatches.push(c);
      }
    }
    if (mismatches.length > 0) {
      const bad = mismatches[0];
      return {
        label,
        expected: expectedStr,
        foundInReport: false,
        claimed: bad.raw,
        mismatchDetail: `待复核: ${label} claimed ${bad.raw}, ledger is ${expectedStr}`,
      };
    }
    return {
      label,
      expected: expectedStr,
      foundInReport: true,
      claimed: claims[0].raw,
    };
  };

  const evalRatioMetric = (
    label: string,
    expectedFrac: number,
    claims: MetricClaim[],
  ): TraceabilityMetricCheck => {
    const expectedStr = `${(expectedFrac * 100).toFixed(1)}%`;
    const expectedPct = expectedFrac * 100;
    const tol = 0.11;
    if (claims.length === 0) {
      return { label, expected: expectedStr, foundInReport: false };
    }
    const mismatches = claims.filter(
      (c) => c.hasExplicitMinus || Math.abs(c.valuePct - expectedPct) > tol,
    );
    if (mismatches.length > 0) {
      const bad = mismatches[0];
      return {
        label,
        expected: expectedStr,
        foundInReport: false,
        claimed: bad.raw,
        mismatchDetail: `待复核: ${label} claimed ${bad.raw}, ledger is ${expectedStr}`,
      };
    }
    return {
      label,
      expected: expectedStr,
      foundInReport: true,
      claimed: claims[0].raw,
    };
  };

  const evalDateEventMetric = (
    label: string,
    expectedDate: string,
    claims: string[],
    allowMarkdownFallback: boolean,
  ): TraceabilityMetricCheck => {
    const wrongClaim = claims.find((d) => d !== expectedDate);
    if (wrongClaim) {
      return {
        label,
        expected: expectedDate,
        foundInReport: false,
        claimed: wrongClaim,
        mismatchDetail: `待复核: ${label} claimed ${wrongClaim}, ledger is ${expectedDate}`,
      };
    }
    const found =
      claims.includes(expectedDate) ||
      (allowMarkdownFallback && markdown.includes(expectedDate));
    return {
      label,
      expected: expectedDate,
      foundInReport: found,
      ...(found ? { claimed: expectedDate } : {}),
    };
  };

  const metricChecks: TraceabilityMetricCheck[] = [
    evalSignedReturnMetric(
      "Strategy Cumulative Return",
      bt.strategy.cumulativeReturn,
      metricClaims.strategyCumReturn,
    ),
    evalDrawdownMetric(
      "Strategy Max Drawdown",
      bt.strategy.maxDrawdown,
      metricClaims.strategyMaxDrawdown,
    ),
    evalSignedReturnMetric(
      "Benchmark Cumulative Return",
      bt.benchmark.cumulativeReturn,
      metricClaims.benchmarkCumReturn,
    ),
    evalRatioMetric(
      "Positive Holding-Segment Ratio",
      bt.extra.positiveSegmentRatio,
      metricClaims.positiveSegmentRatio,
    ),
    evalDateEventMetric(
      "Max Drawdown Trough Date",
      bt.strategy.maxDrawdownTroughDate,
      strategyTroughDateClaims,
      true,
    ),
  ];
  if (strategyPeakDateClaims.length > 0) {
    metricChecks.push(
      evalDateEventMetric(
        "Max Drawdown Peak Date",
        bt.strategy.maxDrawdownPeakDate,
        strategyPeakDateClaims,
        false,
      ),
    );
  }
  if (benchmarkPeakDateClaims.length > 0) {
    metricChecks.push(
      evalDateEventMetric(
        "Benchmark Max Drawdown Peak Date",
        bt.benchmark.maxDrawdownPeakDate,
        benchmarkPeakDateClaims,
        false,
      ),
    );
  }
  if (benchmarkTroughDateClaims.length > 0) {
    metricChecks.push(
      evalDateEventMetric(
        "Benchmark Max Drawdown Trough Date",
        bt.benchmark.maxDrawdownTroughDate,
        benchmarkTroughDateClaims,
        false,
      ),
    );
  }

  if (metricClaims.strategyAnnReturn.length > 0) {
    metricChecks.push(
      evalSignedReturnMetric(
        "Strategy Annualized Return",
        bt.strategy.annualizedReturn,
        metricClaims.strategyAnnReturn,
      ),
    );
  }
  if (metricClaims.benchmarkAnnReturn.length > 0) {
    metricChecks.push(
      evalSignedReturnMetric(
        "Benchmark Annualized Return",
        bt.benchmark.annualizedReturn,
        metricClaims.benchmarkAnnReturn,
      ),
    );
  }
  if (metricClaims.benchmarkMaxDrawdown.length > 0) {
    metricChecks.push(
      evalDrawdownMetric(
        "Benchmark Max Drawdown",
        bt.benchmark.maxDrawdown,
        metricClaims.benchmarkMaxDrawdown,
      ),
    );
  }

  const evalIntegerMetric = (
    label: string,
    expectedVal: number,
    claims: number[],
  ): TraceabilityMetricCheck => {
    const wrong = claims.find((v) => v !== expectedVal);
    if (wrong !== undefined) {
      return {
        label,
        expected: String(expectedVal),
        foundInReport: false,
        claimed: String(wrong),
        mismatchDetail: `待复核: ${label} claimed ${wrong}, ledger is ${expectedVal}`,
      };
    }
    return {
      label,
      expected: String(expectedVal),
      foundInReport: true,
      claimed: String(claims[0]),
    };
  };

  if (closedSegmentCountClaims.length > 0) {
    metricChecks.push(
      evalIntegerMetric(
        "Closed Holding Segments",
        bt.extra.closedSegmentCount,
        closedSegmentCountClaims,
      ),
    );
  }
  if (positiveSegmentCountClaims.length > 0) {
    metricChecks.push(
      evalIntegerMetric(
        "Positive Holding Segments",
        bt.extra.positiveSegmentCount,
        positiveSegmentCountClaims,
      ),
    );
  }
  if (totalSignalsClaims.length > 0) {
    metricChecks.push(
      evalIntegerMetric(
        "Total Signals",
        bt.extra.totalSignals,
        totalSignalsClaims,
      ),
    );
  }
  if (buySignalsClaims.length > 0) {
    metricChecks.push(
      evalIntegerMetric("Buy Signals", bt.extra.buySignals, buySignalsClaims),
    );
  }
  if (sellSignalsClaims.length > 0) {
    metricChecks.push(
      evalIntegerMetric(
        "Sell Signals",
        bt.extra.sellSignals,
        sellSignalsClaims,
      ),
    );
  }
  if (totalTradesClaims.length > 0) {
    metricChecks.push(
      evalIntegerMetric(
        "Total Trades",
        bt.extra.totalTrades,
        totalTradesClaims,
      ),
    );
  }
  if (avgHoldingDaysClaims.length > 0) {
    const expectedDays = bt.extra.avgHoldingDays;
    const wrongDays = avgHoldingDaysClaims.find(
      (v) => Math.abs(v - expectedDays) > 0.15,
    );
    metricChecks.push(
      wrongDays !== undefined
        ? {
            label: "Average Holding Days",
            expected: `${expectedDays.toFixed(2)}d`,
            foundInReport: false,
            claimed: `${wrongDays}d`,
            mismatchDetail: `待复核: Average Holding Days claimed ${wrongDays}, ledger is ${expectedDays.toFixed(2)}`,
          }
        : {
            label: "Average Holding Days",
            expected: `${expectedDays.toFixed(2)}d`,
            foundInReport: true,
            claimed: `${avgHoldingDaysClaims[0]}d`,
          },
    );
  }
  if (exposureRatioClaims.length > 0) {
    metricChecks.push(
      evalRatioMetric(
        "Exposure Ratio",
        bt.extra.exposureRatio,
        exposureRatioClaims,
      ),
    );
  }

  const evalFloatMetric = (
    label: string,
    expectedVal: number,
    digits: number,
    tol: number,
    claims: number[],
  ): TraceabilityMetricCheck => {
    const expectedStr = expectedVal.toFixed(digits);
    const wrong = claims.find((v) => Math.abs(v - expectedVal) > tol);
    if (wrong !== undefined) {
      return {
        label,
        expected: expectedStr,
        foundInReport: false,
        claimed: wrong.toFixed(digits),
        mismatchDetail: `待复核: ${label} claimed ${wrong.toFixed(digits)}, ledger is ${expectedStr}`,
      };
    }
    return {
      label,
      expected: expectedStr,
      foundInReport: true,
      claimed: claims[0].toFixed(digits),
    };
  };

  if (strategyFinalNavClaims.length > 0) {
    metricChecks.push(
      evalFloatMetric(
        "Strategy Final NAV",
        bt.strategy.finalNav,
        4,
        Math.max(0.005, Math.abs(bt.strategy.finalNav) * 0.001),
        strategyFinalNavClaims,
      ),
    );
  }
  if (benchmarkFinalNavClaims.length > 0) {
    metricChecks.push(
      evalFloatMetric(
        "Benchmark Final NAV",
        bt.benchmark.finalNav,
        4,
        Math.max(0.005, Math.abs(bt.benchmark.finalNav) * 0.001),
        benchmarkFinalNavClaims,
      ),
    );
  }
  if (strategyFinalEquityClaims.length > 0) {
    metricChecks.push(
      evalFloatMetric(
        "Strategy Final Equity",
        bt.strategy.finalEquity,
        2,
        Math.max(1.0, Math.abs(bt.strategy.finalEquity) * 0.001),
        strategyFinalEquityClaims,
      ),
    );
  }
  if (benchmarkFinalEquityClaims.length > 0) {
    metricChecks.push(
      evalFloatMetric(
        "Benchmark Final Equity",
        bt.benchmark.finalEquity,
        2,
        Math.max(1.0, Math.abs(bt.benchmark.finalEquity) * 0.001),
        benchmarkFinalEquityClaims,
      ),
    );
  }
  if (executionTimingClaims.length > 0) {
    const timingLabel = (t: string): string => {
      if (t === "t1_open") return "T+1 Open";
      if (t === "t1_close") return "T+1 Close";
      const m = /^t(\d+)_(open|close)$/.exec(t);
      if (m) return `T+${m[1]} ${m[2] === "open" ? "Open" : "Close"}`;
      const mDay = /^t(\d+)$/.exec(t);
      if (mDay) return `T+${mDay[1]}`;
      return t;
    };
    const expectedTiming = bt.config.executionTiming;
    const expectedLabel = timingLabel(expectedTiming);
    const wrongTiming = executionTimingClaims.find((t) => t !== expectedTiming);
    metricChecks.push(
      wrongTiming !== undefined
        ? {
            label: "Execution Timing",
            expected: expectedLabel,
            foundInReport: false,
            claimed: timingLabel(wrongTiming),
            mismatchDetail: `待复核: Execution Timing claimed ${timingLabel(wrongTiming)}, ledger is ${expectedLabel}`,
          }
        : {
            label: "Execution Timing",
            expected: expectedLabel,
            foundInReport: true,
            claimed: expectedLabel,
          },
    );
  }
  if (initialCapitalClaims.length > 0) {
    metricChecks.push(
      evalFloatMetric(
        "Initial Capital",
        bt.config.initialCapital,
        2,
        Math.max(1.0, Math.abs(bt.config.initialCapital) * 0.001),
        initialCapitalClaims,
      ),
    );
  }
  if (commissionBpsClaims.length > 0) {
    metricChecks.push(
      evalFloatMetric(
        "Commission (bps)",
        bt.config.commissionBps,
        2,
        0.05,
        commissionBpsClaims,
      ),
    );
  }
  if (slippageBpsClaims.length > 0) {
    metricChecks.push(
      evalFloatMetric(
        "Slippage (bps)",
        bt.config.slippageBps,
        2,
        0.05,
        slippageBpsClaims,
      ),
    );
  }
  if (bt.config.ruleType !== "bollinger_reversion") {
    if (shortPeriodClaims.length > 0) {
      const wrong = shortPeriodClaims.find((v) => v !== bt.config.shortPeriod);
      metricChecks.push(
        wrong !== undefined
          ? {
              label: "Short Period",
              expected: `${bt.config.shortPeriod}`,
              foundInReport: false,
              claimed: `${wrong}`,
              mismatchDetail: `待复核: Short Period claimed ${wrong}, ledger is ${bt.config.shortPeriod}`,
            }
          : {
              label: "Short Period",
              expected: `${bt.config.shortPeriod}`,
              foundInReport: true,
              claimed: `${bt.config.shortPeriod}`,
            },
      );
    }
    if (longPeriodClaims.length > 0) {
      const wrong = longPeriodClaims.find((v) => v !== bt.config.longPeriod);
      metricChecks.push(
        wrong !== undefined
          ? {
              label: "Long Period",
              expected: `${bt.config.longPeriod}`,
              foundInReport: false,
              claimed: `${wrong}`,
              mismatchDetail: `待复核: Long Period claimed ${wrong}, ledger is ${bt.config.longPeriod}`,
            }
          : {
              label: "Long Period",
              expected: `${bt.config.longPeriod}`,
              foundInReport: true,
              claimed: `${bt.config.longPeriod}`,
            },
      );
    }
    if (maTypeClaims.length > 0) {
      const wrong = maTypeClaims.find((t) => t !== bt.config.maType);
      metricChecks.push(
        wrong !== undefined
          ? {
              label: "MA Type",
              expected: bt.config.maType.toUpperCase(),
              foundInReport: false,
              claimed: wrong.toUpperCase(),
              mismatchDetail: `待复核: MA Type claimed ${wrong.toUpperCase()}, ledger is ${bt.config.maType.toUpperCase()}`,
            }
          : {
              label: "MA Type",
              expected: bt.config.maType.toUpperCase(),
              foundInReport: true,
              claimed: bt.config.maType.toUpperCase(),
            },
      );
    }
  }
  if (ruleTypeClaims.length > 0) {
    const wrong = ruleTypeClaims.find((r) => r !== bt.config.ruleType);
    metricChecks.push(
      wrong !== undefined
        ? {
            label: "Strategy Rule Type",
            expected: bt.config.ruleType,
            foundInReport: false,
            claimed: wrong,
            mismatchDetail: `待复核: Strategy Rule Type claimed ${wrong}, ledger is ${bt.config.ruleType}`,
          }
        : {
            label: "Strategy Rule Type",
            expected: bt.config.ruleType,
            foundInReport: true,
            claimed: bt.config.ruleType,
          },
    );
  }
  if (bt.config.ruleType === "ma_rsi_filter") {
    if (rsiPeriodClaims.length > 0) {
      const wrong = rsiPeriodClaims.find((v) => v !== bt.config.rsiPeriod);
      metricChecks.push(
        wrong !== undefined
          ? {
              label: "RSI Period",
              expected: `${bt.config.rsiPeriod}`,
              foundInReport: false,
              claimed: `${wrong}`,
              mismatchDetail: `待复核: RSI Period claimed ${wrong}, ledger is ${bt.config.rsiPeriod}`,
            }
          : {
              label: "RSI Period",
              expected: `${bt.config.rsiPeriod}`,
              foundInReport: true,
              claimed: `${bt.config.rsiPeriod}`,
            },
      );
    }
    if (rsiMaxEntryClaims.length > 0) {
      metricChecks.push(
        evalFloatMetric(
          "RSI Max Entry",
          bt.config.rsiMaxEntry,
          1,
          0.1,
          rsiMaxEntryClaims,
        ),
      );
    }
  }
  if (bt.config.ruleType === "bollinger_reversion") {
    if (bbPeriodClaims.length > 0) {
      const wrong = bbPeriodClaims.find((v) => v !== bt.config.bbPeriod);
      metricChecks.push(
        wrong !== undefined
          ? {
              label: "Bollinger Period",
              expected: `${bt.config.bbPeriod}`,
              foundInReport: false,
              claimed: `${wrong}`,
              mismatchDetail: `待复核: Bollinger Period claimed ${wrong}, ledger is ${bt.config.bbPeriod}`,
            }
          : {
              label: "Bollinger Period",
              expected: `${bt.config.bbPeriod}`,
              foundInReport: true,
              claimed: `${bt.config.bbPeriod}`,
            },
      );
    }
    if (bbStdDevClaims.length > 0) {
      metricChecks.push(
        evalFloatMetric(
          "Bollinger StdDev",
          bt.config.bbStdDev,
          2,
          0.05,
          bbStdDevClaims,
        ),
      );
    }
  }
  if (riskFreeRatePctClaims.length > 0) {
    metricChecks.push(
      evalFloatMetric(
        "Risk-Free Rate (%)",
        bt.config.riskFreeRate * 100,
        2,
        0.05,
        riskFreeRatePctClaims,
      ),
    );
  }
  if (backtestStartDateClaims.length > 0) {
    const wrong = backtestStartDateClaims.find(
      (d) => d !== bt.effectiveStartDate,
    );
    metricChecks.push(
      wrong !== undefined
        ? {
            label: "Backtest Start Date",
            expected: bt.effectiveStartDate,
            foundInReport: false,
            claimed: wrong,
            mismatchDetail: `待复核: Backtest Start Date claimed ${wrong}, ledger is ${bt.effectiveStartDate}`,
          }
        : {
            label: "Backtest Start Date",
            expected: bt.effectiveStartDate,
            foundInReport: true,
            claimed: bt.effectiveStartDate,
          },
    );
  }
  if (backtestEndDateClaims.length > 0) {
    const wrong = backtestEndDateClaims.find((d) => d !== bt.effectiveEndDate);
    metricChecks.push(
      wrong !== undefined
        ? {
            label: "Backtest End Date",
            expected: bt.effectiveEndDate,
            foundInReport: false,
            claimed: wrong,
            mismatchDetail: `待复核: Backtest End Date claimed ${wrong}, ledger is ${bt.effectiveEndDate}`,
          }
        : {
            label: "Backtest End Date",
            expected: bt.effectiveEndDate,
            foundInReport: true,
            claimed: bt.effectiveEndDate,
          },
    );
  }
  if (currentRegimeClaims.length > 0) {
    const wrong = currentRegimeClaims.find((r) => r !== bt.extra.currentRegime);
    metricChecks.push(
      wrong !== undefined
        ? {
            label: "Current Regime",
            expected: bt.extra.currentRegime,
            foundInReport: false,
            claimed: wrong,
            mismatchDetail: `待复核: Current Regime claimed ${wrong}, ledger is ${bt.extra.currentRegime}`,
          }
        : {
            label: "Current Regime",
            expected: bt.extra.currentRegime,
            foundInReport: true,
            claimed: bt.extra.currentRegime,
          },
    );
  }
  if (currentPositionClaims.length > 0) {
    const wrong = currentPositionClaims.find(
      (p) => p !== bt.extra.currentPosition,
    );
    metricChecks.push(
      wrong !== undefined
        ? {
            label: "Current Position",
            expected: bt.extra.currentPosition,
            foundInReport: false,
            claimed: wrong,
            mismatchDetail: `待复核: Current Position claimed ${wrong}, ledger is ${bt.extra.currentPosition}`,
          }
        : {
            label: "Current Position",
            expected: bt.extra.currentPosition,
            foundInReport: true,
            claimed: bt.extra.currentPosition,
          },
    );
  }
  if (datasetSymbolClaims.length > 0) {
    const expectedSym = bt.symbol.toUpperCase();
    const wrong = datasetSymbolClaims.find((s) => s !== expectedSym);
    metricChecks.push(
      wrong !== undefined
        ? {
            label: "Dataset Symbol",
            expected: bt.symbol,
            foundInReport: false,
            claimed: wrong,
            mismatchDetail: `待复核: Dataset Symbol claimed ${wrong}, ledger is ${bt.symbol}`,
          }
        : {
            label: "Dataset Symbol",
            expected: bt.symbol,
            foundInReport: true,
            claimed: bt.symbol,
          },
    );
  }
  if (datasetAssetMismatchClaims.length > 0) {
    metricChecks.push({
      label: "Dataset Asset",
      expected: `${bt.datasetName} (${bt.symbol})`,
      foundInReport: false,
      claimed: datasetAssetMismatchClaims[0],
      mismatchDetail: `待复核: Dataset Asset claimed ${datasetAssetMismatchClaims[0]}, ledger is ${bt.datasetName} (${bt.symbol})`,
    });
  }

  // Per-holding-segment (H-NNN) date & return verification across Markdown tables and prose
  const segMismatches = new Map<string, string[]>();
  const addSegMismatch = (id: string, msg: string): void => {
    const list = segMismatches.get(id) ?? [];
    if (!list.includes(msg)) list.push(msg);
    segMismatches.set(id, list);
  };

  const GLOBAL_KPI_CUTOFF_RE =
    /(?:(?:本|该|双均线|均线|组合)?策略(?:的)?(?:累计|总|区间|年化|年度|超额)|基准(?:的)?(?:累计|总|区间|年化|年度|涨幅|跌幅|下跌|收益|最大回撤)|(?:策略|整体|组合)?最大回撤|上涨段占比|正收益(?:持有)?段占比|盈利(?:持有)?段占比|高?失败率|亏损率|亏损段|胜率|超额收益|年度收益|\bstrategy\s+(?:cumulative|annualized|max)|\bbenchmark\b|\bexcess\s+return\b|\bfailure\s+rate\b|\bloss\s+rate\b|\bpositive\s+(?:holding[-\s]?)?segment\s+ratio\b|\bwin\s*rate\b)/i;
  const NON_SEG_RETURN_PCT_RE =
    /(?:占比|胜率|失败率|亏损率|仓位|回撤|波动|手续费|滑点|费率|比例|超额(?:收益)?|年度(?:收益|涨幅|跌幅)?|基准(?:涨幅|跌幅|收益)?|年化|drawdown|ratio|win\s*rate|failure\s*rate|loss\s*rate|volatility|exposure|commission|slippage|excess|annual|benchmark)\s*(?:为|是|达|约|:|：|=|（|\()?\s*$/i;
  const NON_SEG_RETURN_AFTER_RE =
    /^\s*(?:的)?(?:亏损段|上涨段|盈利段|正收益段|持有段|胜率|失败率|仓位|回撤|segments?|trades?|win\s*rate|loss\s*rate)/i;
  const SEG_DATE_RANGE_RE =
    /\b((?:19|20)\d{2}-\d{2}-\d{2})\b\s*(?:至|到|~|～|—|–|->|→|\bto\b|-)\s*\b((?:19|20)\d{2}-\d{2}-\d{2})\b/gi;
  const SEG_SINGLE_DATE_RE = /\b((?:19|20)\d{2}-\d{2}-\d{2})\b/g;
  const SEG_TRADE_RANGE_RE =
    /\b(T-\d{2,})\b\s*(?:至|到|~|～|—|–|->|→|\/|\bto\b|-)\s*\b(T-\d{2,})\b/gi;
  const SEG_SINGLE_TRADE_RE = /\b(T-\d{2,})\b/g;
  const SEG_PCT_GLOBAL_RE = /([+−-]?\s*\d+(?:\.\d+)?)\s*%/g;

  const SEG_HOLD_DAYS_RE =
    /(?:(?:持有|持仓|持股)(?:天数|时长|周期|期)?(?:仅|仅有|共|共计|长达|约|约为|为|是|:|：|=)?\s*(\d+(?:,\d{3})*)\s*(?:个?交易日|天|日)|\b(?:holding\s+(?:days?|period)|held(?:\s+for)?)\s*(?:of|is|=|:)?\s*(\d+(?:,\d{3})*)\s*(?:trading\s+)?(?:days?|d\b)|\b(\d+(?:,\d{3})*)\s*(?:trading\s+)?days?\s+held\b)/gi;

  const verifySegmentSpan = (
    segId: string,
    spanText: string,
    checkDates: boolean,
    checkReturn: boolean,
    checkTrades = true,
    checkHoldingDays = true,
  ): void => {
    const seg = segMap.get(segId);
    if (!seg) return;

    if (checkDates) {
      const coveredDatePositions: Array<[number, number]> = [];
      for (const rm of spanText.matchAll(SEG_DATE_RANGE_RE)) {
        const d1 = rm[1];
        const d2 = rm[2];
        const sIdx = rm.index ?? 0;
        coveredDatePositions.push([sIdx, sIdx + rm[0].length]);
        if (d1 !== seg.entryDate || d2 !== seg.exitDate) {
          addSegMismatch(
            segId,
            `dates claimed ${d1} -> ${d2}, ledger is ${seg.entryDate} -> ${seg.exitDate}`,
          );
        }
      }
      for (const dm2 of spanText.matchAll(SEG_SINGLE_DATE_RE)) {
        const d = dm2[1];
        const sIdx = dm2.index ?? 0;
        if (coveredDatePositions.some(([cs, ce]) => sIdx >= cs && sIdx < ce)) {
          continue;
        }
        const rawBefore = spanText.slice(Math.max(0, sIdx - 14), sIdx);
        // Do not bleed entry/exit cues across a range/clause boundary such as "入场至 T-010（2013-06-28）离场"
        const beforeBoundary = Math.max(
          rawBefore.lastIndexOf("至"),
          rawBefore.lastIndexOf("到"),
          rawBefore.lastIndexOf("→"),
          rawBefore.lastIndexOf(">"),
          rawBefore.lastIndexOf("，"),
          rawBefore.lastIndexOf(","),
        );
        const before =
          beforeBoundary >= 0 ? rawBefore.slice(beforeBoundary + 1) : rawBefore;
        const after = spanText.slice(
          sIdx + d.length,
          Math.min(spanText.length, sIdx + d.length + 12),
        );
        const looksEntry =
          /(?:买入|建仓|入场|开仓|起始|开始|entry|buy)/i.test(before) ||
          /^[）)\s]*(?:买入|建仓|入场|开仓)/.test(after);
        const looksExit =
          /(?:卖出|平仓|出场|离场|结束|截止|exit|sell)/i.test(before) ||
          /^[）)\s]*(?:卖出|平仓|出场|离场)/.test(after);
        if (looksEntry && !looksExit) {
          if (d !== seg.entryDate) {
            addSegMismatch(
              segId,
              `entryDate claimed ${d}, ledger is ${seg.entryDate}`,
            );
          }
        } else if (looksExit && !looksEntry) {
          if (d !== seg.exitDate) {
            addSegMismatch(
              segId,
              `exitDate claimed ${d}, ledger is ${seg.exitDate}`,
            );
          }
        } else if (d !== seg.entryDate && d !== seg.exitDate) {
          addSegMismatch(
            segId,
            `date claimed ${d}, ledger is ${seg.entryDate} -> ${seg.exitDate}`,
          );
        }
      }
    }

    if (checkReturn) {
      const expectedPct = seg.returnPct * 100;
      const expectedStr = fmtPct(seg.returnPct);
      const tol = 0.06;
      for (const pm of spanText.matchAll(SEG_PCT_GLOBAL_RE)) {
        const pIdx = pm.index ?? 0;
        const before = spanText.slice(Math.max(0, pIdx - 18), pIdx);
        const afterPct = spanText.slice(
          pIdx + pm[0].length,
          Math.min(spanText.length, pIdx + pm[0].length + 12),
        );
        if (
          NON_SEG_RETURN_PCT_RE.test(before) ||
          NON_SEG_RETURN_AFTER_RE.test(afterPct)
        ) {
          continue;
        }
        const lossCue =
          /(?:亏损|跌幅|下跌|回落|损失|loss|drop)\s*(?:为|是|达|约|:|：|=)?\s*$/i.test(
            before,
          );
        const claim = parsePctClaim(`${pm[1]}%`, lossCue);
        if (!claim) continue;
        const signOk =
          Math.abs(expectedPct) < 0.005
            ? true
            : expectedPct < 0
              ? claim.valuePct < 0
              : claim.valuePct >= 0 && !claim.hasExplicitMinus;
        const valOk = Math.abs(claim.valuePct - expectedPct) <= tol;
        if (!signOk || !valOk) {
          addSegMismatch(
            segId,
            `return claimed ${claim.raw}, ledger is ${expectedStr}`,
          );
        }
      }
    }

    if (checkTrades) {
      const coveredTradePositions: Array<[number, number]> = [];
      for (const trm of spanText.matchAll(SEG_TRADE_RANGE_RE)) {
        const t1 = trm[1];
        const t2 = trm[2];
        const sIdx = trm.index ?? 0;
        coveredTradePositions.push([sIdx, sIdx + trm[0].length]);
        if (t1 !== seg.entryTradeId || t2 !== seg.exitTradeId) {
          addSegMismatch(
            segId,
            `trades claimed ${t1} -> ${t2}, ledger is ${seg.entryTradeId} -> ${seg.exitTradeId ?? "open"}`,
          );
        }
      }
      for (const tm of spanText.matchAll(SEG_SINGLE_TRADE_RE)) {
        const tid = tm[1];
        const sIdx = tm.index ?? 0;
        if (coveredTradePositions.some(([cs, ce]) => sIdx >= cs && sIdx < ce)) {
          continue;
        }
        const rawBefore = spanText.slice(Math.max(0, sIdx - 14), sIdx);
        const beforeBoundary = Math.max(
          rawBefore.lastIndexOf("至"),
          rawBefore.lastIndexOf("到"),
          rawBefore.lastIndexOf("→"),
          rawBefore.lastIndexOf(">"),
          rawBefore.lastIndexOf("/"),
          rawBefore.lastIndexOf("／"),
          rawBefore.lastIndexOf("，"),
          rawBefore.lastIndexOf(","),
        );
        const before =
          beforeBoundary >= 0 ? rawBefore.slice(beforeBoundary + 1) : rawBefore;
        const after = spanText.slice(
          sIdx + tid.length,
          Math.min(spanText.length, sIdx + tid.length + 12),
        );
        const looksEntry =
          /(?:买入|建仓|入场|开仓|entry|buy)/i.test(before) ||
          /^[）)\s]*(?:买入|建仓|入场|开仓)/.test(after);
        const looksExit =
          /(?:卖出|平仓|出场|离场|exit|sell)/i.test(before) ||
          /^[）)\s]*(?:卖出|平仓|出场|离场)/.test(after);
        if (looksEntry && !looksExit) {
          if (tid !== seg.entryTradeId) {
            addSegMismatch(
              segId,
              `entryTradeId claimed ${tid}, ledger is ${seg.entryTradeId}`,
            );
          }
        } else if (looksExit && !looksEntry) {
          if (!seg.exitTradeId || tid !== seg.exitTradeId) {
            addSegMismatch(
              segId,
              `exitTradeId claimed ${tid}, ledger is ${seg.exitTradeId ?? "open"}`,
            );
          }
        } else if (tid !== seg.entryTradeId && tid !== seg.exitTradeId) {
          addSegMismatch(
            segId,
            `trade claimed ${tid}, ledger is ${seg.entryTradeId} -> ${seg.exitTradeId ?? "open"}`,
          );
        }
      }
    }

    if (checkHoldingDays) {
      for (const hm of spanText.matchAll(SEG_HOLD_DAYS_RE)) {
        const sIdx = hm.index ?? 0;
        const before = spanText.slice(Math.max(0, sIdx - 8), sIdx);
        if (/(?:平均|avg\.?|average)\s*$/i.test(before)) continue;
        const rawDays = hm[1] ?? hm[2] ?? hm[3];
        if (!rawDays) continue;
        const claimedDays = Number(rawDays.replace(/,/g, ""));
        if (Number.isInteger(claimedDays) && claimedDays !== seg.holdingDays) {
          addSegMismatch(
            segId,
            `holdingDays claimed ${claimedDays}d, ledger is ${seg.holdingDays}d`,
          );
        }
      }
    }
  };

  let segTableHeaders: string[] | null = null;
  let activeBlockSegId: string | null = null;
  const SEG_BLOCK_HEAD_RE =
    /^\s*(?:#{1,6}\s+)?(?:[-*+•]\s+)?(?:\d+[.、)）]\s*)?(?:最[佳差坏好]\s*|第\s*\d+\s*段\s*|持有段\s*|segment\s*)?H-\d{2,}\b/i;
  const SEG_ATTR_LINE_RE =
    /^\s*(?:[-*+•]\s+|(?:交易编号|持有区间|持有期|区间|起止|日期|收益率|收益|盈亏|买入|卖出|period|dates?|return|pnl|entry|exit)\s*[:：])/i;
  const SEG_NARRATIVE_LABEL_RE =
    /(?:归因|分析|说明|总结|背景|点评|remarks?|analysis|notes?)/i;
  const SEG_DATE_ATTR_RE =
    /(?:持有区间|持有期|起止|区间|日期|交易编号|买入|卖出|入场|出场|period|dates?|entry|exit|window)/i;
  const SEG_RETURN_ATTR_RE =
    /(?:收益率|收益|盈亏|涨幅|跌幅|亏损|return|pnl|gain|loss)/i;
  const SEG_NON_RETURN_LABEL_RE =
    /(?:基准|超额|年度|年化|回撤|胜率|占比|benchmark|excess|annual|drawdown|ratio)/i;

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    if (isTableRowLine(rawLine)) {
      activeBlockSegId = null;
      if (isTableSeparatorLine(rawLine)) continue;
      if (i + 1 < lines.length && isTableSeparatorLine(lines[i + 1])) {
        segTableHeaders = splitMarkdownTableRow(rawLine).map((h) =>
          stripMd(h).trim(),
        );
        continue;
      }
      const cells = splitMarkdownTableRow(rawLine).map((c) =>
        stripMd(c).trim(),
      );
      const rowIds = Array.from(
        new Set(
          Array.from(stripMd(rawLine).matchAll(/\b(H-\d{2,})\b/g)).map(
            (m) => m[1],
          ),
        ),
      );
      if (rowIds.length === 1 && segMap.has(rowIds[0])) {
        const segId = rowIds[0];
        const seg = segMap.get(segId)!;
        const rowDates: string[] = [];
        const rowTrades: string[] = [];
        for (let c = 0; c < cells.length; c++) {
          const hdr = segTableHeaders?.[c] ?? "";
          const cell = cells[c];
          if (/\bH-\d{2,}\b/.test(cell)) {
            verifySegmentSpan(segId, cell, true, true, true);
            continue;
          }
          const isSkipPctCol =
            /(?:占比|胜率|仓位|回撤|波动|drawdown|ratio|win\s*rate|exposure|weight)/i.test(
              hdr,
            );
          const isEntryHdr = /(?:买入|入场|开仓|起始|开始|entry|buy)/i.test(
            hdr,
          );
          const isExitHdr = /(?:卖出|出场|平仓|结束|exit|sell)/i.test(hdr);
          if (isEntryHdr && !isExitHdr) {
            const dm2 = /\b((?:19|20)\d{2}-\d{2}-\d{2})\b/.exec(cell);
            if (dm2 && dm2[1] !== seg.entryDate) {
              addSegMismatch(
                segId,
                `entryDate claimed ${dm2[1]}, ledger is ${seg.entryDate}`,
              );
            }
            const tm2 = /\b(T-\d{2,})\b/.exec(cell);
            if (tm2 && tm2[1] !== seg.entryTradeId) {
              addSegMismatch(
                segId,
                `entryTradeId claimed ${tm2[1]}, ledger is ${seg.entryTradeId}`,
              );
            }
          } else if (isExitHdr && !isEntryHdr) {
            const dm2 = /\b((?:19|20)\d{2}-\d{2}-\d{2})\b/.exec(cell);
            if (dm2 && dm2[1] !== seg.exitDate) {
              addSegMismatch(
                segId,
                `exitDate claimed ${dm2[1]}, ledger is ${seg.exitDate}`,
              );
            }
            const tm2 = /\b(T-\d{2,})\b/.exec(cell);
            if (tm2 && (!seg.exitTradeId || tm2[1] !== seg.exitTradeId)) {
              addSegMismatch(
                segId,
                `exitTradeId claimed ${tm2[1]}, ledger is ${seg.exitTradeId ?? "open"}`,
              );
            }
          } else if (
            /(?:持有天数|持有时长|持有周期|天数|holding\s*days?|days\s*held)/i.test(
              hdr,
            ) &&
            !/(?:平均|avg|average)/i.test(hdr)
          ) {
            const dmDays =
              /^(\d+(?:,\d{3})*)(?:\s*(?:个?交易日|天|日|d\b|days?))?$/i.exec(
                cell,
              );
            if (dmDays) {
              const claimedDays = Number(dmDays[1].replace(/,/g, ""));
              if (
                Number.isInteger(claimedDays) &&
                claimedDays !== seg.holdingDays
              ) {
                addSegMismatch(
                  segId,
                  `holdingDays claimed ${claimedDays}d, ledger is ${seg.holdingDays}d`,
                );
              }
            } else {
              verifySegmentSpan(segId, cell, false, false, false, true);
            }
          } else {
            verifySegmentSpan(segId, cell, true, !isSkipPctCol, true, true);
            for (const dm2 of cell.matchAll(SEG_SINGLE_DATE_RE)) {
              rowDates.push(dm2[1]);
            }
            for (const tm2 of cell.matchAll(SEG_SINGLE_TRADE_RE)) {
              rowTrades.push(tm2[1]);
            }
          }
        }
        if (
          rowDates.length === 2 &&
          (rowDates[0] !== seg.entryDate || rowDates[1] !== seg.exitDate)
        ) {
          addSegMismatch(
            segId,
            `dates claimed ${rowDates[0]} -> ${rowDates[1]}, ledger is ${seg.entryDate} -> ${seg.exitDate}`,
          );
        }
        if (
          rowTrades.length === 2 &&
          (rowTrades[0] !== seg.entryTradeId ||
            rowTrades[1] !== seg.exitTradeId)
        ) {
          addSegMismatch(
            segId,
            `trades claimed ${rowTrades[0]} -> ${rowTrades[1]}, ledger is ${seg.entryTradeId} -> ${seg.exitTradeId ?? "open"}`,
          );
        }
      }
      continue;
    }

    segTableHeaders = null;
    const cleanLine = stripMd(rawLine);
    const trimmedClean = cleanLine.trim();
    if (trimmedClean.length === 0) {
      continue;
    }
    if (/^\s*[-*_]{3,}\s*$/.test(rawLine)) {
      activeBlockSegId = null;
      continue;
    }
    const lineSegIds = Array.from(
      new Set(
        Array.from(cleanLine.matchAll(/\b(H-\d{2,})\b/g)).map((m) => m[1]),
      ),
    );
    const isMarkdownHeading = /^\s*#{1,6}\s+/.test(rawLine);
    if (lineSegIds.length === 1 && segMap.has(lineSegIds[0])) {
      if (
        isMarkdownHeading ||
        (trimmedClean.length <= 80 && SEG_BLOCK_HEAD_RE.test(trimmedClean))
      ) {
        activeBlockSegId = lineSegIds[0];
      } else {
        activeBlockSegId = null;
      }
    } else if (lineSegIds.length > 1 || isMarkdownHeading) {
      activeBlockSegId = null;
    } else if (activeBlockSegId) {
      const isBulletRawLine = /^\s*[-*+•]\s+/.test(rawLine);
      if (isBulletRawLine || SEG_ATTR_LINE_RE.test(trimmedClean)) {
        const labelPrefix =
          trimmedClean.replace(/^[-*+•]\s+/, "").split(/[:：]/)[0] ?? "";
        const hasTradeIds = /\bT-\d{2,}\b/.test(trimmedClean);
        if (!SEG_NARRATIVE_LABEL_RE.test(labelPrefix)) {
          const checkDateAttr =
            SEG_DATE_ATTR_RE.test(labelPrefix) ||
            /\b(?:19|20)\d{2}-\d{2}-\d{2}\b/.test(trimmedClean);
          const checkRetAttr =
            SEG_RETURN_ATTR_RE.test(labelPrefix) &&
            !SEG_NON_RETURN_LABEL_RE.test(labelPrefix);
          verifySegmentSpan(
            activeBlockSegId,
            trimmedClean,
            checkDateAttr,
            checkRetAttr,
            hasTradeIds,
            true,
          );
        } else {
          verifySegmentSpan(
            activeBlockSegId,
            trimmedClean,
            false,
            false,
            hasTradeIds,
            true,
          );
        }
        continue;
      }
      activeBlockSegId = null;
    }

    const sentences = cleanLine
      .split(/(?<=[。；;!！?？])/)
      .filter((s) => s.trim().length > 0);
    for (const sentence of sentences) {
      const segMatches = Array.from(sentence.matchAll(/\b(H-\d{2,})\b/g));
      if (segMatches.length === 0) continue;
      for (let k = 0; k < segMatches.length; k++) {
        const m = segMatches[k];
        const segId = m[1];
        if (!segMap.has(segId)) continue;
        const startIdx = m.index ?? 0;
        const afterIdIdx = startIdx + m[0].length;
        const nextSegIdx =
          k + 1 < segMatches.length
            ? (segMatches[k + 1].index ?? sentence.length)
            : sentence.length;

        // Forward span: from H-NNN up to next H-NNN or any unrelated global KPI label
        let forwardSpan = sentence.slice(afterIdIdx, nextSegIdx);
        const kpiCut = GLOBAL_KPI_CUTOFF_RE.exec(forwardSpan);
        if (kpiCut && (kpiCut.index ?? 0) > 0) {
          forwardSpan = forwardSpan.slice(0, kpiCut.index);
        }
        verifySegmentSpan(segId, forwardSpan, true, true);

        // Immediate same-clause prefix right before H-NNN (only when no global KPI appears in that clause)
        const beforeText = sentence.slice(0, startIdx);
        const lastClauseSep = Math.max(
          beforeText.lastIndexOf("，"),
          beforeText.lastIndexOf(","),
          beforeText.lastIndexOf("；"),
          beforeText.lastIndexOf(";"),
          beforeText.lastIndexOf("："),
          beforeText.lastIndexOf(":"),
        );
        const prevSegEnd =
          k > 0
            ? (segMatches[k - 1].index ?? 0) + segMatches[k - 1][0].length
            : 0;
        const prefixStart = Math.max(lastClauseSep + 1, prevSegEnd);
        const prefixSpan = sentence.slice(prefixStart, startIdx);
        if (
          prefixSpan.trim().length > 0 &&
          !GLOBAL_KPI_CUTOFF_RE.test(prefixSpan)
        ) {
          verifySegmentSpan(segId, prefixSpan, true, true);
        }
      }
    }
  }

  for (const cite of citations) {
    if (cite.kind !== "segment" || !cite.verified) continue;
    const errs = segMismatches.get(cite.token);
    if (errs && errs.length > 0) {
      const seg = segMap.get(cite.token)!;
      cite.verified = false;
      cite.detail = `待复核: ${cite.token} ${errs.join("; ")} (ledger: ${seg.entryDate} -> ${seg.exitDate}, ${fmtPct(seg.returnPct)})`;
    }
  }

  const verifiedCitationCount = citations.filter((c) => c.verified).length;
  const unverifiedCitationCount = citations.filter((c) => !c.verified).length;
  const matchedMetrics = metricChecks.filter((m) => m.foundInReport).length;
  const mismatchedMetrics = metricChecks.filter((m) => m.mismatchDetail);

  const totalChecks = citations.length + metricChecks.length;
  const passedChecks = verifiedCitationCount + matchedMetrics;
  const scorePct =
    totalChecks > 0
      ? Math.round((passedChecks / totalChecks) * 1000) / 10
      : 100;
  const passed =
    unverifiedCitationCount === 0 &&
    unmatchedDates.length === 0 &&
    mismatchedMetrics.length === 0 &&
    verifiedCitationCount >= 3 &&
    matchedMetrics >= 3;

  const summary =
    unverifiedCitationCount === 0 && mismatchedMetrics.length === 0
      ? `Verified ${verifiedCitationCount}/${citations.length} ledger citations & dates and ${matchedMetrics}/${metricChecks.length} core KPIs (score ${scorePct}%).`
      : `Review needed (待复核): found ${unverifiedCitationCount} unverified or mismatched citation(s)/date(s) out of ${citations.length} and ${mismatchedMetrics.length} mismatched KPI claim(s); ${matchedMetrics}/${metricChecks.length} core KPIs matched (score ${scorePct}%).`;

  return {
    passed,
    verifiedCitationCount,
    unverifiedCitationCount,
    checkedDateCount: checkedDates.size,
    unmatchedDates,
    citations,
    metricChecks,
    scorePct,
    summary,
  };
}
