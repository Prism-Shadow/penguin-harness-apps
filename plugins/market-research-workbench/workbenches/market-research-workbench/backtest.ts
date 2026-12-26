/// <reference path="./node-builtins.d.ts" />
import { randomUUID } from "node:crypto";
import type {
  AnnualBreakdownRow,
  BacktestResult,
  EquityPoint,
  HoldingSegment,
  KlinePoint,
  LookaheadAudit,
  MarketDataset,
  OhlcvBar,
  PerformanceMetrics,
  SignalEvent,
  StrategyConfig,
  TradeFill,
} from "./types.js";

const TRADING_DAYS_PER_YEAR = 252;

function round(value: number, digits = 6): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

export function normalizeStrategyConfig(
  raw: Partial<StrategyConfig>,
): StrategyConfig {
  const ruleType =
    raw.ruleType === "ma_rsi_filter" || raw.ruleType === "bollinger_reversion"
      ? raw.ruleType
      : "dual_ma";
  const maType = raw.maType === "ema" ? "ema" : "sma";
  const executionTiming =
    raw.executionTiming === "t1_open" ? "t1_open" : "t1_close";

  const clampInt = (
    v: unknown,
    def: number,
    min: number,
    max: number,
  ): number => {
    if (v === undefined || v === null || v === "" || typeof v === "boolean") {
      return def;
    }
    const n = typeof v === "number" ? v : Number(v);
    if (!Number.isFinite(n)) return def;
    return Math.min(max, Math.max(min, Math.round(n)));
  };
  const clampNum = (
    v: unknown,
    def: number,
    min: number,
    max: number,
  ): number => {
    if (v === undefined || v === null || v === "" || typeof v === "boolean") {
      return def;
    }
    const n = typeof v === "number" ? v : Number(v);
    if (!Number.isFinite(n)) return def;
    return Math.min(max, Math.max(min, n));
  };

  let shortPeriod = clampInt(raw.shortPeriod, 20, 2, 250);
  let longPeriod = clampInt(raw.longPeriod, 60, 3, 500);
  if (shortPeriod >= longPeriod) {
    longPeriod = Math.min(500, shortPeriod + 1);
    if (shortPeriod >= longPeriod) {
      shortPeriod = Math.max(2, longPeriod - 1);
    }
  }

  const cleanDate = (v: unknown): string => {
    if (typeof v !== "string") return "";
    const trimmed = v.trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? trimmed : "";
  };

  return {
    ruleType,
    maType,
    shortPeriod,
    longPeriod,
    rsiPeriod: clampInt(raw.rsiPeriod, 14, 2, 100),
    rsiMaxEntry: clampNum(raw.rsiMaxEntry, 70, 30, 95),
    bbPeriod: clampInt(raw.bbPeriod, 20, 5, 200),
    bbStdDev: clampNum(raw.bbStdDev, 2, 0.5, 4),
    executionTiming,
    startDate: cleanDate(raw.startDate),
    endDate: cleanDate(raw.endDate),
    initialCapital: clampNum(raw.initialCapital, 100000, 1000, 1e11),
    commissionBps: clampNum(raw.commissionBps, 0, 0, 200),
    slippageBps: clampNum(raw.slippageBps, 0, 0, 200),
    riskFreeRate: clampNum(raw.riskFreeRate, 0, -0.05, 0.2),
  };
}

// Strictly causal SMA: uses ONLY closes[i - period + 1 .. i].
function computeSma(closes: number[], period: number): Array<number | null> {
  const out: Array<number | null> = new Array(closes.length).fill(null);
  let sum = 0;
  for (let i = 0; i < closes.length; i++) {
    sum += closes[i];
    if (i >= period) sum -= closes[i - period];
    if (i >= period - 1) out[i] = sum / period;
  }
  return out;
}

// Strictly causal EMA: seeds with SMA on bar (period - 1), then updates forward.
function computeEma(closes: number[], period: number): Array<number | null> {
  const out: Array<number | null> = new Array(closes.length).fill(null);
  if (closes.length < period) return out;
  const k = 2 / (period + 1);
  let sum = 0;
  for (let i = 0; i < period; i++) sum += closes[i];
  let ema = sum / period;
  out[period - 1] = ema;
  for (let i = period; i < closes.length; i++) {
    ema = closes[i] * k + ema * (1 - k);
    out[i] = ema;
  }
  return out;
}

// Strictly causal Wilder RSI using ONLY closes[0..i].
function computeRsi(closes: number[], period: number): Array<number | null> {
  const out: Array<number | null> = new Array(closes.length).fill(null);
  if (closes.length <= period) return out;
  let gainSum = 0;
  let lossSum = 0;
  for (let i = 1; i <= period; i++) {
    const delta = closes[i] - closes[i - 1];
    if (delta >= 0) gainSum += delta;
    else lossSum += -delta;
  }
  let avgGain = gainSum / period;
  let avgLoss = lossSum / period;
  out[period] =
    avgLoss === 0
      ? avgGain === 0
        ? 50
        : 100
      : 100 - 100 / (1 + avgGain / avgLoss);
  for (let i = period + 1; i < closes.length; i++) {
    const delta = closes[i] - closes[i - 1];
    const gain = delta > 0 ? delta : 0;
    const loss = delta < 0 ? -delta : 0;
    avgGain = (avgGain * (period - 1) + gain) / period;
    avgLoss = (avgLoss * (period - 1) + loss) / period;
    out[i] =
      avgLoss === 0
        ? avgGain === 0
          ? 50
          : 100
        : 100 - 100 / (1 + avgGain / avgLoss);
  }
  return out;
}

// Strictly causal Bollinger Bands using ONLY closes[i - period + 1 .. i].
function computeBollinger(
  closes: number[],
  period: number,
  stdMult: number,
): {
  mid: Array<number | null>;
  upper: Array<number | null>;
  lower: Array<number | null>;
} {
  const mid = computeSma(closes, period);
  const upper: Array<number | null> = new Array(closes.length).fill(null);
  const lower: Array<number | null> = new Array(closes.length).fill(null);
  for (let i = period - 1; i < closes.length; i++) {
    const mean = mid[i]!;
    let sq = 0;
    for (let j = i - period + 1; j <= i; j++) {
      const diff = closes[j] - mean;
      sq += diff * diff;
    }
    const sd = Math.sqrt(sq / period);
    upper[i] = mean + stdMult * sd;
    lower[i] = mean - stdMult * sd;
  }
  return { mid, upper, lower };
}

function computePerformanceMetrics(
  dates: string[],
  navs: number[],
  initialCapital: number,
  riskFreeRate: number,
): PerformanceMetrics {
  const n = navs.length;
  const finalNav = n > 0 ? navs[n - 1] : 1;
  const finalEquity = finalNav * initialCapital;
  const cumulativeReturn = finalNav - 1;
  const years = Math.max(
    Math.max(1, n - 1) / TRADING_DAYS_PER_YEAR,
    1 / TRADING_DAYS_PER_YEAR,
  );
  const annualizedReturn = finalNav > 0 ? finalNav ** (1 / years) - 1 : -1;

  const dailyReturns: number[] = [];
  for (let i = 1; i < n; i++) {
    if (navs[i - 1] > 0) {
      dailyReturns.push(navs[i] / navs[i - 1] - 1);
    }
  }
  let annualizedVolatility = 0;
  let sharpeRatio = 0;
  if (dailyReturns.length > 1) {
    const mean = dailyReturns.reduce((a, b) => a + b, 0) / dailyReturns.length;
    const variance =
      dailyReturns.reduce((acc, r) => acc + (r - mean) ** 2, 0) /
      (dailyReturns.length - 1);
    const dailyVol = Math.sqrt(variance);
    annualizedVolatility = dailyVol * Math.sqrt(TRADING_DAYS_PER_YEAR);
    const rfDaily = riskFreeRate / TRADING_DAYS_PER_YEAR;
    sharpeRatio =
      dailyVol > 1e-12
        ? ((mean - rfDaily) / dailyVol) * Math.sqrt(TRADING_DAYS_PER_YEAR)
        : 0;
  }

  let peakNav = navs[0] ?? 1;
  let peakDate = dates[0] ?? "";
  let maxDd = 0;
  let maxDdPeakDate = peakDate;
  let maxDdPeakNav = peakNav;
  let maxDdTroughDate = peakDate;
  let maxDdTroughNav = peakNav;
  let maxDdTroughIdx = 0;

  for (let i = 0; i < n; i++) {
    if (navs[i] >= peakNav) {
      peakNav = navs[i];
      peakDate = dates[i];
    }
    const dd = peakNav > 0 ? navs[i] / peakNav - 1 : 0;
    if (dd < maxDd) {
      maxDd = dd;
      maxDdPeakDate = peakDate;
      maxDdPeakNav = peakNav;
      maxDdTroughDate = dates[i];
      maxDdTroughNav = navs[i];
      maxDdTroughIdx = i;
    }
  }

  let recoveryDate: string | null = null;
  if (maxDd < 0) {
    for (let i = maxDdTroughIdx + 1; i < n; i++) {
      if (navs[i] >= maxDdPeakNav - 1e-12) {
        recoveryDate = dates[i];
        break;
      }
    }
  }

  const calmarRatio =
    Math.abs(maxDd) > 1e-9 ? annualizedReturn / Math.abs(maxDd) : 0;

  return {
    finalEquity: round(finalEquity, 2),
    finalNav: round(finalNav, 6),
    cumulativeReturn: round(cumulativeReturn, 6),
    annualizedReturn: round(annualizedReturn, 6),
    annualizedVolatility: round(annualizedVolatility, 6),
    sharpeRatio: round(sharpeRatio, 4),
    calmarRatio: round(calmarRatio, 4),
    maxDrawdown: round(maxDd, 6),
    maxDrawdownPeakDate: maxDdPeakDate,
    maxDrawdownPeakNav: round(maxDdPeakNav, 6),
    maxDrawdownTroughDate: maxDdTroughDate,
    maxDrawdownTroughNav: round(maxDdTroughNav, 6),
    maxDrawdownRecoveryDate: recoveryDate,
  };
}

export function verifyZeroLookahead(
  bars: OhlcvBar[],
  trades: TradeFill[],
  pendingSignal: SignalEvent | null,
  effectiveCutoffDate?: string,
): LookaheadAudit {
  const violations: string[] = [];
  const cutoffBound =
    effectiveCutoffDate && /^\d{4}-\d{2}-\d{2}$/.test(effectiveCutoffDate)
      ? effectiveCutoffDate
      : bars.length > 0
        ? bars[bars.length - 1].date
        : null;

  if (cutoffBound) {
    for (const b of bars) {
      if (b.date > cutoffBound) {
        violations.push(
          `Bar on ${b.date} exceeds effective cutoffDate (${cutoffBound}).`,
        );
      }
    }
  }

  for (const t of trades) {
    if (cutoffBound && t.signalDate > cutoffBound) {
      violations.push(
        `${t.id}: signalDate (${t.signalDate}) exceeds effective cutoffDate (${cutoffBound}).`,
      );
    }
    if (cutoffBound && t.fillDate > cutoffBound) {
      violations.push(
        `${t.id}: fillDate (${t.fillDate}) exceeds effective cutoffDate (${cutoffBound}).`,
      );
    }
    if (t.fillIndex !== t.signalIndex + 1) {
      violations.push(
        `${t.id}: fillIndex (${t.fillIndex}) != signalIndex + 1 (${t.signalIndex + 1}).`,
      );
    }
    if (t.fillDate <= t.signalDate) {
      violations.push(
        `${t.id}: fillDate (${t.fillDate}) <= signalDate (${t.signalDate}).`,
      );
    }
    const sigBar = bars[t.signalIndex];
    if (!sigBar || sigBar.date !== t.signalDate) {
      violations.push(
        `${t.id}: signalDate (${t.signalDate}) does not match bar[${t.signalIndex}].`,
      );
    }
    const bar = bars[t.fillIndex];
    if (!bar || bar.date !== t.fillDate) {
      violations.push(
        `${t.id}: fillDate (${t.fillDate}) does not match bar[${t.fillIndex}].`,
      );
    } else {
      const expectedRaw = t.fillBasis === "T+1 Open" ? bar.open : bar.close;
      if (Math.abs(t.rawPrice - round(expectedRaw, 6)) > 1e-6) {
        violations.push(
          `${t.id}: rawPrice (${t.rawPrice}) != bar[${t.fillDate}] ${t.fillBasis} (${expectedRaw}).`,
        );
      }
    }
  }
  if (cutoffBound && pendingSignal && pendingSignal.date > cutoffBound) {
    violations.push(
      `${pendingSignal.id}: pending signal date (${pendingSignal.date}) exceeds effective cutoffDate (${cutoffBound}).`,
    );
  }
  const passed = violations.length === 0;
  const pendingNote = pendingSignal
    ? ` 1 end-of-sample signal (${pendingSignal.id} on ${pendingSignal.date}) left unfilled as pending next session.`
    : "";
  const cutoffNote = cutoffBound ? ` (bounded at <= ${cutoffBound})` : "";
  return {
    passed,
    checkedFills: trades.length,
    pendingSignalCount: pendingSignal ? 1 : 0,
    violations,
    statement: passed
      ? `Verified zero lookahead across all ${trades.length} simulated fill(s)${cutoffNote}: every execution occurred strictly at T+1 after signal confirmation.${pendingNote}`
      : `Lookahead violation(s) detected: ${violations.join("; ")}`,
  };
}

export function runBacktest(
  dataset: MarketDataset,
  rawConfig: Partial<StrategyConfig>,
): BacktestResult {
  const config = normalizeStrategyConfig(rawConfig);
  const rawCutoff =
    typeof dataset.cutoffDate === "string" ? dataset.cutoffDate.trim() : "";
  const declaredCutoff = /^\d{4}-\d{2}-\d{2}$/.test(rawCutoff) ? rawCutoff : "";
  const effectiveUpperDate =
    config.endDate && declaredCutoff
      ? config.endDate <= declaredCutoff
        ? config.endDate
        : declaredCutoff
      : config.endDate || declaredCutoff;

  if (
    config.startDate &&
    config.endDate &&
    config.startDate >= config.endDate
  ) {
    throw new Error(
      `startDate (${config.startDate}) must be earlier than endDate (${config.endDate}).`,
    );
  }
  if (
    config.startDate &&
    effectiveUpperDate &&
    config.startDate >= effectiveUpperDate
  ) {
    throw new Error(
      `startDate (${config.startDate}) must be earlier than effective cutoff/end date (${effectiveUpperDate}).`,
    );
  }

  const sortedBars = [...dataset.bars].sort((a, b) =>
    a.date.localeCompare(b.date),
  );
  // Truncate bars strictly at the effective cutoff/end date BEFORE computing indicators,
  // signals, or trades so no post-cutoff data can ever leak into backtest fills.
  const allBars = effectiveUpperDate
    ? sortedBars.filter((b) => b.date <= effectiveUpperDate)
    : sortedBars;

  if (allBars.length === 0) {
    throw new Error(
      `No bars exist on or before effective end/cutoff date ${effectiveUpperDate}.`,
    );
  }

  const minRequired =
    config.ruleType === "bollinger_reversion"
      ? config.bbPeriod + 2
      : Math.max(config.longPeriod, config.rsiPeriod) + 2;

  if (allBars.length < minRequired) {
    throw new Error(
      `Dataset has ${allBars.length} bars on or before ${effectiveUpperDate || "end"}, fewer than required minimum ${minRequired} for current indicator periods.`,
    );
  }

  // Compute indicators on the full chronological prefix first (strictly causal)
  // so selecting an inner startDate still has accurate warm-up moving averages.
  const allCloses = allBars.map((b) => b.close);
  const maFn = config.maType === "ema" ? computeEma : computeSma;
  const allShortMa = maFn(allCloses, config.shortPeriod);
  const allLongMa = maFn(allCloses, config.longPeriod);
  const allRsi = computeRsi(allCloses, config.rsiPeriod);
  const allBb = computeBollinger(allCloses, config.bbPeriod, config.bbStdDev);

  // Determine evaluation slice [evalStart, evalEnd] (already bounded <= effectiveUpperDate)
  const endIdx = allBars.length - 1;

  const firstIndicatorReadyIdx =
    config.ruleType === "bollinger_reversion"
      ? config.bbPeriod - 1
      : config.ruleType === "ma_rsi_filter"
        ? Math.max(config.longPeriod - 1, config.rsiPeriod)
        : config.longPeriod - 1;

  let startIdx = firstIndicatorReadyIdx;
  if (config.startDate) {
    let found = -1;
    for (let i = 0; i <= endIdx; i++) {
      if (allBars[i].date >= config.startDate) {
        found = i;
        break;
      }
    }
    if (found < 0) {
      throw new Error(
        `No bars exist in range [${config.startDate}, ${config.endDate || allBars[endIdx].date}].`,
      );
    }
    startIdx = Math.max(found, firstIndicatorReadyIdx);
  }

  if (endIdx - startIdx < 5) {
    throw new Error(
      `Selected backtest window has only ${endIdx - startIdx + 1} usable trading days after indicator warm-up (need at least 6).`,
    );
  }

  const evalBars = allBars.slice(startIdx, endIdx + 1);
  const evalShortMa = allShortMa.slice(startIdx, endIdx + 1);
  const evalLongMa = allLongMa.slice(startIdx, endIdx + 1);
  const evalRsi = allRsi.slice(startIdx, endIdx + 1);
  const evalUpper = allBb.upper.slice(startIdx, endIdx + 1);
  const evalLower = allBb.lower.slice(startIdx, endIdx + 1);
  const n = evalBars.length;

  // Stage 1: Generate causal signals strictly using bar[i] close & indicators[i].
  // Day 0 of evaluation window establishes the initial regime (DSH Ch10 day-60 rule).
  const signals: SignalEvent[] = [];
  let prevRegime: -1 | 0 | 1 = 0;
  let signalCounter = 0;

  const evalRegime = (i: number, fallback: -1 | 0 | 1): -1 | 0 | 1 => {
    const s = evalShortMa[i];
    const l = evalLongMa[i];
    if (s === null || l === null) return fallback;
    if (s > l) return 1;
    if (s < l) return -1;
    return fallback; // DSH Ch10 tie rule: equality retains prior regime
  };

  if (config.ruleType === "dual_ma" || config.ruleType === "ma_rsi_filter") {
    prevRegime = evalRegime(0, 0);
    let inSignalLong = false;
    for (let i = 1; i < n; i++) {
      const cur = evalRegime(i, prevRegime);
      const bar = evalBars[i];
      const s = evalShortMa[i];
      const l = evalLongMa[i];
      const rsi = evalRsi[i];
      if (prevRegime !== 0 && cur !== prevRegime) {
        if (cur === 1 && !inSignalLong) {
          if (
            config.ruleType === "ma_rsi_filter" &&
            rsi !== null &&
            rsi > config.rsiMaxEntry
          ) {
            prevRegime = cur;
            continue;
          }
          signalCounter++;
          inSignalLong = true;
          signals.push({
            id: `S-${String(signalCounter).padStart(3, "0")}`,
            index: i,
            date: bar.date,
            type: "BUY",
            close: bar.close,
            shortMa: s !== null ? round(s, 4) : null,
            longMa: l !== null ? round(l, 4) : null,
            rsi: rsi !== null ? round(rsi, 2) : null,
            reason:
              config.ruleType === "ma_rsi_filter"
                ? `${config.maType.toUpperCase()}${config.shortPeriod} crossed above ${config.maType.toUpperCase()}${config.longPeriod} with RSI(${config.rsiPeriod})=${rsi?.toFixed(1) ?? "-"} <= ${config.rsiMaxEntry}`
                : `${config.maType.toUpperCase()}${config.shortPeriod} (${s?.toFixed(2)}) crossed above ${config.maType.toUpperCase()}${config.longPeriod} (${l?.toFixed(2)})`,
          });
        } else if (cur === -1 && inSignalLong) {
          signalCounter++;
          inSignalLong = false;
          signals.push({
            id: `S-${String(signalCounter).padStart(3, "0")}`,
            index: i,
            date: bar.date,
            type: "SELL",
            close: bar.close,
            shortMa: s !== null ? round(s, 4) : null,
            longMa: l !== null ? round(l, 4) : null,
            rsi: rsi !== null ? round(rsi, 2) : null,
            reason: `${config.maType.toUpperCase()}${config.shortPeriod} (${s?.toFixed(2)}) crossed below ${config.maType.toUpperCase()}${config.longPeriod} (${l?.toFixed(2)})`,
          });
        }
      }
      prevRegime = cur;
    }
  } else {
    // bollinger_reversion: BUY when close crosses below lower band; SELL when close crosses above middle band
    let bbState: "LONG_SIGNAL" | "FLAT_SIGNAL" = "FLAT_SIGNAL";
    for (let i = 0; i < n; i++) {
      const bar = evalBars[i];
      const lower = evalLower[i];
      const mid = allBb.mid[startIdx + i];
      const upper = evalUpper[i];
      if (lower === null || mid === null || upper === null) continue;
      if (bbState === "FLAT_SIGNAL" && bar.close < lower) {
        signalCounter++;
        bbState = "LONG_SIGNAL";
        signals.push({
          id: `S-${String(signalCounter).padStart(3, "0")}`,
          index: i,
          date: bar.date,
          type: "BUY",
          close: bar.close,
          shortMa: round(mid, 4),
          longMa: round(lower, 4),
          rsi: evalRsi[i] !== null ? round(evalRsi[i]!, 2) : null,
          reason: `Close (${bar.close.toFixed(2)}) broke below lower Bollinger(${config.bbPeriod}, ${config.bbStdDev}σ) band (${lower.toFixed(2)})`,
        });
      } else if (bbState === "LONG_SIGNAL" && bar.close >= mid) {
        signalCounter++;
        bbState = "FLAT_SIGNAL";
        signals.push({
          id: `S-${String(signalCounter).padStart(3, "0")}`,
          index: i,
          date: bar.date,
          type: "SELL",
          close: bar.close,
          shortMa: round(mid, 4),
          longMa: round(upper, 4),
          rsi: evalRsi[i] !== null ? round(evalRsi[i]!, 2) : null,
          reason: `Close (${bar.close.toFixed(2)}) reverted above middle Bollinger(${config.bbPeriod}) band (${mid.toFixed(2)})`,
        });
      }
    }
    prevRegime = bbState === "LONG_SIGNAL" ? 1 : 0;
  }

  // Index signals by bar index for deterministic T+1 execution loop
  const signalByBar = new Map<number, SignalEvent>();
  for (const sig of signals) signalByBar.set(sig.index, sig);

  // Stage 2: Strict lookahead-free T+1 portfolio simulation
  const costRate = (config.commissionBps + config.slippageBps) / 10000;
  const costBpsTotal = config.commissionBps + config.slippageBps;
  const fillBasis =
    config.executionTiming === "t1_open" ? "T+1 Open" : "T+1 Close";

  let cash = config.initialCapital;
  let shares = 0;
  let totalTransactionCost = 0;
  let tradeCounter = 0;
  let segmentCounter = 0;

  const trades: TradeFill[] = [];
  const fillByBar = new Map<number, "BUY" | "SELL">();
  const segments: HoldingSegment[] = [];
  let activeSeg: {
    entryTradeId: string;
    entrySignalDate: string;
    entryDate: string;
    entryIndex: number;
    entryPrice: number;
    peakPrice: number;
    maxDd: number;
  } | null = null;

  let pendingSignal: SignalEvent | null = null;
  let queuedSignal: SignalEvent | null = null;

  const benchmarkBaseClose = evalBars[0].close;
  const strategyNavs: number[] = [];
  const benchmarkNavs: number[] = [];
  const evalDates: string[] = [];
  const equitySeries: EquityPoint[] = [];
  let investedDays = 0;

  let stratPeakNav = 1;
  let benchPeakNav = 1;

  for (let i = 0; i < n; i++) {
    const bar = evalBars[i];
    const sharesAtDayStart = shares;
    let enteredAtOpen = false;

    // If a signal was confirmed on bar (i - 1) and execution is T+1 Open, fill at bar.open BEFORE close valuation.
    if (queuedSignal && config.executionTiming === "t1_open") {
      const sig = queuedSignal;
      queuedSignal = null;
      if (sig.type === "BUY" && shares === 0) {
        const rawPrice = bar.open;
        const netPrice = rawPrice * (1 + costRate);
        const boughtShares = cash / netPrice;
        const costAmt = boughtShares * (netPrice - rawPrice);
        totalTransactionCost += costAmt;
        shares = boughtShares;
        cash = 0;
        enteredAtOpen = true;
        tradeCounter++;
        const eqMark = shares * bar.close;
        const tid = `T-${String(tradeCounter).padStart(3, "0")}`;
        trades.push({
          id: tid,
          signalId: sig.id,
          signalIndex: sig.index,
          signalDate: sig.date,
          fillIndex: i,
          fillDate: bar.date,
          side: "BUY",
          fillBasis,
          rawPrice: round(rawPrice, 6),
          costBps: round(costBpsTotal, 2),
          netPrice: round(netPrice, 6),
          shares: round(shares, 6),
          costAmount: round(costAmt, 2),
          equityAfter: round(eqMark, 2),
          lookaheadVerified: i > sig.index,
        });
        fillByBar.set(i, "BUY");
        activeSeg = {
          entryTradeId: tid,
          entrySignalDate: sig.date,
          entryDate: bar.date,
          entryIndex: i,
          entryPrice: netPrice,
          peakPrice: Math.max(netPrice, bar.close),
          maxDd: Math.min(0, bar.close / netPrice - 1),
        };
      } else if (sig.type === "SELL" && shares > 0) {
        const rawPrice = bar.open;
        const netPrice = rawPrice * (1 - costRate);
        const grossProceeds = shares * rawPrice;
        const netProceeds = shares * netPrice;
        const costAmt = grossProceeds - netProceeds;
        totalTransactionCost += costAmt;
        const soldShares = shares;
        cash = netProceeds;
        shares = 0;
        tradeCounter++;
        const tid = `T-${String(tradeCounter).padStart(3, "0")}`;
        trades.push({
          id: tid,
          signalId: sig.id,
          signalIndex: sig.index,
          signalDate: sig.date,
          fillIndex: i,
          fillDate: bar.date,
          side: "SELL",
          fillBasis,
          rawPrice: round(rawPrice, 6),
          costBps: round(costBpsTotal, 2),
          netPrice: round(netPrice, 6),
          shares: round(soldShares, 6),
          costAmount: round(costAmt, 2),
          equityAfter: round(cash, 2),
          lookaheadVerified: i > sig.index,
        });
        fillByBar.set(i, "SELL");
        if (activeSeg) {
          segmentCounter++;
          const ret = netPrice / activeSeg.entryPrice - 1;
          const exitDd =
            activeSeg.peakPrice > 0 ? netPrice / activeSeg.peakPrice - 1 : 0;
          segments.push({
            id: `H-${String(segmentCounter).padStart(3, "0")}`,
            entryTradeId: activeSeg.entryTradeId,
            exitTradeId: tid,
            entrySignalDate: activeSeg.entrySignalDate,
            entryDate: activeSeg.entryDate,
            entryPrice: round(activeSeg.entryPrice, 4),
            exitSignalDate: sig.date,
            exitDate: bar.date,
            exitPrice: round(netPrice, 4),
            returnPct: round(ret, 6),
            holdingDays: Math.max(1, i - activeSeg.entryIndex),
            maxDrawdownInSegment: round(Math.min(activeSeg.maxDd, exitDd), 6),
            status: "closed",
          });
          activeSeg = null;
        }
      }
    }

    // If execution is T+1 Close, mark-to-market reflects holding through bar.close, then execute at bar.close.
    if (queuedSignal && config.executionTiming === "t1_close") {
      const sig = queuedSignal;
      queuedSignal = null;
      if (sig.type === "BUY" && shares === 0) {
        const rawPrice = bar.close;
        const netPrice = rawPrice * (1 + costRate);
        const boughtShares = cash / netPrice;
        const costAmt = boughtShares * (netPrice - rawPrice);
        totalTransactionCost += costAmt;
        shares = boughtShares;
        cash = 0;
        tradeCounter++;
        const tid = `T-${String(tradeCounter).padStart(3, "0")}`;
        trades.push({
          id: tid,
          signalId: sig.id,
          signalIndex: sig.index,
          signalDate: sig.date,
          fillIndex: i,
          fillDate: bar.date,
          side: "BUY",
          fillBasis,
          rawPrice: round(rawPrice, 6),
          costBps: round(costBpsTotal, 2),
          netPrice: round(netPrice, 6),
          shares: round(shares, 6),
          costAmount: round(costAmt, 2),
          equityAfter: round(shares * bar.close, 2),
          lookaheadVerified: i > sig.index,
        });
        fillByBar.set(i, "BUY");
        activeSeg = {
          entryTradeId: tid,
          entrySignalDate: sig.date,
          entryDate: bar.date,
          entryIndex: i,
          entryPrice: netPrice,
          peakPrice: bar.close,
          maxDd: 0,
        };
      } else if (sig.type === "SELL" && shares > 0) {
        const rawPrice = bar.close;
        const netPrice = rawPrice * (1 - costRate);
        const grossProceeds = shares * rawPrice;
        const netProceeds = shares * netPrice;
        const costAmt = grossProceeds - netProceeds;
        totalTransactionCost += costAmt;
        const soldShares = shares;
        cash = netProceeds;
        shares = 0;
        tradeCounter++;
        const tid = `T-${String(tradeCounter).padStart(3, "0")}`;
        trades.push({
          id: tid,
          signalId: sig.id,
          signalIndex: sig.index,
          signalDate: sig.date,
          fillIndex: i,
          fillDate: bar.date,
          side: "SELL",
          fillBasis,
          rawPrice: round(rawPrice, 6),
          costBps: round(costBpsTotal, 2),
          netPrice: round(netPrice, 6),
          shares: round(soldShares, 6),
          costAmount: round(costAmt, 2),
          equityAfter: round(cash, 2),
          lookaheadVerified: i > sig.index,
        });
        fillByBar.set(i, "SELL");
        if (activeSeg) {
          segmentCounter++;
          const ret = netPrice / activeSeg.entryPrice - 1;
          const exitDd =
            activeSeg.peakPrice > 0 ? netPrice / activeSeg.peakPrice - 1 : 0;
          segments.push({
            id: `H-${String(segmentCounter).padStart(3, "0")}`,
            entryTradeId: activeSeg.entryTradeId,
            exitTradeId: tid,
            entrySignalDate: activeSeg.entrySignalDate,
            entryDate: activeSeg.entryDate,
            entryPrice: round(activeSeg.entryPrice, 4),
            exitSignalDate: sig.date,
            exitDate: bar.date,
            exitPrice: round(netPrice, 4),
            returnPct: round(ret, 6),
            holdingDays: Math.max(1, i - activeSeg.entryIndex),
            maxDrawdownInSegment: round(Math.min(activeSeg.maxDd, exitDd), 6),
            status: "closed",
          });
          activeSeg = null;
        }
      }
    }

    // Track intra-segment peak/drawdown while holding
    if (activeSeg && shares > 0) {
      if (bar.close > activeSeg.peakPrice) activeSeg.peakPrice = bar.close;
      const curDd = bar.close / activeSeg.peakPrice - 1;
      if (curDd < activeSeg.maxDd) activeSeg.maxDd = curDd;
    }

    // Market-risk exposure on bar i: held entering bar i or entered at bar i open
    const exposedOnBar: 0 | 1 = sharesAtDayStart > 0 || enteredAtOpen ? 1 : 0;
    if (exposedOnBar === 1) investedDays++;
    const pos: 0 | 1 = shares > 0 ? 1 : 0;

    const strategyEquity = cash + shares * bar.close;
    const strategyNav = strategyEquity / config.initialCapital;
    const benchmarkNav = bar.close / benchmarkBaseClose;
    const benchmarkEquity = benchmarkNav * config.initialCapital;

    if (strategyNav > stratPeakNav) stratPeakNav = strategyNav;
    if (benchmarkNav > benchPeakNav) benchPeakNav = benchmarkNav;
    const stratDd = stratPeakNav > 0 ? strategyNav / stratPeakNav - 1 : 0;
    const benchDd = benchPeakNav > 0 ? benchmarkNav / benchPeakNav - 1 : 0;

    evalDates.push(bar.date);
    strategyNavs.push(strategyNav);
    benchmarkNavs.push(benchmarkNav);
    equitySeries.push({
      date: bar.date,
      strategyNav: round(strategyNav, 6),
      benchmarkNav: round(benchmarkNav, 6),
      strategyEquity: round(strategyEquity, 2),
      benchmarkEquity: round(benchmarkEquity, 2),
      strategyDrawdown: round(stratDd, 6),
      benchmarkDrawdown: round(benchDd, 6),
      position: pos,
    });

    // After bar[i] closes, check if bar[i] confirmed a new signal for bar[i + 1].
    const todaySignal = signalByBar.get(i);
    if (todaySignal) {
      if (i + 1 < n) {
        queuedSignal = todaySignal;
      } else {
        pendingSignal = todaySignal;
      }
    }
  }

  // Record open mark-to-market holding segment if still invested at cutoffDate (consistent with strategyEquity MTM)
  if (activeSeg && shares > 0) {
    const lastBar = evalBars[n - 1];
    segmentCounter++;
    const mtmPrice = lastBar.close;
    const ret = mtmPrice / activeSeg.entryPrice - 1;
    segments.push({
      id: `H-${String(segmentCounter).padStart(3, "0")}`,
      entryTradeId: activeSeg.entryTradeId,
      exitTradeId: null,
      entrySignalDate: activeSeg.entrySignalDate,
      entryDate: activeSeg.entryDate,
      entryPrice: round(activeSeg.entryPrice, 6),
      exitSignalDate: null,
      exitDate: lastBar.date,
      exitPrice: round(mtmPrice, 6),
      returnPct: round(ret, 6),
      holdingDays: Math.max(1, n - 1 - activeSeg.entryIndex),
      maxDrawdownInSegment: round(activeSeg.maxDd, 6),
      status: "open_mtm",
    });
  }

  const closedSegments = segments.filter((s) => s.status === "closed");
  const openSegments = segments.filter((s) => s.status === "open_mtm");
  const positiveClosed = closedSegments.filter((s) => s.returnPct > 0);
  const positiveRatio =
    closedSegments.length > 0
      ? positiveClosed.length / closedSegments.length
      : 0;
  const avgSegRet =
    closedSegments.length > 0
      ? closedSegments.reduce((a, s) => a + s.returnPct, 0) /
        closedSegments.length
      : 0;
  const avgHoldDays =
    closedSegments.length > 0
      ? closedSegments.reduce((a, s) => a + s.holdingDays, 0) /
        closedSegments.length
      : 0;

  const sortedByRet = [...closedSegments].sort(
    (a, b) => a.returnPct - b.returnPct,
  );
  const worstThreeSegments = sortedByRet.slice(0, 3);
  const bestThreeSegments = sortedByRet.slice(-3).reverse();

  // Build annual breakdown table
  const annualMap = new Map<
    string,
    {
      startStrat: number;
      endStrat: number;
      startBench: number;
      endBench: number;
      days: number;
      trades: number;
    }
  >();
  const tradesByYear = new Map<string, number>();
  for (const t of trades) {
    const y = t.fillDate.slice(0, 4);
    tradesByYear.set(y, (tradesByYear.get(y) ?? 0) + 1);
  }
  for (let i = 0; i < n; i++) {
    const y = evalDates[i].slice(0, 4);
    const prevStrat = i > 0 ? strategyNavs[i - 1] : 1;
    const prevBench = i > 0 ? benchmarkNavs[i - 1] : 1;
    const existing = annualMap.get(y);
    if (!existing) {
      annualMap.set(y, {
        startStrat: prevStrat,
        endStrat: strategyNavs[i],
        startBench: prevBench,
        endBench: benchmarkNavs[i],
        days: 1,
        trades: tradesByYear.get(y) ?? 0,
      });
    } else {
      existing.endStrat = strategyNavs[i];
      existing.endBench = benchmarkNavs[i];
      existing.days += 1;
    }
  }
  const annualBreakdown: AnnualBreakdownRow[] = [...annualMap.entries()].map(
    ([year, row]) => {
      const sRet = row.startStrat > 0 ? row.endStrat / row.startStrat - 1 : 0;
      const bRet = row.startBench > 0 ? row.endBench / row.startBench - 1 : 0;
      return {
        year,
        tradingDays: row.days,
        strategyReturn: round(sRet, 6),
        benchmarkReturn: round(bRet, 6),
        excessReturn: round(sRet - bRet, 6),
        tradesCount: row.trades,
      };
    },
  );

  const klineSeries: KlinePoint[] = evalBars.map((bar, i) => ({
    date: bar.date,
    open: bar.open,
    high: bar.high,
    low: bar.low,
    close: bar.close,
    volume: bar.volume,
    shortMa: evalShortMa[i] !== null ? round(evalShortMa[i]!, 4) : null,
    longMa: evalLongMa[i] !== null ? round(evalLongMa[i]!, 4) : null,
    upperBand: evalUpper[i] !== null ? round(evalUpper[i]!, 4) : null,
    lowerBand: evalLower[i] !== null ? round(evalLower[i]!, 4) : null,
    rsi: evalRsi[i] !== null ? round(evalRsi[i]!, 2) : null,
    signal: signalByBar.get(i)?.type ?? null,
    fill: fillByBar.get(i) ?? null,
  }));

  const strategyMetrics = computePerformanceMetrics(
    evalDates,
    strategyNavs,
    config.initialCapital,
    config.riskFreeRate,
  );
  const benchmarkMetrics = computePerformanceMetrics(
    evalDates,
    benchmarkNavs,
    config.initialCapital,
    config.riskFreeRate,
  );
  const lookaheadAudit = verifyZeroLookahead(
    evalBars,
    trades,
    pendingSignal,
    effectiveUpperDate || evalBars[n - 1].date,
  );

  return {
    id: randomUUID().slice(0, 12),
    runAt: new Date().toISOString(),
    datasetId: dataset.id,
    symbol: dataset.symbol,
    datasetName: dataset.name,
    source: dataset.source,
    cutoffDate: dataset.cutoffDate,
    config,
    effectiveStartDate: evalBars[0].date,
    effectiveEndDate: evalBars[n - 1].date,
    warmupBarsUsed: startIdx,
    tradingDays: n,
    strategy: strategyMetrics,
    benchmark: benchmarkMetrics,
    extra: {
      totalSignals: signals.length,
      buySignals: signals.filter((s) => s.type === "BUY").length,
      sellSignals: signals.filter((s) => s.type === "SELL").length,
      totalTrades: trades.length,
      closedSegmentCount: closedSegments.length,
      positiveSegmentCount: positiveClosed.length,
      positiveSegmentRatio: round(positiveRatio, 6),
      openSegmentCount: openSegments.length,
      avgSegmentReturn: round(avgSegRet, 6),
      avgHoldingDays: round(avgHoldDays, 2),
      exposureRatio: round(investedDays / n, 6),
      totalTransactionCost: round(totalTransactionCost, 2),
      currentRegime:
        prevRegime === 1 ? "BULL" : prevRegime === -1 ? "BEAR" : "NEUTRAL",
      currentPosition: shares > 0 ? "LONG" : "CASH",
    },
    lookaheadAudit,
    signals,
    trades,
    pendingSignal,
    segments,
    worstThreeSegments,
    bestThreeSegments,
    annualBreakdown,
    equitySeries,
    klineSeries,
  };
}
