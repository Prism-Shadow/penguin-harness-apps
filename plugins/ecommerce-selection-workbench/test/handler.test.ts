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
});
