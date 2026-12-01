import { afterEach, describe, expect, it, vi } from "vitest";
import type {
  WorkbenchHost,
  WorkbenchRequest,
} from "@prismshadow/penguin-server/plugin";
import plugin from "../workbenches/rsi-experiment/index.ts";

const dataDir = "/test/project/agent/app/data/rsi-experiment";
const request: WorkbenchRequest = {
  method: "GET",
  path: "/workbench/state",
  query: {},
  headers: {},
  body: null,
};

function bridge(agentDataDir = dataDir) {
  const host = {
    dataPaths: () => ({ dataDir: agentDataDir, cacheDir: "", stateDir: "" }),
  } as WorkbenchHost;
  return plugin.modules.Workbench.create({ use: { host }, effect: () => {} })
    .api.main;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("independent RSI backend", () => {
  it("guards the selected Agent and rejects paths outside the workbench API", async () => {
    vi.stubEnv("PENGUIN_RSI_WORKBENCH_PORT", "17422");
    vi.stubEnv("PENGUIN_RSI_WORKBENCH_AGENT_DATA_DIR", dataDir);
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect((await bridge("/test/other-agent").handle(request)).status).toBe(
      403,
    );
    expect(
      (await bridge().handle({ ...request, path: "/workbench/../models" }))
        .status,
    ).toBe(404);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("passes the query and body to the local backend without the browser's headers", async () => {
    vi.stubEnv("PENGUIN_RSI_WORKBENCH_PORT", "17422");
    vi.stubEnv("PENGUIN_RSI_WORKBENCH_AGENT_DATA_DIR", dataDir);
    const fetch = vi.fn(async (_url: URL, _options: RequestInit) =>
      Response.json({ stage: 2 }, { status: 202 }),
    );
    vi.stubGlobal("fetch", fetch);
    const reply = await bridge().handle({
      ...request,
      method: "POST",
      path: "/workbench/stage/run",
      query: { mode: "a b" },
      headers: { cookie: "browser-token" },
      body: { stage: 2 },
    });
    expect(reply).toEqual({ status: 202, body: { stage: 2 } });
    const [url, options] = fetch.mock.calls[0];
    expect(String(url)).toBe(
      "http://127.0.0.1:17422/api/main/workbench/stage/run?mode=a+b",
    );
    expect(options).toMatchObject({
      redirect: "error",
      body: '{"stage":2}',
      headers: { "content-type": "application/json" },
    });
    expect(options.headers).not.toHaveProperty("cookie");
  });
  it.each(["/adapter/save", "/adapter/remove", "/round/deploy"])(
    "forwards the %s operator action to the independent backend",
    async (action) => {
      vi.stubEnv("PENGUIN_RSI_WORKBENCH_PORT", "17422");
      vi.stubEnv("PENGUIN_RSI_WORKBENCH_AGENT_DATA_DIR", dataDir);
      const fetch = vi.fn(async (_url: URL, _options: RequestInit) =>
        Response.json({ ok: true }),
      );
      vi.stubGlobal("fetch", fetch);
      const reply = await bridge().handle({
        ...request,
        method: "POST",
        path: "/workbench" + action,
      });
      expect(reply).toEqual({ status: 200, body: { ok: true } });
      expect(String(fetch.mock.calls[0][0])).toBe(
        "http://127.0.0.1:17422/api/main/workbench" + action,
      );
    },
  );
});
