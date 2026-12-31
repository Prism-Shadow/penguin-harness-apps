/// <reference path="./node-builtins.d.ts" />
// AI Market Research & Strategy Backtesting Workbench — PenguinHarness HTTP handler.
//
// Executes strictly lookahead-free historical OHLCV strategy backtests locally, audits
// imported market data provenance and quality, reproduces the DSH Chapter 10 CSI All Share
// (000985.CSI) 20/60 SMA benchmark case, and invokes the host PenguinHarness Agent for
// natural-language strategy configuration and ledger-traceable research review reports.

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type {
  WorkbenchHost,
  WorkbenchMain,
  WorkbenchPackage,
  WorkbenchRequest,
  WorkbenchResponse,
} from "@prismshadow/penguin-server/plugin";
import {
  generateTraceableResearchReport,
  parseNaturalLanguageStrategy,
  UnsupportedHostApprovalError,
} from "./agent.js";
import { normalizeStrategyConfig, runBacktest } from "./backtest.js";
import {
  auditOhlcvBars,
  MAX_IMPORT_BYTES,
  parseOhlcvCsv,
  tradesToCsv,
} from "./csv.js";
import {
  DEFAULT_DSH_CH10_CONFIG,
  type BacktestResult,
  type MarketDataset,
  type MarketDatasetMeta,
  type OhlcvBar,
  type ResearchReportRecord,
  type StrategyConfig,
} from "./types.js";

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const MAX_JSON_BODY_BYTES = MAX_IMPORT_BYTES + 256 * 1024;
const MAX_REPORTS_KEPT = 20;
const MAX_DATASETS_KEPT = 12;

interface PersistedState {
  version: 1;
  activeDatasetId: string | null;
  datasets: MarketDatasetMeta[];
  config: StrategyConfig;
  lastBacktestId: string | null;
  reports: ResearchReportRecord[];
}

function emptyState(): PersistedState {
  return {
    version: 1,
    activeDatasetId: null,
    datasets: [],
    config: { ...DEFAULT_DSH_CH10_CONFIG },
    lastBacktestId: null,
    reports: [],
  };
}

function jsonResponse(body: unknown, status = 200): WorkbenchResponse {
  return { status, body };
}

function textResponse(
  body: string,
  contentType: string,
  filename?: string,
): WorkbenchResponse {
  const headers: Record<string, string> = {
    "content-type": contentType,
    "x-content-type-options": "nosniff",
  };
  if (filename) {
    const cleanName = filename
      .replace(/[^a-zA-Z0-9._-]/g, "_")
      .replace(/^\.+/, "_")
      .slice(0, 120);
    headers["content-disposition"] = `attachment; filename="${cleanName}"`;
  }
  return { status: 200, headers, body };
}

function errorResponse(message: string, status = 400): WorkbenchResponse {
  return jsonResponse({ error: message }, status);
}

function readRequestBody<T>(req: WorkbenchRequest): T {
  if (req.body !== undefined && req.body !== null) {
    if (Array.isArray(req.body)) {
      throw new Error("Request body must be a JSON object.");
    }
    if (typeof req.body === "object") {
      return req.body as T;
    }
    if (typeof req.body === "string") {
      if (req.body.length > MAX_JSON_BODY_BYTES) {
        throw new Error(
          `Request payload exceeds ${MAX_JSON_BODY_BYTES} bytes limit.`,
        );
      }
      if (!req.body.trim()) return {} as T;
      try {
        return JSON.parse(req.body) as T;
      } catch {
        throw new Error("Invalid JSON request body.");
      }
    }
  }
  if (req.bytes instanceof Uint8Array && req.bytes.byteLength > 0) {
    if (req.bytes.byteLength > MAX_JSON_BODY_BYTES) {
      throw new Error(
        `Request payload exceeds ${MAX_JSON_BODY_BYTES} bytes limit.`,
      );
    }
    try {
      return JSON.parse(new TextDecoder("utf-8").decode(req.bytes)) as T;
    } catch {
      throw new Error("Invalid JSON request body.");
    }
  }
  return {} as T;
}

function safeId(raw: string): string {
  const clean = raw.replace(/[^a-zA-Z0-9_-]/g, "");
  if (!clean || clean !== raw || clean.length > 64) {
    throw new Error(`Invalid identifier: ${raw}`);
  }
  return clean;
}

async function resolveAssetPath(filename: string): Promise<string> {
  // PenguinHarness compiles workbenches into .build/<revision>/index.js without copying assets/.
  const candidates = [
    path.join(MODULE_DIR, "assets", filename),
    path.join(MODULE_DIR, "..", "..", "assets", filename),
    path.join(MODULE_DIR, "..", "assets", filename),
  ];
  for (const candidate of candidates) {
    try {
      const info = await stat(candidate);
      if (info.isFile()) return candidate;
    } catch {
      // try next candidate
    }
  }
  throw new Error(`Bundled asset not found: ${filename}`);
}

export function createWorkbenchHandler(
  host: WorkbenchHost,
  effect?: (dispose: () => void) => void,
): WorkbenchMain {
  const { dataDir } = host.dataPaths("agent");
  const datasetsDir = path.join(dataDir, "datasets");
  const backtestsDir = path.join(dataDir, "backtests");
  const stateFile = path.join(dataDir, "state.json");

  let disposed = false;
  const isDisposed = (): boolean => disposed;
  let opChain: Promise<unknown> = Promise.resolve();
  let stateCache: PersistedState | null = null;
  let stateLoadPromise: Promise<PersistedState> | null = null;
  let lastBacktestCache: BacktestResult | null = null;

  effect?.(() => {
    disposed = true;
  });

  function withOpLock<T>(fn: () => Promise<T>): Promise<T> {
    const next = opChain.then(fn, fn);
    opChain = next.then(
      () => undefined,
      () => undefined,
    );
    return next;
  }

  async function ensureDirs(): Promise<void> {
    await mkdir(datasetsDir, { recursive: true });
    await mkdir(backtestsDir, { recursive: true });
  }

  async function atomicWriteJson(
    targetPath: string,
    data: unknown,
  ): Promise<void> {
    const tmpPath = `${targetPath}.${randomUUID().slice(0, 8)}.tmp`;
    await writeFile(tmpPath, JSON.stringify(data, null, 2));
    try {
      await rename(tmpPath, targetPath);
    } catch (err) {
      await rm(tmpPath, { force: true }).catch(() => undefined);
      throw err;
    }
  }

  async function loadState(): Promise<PersistedState> {
    if (stateCache) return stateCache;
    if (!stateLoadPromise) {
      stateLoadPromise = (async () => {
        await ensureDirs();
        try {
          const raw = await readFile(stateFile, "utf8");
          const parsed = JSON.parse(raw) as Partial<PersistedState>;
          stateCache = {
            version: 1,
            activeDatasetId:
              typeof parsed.activeDatasetId === "string"
                ? parsed.activeDatasetId
                : null,
            datasets: Array.isArray(parsed.datasets) ? parsed.datasets : [],
            config: normalizeStrategyConfig(
              parsed.config ?? DEFAULT_DSH_CH10_CONFIG,
            ),
            lastBacktestId:
              typeof parsed.lastBacktestId === "string"
                ? parsed.lastBacktestId
                : null,
            reports: Array.isArray(parsed.reports) ? parsed.reports : [],
          };
        } catch {
          stateCache = emptyState();
        }
        return stateCache;
      })().finally(() => {
        stateLoadPromise = null;
      });
    }
    return stateLoadPromise;
  }

  async function saveState(state: PersistedState): Promise<void> {
    if (disposed) return;
    await ensureDirs();
    try {
      await atomicWriteJson(stateFile, state);
      stateCache = state;
    } catch (err) {
      stateCache = null;
      throw err;
    }
  }

  async function saveDataset(dataset: MarketDataset): Promise<void> {
    if (disposed) return;
    await ensureDirs();
    const id = safeId(dataset.id);
    await atomicWriteJson(path.join(datasetsDir, `${id}.json`), dataset);
  }

  async function loadDataset(id: string): Promise<MarketDataset | null> {
    try {
      const safe = safeId(id);
      const raw = await readFile(
        path.join(datasetsDir, `${safe}.json`),
        "utf8",
      );
      return JSON.parse(raw) as MarketDataset;
    } catch {
      return null;
    }
  }

  async function saveBacktest(bt: BacktestResult): Promise<void> {
    if (disposed) return;
    await ensureDirs();
    await atomicWriteJson(path.join(backtestsDir, "latest.json"), bt);
    lastBacktestCache = bt;
  }

  function findCurrentReport(
    state: PersistedState,
    backtestId: string | null,
  ): ResearchReportRecord | null {
    if (!backtestId) return null;
    return state.reports.find((r) => r.backtestId === backtestId) ?? null;
  }

  async function loadLastBacktest(
    state: PersistedState,
  ): Promise<BacktestResult | null> {
    if (lastBacktestCache && lastBacktestCache.id === state.lastBacktestId) {
      return lastBacktestCache;
    }
    if (!state.lastBacktestId) return null;
    try {
      const raw = await readFile(
        path.join(backtestsDir, "latest.json"),
        "utf8",
      );
      const parsed = JSON.parse(raw) as BacktestResult;
      if (parsed.id !== state.lastBacktestId) {
        return null;
      }
      lastBacktestCache = parsed;
      return parsed;
    } catch {
      return null;
    }
  }

  async function pruneOldDatasets(state: PersistedState): Promise<void> {
    if (disposed) return;
    while (state.datasets.length > MAX_DATASETS_KEPT) {
      let oldest: MarketDatasetMeta | undefined;
      for (let i = state.datasets.length - 1; i >= 0; i--) {
        if (state.datasets[i].id !== state.activeDatasetId) {
          oldest = state.datasets[i];
          break;
        }
      }
      if (!oldest) break;
      state.datasets = state.datasets.filter((d) => d.id !== oldest!.id);
      await rm(path.join(datasetsDir, `${safeId(oldest.id)}.json`), {
        force: true,
      }).catch(() => undefined);
    }
  }

  async function loadDshCh10Preset(state: PersistedState): Promise<{
    dataset: MarketDataset;
    backtest: BacktestResult;
  }> {
    const existingMeta = state.datasets.find(
      (d) => d.presetKey === "dsh-ch10-000985",
    );
    let dataset = existingMeta ? await loadDataset(existingMeta.id) : null;

    if (!dataset) {
      const csvPath = await resolveAssetPath("csi_all_share_000985.csv");
      const csvText = await readFile(csvPath, "utf8");
      const parsed = parseOhlcvCsv(csvText, {
        isIntraday: false,
        cutoffDate: "2026-08-19",
      });
      if (!parsed.audit.passed || parsed.bars.length === 0) {
        throw new Error(
          `Bundled DSH Ch10 CSV failed audit: ${parsed.audit.summary}`,
        );
      }
      const id = "dsh_ch10_000985";
      const meta: MarketDatasetMeta = {
        id,
        symbol: "000985.CSI",
        name: "中证全指 (CSI All Share)",
        source:
          "Eastmoney historical daily kline (cross-verified against Tencent Finance, max close diff 0.01 across 1,607 overlapping bars)",
        cutoffDate: "2026-08-19",
        cutoffTimezone: "Asia/Shanghai",
        isIntraday: false,
        notes:
          "Fixed DSH Chapter 10 reproduction dataset: closed daily OHLCV bars through 2026-08-19 (no intraday records).",
        presetKey: "dsh-ch10-000985",
        createdAt: new Date().toISOString(),
        rowCount: parsed.bars.length,
        dateStart: parsed.bars[0].date,
        dateEnd: parsed.bars[parsed.bars.length - 1].date,
        audit: parsed.audit,
      };
      dataset = { ...meta, bars: parsed.bars };
      await saveDataset(dataset);
      state.datasets = [meta, ...state.datasets.filter((d) => d.id !== id)];
      await pruneOldDatasets(state);
    }

    state.activeDatasetId = dataset.id;
    state.config = { ...DEFAULT_DSH_CH10_CONFIG };
    const backtest = runBacktest(dataset, state.config);
    state.lastBacktestId = backtest.id;
    await saveBacktest(backtest);
    await saveState(state);
    return { dataset, backtest };
  }

  return {
    async handle(req: WorkbenchRequest): Promise<WorkbenchResponse> {
      const rawPath = req.path || "/";
      const qIdx = rawPath.indexOf("?");
      let route = qIdx >= 0 ? rawPath.slice(0, qIdx) : rawPath;
      if (route.startsWith("/api/")) {
        route = route.slice(4);
      }
      const query: Record<string, string> = { ...(req.query ?? {}) };
      if (qIdx >= 0) {
        new URLSearchParams(rawPath.slice(qIdx + 1)).forEach((v, k) => {
          if (!(k in query)) query[k] = v;
        });
      }
      const method = (req.method || "GET").toUpperCase();

      try {
        if (method === "GET" && route === "/state") {
          const state = await loadState();
          const lastBacktest = await loadLastBacktest(state);
          const activeDataset = state.activeDatasetId
            ? (state.datasets.find((d) => d.id === state.activeDatasetId) ??
              null)
            : null;
          return jsonResponse({
            activeDataset,
            datasets: state.datasets,
            config: state.config,
            backtest: lastBacktest,
            reports: state.reports,
            currentReport: findCurrentReport(state, lastBacktest?.id ?? null),
          });
        }

        if (method === "POST" && route === "/presets/dsh-ch10") {
          return await withOpLock(async () => {
            const state = await loadState();
            const { dataset, backtest } = await loadDshCh10Preset(state);
            const { bars: _bars, ...meta } = dataset;
            return jsonResponse({
              dataset: meta,
              datasets: state.datasets,
              config: state.config,
              backtest,
              reports: state.reports,
              currentReport: findCurrentReport(state, backtest.id),
            });
          });
        }

        if (method === "POST" && route === "/datasets/import") {
          return await withOpLock(async () => {
            const body = readRequestBody<{
              symbol?: string;
              name?: string;
              source?: string;
              cutoffDate?: string;
              cutoffTimezone?: string;
              isIntraday?: boolean;
              notes?: string;
              csv?: string;
              bars?: OhlcvBar[];
            }>(req);

            const symbol = (body.symbol || "").trim().slice(0, 32);
            const name = (body.name || symbol || "Custom Dataset")
              .trim()
              .slice(0, 80);
            const source = (body.source || "").trim().slice(0, 240);
            const cutoffDate = (body.cutoffDate || "").trim();
            const cutoffTimezone = (body.cutoffTimezone || "Asia/Shanghai")
              .trim()
              .slice(0, 48);
            const isIntraday = Boolean(body.isIntraday);

            if (!symbol) {
              return errorResponse("Missing required metadata field: symbol.");
            }
            if (!source) {
              return errorResponse(
                "Missing required metadata field: source (explicit data provenance is required).",
              );
            }

            let parsed;
            if (typeof body.csv === "string" && body.csv.trim()) {
              if (body.csv.length > MAX_IMPORT_BYTES) {
                return errorResponse(
                  `CSV payload too large (${body.csv.length} bytes; limit is ${MAX_IMPORT_BYTES} bytes).`,
                  413,
                );
              }
              parsed = parseOhlcvCsv(body.csv, { isIntraday, cutoffDate });
            } else if (Array.isArray(body.bars) && body.bars.length > 0) {
              parsed = auditOhlcvBars(body.bars, { isIntraday, cutoffDate });
            } else {
              return errorResponse(
                "Provide either `csv` text or a non-empty `bars` array.",
              );
            }

            if (parsed.bars.length === 0) {
              return jsonResponse(
                {
                  error:
                    "No valid OHLCV bars remained after data quality audit.",
                  audit: parsed.audit,
                },
                400,
              );
            }

            const effectiveCutoff = /^\d{4}-\d{2}-\d{2}$/.test(cutoffDate)
              ? cutoffDate
              : parsed.bars[parsed.bars.length - 1].date;

            const id = `ds_${randomUUID().replace(/-/g, "").slice(0, 12)}`;
            const meta: MarketDatasetMeta = {
              id,
              symbol,
              name,
              source,
              cutoffDate: effectiveCutoff,
              cutoffTimezone,
              isIntraday,
              notes:
                typeof body.notes === "string"
                  ? body.notes.trim().slice(0, 400)
                  : undefined,
              createdAt: new Date().toISOString(),
              rowCount: parsed.bars.length,
              dateStart: parsed.bars[0].date,
              dateEnd: parsed.bars[parsed.bars.length - 1].date,
              audit: parsed.audit,
            };
            const dataset: MarketDataset = { ...meta, bars: parsed.bars };

            const state = await loadState();
            await saveDataset(dataset);
            state.datasets = [meta, ...state.datasets];
            state.activeDatasetId = id;
            await pruneOldDatasets(state);

            state.config = normalizeStrategyConfig({
              ...state.config,
              startDate: "",
              endDate: "",
            });

            let backtest: BacktestResult | null = null;
            try {
              backtest = runBacktest(dataset, state.config);
              state.lastBacktestId = backtest.id;
              await saveBacktest(backtest);
            } catch {
              state.lastBacktestId = null;
              lastBacktestCache = null;
            }
            await saveState(state);

            return jsonResponse({
              dataset: meta,
              datasets: state.datasets,
              config: state.config,
              backtest,
              reports: state.reports,
              currentReport: findCurrentReport(state, backtest?.id ?? null),
              audit: parsed.audit,
            });
          });
        }

        if (method === "POST" && route === "/datasets/select") {
          return await withOpLock(async () => {
            const body = readRequestBody<{ datasetId?: string }>(req);
            if (!body.datasetId) return errorResponse("datasetId is required.");
            const state = await loadState();
            const ds = await loadDataset(body.datasetId);
            if (!ds) return errorResponse("Dataset not found.", 404);
            state.activeDatasetId = ds.id;
            state.config = normalizeStrategyConfig({
              ...state.config,
              startDate: "",
              endDate: "",
            });
            let backtest: BacktestResult | null = null;
            try {
              backtest = runBacktest(ds, state.config);
              state.lastBacktestId = backtest.id;
              await saveBacktest(backtest);
            } catch {
              state.lastBacktestId = null;
              lastBacktestCache = null;
            }
            await saveState(state);
            const { bars: _bars, ...meta } = ds;
            return jsonResponse({
              activeDataset: meta,
              config: state.config,
              backtest,
              reports: state.reports,
              currentReport: findCurrentReport(state, backtest?.id ?? null),
            });
          });
        }

        if (method === "POST" && route === "/backtest/run") {
          return await withOpLock(async () => {
            const body = readRequestBody<{
              datasetId?: string;
              config?: Partial<StrategyConfig>;
            }>(req);
            const state = await loadState();
            const targetId = body.datasetId || state.activeDatasetId;
            if (!targetId) {
              return errorResponse(
                "No active dataset loaded. Import OHLCV data or load the DSH Ch10 preset first.",
              );
            }
            const ds = await loadDataset(targetId);
            if (!ds)
              return errorResponse("Active dataset could not be loaded.", 404);

            const nextConfig = normalizeStrategyConfig({
              ...state.config,
              ...(body.config ?? {}),
            });
            const backtest = runBacktest(ds, nextConfig);
            state.activeDatasetId = ds.id;
            state.config = nextConfig;
            state.lastBacktestId = backtest.id;
            await saveBacktest(backtest);
            await saveState(state);
            return jsonResponse({
              config: nextConfig,
              backtest,
              reports: state.reports,
              currentReport: findCurrentReport(state, backtest.id),
            });
          });
        }

        if (method === "POST" && route === "/agent/parse-strategy") {
          const body = readRequestBody<{
            prompt?: string;
            config?: Partial<StrategyConfig>;
            autoRun?: boolean;
          }>(req);
          if (!body.prompt || !body.prompt.trim()) {
            return errorResponse("prompt is required.");
          }
          if (body.prompt.length > 4000) {
            return errorResponse(
              "prompt exceeds maximum length of 4000 characters.",
            );
          }
          const state = await loadState();
          const pinnedDatasetId = state.activeDatasetId;
          const baseConfig = normalizeStrategyConfig({
            ...state.config,
            ...(body.config ?? {}),
          });
          const activeMeta = pinnedDatasetId
            ? (state.datasets.find((d) => d.id === pinnedDatasetId) ?? null)
            : null;

          const parsed = await parseNaturalLanguageStrategy(
            host,
            body.prompt,
            baseConfig,
            activeMeta,
            isDisposed,
          );

          return await withOpLock(async () => {
            const latest = await loadState();
            const nextState: PersistedState = {
              ...latest,
              config: parsed.config,
            };
            let backtest: BacktestResult | null = null;
            if (
              body.autoRun &&
              pinnedDatasetId &&
              latest.activeDatasetId === pinnedDatasetId
            ) {
              const ds = await loadDataset(pinnedDatasetId);
              if (ds) {
                backtest = runBacktest(ds, parsed.config);
                nextState.lastBacktestId = backtest.id;
                await saveBacktest(backtest);
              }
            }
            await saveState(nextState);
            return jsonResponse({
              parsed,
              config: parsed.config,
              backtest,
              reports: nextState.reports,
              currentReport: findCurrentReport(
                nextState,
                backtest?.id ?? nextState.lastBacktestId,
              ),
            });
          });
        }

        if (method === "POST" && route === "/agent/report") {
          const body = readRequestBody<{ language?: "zh" | "en" }>(req);
          const language = body.language === "en" ? "en" : "zh";
          const state = await loadState();
          const backtest = await loadLastBacktest(state);
          if (!backtest) {
            return errorResponse(
              "No backtest result available. Run a backtest before generating a research report.",
            );
          }

          const report = await generateTraceableResearchReport(
            host,
            backtest,
            language,
            isDisposed,
          );
          return await withOpLock(async () => {
            const latest = await loadState();
            latest.reports = [report, ...latest.reports].slice(
              0,
              MAX_REPORTS_KEPT,
            );
            await saveState(latest);
            return jsonResponse({
              report,
              reports: latest.reports,
              currentReport: findCurrentReport(latest, latest.lastBacktestId),
            });
          });
        }

        if (method === "GET" && route === "/export/ledger") {
          const state = await loadState();
          const bt = await loadLastBacktest(state);
          if (!bt) return errorResponse("No backtest result to export.", 404);
          const format = query.format || "csv";
          if (format === "json") {
            return textResponse(
              JSON.stringify(bt, null, 2),
              "application/json; charset=utf-8",
              `backtest-${bt.symbol.replace(/[^a-zA-Z0-9._-]/g, "_")}-${bt.effectiveEndDate}.json`,
            );
          }
          return textResponse(
            tradesToCsv(bt.trades),
            "text/csv; charset=utf-8",
            `trades-${bt.symbol.replace(/[^a-zA-Z0-9._-]/g, "_")}-${bt.effectiveEndDate}.csv`,
          );
        }

        if (method === "GET" && route === "/export/report") {
          const state = await loadState();
          const reportId = query.id;
          const report = reportId
            ? state.reports.find((r) => r.id === reportId)
            : findCurrentReport(state, state.lastBacktestId);
          if (!report)
            return errorResponse(
              reportId
                ? "Requested report was not found."
                : "No generated report available for the current backtest.",
              404,
            );
          const format = query.format || "md";
          const safeSym = report.symbol.replace(/[^a-zA-Z0-9._-]/g, "_");
          if (format === "json") {
            return textResponse(
              JSON.stringify(report, null, 2),
              "application/json; charset=utf-8",
              `research-report-${safeSym}-${report.id}.json`,
            );
          }
          return textResponse(
            `# ${report.title}\n\n${report.markdown}\n`,
            "text/markdown; charset=utf-8",
            `research-report-${safeSym}-${report.id}.md`,
          );
        }

        return errorResponse(`Unknown route: ${method} ${route}`, 404);
      } catch (err) {
        if (err instanceof UnsupportedHostApprovalError) {
          return errorResponse(err.message, 409);
        }
        const message = err instanceof Error ? err.message : String(err);
        return errorResponse(message, 400);
      }
    },
  };
}

export default {
  modules: {
    Workbench: {
      create({ use: { host }, effect }) {
        return { api: { main: createWorkbenchHandler(host, effect) } };
      },
    },
  },
} satisfies WorkbenchPackage;
