export interface OhlcvBar {
  date: string; // YYYY-MM-DD
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type AuditSeverity = "error" | "warning";

export interface DataAuditIssue {
  severity: AuditSeverity;
  code:
    | "INVALID_DATE"
    | "DUPLICATE_DATE"
    | "NON_MONOTONIC_DATE"
    | "MISSING_OR_NAN"
    | "NON_POSITIVE_PRICE"
    | "NEGATIVE_VOLUME"
    | "OHLC_INVERSION"
    | "EXTREME_DAILY_MOVE"
    | "FLAT_CLOSE_STREAK"
    | "LARGE_DATE_GAP"
    | "INTRADAY_CUTOFF_WARNING";
  row: number; // 1-based data row (0 for dataset-level warning)
  column: string;
  date?: string;
  message: string;
}

export interface DataAuditReport {
  rowCount: number;
  validRowCount: number;
  dateStart: string | null;
  dateEnd: string | null;
  errorCount: number;
  warningCount: number;
  passed: boolean;
  issues: DataAuditIssue[];
  summary: string;
}

export interface MarketDatasetMeta {
  id: string;
  symbol: string;
  name: string;
  source: string;
  cutoffDate: string; // YYYY-MM-DD (last complete closed trading day)
  cutoffTimezone: string; // e.g. Asia/Shanghai
  isIntraday: boolean;
  notes?: string;
  presetKey?: string;
  createdAt: string;
  rowCount: number;
  dateStart: string;
  dateEnd: string;
  audit: DataAuditReport;
}

export interface MarketDataset extends MarketDatasetMeta {
  bars: OhlcvBar[];
}

export type RuleType = "dual_ma" | "ma_rsi_filter" | "bollinger_reversion";
export type MaType = "sma" | "ema";
export type ExecutionTiming = "t1_close" | "t1_open";

export interface StrategyConfig {
  ruleType: RuleType;
  maType: MaType;
  shortPeriod: number;
  longPeriod: number;
  rsiPeriod: number;
  rsiMaxEntry: number;
  bbPeriod: number;
  bbStdDev: number;
  executionTiming: ExecutionTiming;
  startDate: string; // YYYY-MM-DD or "" for full history
  endDate: string; // YYYY-MM-DD or "" for full history
  initialCapital: number;
  commissionBps: number; // basis points per side (1 bps = 0.01%)
  slippageBps: number; // basis points per side
  riskFreeRate: number; // annual decimal, e.g. 0.02 or 0
}

export interface SignalEvent {
  id: string; // S-001
  index: number; // index inside the evaluated slice
  date: string;
  type: "BUY" | "SELL";
  close: number;
  shortMa: number | null;
  longMa: number | null;
  rsi: number | null;
  reason: string;
}

export interface TradeFill {
  id: string; // T-001
  signalId: string;
  signalIndex: number;
  signalDate: string;
  fillIndex: number;
  fillDate: string;
  side: "BUY" | "SELL";
  fillBasis: "T+1 Close" | "T+1 Open";
  rawPrice: number;
  costBps: number;
  netPrice: number;
  shares: number;
  costAmount: number;
  equityAfter: number;
  lookaheadVerified: boolean;
}

export interface HoldingSegment {
  id: string; // H-001
  entryTradeId: string;
  exitTradeId: string | null;
  entrySignalDate: string;
  entryDate: string;
  entryPrice: number;
  exitSignalDate: string | null;
  exitDate: string;
  exitPrice: number;
  returnPct: number; // decimal, e.g. 0.1234 = +12.34%
  holdingDays: number;
  maxDrawdownInSegment: number; // negative decimal, e.g. -0.08
  status: "closed" | "open_mtm";
}

export interface EquityPoint {
  date: string;
  strategyNav: number;
  benchmarkNav: number;
  strategyEquity: number;
  benchmarkEquity: number;
  strategyDrawdown: number; // <= 0
  benchmarkDrawdown: number; // <= 0
  position: 0 | 1;
}

export interface KlinePoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  shortMa: number | null;
  longMa: number | null;
  upperBand: number | null;
  lowerBand: number | null;
  rsi: number | null;
  signal: "BUY" | "SELL" | null;
  fill: "BUY" | "SELL" | null;
}

export interface AnnualBreakdownRow {
  year: string;
  tradingDays: number;
  strategyReturn: number;
  benchmarkReturn: number;
  excessReturn: number;
  tradesCount: number;
}

export interface PerformanceMetrics {
  finalEquity: number;
  finalNav: number;
  cumulativeReturn: number;
  annualizedReturn: number;
  annualizedVolatility: number;
  sharpeRatio: number;
  calmarRatio: number;
  maxDrawdown: number; // <= 0, e.g. -0.352
  maxDrawdownPeakDate: string;
  maxDrawdownPeakNav: number;
  maxDrawdownTroughDate: string;
  maxDrawdownTroughNav: number;
  maxDrawdownRecoveryDate: string | null;
}

export interface StrategyExtraMetrics {
  totalSignals: number;
  buySignals: number;
  sellSignals: number;
  totalTrades: number;
  closedSegmentCount: number;
  positiveSegmentCount: number;
  positiveSegmentRatio: number; // DSH Ch10 "上涨段占比"
  openSegmentCount: number;
  avgSegmentReturn: number;
  avgHoldingDays: number;
  exposureRatio: number; // invested days / trading days
  totalTransactionCost: number;
  currentRegime: "BULL" | "BEAR" | "NEUTRAL";
  currentPosition: "LONG" | "CASH";
}

export interface LookaheadAudit {
  passed: boolean;
  checkedFills: number;
  pendingSignalCount: number;
  violations: string[];
  statement: string;
}

export interface BacktestResult {
  id: string;
  runAt: string;
  datasetId: string;
  symbol: string;
  datasetName: string;
  source: string;
  cutoffDate: string;
  config: StrategyConfig;
  effectiveStartDate: string;
  effectiveEndDate: string;
  warmupBarsUsed: number;
  tradingDays: number;
  strategy: PerformanceMetrics;
  benchmark: PerformanceMetrics;
  extra: StrategyExtraMetrics;
  lookaheadAudit: LookaheadAudit;
  signals: SignalEvent[];
  trades: TradeFill[];
  pendingSignal: SignalEvent | null;
  segments: HoldingSegment[];
  worstThreeSegments: HoldingSegment[];
  bestThreeSegments: HoldingSegment[];
  annualBreakdown: AnnualBreakdownRow[];
  equitySeries: EquityPoint[];
  klineSeries: KlinePoint[];
}

export interface TraceabilityCitationCheck {
  token: string;
  kind: "trade" | "segment" | "signal" | "date";
  verified: boolean;
  detail: string;
}

export interface TraceabilityMetricCheck {
  label: string;
  expected: string;
  foundInReport: boolean;
  claimed?: string;
  mismatchDetail?: string;
}

export interface TraceabilityAudit {
  passed: boolean;
  verifiedCitationCount: number;
  unverifiedCitationCount: number;
  checkedDateCount: number;
  unmatchedDates: string[];
  citations: TraceabilityCitationCheck[];
  metricChecks: TraceabilityMetricCheck[];
  scorePct: number;
  summary: string;
}

export interface ResearchReportRecord {
  id: string;
  backtestId: string;
  datasetId: string;
  symbol: string;
  generatedAt: string;
  language: "zh" | "en";
  title: string;
  markdown: string;
  traceability: TraceabilityAudit;
  disclaimer: string;
}

export interface StrategyParseResult {
  prompt: string;
  config: StrategyConfig;
  changes: Array<{ field: string; from: string; to: string }>;
  explanation: string;
  assumptions: string[];
}

export const DEFAULT_DSH_CH10_CONFIG: StrategyConfig = {
  ruleType: "dual_ma",
  maType: "sma",
  shortPeriod: 20,
  longPeriod: 60,
  rsiPeriod: 14,
  rsiMaxEntry: 70,
  bbPeriod: 20,
  bbStdDev: 2,
  executionTiming: "t1_close",
  startDate: "",
  endDate: "",
  initialCapital: 100000,
  commissionBps: 0,
  slippageBps: 0,
  riskFreeRate: 0,
};
