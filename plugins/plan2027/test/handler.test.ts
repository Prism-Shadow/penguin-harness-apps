/**
 * The 2027 Planner through the request handler its page calls.
 *
 * - The page syncs by changed-at timestamps: a newer record replaces an older one, an older
 *   record never wins, and the merged document is what the next read returns.
 * - A reset empties the document rather than deleting it.
 * - The assistant panel starts one Session with the record-keeping instructions and the
 *   person's own words, and shows the answer the Session settled on.
 * - An unknown route answers 404 instead of pretending to be a successful request.
 * - The packaged manifest contributes the tab its page actually is, ships the UI source
 *   beside its built assets, and starts no background service.
 */
import { existsSync } from "node:fs";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { WorkbenchHost } from "@prismshadow/penguin-server/plugin";
import workbench from "../workbenches/plan2027/index";

interface Reply {
  status?: number;
  body: any;
}

/** The handler with a fake host: one state document, and a Session whose reply the test sets. */
function open(initial: unknown = null) {
  let state: unknown = initial;
  let answer = {
    status: "completed",
    text: "记下了：早餐 −5 · 餐饮",
    error: null as string | null,
  };
  const asked: string[] = [];
  const host = {
    listAgents: () => [{ agentId: "a" }],
    getState: () => state,
    setState: async (next: unknown) => {
      state = structuredClone(next);
    },
    createSession: async () => ({ sessionId: "session-1" }),
    run: async (_id: string, input: { text: string }[]) => {
      for (const part of input) asked.push(part.text);
      return { sessionId: "session-1", queued: false };
    },
    sessionStatus: () => "completed",
    sessionTitle: () => null,
    sessionResult: async () => answer,
    subscribe: () => () => {},
    log: () => {},
  };
  const made = workbench.modules.Workbench.create({
    use: { host },
    effect: () => {},
  } as never) as {
    api: { main: { handle(req: unknown): Promise<Reply> } };
  };
  const handle = (req: Record<string, unknown>) =>
    made.api.main.handle({ query: {}, headers: {}, ...req });
  return {
    handle,
    asked,
    state: () => state,
    settle: (text: string) => {
      answer = { status: "completed", text, error: null };
    },
  };
}

describe("the planner's sync document", () => {
  it("returns only records changed after the given time", async () => {
    const app = open();
    await app.handle({
      method: "POST",
      path: "/main/state",
      body: {
        records: {
          "day:2027-01-01": { v: { text: "first" }, u: 100 },
          "day:2027-01-02": { v: { text: "second" }, u: 200 },
        },
      },
    });
    const reply = await app.handle({
      method: "GET",
      path: "/main/state",
      query: { since: "150" },
    });
    expect(Object.keys(reply.body.records)).toEqual(["day:2027-01-02"]);
    expect(typeof reply.body.now).toBe("number");
  });

  it("keeps the newer of two edits and ignores a stale one", async () => {
    const app = open();
    await app.handle({
      method: "POST",
      path: "/main/state",
      body: { records: { "money:2027": { v: { total: 5 }, u: 200 } } },
    });
    const applied = await app.handle({
      method: "POST",
      path: "/main/state",
      body: {
        records: {
          "money:2027": { v: { total: 7 }, u: 300 },
          "money:2026": { v: { total: 1 }, u: 50 },
        },
      },
    });
    expect(applied.body).toMatchObject({ applied: 2, count: 2 });
    const state = app.state() as {
      records: Record<string, { v: any; u: number }>;
    };
    expect(state.records["money:2027"]).toEqual({ v: { total: 7 }, u: 300 });
    expect(state.records["money:2026"]).toEqual({ v: { total: 1 }, u: 50 });

    const stale = await app.handle({
      method: "POST",
      path: "/main/state",
      body: { records: { "money:2027": { v: { total: 1 }, u: 250 } } },
    });
    expect(stale.body.applied).toBe(0);
    expect(
      (app.state() as { records: Record<string, { v: any }> }).records[
        "money:2027"
      ].v,
    ).toEqual({ total: 7 });
  });

  it("empties the document on reset without dropping the document", async () => {
    const app = open({ records: { "day:2027-01-01": { v: 1, u: 1 } } });
    const reply = await app.handle({ method: "POST", path: "/main/reset" });
    expect(reply.body).toEqual({ ok: true, count: 0 });
    expect(app.state()).toEqual({ records: {} });
  });
});

describe("the assistant panel", () => {
  it("asks the Agent with the record-keeping rules and the person's words", async () => {
    const app = open();
    const reply = await app.handle({
      method: "POST",
      path: "/main/ai/ask",
      body: {
        prompt: "早饭 5 块",
        today: "2027-01-01",
        context: "1 月 1 日 日页",
      },
    });
    expect(reply.body).toEqual({ sessionId: "session-1" });
    expect(app.asked).toHaveLength(2);
    expect(app.asked[0]).toContain("Today is 2027-01-01");
    expect(app.asked[0]).toContain("money.add");
    expect(app.asked[1]).toBe("早饭 5 块");
  });

  it("refuses an empty question rather than starting a Session", async () => {
    const app = open();
    const reply = await app.handle({
      method: "POST",
      path: "/main/ai/ask",
      body: { prompt: " " },
    });
    expect(reply.status).toBe(400);
    expect(app.asked).toEqual([]);
  });

  it("returns the answer the Session settled on", async () => {
    const app = open();
    app.settle("已记账：01-01 早饭 −5 · 餐饮");
    const reply = await app.handle({
      method: "GET",
      path: "/main/ai/result",
      query: { sid: "session-1" },
    });
    expect(reply.body).toEqual({
      status: "completed",
      text: "已记账：01-01 早饭 −5 · 餐饮",
      error: null,
    });
  });
});

describe("the packaged workbench", () => {
  const root = new URL("../workbenches/plan2027/", import.meta.url);

  it("contributes the tab whose page it ships", () => {
    const manifest = JSON.parse(
      readFileSync(new URL("package.json", root), "utf8"),
    );
    const module = manifest.penguin.modules[0];
    const [tab] = module.contributes["WebModule.sessionTabs"];
    expect(tab.key).toBe("planner");
    expect(existsSync(new URL(tab.renderer.iframe.src, root))).toBe(true);
    expect(manifest.penguin.version).toMatch(/^\d{4}\.\d{2}\.\d{2}\.\d+$/);
  });

  it("ships the page source beside the built page", () => {
    expect(existsSync(new URL("ui-src/src/App.tsx", root))).toBe(true);
    expect(existsSync(new URL("ui-src/package.json", root))).toBe(true);
    expect(existsSync(new URL("ui/index.html", root))).toBe(true);
  });

  it("ships no background service or QR login module", () => {
    expect(existsSync(new URL("service/server.js", root))).toBe(false);
    expect(existsSync(new URL("ui-src/src/components/QRLogin.tsx", root))).toBe(
      false,
    );
    expect(
      existsSync(new URL("ui-src/src/components/LoginPage.tsx", root)),
    ).toBe(false);
  });

  it("keeps the handler free of child processes and firewall code", () => {
    const source = readFileSync(new URL("index.ts", root), "utf8");
    expect(source).not.toMatch(/child_process|spawn|execFile|netsh|firewall/);
  });
});

describe("removed QR and sync-service routes", () => {
  it("answers 404 for every QR and service route", async () => {
    const app = open();
    for (const [method, path] of [
      ["POST", "/main/qr/ensure"],
      ["GET", "/main/qr/ready"],
      ["POST", "/main/qr/firewall"],
      ["POST", "/main/qr/start"],
      ["GET", "/main/qr/poll"],
      ["POST", "/main/qr/confirm"],
    ]) {
      const reply = await app.handle({ method, path });
      expect(reply.status).toBe(404);
    }
  });
});

describe("an unknown route", () => {
  it("answers 404", async () => {
    const app = open();
    const reply = await app.handle({ method: "GET", path: "/main/nothing" });
    expect(reply.status).toBe(404);
    expect(reply.body.error).toBe("no such route");
  });
});
