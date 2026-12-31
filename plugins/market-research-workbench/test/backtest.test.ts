import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  runBacktest,
  verifyZeroLookahead,
} from "../workbenches/market-research-workbench/backtest.js";
import {
  auditOhlcvBars,
  parseOhlcvCsv,
  tradesToCsv,
} from "../workbenches/market-research-workbench/csv.js";
import {
  DEFAULT_DSH_CH10_CONFIG,
  type MarketDataset,
  type OhlcvBar,
} from "../workbenches/market-research-workbench/types.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CSI_CSV = path.resolve(
  HERE,
  "../workbenches/market-research-workbench/assets/csi_all_share_000985.csv",
);

async function loadCsiDataset(): Promise<MarketDataset> {
  const csvText = await readFile(CSI_CSV, "utf8");
  const parsed = parseOhlcvCsv(csvText, {
    isIntraday: false,
    cutoffDate: "2026-08-19",
  });
  return {
    id: "dsh_ch10_000985",
    symbol: "000985.CSI",
    name: "中证全指 (CSI All Share)",
    source: "Eastmoney / Tencent cross-verified",
    cutoffDate: "2026-08-19",
    cutoffTimezone: "Asia/Shanghai",
    isIntraday: false,
    createdAt: "2026-12-10T00:00:00Z",
    rowCount: parsed.bars.length,
    dateStart: parsed.bars[0].date,
    dateEnd: parsed.bars[parsed.bars.length - 1].date,
    audit: parsed.audit,
    bars: parsed.bars,
  };
}

describe("CSV parser and OHLCV data quality audit", () => {
  it("parses and passes audit cleanly on bundled CSI All Share 000985 dataset", async () => {
    const ds = await loadCsiDataset();
    expect(ds.audit.passed).toBe(true);
    expect(ds.audit.errorCount).toBe(0);
    expect(ds.audit.warningCount).toBe(0);
    expect(ds.rowCount).toBe(3655);
    expect(ds.dateStart).toBe("2011-08-02");
    expect(ds.dateEnd).toBe("2026-08-19");
  });

  it("pinpoints exact row & column for OHLC inversions, duplicates, flat streaks, and intraday warnings", () => {
    const badCsv = [
      "date,open,high,low,close,volume",
      "2025-01-02,100,105,98,102,1000",
      "2025-01-02,102,106,100,104,1000", // row 3: duplicate date
      "2025-01-03,104,101,105,103,1000", // row 4: OHLC inversion (high < low)
      "2025-01-06,100,100,100,100,1000",
      "2025-01-07,100,100,100,100,1000",
      "2025-01-08,100,100,100,100,1000",
      "2025-01-09,100,100,100,100,1000",
      "2025-01-10,100,100,100,100,1000", // 5 consecutive identical closes -> flat streak warning
    ].join("\n");

    const parsed = parseOhlcvCsv(badCsv, { isIntraday: true });
    expect(parsed.audit.passed).toBe(false);
    expect(parsed.audit.errorCount).toBe(2);
    const dup = parsed.audit.issues.find((i) => i.code === "DUPLICATE_DATE");
    const inv = parsed.audit.issues.find((i) => i.code === "OHLC_INVERSION");
    const flat = parsed.audit.issues.find(
      (i) => i.code === "FLAT_CLOSE_STREAK",
    );
    const intra = parsed.audit.issues.find(
      (i) => i.code === "INTRADAY_CUTOFF_WARNING",
    );
    expect(dup?.row).toBe(3);
    expect(dup?.column).toBe("date");
    expect(inv?.row).toBe(4);
    expect(flat?.severity).toBe("warning");
    expect(intra?.severity).toBe("warning");
  });

  it("reports missing required high/low/close columns and preserves original CSV row numbers when unsorted", () => {
    const csv = [
      "date,open,high,low,close,volume",
      "2025-01-10,100,105,98,,1000", // row 2: blank close must trigger MISSING_OR_NAN
      "2025-01-09,100,,98,101,1000", // row 3: blank high must trigger MISSING_OR_NAN
      "2025-01-08,150,155,145,150,1000", // row 4: >22% jump from 2025-01-07 close=100
      "2025-01-07,100,105,95,100,1000", // row 5: earlier date (unsorted input)
    ].join("\n");
    const parsed = parseOhlcvCsv(csv);
    expect(parsed.audit.passed).toBe(false);
    const missClose = parsed.audit.issues.find(
      (i) => i.code === "MISSING_OR_NAN" && i.row === 2 && i.column === "close",
    );
    const missHigh = parsed.audit.issues.find(
      (i) => i.code === "MISSING_OR_NAN" && i.row === 3 && i.column === "high",
    );
    const jump = parsed.audit.issues.find(
      (i) => i.code === "EXTREME_DAILY_MOVE",
    );
    expect(missClose).toBeDefined();
    expect(missHigh).toBeDefined();
    expect(jump?.row).toBe(4);
  });

  it("rejects inverted startDate >= endDate cleanly", async () => {
    const ds = await loadCsiDataset();
    expect(() =>
      runBacktest(ds, {
        ...DEFAULT_DSH_CH10_CONFIG,
        startDate: "2025-01-01",
        endDate: "2020-01-01",
      }),
    ).toThrow(/startDate.*earlier than endDate/);
  });
});

describe("Lookahead-free backtest engine (DSH Chapter 10 reproduction)", () => {
  it("reproduces DSH Ch10 CSI All Share 20/60 SMA (T+1 Close, 0 cost) exactly with zero lookahead", async () => {
    const ds = await loadCsiDataset();
    const bt = runBacktest(ds, DEFAULT_DSH_CH10_CONFIG);

    expect(bt.lookaheadAudit.passed).toBe(true);
    expect(bt.lookaheadAudit.violations).toEqual([]);
    expect(bt.extra.totalSignals).toBe(72);
    expect(bt.extra.buySignals).toBe(36);
    expect(bt.extra.sellSignals).toBe(36);
    expect(bt.extra.totalTrades).toBe(72);
    expect(bt.extra.closedSegmentCount).toBe(36);
    expect(bt.extra.positiveSegmentCount).toBe(12);
    expect(bt.extra.positiveSegmentRatio).toBeCloseTo(12 / 36, 4);
    expect(bt.worstThreeSegments).toHaveLength(3);
    expect(bt.worstThreeSegments[0].entryDate).toBe("2013-05-22");
    expect(bt.worstThreeSegments[0].exitDate).toBe("2013-06-28");
    expect(bt.worstThreeSegments[0].returnPct).toBeLessThan(-0.14);

    // Every single fill executes strictly on the next trading day after signal confirmation
    for (const tr of bt.trades) {
      expect(tr.fillIndex).toBe(tr.signalIndex + 1);
      expect(tr.fillDate > tr.signalDate).toBe(true);
      expect(tr.fillBasis).toBe("T+1 Close");
      expect(tr.lookaheadVerified).toBe(true);
    }

    // Exportable CSV trade ledger has header + 72 rows
    const csv = tradesToCsv(bt.trades);
    expect(csv.trim().split("\n").length).toBe(73);
  });

  it("supports T+1 Open execution and applies transaction costs monotonically", async () => {
    const ds = await loadCsiDataset();
    const t1CloseZero = runBacktest(ds, {
      ...DEFAULT_DSH_CH10_CONFIG,
      startDate: "2020-01-01",
      executionTiming: "t1_close",
      commissionBps: 0,
      slippageBps: 0,
    });
    const t1OpenZero = runBacktest(ds, {
      ...DEFAULT_DSH_CH10_CONFIG,
      startDate: "2020-01-01",
      executionTiming: "t1_open",
      commissionBps: 0,
      slippageBps: 0,
    });
    const t1OpenWithCost = runBacktest(ds, {
      ...DEFAULT_DSH_CH10_CONFIG,
      startDate: "2020-01-01",
      executionTiming: "t1_open",
      commissionBps: 5,
      slippageBps: 5,
    });

    expect(t1OpenZero.lookaheadAudit.passed).toBe(true);
    expect(t1OpenZero.trades[0].fillBasis).toBe("T+1 Open");
    expect(t1CloseZero.strategy.finalEquity).not.toBe(
      t1OpenZero.strategy.finalEquity,
    );
    expect(t1OpenWithCost.strategy.finalEquity).toBeLessThan(
      t1OpenZero.strategy.finalEquity,
    );
    expect(t1OpenWithCost.extra.totalTransactionCost).toBeGreaterThan(0);
  });

  it("is strictly causal: mutating future bars never alters earlier signals/fills, and final-bar signals stay pending", () => {
    // Construct a deterministic synthetic series with a clean golden cross on the very last bar
    const bars: OhlcvBar[] = [];
    const baseDate = Date.UTC(2024, 0, 2);
    for (let i = 0; i < 30; i++) {
      const d = new Date(baseDate + i * 86400000).toISOString().slice(0, 10);
      // Downtrend first 20 days, then flat, then sharp jump on day 29 to trigger 3/8 SMA golden cross
      let close = 100 - i * 0.5;
      if (i >= 20 && i < 29) close = 85;
      if (i === 29) close = 120;
      bars.push({
        date: d,
        open: close - 0.2,
        high: close + 0.5,
        low: close - 0.5,
        close,
        volume: 10000,
      });
    }
    const audit = auditOhlcvBars(bars);
    const makeDs = (slice: OhlcvBar[]): MarketDataset => ({
      id: "synth",
      symbol: "SYNTH",
      name: "Synthetic",
      source: "unit-test",
      cutoffDate: slice[slice.length - 1].date,
      cutoffTimezone: "UTC",
      isIntraday: false,
      createdAt: "2026-01-01T00:00:00Z",
      rowCount: slice.length,
      dateStart: slice[0].date,
      dateEnd: slice[slice.length - 1].date,
      audit: audit.audit,
      bars: slice,
    });

    const btShort = runBacktest(makeDs(bars), {
      ruleType: "dual_ma",
      maType: "sma",
      shortPeriod: 3,
      longPeriod: 8,
      executionTiming: "t1_open",
    });

    // Final-bar BUY signal must remain pending and NOT be filled on bar 29!
    expect(btShort.pendingSignal).not.toBeNull();
    expect(btShort.pendingSignal?.date).toBe(bars[29].date);
    expect(btShort.trades.length).toBe(0);
    expect(btShort.lookaheadAudit.passed).toBe(true);

    // Now append one extra bar (bar 30) with huge open jump: bar 29 signal fills strictly at bar 30 open
    const nextDate = new Date(baseDate + 30 * 86400000)
      .toISOString()
      .slice(0, 10);
    const extended = [
      ...bars,
      {
        date: nextDate,
        open: 125,
        high: 128,
        low: 124,
        close: 127,
        volume: 15000,
      },
    ];
    const btExt = runBacktest(makeDs(extended), {
      ruleType: "dual_ma",
      maType: "sma",
      shortPeriod: 3,
      longPeriod: 8,
      executionTiming: "t1_open",
    });
    expect(btExt.pendingSignal).toBeNull();
    expect(btExt.trades).toHaveLength(1);
    expect(btExt.trades[0].signalDate).toBe(bars[29].date);
    expect(btExt.trades[0].fillDate).toBe(nextDate);
    expect(btExt.trades[0].rawPrice).toBe(125);
    expect(btExt.lookaheadAudit.passed).toBe(true);
  });

  it("runs ma_rsi_filter and bollinger_reversion rules cleanly", async () => {
    const ds = await loadCsiDataset();
    const btRsi = runBacktest(ds, {
      ruleType: "ma_rsi_filter",
      maType: "ema",
      shortPeriod: 12,
      longPeriod: 26,
      rsiPeriod: 14,
      rsiMaxEntry: 65,
      startDate: "2022-01-01",
      executionTiming: "t1_close",
    });
    const btBb = runBacktest(ds, {
      ruleType: "bollinger_reversion",
      bbPeriod: 20,
      bbStdDev: 2,
      startDate: "2022-01-01",
      executionTiming: "t1_open",
    });
    expect(btRsi.lookaheadAudit.passed).toBe(true);
    expect(btBb.lookaheadAudit.passed).toBe(true);
    expect(btBb.extra.totalTrades).toBeGreaterThan(0);
  });

  it("truncates signals and fills at dataset cutoffDate when endDate is empty or exceeds cutoffDate", async () => {
    const fullDs = await loadCsiDataset();
    const cutoff = "2024-12-31";
    const truncatedDs: MarketDataset = {
      ...fullDs,
      cutoffDate: cutoff,
    };

    // Empty endDate must honor dataset.cutoffDate
    const btDefaultEnd = runBacktest(truncatedDs, {
      ...DEFAULT_DSH_CH10_CONFIG,
      endDate: "",
    });
    expect(btDefaultEnd.effectiveEndDate <= cutoff).toBe(true);
    expect(btDefaultEnd.effectiveEndDate).toBe("2024-12-31");
    expect(btDefaultEnd.trades.every((t) => t.fillDate <= cutoff)).toBe(true);
    expect(btDefaultEnd.trades.every((t) => t.signalDate <= cutoff)).toBe(true);
    expect(btDefaultEnd.signals.every((s) => s.date <= cutoff)).toBe(true);
    expect(btDefaultEnd.lookaheadAudit.passed).toBe(true);
    expect(btDefaultEnd.lookaheadAudit.violations).toEqual([]);

    // Explicit endDate after cutoffDate must also clamp at cutoffDate
    const btPastCutoff = runBacktest(truncatedDs, {
      ...DEFAULT_DSH_CH10_CONFIG,
      endDate: "2026-08-19",
    });
    expect(btPastCutoff.effectiveEndDate).toBe(btDefaultEnd.effectiveEndDate);
    expect(btPastCutoff.trades.length).toBe(btDefaultEnd.trades.length);
    expect(btPastCutoff.lookaheadAudit.passed).toBe(true);

    // verifyZeroLookahead explicitly fails if any trade leaks past effective cutoffDate
    const leakedTrade = {
      ...btDefaultEnd.trades[btDefaultEnd.trades.length - 1],
      fillDate: "2025-02-05",
    };
    const leakAudit = verifyZeroLookahead(
      fullDs.bars.filter((b) => b.date <= cutoff),
      [...btDefaultEnd.trades.slice(0, -1), leakedTrade],
      null,
      cutoff,
    );
    expect(leakAudit.passed).toBe(false);
    expect(
      leakAudit.violations.some((v) =>
        v.includes(`exceeds effective cutoffDate (${cutoff})`),
      ),
    ).toBe(true);
  });

  it("distinguishes T+1 Close vs T+1 Open fill-day exposure in exposureRatio on DSH Ch10", async () => {
    const ds = await loadCsiDataset();
    const closeRes = runBacktest(ds, {
      ...DEFAULT_DSH_CH10_CONFIG,
      executionTiming: "t1_close",
    });
    const openRes = runBacktest(ds, {
      ...DEFAULT_DSH_CH10_CONFIG,
      executionTiming: "t1_open",
    });
    expect(closeRes.tradingDays).toBe(3596);
    // 36 T+1 Close buy days enter at close and must NOT be counted as intraday exposed (1868/3596 = 51.9%)
    expect(closeRes.extra.exposureRatio).toBeCloseTo(1868 / 3596, 6);
    // 36 T+1 Open buy days enter at open and ARE exposed during that trading day (1904/3596 = 52.9%)
    expect(openRes.extra.exposureRatio).toBeCloseTo(1904 / 3596, 6);
  });
});
