import type {
  BacktestResult,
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
  scanIds(/\bS-\d{2,}\b/g, "signal", (id) => {
    const s = sigMap.get(id);
    return s
      ? `${s.type} signal on ${s.date} (close=${s.close.toFixed(2)})`
      : null;
  });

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

  // Boundary- and sign-aware numeric metric check (prevents "+8.14%" or "18.14%" matching "-8.14%")
  const hasPercentMatch = (val: number, requireSign = false): boolean => {
    const pct = Math.abs(val * 100);
    const forms = new Set<string>([
      pct.toFixed(2).replace(".", "\\."),
      pct.toFixed(1).replace(".", "\\."),
    ]);
    if (Math.abs(pct - Math.round(pct)) < 1e-4) {
      forms.add(String(Math.round(pct)));
    }
    const numPart = `(?:${[...forms].join("|")})%`;
    if (requireSign && val < 0) {
      const explicitNeg = new RegExp(`(?<![\\d.])-\\s*${numPart}`);
      if (explicitNeg.test(markdown)) return true;
      const cueNeg = new RegExp(
        `(?:回撤|亏损|跌幅|下降|drawdown|loss)[^\\n]{0,16}(?<![\\d.+])${numPart}`,
        "i",
      );
      return cueNeg.test(markdown);
    }
    if (requireSign && val > 0) {
      const explicitNonNeg = new RegExp(`(?<![\\d.-])\\+?\\s*${numPart}`);
      return explicitNonNeg.test(markdown);
    }
    const bare = new RegExp(`(?<![\\d.])${numPart}`);
    return bare.test(markdown);
  };

  const metricChecks: TraceabilityMetricCheck[] = [
    {
      label: "Strategy Cumulative Return",
      expected: fmtPct(bt.strategy.cumulativeReturn),
      foundInReport: hasPercentMatch(bt.strategy.cumulativeReturn, true),
    },
    {
      label: "Strategy Max Drawdown",
      expected: fmtPctAbs(bt.strategy.maxDrawdown),
      foundInReport: hasPercentMatch(bt.strategy.maxDrawdown, true),
    },
    {
      label: "Benchmark Cumulative Return",
      expected: fmtPct(bt.benchmark.cumulativeReturn),
      foundInReport: hasPercentMatch(bt.benchmark.cumulativeReturn, true),
    },
    {
      label: "Positive Holding-Segment Ratio",
      expected: `${(bt.extra.positiveSegmentRatio * 100).toFixed(1)}%`,
      foundInReport: hasPercentMatch(bt.extra.positiveSegmentRatio, false),
    },
    {
      label: "Max Drawdown Trough Date",
      expected: bt.strategy.maxDrawdownTroughDate,
      foundInReport: markdown.includes(bt.strategy.maxDrawdownTroughDate),
    },
  ];

  const verifiedCitationCount = citations.filter((c) => c.verified).length;
  const unverifiedCitationCount = citations.filter((c) => !c.verified).length;
  const matchedMetrics = metricChecks.filter((m) => m.foundInReport).length;

  const totalChecks = citations.length + metricChecks.length;
  const passedChecks = verifiedCitationCount + matchedMetrics;
  const scorePct =
    totalChecks > 0
      ? Math.round((passedChecks / totalChecks) * 1000) / 10
      : 100;
  const passed =
    unverifiedCitationCount === 0 &&
    unmatchedDates.length === 0 &&
    verifiedCitationCount >= 3 &&
    matchedMetrics >= 3;

  const summary =
    unverifiedCitationCount === 0
      ? `Verified ${verifiedCitationCount}/${citations.length} ledger citations & dates and ${matchedMetrics}/${metricChecks.length} core KPIs (score ${scorePct}%).`
      : `Review needed (待复核): found ${unverifiedCitationCount} unverified or mismatched citation(s)/date(s) out of ${citations.length}; ${matchedMetrics}/${metricChecks.length} core KPIs matched (score ${scorePct}%).`;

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
