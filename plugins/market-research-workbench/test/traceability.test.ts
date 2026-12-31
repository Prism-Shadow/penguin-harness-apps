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

  it("flags swapped strategy vs benchmark cumulative return by metric label as review needed", async () => {
    const bt = await buildBacktest();
    const h5 =
      bt.segments.find((s) => s.id === "H-005") ?? bt.worstThreeSegments[0];
    const stratRet = `${bt.strategy.cumulativeReturn > 0 ? "+" : ""}${(bt.strategy.cumulativeReturn * 100).toFixed(2)}%`;
    const benchRet = `${bt.benchmark.cumulativeReturn > 0 ? "+" : ""}${(bt.benchmark.cumulativeReturn * 100).toFixed(2)}%`;
    const maxDd = `${(Math.abs(bt.strategy.maxDrawdown) * 100).toFixed(2)}%`;
    const posRatio = `${(bt.extra.positiveSegmentRatio * 100).toFixed(1)}%`;

    // Sanity check exact DSH Ch10 figures (-8.14% vs +88.44%)
    expect(stratRet).toBe("-8.14%");
    expect(benchRet).toBe("+88.44%");

    // 1. Swapped in prose (including concise "基准为 -8.14%") while other metrics & H-005 stay valid
    const swappedProseMd = [
      `## 回测复盘`,
      `- DSH 第 10 章预设中，策略累计收益为 ${benchRet}，基准为 ${stratRet}，最大回撤 -${maxDd}（${bt.strategy.maxDrawdownPeakDate} 至 ${bt.strategy.maxDrawdownTroughDate}），完整持有段上涨段占比 ${posRatio}，持有段 ${h5.id} 准确无误。`,
    ].join("\n");
    const swappedProseAudit = auditReportTraceability(swappedProseMd, bt);
    expect(swappedProseAudit.passed).toBe(false);
    expect(swappedProseAudit.scorePct).toBeLessThan(100);
    expect(swappedProseAudit.summary).toContain("待复核");
    const stratChk1 = swappedProseAudit.metricChecks.find(
      (m) => m.label === "Strategy Cumulative Return",
    );
    const benchChk1 = swappedProseAudit.metricChecks.find(
      (m) => m.label === "Benchmark Cumulative Return",
    );
    expect(stratChk1?.foundInReport).toBe(false);
    expect(stratChk1?.mismatchDetail).toContain("待复核");
    expect(benchChk1?.foundInReport).toBe(false);
    expect(benchChk1?.mismatchDetail).toContain("待复核");

    // 2. Swapped in a Markdown comparison table
    const swappedTableMd = [
      `## 指标对比`,
      `| 指标 | 策略 | 基准 |`,
      `|---|---|---|`,
      `| 累计收益 | ${benchRet} | ${stratRet} |`,
      `| 最大回撤 | -${maxDd} | -${(Math.abs(bt.benchmark.maxDrawdown) * 100).toFixed(2)}% |`,
      `| 上涨段占比 | ${posRatio} | - |`,
      ``,
      `- 谷底日期 ${bt.strategy.maxDrawdownTroughDate}，参考 ${h5.id}（${h5.entryDate} 至 ${h5.exitDate}）。`,
    ].join("\n");
    const swappedTableAudit = auditReportTraceability(swappedTableMd, bt);
    expect(swappedTableAudit.passed).toBe(false);
    expect(swappedTableAudit.scorePct).toBeLessThan(100);
    expect(
      swappedTableAudit.metricChecks.find(
        (m) => m.label === "Strategy Cumulative Return",
      )?.foundInReport,
    ).toBe(false);
    expect(
      swappedTableAudit.metricChecks.find(
        (m) => m.label === "Benchmark Cumulative Return",
      )?.foundInReport,
    ).toBe(false);

    // 3. Correctly matched comparison table + annual breakdown table must pass at 100%
    const correctTableMd = [
      `## 指标对比`,
      `| 指标 | 策略 | 基准 |`,
      `|---|---|---|`,
      `| 累计收益 | ${stratRet} | ${benchRet} |`,
      `| 最大回撤 | -${maxDd} | -${(Math.abs(bt.benchmark.maxDrawdown) * 100).toFixed(2)}% |`,
      `| 上涨段占比 | ${posRatio} | - |`,
      ``,
      `## 年度表现`,
      `| 年份 | 策略收益 | 基准收益 |`,
      `|---|---|---|`,
      `| 2015 | +12.34% | +25.00% |`,
      ``,
      `- 谷底日期 ${bt.strategy.maxDrawdownTroughDate}，参考 ${h5.id}（${h5.entryDate} 至 ${h5.exitDate}）。`,
    ].join("\n");
    const okTableAudit = auditReportTraceability(correctTableMd, bt);
    expect(okTableAudit.passed).toBe(true);
    expect(okTableAudit.scorePct).toBe(100);
    expect(okTableAudit.metricChecks.every((m) => m.foundInReport)).toBe(true);
  });

  it("extracts nested JSON objects from prose or markdown fences", () => {
    const wrapped =
      'Sure! Here is your strategy:\n{"patch":{"shortPeriod":10,"longPeriod":30,"executionTiming":"t1_open"},"explanation":"EMA 10/30"}\nDone.';
    const obj = extractJsonObject(wrapped);
    expect((obj.patch as { shortPeriod: number }).shortPeriod).toBe(10);
    expect(obj.explanation).toBe("EMA 10/30");
  });
  it("flags mismatched annualized return (CAGR) claims as review needed while passing accurate ledger values", async () => {
    const bt = await buildBacktest();
    const w0 = bt.worstThreeSegments[0];
    const stratRet = `${bt.strategy.cumulativeReturn >= 0 ? "+" : ""}${(bt.strategy.cumulativeReturn * 100).toFixed(2)}%`;
    const benchRet = `${bt.benchmark.cumulativeReturn >= 0 ? "+" : ""}${(bt.benchmark.cumulativeReturn * 100).toFixed(2)}%`;
    const stratAnn = `${bt.strategy.annualizedReturn >= 0 ? "+" : ""}${(bt.strategy.annualizedReturn * 100).toFixed(2)}%`;
    const benchAnn = `${bt.benchmark.annualizedReturn >= 0 ? "+" : ""}${(bt.benchmark.annualizedReturn * 100).toFixed(2)}%`;
    const maxDd = `${(Math.abs(bt.strategy.maxDrawdown) * 100).toFixed(2)}%`;
    const posRatio = `${(bt.extra.positiveSegmentRatio * 100).toFixed(1)}%`;

    // Sanity check DSH Ch10 ledger strategy annualized return (~ -0.5931%)
    expect(bt.strategy.annualizedReturn * 100).toBeCloseTo(-0.5931, 3);

    const baseGoodReport = [
      `## 回测复盘`,
      `- 策略累计收益 ${stratRet}，基准累计收益 ${benchRet}。`,
      `- 策略最大回撤 -${maxDd}，发生在 ${bt.strategy.maxDrawdownPeakDate} 至 ${bt.strategy.maxDrawdownTroughDate}。`,
      `- 完整持有段上涨段占比 ${posRatio}，最差一段为 ${w0.id}（${w0.entryTradeId} 于 ${w0.entryDate} 买入，${w0.exitTradeId} 于 ${w0.exitDate} 卖出）。`,
    ];

    // 1. Exact maintainer reproducer: append "策略年化收益率为 +99.00%" to a previously passing report
    const falsifiedAnnProse = [
      ...baseGoodReport,
      `- 策略年化收益率为 +99.00%。`,
    ].join("\n");
    const badAudit = auditReportTraceability(falsifiedAnnProse, bt);
    expect(badAudit.passed).toBe(false);
    expect(badAudit.scorePct).toBeLessThan(100);
    expect(badAudit.summary).toContain("待复核");
    const annCheck = badAudit.metricChecks.find(
      (m) => m.label === "Strategy Annualized Return",
    );
    expect(annCheck?.foundInReport).toBe(false);
    expect(annCheck?.claimed).toBe("+99.00%");
    expect(annCheck?.mismatchDetail).toContain("待复核");

    // 2. Wrong sign or swapped strategy/benchmark annualized return in comparison table
    const swappedAnnTable = [
      ...baseGoodReport,
      "| 指标 | 策略 | 基准 |",
      "|---|---:|---:|",
      `| 年化收益率 (CAGR) | ${benchAnn} | ${stratAnn} |`,
    ].join("\n");
    const swappedAudit = auditReportTraceability(swappedAnnTable, bt);
    expect(swappedAudit.passed).toBe(false);
    expect(swappedAudit.scorePct).toBeLessThan(100);
    expect(
      swappedAudit.metricChecks.find(
        (m) => m.label === "Strategy Annualized Return",
      )?.foundInReport,
    ).toBe(false);
    expect(
      swappedAudit.metricChecks.find(
        (m) => m.label === "Benchmark Annualized Return",
      )?.foundInReport,
    ).toBe(false);

    // 3. Accurate strategy & benchmark annualized returns in prose and table pass at 100%
    const accurateAnnReport = [
      ...baseGoodReport,
      `- 策略年化收益率为 ${stratAnn}（约 -0.5931%），基准年化收益率为 ${benchAnn}。`,
      "| 指标 | 策略 | 基准 |",
      "|---|---:|---:|",
      `| 年化收益率 | ${stratAnn} | ${benchAnn} |`,
    ].join("\n");
    const okAudit = auditReportTraceability(accurateAnnReport, bt);
    expect(okAudit.passed).toBe(true);
    expect(okAudit.scorePct).toBe(100);
    expect(
      okAudit.metricChecks.find((m) => m.label === "Strategy Annualized Return")
        ?.foundInReport,
    ).toBe(true);
    expect(
      okAudit.metricChecks.find(
        (m) => m.label === "Benchmark Annualized Return",
      )?.foundInReport,
    ).toBe(true);
  });

  it("verifies per-segment (H-NNN) dates and returnPct against the ledger in prose and tables", async () => {
    const bt = await buildBacktest();
    const h5 = bt.segments.find((s) => s.id === "H-005")!;
    const h9 = bt.segments.find((s) => s.id === "H-009")!;
    expect(h5.entryDate).toBe("2013-05-22");
    expect(h5.exitDate).toBe("2013-06-28");
    expect(h5.returnPct * 100).toBeCloseTo(-14.67, 1);
    expect(h9.entryDate).toBe("2014-07-03");
    expect(h9.exitDate).toBe("2015-07-10");

    const baseLines = [
      "## DSH 第 10 章复盘",
      "- 策略累计收益 -8.14%，基准累计收益 +88.44%。",
      "- 策略最大回撤 -59.82%（2015-06-12 至 2025-04-07），完整持有段上涨段占比 33.3%。",
    ];

    // 1. Exact maintainer reproducer: falsify H-005 return from -14.67% to +99.00%
    const badReturnMd = [
      ...baseLines,
      "- 最差持有段 H-005（2013-05-22 至 2013-06-28，收益率 +99.00%）。",
    ].join("\n");
    const badRetAudit = auditReportTraceability(badReturnMd, bt);
    expect(badRetAudit.passed).toBe(false);
    expect(badRetAudit.scorePct).toBeLessThan(100);
    expect(badRetAudit.summary).toContain("待复核");
    const h5RetCite = badRetAudit.citations.find((c) => c.token === "H-005");
    expect(h5RetCite?.verified).toBe(false);
    expect(h5RetCite?.detail).toContain("return claimed +99.00%");
    expect(h5RetCite?.detail).toContain("-14.67%");

    // 2. Exact maintainer reproducer: falsify H-005 dates to H-009's valid dates (2014-07-03..2015-07-10)
    const badDateMd = [
      ...baseLines,
      "- 最差持有段 H-005（2014-07-03 至 2015-07-10，收益率 -14.67%）。",
    ].join("\n");
    const badDateAudit = auditReportTraceability(badDateMd, bt);
    expect(badDateAudit.passed).toBe(false);
    expect(badDateAudit.scorePct).toBeLessThan(100);
    expect(badDateAudit.summary).toContain("待复核");
    const h5DateCite = badDateAudit.citations.find((c) => c.token === "H-005");
    expect(h5DateCite?.verified).toBe(false);
    expect(h5DateCite?.detail).toContain("2014-07-03 -> 2015-07-10");
    expect(h5DateCite?.detail).toContain("2013-05-22 -> 2013-06-28");

    // 3. Markdown table falsification on H-005 return & dates
    const badTableMd = [
      ...baseLines,
      "| 持有段 | 区间 | 收益率 |",
      "|---|---|---:|",
      "| H-005 | 2014-07-03 -> 2015-07-10 | +99.00% |",
    ].join("\n");
    const badTableAudit = auditReportTraceability(badTableMd, bt);
    expect(badTableAudit.passed).toBe(false);
    expect(
      badTableAudit.citations.find((c) => c.token === "H-005")?.verified,
    ).toBe(false);

    // 4. Accurate H-005 & H-009 in prose and Markdown table pass at 100%
    const goodMd = [
      ...baseLines,
      `- 最差持有段 H-005（2013-05-22 至 2013-06-28，收益率 -14.67%），最佳持有段 H-009（2014-07-03 至 2015-07-10，收益率 +84.79%）。`,
      "| 持有段 | 买入日 | 卖出日 | 收益率 |",
      "|---|---|---|---:|",
      "| H-005 | 2013-05-22 | 2013-06-28 | -14.67% |",
      "| H-009 | 2014-07-03 | 2015-07-10 | +84.79% |",
    ].join("\n");
    const goodAudit = auditReportTraceability(goodMd, bt);
    expect(goodAudit.passed).toBe(true);
    expect(goodAudit.scorePct).toBe(100);
    expect(goodAudit.citations.find((c) => c.token === "H-005")?.verified).toBe(
      true,
    );
    expect(goodAudit.citations.find((c) => c.token === "H-009")?.verified).toBe(
      true,
    );
  });

  it("flags falsified H-005 return or dates inside multi-line bullet blocks while ignoring unrelated loss-segment ratio prose", async () => {
    const bt = await buildBacktest();
    const cleanBlockReport = [
      "# DSH 第 10 章复盘",
      "策略累计收益 -8.14%，策略年化收益率 -0.59%，基准累计收益 +88.44%，基准年化收益率 +4.54%，最大回撤 -59.82%（2015-06-12 至 2025-04-07），上涨段占比 33.3%。",
      "",
      "**1. H-005 (亏损最大)**",
      "*   **交易编号**：买入 T-009 / 卖出 T-010",
      "*   **持有区间**：2013-05-22 至 2013-06-28",
      "*   **收益率**：**-14.67%**",
      "*   **归因分析**：2013 年基准上涨 +5.21%，策略大幅亏损。",
      "",
      "尽管策略在 2014-2015 年捕捉到了主要牛市（H-009），但其在震荡市和熊市中的高失败率（66.7% 亏损段）严重侵蚀了利润。",
    ].join("\n");

    const cleanAudit = auditReportTraceability(cleanBlockReport, bt);
    expect(cleanAudit.passed).toBe(true);
    expect(cleanAudit.scorePct).toBe(100);
    expect(cleanAudit.unverifiedCitationCount).toBe(0);

    const badRetBlock = cleanBlockReport.replace("**-14.67%**", "**+99.00%**");
    const badRetAudit = auditReportTraceability(badRetBlock, bt);
    expect(badRetAudit.passed).toBe(false);
    expect(badRetAudit.scorePct).toBeLessThan(100);
    const h5Ret = badRetAudit.citations.find((c) => c.token === "H-005");
    expect(h5Ret?.verified).toBe(false);
    expect(h5Ret?.detail).toContain("待复核");

    const badDateBlock = cleanBlockReport.replace(
      "2013-05-22 至 2013-06-28",
      "2014-07-03 至 2015-07-10",
    );
    const badDateAudit = auditReportTraceability(badDateBlock, bt);
    expect(badDateAudit.passed).toBe(false);
    expect(badDateAudit.scorePct).toBeLessThan(100);
    const h5Date = badDateAudit.citations.find((c) => c.token === "H-005");
    expect(h5Date?.verified).toBe(false);
    expect(h5Date?.detail).toContain("待复核");
  });

  it("flags swapped H-005 trade IDs (T-017/T-018) and falsified strategy max drawdown peak date (2014-07-03)", async () => {
    const bt = await buildBacktest();
    const cleanReport = [
      "# 量化投研复盘报告：中证全指 (000985.CSI)",
      "| 指标 | 策略 (Strategy) | 基准 (Benchmark) |",
      "| :--- | :--- | :--- |",
      "| **累计收益率** | **-8.14%** | **+88.44%** |",
      "| **最大回撤** | **-59.82%** | -57.85% |",
      "| **最大回撤峰谷** | 2015-06-12 -> 2025-04-07 | 2015-06-12 -> 2018-10-18 |",
      "| **上涨段占比** | 33.3% | N/A |",
      "",
      "**1. H-005 (亏损最大)**",
      "*   **交易编号**：买入 T-009 / 卖出 T-010",
      "*   **持有区间**：2013-05-22 至 2013-06-28",
      "*   **收益率**：**-14.67%**",
      "",
      "### 4.1 最大回撤深度分析",
      "*   **峰值日期**：2015-06-12",
      "*   **谷底日期**：2025-04-07",
      "策略最大回撤 -59.82%（2015-06-12 至 2025-04-07）。",
    ].join("\n");

    const cleanAudit = auditReportTraceability(cleanReport, bt);
    expect(cleanAudit.passed).toBe(true);
    expect(cleanAudit.scorePct).toBe(100);

    // 1. Replace H-005's T-009/T-010 with H-009's real trades T-017/T-018
    const swappedTradesReport = cleanReport.replace(
      "买入 T-009 / 卖出 T-010",
      "买入 T-017 / 卖出 T-018",
    );
    const swappedTradesAudit = auditReportTraceability(swappedTradesReport, bt);
    expect(swappedTradesAudit.passed).toBe(false);
    expect(swappedTradesAudit.scorePct).toBeLessThan(100);
    const h5Cite = swappedTradesAudit.citations.find(
      (c) => c.token === "H-005",
    );
    expect(h5Cite?.verified).toBe(false);
    expect(h5Cite?.detail).toContain("待复核");

    // 2. Replace strategy max drawdown peak date 2015-06-12 -> 2014-07-03 (table, bullet, prose)
    for (const [label, mutated] of [
      [
        "table",
        cleanReport.replace(
          "| **最大回撤峰谷** | 2015-06-12 -> 2025-04-07 |",
          "| **最大回撤峰谷** | 2014-07-03 -> 2025-04-07 |",
        ),
      ],
      [
        "bullet",
        cleanReport.replace(
          "**峰值日期**：2015-06-12",
          "**峰值日期**：2014-07-03",
        ),
      ],
      [
        "prose",
        cleanReport.replace(
          "策略最大回撤 -59.82%（2015-06-12 至 2025-04-07）",
          "策略最大回撤 -59.82%（2014-07-03 至 2025-04-07）",
        ),
      ],
    ] as const) {
      const a = auditReportTraceability(mutated, bt);
      expect(a.passed, `expected ${label} peak mutation to fail`).toBe(false);
      expect(a.scorePct).toBeLessThan(100);
      const peakMetric = a.metricChecks.find(
        (m) => m.label === "Max Drawdown Peak Date",
      );
      expect(peakMetric?.foundInReport).toBe(false);
      expect(peakMetric?.mismatchDetail).toContain("待复核");
    }
  });

  it("verifies cited signal (S-NNN) date & direction and ledger activity statistics (closed segments, signals, trades, avg holding days, exposure)", async () => {
    const bt = await buildBacktest();

    const cleanReport = [
      "# 量化投研复盘报告：中证全指 (000985.CSI)",
      "* **前瞻偏差审计**：经核实，所有 72 次模拟成交均严格发生在信号确认后的 T+1 日。",
      "| 指标 | 策略 | 基准 |",
      "|---|---|---|",
      "| 累计收益率 | -8.14% | +88.44% |",
      "| 最大回撤 | -59.82% | -57.85% |",
      "| 最大回撤峰谷 | 2015-06-12 -> 2025-04-07 | 2015-06-12 -> 2018-10-18 |",
      "| 上涨段占比 | 33.3% (12/36) | N/A |",
      "",
      "### 交易活跃度统计",
      "* **总信号数**：72 次（买入 36 次，卖出 36 次）",
      "* **完整持有段**：36 段",
      "* **平均持有天数**：51.89 天",
      "* **平均仓位暴露率**：51.9%",
      "",
      "首个信号 S-001 于 2012-02-22 发出买入信号。",
    ].join("\n");

    const ok = auditReportTraceability(cleanReport, bt);
    expect(ok.passed).toBe(true);
    expect(ok.scorePct).toBe(100);
    expect(ok.citations.find((c) => c.token === "S-001")?.verified).toBe(true);

    // 1. Falsify S-001 date (2013-05-22) and direction (卖出) — exact maintainer repro
    const badSig = auditReportTraceability(
      cleanReport.replace(
        "首个信号 S-001 于 2012-02-22 发出买入信号。",
        "S-001 于 2013-05-22 发出卖出信号。",
      ),
      bt,
    );
    expect(badSig.passed).toBe(false);
    expect(badSig.scorePct).toBeLessThan(100);
    const s1Cite = badSig.citations.find((c) => c.token === "S-001");
    expect(s1Cite?.verified).toBe(false);
    expect(s1Cite?.detail).toContain("待复核");
    expect(s1Cite?.detail).toContain("SELL");
    expect(s1Cite?.detail).toContain("2013-05-22");

    // 2. Falsify closed holding segments 36 -> 999 — exact maintainer repro
    const badClosedSegs = auditReportTraceability(
      cleanReport.replace("**完整持有段**：36 段", "**完整持有段**：999 段"),
      bt,
    );
    expect(badClosedSegs.passed).toBe(false);
    expect(badClosedSegs.scorePct).toBeLessThan(100);
    const closedCheck = badClosedSegs.metricChecks.find(
      (m) => m.label === "Closed Holding Segments",
    );
    expect(closedCheck?.foundInReport).toBe(false);
    expect(closedCheck?.mismatchDetail).toContain("999");

    // 3. Falsify total signals / buy signals / trades / avg holding days / exposure
    for (const [label, fromStr, toStr, expectedLabel] of [
      [
        "totalSignals",
        "总信号数**：72 次",
        "总信号数**：999 次",
        "Total Signals",
      ],
      ["buySignals", "买入 36 次", "买入 99 次", "Buy Signals"],
      [
        "totalTrades",
        "所有 72 次模拟成交",
        "所有 120 次模拟成交",
        "Total Trades",
      ],
      [
        "avgHold",
        "平均持有天数**：51.89 天",
        "平均持有天数**：99.00 天",
        "Average Holding Days",
      ],
      [
        "exposure",
        "平均仓位暴露率**：51.9%",
        "平均仓位暴露率**：88.0%",
        "Exposure Ratio",
      ],
    ] as const) {
      const a = auditReportTraceability(
        cleanReport.replace(fromStr, toStr),
        bt,
      );
      expect(a.passed, `expected ${label} mutation to fail`).toBe(false);
      expect(a.scorePct).toBeLessThan(100);
      const mc = a.metricChecks.find((m) => m.label === expectedLabel);
      expect(mc?.foundInReport).toBe(false);
      expect(mc?.mismatchDetail).toContain("待复核");
    }
  });

  it("flags falsified per-segment holding days (H-005 24d -> 999d) and falsified strategy final NAV / final equity", async () => {
    const bt = await buildBacktest();
    const cleanReport = [
      "# 中证全指 20/60 SMA 策略复盘",
      "| 指标 | 策略 (Strategy) | 基准 (Benchmark) |",
      "|---|---|---|",
      "| 累计收益率 | -8.14% | +88.44% |",
      "| 最大回撤 | -59.82% | -57.85% |",
      "| 最大回撤峰谷 | 2015-06-12 -> 2025-04-07 | 2015-06-12 -> 2018-10-18 |",
      "| 上涨段占比 | 33.3% (12/36) | N/A |",
      "| 策略累计净值 | 0.9186 | 1.8844 |",
      "",
      "**1. H-005 (亏损最大)**",
      "* **交易编号**：买入 T-009 / 卖出 T-010",
      "* **持有区间**：2013-05-22 至 2013-06-28",
      "* **收益率**：**-14.67%**",
      "* **归因分析**：持有仅 24 天。在 2013 年基准上涨 +5.21% 的背景下，策略大幅亏损。",
      "",
      "策略期末净值 0.9186，期末资金 91,864.33 元。",
    ].join("\n");

    const ok = auditReportTraceability(cleanReport, bt);
    expect(ok.passed).toBe(true);
    expect(ok.scorePct).toBe(100);

    // 1. Falsify H-005 holding days 24 -> 999 (exact maintainer repro)
    const badHold = auditReportTraceability(
      cleanReport.replace("持有仅 24 天", "持有仅 999 天"),
      bt,
    );
    expect(badHold.passed).toBe(false);
    expect(badHold.scorePct).toBeLessThan(100);
    const h5Cite = badHold.citations.find((c) => c.token === "H-005");
    expect(h5Cite?.verified).toBe(false);
    expect(h5Cite?.detail).toContain("holdingDays claimed 999d");

    // 2. Falsify Strategy Final NAV 88.00 and Final Equity 8,800,000.00 (exact maintainer repro)
    const badNavEq = auditReportTraceability(
      cleanReport.replace(
        "策略期末净值 0.9186，期末资金 91,864.33 元。",
        "策略期末净值 88.00，期末资金 8,800,000.00 元。",
      ),
      bt,
    );
    expect(badNavEq.passed).toBe(false);
    expect(badNavEq.scorePct).toBeLessThan(100);
    const navCheck = badNavEq.metricChecks.find(
      (m) => m.label === "Strategy Final NAV",
    );
    const eqCheck = badNavEq.metricChecks.find(
      (m) => m.label === "Strategy Final Equity",
    );
    expect(navCheck?.foundInReport).toBe(false);
    expect(navCheck?.mismatchDetail).toContain("待复核");
    expect(eqCheck?.foundInReport).toBe(false);
    expect(eqCheck?.mismatchDetail).toContain("待复核");
  });

  it("verifies execution timing claims (T+1 Close vs T+1 Open) in both directions against backtest config", async () => {
    const btClose = await buildBacktest();
    const csv = await readFile(CSI_CSV, "utf8");
    const parsed = parseOhlcvCsv(csv, { isIntraday: false });
    const ds: MarketDataset = {
      id: "ds-dsh-open-check",
      symbol: "000985.CSI",
      name: "中证全指",
      source: "unit-test bundled csv",
      cutoffDate: parsed.bars[parsed.bars.length - 1].date,
      cutoffTimezone: "Asia/Shanghai",
      isIntraday: false,
      createdAt: "2026-12-29T00:00:00Z",
      rowCount: parsed.bars.length,
      dateStart: parsed.bars[0].date,
      dateEnd: parsed.bars[parsed.bars.length - 1].date,
      audit: parsed.audit,
      bars: parsed.bars,
    };
    const btOpen = runBacktest(ds, {
      ...DEFAULT_DSH_CH10_CONFIG,
      executionTiming: "t1_open",
    });

    const closeReport = [
      "# 中证全指 20/60 SMA 策略投研复盘报告（T+1 Close）",
      "* **执行时机**：信号确认后 T+1 收盘价成交 (T+1 Close)",
      "| 指标 | 策略 | 基准 |",
      "|---|---|---|",
      "| 累计收益率 | -8.14% | +88.44% |",
      "| 最大回撤 | -59.82% | -57.85% |",
      "| 最大回撤峰谷 | 2015-06-12 -> 2025-04-07 | 2015-06-12 -> 2018-10-18 |",
      "| 上涨段占比 | 33.3% (12/36) | N/A |",
    ].join("\n");

    const okClose = auditReportTraceability(closeReport, btClose);
    expect(okClose.passed).toBe(true);
    expect(okClose.scorePct).toBe(100);
    expect(
      okClose.metricChecks.find((m) => m.label === "Execution Timing")
        ?.foundInReport,
    ).toBe(true);

    // Exact maintainer repro: change T+1 Close line to T+1 Open while backtest is t1_close
    const badClose = auditReportTraceability(
      closeReport.replace(
        "信号确认后 T+1 收盘价成交 (T+1 Close)",
        "信号确认后 T+1 开盘价成交 (T+1 Open)",
      ),
      btClose,
    );
    expect(badClose.passed).toBe(false);
    expect(badClose.scorePct).toBeLessThan(100);
    const badCloseTiming = badClose.metricChecks.find(
      (m) => m.label === "Execution Timing",
    );
    expect(badCloseTiming?.foundInReport).toBe(false);
    expect(badCloseTiming?.mismatchDetail).toContain("待复核");
    expect(badCloseTiming?.claimed).toBe("T+1 Open");

    // Reverse direction: t1_open backtest passes T+1 Open and flags T+1 Close
    const fmtPctSigned = (v: number) =>
      `${v > 0 ? "+" : ""}${(v * 100).toFixed(2)}%`;
    const openReport = [
      "# 中证全指 20/60 SMA 策略投研复盘报告（T+1 Open）",
      "* **执行时机**：信号确认后 T+1 开盘价成交 (T+1 Open)",
      "| 指标 | 策略 | 基准 |",
      "|---|---|---|",
      `| 累计收益率 | ${fmtPctSigned(btOpen.strategy.cumulativeReturn)} | ${fmtPctSigned(btOpen.benchmark.cumulativeReturn)} |`,
      `| 最大回撤 | ${(btOpen.strategy.maxDrawdown * 100).toFixed(2)}% | ${(btOpen.benchmark.maxDrawdown * 100).toFixed(2)}% |`,
      `| 最大回撤峰谷 | ${btOpen.strategy.maxDrawdownPeakDate} -> ${btOpen.strategy.maxDrawdownTroughDate} | ${btOpen.benchmark.maxDrawdownPeakDate} -> ${btOpen.benchmark.maxDrawdownTroughDate} |`,
      `| 上涨段占比 | ${(btOpen.extra.positiveSegmentRatio * 100).toFixed(1)}% (${btOpen.extra.positiveSegmentCount}/${btOpen.extra.closedSegmentCount}) | N/A |`,
    ].join("\n");

    const okOpen = auditReportTraceability(openReport, btOpen);
    expect(okOpen.passed).toBe(true);
    expect(okOpen.scorePct).toBe(100);

    const badOpen = auditReportTraceability(
      openReport.replace(
        "信号确认后 T+1 开盘价成交 (T+1 Open)",
        "信号确认后 T+1 收盘价成交 (T+1 Close)",
      ),
      btOpen,
    );
    expect(badOpen.passed).toBe(false);
    expect(badOpen.scorePct).toBeLessThan(100);
    expect(
      badOpen.metricChecks.find((m) => m.label === "Execution Timing")
        ?.foundInReport,
    ).toBe(false);
  });

  it("audits explicitly reported backtest configuration parameters (capital, costs, periods, MA type, date range, regime/position)", async () => {
    const bt = await buildBacktest();
    const baseReport = [
      "# 中证全指 (CSI All Share)（000985.CSI）20/60 SMA 策略投研复盘报告（T+1 Close）",
      "**策略类型**：双均线交叉策略 (Dual MA)",
      "**回测区间**：2011-11-01 至 2026-08-19",
      "## 1. 数据与规则口径",
      "* 均线类型：简单移动平均线 (SMA)",
      "* 短周期：20 日",
      "* 长周期：60 日",
      "* 执行时机：信号确认后 T+1 收盘价成交 (T+1 Close)",
      "* 初始资金：100,000 元",
      "* 交易成本：佣金 0 bps，滑点 0 bps",
      "* 当前状态：截至 2026-08-19，策略处于 **BEAR** 市场状态，仓位为 **CASH**（空仓）。",
      "| 指标 | 策略 | 基准 |",
      "|---|---|---|",
      "| 累计收益率 | -8.14% | +88.44% |",
      "| 最大回撤 | -59.82% | -57.85% |",
      "| 最大回撤峰谷 | 2015-06-12 -> 2025-04-07 | 2015-06-12 -> 2018-10-18 |",
      "| 上涨段占比 | 33.3% (12/36) | N/A |",
    ].join("\n");

    const ok = auditReportTraceability(baseReport, bt);
    expect(ok.passed).toBe(true);
    expect(ok.scorePct).toBe(100);

    // 1. Initial capital mismatch (100,000 -> 900,000)
    const badCap = auditReportTraceability(
      baseReport.replace("初始资金：100,000 元", "初始资金：900,000 元"),
      bt,
    );
    expect(badCap.passed).toBe(false);
    expect(badCap.scorePct).toBeLessThan(100);
    expect(
      badCap.metricChecks.find((m) => m.label === "Initial Capital")
        ?.mismatchDetail,
    ).toContain("待复核");

    // 2. Commission & slippage mismatch (0 -> 99 bps, both individual and combined wording)
    const badCostSplit = auditReportTraceability(
      baseReport.replace("佣金 0 bps，滑点 0 bps", "佣金 99 bps，滑点 99 bps"),
      bt,
    );
    expect(badCostSplit.passed).toBe(false);
    expect(badCostSplit.scorePct).toBeLessThan(100);
    expect(
      badCostSplit.metricChecks.find((m) => m.label === "Commission (bps)")
        ?.foundInReport,
    ).toBe(false);
    expect(
      badCostSplit.metricChecks.find((m) => m.label === "Slippage (bps)")
        ?.foundInReport,
    ).toBe(false);

    const badCostCombined = auditReportTraceability(
      baseReport.replace("佣金 0 bps，滑点 0 bps", "佣金、滑点各 99 bps"),
      bt,
    );
    expect(badCostCombined.passed).toBe(false);
    expect(
      badCostCombined.metricChecks.find((m) => m.label === "Commission (bps)")
        ?.foundInReport,
    ).toBe(false);
    expect(
      badCostCombined.metricChecks.find((m) => m.label === "Slippage (bps)")
        ?.foundInReport,
    ).toBe(false);

    // 3. Short/long period mismatch (20/60 -> 25/65, both separate lines and slash pair)
    const badPeriodsSeparate = auditReportTraceability(
      baseReport
        .replace("短周期：20 日", "短周期：25 日")
        .replace("长周期：60 日", "长周期：65 日"),
      bt,
    );
    expect(badPeriodsSeparate.passed).toBe(false);
    expect(
      badPeriodsSeparate.metricChecks.find((m) => m.label === "Short Period")
        ?.foundInReport,
    ).toBe(false);
    expect(
      badPeriodsSeparate.metricChecks.find((m) => m.label === "Long Period")
        ?.foundInReport,
    ).toBe(false);

    const badPeriodsPair = auditReportTraceability(
      baseReport.replace("20/60 SMA", "25/65 SMA"),
      bt,
    );
    expect(badPeriodsPair.passed).toBe(false);
    expect(
      badPeriodsPair.metricChecks.find((m) => m.label === "Short Period")
        ?.foundInReport,
    ).toBe(false);
    expect(
      badPeriodsPair.metricChecks.find((m) => m.label === "Long Period")
        ?.foundInReport,
    ).toBe(false);

    // 4. MA type, backtest date range, and current regime/position mismatches
    const badMaType = auditReportTraceability(
      baseReport
        .replace("20/60 SMA", "20/60 EMA")
        .replace("简单移动平均线 (SMA)", "指数移动平均线 (EMA)"),
      bt,
    );
    expect(badMaType.passed).toBe(false);
    expect(
      badMaType.metricChecks.find((m) => m.label === "MA Type")?.foundInReport,
    ).toBe(false);

    const badDateRange = auditReportTraceability(
      baseReport.replace(
        "回测区间**：2011-11-01 至 2026-08-19",
        "回测区间**：2015-01-05 至 2026-08-19",
      ),
      bt,
    );
    expect(badDateRange.passed).toBe(false);
    expect(
      badDateRange.metricChecks.find((m) => m.label === "Backtest Start Date")
        ?.foundInReport,
    ).toBe(false);

    const badState = auditReportTraceability(
      baseReport.replace(
        "策略处于 **BEAR** 市场状态，仓位为 **CASH**",
        "策略处于 **BULL** 市场状态，仓位为 **LONG**",
      ),
      bt,
    );
    expect(badState.passed).toBe(false);
    expect(
      badState.metricChecks.find((m) => m.label === "Current Regime")
        ?.foundInReport,
    ).toBe(false);
    expect(
      badState.metricChecks.find((m) => m.label === "Current Position")
        ?.foundInReport,
    ).toBe(false);
  });

  it("catches unit-in-label costs, zero short period, mismatched asset symbol/name, and 持仓天数 drift", async () => {
    const bt = await buildBacktest();
    const baseReport = [
      "# 中证全指 (CSI All Share)（000985.CSI）20/60 SMA 策略投研复盘报告（T+1 Close）",
      "**标的资产**：中证全指 (000985.CSI)",
      "## 1. 数据与规则口径",
      "* 均线类型：简单移动平均线 (SMA)",
      "* 短周期：20 日",
      "* 长周期：60 日",
      "* 执行时机：信号确认后 T+1 收盘价成交 (T+1 Close)",
      "* 初始资金：100,000 元",
      "* 交易成本：佣金（bps）：0，滑点（bps）：0",
      "### H-005",
      "* 持有区间：2013-05-22 至 2013-06-28，收益率 -14.67%，持仓 24 天。",
      "| 指标 | 策略 | 基准 |",
      "|---|---|---|",
      "| 累计收益率 | -8.14% | +88.44% |",
      "| 最大回撤 | -59.82% | -57.85% |",
      "| 最大回撤峰谷 | 2015-06-12 -> 2025-04-07 | 2015-06-12 -> 2018-10-18 |",
      "| 上涨段占比 | 33.3% (12/36) | N/A |",
    ].join("\n");

    const okZh = auditReportTraceability(baseReport, bt);
    expect(okZh.passed).toBe(true);
    expect(okZh.scorePct).toBe(100);

    // 1. Unit in label (ZH): 佣金（bps）：99，滑点（bps）：99
    const badZhUnit = auditReportTraceability(
      baseReport.replace(
        "佣金（bps）：0，滑点（bps）：0",
        "佣金（bps）：99，滑点（bps）：99",
      ),
      bt,
    );
    expect(badZhUnit.passed).toBe(false);
    expect(badZhUnit.scorePct).toBeLessThan(100);
    expect(
      badZhUnit.metricChecks.find((m) => m.label === "Commission (bps)")
        ?.foundInReport,
    ).toBe(false);
    expect(
      badZhUnit.metricChecks.find((m) => m.label === "Slippage (bps)")
        ?.foundInReport,
    ).toBe(false);

    // 2. Unit in label (EN): Commission (bps): 99, Slippage (bps): 99
    const okEnUnit = auditReportTraceability(
      baseReport.replace(
        "佣金（bps）：0，滑点（bps）：0",
        "Commission (bps): 0, Slippage (bps): 0",
      ),
      bt,
    );
    expect(okEnUnit.passed).toBe(true);
    expect(okEnUnit.scorePct).toBe(100);

    const badEnUnit = auditReportTraceability(
      baseReport.replace(
        "佣金（bps）：0，滑点（bps）：0",
        "Commission (bps): 99, Slippage (bps): 99",
      ),
      bt,
    );
    expect(badEnUnit.passed).toBe(false);
    expect(badEnUnit.scorePct).toBeLessThan(100);

    // 3. Zero short period: 短周期：0 日
    const badZeroPeriod = auditReportTraceability(
      baseReport.replace("短周期：20 日", "短周期：0 日"),
      bt,
    );
    expect(badZeroPeriod.passed).toBe(false);
    expect(
      badZeroPeriod.metricChecks.find((m) => m.label === "Short Period")
        ?.foundInReport,
    ).toBe(false);

    // 4. Mismatched asset & symbol: 沪深 300（000300.SH）
    const badAsset = auditReportTraceability(
      baseReport.replace(
        "**标的资产**：中证全指 (000985.CSI)",
        "**标的资产**：沪深 300（000300.SH）",
      ),
      bt,
    );
    expect(badAsset.passed).toBe(false);
    expect(
      badAsset.metricChecks.find((m) => m.label === "Dataset Symbol")
        ?.foundInReport,
    ).toBe(false);
    expect(
      badAsset.metricChecks.find((m) => m.label === "Dataset Asset")
        ?.foundInReport,
    ).toBe(false);

    // 5. Segment holding days with 持仓 wording: 持仓 999 天
    const badHold = auditReportTraceability(
      baseReport.replace("持仓 24 天", "持仓 999 天"),
      bt,
    );
    expect(badHold.passed).toBe(false);
    expect(badHold.citations.find((c) => c.token === "H-005")?.verified).toBe(
      false,
    );
  });
});
