import type {
  AnalysisSnapshot,
  CitationItem,
  ClaimedMetricCheck,
  CommerceDataset,
  MetricAuditItem,
  ProductMetrics,
  RecommendationBindingCheck,
  ReportTraceabilityAudit,
  ReviewRow,
  SkuPromoSimulation,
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
    "| Rank | Product ID | Row | Title | Category | Price | Cost | UnitGP | GrossMargin | NetUnit | NetMargin | Sales30d | Inv | DOS | Pressure | Return | CVR | Rating | Score | Tier | PromoPrice | PostUnitGP | PostGM | PostNetUnit | GrossBE Lift | NetBE Lift |",
    "|---:|---|---:|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---|---:|---:|---:|---:|---|---:|---:|---:|---:|---|---|",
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
      `| ${idx + 1} | ${sanitizeMdCell(p.productId)} | #${p.rowNumber} | ${sanitizeMdCell(p.title)} | ${sanitizeMdCell(p.category)} | ${p.salePrice.toFixed(2)} | ${p.unitCost.toFixed(2)} | ${p.unitGrossProfit.toFixed(2)} | ${fmtPct(p.grossMarginRate)} | ${p.netUnitContribution.toFixed(2)} | ${fmtPct(p.netContributionMargin)} | ${p.sales30d} | ${p.inventory} | ${p.daysOfInventory === null ? "INF" : p.daysOfInventory.toFixed(1) + "d"} | ${p.inventoryPressure} | ${fmtPct(p.returnRate, 1)} | ${fmtPct(p.conversionRate, 1)} | ${p.ratingAvg ?? "N/A"} | ${p.selectionScore.toFixed(2)} | ${p.tier} | ${sim ? sim.postSalePrice.toFixed(2) : "N/A"} | ${sim ? sim.postUnitGrossProfit.toFixed(2) : "N/A"} | ${sim ? fmtPct(sim.postGrossMarginRate) : "N/A"} | ${sim ? sim.postNetUnitContribution.toFixed(2) : "N/A"} | ${gBe} | ${nBe} |`,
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
    const srcLabel =
      r.sourceType === "competitor"
        ? `competitor-contrast for ${sanitizeMdCell(r.productId)}`
        : `own-review for ${sanitizeMdCell(r.productId)}`;
    lines.push(
      `- [${sanitizeMdCell(r.reviewId)}] (row #${r.rowNumber}, ${srcLabel}, ${r.rating}★, ${r.reviewDate || "undated"}, ${sanitizeMdCell(r.channel)}): ${sanitizeMdCell(r.content)}`,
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

interface ParsedStatement {
  location: string;
  text: string;
  skuId: string | null;
  explicitSkusInSentence: string[];
  isAppendix: boolean;
  hasDedicatedCompetitorContext: boolean;
  tableCells?: { headers: string[]; cells: string[] };
}

const APPENDIX_HEADING_RE =
  /^\s*(?:#{1,4}\s+|\*\*)[^*\n]{0,20}(?:附录|附表|数据附表|原始账本|原始数据|参考账本|appendix|reference\s+ledger|raw\s+ledger|traceability\s+verification\s+ledger)/i;
const COMPETITOR_CUE_RE =
  /(?:竞品|竞争对手|同行|对照证据|对照|对标|对比竞品|反例|\bcompetitor\b|\bcompetitors\b|\brival\b|\bbenchmark\b|\bcontrast\b)/i;
const OWN_CUE_RE = /(?:自有|本品|自身|\bown\b)/i;

function stripMarkdownFormatting(s: string): string {
  return s.replace(/[*_`~]/g, "");
}

function splitMdTableRow(line: string): string[] {
  let trimmed = line.trim();
  if (trimmed.startsWith("|")) trimmed = trimmed.slice(1);
  if (trimmed.endsWith("|")) trimmed = trimmed.slice(0, -1);
  return trimmed.split("|").map((c) => c.trim());
}

function isMdTableSeparator(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("-")) return false;
  return /^\|?[\s:|-]+\|?$/.test(trimmed);
}

function isMdTableRow(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed.includes("|")) return false;
  return trimmed.startsWith("|") || (trimmed.match(/\|/g)?.length ?? 0) >= 2;
}

function findSkuOccurrencesInText(
  text: string,
  knownSkus: ProductMetrics[],
  knownSkuByUpper: Map<string, ProductMetrics>,
): Array<{ skuId: string; start: number; end: number }> {
  const hits: Array<{ skuId: string; start: number; end: number }> = [];
  const usedRanges: Array<[number, number]> = [];
  const overlaps = (s: number, e: number): boolean =>
    usedRanges.some(([rs, re]) => s < re && e > rs);

  // Match known SKUs longest-first so custom IDs (e.g. ITEM-1) and SKU-xxx both resolve accurately
  const sorted = [...knownSkus].sort(
    (a, b) => b.productId.length - a.productId.length,
  );
  for (const p of sorted) {
    const re = new RegExp(
      `(?<![A-Za-z0-9_-])${escapeRegExp(p.productId)}(?![A-Za-z0-9_-])`,
      "gi",
    );
    for (const m of text.matchAll(re)) {
      const start = m.index ?? 0;
      const end = start + m[0].length;
      if (overlaps(start, end)) continue;
      usedRanges.push([start, end]);
      hits.push({ skuId: p.productId, start, end });
    }
  }
  // Also catch unknown SKU-<digits> mentions so they participate in segmentation
  for (const m of text.matchAll(/\bSKU-(?=[A-Z0-9_-]*\d)[A-Z0-9_-]+\b/gi)) {
    const start = m.index ?? 0;
    const end = start + m[0].length;
    if (overlaps(start, end)) continue;
    const canonical =
      knownSkuByUpper.get(m[0].toUpperCase())?.productId ?? m[0];
    usedRanges.push([start, end]);
    hits.push({ skuId: canonical, start, end });
  }
  return hits.sort((a, b) => a.start - b.start);
}

function findReviewOccurrencesInText(
  text: string,
  knownReviews: ReviewRow[],
  knownReviewByUpper: Map<string, ReviewRow>,
): Array<{ reviewId: string; start: number; end: number }> {
  const hits: Array<{ reviewId: string; start: number; end: number }> = [];
  const usedRanges: Array<[number, number]> = [];
  const overlaps = (s: number, e: number): boolean =>
    usedRanges.some(([rs, re]) => s < re && e > rs);

  const sorted = [...knownReviews].sort(
    (a, b) => b.reviewId.length - a.reviewId.length,
  );
  for (const r of sorted) {
    const isShortNumeric = /^\d{1,2}$/.test(r.reviewId);
    const re = isShortNumeric
      ? new RegExp(
          `(?:review\\s*#?|评论\\s*#?|\\[)(${escapeRegExp(r.reviewId)})(?![A-Za-z0-9_-])`,
          "gi",
        )
      : new RegExp(
          `(?<![A-Za-z0-9_-])(${escapeRegExp(r.reviewId)})(?![A-Za-z0-9_-])`,
          "gi",
        );
    for (const m of text.matchAll(re)) {
      const tokenOffset = m[0].lastIndexOf(m[1]);
      const start = (m.index ?? 0) + Math.max(0, tokenOffset);
      const end = start + m[1].length;
      if (overlaps(start, end)) continue;
      usedRanges.push([start, end]);
      hits.push({ reviewId: r.reviewId, start, end });
    }
  }
  for (const m of text.matchAll(/\bR-\d+\b/gi)) {
    const start = m.index ?? 0;
    const end = start + m[0].length;
    if (overlaps(start, end)) continue;
    const canonical =
      knownReviewByUpper.get(m[0].toUpperCase())?.reviewId ?? m[0];
    usedRanges.push([start, end]);
    hits.push({ reviewId: canonical, start, end });
  }
  return hits.sort((a, b) => a.start - b.start);
}

/**
 * Find the last top-level (outside parentheses) delimiter inside `gap`
 * so multi-SKU sentences like "SKU-105（毛利率 68.07%，保本增幅 +55.17%），SKU-103（毛利率 59.75%）"
 * split cleanly after each SKU's parenthetical metrics.
 */
function findTopLevelSplitIndex(gap: string): number {
  let depth = 0;
  let lastDelim = -1;
  for (let i = 0; i < gap.length; i++) {
    const ch = gap[i];
    if (ch === "(" || ch === "（" || ch === "[" || ch === "【") {
      depth++;
      continue;
    }
    if (ch === ")" || ch === "）" || ch === "]" || ch === "】") {
      if (depth > 0) depth--;
      continue;
    }
    if (depth === 0) {
      if (
        ch === "，" ||
        ch === "," ||
        ch === "；" ||
        ch === ";" ||
        ch === "、" ||
        ch === "/" ||
        ch === "与" ||
        ch === "和" ||
        ch === "及"
      ) {
        lastDelim = i + 1;
      } else {
        const rest = gap.slice(i);
        const wordDelim = /^(?:\band\b|\bvs\.?\b|\bwhile\b|对比|相比|而)/i.exec(
          rest,
        );
        if (wordDelim) {
          lastDelim = i;
        }
      }
    }
  }
  return lastDelim >= 0 ? lastDelim : Math.floor(gap.length / 2);
}

function parseReportStatements(
  markdown: string,
  knownSkus: ProductMetrics[],
  knownSkuByUpper: Map<string, ProductMetrics>,
): { statements: ParsedStatement[]; mainBodyMarkdown: string } {
  const lines = markdown.split(/\r?\n/);
  const statements: ParsedStatement[] = [];
  const mainBodyLines: string[] = [];

  let inAppendix = false;
  let appendixLevel = 0;
  let activeHeadingSku: string | null = null;
  let activeHeadingSkuLevel = 0;
  let skuStack: Array<{ indent: number; sku: string | null }> = [];
  let inDedicatedCompetitorSubheading = false;
  let competitorSubheadingLevel = 0;
  let activeHeaders: string[] | null = null;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    const indent = line
      .slice(0, line.length - line.trimStart().length)
      .replace(/\t/g, "  ").length;
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);

    if (headingMatch) {
      const level = headingMatch[1].length;
      const headingText = headingMatch[2];
      activeHeaders = null;
      skuStack = [];

      if (APPENDIX_HEADING_RE.test(trimmed)) {
        inAppendix = true;
        appendixLevel = level;
      } else if (inAppendix && level <= appendixLevel) {
        inAppendix = false;
        appendixLevel = 0;
      }

      const headingSkus = [
        ...new Set(
          findSkuOccurrencesInText(headingText, knownSkus, knownSkuByUpper).map(
            (h) => h.skuId,
          ),
        ),
      ];
      if (headingSkus.length === 1) {
        activeHeadingSku = headingSkus[0];
        activeHeadingSkuLevel = level;
      } else if (
        level <= activeHeadingSkuLevel ||
        activeHeadingSkuLevel === 0
      ) {
        activeHeadingSku = null;
        activeHeadingSkuLevel = 0;
      }

      if (
        COMPETITOR_CUE_RE.test(headingText) &&
        !OWN_CUE_RE.test(headingText) &&
        !/用户差评/.test(headingText)
      ) {
        inDedicatedCompetitorSubheading = true;
        competitorSubheadingLevel = level;
      } else if (level <= competitorSubheadingLevel) {
        inDedicatedCompetitorSubheading = false;
        competitorSubheadingLevel = 0;
      }

      if (!inAppendix) mainBodyLines.push(line);
      // Audit headings that carry explicit numeric claims or review citations (e.g. "### 主推 SKU-105 促销价 9.99 元，用户反馈 R-001")
      if (/\d/.test(headingText) || /\bR-\d+/i.test(headingText)) {
        const headingSkuHits = findSkuOccurrencesInText(
          headingText,
          knownSkus,
          knownSkuByUpper,
        );
        const uniqueHeadingSkus = [
          ...new Set(headingSkuHits.map((h) => h.skuId)),
        ];
        if (uniqueHeadingSkus.length <= 1) {
          statements.push({
            location: `Line ${i + 1} (heading)`,
            text: headingText,
            skuId: uniqueHeadingSkus[0] ?? activeHeadingSku,
            explicitSkusInSentence: uniqueHeadingSkus,
            isAppendix: inAppendix,
            hasDedicatedCompetitorContext: inDedicatedCompetitorSubheading,
          });
        } else {
          const boundaries: number[] = [0];
          for (let k = 0; k < headingSkuHits.length - 1; k++) {
            const leftEnd = headingSkuHits[k].end;
            const rightStart = headingSkuHits[k + 1].start;
            const gap = headingText.slice(leftEnd, rightStart);
            boundaries.push(leftEnd + findTopLevelSplitIndex(gap));
          }
          boundaries.push(headingText.length);
          for (let k = 0; k < headingSkuHits.length; k++) {
            const slice = headingText
              .slice(boundaries[k], boundaries[k + 1])
              .trim();
            statements.push({
              location: `Line ${i + 1} (heading)`,
              text: slice,
              skuId: headingSkuHits[k].skuId,
              explicitSkusInSentence: uniqueHeadingSkus,
              isAppendix: inAppendix,
              hasDedicatedCompetitorContext: inDedicatedCompetitorSubheading,
            });
          }
        }
      }
      continue;
    }

    if (APPENDIX_HEADING_RE.test(trimmed)) {
      inAppendix = true;
      appendixLevel = 1;
      activeHeaders = null;
      skuStack = [];
      continue;
    }

    if (!inAppendix) mainBodyLines.push(line);
    if (!trimmed) {
      activeHeaders = null;
      // Preserve skuStack across blank lines so loose Markdown nested lists such as
      // "- 备选 SKU-101：\n\n  - 促销价 254.15 元" still bind indented children to SKU-101;
      // dedented bullets, headings, tables, horizontal rules, and top-level prose unwind/clear the stack.
      continue;
    }
    if (/^[-*_]{3,}$/.test(trimmed)) {
      activeHeaders = null;
      skuStack = [];
      continue;
    }

    if (isMdTableRow(line)) {
      skuStack = [];
      if (isMdTableSeparator(line)) continue;
      if (i + 1 < lines.length && isMdTableSeparator(lines[i + 1])) {
        activeHeaders = splitMdTableRow(line);
        continue;
      }
      const cells = splitMdTableRow(line);
      const rowSkus = [
        ...new Set(
          findSkuOccurrencesInText(line, knownSkus, knownSkuByUpper).map(
            (h) => h.skuId,
          ),
        ),
      ];
      statements.push({
        location: `Line ${i + 1} (table)`,
        text: line,
        skuId:
          rowSkus.length === 1
            ? rowSkus[0]
            : rowSkus.length === 0
              ? activeHeadingSku
              : null,
        explicitSkusInSentence: rowSkus,
        isAppendix: inAppendix,
        hasDedicatedCompetitorContext: inDedicatedCompetitorSubheading,
        tableCells:
          activeHeaders && activeHeaders.length === cells.length
            ? { headers: activeHeaders, cells }
            : undefined,
      });
      continue;
    }

    activeHeaders = null;
    const lineSkus = [
      ...new Set(
        findSkuOccurrencesInText(line, knownSkus, knownSkuByUpper).map(
          (h) => h.skuId,
        ),
      ),
    ];
    const lineSingleSku = lineSkus.length === 1 ? lineSkus[0] : null;
    const isBulletLine = /^(?:[-*+•]|\d+\.)\s+/.test(trimmed);
    const isPortfolioSummaryBullet =
      isBulletLine &&
      lineSkus.length === 0 &&
      /^(?:[-*+•]|\d+\.)\s*(?:\*\*)?(?:组合|整体|盘口|全店|总结|结论|portfolio|overall|summary)/i.test(
        trimmed,
      );
    // Unwind stack frames at or deeper than this bullet/indented line's indentation
    // so dedenting back to a parent list level restores the enclosing SKU.
    if (isBulletLine || (indent > 0 && lineSkus.length === 0)) {
      while (
        skuStack.length > 0 &&
        skuStack[skuStack.length - 1].indent >= indent
      ) {
        skuStack.pop();
      }
    }

    const topFrame = skuStack.length > 0 ? skuStack[skuStack.length - 1] : null;
    const isSubBullet =
      topFrame !== null &&
      !isPortfolioSummaryBullet &&
      lineSkus.length === 0 &&
      (indent > topFrame.indent || (topFrame.indent === -2 && isBulletLine));

    const inheritedSku = isSubBullet
      ? (topFrame.sku ?? activeHeadingSku)
      : activeHeadingSku;

    // Maintain a stack of enclosing SKU scopes by indentation level:
    // - Non-bullet single-SKU prose binds following top-level bullets (indent -2);
    // - Single-SKU bullets push { indent, sku } so deeper children bind to it while
    //   dedenting pops it and restores the outer parent SKU;
    // - Multi-SKU bullets push a null-SKU scope frame so their own children don't
    //   mis-bind to an outer SKU, yet dedenting still restores the outer parent SKU.
    if (lineSingleSku && !isBulletLine) {
      skuStack = [{ indent: -2, sku: lineSingleSku }];
    } else if (lineSingleSku && isBulletLine) {
      skuStack.push({ indent, sku: lineSingleSku });
    } else if (lineSkus.length > 1 && isBulletLine) {
      skuStack.push({ indent, sku: null });
    } else if (isPortfolioSummaryBullet || (!isBulletLine && !isSubBullet)) {
      skuStack = [];
    }

    const sentences = line
      .split(/(?<=[。；;!！?？])|(?<=\S)\.\s+(?=[A-Z\u4e00-\u9fff])/)
      .filter((s) => s.trim().length > 0);

    for (const sentence of sentences) {
      const skuHits = findSkuOccurrencesInText(
        sentence,
        knownSkus,
        knownSkuByUpper,
      );
      const uniqueSkus = [...new Set(skuHits.map((h) => h.skuId))];

      if (uniqueSkus.length <= 1) {
        statements.push({
          location: `Line ${i + 1}`,
          text: sentence,
          skuId: uniqueSkus[0] ?? lineSingleSku ?? inheritedSku,
          explicitSkusInSentence: uniqueSkus,
          isAppendix: inAppendix,
          hasDedicatedCompetitorContext: inDedicatedCompetitorSubheading,
        });
      } else {
        // Partition multi-SKU sentence cleanly per SKU occurrence
        const boundaries: number[] = [0];
        for (let k = 0; k < skuHits.length - 1; k++) {
          const leftEnd = skuHits[k].end;
          const rightStart = skuHits[k + 1].start;
          const gap = sentence.slice(leftEnd, rightStart);
          boundaries.push(leftEnd + findTopLevelSplitIndex(gap));
        }
        boundaries.push(sentence.length);

        for (let k = 0; k < skuHits.length; k++) {
          const slice = sentence.slice(boundaries[k], boundaries[k + 1]).trim();
          statements.push({
            location: `Line ${i + 1}`,
            text: slice,
            skuId: skuHits[k].skuId,
            explicitSkusInSentence: uniqueSkus,
            isAppendix: inAppendix,
            hasDedicatedCompetitorContext: inDedicatedCompetitorSubheading,
          });
        }
      }
    }
  }

  return { statements, mainBodyMarkdown: mainBodyLines.join("\n") };
}

function pctClose(
  claimedPct: number,
  expectedRate: number,
  tolPp = 0.35,
): boolean {
  return Math.abs(claimedPct - expectedRate * 100) <= tolPp;
}

function numClose(claimed: number, expected: number, tol = 0.08): boolean {
  return (
    Math.abs(claimed - expected) <= Math.max(tol, Math.abs(expected) * 0.002)
  );
}

function extractSkuMetricClaims(
  stmt: ParsedStatement,
  product: ProductMetrics,
  sim: SkuPromoSimulation | undefined,
): ClaimedMetricCheck[] {
  const checks: ClaimedMetricCheck[] = [];
  const seenKey = new Set<string>();
  const addCheck = (
    metric: string,
    claimed: string,
    expected: string,
    verified: boolean,
  ): void => {
    const key = `${metric}|${claimed}|${expected}`;
    if (seenKey.has(key)) return;
    seenKey.add(key);
    checks.push({ metric, claimed, expected, verified });
  };

  const checkBreakEvenUnits = (
    kind: "gross" | "net" | "either",
    val: number,
  ): void => {
    if (!sim || !Number.isFinite(val)) return;
    if (kind === "gross") {
      if (sim.grossBreakEvenUnits30d === null) {
        addCheck(
          "Gross Break-Even Units",
          String(val),
          sim.grossBreakEvenStatus,
          false,
        );
      } else {
        addCheck(
          "Gross Break-Even Units",
          String(val),
          String(sim.grossBreakEvenUnits30d),
          val === sim.grossBreakEvenUnits30d,
        );
      }
      return;
    }
    if (kind === "net") {
      if (sim.netBreakEvenUnits30d === null) {
        addCheck(
          "Net Break-Even Units",
          String(val),
          sim.netBreakEvenStatus,
          false,
        );
      } else {
        addCheck(
          "Net Break-Even Units",
          String(val),
          String(sim.netBreakEvenUnits30d),
          val === sim.netBreakEvenUnits30d,
        );
      }
      return;
    }
    const okGross =
      sim.grossBreakEvenUnits30d !== null && val === sim.grossBreakEvenUnits30d;
    const okNet =
      sim.netBreakEvenUnits30d !== null && val === sim.netBreakEvenUnits30d;
    const expected =
      sim.grossBreakEvenUnits30d !== null
        ? String(sim.grossBreakEvenUnits30d)
        : sim.netBreakEvenUnits30d !== null
          ? String(sim.netBreakEvenUnits30d)
          : sim.grossBreakEvenStatus;
    addCheck("Break-Even Units", String(val), expected, okGross || okNet);
  };

  // 1. Structured Markdown table cell checks (exact header-to-column binding)
  const proseParts: string[] = [];
  if (stmt.tableCells) {
    const { headers, cells } = stmt.tableCells;
    for (let c = 0; c < headers.length; c++) {
      const h = stripMarkdownFormatting(headers[c]).trim();
      const rawCell = stripMarkdownFormatting(cells[c])
        .replace(/−/g, "-")
        .trim();
      const pctMatch = /([+-]?\d+(?:\.\d+)?)\s*%/.exec(rawCell);
      const numMatch = /([+-]?\d+(?:,\d{3})*(?:\.\d+)?)/.exec(rawCell);

      if (/(?:变化|Δ|delta)/i.test(h)) continue;

      if (
        pctMatch &&
        /(?:折后毛利率|促销后?毛利率|post\s*(?:gross\s*)?margin|postgm)/i.test(
          h,
        )
      ) {
        if (sim) {
          const val = Number(pctMatch[1]);
          addCheck(
            "Post-Promo Gross Margin",
            `${val}%`,
            fmtPct(sim.postGrossMarginRate),
            pctClose(val, sim.postGrossMarginRate),
          );
        }
      } else if (
        pctMatch &&
        /(?:毛利率|毛利|gross\s*margin)/i.test(h) &&
        !/(?:加权|组合|weighted|portfolio|保本|break[- ]?even)/i.test(h)
      ) {
        const val = Number(pctMatch[1]);
        addCheck(
          "Gross Margin",
          `${val}%`,
          fmtPct(product.grossMarginRate),
          pctClose(val, product.grossMarginRate),
        );
      } else if (pctMatch && /(?:退货率|return\s*rate|^return$)/i.test(h)) {
        const val = Number(pctMatch[1]);
        addCheck(
          "Return Rate",
          `${val}%`,
          fmtPct(product.returnRate, 1),
          pctClose(val, product.returnRate, 0.25),
        );
      } else if (pctMatch && /(?:转化率|conversion\s*rate|^cvr$)/i.test(h)) {
        const val = Number(pctMatch[1]);
        addCheck(
          "Conversion Rate",
          `${val}%`,
          fmtPct(product.conversionRate, 1),
          pctClose(val, product.conversionRate, 0.25),
        );
      } else if (
        pctMatch &&
        /(?:净贡献率|净利率|net\s*(?:contribution\s*)?margin)/i.test(h) &&
        !/(?:保本|break[- ]?even)/i.test(h)
      ) {
        const val = Number(pctMatch[1]);
        const isPost = /(?:折后|促销|post|promo)/i.test(h);
        const expectedRate =
          isPost && sim
            ? sim.postNetContributionMargin
            : product.netContributionMargin;
        addCheck(
          isPost ? "Post-Promo Net Margin" : "Net Margin",
          `${val}%`,
          fmtPct(expectedRate),
          pctClose(val, expectedRate),
        );
      } else if (
        /(?:保本|break[- ]?even|gross\s*be|net\s*be|grossbe|netbe)/i.test(h)
      ) {
        if (sim) {
          const isPairedGrossNet =
            /(?:毛利.*(?:\/|／|与|和|、).*净(?:贡献|利)|gross.*(?:\/|&|and).*net)/i.test(
              h,
            );
          const isExplicitNet =
            !isPairedGrossNet &&
            /(?:净贡献|净利|净利润|\bnet\b|netbe)/i.test(h) &&
            !/(?:毛利|\bgross\b|grossbe)/i.test(h);
          const isExplicitGross =
            !isPairedGrossNet &&
            /(?:毛利|\bgross\b|grossbe)/i.test(h) &&
            !/(?:净贡献|净利|净利润|\bnet\b|netbe)/i.test(h);
          const kind: "gross" | "net" | "either" = isExplicitNet
            ? "net"
            : isExplicitGross
              ? "gross"
              : "either";

          if (pctMatch) {
            const val = Number(pctMatch[1]);
            if (kind === "gross") {
              const ok =
                sim.grossBreakEvenLiftPct !== null &&
                pctClose(val, sim.grossBreakEvenLiftPct, 0.5);
              addCheck(
                "Gross Break-Even Lift",
                `${val >= 0 ? "+" : ""}${val}%`,
                sim.grossBreakEvenLiftPct !== null
                  ? fmtSignedPct(sim.grossBreakEvenLiftPct)
                  : sim.grossBreakEvenStatus,
                ok,
              );
            } else if (kind === "net") {
              const ok =
                sim.netBreakEvenLiftPct !== null &&
                pctClose(val, sim.netBreakEvenLiftPct, 0.5);
              addCheck(
                "Net Break-Even Lift",
                `${val >= 0 ? "+" : ""}${val}%`,
                sim.netBreakEvenLiftPct !== null
                  ? fmtSignedPct(sim.netBreakEvenLiftPct)
                  : sim.netBreakEvenStatus,
                ok,
              );
            } else {
              const okGross =
                sim.grossBreakEvenLiftPct !== null &&
                pctClose(val, sim.grossBreakEvenLiftPct, 0.5);
              const okNet =
                sim.netBreakEvenLiftPct !== null &&
                pctClose(val, sim.netBreakEvenLiftPct, 0.5);
              const expected =
                sim.grossBreakEvenLiftPct !== null
                  ? fmtSignedPct(sim.grossBreakEvenLiftPct)
                  : sim.netBreakEvenLiftPct !== null
                    ? fmtSignedPct(sim.netBreakEvenLiftPct)
                    : sim.grossBreakEvenStatus;
              addCheck(
                "Break-Even Lift",
                `${val >= 0 ? "+" : ""}${val}%`,
                expected,
                okGross || okNet,
              );
            }
            // Combined lift + units cells such as "+28.30% (1,437 件)" or "+28.30% / 1,437 units"
            const withoutPct = rawCell.replace(/[+-]?\d+(?:\.\d+)?\s*%/g, " ");
            const parenOrUnitMatch =
              /[（(]\s*(?:约|需|目标)?\s*(\d+(?:,\d{3})*)\s*(?:件|台|套|个|只|单|u\b|units?\b|pcs?\b)?\s*[）)]|(\d+(?:,\d{3})*)\s*(?:件|台|套|个|只|单|u\b|units?\b|pcs?\b)/i.exec(
                withoutPct,
              );
            const unitRaw = parenOrUnitMatch?.[1] ?? parenOrUnitMatch?.[2];
            if (unitRaw) {
              checkBreakEvenUnits(kind, Number(unitRaw.replace(/,/g, "")));
            }
          } else if (isPairedGrossNet) {
            const pairMatch =
              /(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|单|u\b|units?\b))?\s*(?:\/|／|与|和|、)\s*(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|单|u\b|units?\b))?/i.exec(
                rawCell,
              );
            if (pairMatch) {
              checkBreakEvenUnits(
                "gross",
                Number(pairMatch[1].replace(/,/g, "")),
              );
              checkBreakEvenUnits(
                "net",
                Number(pairMatch[2].replace(/,/g, "")),
              );
            }
          } else if (!/(?:倍数|multiplier|状态|status|覆盖|cover)/i.test(h)) {
            const unitsCellMatch =
              /^(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|单|u\b|units?\b|pcs?\b))?$/i.exec(
                rawCell,
              );
            if (unitsCellMatch) {
              checkBreakEvenUnits(
                kind,
                Number(unitsCellMatch[1].replace(/,/g, "")),
              );
            }
          }
        }
      } else if (
        !pctMatch &&
        numMatch &&
        /(?:折后(?:单位|单件|每件)?毛利(?:额)?|(?:促销|活动|大促)后(?:单位|单件|每件)?毛利(?:额)?|(?:促销|活动|大促)(?:单位|单件|每件)毛利(?:额)?|post[- ]?(?:promo\s*)?unit\s*(?:gross\s*profit|gp)|discounted\s*unit\s*(?:gross\s*profit|gp))/i.test(
          h,
        ) &&
        !/(?:折前|促销前|活动前|大促前|pre[- ]?promo|率|margin)/i.test(h)
      ) {
        if (sim) {
          const val = Number(numMatch[1].replace(/,/g, ""));
          addCheck(
            "Post-Promo Unit GP",
            val.toFixed(2),
            sim.postUnitGrossProfit.toFixed(2),
            numClose(val, sim.postUnitGrossProfit),
          );
        }
      } else if (
        !pctMatch &&
        numMatch &&
        /(?:(?:折前|促销前|活动前|大促前|原)(?:单位|单件|每件)?毛利(?:额)?|(?:单位|单件|每件)毛利(?:额)?|pre[- ]?promo\s+unit\s*(?:gross\s*profit|gp)|unit\s*(?:gross\s*profit|gp))/i.test(
          h,
        ) &&
        !/(?:折后|促销后|活动后|大促后|post|discounted|率|margin)/i.test(h)
      ) {
        const val = Number(numMatch[1].replace(/,/g, ""));
        addCheck(
          "Unit Gross Profit",
          val.toFixed(2),
          product.unitGrossProfit.toFixed(2),
          numClose(val, product.unitGrossProfit),
        );
      } else if (
        !pctMatch &&
        numMatch &&
        /(?:折后(?:单位|单件|每件)?净贡献(?:额)?|(?:促销|活动|大促)后?(?:单位|单件|每件)?净贡献(?:额)?|post[- ]?(?:promo\s*)?unit\s*net(?:\s*contribution)?|discounted\s*unit\s*net(?:\s*contribution)?)/i.test(
          h,
        ) &&
        !/(?:折前|促销前|活动前|大促前|pre[- ]?promo|率|margin|保本|break)/i.test(
          h,
        )
      ) {
        if (sim) {
          const val = Number(numMatch[1].replace(/,/g, ""));
          addCheck(
            "Post-Promo Unit Net",
            val.toFixed(2),
            sim.postNetUnitContribution.toFixed(2),
            numClose(val, sim.postNetUnitContribution),
          );
        }
      } else if (
        !pctMatch &&
        numMatch &&
        /(?:(?:折前|促销前|活动前|大促前|原)?(?:单位|单件|每件)净贡献(?:额)?|pre[- ]?promo\s*unit\s*net(?:\s*contribution)?|unit\s*net\s*contribution)/i.test(
          h,
        ) &&
        !/(?:折后|促销后|活动后|大促后|post|discounted|率|margin|保本|break)/i.test(
          h,
        )
      ) {
        if (sim) {
          const val = Number(numMatch[1].replace(/,/g, ""));
          addCheck(
            "Unit Net Contribution",
            val.toFixed(2),
            sim.preNetUnitContribution.toFixed(2),
            numClose(val, sim.preNetUnitContribution),
          );
        }
      } else if (
        !pctMatch &&
        numMatch &&
        /(?:(?:促销|活动|大促)后?(?:价|价格|售价|单价)|折后(?:价|价格|售价|单价)|券后(?:价|价格|售价|单价)|到手(?:价|单价)|(?:post[- ]?promo|promo(?:tion)?|discounted)\s*(?:sale\s*|unit\s*)?price)/i.test(
          h,
        ) &&
        !/(?:促销前|活动前|大促前|折前|pre[- ]?promo|变化|降幅|差|率|margin|毛利|gp|净|net|成本|cost)/i.test(
          h,
        )
      ) {
        if (sim) {
          const val = Number(numMatch[1].replace(/,/g, ""));
          addCheck(
            "Promo Price",
            val.toFixed(2),
            sim.postSalePrice.toFixed(2),
            numClose(val, sim.postSalePrice),
          );
        }
      } else if (
        !pctMatch &&
        numMatch &&
        /(?:原价|日常价|吊牌价|标价|挂牌价|折前(?:售)?价|促销前(?:售)?价|活动前(?:售)?价|售价|单价|pre[- ]?(?:promo\s*)?price|sale\s*price|list\s*price|^price$)/i.test(
          h,
        ) &&
        !/(?:促销(?!前)|折后|券后|到手|活动(?!前)|大促(?!前)|promo(?!.*pre)|post|discount|成本|cost|毛利|gp|净|net)/i.test(
          h,
        )
      ) {
        const val = Number(numMatch[1].replace(/,/g, ""));
        addCheck(
          "Sale Price",
          val.toFixed(2),
          product.salePrice.toFixed(2),
          numClose(val, product.salePrice),
        );
      } else if (
        !pctMatch &&
        numMatch &&
        /(?:单位成本|单件成本|每件成本|商品成本|采购成本|进货成本|进货价|进价|成本价|^成本$|unit\s*cost|product\s*cost|^cost$|cogs)/i.test(
          h,
        ) &&
        !/(?:额外|促销|活动|附加|广告|投放|运费|物流|退货|平台|总|合计|extra|promo|ad|marketing|shipping|logistics|return|platform|total|率|占比|ratio|margin)/i.test(
          h,
        )
      ) {
        const val = Number(numMatch[1].replace(/,/g, ""));
        addCheck(
          "Unit Cost",
          val.toFixed(2),
          product.unitCost.toFixed(2),
          numClose(val, product.unitCost),
        );
      } else if (
        !pctMatch &&
        /^(?:行号|原始行号|来源行|行|row|row\s*#?|source\s*row)$/i.test(h)
      ) {
        const rowMatch = /^#?\s*(\d+)$/.exec(rawCell);
        if (rowMatch) {
          const val = Number(rowMatch[1]);
          addCheck(
            "Row Number",
            `#${val}`,
            `#${product.rowNumber}`,
            val === product.rowNumber,
          );
        }
      } else if (
        !pctMatch &&
        /(?:库存|现货库存|当前库存|在库|inventory|^inv$|stock)/i.test(h) &&
        !/(?:周转|天数|压力|覆盖|保本|健康|风险|dos|days|pressure|cover|status|health|risk)/i.test(
          h,
        ) &&
        !/(?:天|日|\bdays?\b|\bd\b)/i.test(rawCell)
      ) {
        const invMatch =
          /^(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|u|units?))?$/i.exec(
            rawCell,
          );
        if (invMatch) {
          const val = Number(invMatch[1].replace(/,/g, ""));
          addCheck(
            "Inventory",
            String(val),
            String(product.inventory),
            val === product.inventory,
          );
        }
      } else if (
        !pctMatch &&
        /(?:(?:近\s*)?30\s*[日天]\s*销量|月销量?|sales\s*30d|30d\s*sales|monthly\s*sales|^销量$|^sales$)/i.test(
          h,
        ) &&
        !/(?:保本|目标|增幅|增长|提升|预测|break.?even|lift|target|required)/i.test(
          h,
        )
      ) {
        const salesMatch =
          /^(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|单|u|units?))?$/i.exec(
            rawCell,
          );
        if (salesMatch) {
          const val = Number(salesMatch[1].replace(/,/g, ""));
          addCheck(
            "30d Sales",
            String(val),
            String(product.sales30d),
            val === product.sales30d,
          );
        }
      } else if (
        /(?:依据|判定|说明|备注|建议|reason|rationale|notes|strategy|action|summary)/i.test(
          h,
        )
      ) {
        proseParts.push(rawCell);
      }
    }
  } else {
    proseParts.push(stripMarkdownFormatting(stmt.text));
  }

  // 2. Prose metric claim checks on the SKU-bound statement (or free-text notes cells)
  for (const text of proseParts) {
    // 2a. Gross margin % (supports "毛利率 99%", "毛利 99%", "毛利高达 99%", "99% gross margin", "折后毛利率 57.51%")
    const gmLabelFirst =
      /(?<prefix>[^\n，,；;。]{0,14})(?:毛利率|毛利|gross\s*margin(?:\s*rate)?)\s*(?:为|是|达|达到|高达|约|约为|从\s*[+-]?\d+(?:\.\d+)?%\s*(?:提升至|写成|变为|改为|虚报为)|[:：=])?\s*([+-]?\d+(?:\.\d+)?)\s*%/gi;
    for (const m of text.matchAll(gmLabelFirst)) {
      const prefix = m.groups?.prefix ?? "";
      if (/(?:加权|组合|整体|盘口|weighted|portfolio)/i.test(prefix)) continue;
      if (/(?:下降|降低|减少|降幅|变化|差值|delta|drop|decrease)/i.test(m[0]))
        continue;
      const val = Number(m[2]);
      const isExplicitPost = /(?:折后|促销后?|post|promo)/i.test(prefix);
      if (isExplicitPost && sim) {
        addCheck(
          "Post-Promo Gross Margin",
          `${val}%`,
          fmtPct(sim.postGrossMarginRate),
          pctClose(val, sim.postGrossMarginRate),
        );
      } else {
        const allowPost =
          Boolean(sim) && /(?:折后|促销|大促|post|promo)/i.test(text);
        const ok =
          pctClose(val, product.grossMarginRate) ||
          (allowPost &&
            sim !== undefined &&
            pctClose(val, sim.postGrossMarginRate));
        addCheck(
          "Gross Margin",
          `${val}%`,
          fmtPct(product.grossMarginRate),
          ok,
        );
      }
    }

    const gmValueFirst =
      /([+-]?\d+(?:\.\d+)?)\s*%\s*(?:的)?(?:折后|促销后?)?(?:毛利率|毛利|gross\s*margin(?:\s*rate)?)/gi;
    for (const m of text.matchAll(gmValueFirst)) {
      const idx = m.index ?? 0;
      const prefix = text.slice(Math.max(0, idx - 12), idx);
      if (/(?:加权|组合|整体|weighted|portfolio)/i.test(prefix)) continue;
      const val = Number(m[1]);
      const isPost = /(?:折后|促销后?|post|promo)/i.test(m[0]);
      if (isPost && sim) {
        addCheck(
          "Post-Promo Gross Margin",
          `${val}%`,
          fmtPct(sim.postGrossMarginRate),
          pctClose(val, sim.postGrossMarginRate),
        );
      } else {
        addCheck(
          "Gross Margin",
          `${val}%`,
          fmtPct(product.grossMarginRate),
          pctClose(val, product.grossMarginRate),
        );
      }
    }

    // 2b. Return rate %
    for (const m of text.matchAll(
      /(?:退货率|return\s*rate)\s*(?:为|是|达|高达|约|仅|[:：=])?\s*([+-]?\d+(?:\.\d+)?)\s*%/gi,
    )) {
      const val = Number(m[1]);
      addCheck(
        "Return Rate",
        `${val}%`,
        fmtPct(product.returnRate, 1),
        pctClose(val, product.returnRate, 0.25),
      );
    }
    for (const m of text.matchAll(
      /([+-]?\d+(?:\.\d+)?)\s*%\s*(?:的)?(?:退货率|return\s*rate)/gi,
    )) {
      const val = Number(m[1]);
      addCheck(
        "Return Rate",
        `${val}%`,
        fmtPct(product.returnRate, 1),
        pctClose(val, product.returnRate, 0.25),
      );
    }

    // 2c. Conversion rate %
    for (const m of text.matchAll(
      /(?:转化率|conversion\s*rate|\bcvr\b)\s*(?:为|是|达|约|[:：=])?\s*([+-]?\d+(?:\.\d+)?)\s*%/gi,
    )) {
      const val = Number(m[1]);
      addCheck(
        "Conversion Rate",
        `${val}%`,
        fmtPct(product.conversionRate, 1),
        pctClose(val, product.conversionRate, 0.25),
      );
    }

    const promoPriceRanges: Array<[number, number]> = [];
    // 2d. Break-even lift % and break-even units (split by gross profit vs net contribution)
    if (sim) {
      for (const m of text.matchAll(
        /(?:(?:毛利(?:口径)?|净贡献(?:口径)?|净利(?:润)?(?:口径)?|\bgross\s+|\bnet(?:\s+contribution)?\s+)?(?:保本(?:销量)?增幅|break[- ]?even\s*lift))\s*(?:仅|需|为|是|达|约|[:：=])?\s*([+-]?\d+(?:\.\d+)?)\s*%/gi,
      )) {
        const full = m[0];
        const val = Number(m[1]);
        const isNet = /(?:净贡献|净利|净利润|\bnet\b)/i.test(full);
        const isGross = !isNet && /(?:毛利|\bgross\b)/i.test(full);
        if (isGross) {
          const ok =
            sim.grossBreakEvenLiftPct !== null &&
            pctClose(val, sim.grossBreakEvenLiftPct, 0.5);
          addCheck(
            "Gross Break-Even Lift",
            `${val >= 0 ? "+" : ""}${val}%`,
            sim.grossBreakEvenLiftPct !== null
              ? fmtSignedPct(sim.grossBreakEvenLiftPct)
              : sim.grossBreakEvenStatus,
            ok,
          );
        } else if (isNet) {
          const ok =
            sim.netBreakEvenLiftPct !== null &&
            pctClose(val, sim.netBreakEvenLiftPct, 0.5);
          addCheck(
            "Net Break-Even Lift",
            `${val >= 0 ? "+" : ""}${val}%`,
            sim.netBreakEvenLiftPct !== null
              ? fmtSignedPct(sim.netBreakEvenLiftPct)
              : sim.netBreakEvenStatus,
            ok,
          );
        } else {
          const okGross =
            sim.grossBreakEvenLiftPct !== null &&
            pctClose(val, sim.grossBreakEvenLiftPct, 0.5);
          const okNet =
            sim.netBreakEvenLiftPct !== null &&
            pctClose(val, sim.netBreakEvenLiftPct, 0.5);
          const expected =
            sim.grossBreakEvenLiftPct !== null
              ? fmtSignedPct(sim.grossBreakEvenLiftPct)
              : sim.netBreakEvenLiftPct !== null
                ? fmtSignedPct(sim.netBreakEvenLiftPct)
                : sim.grossBreakEvenStatus;
          addCheck(
            "Break-Even Lift",
            `${val >= 0 ? "+" : ""}${val}%`,
            expected,
            okGross || okNet,
          );
        }
      }

      // Track ranges handled by paired/explicit gross or net break-even unit patterns
      // so unqualified generic patterns never rescue a gross-vs-net mismatch.
      const matchedBeUnitRanges: Array<[number, number]> = [];
      const overlapsBeUnit = (s: number, e: number): boolean =>
        matchedBeUnitRanges.some(([rs, re]) => s < re && e > rs);
      const recordBeRange = (m: RegExpMatchArray): void => {
        const s = m.index ?? 0;
        matchedBeUnitRanges.push([s, s + m[0].length]);
      };

      // 2d-i. Paired phrasing: "毛利/净贡献保本销量分别为 1,437 件 / 1,620 件"
      for (const m of text.matchAll(
        /毛利(?:口径)?\s*(?:\/|／|与|和|及|、)\s*(?:净贡献|净利|净利润)(?:口径)?\s*保本(?:目标)?(?:30\s*[日天])?(?:销量|件数)\s*(?:分别)?(?:需达到?|需|至少|为|是|达|达到|约|约为|:|：|=)?\s*(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|单|u\b|units?\b))?\s*(?:\/|／|与|和|及|、|,|，)\s*(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|单|u\b|units?\b))?(?![.\d%]|\s*%)/gi,
      )) {
        recordBeRange(m);
        checkBreakEvenUnits("gross", Number(m[1].replace(/,/g, "")));
        checkBreakEvenUnits("net", Number(m[2].replace(/,/g, "")));
      }

      // 2d-ii. Explicit Gross Break-Even Units
      const grossBeUnitPatterns: RegExp[] = [
        /毛利(?:口径)?(?:的)?保本(?:目标)?(?:30\s*[日天])?(?:销量|件数)(?!增幅|幅度|倍数)\s*(?:需达到?|需|至少|为|是|达|达到|约|约为|:|：|=)?\s*(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|单|u\b|units?\b))?(?![.\d%]|\s*%)/gi,
        /保本(?:目标)?(?:30\s*[日天])?(?:销量|件数)\s*[（(]\s*(?:毛利(?:口径)?|gross)\s*[）)]\s*(?:需达到?|需|至少|为|是|达|达到|约|约为|:|：|=)?\s*(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|单|u\b|units?\b))?(?![.\d%]|\s*%)/gi,
        /毛利(?:口径)?保本(?!增幅|幅度|倍数|率|销量|件数)\s*(?:需达到?|需|至少|为|是|达|达到|约|约为|:|：|=)?\s*(\d+(?:,\d{3})*)\s*(?:件|台|套|个|只|单|u\b|units?\b)(?![.\d%])/gi,
        /毛利(?:口径)?保本(?:销量)?增幅\s*(?:为|是|需|达|约|:|：|=)?\s*[+-]?\d+(?:\.\d+)?\s*%\s*[（(]\s*(?:约|需|目标|保本销量|销量)?\s*(\d+(?:,\d{3})*)\s*(?:件|台|套|个|只|单|u\b|units?\b)?\s*[）)]/gi,
        /\bgross\s+break[- ]?even\s+(?:30d\s+|monthly\s+)?(?:sales|volume|units?)\s*(?:is|of|at|requires?|needs?|=|:)?\s*(\d+(?:,\d{3})*)(?:\s*(?:units?\b|pcs?\b|u\b))?(?![.\d%]|\s*%)/gi,
      ];
      for (const re of grossBeUnitPatterns) {
        for (const m of text.matchAll(re)) {
          const s = m.index ?? 0;
          if (overlapsBeUnit(s, s + m[0].length)) continue;
          recordBeRange(m);
          checkBreakEvenUnits("gross", Number(m[1].replace(/,/g, "")));
        }
      }

      // 2d-iii. Explicit Net Contribution Break-Even Units
      const netBeUnitPatterns: RegExp[] = [
        /(?:净贡献|净利|净利润)(?:口径)?(?:的)?保本(?:目标)?(?:30\s*[日天])?(?:销量|件数)(?!增幅|幅度|倍数)\s*(?:需达到?|需|至少|为|是|达|达到|约|约为|:|：|=)?\s*(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|单|u\b|units?\b))?(?![.\d%]|\s*%)/gi,
        /保本(?:目标)?(?:30\s*[日天])?(?:销量|件数)\s*[（(]\s*(?:净贡献(?:口径)?|净利(?:润)?(?:口径)?|net(?:\s+contribution)?)\s*[）)]\s*(?:需达到?|需|至少|为|是|达|达到|约|约为|:|：|=)?\s*(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|单|u\b|units?\b))?(?![.\d%]|\s*%)/gi,
        /(?:净贡献|净利|净利润)(?:口径)?保本(?!增幅|幅度|倍数|率|销量|件数)\s*(?:需达到?|需|至少|为|是|达|达到|约|约为|:|：|=)?\s*(\d+(?:,\d{3})*)\s*(?:件|台|套|个|只|单|u\b|units?\b)(?![.\d%])/gi,
        /(?:净贡献|净利|净利润)(?:口径)?保本(?:销量)?增幅\s*(?:为|是|需|达|约|:|：|=)?\s*[+-]?\d+(?:\.\d+)?\s*%\s*[（(]\s*(?:约|需|目标|保本销量|销量)?\s*(\d+(?:,\d{3})*)\s*(?:件|台|套|个|只|单|u\b|units?\b)?\s*[）)]/gi,
        /\bnet(?:\s+contribution)?\s+break[- ]?even\s+(?:30d\s+|monthly\s+)?(?:sales|volume|units?)\s*(?:is|of|at|requires?|needs?|=|:)?\s*(\d+(?:,\d{3})*)(?:\s*(?:units?\b|pcs?\b|u\b))?(?![.\d%]|\s*%)/gi,
      ];
      for (const re of netBeUnitPatterns) {
        for (const m of text.matchAll(re)) {
          const s = m.index ?? 0;
          if (overlapsBeUnit(s, s + m[0].length)) continue;
          recordBeRange(m);
          checkBreakEvenUnits("net", Number(m[1].replace(/,/g, "")));
        }
      }

      // 2d-iv. Unqualified generic Break-Even Units (e.g. "保本销量 1,437 件" or "break-even units: 1437")
      const genericBeUnitPatterns: RegExp[] = [
        /保本(?:目标)?(?:30\s*[日天])?(?:销量|件数)(?!增幅|幅度|倍数)\s*(?:需达到?|需|至少|为|是|达|达到|约|约为|:|：|=)?\s*(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|单|u\b|units?\b))?(?![.\d%]|\s*%)/gi,
        /\bbreak[- ]?even\s+(?:30d\s+|monthly\s+)?(?:sales|volume|units?)\s*(?:is|of|at|requires?|needs?|=|:)?\s*(\d+(?:,\d{3})*)(?:\s*(?:units?\b|pcs?\b|u\b))?(?![.\d%]|\s*%)/gi,
      ];
      for (const re of genericBeUnitPatterns) {
        for (const m of text.matchAll(re)) {
          const s = m.index ?? 0;
          if (overlapsBeUnit(s, s + m[0].length)) continue;
          const before = text.slice(Math.max(0, s - 16), s);
          if (
            /(?:毛利|净贡献|净利|净利润|gross|net(?:\s+contribution)?)\s*(?:口径)?(?:的)?$/i.test(
              before,
            )
          ) {
            continue;
          }
          recordBeRange(m);
          checkBreakEvenUnits("either", Number(m[1].replace(/,/g, "")));
        }
      }

      const parseSignedCurrency = (
        signBefore: string | undefined,
        numRaw: string,
      ): number => {
        const cleaned = numRaw.replace(/,/g, "").replace(/−/g, "-");
        const val = Number(cleaned);
        if (!Number.isFinite(val)) return Number.NaN;
        if (signBefore === "-" || signBefore === "−") {
          return -Math.abs(val);
        }
        return val;
      };

      // 2d-v. Promo Price in prose (e.g. "促销价 101.15 元", "促销后单价为 101.15 元", "折后单价 ¥101.15", "post-promo unit price 101.15")
      const promoPriceRe =
        /(?:(?:促销|活动|大促)后?(?:价|价格|售价|单价)|折后(?:价|价格|售价|单价)|券后(?:价|价格|售价|单价)|到手(?:价|单价)|\b(?:post[- ]?promo|promo(?:tion)?|discounted)\s*(?:sale\s*|unit\s*)?price\b)(?!\s*(?:下降|降幅|折扣|差|优势|带|区间|段|敏感|偏高|偏低|毛利|净贡献|成本))\s*(?:为|是|降至|降为|调整为|约|约为|:|：|=|\bis\b|\bat\b|\bof\b)?\s*([+−-])?\s*(?:¥|￥|\$|RMB|CNY)?\s*([+−-]?\d+(?:,\d{3})*(?:\.\d+)?)(?:\s*(?:元|块|RMB|CNY))?(?!\s*(?:%|折|件|台|套|个|只|天|日))/gi;
      for (const m of text.matchAll(promoPriceRe)) {
        const s = m.index ?? 0;
        promoPriceRanges.push([s, s + m[0].length]);
        const val = parseSignedCurrency(m[1], m[2]);
        if (!Number.isFinite(val)) continue;
        addCheck(
          "Promo Price",
          val.toFixed(2),
          sim.postSalePrice.toFixed(2),
          numClose(val, sim.postSalePrice),
        );
      }

      // 2d-vi. Post-Promo Unit Gross Profit in prose (e.g. "折后单位毛利 63.15 元", "促销后单位毛利 63.15 元", "折后单位毛利 -99 元")
      const postUnitGpRe =
        /(?:折后(?:单位|单件|每件)?毛利(?:额)?|(?:促销|活动|大促)后(?:单位|单件|每件)?毛利(?:额)?|(?:促销|活动|大促)(?:单位|单件|每件)毛利(?:额)?|\bpost[- ]?promo\s+unit\s+(?:gross\s+profit|gp)\b|\bdiscounted\s+unit\s+(?:gross\s+profit|gp)\b|\bpost\s+unit\s+gp\b)(?!率)\s*(?:为|是|降至|降为|达|达到|约|约为|:|：|=|\bis\b|\bat\b|\bof\b)?\s*([+−-])?\s*(?:¥|￥|\$|RMB|CNY)?\s*([+−-]?\d+(?:,\d{3})*(?:\.\d+)?)(?:\s*(?:元|块|RMB|CNY))?(?!\s*(?:%|折|件|台|套|个|只|天|日))/gi;
      const postUnitGpRanges: Array<[number, number]> = [];
      for (const m of text.matchAll(postUnitGpRe)) {
        const s = m.index ?? 0;
        postUnitGpRanges.push([s, s + m[0].length]);
        const val = parseSignedCurrency(m[1], m[2]);
        if (!Number.isFinite(val)) continue;
        addCheck(
          "Post-Promo Unit GP",
          val.toFixed(2),
          sim.postUnitGrossProfit.toFixed(2),
          numClose(val, sim.postUnitGrossProfit),
        );
      }

      // 2d-vi-b. Pre-Promo / Baseline Unit Gross Profit in prose (e.g. "折前单位毛利 81 元", "折前单位毛利 -99 元", "单位毛利 81 元")
      const preUnitGpRe =
        /(?:(?:折前|促销前|活动前|大促前|原)(?:单位|单件|每件)?毛利(?:额)?|(?:单位|单件|每件)毛利(?:额)?|\bpre[- ]?promo\s+unit\s+(?:gross\s+profit|gp)\b|\bunit\s+(?:gross\s+profit|gp)\b)(?!率)\s*(?:为|是|达|达到|约|约为|:|：|=|\bis\b|\bat\b|\bof\b)?\s*([+−-])?\s*(?:¥|￥|\$|RMB|CNY)?\s*([+−-]?\d+(?:,\d{3})*(?:\.\d+)?)(?:\s*(?:元|块|RMB|CNY))?(?!\s*(?:%|折|件|台|套|个|只|天|日))/gi;
      for (const m of text.matchAll(preUnitGpRe)) {
        const s = m.index ?? 0;
        const e = s + m[0].length;
        if (postUnitGpRanges.some(([ps, pe]) => s < pe && e > ps)) continue;
        const before = text.slice(Math.max(0, s - 12), s);
        if (
          /(?:折后|促销后|活动后|大促后|post[- ]?promo|post\s+|discounted)\s*$/i.test(
            before,
          )
        ) {
          continue;
        }
        const val = parseSignedCurrency(m[1], m[2]);
        if (!Number.isFinite(val)) continue;
        addCheck(
          "Unit Gross Profit",
          val.toFixed(2),
          product.unitGrossProfit.toFixed(2),
          numClose(val, product.unitGrossProfit),
        );
      }

      // 2d-vii. Post-Promo Unit Net Contribution in prose (when explicitly stated)
      const postUnitNetRe =
        /(?:折后(?:单位|单件|每件)?净贡献(?:额)?|促销后?(?:单位|单件|每件)?净贡献(?:额)?|\bpost[- ]?promo\s+unit\s+net\s+contribution\b|\bdiscounted\s+unit\s+net\s+contribution\b)(?!率)\s*(?:为|是|降至|降为|达|达到|约|约为|:|：|=|\bis\b|\bat\b|\bof\b)?\s*([+−-])?\s*(?:¥|￥|\$|RMB|CNY)?\s*([+−-]?\d+(?:,\d{3})*(?:\.\d+)?)(?:\s*(?:元|块|RMB|CNY))?(?!\s*(?:%|折|件|台|套|个|只|天|日))/gi;
      for (const m of text.matchAll(postUnitNetRe)) {
        const val = parseSignedCurrency(m[1], m[2]);
        if (!Number.isFinite(val)) continue;
        addCheck(
          "Post-Promo Unit Net",
          val.toFixed(2),
          sim.postNetUnitContribution.toFixed(2),
          numClose(val, sim.postNetUnitContribution),
        );
      }
    }

    // 2d-viii. Original Sale Price in prose (e.g. "原价 119 元", "售价 900 元", "原价从 119 元改成 900 元")
    const salePriceProseRe =
      /(?:原价|日常价|吊牌价|标价|挂牌价|折前(?:售)?价|促销前(?:售)?价|活动前(?:售)?价|售价|单价|\b(?:original|list|regular|pre[- ]?promo)\s+(?:sale\s+)?price\b|\bsale\s+price\b|\bprice\b)(?!\s*(?:下降|降幅|折扣|差|优势|带|区间|段|敏感|偏高|偏低))\s*(?:为|是|达|约|约为|从\s*(?:¥|￥|\$)?\s*\d+(?:,\d{3})*(?:\.\d+)?\s*(?:元|块)?\s*(?:改|调|升|降|虚报|写)?(?:为|至|成)|[:：=]|\bis\b|\bat\b|\bof\b)?\s*(?:¥|￥|\$|RMB|CNY)?\s*(\d+(?:,\d{3})*(?:\.\d+)?)(?:\s*(?:元|块|RMB|CNY))?(?!\s*(?:%|折|件|台|套|个|只|天|日|人|条|次|倍|[-~～]\s*\d))/gi;
    for (const m of text.matchAll(salePriceProseRe)) {
      const s = m.index ?? 0;
      const e = s + m[0].length;
      if (promoPriceRanges.some(([ps, pe]) => s < pe && e > ps)) {
        continue;
      }
      const before = text.slice(Math.max(0, s - 14), s);
      if (
        /(?:(?:促销|活动|大促)后?|折后|特惠|清仓|秒杀|券后|到手|目标|竞品|同行|平均|客单|成本|进货|promo(?:tion)?|discounted|post[- ]?promo|target|competitor|avg|average|cost)\s*$/i.test(
          before,
        )
      ) {
        continue;
      }
      const val = Number(m[1].replace(/,/g, ""));
      if (!Number.isFinite(val)) continue;
      addCheck(
        "Sale Price",
        val.toFixed(2),
        product.salePrice.toFixed(2),
        numClose(val, product.salePrice),
      );
    }

    // 2d-ix. Unit Cost in prose (e.g. "成本 38 元", "单位成本 800 元", "成本从 38 元改成 800 元")
    const unitCostProseRe =
      /(?:单位成本|单件成本|每件成本|商品成本|采购成本|进货成本|进货价|进价|成本价|成本|\bunit\s+cost\b|\bproduct\s+cost\b|\bcogs\b|\bcost\b)(?!\s*(?:率|占比|结构|控制|优势|压力|高|低|上升|下降|增加|减少|变动|回收))\s*(?:为|是|达|约|约为|仅|高达|从\s*(?:¥|￥|\$)?\s*\d+(?:,\d{3})*(?:\.\d+)?\s*(?:元|块)?\s*(?:改|调|升|降|虚报|写)?(?:为|至|成)|[:：=]|\bis\b|\bat\b|\bof\b)?\s*(?:¥|￥|\$|RMB|CNY)?\s*(\d+(?:,\d{3})*(?:\.\d+)?)(?:\s*(?:元|块|RMB|CNY))?(?!\s*(?:%|折|件|台|套|个|只|天|日|人|条|次|倍|[-~～]\s*\d))/gi;
    for (const m of text.matchAll(unitCostProseRe)) {
      const s = m.index ?? 0;
      const before = text.slice(Math.max(0, s - 14), s);
      if (
        /(?:额外|促销|活动|附加|广告|投放|引流|获客|运费|物流|履约|包装|退货|平台|佣金|总|合计|30\s*[天日]|extra|promo(?:tion)?|ad|ads|marketing|cac|shipping|logistics|fulfillment|packaging|return|platform|total|30d)\s*$/i.test(
          before,
        )
      ) {
        continue;
      }
      const val = Number(m[1].replace(/,/g, ""));
      if (!Number.isFinite(val)) continue;
      addCheck(
        "Unit Cost",
        val.toFixed(2),
        product.unitCost.toFixed(2),
        numClose(val, product.unitCost),
      );
    }

    // 2e. Explicit source row number (excluding review row references like "R-025 (row #26)" or "评论第 26 行")
    const isReviewRowPrefix = (idx: number): boolean => {
      const before = text.slice(Math.max(0, idx - 24), idx);
      return /(?:\bR-\d+\b|评论|评价|差评|好评|review)\s*[（(]?\s*$/i.test(
        before,
      );
    };
    for (const m of text.matchAll(
      /(?:原始(?:数据|表|样表)?|来源|数据表|CSV|表格)?第\s*(\d+)\s*行/gi,
    )) {
      const idx = m.index ?? 0;
      if (isReviewRowPrefix(idx)) continue;
      const val = Number(m[1]);
      if (Number.isFinite(val)) {
        addCheck(
          "Row Number",
          `#${val}`,
          `#${product.rowNumber}`,
          val === product.rowNumber,
        );
      }
    }
    for (const m of text.matchAll(
      /(?:原始行号|行号)\s*(?:为|是|:|：|=)?\s*#?(\d+)(?!\s*(?:%|天|日))/gi,
    )) {
      const idx = m.index ?? 0;
      if (isReviewRowPrefix(idx)) continue;
      const val = Number(m[1]);
      if (Number.isFinite(val)) {
        addCheck(
          "Row Number",
          `#${val}`,
          `#${product.rowNumber}`,
          val === product.rowNumber,
        );
      }
    }
    for (const m of text.matchAll(
      /(?:\bsource\s+|\braw\s+|\btable\s+|\boriginal\s+)?\brow\s*#?\s*(\d+)\b/gi,
    )) {
      const idx = m.index ?? 0;
      if (isReviewRowPrefix(idx)) continue;
      const val = Number(m[1]);
      if (Number.isFinite(val)) {
        addCheck(
          "Row Number",
          `#${val}`,
          `#${product.rowNumber}`,
          val === product.rowNumber,
        );
      }
    }

    // 2f. Explicit SKU inventory units (excluding DOS days, coverage, or percentages)
    for (const m of text.matchAll(
      /(?:当前|现货|现有|账面|可用)?库存(?:量|数|数量)?(?!(?:周转|天数|压力|覆盖|不足|充足|偏高|健康|风险))\s*(?:为|是|达|仅|仅有|约|约为|剩|剩余|:|：|=)?\s*(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|瓶|盒|支|双|副|箱|u\b|units?\b))?(?![.\d%天日折]|\s*(?:天|日|days?\b|d\b|%))/gi,
    )) {
      const val = Number(m[1].replace(/,/g, ""));
      if (Number.isFinite(val)) {
        addCheck(
          "Inventory",
          String(val),
          String(product.inventory),
          val === product.inventory,
        );
      }
    }
    for (const m of text.matchAll(
      /(?:\bcurrent\s+|\bon-hand\s+)?\b(?:inventory|stock)\b(?!\s*(?:days|dos|pressure|turnover|cover|coverage|health|risk|out))\s*(?:is|of|at|=|:)?\s*(\d+(?:,\d{3})*)(?:\s*(?:units?\b|pcs?\b|u\b))?(?![.\d%]|\s*(?:days?\b|d\b|%))/gi,
    )) {
      const val = Number(m[1].replace(/,/g, ""));
      if (Number.isFinite(val)) {
        addCheck(
          "Inventory",
          String(val),
          String(product.inventory),
          val === product.inventory,
        );
      }
    }

    // 2g. Explicit 30-day sales volume (excluding break-even / target / incremental sales)
    for (const m of text.matchAll(
      /(?:近\s*30\s*[日天]\s*销量|30\s*[日天]\s*销量|近\s*30\s*[日天]\s*售出|30\s*[日天]\s*售出|月销量?|月销|近一月销量)\s*(?:为|是|达|达到|仅|约|约为|:|：|=)?\s*(\d+(?:,\d{3})*)(?:\s*(?:件|台|套|个|只|瓶|盒|支|双|副|箱|单|u\b|units?\b))?(?![.\d%])/gi,
    )) {
      const idx = m.index ?? 0;
      const before = text.slice(Math.max(0, idx - 12), idx);
      if (/(?:保本|目标|需达到|至少|促销后|大促后|折后)/.test(before)) continue;
      const val = Number(m[1].replace(/,/g, ""));
      if (Number.isFinite(val)) {
        addCheck(
          "30d Sales",
          String(val),
          String(product.sales30d),
          val === product.sales30d,
        );
      }
    }
    for (const m of text.matchAll(
      /(?:\b30[-\s]?day\s+sales|\bsales[_\s]?30d|\bmonthly\s+sales|\b30d\s+sales)\b(?!\s*(?:lift|target|break))\s*(?:is|of|at|=|:)?\s*(\d+(?:,\d{3})*)(?:\s*(?:units?\b|pcs?\b|u\b))?(?![.\d%])/gi,
    )) {
      const idx = m.index ?? 0;
      const before = text.slice(Math.max(0, idx - 16), idx);
      if (/(?:break[- ]?even|target|required|post[- ]?promo)/i.test(before)) {
        continue;
      }
      const val = Number(m[1].replace(/,/g, ""));
      if (Number.isFinite(val)) {
        addCheck(
          "30d Sales",
          String(val),
          String(product.sales30d),
          val === product.sales30d,
        );
      }
    }
  }

  return checks;
}

function extractPortfolioWeightedMarginClaims(
  statements: ParsedStatement[],
  expectedRate: number,
): Array<{
  location: string;
  claimed: string;
  expected: string;
  verified: boolean;
}> {
  const expectedStr = fmtPct(expectedRate);
  const claims: Array<{
    location: string;
    claimed: string;
    expected: string;
    verified: boolean;
  }> = [];

  const labelFirstRe =
    /(?:组合(?:加权)?|整体(?:加权)?|全盘(?:加权)?|盘口(?:加权)?|全店(?:加权)?|加权|\bportfolio\s*(?:weighted\s*)?|\bweighted\s*)(?:平均)?(?:毛利率|毛利|gross\s*margin(?:\s*rate)?)\s*(?:为|是|达|达到|高达|约|约为|\bis\b|\bwas\b|\bat\b|\bof\b|\bstands\s+at\b|\bequals\b|[:：=])?\s*([+-]?\d+(?:\.\d+)?)\s*%/gi;
  const valueFirstRe =
    /([+-]?\d+(?:\.\d+)?)\s*%\s*(?:的)?(?:组合(?:加权)?|整体(?:加权)?|全盘(?:加权)?|盘口(?:加权)?|全店(?:加权)?|加权|\bportfolio\s*(?:weighted\s*)?|\bweighted\s*)(?:平均)?(?:毛利率|毛利|gross\s*margin(?:\s*rate)?)/gi;
  const tableLabelRe =
    /(?:组合(?:加权)?|整体(?:加权)?|加权|\bportfolio\s*(?:weighted\s*)?|\bweighted\s*)(?:平均)?(?:毛利率|毛利|gross\s*margin(?:\s*rate)?)/i;

  for (const stmt of statements) {
    if (stmt.isAppendix) continue;
    const seenAtLoc = new Set<string>();
    const addClaim = (rawVal: string): void => {
      const val = Number(rawVal);
      if (!Number.isFinite(val)) return;
      const claimed = `${rawVal}%`;
      if (seenAtLoc.has(claimed)) return;
      seenAtLoc.add(claimed);
      claims.push({
        location: stmt.location,
        claimed,
        expected: expectedStr,
        verified: pctClose(val, expectedRate),
      });
    };

    if (stmt.tableCells) {
      const { headers, cells } = stmt.tableCells;
      for (let c = 0; c < headers.length; c++) {
        const h = stripMarkdownFormatting(headers[c]).trim();
        const cellText = stripMarkdownFormatting(cells[c]).trim();
        if (tableLabelRe.test(h)) {
          const pm = /([+-]?\d+(?:\.\d+)?)\s*%/.exec(cellText);
          if (pm) addClaim(pm[1]);
        }
      }
      // Also support key-value summary table rows like "| 组合加权毛利率 | 30.00% |"
      const hasRowLabel = cells.some((c) =>
        tableLabelRe.test(stripMarkdownFormatting(c)),
      );
      if (hasRowLabel) {
        for (const c of cells) {
          const clean = stripMarkdownFormatting(c);
          if (tableLabelRe.test(clean)) {
            for (const m of clean.matchAll(labelFirstRe)) addClaim(m[1]);
            for (const m of clean.matchAll(valueFirstRe)) addClaim(m[1]);
          } else {
            const pm = /^\s*([+-]?\d+(?:\.\d+)?)\s*%\s*$/.exec(clean);
            if (pm) addClaim(pm[1]);
          }
        }
      }
      continue;
    }

    const clean = stripMarkdownFormatting(stmt.text);
    for (const m of clean.matchAll(labelFirstRe)) {
      addClaim(m[1]);
    }
    for (const m of clean.matchAll(valueFirstRe)) {
      addClaim(m[1]);
    }
  }

  return claims;
}

/**
 * Deterministically audits an AI-generated selection & strategy report against the
 * active product operations table, promotion simulations, and review corpus.
 *
 * Enforces per-recommendation binding across SKU, cited reviews (including strict
 * own-SKU ownership and explicit competitor contrast labeling + product mapping),
 * and per-SKU claimed metric values (ignoring appendix-only echoes for core KPIs).
 */
export function auditReportTraceability(
  markdown: string,
  dataset: CommerceDataset,
  analysis: AnalysisSnapshot,
): ReportTraceabilityAudit {
  const productById = new Map(analysis.products.map((p) => [p.productId, p]));
  const productByUpper = new Map(
    analysis.products.map((p) => [p.productId.toUpperCase(), p]),
  );
  const reviewById = new Map(dataset.reviews.map((r) => [r.reviewId, r]));
  const reviewByUpper = new Map(
    dataset.reviews.map((r) => [r.reviewId.toUpperCase(), r]),
  );
  const simBySku = new Map(
    analysis.promoSimulations.map((s) => [s.productId, s]),
  );

  const { statements } = parseReportStatements(
    markdown,
    analysis.products,
    productByUpper,
  );

  const skuIssues = new Map<string, Set<string>>();
  const reviewIssues = new Map<string, Set<string>>();
  const evidenceBindings: RecommendationBindingCheck[] = [];
  const mainBodyTextBySku = new Map<string, string[]>();

  const recordSkuIssue = (skuId: string, msg: string): void => {
    const set = skuIssues.get(skuId) ?? new Set<string>();
    set.add(msg);
    skuIssues.set(skuId, set);
  };
  const recordReviewIssue = (reviewId: string, msg: string): void => {
    const set = reviewIssues.get(reviewId) ?? new Set<string>();
    set.add(msg);
    reviewIssues.set(reviewId, set);
  };

  // Audit every parsed statement/row for per-SKU review ownership, competitor contrast labeling, and claimed metrics
  for (const stmt of statements) {
    if (!stmt.isAppendix && stmt.skuId) {
      const arr = mainBodyTextBySku.get(stmt.skuId) ?? [];
      arr.push(stmt.text);
      mainBodyTextBySku.set(stmt.skuId, arr);
    }

    const revHits = findReviewOccurrencesInText(
      stmt.text,
      dataset.reviews,
      reviewByUpper,
    );
    const product = stmt.skuId ? productById.get(stmt.skuId) : undefined;
    const sim = stmt.skuId ? simBySku.get(stmt.skuId) : undefined;
    const claimedMetrics = product
      ? extractSkuMetricClaims(stmt, product, sim)
      : [];

    const ownReviews: string[] = [];
    const compReviews: string[] = [];
    const bindingIssues: string[] = [];

    const auditSingleReviewHit = (
      reviewId: string,
      cellContext?: { header: string; cellText: string },
    ): void => {
      const rev = reviewById.get(reviewId);
      if (!rev) return;
      if (rev.sourceType === "competitor") {
        if (!compReviews.includes(rev.reviewId)) compReviews.push(rev.reviewId);
      } else {
        if (!ownReviews.includes(rev.reviewId)) ownReviews.push(rev.reviewId);
      }

      // Check review -> SKU ownership binding
      if (!stmt.skuId) {
        const msg = `待复核: review ${rev.reviewId} (${rev.sourceType}) is not bound to its target product ${rev.productId}.`;
        recordReviewIssue(rev.reviewId, msg);
        bindingIssues.push(msg);
      } else if (stmt.skuId !== rev.productId) {
        const msg = `待复核: cross-SKU misattribution — review ${rev.reviewId} belongs to ${rev.productId}, not ${stmt.skuId}.`;
        recordReviewIssue(rev.reviewId, msg);
        bindingIssues.push(msg);
      }

      if (cellContext) {
        const { header, cellText } = cellContext;
        const isCompCol =
          COMPETITOR_CUE_RE.test(header) && !OWN_CUE_RE.test(header);
        const isOwnCol =
          /(?:自有|本店|本品|自身|\bown\b)/i.test(header) &&
          !COMPETITOR_CUE_RE.test(header);
        if (rev.sourceType === "competitor") {
          if (isOwnCol) {
            const msg = `待复核: competitor review ${rev.reviewId} placed in own-review column "${header}" (${stmt.location}).`;
            recordReviewIssue(rev.reviewId, msg);
            bindingIssues.push(msg);
          } else {
            const hasContrastCue =
              isCompCol ||
              stmt.hasDedicatedCompetitorContext ||
              COMPETITOR_CUE_RE.test(cellText);
            if (!hasContrastCue) {
              const msg = `待复核: competitor review ${rev.reviewId} (for ${rev.productId}) must be explicitly labeled as competitor contrast evidence (竞品对照).`;
              recordReviewIssue(rev.reviewId, msg);
              bindingIssues.push(msg);
            }
          }
        } else if (isCompCol) {
          const msg = `待复核: own review ${rev.reviewId} placed in competitor contrast column "${header}" (${stmt.location}).`;
          recordReviewIssue(rev.reviewId, msg);
          bindingIssues.push(msg);
        }
        return;
      }

      // Check competitor contrast labeling requirement in prose/heading/list statements
      if (rev.sourceType === "competitor") {
        const hasContrastCue =
          stmt.hasDedicatedCompetitorContext ||
          COMPETITOR_CUE_RE.test(stmt.text);
        if (!hasContrastCue) {
          const msg = `待复核: competitor review ${rev.reviewId} (for ${rev.productId}) must be explicitly labeled as competitor contrast evidence (竞品对照).`;
          recordReviewIssue(rev.reviewId, msg);
          bindingIssues.push(msg);
        }
      }
    };

    if (stmt.tableCells) {
      const { headers, cells } = stmt.tableCells;
      for (let c = 0; c < headers.length; c++) {
        const header = stripMarkdownFormatting(headers[c]).trim();
        const cellText = stripMarkdownFormatting(cells[c]).trim();
        const cellRevHits = findReviewOccurrencesInText(
          cellText,
          dataset.reviews,
          reviewByUpper,
        );
        for (const hit of cellRevHits) {
          auditSingleReviewHit(hit.reviewId, { header, cellText });
        }
      }
    } else {
      for (const hit of revHits) {
        auditSingleReviewHit(hit.reviewId);
      }
    }

    for (const mc of claimedMetrics) {
      if (!mc.verified && stmt.skuId) {
        const msg = `待复核: ${stmt.skuId} ${mc.metric} claimed ${mc.claimed}, ledger is ${mc.expected} (${stmt.location}).`;
        recordSkuIssue(stmt.skuId, msg);
        bindingIssues.push(msg);
      }
    }

    if (
      stmt.skuId &&
      product &&
      !stmt.isAppendix &&
      (ownReviews.length > 0 ||
        compReviews.length > 0 ||
        claimedMetrics.length > 0 ||
        bindingIssues.length > 0)
    ) {
      evidenceBindings.push({
        skuId: stmt.skuId,
        location: stmt.location,
        reviews: ownReviews,
        competitorReviews: compReviews,
        claimedMetrics,
        verified: bindingIssues.length === 0,
        issues: bindingIssues,
      });
    }
  }

  const citations: CitationItem[] = [];
  const seenSkuTokens = new Set<string>();
  const seenReviewTokens = new Set<string>();

  // 1. Check all explicit SKU-<digits...> identifiers cited in the report
  for (const m of markdown.matchAll(/\bSKU-(?=[A-Z0-9_-]*\d)[A-Z0-9_-]+\b/gi)) {
    const raw = m[0];
    const upper = raw.toUpperCase();
    if (seenSkuTokens.has(upper)) continue;
    seenSkuTokens.add(upper);
    const matched = productById.get(raw) ?? productByUpper.get(upper);
    if (matched) {
      const issues = [...(skuIssues.get(matched.productId) ?? [])];
      citations.push({
        token: matched.productId,
        kind: "sku",
        productId: matched.productId,
        verified: issues.length === 0,
        detail:
          issues.length === 0
            ? `Row #${matched.rowNumber} (${matched.title}): GM=${fmtPct(matched.grossMarginRate)}, Net=${matched.netUnitContribution.toFixed(2)}, Score=${matched.selectionScore.toFixed(2)}`
            : issues.join(" | "),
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
      const issues = [...(skuIssues.get(p.productId) ?? [])];
      citations.push({
        token: p.productId,
        kind: "sku",
        productId: p.productId,
        verified: issues.length === 0,
        detail:
          issues.length === 0
            ? `Row #${p.rowNumber} (${p.title}): GM=${fmtPct(p.grossMarginRate)}, Net=${p.netUnitContribution.toFixed(2)}, Score=${p.selectionScore.toFixed(2)}`
            : issues.join(" | "),
      });
    }
  }

  // 2. Check all explicit R-<digits> review IDs (including 1-digit R-1..R-9)
  for (const m of markdown.matchAll(/\bR-\d+\b/gi)) {
    const raw = m[0];
    const upper = raw.toUpperCase();
    if (seenReviewTokens.has(upper)) continue;
    seenReviewTokens.add(upper);
    const matched = reviewById.get(raw) ?? reviewByUpper.get(upper);
    if (matched) {
      const issues = [...(reviewIssues.get(matched.reviewId) ?? [])];
      const tag =
        matched.sourceType === "competitor"
          ? `competitor contrast -> ${matched.productId}`
          : `own -> ${matched.productId}`;
      citations.push({
        token: matched.reviewId,
        kind: "review",
        productId: matched.productId,
        sourceType: matched.sourceType,
        verified: issues.length === 0,
        detail:
          issues.length === 0
            ? `Row #${matched.rowNumber} (${tag}, ${matched.rating}★): "${matched.content.slice(0, 60)}"`
            : issues.join(" | "),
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
      const issues = [...(reviewIssues.get(r.reviewId) ?? [])];
      const tag =
        r.sourceType === "competitor"
          ? `competitor contrast -> ${r.productId}`
          : `own -> ${r.productId}`;
      citations.push({
        token: r.reviewId,
        kind: "review",
        productId: r.productId,
        sourceType: r.sourceType,
        verified: issues.length === 0,
        detail:
          issues.length === 0
            ? `Row #${r.rowNumber} (${tag}, ${r.rating}★): "${r.content.slice(0, 60)}"`
            : issues.join(" | "),
      });
    }
  }

  // 3. Verify key deterministic commercial metrics STRICTLY in main body (excluding appendix-only echoes)
  //    and bound to the exact target SKU (not mismatched in main body)
  const hasSkuBoundMainBodyMetric = (
    skuId: string,
    expected: string,
    metricName?: string,
  ): boolean => {
    const skuTexts = mainBodyTextBySku.get(skuId);
    if (!skuTexts || skuTexts.length === 0) return false;
    if (metricName) {
      const hasMismatch = evidenceBindings.some(
        (b) =>
          b.skuId === skuId &&
          b.claimedMetrics.some(
            (cm) => cm.metric === metricName && !cm.verified,
          ),
      );
      if (hasMismatch) return false;
    }
    return skuTexts.some((t) => hasExactNumericToken(t, expected));
  };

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
      foundInReport: hasSkuBoundMainBodyMetric(
        topSku.productId,
        fmtPct(topSku.grossMarginRate),
        "Gross Margin",
      ),
    });
    const topSim = simBySku.get(topSku.productId);
    if (topSim && topSim.grossBreakEvenLiftPct !== null) {
      const expectedLift = fmtSignedPct(topSim.grossBreakEvenLiftPct);
      metricChecks.push({
        label: `Top SKU (${topSku.productId}) Promo Break-Even Lift`,
        expected: expectedLift,
        foundInReport:
          hasSkuBoundMainBodyMetric(
            topSku.productId,
            expectedLift,
            "Break-Even Lift",
          ) &&
          !evidenceBindings.some(
            (b) =>
              b.skuId === topSku.productId &&
              b.claimedMetrics.some(
                (cm) =>
                  (cm.metric === "Gross Break-Even Lift" ||
                    cm.metric === "Net Break-Even Lift") &&
                  !cm.verified,
              ),
          ),
      });
    } else if (
      topSim &&
      (topSim.grossBreakEvenStatus === "post_unprofitable" ||
        topSim.grossBreakEvenStatus === "pre_unprofitable")
    ) {
      const skuTexts = mainBodyTextBySku.get(topSku.productId) ?? [];
      metricChecks.push({
        label: `Top SKU (${topSku.productId}) Unprofitable Promo Warning`,
        expected: "UNPROFITABLE / 无法保本",
        foundInReport: skuTexts.some((t) =>
          /unprofitable|无法保本|亏损|负毛利/i.test(t),
        ),
      });
    }
  }

  if (highestMarginSku && highestMarginSku.productId !== topSku?.productId) {
    metricChecks.push({
      label: `Highest Margin SKU (${highestMarginSku.productId}) Gross Margin`,
      expected: fmtPct(highestMarginSku.grossMarginRate),
      foundInReport: hasSkuBoundMainBodyMetric(
        highestMarginSku.productId,
        fmtPct(highestMarginSku.grossMarginRate),
        "Gross Margin",
      ),
    });
  } else if (
    runnerUpSku &&
    runnerUpSku.productId !== highestRiskSku?.productId
  ) {
    metricChecks.push({
      label: `Runner-Up SKU (${runnerUpSku.productId}) Gross Margin`,
      expected: fmtPct(runnerUpSku.grossMarginRate),
      foundInReport: hasSkuBoundMainBodyMetric(
        runnerUpSku.productId,
        fmtPct(runnerUpSku.grossMarginRate),
        "Gross Margin",
      ),
    });
  }

  if (highestRiskSku && highestRiskSku.productId !== topSku?.productId) {
    metricChecks.push({
      label: `Highest Risk SKU (${highestRiskSku.productId}) Return Rate`,
      expected: fmtPct(highestRiskSku.returnRate, 1),
      foundInReport: hasSkuBoundMainBodyMetric(
        highestRiskSku.productId,
        fmtPct(highestRiskSku.returnRate, 1),
        "Return Rate",
      ),
    });
  }

  const portfolioMarginClaims = extractPortfolioWeightedMarginClaims(
    statements,
    analysis.portfolio.weightedGrossMarginRate,
  );
  const failedPortfolioMarginClaims = portfolioMarginClaims.filter(
    (c) => !c.verified,
  );
  const verifiedPortfolioMarginFound =
    portfolioMarginClaims.some((c) => c.verified) &&
    failedPortfolioMarginClaims.length === 0;

  for (const bad of failedPortfolioMarginClaims) {
    evidenceBindings.push({
      skuId: "PORTFOLIO",
      location: bad.location,
      reviews: [],
      competitorReviews: [],
      claimedMetrics: [
        {
          metric: "Portfolio Weighted Gross Margin",
          claimed: bad.claimed,
          expected: bad.expected,
          verified: false,
        },
      ],
      verified: false,
      issues: [
        `待复核: Portfolio Weighted Gross Margin claimed ${bad.claimed}, ledger is ${bad.expected} (${bad.location}).`,
      ],
    });
  }

  metricChecks.push({
    label: "Portfolio Weighted Gross Margin",
    expected: fmtPct(analysis.portfolio.weightedGrossMarginRate),
    foundInReport: verifiedPortfolioMarginFound,
  });

  const verifiedCitationCount = citations.filter((c) => c.verified).length;
  const unverifiedCitationCount = citations.filter((c) => !c.verified).length;
  const verifiedSkuCount = citations.filter(
    (c) => c.kind === "sku" && c.verified,
  ).length;
  const verifiedReviewCount = citations.filter(
    (c) => c.kind === "review" && c.verified,
  ).length;
  const failedBindingCount = evidenceBindings.filter((b) => !b.verified).length;

  const matchedMetricCount = metricChecks.filter((m) => m.foundInReport).length;
  const totalChecked = citations.length + metricChecks.length;
  const totalPassed = verifiedCitationCount + matchedMetricCount;
  const scorePct =
    totalChecked > 0 ? Math.round((totalPassed / totalChecked) * 100) : 0;

  const minReviewReq = dataset.reviews.length > 0 ? 1 : 0;
  const passed =
    unverifiedCitationCount === 0 &&
    failedBindingCount === 0 &&
    verifiedSkuCount >= 1 &&
    verifiedReviewCount >= minReviewReq &&
    matchedMetricCount >= Math.ceil(metricChecks.length * 0.6);

  const summary = passed
    ? `Verified ${verifiedSkuCount} SKU & ${verifiedReviewCount} review citations (0 mismatches, ${evidenceBindings.length} bound claims) and ${matchedMetricCount}/${metricChecks.length} core metrics (score ${scorePct}%).`
    : `Review needed (待复核): flagged ${unverifiedCitationCount} unverified/mismatched citation(s), ${failedBindingCount} broken SKU-evidence binding(s), ${verifiedSkuCount} verified SKU(s), ${verifiedReviewCount} verified review(s), and ${matchedMetricCount}/${metricChecks.length} core metrics (score ${scorePct}%).`;

  return {
    passed,
    verifiedCitationCount,
    unverifiedCitationCount,
    verifiedSkuCount,
    verifiedReviewCount,
    citations,
    metricChecks,
    evidenceBindings,
    scorePct,
    summary,
  };
}
