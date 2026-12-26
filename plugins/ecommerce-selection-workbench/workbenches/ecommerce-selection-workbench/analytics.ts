/// <reference path="./node-builtins.d.ts" />
import { randomUUID } from "node:crypto";
import type {
  AnalysisSnapshot,
  BreakEvenStatus,
  CalculationAssumptions,
  CommerceDataset,
  InventoryPressureLevel,
  PortfolioSummary,
  ProductMetrics,
  ProductRow,
  PromotionMode,
  PromotionScenarioConfig,
  SelectionTier,
  SkuPromoOverride,
  SkuPromoSimulation,
} from "./types.js";

const PROFIT_EPS = 1e-9;
const MAX_SKU_OVERRIDES = 256;

export function round2(v: number): number {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? 0 : r;
}

export function round4(v: number): number {
  const r = Math.round(v * 10_000) / 10_000;
  return Object.is(r, -0) ? 0 : r;
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v));
}

function safeFiniteNumber(
  raw: unknown,
  fallback: number,
  min: number,
  max: number,
): number {
  if (
    raw === null ||
    raw === undefined ||
    raw === "" ||
    typeof raw === "boolean"
  ) {
    return fallback;
  }
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  return clamp(n, min, max);
}

export const FORBIDDEN_KEYS = new Set([
  "__proto__",
  "constructor",
  "prototype",
  "toString",
  "valueOf",
  "hasOwnProperty",
]);

function normalizeDiscountFraction(raw: unknown, fallback: number): number {
  if (
    raw === null ||
    raw === undefined ||
    raw === "" ||
    typeof raw === "boolean"
  ) {
    return fallback;
  }
  const n = Number(raw);
  if (!Number.isFinite(n)) return fallback;
  // Convert accidental 1..95 percentage values into 0.01..0.95 fractions safely
  const frac = n > 1 && n <= 95 ? n / 100 : n;
  return round4(clamp(frac, 0, 0.95));
}

export function defaultPromotionConfig(): PromotionScenarioConfig {
  return {
    mode: "discount_rate",
    discountRate: 0.15,
    targetPrice: null,
    extraPromoCostPerUnit: 0,
    skuOverrides: {},
  };
}

export function normalizePromotionConfig(
  raw: Partial<PromotionScenarioConfig> | null | undefined,
  base: PromotionScenarioConfig = defaultPromotionConfig(),
): PromotionScenarioConfig {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      ...base,
      skuOverrides: { ...base.skuOverrides },
    };
  }

  const mode: PromotionMode =
    raw.mode === "target_price"
      ? "target_price"
      : raw.mode === "discount_rate"
        ? "discount_rate"
        : base.mode;

  const discountRate = normalizeDiscountFraction(
    raw.discountRate,
    base.discountRate,
  );

  let targetPrice: number | null = base.targetPrice;
  if (raw.targetPrice === null || raw.targetPrice === undefined) {
    if ("targetPrice" in raw) targetPrice = null;
  } else if (
    typeof raw.targetPrice !== "boolean" &&
    String(raw.targetPrice).trim() !== ""
  ) {
    const tp = Number(raw.targetPrice);
    if (Number.isFinite(tp) && tp >= 0.01) {
      targetPrice = round2(clamp(tp, 0.01, 10_000_000));
    }
  }

  const extraPromoCostPerUnit = round2(
    safeFiniteNumber(
      raw.extraPromoCostPerUnit,
      base.extraPromoCostPerUnit,
      0,
      1_000_000,
    ),
  );

  const skuOverrides: Record<string, SkuPromoOverride> = {};
  const sourceOverrides =
    raw.skuOverrides &&
    typeof raw.skuOverrides === "object" &&
    !Array.isArray(raw.skuOverrides)
      ? raw.skuOverrides
      : base.skuOverrides;

  let overrideCount = 0;
  for (const [sku, ov] of Object.entries(sourceOverrides)) {
    if (overrideCount >= MAX_SKU_OVERRIDES) break;
    const cleanSku = sku.trim().slice(0, 128);
    if (!cleanSku || FORBIDDEN_KEYS.has(cleanSku)) continue;
    if (!ov || typeof ov !== "object" || Array.isArray(ov)) continue;
    const ovMode: PromotionMode =
      ov.mode === "target_price" ? "target_price" : "discount_rate";
    const entry: SkuPromoOverride = { mode: ovMode };
    if (ovMode === "discount_rate") {
      entry.discountRate = normalizeDiscountFraction(
        ov.discountRate,
        discountRate,
      );
    } else if (
      ov.targetPrice !== undefined &&
      ov.targetPrice !== null &&
      typeof ov.targetPrice !== "boolean" &&
      Number.isFinite(Number(ov.targetPrice)) &&
      Number(ov.targetPrice) >= 0.01
    ) {
      entry.targetPrice = round2(
        clamp(Number(ov.targetPrice), 0.01, 10_000_000),
      );
    } else {
      entry.mode = "discount_rate";
      entry.discountRate = discountRate;
    }
    if (ov.extraPromoCostPerUnit !== undefined) {
      entry.extraPromoCostPerUnit = round2(
        safeFiniteNumber(
          ov.extraPromoCostPerUnit,
          extraPromoCostPerUnit,
          0,
          1_000_000,
        ),
      );
    }
    skuOverrides[cleanSku] = entry;
    overrideCount++;
  }

  return {
    mode,
    discountRate,
    targetPrice,
    extraPromoCostPerUnit,
    skuOverrides,
  };
}

export function getCalculationAssumptions(): CalculationAssumptions {
  return {
    grossProfitFormula:
      "Unit Gross Profit = Sale Price - Unit Cost (- Extra Promo Cost during promo); Gross Margin = Unit Gross Profit / Sale Price.",
    grossBreakEvenFormula:
      "Gross Break-Even Volume Lift = (Pre Unit Gross Profit / Post Unit Gross Profit) - 1, requiring Post Unit Gross Profit > 0 (otherwise marked UNPROFITABLE).",
    netContributionFormula:
      "Effective Unit Revenue = Sale Price * (1 - Return Rate); Platform Fee = Effective Unit Revenue * Platform Fee Rate; Net Unit Contribution = Effective Unit Revenue - Unit Cost - Platform Fee - Outbound Shipping Fee (- Extra Promo Cost). Conservative assumption: returned orders forfeit revenue while unit cost and outbound shipping remain incurred.",
    netBreakEvenFormula:
      "Net Break-Even Volume Lift = (Pre Net Unit Contribution / Post Net Unit Contribution) - 1, requiring Post Net Unit Contribution > 0.",
    inventoryFormula:
      "Days of Inventory (DOS) = Inventory / (Sales_30d / 30); Sell-Through_30d = Sales_30d / (Sales_30d + Inventory). Bands: 0 stock or <15d stockout_risk, 15-45d healthy, 45-90d elevated, >90d (or 0 sales with stock >0) severe_overstock.",
    selectionScoreFormula:
      "Selection Score (0-100) = 25% Demand (30d velocity & CVR) + 35% Unit Economics (gross & net contribution margin) + 20% Inventory Health (DOS band) + 20% Quality (rating & low return rate).",
  };
}

function classifyInventoryPressure(
  daysOfInventory: number | null,
  inventory: number,
): InventoryPressureLevel {
  if (inventory === 0) return "stockout_risk";
  if (daysOfInventory === null) return "severe_overstock";
  if (daysOfInventory < 15) return "stockout_risk";
  if (daysOfInventory <= 45) return "healthy";
  if (daysOfInventory <= 90) return "elevated";
  return "severe_overstock";
}

function computeInventoryScore(
  daysOfInventory: number | null,
  inventory: number,
): number {
  if (inventory === 0) return 25;
  if (daysOfInventory === null) return 15;
  if (daysOfInventory >= 15 && daysOfInventory <= 45) return 100;
  if (daysOfInventory >= 10 && daysOfInventory < 15) return 80;
  if (daysOfInventory > 45 && daysOfInventory <= 75) return 65;
  if (daysOfInventory > 75 && daysOfInventory <= 90) return 45;
  if (daysOfInventory < 10) return 25;
  return 15;
}

function ceilWithFloatTolerance(value: number): number {
  const nearest = Math.round(value);
  const tol = Math.max(PROFIT_EPS, Math.abs(nearest) * 1e-12);
  if (Math.abs(value - nearest) <= tol) {
    return nearest;
  }
  return Math.ceil(value);
}

function computeBreakEven(
  preUnitProfit: number,
  postUnitProfit: number,
  baseSales30d: number,
): {
  status: BreakEvenStatus;
  multiplier: number | null;
  liftPct: number | null;
  units30d: number | null;
} {
  if (preUnitProfit <= PROFIT_EPS) {
    return {
      status: "pre_unprofitable",
      multiplier: null,
      liftPct: null,
      units30d: null,
    };
  }
  if (postUnitProfit <= PROFIT_EPS) {
    return {
      status: "post_unprofitable",
      multiplier: null,
      liftPct: null,
      units30d: null,
    };
  }
  if (Math.abs(postUnitProfit - preUnitProfit) < PROFIT_EPS) {
    return {
      status: "no_discount",
      multiplier: 1,
      liftPct: 0,
      units30d: ceilWithFloatTolerance(baseSales30d),
    };
  }
  const multiplier = preUnitProfit / postUnitProfit;
  const liftPct = multiplier - 1;
  const exactUnits = (baseSales30d * preUnitProfit) / postUnitProfit;
  return {
    status: "achievable",
    multiplier: round4(multiplier),
    liftPct: round4(liftPct),
    units30d: ceilWithFloatTolerance(exactUnits),
  };
}

export function analyzeDataset(
  dataset: CommerceDataset,
  rawPromoConfig?: Partial<PromotionScenarioConfig>,
): AnalysisSnapshot {
  const promoConfig = normalizePromotionConfig(rawPromoConfig);
  const maxSales = Math.max(1, ...dataset.products.map((p) => p.sales30d));
  const rawProductById = new Map<string, ProductRow>(
    dataset.products.map((p) => [p.productId, p]),
  );

  const reviewStatsBySku = new Map<
    string,
    { own: number; ownNeg: number; comp: number }
  >();
  for (const rev of dataset.reviews) {
    const cur = reviewStatsBySku.get(rev.productId) ?? {
      own: 0,
      ownNeg: 0,
      comp: 0,
    };
    if (rev.sourceType === "competitor") {
      cur.comp++;
    } else {
      cur.own++;
      if (rev.rating <= 2) cur.ownNeg++;
    }
    reviewStatsBySku.set(rev.productId, cur);
  }

  let totalGmv30dRaw = 0;
  let totalGrossProfit30dRaw = 0;
  let totalNetProfit30dRaw = 0;

  const products: ProductMetrics[] = dataset.products.map((p) => {
    const safePrice = Math.max(0.01, p.salePrice);
    const sales30d = Math.round(p.sales30d);
    const inventory = Math.round(p.inventory);

    const unitGrossProfit = safePrice - p.unitCost;
    const grossMarginRate = unitGrossProfit / safePrice;
    const gmv30d = safePrice * sales30d;
    const grossProfit30d = unitGrossProfit * sales30d;

    const effectiveUnitRevenue = safePrice * (1 - p.returnRate);
    const platformFeePerUnit = effectiveUnitRevenue * p.platformFeeRate;
    const netUnitContribution =
      effectiveUnitRevenue - p.unitCost - platformFeePerUnit - p.shippingFee;
    const netContributionMargin = netUnitContribution / safePrice;
    const adCostPerUnit = sales30d > 0 ? p.adSpend30d / sales30d : null;
    const netProfit30d = netUnitContribution * sales30d - p.adSpend30d;
    const roas =
      p.adSpend30d > 0
        ? (effectiveUnitRevenue * sales30d) / p.adSpend30d
        : null;

    totalGmv30dRaw += gmv30d;
    totalGrossProfit30dRaw += grossProfit30d;
    totalNetProfit30dRaw += netProfit30d;

    const dailySales = sales30d / 30;
    const daysOfInventory = dailySales > 0 ? inventory / dailySales : null;
    const totalPool = sales30d + inventory;
    const sellThroughRate30d = totalPool > 0 ? sales30d / totalPool : 0;
    const inventoryPressure = classifyInventoryPressure(
      daysOfInventory,
      inventory,
    );

    const revStats = reviewStatsBySku.get(p.productId) ?? {
      own: 0,
      ownNeg: 0,
      comp: 0,
    };

    const demandScore = round2(
      (sales30d / maxSales) * 60 + clamp(p.conversionRate / 0.06, 0, 1) * 40,
    );
    const economicsScore = round2(
      clamp(grossMarginRate / 0.7, 0, 1) * 50 +
        clamp(netContributionMargin / 0.5, 0, 1) * 50,
    );
    const inventoryScore = computeInventoryScore(daysOfInventory, inventory);
    const ratingPart =
      p.ratingAvg !== null ? clamp((p.ratingAvg - 3.0) / 2.0, 0, 1) * 50 : 25;
    const returnPart = clamp(1 - p.returnRate / 0.15, 0, 1) * 50;
    const qualityScore = round2(ratingPart + returnPart);

    const selectionScore = round2(
      demandScore * 0.25 +
        economicsScore * 0.35 +
        inventoryScore * 0.2 +
        qualityScore * 0.2,
    );

    let tier: SelectionTier;
    if (
      netUnitContribution <= PROFIT_EPS ||
      inventoryPressure === "severe_overstock" ||
      p.returnRate >= 0.12
    ) {
      tier = "clearance_avoid";
    } else if (selectionScore >= 72) {
      tier = "hero_push";
    } else if (selectionScore >= 52) {
      tier = "promo_growth";
    } else {
      tier = "watch_fix";
    }

    return {
      productId: p.productId,
      rowNumber: p.rowNumber,
      title: p.title,
      category: p.category,
      salePrice: round2(safePrice),
      unitCost: round2(p.unitCost),
      shippingFee: round2(p.shippingFee),
      platformFeeRate: round4(p.platformFeeRate),
      sales30d,
      inventory,
      returnRate: round4(p.returnRate),
      conversionRate: round4(p.conversionRate),
      ratingAvg: p.ratingAvg === null ? null : round2(p.ratingAvg),
      adSpend30d: round2(p.adSpend30d),
      unitGrossProfit: round2(unitGrossProfit),
      grossMarginRate: round4(grossMarginRate),
      grossProfit30d: round2(grossProfit30d),
      gmv30d: round2(gmv30d),
      effectiveUnitRevenue: round2(effectiveUnitRevenue),
      platformFeePerUnit: round2(platformFeePerUnit),
      netUnitContribution: round2(netUnitContribution),
      netContributionMargin: round4(netContributionMargin),
      adCostPerUnit: adCostPerUnit === null ? null : round2(adCostPerUnit),
      netProfit30d: round2(netProfit30d),
      roas: roas === null ? null : round2(roas),
      dailySales: round2(dailySales),
      daysOfInventory:
        daysOfInventory === null ? null : round2(daysOfInventory),
      sellThroughRate30d: round4(sellThroughRate30d),
      inventoryPressure,
      ownReviewCount: revStats.own,
      ownNegativeCount: revStats.ownNeg,
      competitorReviewCount: revStats.comp,
      scoreBreakdown: {
        demandScore,
        economicsScore,
        inventoryScore,
        qualityScore,
      },
      selectionScore,
      tier,
    };
  });

  // Sort deterministically by selectionScore descending, then productId ascending
  products.sort(
    (a, b) =>
      b.selectionScore - a.selectionScore ||
      a.productId.localeCompare(b.productId),
  );

  // Compute promotion simulations strictly from unrounded raw ProductRow values
  const promoSimulations: SkuPromoSimulation[] = products.map((m) => {
    const raw = rawProductById.get(m.productId)!;
    const rawSalePrice = Math.max(0.01, raw.salePrice);
    const rawSales30d = Math.round(raw.sales30d);
    const rawInventory = Math.round(raw.inventory);

    const ov = Object.prototype.hasOwnProperty.call(
      promoConfig.skuOverrides,
      m.productId,
    )
      ? promoConfig.skuOverrides[m.productId]
      : undefined;
    const requestedMode: PromotionMode = ov ? ov.mode : promoConfig.mode;
    const extraPromoCostPerUnit =
      ov?.extraPromoCostPerUnit !== undefined
        ? ov.extraPromoCostPerUnit
        : promoConfig.extraPromoCostPerUnit;

    const candidateTargetPrice =
      ov?.mode === "target_price"
        ? (ov.targetPrice ?? null)
        : requestedMode === "target_price"
          ? promoConfig.targetPrice
          : null;

    let appliedMode: PromotionMode;
    let postSalePrice: number;
    if (requestedMode === "target_price" && candidateTargetPrice !== null) {
      appliedMode = "target_price";
      postSalePrice = Math.max(0.01, candidateTargetPrice);
    } else {
      appliedMode = "discount_rate";
      const rate = ov?.discountRate ?? promoConfig.discountRate;
      postSalePrice = Math.max(0.01, rawSalePrice * (1 - rate));
    }

    const effectiveDiscountRate = 1 - postSalePrice / rawSalePrice;

    const preUnitGrossProfitRaw = rawSalePrice - raw.unitCost;
    const postUnitGrossProfitRaw =
      postSalePrice - raw.unitCost - extraPromoCostPerUnit;
    const preGrossMarginRateRaw = preUnitGrossProfitRaw / rawSalePrice;
    const postGrossMarginRateRaw = postUnitGrossProfitRaw / postSalePrice;

    const grossBE = computeBreakEven(
      preUnitGrossProfitRaw,
      postUnitGrossProfitRaw,
      rawSales30d,
    );

    const preEffRev = rawSalePrice * (1 - raw.returnRate);
    const preNetUnitRaw =
      preEffRev -
      raw.unitCost -
      preEffRev * raw.platformFeeRate -
      raw.shippingFee;

    const postEffRev = postSalePrice * (1 - raw.returnRate);
    const postNetUnitRaw =
      postEffRev -
      raw.unitCost -
      postEffRev * raw.platformFeeRate -
      raw.shippingFee -
      extraPromoCostPerUnit;

    const netBE = computeBreakEven(preNetUnitRaw, postNetUnitRaw, rawSales30d);

    const inventoryCoversGrossBreakEven =
      grossBE.units30d === null || rawSales30d === 0
        ? null
        : rawInventory >= grossBE.units30d;

    return {
      productId: m.productId,
      rowNumber: m.rowNumber,
      title: m.title,
      category: m.category,
      appliedMode,
      effectiveDiscountRate: round4(effectiveDiscountRate),
      extraPromoCostPerUnit: round2(extraPromoCostPerUnit),
      preSalePrice: round2(rawSalePrice),
      postSalePrice: round2(postSalePrice),
      unitCost: round2(raw.unitCost),
      preUnitGrossProfit: round2(preUnitGrossProfitRaw),
      postUnitGrossProfit: round2(postUnitGrossProfitRaw),
      unitGrossProfitDelta: round2(
        postUnitGrossProfitRaw - preUnitGrossProfitRaw,
      ),
      preGrossMarginRate: round4(preGrossMarginRateRaw),
      postGrossMarginRate: round4(postGrossMarginRateRaw),
      grossMarginDelta: round4(postGrossMarginRateRaw - preGrossMarginRateRaw),
      grossBreakEvenStatus: grossBE.status,
      grossBreakEvenMultiplier: grossBE.multiplier,
      grossBreakEvenLiftPct: grossBE.liftPct,
      grossBreakEvenUnits30d: grossBE.units30d,
      preNetUnitContribution: round2(preNetUnitRaw),
      postNetUnitContribution: round2(postNetUnitRaw),
      preNetContributionMargin: round4(preNetUnitRaw / rawSalePrice),
      postNetContributionMargin: round4(postNetUnitRaw / postSalePrice),
      netBreakEvenStatus: netBE.status,
      netBreakEvenMultiplier: netBE.multiplier,
      netBreakEvenLiftPct: netBE.liftPct,
      netBreakEvenUnits30d: netBE.units30d,
      baseSales30d: rawSales30d,
      inventory: rawInventory,
      inventoryCoversGrossBreakEven,
    };
  });

  const totalInventoryUnits = products.reduce((s, p) => s + p.inventory, 0);
  const severeOverstockCount = products.filter(
    (p) => p.inventoryPressure === "severe_overstock",
  ).length;
  const stockoutRiskCount = products.filter(
    (p) => p.inventoryPressure === "stockout_risk",
  ).length;

  const highestMargin =
    products.length > 0
      ? [...products].sort(
          (a, b) =>
            b.grossMarginRate - a.grossMarginRate ||
            a.productId.localeCompare(b.productId),
        )[0]
      : null;

  const highestRisk =
    products.length > 0
      ? [...products].sort(
          (a, b) =>
            a.selectionScore - b.selectionScore ||
            a.productId.localeCompare(b.productId),
        )[0]
      : null;

  const portfolio: PortfolioSummary = {
    skuCount: products.length,
    totalGmv30d: round2(totalGmv30dRaw),
    totalGrossProfit30d: round2(totalGrossProfit30dRaw),
    weightedGrossMarginRate:
      totalGmv30dRaw > 0 ? round4(totalGrossProfit30dRaw / totalGmv30dRaw) : 0,
    totalNetProfit30d: round2(totalNetProfit30dRaw),
    totalInventoryUnits,
    severeOverstockCount,
    stockoutRiskCount,
    topSelectionSkuId: products[0]?.productId ?? null,
    highestMarginSkuId: highestMargin?.productId ?? null,
    highestRiskSkuId: highestRisk?.productId ?? null,
  };

  return {
    id: randomUUID(),
    datasetId: dataset.id,
    computedAt: new Date().toISOString(),
    currency: dataset.currency,
    promoConfig,
    assumptions: getCalculationAssumptions(),
    portfolio,
    products,
    promoSimulations,
  };
}

const PURE_NUMERIC_STR = /^[+-]?\d+(?:\.\d+)?$/;

function csvEscapeCell(val: string | number | null | boolean): string {
  if (val === null || val === undefined) return "";
  let str = String(val);
  // Keep pure formatted numeric literals (including negatives like "-2.50") numeric for Excel/pandas;
  // neutralize formula injection (including leading whitespace/newlines before =/+/-/@) on text cells.
  if (
    typeof val === "string" &&
    !PURE_NUMERIC_STR.test(str) &&
    /^[\s\r\n]*[=+\-@]/.test(str)
  ) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function analysisToCsv(analysis: AnalysisSnapshot): string {
  const header = [
    "product_id",
    "source_row",
    "title",
    "category",
    "selection_score",
    "tier",
    "sale_price",
    "unit_cost",
    "unit_gross_profit",
    "gross_margin_pct",
    "net_unit_contribution",
    "net_margin_pct",
    "sales_30d",
    "inventory",
    "days_of_inventory",
    "inventory_pressure",
    "return_rate_pct",
    "conversion_rate_pct",
    "promo_discount_pct",
    "promo_price",
    "extra_promo_cost",
    "post_unit_gross_profit",
    "post_gross_margin_pct",
    "gross_breakeven_status",
    "gross_breakeven_lift_pct",
    "gross_breakeven_units_30d",
    "post_net_unit_contribution",
    "net_breakeven_status",
    "net_breakeven_lift_pct",
  ];
  const simBySku = new Map(
    analysis.promoSimulations.map((s) => [s.productId, s]),
  );
  const lines = [header.join(",")];
  for (const p of analysis.products) {
    const sim = simBySku.get(p.productId);
    lines.push(
      [
        p.productId,
        p.rowNumber,
        p.title,
        p.category,
        p.selectionScore.toFixed(2),
        p.tier,
        p.salePrice.toFixed(2),
        p.unitCost.toFixed(2),
        p.unitGrossProfit.toFixed(2),
        (p.grossMarginRate * 100).toFixed(2),
        p.netUnitContribution.toFixed(2),
        (p.netContributionMargin * 100).toFixed(2),
        p.sales30d,
        p.inventory,
        p.daysOfInventory === null ? "" : p.daysOfInventory.toFixed(1),
        p.inventoryPressure,
        (p.returnRate * 100).toFixed(2),
        (p.conversionRate * 100).toFixed(2),
        sim ? (sim.effectiveDiscountRate * 100).toFixed(2) : "",
        sim ? sim.postSalePrice.toFixed(2) : "",
        sim ? sim.extraPromoCostPerUnit.toFixed(2) : "",
        sim ? sim.postUnitGrossProfit.toFixed(2) : "",
        sim ? (sim.postGrossMarginRate * 100).toFixed(2) : "",
        sim ? sim.grossBreakEvenStatus : "",
        sim && sim.grossBreakEvenLiftPct !== null
          ? (sim.grossBreakEvenLiftPct * 100).toFixed(2)
          : "",
        sim && sim.grossBreakEvenUnits30d !== null
          ? sim.grossBreakEvenUnits30d
          : "",
        sim ? sim.postNetUnitContribution.toFixed(2) : "",
        sim ? sim.netBreakEvenStatus : "",
        sim && sim.netBreakEvenLiftPct !== null
          ? (sim.netBreakEvenLiftPct * 100).toFixed(2)
          : "",
      ]
        .map(csvEscapeCell)
        .join(","),
    );
  }
  return lines.join("\n") + "\n";
}
