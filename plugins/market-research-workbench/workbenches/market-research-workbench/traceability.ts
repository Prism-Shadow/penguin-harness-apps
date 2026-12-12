import type {
  BacktestResult,
  TraceabilityAudit,
  TraceabilityCitationCheck,
  TraceabilityMetricCheck,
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
    })),
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Programmatically audit every cited trade ID, holding segment ID, signal ID,
 * ISO date, and core numeric KPI in an AI-generated report against the exact
 * backtest ledger.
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

  const scanIds = (
    re: RegExp,
    kind: "trade" | "segment" | "signal",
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

  scanIds(/\bT-\d{2,}\b/g, "trade", (id) => {
    const t = tradeMap.get(id);
    return t
      ? `${t.side} on ${t.fillDate} (${t.fillBasis}, raw=${t.rawPrice.toFixed(2)}, signal ${t.signalDate})`
      : null;
  });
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
      : `Found ${unverifiedCitationCount} unverified citation(s)/date(s) out of ${citations.length}; ${matchedMetrics}/${metricChecks.length} core KPIs matched.`;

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
