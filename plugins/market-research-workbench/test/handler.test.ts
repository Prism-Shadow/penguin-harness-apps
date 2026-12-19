import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type {
  WorkbenchHost,
  WorkbenchRequest,
} from "@prismshadow/penguin-server/plugin";
import { createWorkbenchHandler } from "../workbenches/market-research-workbench/index.js";

const tempDirs: string[] = [];

afterEach(async () => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    await rm(dir, { recursive: true, force: true }).catch(() => undefined);
  }
});

function createMockHost(
  dataDir: string,
  responder: (prompt: string) => string,
  confirmDenyAll = true,
): WorkbenchHost {
  const sessions = new Map<string, string>();
  let seq = 0;
  let stateVal: unknown = null;
  return {
    listAgents: () => [{ agentId: "default_agent" }],
    async createSession() {
      seq++;
      return (
        confirmDenyAll
          ? { sessionId: `mock-sess-${seq}`, approvalMode: "deny-all" }
          : { sessionId: `mock-sess-${seq}` }
      ) as { sessionId: string };
    },
    async run(sessionId, input) {
      const prompt = input.map((i) => i.text).join("\n");
      sessions.set(sessionId, responder(prompt));
      return { sessionId, queued: false };
    },
    sessionStatus: () => "completed",
    sessionTitle: () => null,
    async sessionResult(sessionId) {
      return {
        status: "completed",
        text: sessions.get(sessionId) ?? "",
        error: null,
      };
    },
    subscribe: () => () => undefined,
    dataPaths: () => ({
      dataDir,
      cacheDir: path.join(dataDir, "cache"),
      stateDir: path.join(dataDir, "state"),
    }),
    socketPath: (name) => path.join(dataDir, `${name}.sock`),
    getState: () => stateVal,
    async setState(s) {
      stateVal = s;
    },
    log: () => undefined,
  };
}

function req(
  method: string,
  reqPath: string,
  body: unknown = null,
  query: Record<string, string> = {},
): WorkbenchRequest {
  return { method, path: reqPath, query, headers: {}, body };
}

describe("Market Research Workbench HTTP handler", () => {
  it("runs DSH Ch10 preset, custom CSV import, NL strategy parse, traceable AI report, and exports", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "mr-wb-test-"));
    tempDirs.push(dir);

    let lastLedgerJson: Record<string, unknown> | null = null;
    const host = createMockHost(dir, (prompt) => {
      if (prompt.includes("<untrusted_user_input>")) {
        return JSON.stringify({
          patch: {
            maType: "ema",
            shortPeriod: 10,
            longPeriod: 30,
            executionTiming: "t1_open",
            startDate: "2020-01-01",
            commissionBps: 5,
            slippageBps: 5,
            initialCapital: null, // Must NOT clobber 100000 -> 1000!
          },
          explanation:
            "已解析为 2020 年起 10/30 日 EMA 双均线，T+1 开盘成交，双边手续费+滑点各 5 bps。",
          assumptions: ["沿用当前初始资金 100000"],
        });
      }
      const m = /```json\s*([\s\S]*?)```/.exec(prompt);
      if (m) lastLedgerJson = JSON.parse(m[1]);
      const metrics =
        (lastLedgerJson?.metrics as Record<string, Record<string, string>>) ??
        {};
      const worst =
        (lastLedgerJson?.worstThreeSegments as Array<Record<string, string>>) ??
        [];
      const w0 = worst[0];
      return [
        "## 一、数据与规则口径",
        "本次复盘基于中证全指（000985.CSI），截止日期 2026-08-19。",
        "## 二、核心收益与回撤",
        `- 策略累计收益 ${metrics.strategy.cumulativeReturn}，基准累计收益 ${metrics.benchmark.cumulativeReturn}。`,
        `- 策略最大回撤 ${metrics.strategy.maxDrawdown}（${metrics.strategy.maxDrawdownPeakDate} 至 ${metrics.strategy.maxDrawdownTroughDate}）。`,
        `- 完整持有段上涨段占比 ${metrics.activity.positiveSegmentRatio}。`,
        "## 三、最差持有段归因",
        w0
          ? `- 最差段 ${w0.id}：由 ${w0.entryTradeId}（${w0.entryDate}）入场至 ${w0.exitTradeId}（${w0.exitDate}）离场，收益 ${w0.returnPct}。`
          : "- 无完整持有段。",
        "## 四、局限性与声明",
        "研究示例，不构成投资建议。",
      ].join("\n");
    });

    const handler = createWorkbenchHandler(host);

    // 1. Initial empty state
    const s0 = await handler.handle(req("GET", "/state"));
    expect(s0.status).toBe(200);
    expect((s0.body as { backtest: unknown }).backtest).toBeNull();

    // 2. Load DSH Chapter 10 preset
    const pRes = await handler.handle(req("POST", "/presets/dsh-ch10", {}));
    expect(pRes.status).toBe(200);
    const pJson = pRes.body as {
      dataset: { symbol: string };
      backtest: {
        extra: { closedSegmentCount: number; positiveSegmentCount: number };
        lookaheadAudit: { passed: boolean };
      };
    };
    expect(pJson.dataset.symbol).toBe("000985.CSI");
    expect(pJson.backtest.extra.closedSegmentCount).toBe(36);
    expect(pJson.backtest.extra.positiveSegmentCount).toBe(12);
    expect(pJson.backtest.lookaheadAudit.passed).toBe(true);

    // 3. Natural-language strategy parse + autoRun via Agent
    const nlRes = await handler.handle(
      req("POST", "/agent/parse-strategy", {
        prompt: "2020年起做10/30日EMA，次日开盘成交，手续费和滑点各万五",
        autoRun: true,
      }),
    );
    expect(nlRes.status).toBe(200);
    const nlJson = nlRes.body as {
      config: { maType: string; executionTiming: string };
      backtest: { lookaheadAudit: { passed: boolean } };
    };
    expect(nlJson.config.maType).toBe("ema");
    expect(nlJson.config.executionTiming).toBe("t1_open");
    expect((nlJson.config as { initialCapital?: number }).initialCapital).toBe(
      100000,
    );
    expect(nlJson.backtest.lookaheadAudit.passed).toBe(true);

    // 4. Generate traceable AI research report
    const repRes = await handler.handle(
      req("POST", "/agent/report", { language: "zh" }),
    );
    expect(repRes.status).toBe(200);
    const repJson = repRes.body as {
      report: {
        traceability: { passed: boolean; unverifiedCitationCount: number };
      };
    };
    expect(repJson.report.traceability.passed).toBe(true);
    expect(repJson.report.traceability.unverifiedCitationCount).toBe(0);

    // 5. Export report Markdown & trade ledger CSV
    const mdExp = await handler.handle(
      req("GET", "/export/report", null, { format: "md" }),
    );
    expect(mdExp.status).toBe(200);
    expect(String(mdExp.body)).toContain("000985.CSI");

    const csvExp = await handler.handle(
      req("GET", "/export/ledger", null, { format: "csv" }),
    );
    expect(csvExp.status).toBe(200);
    expect(String(csvExp.body)).toContain(
      "trade_id,signal_id,signal_date,fill_date",
    );

    // 6. Reject custom import without data provenance source & reject XSS date strings in JSON bars
    const badImp = await handler.handle(
      req("POST", "/datasets/import", {
        symbol: "TEST",
        csv: "date,open,high,low,close,volume\n2025-01-02,10,11,9,10.5,100",
      }),
    );
    expect(badImp.status).toBe(400);

    const xssImp = await handler.handle(
      req("POST", "/datasets/import", {
        symbol: "XSS",
        source: "unit-test",
        bars: [
          {
            date: "</title><svg onload=alert(1)>",
            open: 10,
            high: 11,
            low: 9,
            close: 10.5,
            volume: 100,
          },
        ],
      }),
    );
    expect(xssImp.status).toBe(400);

    // 7. Persistence survives handler re-instantiation
    const handler2 = createWorkbenchHandler(host);
    const sReload = await handler2.handle(req("GET", "/state"));
    const reloadJson = sReload.body as {
      activeDataset: { symbol: string };
      reports: unknown[];
      backtest: { config: { maType: string } };
    };
    expect(reloadJson.activeDataset.symbol).toBe("000985.CSI");
    expect(reloadJson.reports.length).toBe(1);
    expect(reloadJson.backtest.config.maType).toBe("ema");

    // 8. Fail closed (HTTP 409) when host does not confirm approvalMode: 'deny-all'
    const unsafeHost = createMockHost(dir, () => "{}", false);
    const unsafeHandler = createWorkbenchHandler(unsafeHost);
    const denyRes = await unsafeHandler.handle(
      req("POST", "/agent/parse-strategy", { prompt: "use 10/30 EMA" }),
    );
    expect(denyRes.status).toBe(409);
  });
});
