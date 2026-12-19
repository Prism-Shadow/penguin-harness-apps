export type ValidationSeverity = "error" | "warning";

export interface ValidationIssue {
  dataset: "products" | "reviews";
  row: number; // 1-based source row number (row 1 = header for CSV, item index + 1 for JSON)
  column: string;
  severity: ValidationSeverity;
  code: string;
  rawValue: string;
  message: string;
}

export interface ProductRow {
  rowNumber: number; // 1-based original row number for citation & audit
  productId: string;
  title: string;
  category: string;
  salePrice: number;
  unitCost: number;
  shippingFee: number;
  platformFeeRate: number; // 0..1
  sales30d: number;
  inventory: number;
  returnRate: number; // 0..1
  conversionRate: number; // 0..1
  ratingAvg: number | null; // 1..5 or null
  adSpend30d: number;
}

export type ReviewSourceType = "own" | "competitor";

export interface ReviewRow {
  rowNumber: number; // 1-based original row number
  reviewId: string;
  productId: string;
  sourceType: ReviewSourceType;
  rating: number; // 1..5
  reviewDate: string; // YYYY-MM-DD or ""
  channel: string;
  content: string;
}

export interface DatasetAuditReport {
  productRowCount: number;
  reviewRowCount: number;
  ownReviewCount: number;
  competitorReviewCount: number;
  errorCount: number;
  warningCount: number;
  passed: boolean;
  issues: ValidationIssue[];
}

export interface CommerceDataset {
  id: string;
  name: string;
  source: string;
  currency: string;
  createdAt: string;
  isSample: boolean;
  products: ProductRow[];
  reviews: ReviewRow[];
  audit: DatasetAuditReport;
}

export type InventoryPressureLevel =
  "stockout_risk" | "healthy" | "elevated" | "severe_overstock";

export type SelectionTier =
  "hero_push" | "promo_growth" | "watch_fix" | "clearance_avoid";

export interface ProductMetrics {
  productId: string;
  rowNumber: number;
  title: string;
  category: string;
  salePrice: number;
  unitCost: number;
  shippingFee: number;
  platformFeeRate: number;
  sales30d: number;
  inventory: number;
  returnRate: number;
  conversionRate: number;
  ratingAvg: number | null;
  adSpend30d: number;

  // Gross unit economics (primary standard accounting basis)
  unitGrossProfit: number;
  grossMarginRate: number;
  grossProfit30d: number;
  gmv30d: number;

  // Net contribution economics (deducting return revenue loss, platform fee on kept revenue, shipping)
  effectiveUnitRevenue: number;
  platformFeePerUnit: number;
  netUnitContribution: number;
  netContributionMargin: number;
  adCostPerUnit: number | null;
  netProfit30d: number;
  roas: number | null;

  // Inventory & turnover pressure
  dailySales: number;
  daysOfInventory: number | null;
  sellThroughRate30d: number;
  inventoryPressure: InventoryPressureLevel;

  // Review coverage stats
  ownReviewCount: number;
  ownNegativeCount: number; // rating <= 2
  competitorReviewCount: number;

  // Explainable 4-factor selection score (0..100)
  scoreBreakdown: {
    demandScore: number; // 0..100 (weight 25%)
    economicsScore: number; // 0..100 (weight 35%)
    inventoryScore: number; // 0..100 (weight 20%)
    qualityScore: number; // 0..100 (weight 20%)
  };
  selectionScore: number;
  tier: SelectionTier;
}

export type PromotionMode = "discount_rate" | "target_price";

export interface SkuPromoOverride {
  mode: PromotionMode;
  discountRate?: number; // 0..0.95 (e.g. 0.15 = 15% off)
  targetPrice?: number; // > 0
  extraPromoCostPerUnit?: number; // >= 0 (coupon/gift/extra packaging)
}

export interface PromotionScenarioConfig {
  mode: PromotionMode;
  discountRate: number; // 0..0.95, default 0.15 (15% off / 85折)
  targetPrice: number | null; // used when mode === "target_price"
  extraPromoCostPerUnit: number; // >= 0, default 0
  skuOverrides: Record<string, SkuPromoOverride>;
}

export type BreakEvenStatus =
  "achievable" | "no_discount" | "pre_unprofitable" | "post_unprofitable";

export interface SkuPromoSimulation {
  productId: string;
  rowNumber: number;
  title: string;
  category: string;
  appliedMode: PromotionMode;
  effectiveDiscountRate: number;
  extraPromoCostPerUnit: number;

  preSalePrice: number;
  postSalePrice: number;
  unitCost: number;

  // Gross profit basis
  preUnitGrossProfit: number;
  postUnitGrossProfit: number;
  unitGrossProfitDelta: number;
  preGrossMarginRate: number;
  postGrossMarginRate: number;
  grossMarginDelta: number;
  grossBreakEvenStatus: BreakEvenStatus;
  grossBreakEvenMultiplier: number | null;
  grossBreakEvenLiftPct: number | null; // e.g. 0.2827 => +28.27%
  grossBreakEvenUnits30d: number | null;

  // Net contribution basis (after return rate, platform fee, outbound shipping, extra promo cost)
  preNetUnitContribution: number;
  postNetUnitContribution: number;
  preNetContributionMargin: number;
  postNetContributionMargin: number;
  netBreakEvenStatus: BreakEvenStatus;
  netBreakEvenMultiplier: number | null;
  netBreakEvenLiftPct: number | null;
  netBreakEvenUnits30d: number | null;

  baseSales30d: number;
  inventory: number;
  inventoryCoversGrossBreakEven: boolean | null;
}

export interface CalculationAssumptions {
  grossProfitFormula: string;
  grossBreakEvenFormula: string;
  netContributionFormula: string;
  netBreakEvenFormula: string;
  inventoryFormula: string;
  selectionScoreFormula: string;
}

export interface PortfolioSummary {
  skuCount: number;
  totalGmv30d: number;
  totalGrossProfit30d: number;
  weightedGrossMarginRate: number;
  totalNetProfit30d: number;
  totalInventoryUnits: number;
  severeOverstockCount: number;
  stockoutRiskCount: number;
  topSelectionSkuId: string | null;
  highestMarginSkuId: string | null;
  highestRiskSkuId: string | null;
}

export interface AnalysisSnapshot {
  id: string;
  datasetId: string;
  computedAt: string;
  currency: string;
  promoConfig: PromotionScenarioConfig;
  assumptions: CalculationAssumptions;
  portfolio: PortfolioSummary;
  products: ProductMetrics[];
  promoSimulations: SkuPromoSimulation[];
}

export interface CitationItem {
  token: string;
  kind: "sku" | "review";
  verified: boolean;
  detail: string;
  productId?: string;
  sourceType?: ReviewSourceType;
}

export interface MetricAuditItem {
  label: string;
  expected: string;
  foundInReport: boolean;
}

export interface ClaimedMetricCheck {
  metric: string;
  claimed: string;
  expected: string;
  verified: boolean;
}

export interface RecommendationBindingCheck {
  skuId: string;
  location: string;
  reviews: string[];
  competitorReviews: string[];
  claimedMetrics: ClaimedMetricCheck[];
  verified: boolean;
  issues: string[];
}

export interface ReportTraceabilityAudit {
  passed: boolean;
  verifiedCitationCount: number;
  unverifiedCitationCount: number;
  verifiedSkuCount: number;
  verifiedReviewCount: number;
  citations: CitationItem[];
  metricChecks: MetricAuditItem[];
  evidenceBindings?: RecommendationBindingCheck[];
  scorePct: number;
  summary: string;
}

export interface AiStrategyReport {
  id: string;
  datasetId: string;
  analysisId: string;
  language: "zh" | "en";
  focusPrompt: string;
  generatedAt: string;
  title: string;
  markdown: string;
  traceability: ReportTraceabilityAudit;
}

export interface WorkbenchState {
  version: 1;
  activeDatasetId: string | null;
  datasets: CommerceDataset[];
  promoConfig: PromotionScenarioConfig;
  latestAnalysis: AnalysisSnapshot | null;
  reports: AiStrategyReport[];
}
