import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import type {
  WorkbenchHost,
  WorkbenchRequest,
} from "@prismshadow/penguin-server/plugin";
import { afterEach, describe, expect, it } from "vitest";
import { createWorkbenchHandler } from "../workbenches/ecommerce-selection-workbench/index.js";

function mkReq(
  method: string,
  reqPath: string,
  body: unknown = undefined,
): WorkbenchRequest {
  return {
    method,
    path: reqPath,
    query: {},
    headers: {},
    body,
  };
}

function createMockHost(
  dataDir: string,
  opts: {
    approvalMode?: string;
    responder?: (prompt: string) => string;
  } = {},
): WorkbenchHost {
  const responses = new Map<string, string>();
  let seq = 0;
  return {
    dataPaths: () => ({ dataDir, sharedDir: dataDir }),
    createSession: async (req: { approvalMode?: string }) => {
      seq++;
      return {
        sessionId: `sess_${seq}`,
        approvalMode:
          "approvalMode" in opts ? opts.approvalMode : req.approvalMode,
      } as { sessionId: string };
    },
    run: async (
      sessionId: string,
      parts: Array<{ text?: string } | Record<string, unknown>>,
    ) => {
      const prompt = parts
        .map((p) => (typeof p.text === "string" ? p.text : ""))
        .join("\n");
      const reply = opts.responder ? opts.responder(prompt) : "OK";
      responses.set(sessionId, reply);
      return { runId: `run_${sessionId}` };
    },
    sessionResult: async (sessionId: string) => ({
      status: "completed" as const,
      text: responses.get(sessionId) ?? "",
    }),
  } as unknown as WorkbenchHost;
}

const tempDirs: string[] = [];
afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    await rm(dir, { recursive: true, force: true });
  }
});

describe("ecommerce-selection-workbench HTTP handler", () => {
  it("seeds sample dataset, simulates promotions, validates bad CSV with HTTP 422, and exports safely", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "ecom-wb-"));
    tempDirs.push(dir);
    const handler = createWorkbenchHandler(createMockHost(dir));

    const stRes = await handler.handle(mkReq("GET", "/state"));
    expect(stRes.status).toBe(200);
    const stBody = stRes.body as {
      activeDataset: { products: unknown[]; reviews: unknown[] };
      analysis: { products: Array<{ productId: string }> };
    };
    expect(stBody.activeDataset.products).toHaveLength(8);
    expect(stBody.activeDataset.reviews).toHaveLength(48);

    // Reject array body
    const arrRes = await handler.handle(
      mkReq("POST", "/promo/simulate", [1, 2, 3]),
    );
    expect(arrRes.status).toBe(400);

    // Invalid CSV import returns 422 with row/column diagnostic issues
    const badImport = await handler.handle(
      mkReq("POST", "/datasets/import", {
        name: "Broken",
        productsText:
          "product_id,category,sale_price,unit_cost,sales_30d,inventory\nSKU-X,Audio,-5,10,100,20",
        productsFormat: "csv",
      }),
    );
    expect(badImport.status).toBe(422);
    const badBody = badImport.body as {
      audit: { issues: Array<{ row: number; column: string }> };
    };
    expect(badBody.audit.issues[0].row).toBe(2);
    expect(badBody.audit.issues[0].column).toBe("sale_price");

    // Simulate 20% off + 5 extra promo cost
    const simRes = await handler.handle(
      mkReq("POST", "/promo/simulate", {
        mode: "discount_rate",
        discountRate: 0.2,
        extraPromoCostPerUnit: 5,
      }),
    );
    expect(simRes.status).toBe(200);

    // Export CSV ledger with nosniff + Content-Disposition
    const expRes = await handler.handle(
      mkReq("GET", "/export/ledger?format=csv"),
    );
    expect(expRes.status).toBe(200);
    expect(expRes.headers?.["x-content-type-options"]).toBe("nosniff");
    expect(expRes.headers?.["content-disposition"]).toContain("attachment");
    expect(String(expRes.body)).toContain("SKU-101");
  });

  it("refuses untrusted Agent prompt fail-closed (HTTP 409) when host does not confirm deny-all", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "ecom-wb-"));
    tempDirs.push(dir);
    const handler = createWorkbenchHandler(
      createMockHost(dir, { approvalMode: "auto-approve" }),
    );

    const repRes = await handler.handle(
      mkReq("POST", "/agent/report", { language: "zh" }),
    );
    expect(repRes.status).toBe(409);

    const nlRes = await handler.handle(
      mkReq("POST", "/agent/parse-promo", { prompt: "全店8折" }),
    );
    expect(nlRes.status).toBe(409);
  });

  it("runs NL promo parse, generates 100%-verified AI report, persists across reload, and exports MD", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "ecom-wb-"));
    tempDirs.push(dir);
    const host = createMockHost(dir, {
      responder: (prompt) => {
        if (prompt.includes("promotion scenario parser")) {
          return JSON.stringify({
            mode: "discount_rate",
            discountRate: 0.15,
            targetPrice: null,
            extraPromoCostPerUnit: 0,
            skuOverrides: {
              "SKU-105": {
                mode: "discount_rate",
                discountRate: 0.2,
                extraPromoCostPerUnit: 5,
              },
            },
            explanation: "全店默认 85 折，SKU-105 单独 8 折加 5 元赠品成本。",
          });
        }
        // Quote exact ledger numbers under the active SKU-105 20%-off + 5 override
        return [
          "## 1. 选品分级",
          "组合加权毛利率为 58.89%。首选主推款 SKU-105（毛利率 68.07%，8折加5元赠品保本增幅 +55.17%），次选主推款 SKU-103（毛利率 59.75%）与 SKU-101（毛利率 63.88%），高风险清仓款 SKU-104（退货率 14.8%）。",
          "## 2. 痛点聚类",
          "- SKU-101 耳罩闷热（R-002、R-003），SKU-101 竞品对照存在底噪（R-005）。",
          "- SKU-104 异响与续航虚标（R-019、R-020）。",
          "- SKU-105 保温防漏口碑突出（自有评价 R-025；SKU-105 竞品对照 R-029 显示竞品密封圈发霉漏水）。",
        ].join("\n");
      },
    });

    const handler1 = createWorkbenchHandler(host);
    const nlRes = await handler1.handle(
      mkReq("POST", "/agent/parse-promo", {
        prompt: "全店85折，SKU-105打8折送5元杯套",
      }),
    );
    expect(nlRes.status).toBe(200);
    const nlBody = nlRes.body as {
      promoConfig: { skuOverrides: Record<string, { discountRate?: number }> };
    };
    expect(nlBody.promoConfig.skuOverrides["SKU-105"].discountRate).toBe(0.2);

    const repRes = await handler1.handle(
      mkReq("POST", "/agent/report", { language: "zh" }),
    );
    expect(repRes.status).toBe(200);
    const repBody = repRes.body as {
      report: {
        id: string;
        traceability: {
          passed: boolean;
          scorePct: number;
          unverifiedCitationCount: number;
        };
      };
    };
    expect(repBody.report.traceability.passed).toBe(true);
    expect(repBody.report.traceability.scorePct).toBe(100);
    expect(repBody.report.traceability.unverifiedCitationCount).toBe(0);

    const mdRes = await handler1.handle(
      mkReq("GET", `/export/report?format=md&id=${repBody.report.id}`),
    );
    expect(mdRes.status).toBe(200);
    expect(String(mdRes.body)).toContain("Traceability Verification Ledger");

    // Reload from disk and verify persisted report & promo override survived
    const handler2 = createWorkbenchHandler(host);
    const reloaded = await handler2.handle(mkReq("GET", "/state"));
    const reloadedBody = reloaded.body as {
      promoConfig: { skuOverrides: Record<string, unknown> };
      reports: Array<{ id: string }>;
    };
    expect(reloadedBody.promoConfig.skuOverrides["SKU-105"]).toBeDefined();
    expect(reloadedBody.reports[0].id).toBe(repBody.report.id);
  });

  it("rejects falsified SKU-105 promo price (9.99) or post-promo unit gross profit (-99) through /agent/report", async () => {
    for (const [badClause, expectedMetric] of [
      ["促销价 9.99 元，折后单位毛利 63.15 元", "Promo Price"],
      ["促销价 101.15 元，折后单位毛利 -99 元", "Post-Promo Unit GP"],
    ] as const) {
      const dir = await mkdtemp(path.join(os.tmpdir(), "ecom-wb-promo-"));
      tempDirs.push(dir);
      const host = createMockHost(dir, {
        responder: () =>
          [
            "## 1. 选品与促销测算",
            "组合加权毛利率为 58.89%。",
            `SKU-105（原始第 6 行，评价 R-025）毛利率 68.07%，毛利保本增幅 +28.27%，保本销量 1,437 件，${badClause}。`,
          ].join("\n"),
      });
      const handler = createWorkbenchHandler(host);
      const repRes = await handler.handle(
        mkReq("POST", "/agent/report", { language: "zh" }),
      );
      expect(repRes.status).toBe(200);
      const repBody = repRes.body as {
        report: {
          traceability: {
            passed: boolean;
            scorePct: number;
            citations: Array<{
              token: string;
              verified: boolean;
              detail: string;
            }>;
          };
        };
      };
      expect(repBody.report.traceability.passed).toBe(false);
      expect(repBody.report.traceability.scorePct).toBeLessThan(100);
      const cite = repBody.report.traceability.citations.find(
        (c) => c.token === "SKU-105",
      );
      expect(cite?.verified).toBe(false);
      expect(cite?.detail).toContain(expectedMetric);
    }
  });

  it("handles pre/post-promo unit GP in prose/tables via /agent/report and fails cleanly on truncated JSON in /agent/parse-promo", async () => {
    const dir0 = await mkdtemp(path.join(os.tmpdir(), "ecom-wb-state-"));
    tempDirs.push(dir0);
    const stateRes = await createWorkbenchHandler(
      createMockHost(dir0, { responder: () => "" }),
    ).handle(mkReq("GET", "/state"));
    const st = stateRes.body as {
      analysis: {
        products: Array<{
          productId: string;
          grossMarginRate: number;
          returnRate: number;
        }>;
        portfolio: {
          weightedGrossMarginRate: number;
          totalGmv30d: number;
          totalGrossProfit30d: number;
          highestRiskSkuId: string;
        };
      };
    };
    const risk = st.analysis.products.find(
      (p) => p.productId === st.analysis.portfolio.highestRiskSkuId,
    )!;
    const runnerUp = st.analysis.products[1];
    const baseGood = [
      `组合加权毛利率为 ${(st.analysis.portfolio.weightedGrossMarginRate * 100).toFixed(2)}%。`,
      `30 日总 GMV 为 ${st.analysis.portfolio.totalGmv30d.toFixed(2)}，总毛利 ${st.analysis.portfolio.totalGrossProfit30d.toFixed(2)}。`,
      `高风险预警款为 ${risk.productId}（退货率 ${(risk.returnRate * 100).toFixed(1)}%），次选款 ${runnerUp.productId}（毛利率 ${(runnerUp.grossMarginRate * 100).toFixed(2)}%）。`,
      "SKU-105（原始第 6 行，评价 R-025）毛利率 68.07%，毛利保本增幅 +28.27%，保本销量 1,437 件，促销价 101.15 元，折后单位毛利 63.15 元。",
    ].join("\n");

    const runReport = async (text: string) => {
      const dir = await mkdtemp(path.join(os.tmpdir(), "ecom-wb-prepost-"));
      tempDirs.push(dir);
      const host = createMockHost(dir, { responder: () => text });
      const handler = createWorkbenchHandler(host);
      const res = await handler.handle(
        mkReq("POST", "/agent/report", { language: "zh" }),
      );
      expect(res.status).toBe(200);
      return (res.body as { report: { traceability: any } }).report
        .traceability;
    };

    const badPre = await runReport(
      baseGood.replace(
        "促销价 101.15 元",
        "折前单位毛利 -99 元，促销价 101.15 元",
      ),
    );
    expect(badPre.passed).toBe(false);
    expect(badPre.scorePct).toBeLessThan(100);

    const okTable = await runReport(
      [
        baseGood,
        "",
        "| SKU | 促销价 | 促销后单位毛利 |",
        "|---|---:|---:|",
        "| SKU-105 | 101.15 | 63.15 |",
      ].join("\n"),
    );
    expect(okTable.passed).toBe(true);
    expect(okTable.scorePct).toBe(100);

    // Truncated JSON starting at index 0 must return a parse error immediately instead of hanging
    const dir3 = await mkdtemp(path.join(os.tmpdir(), "ecom-wb-trunc-"));
    tempDirs.push(dir3);
    const host3 = createMockHost(dir3, { responder: () => '{"mode":' });
    const handler3 = createWorkbenchHandler(host3);
    const t0 = Date.now();
    const parseRes = await handler3.handle(
      mkReq("POST", "/agent/parse-promo", { prompt: "全场85折" }),
    );
    expect(Date.now() - t0).toBeLessThan(1000);
    expect(parseRes.status).toBeGreaterThanOrEqual(400);
    expect(
      String((parseRes.body as { error?: string }).error ?? ""),
    ).not.toContain("prompt is required");
  });

  it("keeps top-level promo config with leading prose, rejects truncated outer JSON preserving state, flags falsified cost/price, and binds reports to analysisId", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "ecom-wb-dec28-"));
    tempDirs.push(dir);

    const fullPromoJson = JSON.stringify({
      mode: "discount_rate",
      discountRate: 0.15,
      extraPromoCostPerUnit: 0,
      skuOverrides: {
        "SKU-104": { mode: "discount_rate", discountRate: 0.5 },
      },
      explanation: "全场 85 折，仅 SKU-104 五折清仓",
    });

    let nextReply: string | Error = `模型输出：${fullPromoJson}`;
    const host = createMockHost(dir, {
      responder: () => {
        if (nextReply instanceof Error) throw nextReply;
        return nextReply;
      },
    });
    const handler = createWorkbenchHandler(host);

    // 1. Complete JSON with leading "模型输出：" keeps SKU-101 at 85折 (254.15) and SKU-104 at 5折
    const okParse = await handler.handle(
      mkReq("POST", "/agent/parse-promo", {
        prompt: "全场 85 折，只有 SKU-104 打 5 折清仓",
      }),
    );
    expect(okParse.status).toBe(200);
    const okParseBody = okParse.body as {
      promoConfig: {
        discountRate: number;
        skuOverrides: Record<string, { discountRate?: number }>;
      };
      analysis: {
        id: string;
        promoSimulations: Array<{ productId: string; postSalePrice: number }>;
      };
    };
    expect(okParseBody.promoConfig.discountRate).toBeCloseTo(0.15, 6);
    expect(
      okParseBody.promoConfig.skuOverrides["SKU-104"]?.discountRate,
    ).toBeCloseTo(0.5, 6);
    const sku101Post = okParseBody.analysis.promoSimulations.find(
      (s) => s.productId === "SKU-101",
    )?.postSalePrice;
    expect(sku101Post).toBeCloseTo(254.15, 2);

    // 2. Truncated outer JSON (missing last `}}`) MUST fail and preserve original promoConfig & SKU-101 = 254.15
    for (const badPayload of [
      fullPromoJson.slice(0, -2),
      `模型输出：${fullPromoJson.slice(0, -2)}`,
    ]) {
      nextReply = badPayload;
      const badParse = await handler.handle(
        mkReq("POST", "/agent/parse-promo", {
          prompt: "全场 85 折，只有 SKU-104 打 5 折清仓",
        }),
      );
      expect(badParse.status).toBeGreaterThanOrEqual(400);
      const stAfterBad = await handler.handle(mkReq("GET", "/state"));
      const stBody = stAfterBad.body as {
        promoConfig: { discountRate: number };
        analysis: {
          promoSimulations: Array<{ productId: string; postSalePrice: number }>;
        };
      };
      expect(stBody.promoConfig.discountRate).toBeCloseTo(0.15, 6);
      expect(
        stBody.analysis.promoSimulations.find((s) => s.productId === "SKU-101")
          ?.postSalePrice,
      ).toBeCloseTo(254.15, 2);
    }

    // 3. Report with falsified SKU-105 cost=800 and salePrice=900 fails traceability via /agent/report
    const stNow = (await handler.handle(mkReq("GET", "/state"))).body as {
      analysis: {
        id: string;
        products: Array<{
          productId: string;
          grossMarginRate: number;
          returnRate: number;
        }>;
        portfolio: {
          totalGmv30d: number;
          totalGrossProfit30d: number;
          weightedGrossMarginRate: number;
          highestRiskSkuId: string;
        };
      };
    };
    const p = stNow.analysis.portfolio;
    const risk = stNow.analysis.products.find(
      (x) => x.productId === p.highestRiskSkuId,
    )!;
    const runnerUp = stNow.analysis.products[1];
    const goodReport = [
      `组合加权毛利率为 ${(p.weightedGrossMarginRate * 100).toFixed(2)}%。`,
      `30 日总 GMV 为 ${p.totalGmv30d.toFixed(2)}，总毛利 ${p.totalGrossProfit30d.toFixed(2)}。`,
      `高风险预警款为 ${risk.productId}（退货率 ${(risk.returnRate * 100).toFixed(1)}%），次选款 ${runnerUp.productId}（毛利率 ${(runnerUp.grossMarginRate * 100).toFixed(2)}%）。`,
      "SKU-105（原始第 6 行，评价 R-025，原价 119 元，成本 38 元）毛利率 68.07%，毛利保本增幅 +28.27%，保本销量 1,437 件，促销价 101.15 元，折后单位毛利 63.15 元。",
    ].join("\n");

    nextReply = goodReport
      .replace("成本 38 元", "成本 800 元")
      .replace("原价 119 元", "原价 900 元");
    const badRep = await handler.handle(
      mkReq("POST", "/agent/report", { language: "zh" }),
    );
    expect(badRep.status).toBe(200);
    const badAudit = (badRep.body as { report: { traceability: any } }).report
      .traceability;
    expect(badAudit.passed).toBe(false);
    expect(badAudit.scorePct).toBeLessThan(100);

    // 4. Generate valid report for current analysisId -> currentReport populated
    nextReply = goodReport;
    const okRepRes = await handler.handle(
      mkReq("POST", "/agent/report", { language: "zh" }),
    );
    expect(okRepRes.status).toBe(200);
    const okRepBody = okRepRes.body as {
      report: {
        id: string;
        analysisId: string;
        traceability: { passed: boolean };
      };
      currentReport: { id: string; analysisId: string } | null;
    };
    expect(okRepBody.report.traceability.passed).toBe(true);
    expect(okRepBody.report.analysisId).toBe(stNow.analysis.id);
    expect(okRepBody.currentReport?.id).toBe(okRepBody.report.id);

    // 5. Switch promotion to 50% off (全场五折) via /promo/simulate -> old report MUST NOT be currentReport
    const sim50Res = await handler.handle(
      mkReq("POST", "/promo/simulate", {
        mode: "discount_rate",
        discountRate: 0.5,
        skuOverrides: {},
      }),
    );
    expect(sim50Res.status).toBe(200);
    const sim50Body = sim50Res.body as {
      analysis: { id: string };
      currentReport: unknown;
      reports: Array<{ id: string }>;
    };
    expect(sim50Body.analysis.id).not.toBe(stNow.analysis.id);
    expect(sim50Body.currentReport).toBeNull();
    expect(sim50Body.reports.length).toBeGreaterThanOrEqual(1);

    const st50 = await handler.handle(mkReq("GET", "/state"));
    expect((st50.body as { currentReport: unknown }).currentReport).toBeNull();

    // GET /export/report without ?id= returns 404 (never exports stale report as current)
    const expCur = await handler.handle(
      mkReq("GET", "/export/report?format=md"),
    );
    expect(expCur.status).toBe(404);

    // Explicit ?id=<historicalId> still exports historical report
    const expHist = await handler.handle(
      mkReq(
        "GET",
        `/export/report?format=md&id=${encodeURIComponent(okRepBody.report.id)}`,
      ),
    );
    expect(expHist.status).toBe(200);

    // 6. Failed /agent/report under 5折 analysis must fail and keep currentReport === null
    nextReply = new Error("Simulated report failure");
    const failRep = await handler.handle(
      mkReq("POST", "/agent/report", { language: "zh" }),
    );
    expect(failRep.status).toBeGreaterThanOrEqual(400);
    const stAfterFail = await handler.handle(mkReq("GET", "/state"));
    expect(
      (stAfterFail.body as { currentReport: unknown }).currentReport,
    ).toBeNull();
  });

  it("flags falsified multiline bullet items following a single-SKU prose line via /agent/report", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "ecom-wb-multiline-"));
    tempDirs.push(dir);
    let reply = "";
    const host = createMockHost(dir, { responder: () => reply });
    const handler = createWorkbenchHandler(host);

    const stRes = await handler.handle(mkReq("GET", "/state"));
    const st = stRes.body as {
      analysis: {
        products: Array<{
          productId: string;
          grossMarginRate: number;
          returnRate: number;
        }>;
        portfolio: {
          weightedGrossMarginRate: number;
          totalGmv30d: number;
          totalGrossProfit30d: number;
          highestRiskSkuId: string;
        };
      };
    };
    const risk = st.analysis.products.find(
      (p) => p.productId === st.analysis.portfolio.highestRiskSkuId,
    )!;
    const runnerUp = st.analysis.products[1];
    const intro = [
      `组合加权毛利率为 ${(st.analysis.portfolio.weightedGrossMarginRate * 100).toFixed(2)}%。`,
      `30 日总 GMV 为 ${st.analysis.portfolio.totalGmv30d.toFixed(2)}，总毛利 ${st.analysis.portfolio.totalGrossProfit30d.toFixed(2)}。`,
      `高风险预警款为 ${risk.productId}（退货率 ${(risk.returnRate * 100).toFixed(1)}%），次选款 ${runnerUp.productId}（毛利率 ${(runnerUp.grossMarginRate * 100).toFixed(2)}%）。`,
      "主推 SKU-105（原始第 6 行，评价 R-025）毛利率 68.07%，毛利保本增幅 +28.27%，保本销量 1,437 件。",
    ].join("\n");

    reply = `${intro}\n- 促销价 9.99 元\n- 折后单位毛利 -99 元`;
    const badRes = await handler.handle(
      mkReq("POST", "/agent/report", { language: "zh" }),
    );
    expect(badRes.status).toBe(200);
    const badAudit = (badRes.body as { report: { traceability: any } }).report
      .traceability;
    expect(badAudit.passed).toBe(false);
    expect(badAudit.scorePct).toBeLessThan(100);
    expect(
      badAudit.citations.find((c: { token: string }) => c.token === "SKU-105")
        ?.verified,
    ).toBe(false);

    reply = `${intro}\n- 促销价 101.15 元\n- 折后单位毛利 63.15 元`;
    const okRes = await handler.handle(
      mkReq("POST", "/agent/report", { language: "zh" }),
    );
    expect(okRes.status).toBe(200);
    const okAudit = (okRes.body as { report: { traceability: any } }).report
      .traceability;
    expect(okAudit.passed).toBe(true);
    expect(okAudit.scorePct).toBe(100);
  });

  it("audits nested child bullets against the nearest parent SKU bullet (SKU-101 after SKU-105) via /agent/report", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "ecom-wb-parent-sku-"));
    tempDirs.push(dir);
    let reply = "";
    const host = createMockHost(dir, { responder: () => reply });
    const handler = createWorkbenchHandler(host);

    const stRes = await handler.handle(mkReq("GET", "/state"));
    const st = stRes.body as {
      analysis: {
        products: Array<{
          productId: string;
          grossMarginRate: number;
          returnRate: number;
        }>;
        portfolio: {
          weightedGrossMarginRate: number;
          totalGmv30d: number;
          totalGrossProfit30d: number;
          highestRiskSkuId: string;
        };
      };
    };
    const risk = st.analysis.products.find(
      (p) => p.productId === st.analysis.portfolio.highestRiskSkuId,
    )!;
    const runnerUp = st.analysis.products[1];
    const intro = [
      `组合加权毛利率为 ${(st.analysis.portfolio.weightedGrossMarginRate * 100).toFixed(2)}%。`,
      `30 日总 GMV 为 ${st.analysis.portfolio.totalGmv30d.toFixed(2)}，总毛利 ${st.analysis.portfolio.totalGrossProfit30d.toFixed(2)}。`,
      `高风险预警款为 ${risk.productId}（退货率 ${(risk.returnRate * 100).toFixed(1)}%），次选款 ${runnerUp.productId}（毛利率 ${(runnerUp.grossMarginRate * 100).toFixed(2)}%）。`,
      "主推 SKU-105（原始第 6 行，评价 R-025）毛利率 68.07%，毛利保本增幅 +28.27%，保本销量 1,437 件。",
    ].join("\n");

    // Accurate SKU-101 values under "- 备选 SKU-101：" pass at 100%
    reply = `${intro}\n- 备选 SKU-101：\n  - 促销价 254.15 元\n  - 折后单位毛利 146.15 元`;
    const okRes = await handler.handle(
      mkReq("POST", "/agent/report", { language: "zh" }),
    );
    expect(okRes.status).toBe(200);
    const okAudit = (okRes.body as { report: { traceability: any } }).report
      .traceability;
    expect(okAudit.passed).toBe(true);
    expect(okAudit.scorePct).toBe(100);

    // SKU-105 values mistakenly placed under "- 备选 SKU-101：" fail
    reply = `${intro}\n- 备选 SKU-101：\n  - 促销价 101.15 元\n  - 折后单位毛利 63.15 元`;
    const badRes = await handler.handle(
      mkReq("POST", "/agent/report", { language: "zh" }),
    );
    expect(badRes.status).toBe(200);
    const badAudit = (badRes.body as { report: { traceability: any } }).report
      .traceability;
    expect(badAudit.passed).toBe(false);
    expect(badAudit.scorePct).toBeLessThan(100);
    expect(
      badAudit.citations.find((c: { token: string }) => c.token === "SKU-101")
        ?.verified,
    ).toBe(false);
  });

  it("restores outer parent SKU after nested SKU sub-list dedent via /agent/report", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "ecom-wb-sku-stack-"));
    tempDirs.push(dir);
    let reply = "";
    const host = createMockHost(dir, { responder: () => reply });
    const handler = createWorkbenchHandler(host);

    const stRes = await handler.handle(mkReq("GET", "/state"));
    const st = stRes.body as {
      analysis: {
        products: Array<{
          productId: string;
          grossMarginRate: number;
          returnRate: number;
        }>;
        portfolio: {
          weightedGrossMarginRate: number;
          totalGmv30d: number;
          totalGrossProfit30d: number;
          highestRiskSkuId: string;
        };
      };
    };
    const risk = st.analysis.products.find(
      (p) => p.productId === st.analysis.portfolio.highestRiskSkuId,
    )!;
    const runnerUp = st.analysis.products[1];
    const intro = [
      `组合加权毛利率为 ${(st.analysis.portfolio.weightedGrossMarginRate * 100).toFixed(2)}%。`,
      `30 日总 GMV 为 ${st.analysis.portfolio.totalGmv30d.toFixed(2)}，总毛利 ${st.analysis.portfolio.totalGrossProfit30d.toFixed(2)}。`,
      `高风险预警款为 ${risk.productId}（退货率 ${(risk.returnRate * 100).toFixed(1)}%），次选款 ${runnerUp.productId}（毛利率 ${(runnerUp.grossMarginRate * 100).toFixed(2)}%）。`,
      "主推 SKU-105（原始第 6 行，评价 R-025）毛利率 68.07%，毛利保本增幅 +28.27%，保本销量 1,437 件。",
    ].join("\n");

    // Accurate dedented SKU-105 post-promo unit GP (63.15) passes at 100%
    reply = `${intro}\n- 主推 SKU-105：\n  - 促销价 101.15 元\n  - 对比 SKU-101：\n    - 促销价 254.15 元\n  - 折后单位毛利 63.15 元`;
    const okRes = await handler.handle(
      mkReq("POST", "/agent/report", { language: "zh" }),
    );
    expect(okRes.status).toBe(200);
    const okAudit = (okRes.body as { report: { traceability: any } }).report
      .traceability;
    expect(okAudit.passed).toBe(true);
    expect(okAudit.scorePct).toBe(100);

    // Wrong dedented SKU-105 post-promo unit GP (999) fails on SKU-105
    reply = `${intro}\n- 主推 SKU-105：\n  - 促销价 101.15 元\n  - 对比 SKU-101：\n    - 促销价 254.15 元\n  - 折后单位毛利 999 元`;
    const badRes = await handler.handle(
      mkReq("POST", "/agent/report", { language: "zh" }),
    );
    expect(badRes.status).toBe(200);
    const badAudit = (badRes.body as { report: { traceability: any } }).report
      .traceability;
    expect(badAudit.passed).toBe(false);
    expect(badAudit.scorePct).toBeLessThan(100);
    expect(
      badAudit.citations.find((c: { token: string }) => c.token === "SKU-105")
        ?.verified,
    ).toBe(false);
  });

  it("rejects malformed thousands-separated CSV prices (1,,2 and 99,90) with row/column errors and enforces heading/table audits via /agent/report", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "ecom-wb-r5-"));
    tempDirs.push(dir);
    let reply = "";
    const host = createMockHost(dir, { responder: () => reply });
    const handler = createWorkbenchHandler(host);

    // 1. Malformed CSV amounts "1,,2" and "99,90" must return 400 with exact row & column errors
    for (const badPrice of ['"1,,2"', '"99,90"']) {
      const csv = [
        "product_id,category,sale_price,unit_cost,sales_30d,inventory,return_rate,conversion_rate,platform_fee_rate,shipping_cost,ad_cost_per_unit",
        `SKU-901,Home,${badPrice},30,100,200,0.05,0.03,0.05,5,8`,
      ].join("\n");
      const impRes = await handler.handle(
        mkReq("POST", "/datasets/import", {
          name: "bad-price-test",
          productsText: csv,
          productsFormat: "csv",
        }),
      );
      expect(impRes.status).toBe(422);
      const body = impRes.body as {
        audit?: { issues?: Array<{ row: number; column: string }> };
        issues?: Array<{ row: number; column: string }>;
      };
      const issues = body.audit?.issues ?? body.issues ?? [];
      expect(
        issues.some((iss) => iss.row === 2 && /sale_price/i.test(iss.column)),
      ).toBe(true);
    }

    // Valid thousands-grouped CSV amount ("1,199.50") must succeed
    const goodCsv = [
      "product_id,category,sale_price,unit_cost,sales_30d,inventory,return_rate,conversion_rate,platform_fee_rate,shipping_cost,ad_cost_per_unit",
      'SKU-902,Home,"1,199.50",300,100,200,0.05,0.03,0.05,5,8',
    ].join("\n");
    const goodImpRes = await handler.handle(
      mkReq("POST", "/datasets/import", {
        name: "good-price-test",
        productsText: goodCsv,
        productsFormat: "csv",
      }),
    );
    expect(goodImpRes.status).toBe(200);

    // Reload fixed sample for /agent/report heading, loose-list, and table checks
    await handler.handle(mkReq("POST", "/presets/sample", {}));
    const stRes = await handler.handle(mkReq("GET", "/state"));
    const st = stRes.body as {
      analysis: {
        products: Array<{
          productId: string;
          grossMarginRate: number;
          returnRate: number;
        }>;
        portfolio: {
          weightedGrossMarginRate: number;
          totalGmv30d: number;
          totalGrossProfit30d: number;
          highestRiskSkuId: string;
        };
      };
    };
    const risk = st.analysis.products.find(
      (p) => p.productId === st.analysis.portfolio.highestRiskSkuId,
    )!;
    const runnerUp = st.analysis.products[1];
    const intro = [
      `组合加权毛利率为 ${(st.analysis.portfolio.weightedGrossMarginRate * 100).toFixed(2)}%。`,
      `30 日总 GMV 为 ${st.analysis.portfolio.totalGmv30d.toFixed(2)}，总毛利 ${st.analysis.portfolio.totalGrossProfit30d.toFixed(2)}。`,
      `高风险预警款为 ${risk.productId}（退货率 ${(risk.returnRate * 100).toFixed(1)}%），次选款 ${runnerUp.productId}（毛利率 ${(runnerUp.grossMarginRate * 100).toFixed(2)}%）。`,
      "主推 SKU-105（原始第 6 行，评价 R-025）毛利率 68.07%，毛利保本增幅 +28.27%，保本销量 1,437 件。",
    ].join("\n");

    // Loose list with blank line passes for SKU-101 true values
    reply = `${intro}\n- 备选 SKU-101：\n\n  - 促销价 254.15 元\n  - 折后单位毛利 146.15 元`;
    const rOk = await handler.handle(
      mkReq("POST", "/agent/report", { language: "zh" }),
    );
    expect(
      (
        rOk.body as {
          report: { traceability: { passed: boolean; scorePct: number } };
        }
      ).report.traceability,
    ).toMatchObject({ passed: true, scorePct: 100 });

    // Heading error & table swapped review columns both fail
    for (const badReply of [
      `${intro}\n### 主推 SKU-105 促销价 9.99 元，用户反馈 R-001`,
      `${intro}\n| SKU | 原价 | 折后单位净贡献 | 自有评论 | 竞品对照 |\n| --- | ---: | ---: | --- | --- |\n| SKU-105 | 119.00 | -99.00 | R-025 | R-029 |`,
      `${intro}\n| SKU | 原价 | 折后单位净贡献 | 自有评论 | 竞品对照 |\n| --- | ---: | ---: | --- | --- |\n| SKU-105 | 119.00 | 46.59 | R-029 | R-025 |`,
    ]) {
      reply = badReply;
      const rBad = await handler.handle(
        mkReq("POST", "/agent/report", { language: "zh" }),
      );
      expect(
        (rBad.body as { report: { traceability: { passed: boolean } } }).report
          .traceability.passed,
      ).toBe(false);
    }

    // Unified "促销后单价" recognition in BOTH table and prose (SKU-105 promo=101.15, wrong=109.15, list=119)
    for (const goodPromoReply of [
      `${intro}\n| SKU | 促销后单价 |\n| --- | ---: |\n| SKU-105 | 101.15 |`,
      `${intro}\n主推 SKU-105，促销后单价为 101.15 元。`,
    ]) {
      reply = goodPromoReply;
      const rGoodPromo = await handler.handle(
        mkReq("POST", "/agent/report", { language: "zh" }),
      );
      expect(
        (
          rGoodPromo.body as {
            report: { traceability: { passed: boolean; scorePct: number } };
          }
        ).report.traceability,
      ).toMatchObject({ passed: true, scorePct: 100 });
    }

    for (const badPromoReply of [
      `${intro}\n| SKU | 促销后单价 |\n| --- | ---: |\n| SKU-105 | 109.15 |`,
      `${intro}\n| SKU | 促销后单价 |\n| --- | ---: |\n| SKU-105 | 119 |`,
      `${intro}\n主推 SKU-105，促销后单价为 109.15 元。`,
      `${intro}\n主推 SKU-105，促销后单价为 119 元。`,
    ]) {
      reply = badPromoReply;
      const rBadPromo = await handler.handle(
        mkReq("POST", "/agent/report", { language: "zh" }),
      );
      expect(
        (
          rBadPromo.body as {
            report: { traceability: { passed: boolean; scorePct: number } };
          }
        ).report.traceability.passed,
      ).toBe(false);
    }
  });
});
