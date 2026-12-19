import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { extractJsonObject } from "../workbenches/market-research-workbench/agent.js";
import { runBacktest } from "../workbenches/market-research-workbench/backtest.js";
import { parseOhlcvCsv } from "../workbenches/market-research-workbench/csv.js";
import { auditReportTraceability } from "../workbenches/market-research-workbench/traceability.js";
import {
  DEFAULT_DSH_CH10_CONFIG,
  type MarketDataset,
} from "../workbenches/market-research-workbench/types.js";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CSI_CSV = path.resolve(
  HERE,
  "../workbenches/market-research-workbench/assets/csi_all_share_000985.csv",
);

async function buildBacktest() {
  const csv = await readFile(CSI_CSV, "utf8");
  const parsed = parseOhlcvCsv(csv);
  const ds: MarketDataset = {
    id: "dsh_ch10_000985",
    symbol: "000985.CSI",
    name: "中证全指",
    source: "Eastmoney",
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
  return runBacktest(ds, DEFAULT_DSH_CH10_CONFIG);
}

describe("Report traceability auditor & Agent JSON extraction", () => {
  it("passes traceability audit on a report with valid ledger IDs, dates, and KPIs", async () => {
    const bt = await buildBacktest();
    const w0 = bt.worstThreeSegments[0];
    const stratRet = `${(bt.strategy.cumulativeReturn * 100).toFixed(2)}%`;
    const benchRet = `${(bt.benchmark.cumulativeReturn * 100).toFixed(2)}%`;
    const maxDd = `${(Math.abs(bt.strategy.maxDrawdown) * 100).toFixed(2)}%`;
    const posRatio = `${(bt.extra.positiveSegmentRatio * 100).toFixed(1)}%`;

    const goodMd = [
      `## 回测复盘`,
      `- 策略累计收益 ${stratRet}，基准累计收益 ${benchRet}。`,
      `- 策略最大回撤 -${maxDd}，发生在 ${bt.strategy.maxDrawdownPeakDate} 至 ${bt.strategy.maxDrawdownTroughDate}。`,
      `- 完整持有段上涨段占比 ${posRatio}，最差一段为 ${w0.id}（${w0.entryTradeId} 于 ${w0.entryDate} 买入，${w0.exitTradeId} 于 ${w0.exitDate} 卖出）。`,
    ].join("\n");

    const audit = auditReportTraceability(goodMd, bt);
    expect(audit.passed).toBe(true);
    expect(audit.unverifiedCitationCount).toBe(0);
    expect(audit.unmatchedDates).toEqual([]);
    expect(audit.scorePct).toBe(100);
  });

  it("flags fabricated trade IDs and non-existent dates in AI reports", async () => {
    const bt = await buildBacktest();
    const badMd =
      "策略在 2099-05-01 通过 T-999 买入，H-999 收益 +500.00%，最大回撤 1.00%。";
    const audit = auditReportTraceability(badMd, bt);
    expect(audit.passed).toBe(false);
    expect(audit.unverifiedCitationCount).toBeGreaterThanOrEqual(3);
    expect(audit.unmatchedDates).toContain("2099-05-01");
  });

  it("does not allow wrong-sign or substring percentages to pass metric traceability", async () => {
    const bt = await buildBacktest();
    // Strategy return is negative (-8.14%), so quoting "+8.14%" or "18.14%" must NOT match
    const wrongSignMd =
      "策略累计收益 +8.14%，或者 +18.14%，在 2013-05-22 至 2013-06-28。";
    const audit = auditReportTraceability(wrongSignMd, bt);
    const stratCheck = audit.metricChecks.find(
      (m) => m.label === "Strategy Cumulative Return",
    );
    expect(stratCheck?.foundInReport).toBe(false);
  });

  it("flags mismatched trade direction, fill date, and price on real ledger trade IDs as review needed", async () => {
    const bt = await buildBacktest();
    const t1 = bt.trades[0];
    const stratRet = `${(bt.strategy.cumulativeReturn * 100).toFixed(2)}%`;
    const benchRet = `${(bt.benchmark.cumulativeReturn * 100).toFixed(2)}%`;
    const maxDd = `${(Math.abs(bt.strategy.maxDrawdown) * 100).toFixed(2)}%`;
    const posRatio = `${(bt.extra.positiveSegmentRatio * 100).toFixed(1)}%`;

    // Clone a synthetic ledger where T-001 is strictly 10.00 BUY on its fillDate
    const syntheticBt = {
      ...bt,
      trades: bt.trades.map((t, idx) =>
        idx === 0
          ? {
              ...t,
              id: "T-001",
              side: "BUY" as const,
              rawPrice: 10,
              netPrice: 10,
            }
          : t,
      ),
    };

    const headerLines = [
      `策略累计收益 ${stratRet}，基准累计收益 ${benchRet}，策略最大回撤 -${maxDd}（${bt.strategy.maxDrawdownPeakDate} 至 ${bt.strategy.maxDrawdownTroughDate}），上涨段占比 ${posRatio}。`,
    ];

    // 1. Exact maintainer reproducer: ledger T-001 is 10元买入, report claims T-001 is 99元卖出
    const wrongSideAndPriceMd = [
      ...headerLines,
      `- 交易复盘：T-001 于 ${t1.fillDate} 以 99 元卖出。`,
    ].join("\n");
    const audit1 = auditReportTraceability(wrongSideAndPriceMd, syntheticBt);
    expect(audit1.passed).toBe(false);
    expect(audit1.scorePct).toBeLessThan(100);
    expect(audit1.unverifiedCitationCount).toBeGreaterThanOrEqual(1);
    const t1Check1 = audit1.citations.find((c) => c.token === "T-001");
    expect(t1Check1?.verified).toBe(false);
    expect(t1Check1?.detail).toContain("待复核");
    expect(t1Check1?.detail).toContain("direction claimed SELL");
    expect(t1Check1?.detail).toContain("price claimed 99");

    // 2. Wrong fill date (valid trading date in dataset, but NOT T-001's fillDate)
    const wrongDate = bt.trades[1]?.fillDate ?? bt.effectiveEndDate;
    const wrongDateMd = [
      ...headerLines,
      `- 交易复盘：T-001 于 ${wrongDate} 以 10 元买入。`,
    ].join("\n");
    const audit2 = auditReportTraceability(wrongDateMd, syntheticBt);
    expect(audit2.passed).toBe(false);
    expect(audit2.scorePct).toBeLessThan(100);
    const t1Check2 = audit2.citations.find((c) => c.token === "T-001");
    expect(t1Check2?.verified).toBe(false);
    expect(t1Check2?.detail).toContain(`fill date claimed ${wrongDate}`);

    // 3. Markdown table row claiming wrong price & side, even if an appendix cites T-001 accurately
    const tableWithAppendixMd = [
      ...headerLines,
      "| 交易编号 | 方向 | 成交日期 | 成交价 |",
      "|---|---|---|---|",
      `| T-001 | 卖出 | ${t1.fillDate} | 99.00 |`,
      "",
      `附录：T-001 于 ${t1.fillDate} 以 10.00 元买入。`,
    ].join("\n");
    const audit3 = auditReportTraceability(tableWithAppendixMd, syntheticBt);
    expect(audit3.passed).toBe(false);
    expect(audit3.scorePct).toBeLessThan(100);
    expect(audit3.citations.find((c) => c.token === "T-001")?.verified).toBe(
      false,
    );

    // 4. Accurate direction, fillDate, and price pass at 100%
    const accurateMd = [
      ...headerLines,
      `- 交易复盘：T-001 于 ${t1.fillDate} 以 10.00 元买入。`,
    ].join("\n");
    const audit4 = auditReportTraceability(accurateMd, syntheticBt);
    expect(audit4.passed).toBe(true);
    expect(audit4.scorePct).toBe(100);
    expect(audit4.citations.find((c) => c.token === "T-001")?.verified).toBe(
      true,
    );

    // 5. Swapping explicit rawPrice (10.00) and netPrice (10.50) MUST be flagged as review needed
    const rawNetBt = {
      ...bt,
      trades: bt.trades.map((t, idx) =>
        idx === 0
          ? {
              ...t,
              id: "T-001",
              side: "BUY" as const,
              rawPrice: 10.0,
              netPrice: 10.5,
            }
          : t,
      ),
    };
    const swappedProseMd = [
      ...headerLines,
      `- 交易复盘：T-001 于 ${t1.fillDate} 买入，裸价 10.50 元，净价 10.00 元。`,
    ].join("\n");
    const swapAudit1 = auditReportTraceability(swappedProseMd, rawNetBt);
    expect(swapAudit1.passed).toBe(false);
    expect(swapAudit1.scorePct).toBeLessThan(100);
    const swapCite1 = swapAudit1.citations.find((c) => c.token === "T-001");
    expect(swapCite1?.verified).toBe(false);
    expect(swapCite1?.detail).toContain("raw price claimed 10.5");
    expect(swapCite1?.detail).toContain("net price claimed 10");

    // Swapped raw/net in Markdown table columns must also be caught
    const swappedTableMd = [
      ...headerLines,
      "| 交易编号 | 方向 | 成交日期 | 裸价 | 净价 |",
      "|---|---|---|---|---|",
      `| T-001 | 买入 | ${t1.fillDate} | 10.50 | 10.00 |`,
    ].join("\n");
    const swapAudit2 = auditReportTraceability(swappedTableMd, rawNetBt);
    expect(swapAudit2.passed).toBe(false);
    expect(swapAudit2.scorePct).toBeLessThan(100);
    expect(
      swapAudit2.citations.find((c) => c.token === "T-001")?.verified,
    ).toBe(false);

    // Exact raw=10.00, net=10.50 passes at 100%
    const matchedRawNetMd = [
      ...headerLines,
      `- 交易复盘：T-001 于 ${t1.fillDate} 买入，裸价 10.00 元，净价 10.50 元。`,
    ].join("\n");
    const swapAuditOk = auditReportTraceability(matchedRawNetMd, rawNetBt);
    expect(swapAuditOk.passed).toBe(true);
    expect(swapAuditOk.scorePct).toBe(100);
  });

  it("extracts nested JSON objects from prose or markdown fences", () => {
    const wrapped =
      'Sure! Here is your strategy:\n{"patch":{"shortPeriod":10,"longPeriod":30,"executionTiming":"t1_open"},"explanation":"EMA 10/30"}\nDone.';
    const obj = extractJsonObject(wrapped);
    expect((obj.patch as { shortPeriod: number }).shortPeriod).toBe(10);
    expect(obj.explanation).toBe("EMA 10/30");
  });
});
