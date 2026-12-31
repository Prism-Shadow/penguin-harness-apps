/// <reference path="./node-builtins.d.ts" />
// AI E-Commerce Product Selection & Strategy Workbench — PenguinHarness HTTP handler.
//
// Validates product operations and review datasets with exact row/column error pinpointing,
// computes multi-SKU unit economics, inventory turnover pressure, and gross/net promotion
// break-even thresholds, and invokes the host PenguinHarness Agent (strict approvalMode:
// "deny-all") for pain-point clustering, SKU selection, marketing copy, and citation audits.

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
  UnsupportedHostApprovalError,
  runAgentPromoParse,
  runAgentSelectionReport,
} from "./agent.js";
import {
  analysisToCsv,
  analyzeDataset,
  defaultPromotionConfig,
  normalizePromotionConfig,
} from "./analytics.js";
import {
  MAX_UPLOAD_BYTES,
  buildCommerceDataset,
  utf8ByteLength,
} from "./ingest.js";
import type {
  AiStrategyReport,
  CommerceDataset,
  PromotionScenarioConfig,
  WorkbenchState,
} from "./types.js";

const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const MAX_JSON_BODY_BYTES = MAX_UPLOAD_BYTES * 2 + 256 * 1024;
const MAX_DATASETS = 12;
const MAX_REPORTS = 20;

function jsonResponse(body: unknown, status = 200): WorkbenchResponse {
  return {
    status,
    headers: {
      "x-content-type-options": "nosniff",
    },
    body,
  };
}

function errorResponse(message: string, status = 400): WorkbenchResponse {
  return jsonResponse({ error: message }, status);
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

function readRequestBody<T>(req: WorkbenchRequest): T {
  if (req.body !== undefined && req.body !== null) {
    if (Array.isArray(req.body)) {
      throw new Error("Request body must be a JSON object.");
    }
    if (typeof req.body === "object") {
      // Enforce serialized byte budget even when the host pre-parsed JSON
      let serializedSize = 0;
      try {
        serializedSize = utf8ByteLength(JSON.stringify(req.body));
      } catch {
        throw new Error("Invalid JSON request body.");
      }
      if (serializedSize > MAX_JSON_BODY_BYTES) {
        throw new Error(
          `Request payload exceeds ${MAX_JSON_BODY_BYTES} bytes limit.`,
        );
      }
      return req.body as T;
    }
    if (typeof req.body === "string") {
      if (utf8ByteLength(req.body) > MAX_JSON_BODY_BYTES) {
        throw new Error(
          `Request payload exceeds ${MAX_JSON_BODY_BYTES} bytes limit.`,
        );
      }
      if (!req.body.trim()) return {} as T;
      let parsed: unknown;
      try {
        parsed = JSON.parse(req.body);
      } catch {
        throw new Error("Invalid JSON request body.");
      }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Request body must be a JSON object.");
      }
      return parsed as T;
    }
    throw new Error("Request body must be a JSON object.");
  }
  if (req.bytes instanceof Uint8Array && req.bytes.byteLength > 0) {
    if (req.bytes.byteLength > MAX_JSON_BODY_BYTES) {
      throw new Error(
        `Request payload exceeds ${MAX_JSON_BODY_BYTES} bytes limit.`,
      );
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(new TextDecoder("utf-8").decode(req.bytes));
    } catch {
      throw new Error("Invalid JSON request body.");
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Request body must be a JSON object.");
    }
    return parsed as T;
  }
  return {} as T;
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

export async function loadSampleCommerceDataset(): Promise<CommerceDataset> {
  const [productsPath, reviewsPath] = await Promise.all([
    resolveAssetPath("sample_products.csv"),
    resolveAssetPath("sample_reviews.csv"),
  ]);
  const [productsCsv, reviewsCsv] = await Promise.all([
    readFile(productsPath, "utf8"),
    readFile(reviewsPath, "utf8"),
  ]);
  const built = buildCommerceDataset({
    name: "Q4 Consumer Goods Selection Sample (8 SKUs / 48 Reviews)",
    source:
      "Bundled Fixed Verification Sample (assets/sample_products.csv + sample_reviews.csv)",
    currency: "CNY",
    isSample: true,
    productsText: productsCsv,
    productsFormat: "csv",
    reviewsText: reviewsCsv,
    reviewsFormat: "csv",
  });
  if (!built.dataset) {
    throw new Error(
      `Bundled sample dataset failed validation: ${built.audit.issues.map((i) => i.message).join("; ")}`,
    );
  }
  return built.dataset;
}

function emptyState(): WorkbenchState {
  return {
    version: 1,
    activeDatasetId: null,
    datasets: [],
    promoConfig: defaultPromotionConfig(),
    latestAnalysis: null,
    reports: [],
  };
}

function isValidPersistedDataset(d: unknown): d is CommerceDataset {
  if (!d || typeof d !== "object" || Array.isArray(d)) return false;
  const obj = d as Record<string, unknown>;
  return (
    typeof obj.id === "string" &&
    typeof obj.name === "string" &&
    Array.isArray(obj.products) &&
    Array.isArray(obj.reviews) &&
    Boolean(obj.audit) &&
    typeof obj.audit === "object"
  );
}

export function createWorkbenchHandler(
  host: WorkbenchHost,
  effect?: (dispose: () => void) => void,
): WorkbenchMain {
  const { dataDir } = host.dataPaths("agent");
  const stateFile = path.join(dataDir, "ecommerce-workbench-state.json");

  let disposed = false;
  const isDisposed = (): boolean => disposed;
  let opChain: Promise<unknown> = Promise.resolve();
  let stateCache: WorkbenchState | null = null;
  let stateLoadPromise: Promise<WorkbenchState> | null = null;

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

  async function saveState(st: WorkbenchState): Promise<void> {
    if (disposed) return;
    await mkdir(dataDir, { recursive: true });
    if (disposed) return;
    const tmpPath = `${stateFile}.${randomUUID().slice(0, 8)}.tmp`;
    try {
      await writeFile(tmpPath, JSON.stringify(st, null, 2));
      if (disposed) {
        await rm(tmpPath, { force: true }).catch(() => undefined);
        return;
      }
      await rename(tmpPath, stateFile);
    } catch (err) {
      await rm(tmpPath, { force: true }).catch(() => undefined);
      throw err;
    }
  }

  async function loadState(): Promise<WorkbenchState> {
    if (stateCache) return stateCache;
    if (!stateLoadPromise) {
      stateLoadPromise = (async () => {
        try {
          const raw = await readFile(stateFile, "utf8");
          const parsed = JSON.parse(raw) as Partial<WorkbenchState>;
          if (
            parsed &&
            parsed.version === 1 &&
            Array.isArray(parsed.datasets)
          ) {
            const validDatasets = parsed.datasets.filter(
              isValidPersistedDataset,
            );
            const validIds = new Set(validDatasets.map((d) => d.id));
            const activeDatasetId =
              typeof parsed.activeDatasetId === "string" &&
              validIds.has(parsed.activeDatasetId)
                ? parsed.activeDatasetId
                : (validDatasets[0]?.id ?? null);
            const validReports = Array.isArray(parsed.reports)
              ? parsed.reports.filter(
                  (r) =>
                    r &&
                    typeof r === "object" &&
                    typeof r.id === "string" &&
                    typeof r.datasetId === "string" &&
                    validIds.has(r.datasetId),
                )
              : [];
            stateCache = {
              version: 1,
              activeDatasetId,
              datasets: validDatasets,
              promoConfig: normalizePromotionConfig(parsed.promoConfig),
              latestAnalysis: parsed.latestAnalysis ?? null,
              reports: validReports,
            };
            return stateCache;
          }
        } catch {
          // Cold start: seed with built-in sample dataset & 15%-off baseline
        }

        const initial = emptyState();
        try {
          const sample = await loadSampleCommerceDataset();
          initial.datasets.push(sample);
          initial.activeDatasetId = sample.id;
          initial.latestAnalysis = analyzeDataset(sample, initial.promoConfig);
        } catch {
          // Keep empty state if sample assets are unavailable
        }
        stateCache = initial;
        return stateCache;
      })();
    }
    return stateLoadPromise;
  }

  function getActiveDataset(st: WorkbenchState): CommerceDataset | null {
    if (!st.activeDatasetId) return st.datasets[0] ?? null;
    return (
      st.datasets.find((d) => d.id === st.activeDatasetId) ??
      st.datasets[0] ??
      null
    );
  }

  function findCurrentReport(
    st: WorkbenchState,
    analysisId: string | null,
  ): AiStrategyReport | null {
    if (!analysisId) return null;
    return st.reports.find((r) => r.analysisId === analysisId) ?? null;
  }

  function pruneState(st: WorkbenchState): void {
    while (st.datasets.length > MAX_DATASETS) {
      let evictIdx = -1;
      for (let i = st.datasets.length - 1; i >= 0; i--) {
        if (
          st.datasets[i].id !== st.activeDatasetId &&
          !st.datasets[i].isSample
        ) {
          evictIdx = i;
          break;
        }
      }
      if (evictIdx === -1) {
        for (let i = st.datasets.length - 1; i >= 0; i--) {
          if (st.datasets[i].id !== st.activeDatasetId) {
            evictIdx = i;
            break;
          }
        }
      }
      if (evictIdx === -1) break;
      st.datasets.splice(evictIdx, 1);
    }
    const survivingIds = new Set(st.datasets.map((d) => d.id));
    st.reports = st.reports
      .filter((r) => survivingIds.has(r.datasetId))
      .slice(0, MAX_REPORTS);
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
          const st = await loadState();
          const activeDataset = getActiveDataset(st);
          if (
            activeDataset &&
            (!st.latestAnalysis ||
              st.latestAnalysis.datasetId !== activeDataset.id)
          ) {
            st.latestAnalysis = analyzeDataset(activeDataset, st.promoConfig);
          }
          return jsonResponse({
            activeDatasetId: activeDataset?.id ?? null,
            activeDataset,
            datasets: st.datasets.map((d) => ({
              id: d.id,
              name: d.name,
              source: d.source,
              currency: d.currency,
              createdAt: d.createdAt,
              isSample: d.isSample,
              productRowCount: d.audit.productRowCount,
              reviewRowCount: d.audit.reviewRowCount,
              warningCount: d.audit.warningCount,
            })),
            promoConfig: st.promoConfig,
            analysis: st.latestAnalysis,
            reports: st.reports.filter(
              (r) => !activeDataset || r.datasetId === activeDataset.id,
            ),
            currentReport: findCurrentReport(st, st.latestAnalysis?.id ?? null),
          });
        }

        if (method === "POST" && route === "/presets/sample") {
          return await withOpLock(async () => {
            const st = await loadState();
            const existing = st.datasets.find((d) => d.isSample);
            const sample = existing ?? (await loadSampleCommerceDataset());
            if (!existing) {
              st.datasets.unshift(sample);
            }
            st.activeDatasetId = sample.id;
            st.promoConfig = defaultPromotionConfig();
            st.latestAnalysis = analyzeDataset(sample, st.promoConfig);
            pruneState(st);
            await saveState(st);
            return jsonResponse({
              dataset: sample,
              promoConfig: st.promoConfig,
              analysis: st.latestAnalysis,
              reports: st.reports.filter((r) => r.datasetId === sample.id),
              currentReport: findCurrentReport(st, st.latestAnalysis.id),
            });
          });
        }

        if (method === "POST" && route === "/datasets/import") {
          return await withOpLock(async () => {
            const body = readRequestBody<{
              name?: string;
              source?: string;
              currency?: string;
              productsText?: string;
              productsFormat?: "csv" | "json";
              reviewsText?: string;
              reviewsFormat?: "csv" | "json";
            }>(req);

            const productsText =
              typeof body.productsText === "string" ? body.productsText : "";
            if (!productsText.trim()) {
              return errorResponse("productsText is required.");
            }
            const built = buildCommerceDataset({
              name:
                typeof body.name === "string"
                  ? body.name
                  : "Imported E-Commerce Dataset",
              source:
                typeof body.source === "string" ? body.source : "Manual Import",
              currency:
                typeof body.currency === "string" ? body.currency : "CNY",
              isSample: false,
              productsText,
              productsFormat: body.productsFormat === "json" ? "json" : "csv",
              reviewsText:
                typeof body.reviewsText === "string" ? body.reviewsText : "",
              reviewsFormat: body.reviewsFormat === "json" ? "json" : "csv",
            });

            if (!built.dataset) {
              return jsonResponse(
                {
                  error: `Validation failed with ${built.audit.errorCount} error(s). Inspect audit.issues for exact row and column locations.`,
                  audit: built.audit,
                },
                422,
              );
            }

            const st = await loadState();
            st.datasets.unshift(built.dataset);
            st.activeDatasetId = built.dataset.id;
            st.promoConfig = { ...st.promoConfig, skuOverrides: {} };
            st.latestAnalysis = analyzeDataset(built.dataset, st.promoConfig);
            pruneState(st);
            await saveState(st);
            return jsonResponse({
              dataset: built.dataset,
              audit: built.audit,
              promoConfig: st.promoConfig,
              analysis: st.latestAnalysis,
              reports: st.reports.filter(
                (r) => r.datasetId === built.dataset!.id,
              ),
              currentReport: findCurrentReport(st, st.latestAnalysis.id),
            });
          });
        }

        if (method === "POST" && route === "/datasets/select") {
          return await withOpLock(async () => {
            const body = readRequestBody<{ datasetId?: string }>(req);
            if (!body.datasetId || typeof body.datasetId !== "string") {
              return errorResponse("datasetId is required.");
            }
            const st = await loadState();
            const found = st.datasets.find((d) => d.id === body.datasetId);
            if (!found) return errorResponse("Dataset not found.", 404);
            st.activeDatasetId = found.id;
            st.promoConfig = { ...st.promoConfig, skuOverrides: {} };
            st.latestAnalysis = analyzeDataset(found, st.promoConfig);
            await saveState(st);
            return jsonResponse({
              dataset: found,
              promoConfig: st.promoConfig,
              analysis: st.latestAnalysis,
              reports: st.reports.filter((r) => r.datasetId === found.id),
              currentReport: findCurrentReport(st, st.latestAnalysis.id),
            });
          });
        }

        if (method === "POST" && route === "/promo/simulate") {
          return await withOpLock(async () => {
            const body = readRequestBody<Partial<PromotionScenarioConfig>>(req);
            const st = await loadState();
            const activeDataset = getActiveDataset(st);
            if (!activeDataset) {
              return errorResponse(
                "No active dataset loaded. Import data or load sample first.",
              );
            }
            const nextConfig = normalizePromotionConfig(body, st.promoConfig);
            st.promoConfig = nextConfig;
            st.latestAnalysis = analyzeDataset(activeDataset, nextConfig);
            await saveState(st);
            return jsonResponse({
              promoConfig: st.promoConfig,
              analysis: st.latestAnalysis,
              reports: st.reports.filter(
                (r) => r.datasetId === activeDataset.id,
              ),
              currentReport: findCurrentReport(st, st.latestAnalysis.id),
            });
          });
        }

        if (method === "POST" && route === "/agent/parse-promo") {
          const body = readRequestBody<{ prompt?: string }>(req);
          if (!body.prompt || typeof body.prompt !== "string") {
            return errorResponse("prompt is required.");
          }
          const st = await loadState();
          const pinnedDataset = getActiveDataset(st);
          if (!pinnedDataset) {
            return errorResponse("No active dataset loaded.");
          }
          const pinnedConfig = st.promoConfig;
          const parsed = await runAgentPromoParse(
            host,
            body.prompt,
            pinnedDataset,
            pinnedConfig,
            isDisposed,
          );
          return await withOpLock(async () => {
            const latest = await loadState();
            const analysis = analyzeDataset(pinnedDataset, parsed.config);
            const currentActive = getActiveDataset(latest);
            if (currentActive && currentActive.id === pinnedDataset.id) {
              latest.activeDatasetId = pinnedDataset.id;
              latest.promoConfig = parsed.config;
              latest.latestAnalysis = analysis;
              await saveState(latest);
            }
            return jsonResponse({
              promoConfig: parsed.config,
              explanation: parsed.explanation,
              analysis,
              reports: latest.reports.filter(
                (r) => r.datasetId === pinnedDataset.id,
              ),
              currentReport: findCurrentReport(
                latest,
                latest.latestAnalysis?.id ?? analysis.id,
              ),
            });
          });
        }

        if (method === "POST" && route === "/agent/report") {
          const body = readRequestBody<{
            language?: "zh" | "en";
            focusPrompt?: string;
          }>(req);
          const language: "zh" | "en" = body.language === "en" ? "en" : "zh";
          const focusPrompt =
            typeof body.focusPrompt === "string" ? body.focusPrompt : "";
          const st = await loadState();
          const pinnedDataset = getActiveDataset(st);
          if (!pinnedDataset) {
            return errorResponse("No active dataset loaded.");
          }
          const pinnedAnalysis =
            st.latestAnalysis &&
            st.latestAnalysis.datasetId === pinnedDataset.id
              ? st.latestAnalysis
              : analyzeDataset(pinnedDataset, st.promoConfig);

          const report = await runAgentSelectionReport(
            host,
            pinnedDataset,
            pinnedAnalysis,
            { language, focusPrompt },
            isDisposed,
          );
          return await withOpLock(async () => {
            const latest = await loadState();
            latest.reports = [report, ...latest.reports];
            pruneState(latest);
            await saveState(latest);
            return jsonResponse({
              report,
              reports: latest.reports.filter(
                (r) => r.datasetId === pinnedDataset.id,
              ),
              currentReport: findCurrentReport(
                latest,
                latest.latestAnalysis?.id ?? null,
              ),
            });
          });
        }

        if (method === "GET" && route === "/export/ledger") {
          const st = await loadState();
          const activeDataset = getActiveDataset(st);
          if (!activeDataset) {
            return errorResponse("No active dataset loaded.", 404);
          }
          const analysis =
            st.latestAnalysis &&
            st.latestAnalysis.datasetId === activeDataset.id
              ? st.latestAnalysis
              : analyzeDataset(activeDataset, st.promoConfig);
          const format = query.format === "json" ? "json" : "csv";
          if (format === "json") {
            return textResponse(
              JSON.stringify(
                {
                  dataset: {
                    id: activeDataset.id,
                    name: activeDataset.name,
                    source: activeDataset.source,
                    currency: activeDataset.currency,
                  },
                  analysis,
                },
                null,
                2,
              ),
              "application/json; charset=utf-8",
              `ecommerce-ledger-${activeDataset.id}.json`,
            );
          }
          return textResponse(
            analysisToCsv(analysis),
            "text/csv; charset=utf-8",
            `ecommerce-ledger-${activeDataset.id}.csv`,
          );
        }

        if (method === "GET" && route === "/export/report") {
          const st = await loadState();
          const reportId = query.id;
          const report = reportId
            ? st.reports.find((r) => r.id === reportId)
            : findCurrentReport(st, st.latestAnalysis?.id ?? null);
          if (!report) {
            return errorResponse(
              reportId
                ? "Requested AI strategy report was not found."
                : "No generated AI strategy report found for the current analysis.",
              404,
            );
          }
          const format = query.format === "json" ? "json" : "md";
          if (format === "json") {
            return textResponse(
              JSON.stringify(report, null, 2),
              "application/json; charset=utf-8",
              `ecommerce-strategy-report-${report.id}.json`,
            );
          }
          const bindingLines = (report.traceability.evidenceBindings ?? []).map(
            (b) => {
              const revStr = [
                b.reviews.length > 0 ? `own=[${b.reviews.join(", ")}]` : "",
                b.competitorReviews.length > 0
                  ? `competitor-contrast=[${b.competitorReviews.join(", ")}]`
                  : "",
              ]
                .filter(Boolean)
                .join(" ");
              const metricStr = b.claimedMetrics
                .map(
                  (m) =>
                    `${m.metric}:${m.claimed}${m.verified ? "✓" : `≠${m.expected}`}`,
                )
                .join(", ");
              return `- [${b.verified ? "VERIFIED" : "REVIEW"}] \`${b.skuId}\` (${b.location})${revStr ? ` ${revStr}` : ""}${metricStr ? ` metrics=[${metricStr}]` : ""}${b.issues.length > 0 ? ` — ${b.issues.join(" | ")}` : ""}`;
            },
          );
          const md = [
            `# ${report.title}`,
            "",
            `> Generated: ${report.generatedAt} | Traceability Audit: ${report.traceability.passed ? "PASS" : "REVIEW"} (${report.traceability.scorePct}% — ${report.traceability.summary})`,
            "",
            report.markdown,
            "",
            "---",
            "## Traceability Verification Ledger",
            ...report.traceability.citations.map(
              (c) =>
                `- [${c.verified ? "VERIFIED" : "UNVERIFIED"}] \`${c.token}\` (${c.kind}${c.sourceType ? `/${c.sourceType}` : ""}${c.productId ? ` -> ${c.productId}` : ""}): ${c.detail}`,
            ),
            ...(bindingLines.length > 0
              ? ["", "### Per-SKU Evidence Bindings", ...bindingLines]
              : []),
            "",
          ].join("\n");
          return textResponse(
            md,
            "text/markdown; charset=utf-8",
            `ecommerce-strategy-report-${report.id}.md`,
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
