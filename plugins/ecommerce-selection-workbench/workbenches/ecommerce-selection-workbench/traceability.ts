import type {
  AnalysisSnapshot,
  CitationItem,
  CommerceDataset,
  MetricAuditItem,
  ReportTraceabilityAudit,
  ReviewRow,
} from "./types.js";

const MAX_LEDGER_SKUS = 60;
const MAX_LEDGER_REVIEWS = 80;

function fmtPct(v: number, digits = 2): string {
  const n = Math.abs(v) < 1e-12 ? 0 : v * 100;
  return `${n.toFixed(digits)}%`;
}

function fmtSignedPct(v: number, digits = 2): string {
  const n = Math.abs(v) < 1e-12 ? 0 : v * 100;
  return `${n >= 0 ? "+" : ""}${n.toFixed(digits)}%`;
}

function sanitizeMdCell(raw: string): string {
  return String(raw ?? "")
    .replace(/[\r\n]+/g, " ")
    .replace(/\|/g, "/")
    .replace(/<\/?(?:untrusted_[a-z0-9_-]*)[^>]*>/gi, "[tag]")
    .trim();
}

/**
 * Round-robin review sampling across ranked SKUs so early high-volume SKUs
 * never starve review coverage for later candidate SKUs in large datasets.
 */
function selectBalancedReviews(
  reviews: ReviewRow[],
  rankedSkuIds: string[],
  limit: number,
): ReviewRow[] {
  if (reviews.length <= limit) return reviews;
  const buckets = new Map<string, ReviewRow[]>();
  for (const sku of rankedSkuIds) buckets.set(sku, []);
  const overflow: ReviewRow[] = [];
  for (const r of reviews) {
    const b = buckets.get(r.productId);
    if (b) b.push(r);
    else overflow.push(r);
  }
  const orderedBuckets = [
    ...rankedSkuIds.map((id) => buckets.get(id)!).filter((b) => b.length > 0),
    ...(overflow.length > 0 ? [overflow] : []),
  ];
  const selected: ReviewRow[] = [];
  let round = 0;
  while (selected.length < limit) {
    let added = false;
    for (const b of orderedBuckets) {
      if (round < b.length) {
        selected.push(b[round]);
        added = true;
        if (selected.length >= limit) break;
      }
    }
    if (!added) break;
    round++;
  }
  return selected;
}

/**
 * Builds the exact deterministic evidence ledger passed to the PenguinHarness Agent.
 * Every product metric, source row number, promo simulation figure, and review quote
 * is sanitized against Markdown table breaks and XML delimiter breakout.
 */
export function buildEvidenceLedger(
  dataset: CommerceDataset,
  analysis: AnalysisSnapshot,
): string {
  const simBySku = new Map(
    analysis.promoSimulations.map((s) => [s.productId, s]),
  );
  const productsToEmit = analysis.products.slice(0, MAX_LEDGER_SKUS);

  const lines: string[] = [
    `Dataset: ${sanitizeMdCell(dataset.name)} | Source: ${sanitizeMdCell(dataset.source)} | Currency: ${sanitizeMdCell(analysis.currency)}`,
    `Portfolio: ${analysis.portfolio.skuCount} SKUs | 30d GMV=${analysis.portfolio.totalGmv30d.toFixed(2)} | 30d Gross Profit=${analysis.portfolio.totalGrossProfit30d.toFixed(2)} (Weighted Gross Margin ${fmtPct(analysis.portfolio.weightedGrossMarginRate)}) | 30d Net Profit=${analysis.portfolio.totalNetProfit30d.toFixed(2)}`,
    `Top Selection SKU: ${analysis.portfolio.topSelectionSkuId ?? "N/A"} | Highest Gross Margin SKU: ${analysis.portfolio.highestMarginSkuId ?? "N/A"} | Highest Risk SKU: ${analysis.portfolio.highestRiskSkuId ?? "N/A"}`,
    `Promotion Config: mode=${analysis.promoConfig.mode}, discountRate=${fmtPct(analysis.promoConfig.discountRate, 1)}, targetPrice=${analysis.promoConfig.targetPrice ?? "none"}, extraPromoCostPerUnit=${analysis.promoConfig.extraPromoCostPerUnit.toFixed(2)}, overrides=${Object.keys(analysis.promoConfig.skuOverrides).length}`,
    "",
    "### Calculation Assumptions",
    `- Gross Profit: ${analysis.assumptions.grossProfitFormula}`,
    `- Gross Break-Even: ${analysis.assumptions.grossBreakEvenFormula}`,
    `- Net Contribution: ${analysis.assumptions.netContributionFormula}`,
    `- Inventory DOS: ${analysis.assumptions.inventoryFormula}`,
    "",
    `### Product Operations & Promotion Ledger (top ${productsToEmit.length} of ${analysis.products.length} ranked by Selection Score)`,
    "| Rank | Product ID | Row | Title | Category | Price | Cost | UnitGP | GrossMargin | NetUnit | NetMargin | Sales30d | Inv | DOS | Pressure | Return | CVR | Rating | Score | Tier | PromoPrice | PostUnitGP | PostGM | GrossBE Lift | NetBE Lift |",
    "|---:|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|---:|---|---:|---:|---:|---|---|",
  ];

  productsToEmit.forEach((p, idx) => {
    const sim = simBySku.get(p.productId);
    const gBe =
      !sim || sim.grossBreakEvenLiftPct === null
        ? (sim?.grossBreakEvenStatus ?? "N/A")
        : `${fmtSignedPct(sim.grossBreakEvenLiftPct)} (${sim.grossBreakEvenUnits30d}u)`;
    const nBe =
      !sim || sim.netBreakEvenLiftPct === null
        ? (sim?.netBreakEvenStatus ?? "N/A")
        : `${fmtSignedPct(sim.netBreakEvenLiftPct)} (${sim.netBreakEvenUnits30d}u)`;

    lines.push(
      `| ${idx + 1} | ${sanitizeMdCell(p.productId)} | #${p.rowNumber} | ${sanitizeMdCell(p.title)} | ${sanitizeMdCell(p.category)} | ${p.salePrice.toFixed(2)} | ${p.unitCost.toFixed(2)} | ${p.unitGrossProfit.toFixed(2)} | ${fmtPct(p.grossMarginRate)} | ${p.netUnitContribution.toFixed(2)} | ${fmtPct(p.netContributionMargin)} | ${p.sales30d} | ${p.inventory} | ${p.daysOfInventory === null ? "INF" : p.daysOfInventory.toFixed(1) + "d"} | ${p.inventoryPressure} | ${fmtPct(p.returnRate, 1)} | ${fmtPct(p.conversionRate, 1)} | ${p.ratingAvg ?? "N/A"} | ${p.selectionScore.toFixed(2)} | ${p.tier} | ${sim ? sim.postSalePrice.toFixed(2) : "N/A"} | ${sim ? sim.postUnitGrossProfit.toFixed(2) : "N/A"} | ${sim ? fmtPct(sim.postGrossMarginRate) : "N/A"} | ${gBe} | ${nBe} |`,
    );
  });
  if (analysis.products.length > productsToEmit.length) {
    lines.push(
      `... (${analysis.products.length - productsToEmit.length} additional lower-ranked SKUs omitted from prompt context)`,
    );
  }

  lines.push("");
  const reviewsToEmit = selectBalancedReviews(
    dataset.reviews,
    productsToEmit.map((p) => p.productId),
    MAX_LEDGER_REVIEWS,
  );
  lines.push(
    `### Customer & Competitor Review Corpus (showing ${reviewsToEmit.length} of ${dataset.reviews.length} balanced across SKUs)`,
  );
  for (const r of reviewsToEmit) {
    lines.push(
      `- [${sanitizeMdCell(r.reviewId)}] (row #${r.rowNumber}, ${sanitizeMdCell(r.productId)}, ${r.sourceType}, ${r.rating}★, ${r.reviewDate || "undated"}, ${sanitizeMdCell(r.channel)}): ${sanitizeMdCell(r.content)}`,
    );
  }
  if (dataset.reviews.length > reviewsToEmit.length) {
    lines.push(
      `... (${dataset.reviews.length - reviewsToEmit.length} additional reviews omitted from prompt context)`,
    );
  }

  return lines.join("\n");
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function addCommaVariants(numStr: string, out: Set<string>): void {
  out.add(numStr);
  const [intPart, fracPart] = numStr.split(".");
  if (intPart.length > 3) {
    const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    out.add(fracPart !== undefined ? `${grouped}.${fracPart}` : grouped);
  }
}

function hasExactNumericToken(text: string, expected: string): boolean {
  const trimmed = expected.trim();
  if (!trimmed) return false;
  const isPct = trimmed.endsWith("%");
  const numericCore = isPct ? trimmed.slice(0, -1) : trimmed;
  const cleanNum = numericCore.replace(/^\+/, "").replace(/,/g, "");
  const numVal = Number(cleanNum);
  const isZero = Number.isFinite(numVal) && Math.abs(numVal) < 1e-9;
  const isNeg = !isZero && cleanNum.startsWith("-");
  const absStr = cleanNum.startsWith("-") ? cleanNum.slice(1) : cleanNum;

  const candidates = new Set<string>();
  addCommaVariants(absStr, candidates);
  if (Number.isFinite(numVal)) {
    const absVal = Math.abs(numVal);
    addCommaVariants(absVal.toFixed(2), candidates);
    addCommaVariants(absVal.toFixed(1), candidates);
    if (Math.abs(absVal - Math.round(absVal)) < 0.005) {
      addCommaVariants(String(Math.round(absVal)), candidates);
    }
  }

  for (const c of candidates) {
    const signPattern = isZero
      ? "(?:[+\\-−]?)"
      : isNeg
        ? "[-−]"
        : "(?:\\+|(?<![-−\\d.,]))";
    const suffix = isPct ? "\\s*%" : "(?![\\d.%])";
    const re = new RegExp(
      `(?<![\\d,])${signPattern}${escapeRegExp(c)}${suffix}`,
    );
    if (re.test(text)) return true;
  }
  return false;
}

/**
 * Deterministically audits an AI-generated selection & strategy report against the
 * active product operations table, promotion simulations, and review corpus.
 */
export function auditReportTraceability(
  markdown: string,
  dataset: CommerceDataset,
  analysis: AnalysisSnapshot,
): ReportTraceabilityAudit {
  const productById = new Map(analysis.products.map((p) => [p.productId, p]));
  const reviewById = new Map(dataset.reviews.map((r) => [r.reviewId, r]));
  const simBySku = new Map(
    analysis.promoSimulations.map((s) => [s.productId, s]),
  );

  const citations: CitationItem[] = [];
  const seenSkuTokens = new Set<string>();
  const seenReviewTokens = new Set<string>();

  // 1. Check all explicit SKU-<digits...> identifiers cited in the report
  // (requiring at least one digit avoids falsely flagging English prose like "SKU-level" or "SKU-based")
  for (const m of markdown.matchAll(/\bSKU-(?=[A-Z0-9_-]*\d)[A-Z0-9_-]+\b/gi)) {
    const raw = m[0];
    const upper = raw.toUpperCase();
    if (seenSkuTokens.has(upper)) continue;
    seenSkuTokens.add(upper);
    const matched =
      productById.get(raw) ??
      analysis.products.find((p) => p.productId.toUpperCase() === upper);
    if (matched) {
      citations.push({
        token: matched.productId,
        kind: "sku",
        verified: true,
        detail: `Row #${matched.rowNumber} (${matched.title}): GM=${fmtPct(matched.grossMarginRate)}, Net=${matched.netUnitContribution.toFixed(2)}, Score=${matched.selectionScore.toFixed(2)}`,
      });
    } else {
      citations.push({
        token: raw,
        kind: "sku",
        verified: false,
        detail: `Cited SKU "${raw}" does not exist in the active product operations table.`,
      });
    }
  }

  // Also detect custom non-"SKU-<digit>" product IDs present in dataset if cited verbatim
  for (const p of analysis.products) {
    if (seenSkuTokens.has(p.productId.toUpperCase())) continue;
    const re = new RegExp(
      `(?<![A-Za-z0-9_-])${escapeRegExp(p.productId)}(?![A-Za-z0-9_-])`,
    );
    if (re.test(markdown)) {
      seenSkuTokens.add(p.productId.toUpperCase());
      citations.push({
        token: p.productId,
        kind: "sku",
        verified: true,
        detail: `Row #${p.rowNumber} (${p.title}): GM=${fmtPct(p.grossMarginRate)}, Net=${p.netUnitContribution.toFixed(2)}, Score=${p.selectionScore.toFixed(2)}`,
      });
    }
  }

  // 2. Check all explicit R-<digits> review IDs (including 1-digit R-1..R-9)
  for (const m of markdown.matchAll(/\bR-\d+\b/gi)) {
    const raw = m[0];
    const upper = raw.toUpperCase();
    if (seenReviewTokens.has(upper)) continue;
    seenReviewTokens.add(upper);
    const matched =
      reviewById.get(raw) ??
      dataset.reviews.find((r) => r.reviewId.toUpperCase() === upper);
    if (matched) {
      citations.push({
        token: matched.reviewId,
        kind: "review",
        verified: true,
        detail: `Row #${matched.rowNumber} (${matched.productId}, ${matched.sourceType}, ${matched.rating}★): "${matched.content.slice(0, 60)}"`,
      });
    } else {
      citations.push({
        token: raw,
        kind: "review",
        verified: false,
        detail: `Cited review "${raw}" does not exist in the active review corpus.`,
      });
    }
  }

  // Also detect custom non-"R-<digits>" review IDs (including short IDs like "C1" or "#1")
  for (const r of dataset.reviews) {
    if (seenReviewTokens.has(r.reviewId.toUpperCase())) continue;
    const isShortNumeric = /^\d{1,2}$/.test(r.reviewId);
    const re = isShortNumeric
      ? new RegExp(
          `(?:review\\s*#?|评论\\s*#?|\\[)${escapeRegExp(r.reviewId)}(?![A-Za-z0-9_-])`,
          "i",
        )
      : new RegExp(
          `(?<![A-Za-z0-9_-])${escapeRegExp(r.reviewId)}(?![A-Za-z0-9_-])`,
        );
    if (re.test(markdown)) {
      seenReviewTokens.add(r.reviewId.toUpperCase());
      citations.push({
        token: r.reviewId,
        kind: "review",
        verified: true,
        detail: `Row #${r.rowNumber} (${r.productId}, ${r.sourceType}, ${r.rating}★): "${r.content.slice(0, 60)}"`,
      });
    }
  }

  // 3. Verify key deterministic commercial metrics (deduplicated when top SKU == highest margin SKU)
  const metricChecks: MetricAuditItem[] = [];
  const topSku = analysis.products[0];
  const runnerUpSku = analysis.products[1];
  const highestMarginSku = analysis.portfolio.highestMarginSkuId
    ? productById.get(analysis.portfolio.highestMarginSkuId)
    : undefined;
  const highestRiskSku = analysis.portfolio.highestRiskSkuId
    ? productById.get(analysis.portfolio.highestRiskSkuId)
    : undefined;

  if (topSku) {
    metricChecks.push({
      label: `Top Ranked SKU (${topSku.productId}) Gross Margin`,
      expected: fmtPct(topSku.grossMarginRate),
      foundInReport: hasExactNumericToken(
        markdown,
        fmtPct(topSku.grossMarginRate),
      ),
    });
    const topSim = simBySku.get(topSku.productId);
    if (topSim && topSim.grossBreakEvenLiftPct !== null) {
      const expectedLift = fmtSignedPct(topSim.grossBreakEvenLiftPct);
      metricChecks.push({
        label: `Top SKU (${topSku.productId}) Promo Break-Even Lift`,
        expected: expectedLift,
        foundInReport: hasExactNumericToken(markdown, expectedLift),
      });
    } else if (
      topSim &&
      (topSim.grossBreakEvenStatus === "post_unprofitable" ||
        topSim.grossBreakEvenStatus === "pre_unprofitable")
    ) {
      metricChecks.push({
        label: `Top SKU (${topSku.productId}) Unprofitable Promo Warning`,
        expected: "UNPROFITABLE / 无法保本",
        foundInReport: /unprofitable|无法保本|亏损|负毛利/i.test(markdown),
      });
    }
  }

  if (highestMarginSku && highestMarginSku.productId !== topSku?.productId) {
    metricChecks.push({
      label: `Highest Margin SKU (${highestMarginSku.productId}) Gross Margin`,
      expected: fmtPct(highestMarginSku.grossMarginRate),
      foundInReport: hasExactNumericToken(
        markdown,
        fmtPct(highestMarginSku.grossMarginRate),
      ),
    });
  } else if (
    runnerUpSku &&
    runnerUpSku.productId !== highestRiskSku?.productId
  ) {
    metricChecks.push({
      label: `Runner-Up SKU (${runnerUpSku.productId}) Gross Margin`,
      expected: fmtPct(runnerUpSku.grossMarginRate),
      foundInReport: hasExactNumericToken(
        markdown,
        fmtPct(runnerUpSku.grossMarginRate),
      ),
    });
  }

  if (highestRiskSku && highestRiskSku.productId !== topSku?.productId) {
    metricChecks.push({
      label: `Highest Risk SKU (${highestRiskSku.productId}) Return Rate`,
      expected: fmtPct(highestRiskSku.returnRate, 1),
      foundInReport: hasExactNumericToken(
        markdown,
        fmtPct(highestRiskSku.returnRate, 1),
      ),
    });
  }

  metricChecks.push({
    label: "Portfolio Weighted Gross Margin",
    expected: fmtPct(analysis.portfolio.weightedGrossMarginRate),
    foundInReport: hasExactNumericToken(
      markdown,
      fmtPct(analysis.portfolio.weightedGrossMarginRate),
    ),
  });

  const verifiedCitationCount = citations.filter((c) => c.verified).length;
  const unverifiedCitationCount = citations.filter((c) => !c.verified).length;
  const verifiedSkuCount = citations.filter(
    (c) => c.kind === "sku" && c.verified,
  ).length;
  const verifiedReviewCount = citations.filter(
    (c) => c.kind === "review" && c.verified,
  ).length;

  const matchedMetricCount = metricChecks.filter((m) => m.foundInReport).length;
  const totalChecked = citations.length + metricChecks.length;
  const totalPassed = verifiedCitationCount + matchedMetricCount;
  const scorePct =
    totalChecked > 0 ? Math.round((totalPassed / totalChecked) * 100) : 0;

  const minReviewReq = dataset.reviews.length > 0 ? 1 : 0;
  const passed =
    unverifiedCitationCount === 0 &&
    verifiedSkuCount >= 1 &&
    verifiedReviewCount >= minReviewReq &&
    matchedMetricCount >= Math.ceil(metricChecks.length * 0.6);

  const summary = passed
    ? `Verified ${verifiedSkuCount} SKU & ${verifiedReviewCount} review citations (0 unverified) and ${matchedMetricCount}/${metricChecks.length} core metrics (score ${scorePct}%).`
    : `Audit flagged ${unverifiedCitationCount} unverified citation(s), ${verifiedSkuCount} verified SKU(s), ${verifiedReviewCount} verified review(s), and ${matchedMetricCount}/${metricChecks.length} core metrics (score ${scorePct}%).`;

  return {
    passed,
    verifiedCitationCount,
    unverifiedCitationCount,
    verifiedSkuCount,
    verifiedReviewCount,
    citations,
    metricChecks,
    scorePct,
    summary,
  };
}
