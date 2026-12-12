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

  it("extracts nested JSON objects from prose or markdown fences", () => {
    const wrapped =
      'Sure! Here is your strategy:\n{"patch":{"shortPeriod":10,"longPeriod":30,"executionTiming":"t1_open"},"explanation":"EMA 10/30"}\nDone.';
    const obj = extractJsonObject(wrapped);
    expect((obj.patch as { shortPeriod: number }).shortPeriod).toBe(10);
    expect(obj.explanation).toBe("EMA 10/30");
  });
});
