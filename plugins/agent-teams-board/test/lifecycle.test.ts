/**
 * Agent Teams Board: the handler's run lifecycle, regression-tested against
 * the reviewer findings on PR #47 (round 1 and round 2).
 *
 * - Given a launch, the board binds real session ids, derives task states
 *   from the captain's record stream, and settles a member that the harness
 *   receipt reported failed — it must never stay "working" while its task
 *   claims completion.
 * - Given a captain session that ends while a member was still streaming,
 *   finalize keeps an already-completed task completed and settles every
 *   member per its own session status.
 * - Given four delivered upstream reports, the board dispatches the summary
 *   task itself (the gate); with any report missing it does not, and the
 *   summary shows what is unfinished.
 * - Given a reviewer that reaches for a write tool under a restricted
 *   reviewer agent, the task is failed with a permission breach.
 * - Given concurrent persist bursts, every write lands: the board that is
 *   read back from host state equals the live board.
 *
 * Round 2 (review follow-up):
 * - A task only completes on a success receipt PLUS a valid DELIVERABLE
 *   report; a receipt with process output only fails the task.
 * - t5 is "claimed" while the gate dispatch is in flight and only turns
 *   in_progress once the harness actually starts the t5 subagent session.
 * - /launch requires a reviewer agent, verifies both sides' tool permissions
 *   from disk, and fails closed when they cannot be confirmed.
 */
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import * as fs from "node:fs/promises";
import { existsSync } from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { createRequire } from "node:module";
import workbench from "../workbenches/agent-teams-board/index";

interface Reply {
  status?: number;
  body?: any;
}

type Listener = (record: unknown) => void;

const CAPTAIN = "session-captain-0001";
const CHILD = "session-child-t1";

const configYaml = (tools: string[]) =>
  [
    "version: 1",
    "system_prompt: test",
    "tools:",
    "  builtin:",
    ...tools.map((t) => `    - name: ${t}`),
    "",
  ].join("\n");

const YAML = createRequire(import.meta.url)("yaml");

/**
 * A CI fixture that impersonates the host's config parser. It implements
 * the one call the precheck needs — loadAgentState({root, agentId}) —
 * against the repo's own `yaml` package (the same parser penguin-core
 * uses), so the parser-agreement, hooks-disabled, and fail-closed cases can
 * run on machines without a harness installation. It is NOT the production
 * code path: /launch resolves the real @prismshadow/penguin-core first and
 * only refuses when it cannot — cases import this fixture through
 * PENGUIN_CORE to make /launch exercise the refusal branch (and, where a
 * real core exists, to compare verdicts against it).
 */
const buildStubCore = async (dir: string): Promise<string> => {
  await fs.writeFile(
    path.join(dir, "package.json"),
    JSON.stringify({ name: "@prismshadow/penguin-core", type: "commonjs" }),
  );
  const dist = path.join(dir, "dist");
  await fs.mkdir(dist, { recursive: true });
  const yamlEntry = createRequire(import.meta.url).resolve("yaml");
  await fs.writeFile(
    path.join(dist, "index.js"),
    `
const yaml = require(${JSON.stringify(yamlEntry)});
exports.agentStateDir = (root, project, agent) =>
  root + "/default_project/agents/" + agent + "/agent_state";
exports.systemConfigPath = (root, project, agent) =>
  exports.agentStateDir(root, project, agent) + "/system_config.yaml";
exports.loadAgentState = async ({ root, agentId }) => {
  const file = root + "/default_project/agents/" + agentId + "/agent_state/system_config.yaml";
  const systemConfig = yaml.parse(require("node:fs").readFileSync(file, "utf8"));
  if (systemConfig === undefined || systemConfig === null || typeof systemConfig !== "object")
    throw new Error("invalid system config: " + file);
  return { systemConfig };
};
`,
  );
  return path.join(dist, "index.js");
};

/** Stub penguin.js: gives /launch an argv[1] anchor to resolve a core from. */
const buildStubCli = async (dir: string): Promise<void> => {
  await fs.mkdir(path.join(dir, "dist"), { recursive: true });
  await fs.writeFile(path.join(dir, "dist", "penguin.js"), "// stub\n");
};

/**
 * Root of the fake "host installation" the tests can pin via PENGUIN_CORE:
 * <root>/node_modules/@prismshadow/penguin-core/…, optionally paired with a
 * stubbed penguin-cli executable at <root>/dist/penguin.js.
 */
const hostSupportDir = (): string =>
  path.join(os.tmpdir(), "agent-teams-board-host");
const writeHostSupport = async (): Promise<void> => {
  const coreDir = path.join(
    hostSupportDir(),
    "node_modules",
    "@prismshadow",
    "penguin-core",
  );
  await fs.mkdir(coreDir, { recursive: true });
  await buildStubCore(coreDir);
};

/**
 * Pin the parser /launch must load: the real host core when one exists
 * (live agreement between the precheck and the host), otherwise the repo
 * stub fixture (CI). Returns the outer override so cases can restore it.
 */
const pinParser = async (): Promise<{
  saved: string | undefined;
  parser: string;
  real: boolean;
}> => {
  await writeHostSupport();
  const real =
    process.env.PENGUIN_CORE ??
    [
      "/usr/local/lib/node_modules/@prismshadow/penguin-cli/node_modules/@prismshadow/penguin-core/dist/index.js",
      "/usr/local/lib/node_modules/@prismshadow/penguin-core/dist/index.js",
    ].find((p) => existsSync(p));
  const stub = path.join(
    hostSupportDir(),
    "node_modules",
    "@prismshadow",
    "penguin-core",
    "dist",
    "index.js",
  );
  return {
    saved: process.env.PENGUIN_CORE,
    parser: real ?? stub,
    real: real !== undefined,
  };
};

/** A scripted fake host: sessions, their statuses, and a record tap. */
function openHost(
  options: {
    childStatus?: string;
    rejectSetStateOnce?: boolean;
    /** builtin tools per agent id; drives the disk permission precheck */
    agentTools?: Record<string, string[]>;
  } = {},
) {
  const agentTools = options.agentTools ?? {
    "captain-agent": ["read_file", "run_subagent", "input_subagent"],
    "review-bot": ["read_file"],
  };
  const listeners = new Map<string, Listener[]>();
  const statuses = new Map<string, string>();
  let state: unknown = null;
  let setStateCalls = 0;
  const setStateOrder: number[] = [];
  const runs: Array<{ sessionId: string; texts: string[] }> = [];
  const unsubs: Array<() => void> = [];
  const createSessionCalls = new Set<string>();
  let dataDir: string | null = null;
  const envSnapshot = new Map<string, string>();

  const host: any = {
    listAgents: () =>
      [{ agentId: "review-bot" }, { agentId: "captain-agent" }] as Array<{
        agentId: string;
      }>,
    createSession: async () => {
      const sessionId = `session-captain-${String(
        createSessionCalls.size + 1,
      ).padStart(4, "0")}`;
      createSessionCalls.add(sessionId);
      statuses.set(sessionId, "running");
      return { sessionId, agentId: "captain-agent" };
    },
    run: async (sessionId: string, input: Array<{ text: string }>) => {
      runs.push({ sessionId, texts: input.map((i) => i.text) });
      return { sessionId, queued: statuses.get(sessionId) === "running" };
    },
    sessionStatus: (sessionId: string) => statuses.get(sessionId) ?? "idle",
    sessionTitle: () => null,
    sessionResult: async (sessionId: string) => ({
      status: (statuses.get(sessionId) ?? "idle") as
        "running" | "completed" | "failed",
      text: "",
      error: null,
    }),
    subscribe: (sessionId: string, listener: Listener) => {
      const list = listeners.get(sessionId) ?? [];
      list.push(listener);
      listeners.set(sessionId, list);
      const off = () => {
        listeners.set(
          sessionId,
          (listeners.get(sessionId) ?? []).filter((l) => l !== listener),
        );
      };
      unsubs.push(off);
      return off;
    },
    getState: async () => state,
    setState: async (next: unknown) => {
      setStateCalls += 1;
      if (options.rejectSetStateOnce && setStateCalls === 1)
        throw new Error("disk busy");
      setStateOrder.push(setStateCalls);
      state = structuredClone(next);
    },
    log: () => {},
  };
  const emit = (sessionId: string, record: unknown) => {
    for (const l of listeners.get(sessionId) ?? []) l(record);
  };

  return {
    host,
    emit,
    runs,
    unsubs,
    state: () => state as any,
    setStateCalls: () => setStateCalls,
    setStateOrder: () => setStateOrder,
    setStatus: (sessionId: string, status: string) =>
      statuses.set(sessionId, status),
    /** materialize agent configs on disk and point the resolver at them */
    async useDiskAgents(mapping: Record<string, string[]> | null) {
      if (mapping === null) {
        dataDir = null;
        delete host.dataPaths;
        envSnapshot.forEach((value, key) => {
          if (key === "PENGUIN_HOME") delete process.env.PENGUIN_HOME;
          else process.env[key] = value;
        });
        return;
      }
      const dir = await fs.mkdtemp(path.join(os.tmpdir(), "atb-agents-"));
      for (const [agentId, tools] of Object.entries(mapping)) {
        const cfgDir = path.join(
          dir,
          "default_project",
          "agents",
          agentId,
          "agent_state",
        );
        await fs.mkdir(cfgDir, { recursive: true });
        await fs.writeFile(
          path.join(cfgDir, "system_config.yaml"),
          configYaml(tools),
        );
      }
      dataDir = dir;
      host.dataPaths = () => ({ dataDir: dir! });
      // Belt and braces: also mirror the config under the default release
      // layout so the resolver finds it even without host.dataPaths.
      const homeDir = await fs.mkdtemp(path.join(os.tmpdir(), "atb-home-"));
      await fs.cp(dir, path.join(homeDir, ".penguin", "data"), {
        recursive: true,
      });
      envSnapshot.set("PENGUIN_HOME", process.env.PENGUIN_HOME ?? "");
      process.env.PENGUIN_HOME = homeDir;
    },
    diskAgentsDir: () => dataDir,
  };
}

/** The workbench with the fake host; returns a request caller. */
function open(host: ReturnType<typeof openHost>["host"]) {
  const made = workbench.modules.Workbench.create({
    use: { host },
  } as never) as unknown as {
    api: { main: { handle(req: unknown): Promise<Reply> } };
  };
  return (method: string, path: string, body: unknown = null) =>
    made.api.main.handle({ method, path, query: {}, headers: {}, body });
}

const toolCall = (args: string, origin: string[] = []) => ({
  timestamp: new Date().toISOString(),
  type: "model_msg",
  payload: {
    type: "tool_call",
    role: "assistant",
    name: "run_subagent",
    arguments: args,
    tool_call_id: "call-1",
  },
  ...(origin.length ? { origin } : {}),
});

const spawnCall = (taskId: string, extra = "") =>
  toolCall(
    JSON.stringify({
      description: "analyst",
      run_in_background: true,
      agent_id: "review-bot",
      prompt: `TASK-ID: ${taskId}\nROLE: analyst\nSUBJECT: look at things\n${extra}`,
    }),
  );

const subagentPointer = (sessionId: string) => ({
  timestamp: new Date().toISOString(),
  type: "model_msg",
  payload: { type: "subagent", session_id: sessionId },
});

const partial = (text: string, origin: string[]) => ({
  timestamp: new Date().toISOString(),
  type: "model_msg",
  payload: { type: "partial_text", role: "assistant", text },
  origin,
});

const receipt = (subagentId: string, status: string, taskId?: string) => ({
  timestamp: new Date().toISOString(),
  type: "model_msg",
  payload: {
    type: "text",
    role: "user",
    text: `[background_task_done]\nAutomatic notification from the harness, not the user: a background task you started has finished.\nkind: subagent\nid: ${subagentId}\nstatus: ${status}\n[/background_task_done]\n\nBackground subagent finished: \`TASK-ID: ${taskId ?? "unknown"}\` (subagent_id ${subagentId})\n\nThe subagent's report body follows.`,
  },
});

const receiptEvent = (subagentId: string, status: string) => ({
  timestamp: new Date().toISOString(),
  type: "event_msg",
  payload: {
    type: "event_msg",
    payload_type: "background_task_done",
    subagent_id: subagentId,
    status,
  },
});

const writeToolCall = (name: string, origin: string[]) => ({
  timestamp: new Date().toISOString(),
  type: "model_msg",
  payload: {
    type: "tool_call",
    role: "assistant",
    name,
    arguments: "{}",
    tool_call_id: "call-w",
  },
  origin,
});

async function launch(call: ReturnType<typeof open>, reviewerAgentId?: string) {
  const res = await call("POST", "/launch", {
    repoUrl: "https://github.com/owner/repo",
    ...(reviewerAgentId ? { reviewerAgentId } : {}),
  });
  return res;
}

const memberOf = (team: any, role: string) =>
  team.members.find((m: any) => m.role === role);
const taskOf = (team: any, id: string) =>
  team.tasks.find((t: any) => t.id === id);
const settle = () => new Promise((r) => setTimeout(r, 550));

describe("the agent teams board lifecycle", () => {
  // CI checkouts have no harness installation, and /launch now refuses when
  // it cannot resolve the host's config parser. Without a parser every
  // launch in this suite would 400 before reaching the behavior under test.
  // So the suite pins one up front: the real host core where one exists
  // (nothing changes for it), otherwise the repo's stub fixture, which
  // implements the same loadAgentState surface over the repo's yaml
  // package. Production never sees the stub: /launch resolves the real
  // core first and only the tests set PENGUIN_CORE explicitly.
  const suiteCoreSaved: string | undefined = process.env.PENGUIN_CORE;
  beforeAll(async () => {
    const real = [
      "/usr/local/lib/node_modules/@prismshadow/penguin-cli/node_modules/@prismshadow/penguin-core/dist/index.js",
      "/usr/local/lib/node_modules/@prismshadow/penguin-core/dist/index.js",
    ].find((p) => existsSync(p));
    if (!real && !process.env.PENGUIN_CORE) {
      await writeHostSupport();
      process.env.PENGUIN_CORE = path.join(
        hostSupportDir(),
        "node_modules",
        "@prismshadow",
        "penguin-core",
        "dist",
        "index.js",
      );
    }
  });
  afterAll(() => {
    if (suiteCoreSaved === undefined) delete process.env.PENGUIN_CORE;
    else process.env.PENGUIN_CORE = suiteCoreSaved;
  });

  it("marks a failed member's task failed when the harness receipt arrives", async () => {
    const h = openHost();
    await h.useDiskAgents({
      "captain-agent": ["read_file", "run_subagent", "input_subagent"],
      "review-bot": ["read_file"],
    });
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    const res = await launch(call, "review-bot");
    expect(res.status).toBe(202);

    h.emit(CAPTAIN, spawnCall("t1", "\nDELIVERABLE: the report"));
    h.emit(CAPTAIN, subagentPointer(CHILD));
    h.emit(CAPTAIN, partial("working on it...", [CHILD]));
    await settle();

    let teams = (await call("GET", "/teams")).body.teams;
    let team = teams[teams.length - 1];
    expect(memberOf(team, "analyst").status).toBe("working");
    expect(taskOf(team, "t1").status).toBe("in_progress");

    // The harness reports the child run failed; nothing is delivered.
    h.emit(CAPTAIN, receipt("subagent-t1", "failed", "t1"));
    await settle();

    teams = (await call("GET", "/teams")).body.teams;
    team = teams[teams.length - 1];
    expect(memberOf(team, "analyst").status).toBe("failed");
    expect(taskOf(team, "t1").status).toBe("failed");
  });

  it("keeps a completed task completed when the run ends late", async () => {
    const h = openHost();
    await h.useDiskAgents({
      "captain-agent": ["read_file", "run_subagent", "input_subagent"],
      "review-bot": ["read_file"],
    });
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call, "review-bot");

    h.emit(CAPTAIN, spawnCall("t1"));
    h.emit(CAPTAIN, subagentPointer(CHILD));
    h.emit(CAPTAIN, partial("analysis... DELIVERABLE: the t1 report", [CHILD]));
    await settle();

    let teams = (await call("GET", "/teams")).body.teams;
    let team = teams[teams.length - 1];
    expect(taskOf(team, "t1").status).toBe("in_progress");

    // The receipt lands after the data was already persisted: the late
    // gate must not overwrite the already-terminal state.
    h.setStatus(CAPTAIN, "completed");
    h.emit(CAPTAIN, receipt("subagent-t1", "completed", "t1"));
    await settle();

    teams = (await call("GET", "/teams")).body.teams;
    team = teams[teams.length - 1];
    expect(taskOf(team, "t1").status).toBe("completed");
    expect(taskOf(team, "t1").output).toContain("the t1 report");
    expect(memberOf(team, "analyst").status).toBe("idle");
  });

  it("accepts the event_msg receipt shape too", async () => {
    const h = openHost();
    await h.useDiskAgents({
      "captain-agent": ["read_file", "run_subagent", "input_subagent"],
      "review-bot": ["read_file"],
    });
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call, "review-bot");

    h.emit(CAPTAIN, spawnCall("t1"));
    h.emit(CAPTAIN, subagentPointer(CHILD));
    h.emit(CAPTAIN, receiptEvent("subagent-t1", "failed"));
    await settle();

    const teams = (await call("GET", "/teams")).body.teams;
    const team = teams[teams.length - 1];
    expect(memberOf(team, "analyst").status).toBe("failed");
    expect(taskOf(team, "t1").status).toBe("failed");
  });

  it("dispatches t5 only after all four upstream reports are delivered", async () => {
    const h = openHost();
    await h.useDiskAgents({
      "captain-agent": ["read_file", "run_subagent", "input_subagent"],
      "review-bot": ["read_file"],
    });
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call, "review-bot");
    const gateRuns = () =>
      h.runs.filter((r) => r.texts[0].startsWith("All four reports"));

    // Spawn the four parallel reviewers.
    for (const tid of ["t1", "t2", "t3", "t4"]) {
      h.emit(CAPTAIN, spawnCall(tid));
      h.emit(CAPTAIN, subagentPointer(`session-child-${tid}`));
    }
    await settle();
    expect(gateRuns()).toHaveLength(0); // no gate dispatch yet

    // Deliver three of the four.
    for (const tid of ["t1", "t2", "t3"]) {
      h.emit(
        CAPTAIN,
        partial(`DELIVERABLE: the ${tid} report`, [`session-child-${tid}`]),
      );
      h.emit(CAPTAIN, receipt(`subagent-${tid}`, "completed", tid));
    }
    await settle();

    let teams = (await call("GET", "/teams")).body.teams;
    let team = teams[teams.length - 1];
    expect(taskOf(team, "t5").status).toBe("waiting_on_dependencies");
    expect(taskOf(team, "t5").output).toContain("t4");
    expect(gateRuns()).toHaveLength(0);

    // The fourth report lands; the gate must queue the t5 dispatch itself.
    h.emit(
      CAPTAIN,
      partial("DELIVERABLE: the t4 report", ["session-child-t4"]),
    );
    h.emit(CAPTAIN, receipt("subagent-t4", "completed", "t4"));
    await settle();

    teams = (await call("GET", "/teams")).body.teams;
    team = teams[teams.length - 1];
    // Dispatch queued: claimed, not yet in_progress — the subagent session
    // has not started.
    expect(taskOf(team, "t5").status).toBe("claimed");
    expect(gateRuns()).toHaveLength(1);
    expect(gateRuns()[0].sessionId).toBe(CAPTAIN);
    expect(gateRuns()[0].texts[0]).toContain("t5");

    // The harness actually starts the t5 subagent: the spawn claims it, the
    // child session binding turns it in_progress.
    h.emit(CAPTAIN, spawnCall("t5"));
    await settle();
    teams = (await call("GET", "/teams")).body.teams;
    team = teams[teams.length - 1];
    expect(taskOf(team, "t5").status).toBe("claimed");

    h.emit(CAPTAIN, subagentPointer("session-child-t5"));
    await settle();
    teams = (await call("GET", "/teams")).body.teams;
    team = teams[teams.length - 1];
    expect(taskOf(team, "t5").status).toBe("in_progress");
  });

  it("fails a task whose receipt says completed but produced no DELIVERABLE", async () => {
    const h = openHost();
    await h.useDiskAgents({
      "captain-agent": ["read_file", "run_subagent", "input_subagent"],
      "review-bot": ["read_file"],
    });
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call, "review-bot");

    h.emit(CAPTAIN, spawnCall("t1"));
    h.emit(CAPTAIN, subagentPointer(CHILD));
    // Process output only — no DELIVERABLE: marker anywhere.
    h.emit(
      CAPTAIN,
      partial("looked around, found nothing conclusive", [CHILD]),
    );
    h.emit(CAPTAIN, receipt("subagent-t1", "completed", "t1"));
    await settle();

    const teams = (await call("GET", "/teams")).body.teams;
    const team = teams[teams.length - 1];
    expect(taskOf(team, "t1").status).toBe("failed");
    expect(taskOf(team, "t1").output).toContain("no DELIVERABLE");
    expect(taskOf(team, "t5").status).toBe("waiting_on_dependencies");
  });

  it("fails a restricted reviewer's task when it uses a write tool", async () => {
    const h = openHost();
    await h.useDiskAgents({
      "captain-agent": ["read_file", "run_subagent", "input_subagent"],
      "review-bot": ["read_file"],
    });
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call, "review-bot");

    h.emit(CAPTAIN, spawnCall("t1"));
    h.emit(CAPTAIN, subagentPointer(CHILD));
    h.emit(CAPTAIN, writeToolCall("write_file", [CHILD]));
    await settle();

    const teams = (await call("GET", "/teams")).body.teams;
    const team = teams[teams.length - 1];
    expect(taskOf(team, "t1").status).toBe("failed");
    expect(taskOf(team, "t1").output).toContain("permission breach");
    expect(memberOf(team, "analyst").status).toBe("failed");
    expect(team.feed.some((f: any) => f.kind === "permission_breach")).toBe(
      true,
    );
  });

  it("refuses an unknown reviewer agent id", async () => {
    const h = openHost();
    await h.useDiskAgents({
      "captain-agent": ["read_file", "run_subagent", "input_subagent"],
    });
    const call = open(h.host);
    const res = await call("POST", "/launch", {
      repoUrl: "https://github.com/owner/repo",
      reviewerAgentId: "no-such-agent",
    });
    expect(res.status).toBe(400);
  });

  it("requires a reviewer agent id and refuses a reviewer with write tools", async () => {
    const h = openHost();
    await h.useDiskAgents({
      "captain-agent": ["read_file", "run_subagent", "input_subagent"],
      "review-bot": ["read_file", "edit_file"],
    });
    const call = open(h.host);

    const missing = await call("POST", "/launch", {
      repoUrl: "https://github.com/owner/repo",
    });
    expect(missing.status).toBe(400);
    expect((missing.body as any).error).toContain("required");

    const writable = await call("POST", "/launch", {
      repoUrl: "https://github.com/owner/repo",
      reviewerAgentId: "review-bot",
    });
    expect(writable.status).toBe(400);
    expect((writable.body as any).error).toContain("edit_file");
    expect(h.runs).toHaveLength(0); // nothing was ever dispatched
  });

  it("fails closed when the guard hook cannot be installed on disk", async () => {
    const h = openHost();
    await h.useDiskAgents(null); // no data root: the package cannot land
    const call = open(h.host);
    const res = await call("POST", "/launch", {
      repoUrl: "https://github.com/owner/repo",
      reviewerAgentId: "review-bot",
    });
    expect(res.status).toBe(400);
    expect((res.body as any).error).toContain(
      "cannot install the spawn guard hook",
    );
    expect(h.runs).toHaveLength(0);
  });

  it("fails closed when the captain agent has hooks disabled", async () => {
    const { saved, parser } = await pinParser();
    process.env.PENGUIN_CORE = parser;
    try {
      const h = openHost();
      await h.useDiskAgents({
        "captain-agent": ["read_file", "run_subagent", "input_subagent"],
        "review-bot": ["read_file"],
      });
      // hooks.enabled=false: the harness would skip every hook package, so the
      // guard could never load even though its files are in place.
      const cfg = path.join(
        h.diskAgentsDir()!,
        "default_project",
        "agents",
        "captain-agent",
        "agent_state",
        "system_config.yaml",
      );
      await fs.writeFile(
        cfg,
        (await fs.readFile(cfg, "utf8")).replace(
          /^tools:/m,
          "hooks:\n  enabled: false\ntools:",
        ),
      );
      h.setStatus(CAPTAIN, "running");
      const call = open(h.host);
      const res = await call("POST", "/launch", {
        repoUrl: "https://github.com/owner/repo",
        reviewerAgentId: "review-bot",
      });
      expect(res.status).toBe(400);
      expect((res.body as any).error).toContain("hooks disabled");
      expect(h.runs).toHaveLength(0);
    } finally {
      if (saved === undefined) delete process.env.PENGUIN_CORE;
      else process.env.PENGUIN_CORE = saved;
    }
  });

  it("refuses a captain without a delegation tool", async () => {
    const h = openHost();
    await h.useDiskAgents({
      "captain-agent": ["read_file"],
      "review-bot": ["read_file"],
    });
    const call = open(h.host);
    const res = await call("POST", "/launch", {
      repoUrl: "https://github.com/owner/repo",
      reviewerAgentId: "review-bot",
    });
    expect(res.status).toBe(400);
    expect((res.body as any).error).toContain("delegation");
    expect(h.runs).toHaveLength(0);
  });

  it("fails a spawn that omits or misuses the verified reviewer agent", async () => {
    const h = openHost();
    await h.useDiskAgents({
      "captain-agent": ["read_file", "run_subagent", "input_subagent"],
      "review-bot": ["read_file"],
    });
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call, "review-bot");

    // No agent_id on the call: the harness would run the subagent as the
    // captain (write-capable). The spawn audit must fail the task instead.
    const noAgent = toolCall(
      JSON.stringify({
        description: "analyst",
        run_in_background: true,
        prompt: "TASK-ID: t1\nROLE: analyst\nSUBJECT: look at things",
      }),
    );
    h.emit(CAPTAIN, noAgent);
    await settle();

    let teams = (await call("GET", "/teams")).body.teams;
    let team = teams[teams.length - 1];
    expect(taskOf(team, "t1").status).toBe("failed");
    expect(taskOf(team, "t1").output).toContain("spawn audit");
    expect(team.phase).toBe("failed");
    expect(team.feed.some((f: any) => f.kind === "spawn_audit")).toBe(true);
    // Only the launch brief was ever dispatched; the audited spawn added none.
    expect(h.runs).toHaveLength(1);

    // A wrong agent_id is equally refused.
    const h2 = openHost();
    await h2.useDiskAgents({
      "captain-agent": ["read_file", "run_subagent", "input_subagent"],
      "review-bot": ["read_file"],
    });
    h2.setStatus(CAPTAIN, "running");
    const call2 = open(h2.host);
    await launch(call2, "review-bot");
    h2.emit(
      CAPTAIN,
      toolCall(
        JSON.stringify({
          description: "analyst",
          run_in_background: true,
          agent_id: "default_agent",
          prompt: "TASK-ID: t1\nROLE: analyst\nSUBJECT: look at things",
        }),
      ),
    );
    await settle();
    teams = (await call2("GET", "/teams")).body.teams;
    team = teams[teams.length - 1];
    expect(taskOf(team, "t1").status).toBe("failed");
    expect(taskOf(team, "t1").output).toContain("spawn audit");
  });

  it("times a run out while the summary gate is queued but never started", async () => {
    process.env.TEAMS_BOARD_RUN_DEADLINE_MS = "700";
    process.env.TEAMS_BOARD_POLL_TICK_MS = "50";
    try {
      const h = openHost();
      await h.useDiskAgents({
        "captain-agent": ["read_file", "run_subagent", "input_subagent"],
        "review-bot": ["read_file"],
      });
      h.setStatus(CAPTAIN, "running");
      const call = open(h.host);
      await launch(call, "review-bot");

      for (const tid of ["t1", "t2", "t3", "t4"]) {
        h.emit(CAPTAIN, spawnCall(tid));
        h.emit(CAPTAIN, subagentPointer(`session-child-${tid}`));
        h.emit(
          CAPTAIN,
          partial(`DELIVERABLE: the ${tid} report`, [`session-child-${tid}`]),
        );
        h.emit(CAPTAIN, receipt(`subagent-${tid}`, "completed", tid));
      }
      await settle();

      let teams = (await call("GET", "/teams")).body.teams;
      let team = teams[teams.length - 1];
      expect(taskOf(team, "t5").status).toBe("claimed"); // gate queued, t5 not started

      // The captain never acts on the queued gate. The watchdog must give up
      // waiting instead of hanging behind the gate-in-flight branch.
      await new Promise((r) => setTimeout(r, 1200));

      teams = (await call("GET", "/teams")).body.teams;
      team = teams[teams.length - 1];
      expect(team.phase).toBe("failed");
      expect(team.feed.some((f: any) => f.kind === "run_timeout")).toBe(true);
    } finally {
      delete process.env.TEAMS_BOARD_RUN_DEADLINE_MS;
      delete process.env.TEAMS_BOARD_POLL_TICK_MS;
    }
  });

  it("does not dispatch t5 for a late receipt after the run timed out", async () => {
    process.env.TEAMS_BOARD_RUN_DEADLINE_MS = "300";
    process.env.TEAMS_BOARD_POLL_TICK_MS = "50";
    try {
      const h = openHost();
      await h.useDiskAgents({
        "captain-agent": ["read_file", "run_subagent", "input_subagent"],
        "review-bot": ["read_file"],
      });
      h.setStatus(CAPTAIN, "running");
      const call = open(h.host);
      await launch(call, "review-bot");

      for (const tid of ["t1", "t2", "t3", "t4"]) {
        h.emit(CAPTAIN, spawnCall(tid));
        h.emit(CAPTAIN, subagentPointer(`session-child-${tid}`));
        if (tid !== "t4") {
          h.emit(
            CAPTAIN,
            partial(`DELIVERABLE: the ${tid} report`, [`session-child-${tid}`]),
          );
          h.emit(CAPTAIN, receipt(`subagent-${tid}`, "completed", tid));
        }
      }
      await settle();
      await new Promise((r) => setTimeout(r, 600)); // watchdog gives up

      let teams = (await call("GET", "/teams")).body.teams;
      let team = teams[teams.length - 1];
      expect(team.phase).toBe("failed");

      // t4's receipt arrives after the timeout. The board still records the
      // report (statuses and deliverables update), but the gate must NOT
      // dispatch t5 for a run that already ended.
      h.emit(
        CAPTAIN,
        partial("DELIVERABLE: the t4 report", ["session-child-t4"]),
      );
      h.emit(CAPTAIN, receipt("subagent-t4", "completed", "t4"));
      await settle();

      teams = (await call("GET", "/teams")).body.teams;
      team = teams[teams.length - 1];
      expect(taskOf(team, "t4").deliverable).toContain("the t4 report");
      expect(taskOf(team, "t5").status).not.toBe("claimed");
      expect(taskOf(team, "t5").status).not.toBe("in_progress");
      expect(h.runs).toHaveLength(1); // only the launch brief was ever dispatched
      expect(team.feed.some((f: any) => f.kind === "gate_open")).toBe(false);
    } finally {
      delete process.env.TEAMS_BOARD_RUN_DEADLINE_MS;
      delete process.env.TEAMS_BOARD_POLL_TICK_MS;
    }
  });

  it("installs the static spawn guard before the captain session exists, enlists the run, and the script denies only violations", async () => {
    const h = openHost();
    await h.useDiskAgents({
      "captain-agent": ["read_file", "run_subagent", "input_subagent"],
      "review-bot": ["read_file"],
    });
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call, "review-bot");

    const dir = path.join(
      h.diskAgentsDir()!,
      "default_project",
      "agents",
      "captain-agent",
      "agent_state",
      "hooks",
      "agent-teams-board-spawn-guard",
    );
    const manifest = JSON.parse(
      await fs.readFile(path.join(dir, "hooks.json"), "utf8"),
    );
    expect(manifest.name).toBe("agent-teams-board-spawn-guard");
    expect(manifest.pre_tool_use).toEqual([
      { command: "guard.cjs", timeout: 5 },
    ]);

    // The launch enlisted this run: a per-session state file names the
    // verified reviewer for the captain session.
    const teams0 = (await call("GET", "/teams")).body.teams;
    const team0 = teams0[teams0.length - 1];
    const sid = team0.captainSessionId;
    const enlisted = JSON.parse(
      await fs.readFile(path.join(dir, "runs", `${sid}.json`), "utf8"),
    );
    expect(enlisted.reviewerAgentId).toBe("review-bot");

    // The script actually runs. Verdict policy: only a violating run_subagent
    // from the enlisted captain session gets a deny; everything else exits
    // silently (empty stdout = no verdict, so the host's normal approval
    // flow and later hooks stay in charge).
    const { execFileSync } = await import("node:child_process");
    const scriptPath = path.join(dir, "guard.cjs");
    const ask = (payload: unknown): string =>
      (
        execFileSync("node", [scriptPath], {
          input: JSON.stringify(payload),
        }) as unknown as Buffer
      ).toString();

    // Violating: omits agent_id (would inherit the captain toolset) -> deny.
    const omitted = JSON.parse(
      ask({
        session_id: sid,
        tool_name: "run_subagent",
        arguments: JSON.stringify({ prompt: "x" }),
      }) || "{}",
    );
    expect(omitted.decision).toBe("deny");
    expect(omitted.reason).toContain("review-bot");

    // Violating: a different agent -> deny.
    const otherAgent = JSON.parse(
      ask({
        session_id: sid,
        tool_name: "run_subagent",
        arguments: JSON.stringify({ agent_id: "default_agent", prompt: "x" }),
      }) || "{}",
    );
    expect(otherAgent.decision).toBe("deny");

    // Correct spawn: silent (no verdict -> normal approval flow proceeds).
    expect(
      ask({
        session_id: sid,
        tool_name: "run_subagent",
        arguments: JSON.stringify({ agent_id: "review-bot", prompt: "x" }),
      }),
    ).toBe("");

    // Other tools and sessions of the same agent: silent.
    expect(
      ask({ session_id: sid, tool_name: "read_file", arguments: "{}" }),
    ).toBe("");
    expect(
      ask({
        session_id: "session-someone-else",
        tool_name: "run_subagent",
        arguments: JSON.stringify({ prompt: "x" }),
      }),
    ).toBe("");

    // A second run of the same captain gets its own state file; the first
    // run's guard stays intact (no overwrite of a live run's enlistment).
    await launch(call, "review-bot");
    const teams = (await call("GET", "/teams")).body.teams;
    const sid2 = teams[teams.length - 1].captainSessionId;
    expect(sid2).not.toBe(sid);
    expect(
      JSON.parse(
        await fs.readFile(path.join(dir, "runs", `${sid2}.json`), "utf8"),
      ).reviewerAgentId,
    ).toBe("review-bot");
    expect(
      JSON.parse(
        await fs.readFile(path.join(dir, "runs", `${sid}.json`), "utf8"),
      ).reviewerAgentId,
    ).toBe("review-bot");

    // The launch feed records the guard activation.
    const team = teams[teams.length - 1];
    expect(team.feed.some((f: any) => f.kind === "guard_hook")).toBe(true);
  });

  it("survives concurrent persist bursts without losing rows", async () => {
    const h = openHost({ rejectSetStateOnce: true });
    await h.useDiskAgents({
      "captain-agent": ["read_file", "run_subagent", "input_subagent"],
      "review-bot": ["read_file"],
    });
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call, "review-bot");

    // Interleave spawns and output across members while one write is
    // rejected: every later write must carry the full live board.
    for (const tid of ["t1", "t2", "t3", "t4"]) {
      h.emit(CAPTAIN, spawnCall(tid));
      h.emit(CAPTAIN, subagentPointer(`session-child-${tid}`));
    }
    for (const tid of ["t1", "t2", "t3", "t4"]) {
      h.emit(
        CAPTAIN,
        partial(`DELIVERABLE: the ${tid} report`, [`session-child-${tid}`]),
      );
      h.emit(CAPTAIN, receipt(`subagent-${tid}`, "completed", tid));
    }
    await new Promise((r) => setTimeout(r, 800));

    const teams = (await call("GET", "/teams")).body.teams;
    const team = teams[teams.length - 1];
    expect(team.tasks).toHaveLength(5);
    expect(taskOf(team, "t4").deliverable).toContain("the t4 report");
    for (const tid of ["t1", "t2", "t3", "t4"]) {
      expect(taskOf(team, tid).status).toBe("completed");
    }
    // The rejected write did not take the board down; later writes landed.
    expect(h.setStateCalls()).toBeGreaterThanOrEqual(2);
  });

  it("guard precheck reuses the host's own config parser (loadAgentState)", async () => {
    // The precheck must not parse anything itself: it asks the host. The
    // expected verdict below is not hand-written — each fixture is fed to
    // the host's real loadAgentState (the function assembleContext runs)
    // and the launch is asserted to agree with the host's own decision.
    // Fixtures H/I are shapes where the round-6 self-written YAML-subset
    // parser disagreed with the host (space-suffixed keys, 4-space indent);
    // D/E/F are configs the host rejects outright (launch cannot even
    // create a session, so the precheck's refusal is only backup).
    const cases: Array<{
      label: string;
      /** yaml injected right after `version: 1` */
      block: string;
      /** launch must be refused (hooks would never load) */
      disabled: boolean;
    }> = [
      { label: "A block", block: "hooks:\n  enabled: false", disabled: true },
      {
        label: "B single-line flow",
        block: "hooks: {enabled: false}",
        disabled: true,
      },
      {
        label: "H space-suffixed key",
        block: "hooks : \n  enabled: false",
        disabled: true,
      },
      {
        label: "L four-space indent",
        block: "hooks:\n    enabled: false",
        disabled: true,
      },
      {
        label: "J literal block in system_prompt",
        block: "system_prompt: |\n  hooks:\n    enabled: false",
        disabled: false,
      },
      {
        label: "C quoted false",
        block: 'hooks:\n  enabled: "false"',
        disabled: false,
      },
      { label: "true", block: "hooks:\n  enabled: true", disabled: false },
      { label: "null value", block: "hooks:", disabled: false },
      { label: "absent", block: "", disabled: false },
    ];
    const { saved, parser, real } = await pinParser();
    process.env.PENGUIN_CORE = parser;
    try {
      const core = (await import(/* @vite-ignore */ parser)) as unknown as {
        loadAgentState: (o: {
          root: string;
          agentId: string;
        }) => Promise<{ systemConfig: Record<string, unknown> }>;
        agentStateDir: (root: string, project: string, agent: string) => string;
        systemConfigPath: (
          root: string,
          project: string,
          agent: string,
        ) => string;
      };
      for (const c of cases) {
        // What does the HOST decide for this exact config?
        const probeHome = await fs.mkdtemp(path.join(os.tmpdir(), "atb-yaml-"));
        const stateDir = core.agentStateDir(
          probeHome,
          "default_project",
          "probe",
        );
        await fs.mkdir(stateDir, { recursive: true });
        // The full config mirrors what the harness reads for BOTH decisions:
        // the permission precheck's tools list and the hooks section under
        // test. The fixture goes in before the tools block, where a user
        // editing hooks would put it. A fixture that already opens with its
        // own `system_prompt:` (the literal-block case) replaces the default
        // one instead of appending a duplicate key.
        const blockBody = c.block.startsWith("system_prompt:")
          ? ""
          : "system_prompt: probe\n";
        const full =
          `version: 1\n${c.block ? c.block + "\n" : ""}` +
          blockBody +
          "tools:\n  builtin:\n    - name: read_file\n    - name: run_subagent\n    - name: input_subagent\n";
        await fs.writeFile(
          core.systemConfigPath(probeHome, "default_project", "probe"),
          full,
        );
        let hostDisabled: boolean;
        try {
          const st = await core.loadAgentState({
            root: probeHome,
            agentId: "probe",
          });
          const h = st.systemConfig.hooks;
          hostDisabled =
            h !== null &&
            typeof h === "object" &&
            (h as Record<string, unknown>).enabled === false;
        } catch {
          hostDisabled = false; // a config the host cannot load: no session anyway
        }
        expect(hostDisabled, c.label).toBe(c.disabled);

        const h = openHost();
        await h.useDiskAgents({
          "captain-agent": ["read_file", "run_subagent", "input_subagent"],
          "review-bot": ["read_file"],
        });
        const agentState = path.join(
          h.diskAgentsDir()!,
          "default_project",
          "agents",
          "captain-agent",
          "agent_state",
        );
        const cfg = path.join(agentState, "system_config.yaml");
        await fs.writeFile(cfg, full);
        // Keep the materialized HOME mirror in sync (the resolver's fallback).
        const mirror = path.join(
          process.env.PENGUIN_HOME!,
          ".penguin",
          "data",
          "default_project",
          "agents",
          "captain-agent",
          "agent_state",
          "system_config.yaml",
        );
        await fs.writeFile(mirror, full);

        const call = open(h.host);
        const res = await launch(call, "review-bot");
        if (c.disabled) {
          expect(res.status, c.label).toBe(400);
          expect((res.body as any).error, c.label).toContain("hooks disabled");
          expect(h.runs, c.label).toHaveLength(0);
        } else {
          expect(res.status, c.label).toBe(202);
        }
      }

      // Fail closed when an explicit PENGUIN_CORE override cannot be imported:
      // the precheck cannot verify anything through the host's own parser, so
      // the launch refuses. (On machines without any harness installation the
      // cases pin the repo's stub-core fixture through PENGUIN_CORE instead —
      // only a REFUSING explicit override lands in this branch.)
      const h = openHost();
      await h.useDiskAgents({
        "captain-agent": ["read_file", "run_subagent", "input_subagent"],
        "review-bot": ["read_file"],
      });
      const saved = process.env.PENGUIN_CORE;
      process.env.PENGUIN_CORE = "/nonexistent/penguin-core.js";
      try {
        const call = open(h.host);
        const res = await launch(call, "review-bot");
        expect(res.status).toBe(400);
        expect((res.body as any).error).toContain("refusing to launch");
        expect(h.runs).toHaveLength(0);
      } finally {
        if (saved === undefined) delete process.env.PENGUIN_CORE;
        else process.env.PENGUIN_CORE = saved;
      }

      // Fail closed on an unreadable config: the host's loadAgentState throws
      // (no session could be created anyway) and the precheck refuses first.
      const h2 = openHost();
      await h2.useDiskAgents({
        "captain-agent": ["read_file", "run_subagent", "input_subagent"],
        "review-bot": ["read_file"],
      });
      const agentState2 = path.join(
        h2.diskAgentsDir()!,
        "default_project",
        "agents",
        "captain-agent",
        "agent_state",
      );
      await fs.rm(path.join(agentState2, "system_config.yaml"), {
        recursive: true,
        force: true,
      });
      const mirror2 = path.join(
        process.env.PENGUIN_HOME!,
        ".penguin",
        "data",
        "default_project",
        "agents",
        "captain-agent",
        "agent_state",
        "system_config.yaml",
      );
      await fs
        .rm(mirror2, { recursive: true, force: true })
        .catch(() => undefined);
      const call2 = open(h2.host);
      const res2 = await launch(call2, "review-bot");
      // Fail closed: with the config gone the launch cannot verify anything.
      // The permission precheck (reading the same file) refuses first; the
      // guard precheck's own "cannot read" branch is defense in depth behind
      // it. Either way nothing is dispatched.
      expect(res2.status).toBe(400);
      expect((res2.body as any).error).toContain("refusing to launch");
      expect(h2.runs).toHaveLength(0);
    } finally {
      if (saved === undefined) delete process.env.PENGUIN_CORE;
      else process.env.PENGUIN_CORE = saved;
    }
  });

  it("denies a violating run_subagent through the host's real hook execution chain", async (t) => {
    // Round-6 item 2: drive the guard through the harness's own hook
    // machinery — listInstalledHooks (the exact loader assembleContext uses)
    // -> scriptPreToolUseHook (spawns guard.cjs as a child process with the
    // real stdin protocol) -> runPreToolUseHooks (first verdict wins) —
    // mirroring run() at penguin-core 13651: a deny must surface as a hook
    // verdict that denies the tool call (no child session would be created),
    // and a correct spawn must yield NO verdict so the normal approval
    // callback runs.
    // Round-7 item 2: additionally prove the DENY at the host's execution
    // layer. runTurn (penguin-core 12363-12420) consults the pre-tool-use
    // hooks, and a deny verdict means it writes the rejection output and
    // NEVER calls executeOne — so the environment's executeTool is never
    // reached and the run_subagent tool (whose execute() spawns the child
    // session via runner.spawn) never runs. That whole decision chain —
    // hooks -> decision -> executeTool — is driven below through the real
    // host core with a scripted environment.
    // The host core is a runtime dependency of an installed penguin-cli, not
    // of this repo — locate it instead of hardcoding one machine's path.
    // CI checkouts (and any machine without the harness installed) skip:
    // the suite still covers the guard's verdicts through the harness's own
    // loaders in the static tests above; this case additionally proves the
    // REAL child-process execution chain wherever the host exists.
    const { saved, parser } = await pinParser();
    process.env.PENGUIN_CORE = parser;
    try {
      const core = (await import(/* @vite-ignore */ parser)) as unknown as {
        listInstalledHooks: (
          root: string,
          projectId: string,
          agentId: string,
        ) => Promise<
          Array<{
            name: string;
            dir: string;
            pre_tool_use: Array<{ command: string; timeout?: number }>;
          }>
        >;
        runPreToolUseHooks: (
          hooks: Array<{ name: string; run: (i: unknown) => Promise<unknown> }>,
          input: Record<string, unknown>,
        ) => Promise<{
          decision: string | null;
          name?: string;
          reason?: string;
          events: unknown[];
        }>;
        scriptPreToolUseHook: (
          name: string,
          dir: string,
          command: string,
          opts: { timeoutS: number },
        ) => { name: string; run: (i: unknown) => Promise<unknown> };
        Session: new (config: {
          meta: { session_id: string; workspace: string };
          environment: unknown;
          hooks: { preToolUse: unknown[] };
          bootstrap: () => Promise<{ llm: unknown }>;
        }) => {
          run: (
            input: Array<Record<string, unknown>>,
            opts?: { approve?: () => Promise<string> },
          ) => AsyncGenerator<{ payload?: { type?: string; output?: string } }>;
        };
      };
      if (typeof core.Session !== "function") {
        // Pinned parser is the CI stub fixture: it covers the config-parse
        // layer but cannot drive the host's Session execution chain.
        console.log(
          "pinned parser has no host Session (CI stub); skipping real-chain case",
        );
        t.skip();
      }
      const { listInstalledHooks, runPreToolUseHooks, scriptPreToolUseHook } =
        core;

      const h = openHost();
      await h.useDiskAgents({
        "captain-agent": ["read_file", "run_subagent", "input_subagent"],
        "review-bot": ["read_file"],
      });
      h.setStatus(CAPTAIN, "running");
      const call = open(h.host);
      await launch(call, "review-bot");

      const root = h.diskAgentsDir()!;
      const captainSessionId = (
        (await call("GET", "/teams")).body.teams.at(-1) as any
      ).captainSessionId;
      const hooked = await listInstalledHooks(
        root,
        "default_project",
        "captain-agent",
      );
      expect(hooked).toHaveLength(1);
      expect(hooked[0].name).toBe("agent-teams-board-spawn-guard");

      // The loader's own command objects drive scriptPreToolUseHook exactly as
      // the host does (commands are path-safe relative names).
      const chain = hooked[0].pre_tool_use.map((cmd) =>
        scriptPreToolUseHook(hooked[0].name, hooked[0].dir, cmd.command, {
          timeoutS: cmd.timeout ?? 5,
        }),
      );
      const verdict = async (args: Record<string, unknown>) =>
        runPreToolUseHooks(chain, {
          sessionId: captainSessionId,
          toolName: "run_subagent",
          toolCallId: "call-real-chain",
          argumentsJson: JSON.stringify(args),
        });

      // Violating (wrong agent): deny verdict with the hook's reason —
      // penguin-core maps this to a rejected tool call; executeOne (and with
      // it the child session creation) is never reached.
      const denied = await verdict({ agent_id: "default_agent", prompt: "x" });
      expect(denied.decision).toBe("deny");
      expect(denied.reason).toContain("review-bot");

      // Violating (omitted agent_id): deny as well.
      const deniedOmitted = await verdict({ prompt: "x" });
      expect(deniedOmitted.decision).toBe("deny");

      // Correct spawn: no verdict — the host proceeds to its approve callback,
      // i.e. the normal approval flow stays in charge.
      const passed = await verdict({
        agent_id: "review-bot",
        prompt: "TASK-ID: t1\nROLE: analyst\nSUBJECT: ok",
      });
      // The host keeps its approve callback (decision null). runPreToolUseHooks
      // skips a silent script result entirely — no hook event is recorded, so
      // the trace shows a plain approval, not a hook override.
      expect(passed.decision).toBe(null);
      expect(passed.events).toHaveLength(0);

      // The plugin board itself was never affected: the run is still live and
      // no audit failure was recorded (the hook denied before execution).
      const team = (await call("GET", "/teams")).body.teams.at(-1) as any;
      expect(team.phase).toBe("running");
      expect(team.feed.some((f: any) => f.kind === "spawn_audit")).toBe(false);

      // --- Round-7 item 2: the deny at the HOST's execution layer ------------
      // Drive the real Session.run decision chain: hooks -> runTurn decision
      // -> executeTool. A scripted environment records every execution
      // request; a child-session spawn would show up as one for
      // run_subagent. The guard package and its enlistment file are already
      // on disk for this captain session (the launch above installed them).
      const { Session: HostSession } = core;

      /**
       * Environment double: records executions, returns a canned output. The
       * real run_subagent tool would spawn the child session inside
       * executeTool — so "executeTool never called" IS "no child session".
       */
      const executed: string[] = [];
      const scriptedEnv = {
        async *executeTool(req: {
          toolCall: {
            payload: { name: string; tool_call_id: string; arguments: string };
          };
        }) {
          executed.push(req.toolCall.payload.name);
          yield {
            type: "model_msg",
            payload: {
              type: "tool_call_output",
              tool_call_id: req.toolCall.payload.tool_call_id,
              output: "executed",
            },
          };
        },
      };

      const hookChain = (
        await listInstalledHooks(root, "default_project", "captain-agent")
      ).map((h0) =>
        h0.pre_tool_use.map((cmd) =>
          scriptPreToolUseHook(h0.name, h0.dir, cmd.command, {
            timeoutS: cmd.timeout ?? 5,
          }),
        ),
      );

      const newSession = (turns: Array<Record<string, unknown>>) =>
        new HostSession({
          meta: { session_id: captainSessionId, workspace: "/tmp" },
          environment: scriptedEnv,
          hooks: { preToolUse: hookChain[0] ?? [] },
          bootstrap: async () => ({
            llm: {
              async *streamGenerate() {
                const turn = turns.shift();
                if (turn) yield turn;
                return { status: "completed" };
              },
            },
          }),
        });

      const runAll = async (
        session: ReturnType<typeof newSession>,
        approve?: () => Promise<string>,
      ) => {
        let lastOutput = "";
        for await (const msg of session.run(
          [
            {
              type: "model_msg",
              payload: { type: "text", role: "user", text: "go" },
            },
          ],
          approve ? { approve } : undefined,
        )) {
          const p = (msg as { payload?: { type?: string; output?: string } })
            .payload;
          if (p?.type === "tool_call_output" && typeof p.output === "string")
            lastOutput = p.output;
        }
        return lastOutput;
      };

      // A violating spawn: the host must refuse it at the execution layer —
      // the tool is NEVER executed (so no child session could be created),
      // and the rejection output carries the guard's reason.
      executed.length = 0;
      const violating = newSession([
        {
          type: "model_msg",
          payload: {
            type: "tool_call",
            tool_call_id: "call-violating",
            name: "run_subagent",
            arguments: JSON.stringify({
              agent_id: "default_agent",
              prompt: "x",
            }),
          },
        },
      ]);
      const denialText = await runAll(violating, async () => "allow");
      expect(executed).toHaveLength(0);
      expect(denialText).toContain("denied by");
      expect(denialText).toContain("review-bot");

      // A compliant spawn: no hook verdict -> the approve callback decides.
      // Approving puts the tool through to executeTool (here a scripted
      // environment, so no real child session is created — the assertion is
      // that the execution LAYER is reached, which is where the real spawn
      // would happen; the same hook chain let this spawn through above via
      // runPreToolUseHooks, and it must stay silent here too).
      executed.length = 0;
      const compliant = newSession([
        {
          type: "model_msg",
          payload: {
            type: "tool_call",
            tool_call_id: "call-compliant",
            name: "run_subagent",
            arguments: JSON.stringify({
              agent_id: "review-bot",
              prompt: "TASK-ID: t1\nROLE: analyst\nSUBJECT: ok",
            }),
          },
        },
      ]);
      await runAll(compliant, async () => "allow");
      expect(executed).toEqual(["run_subagent"]);
    } finally {
      if (saved === undefined) delete process.env.PENGUIN_CORE;
      else process.env.PENGUIN_CORE = saved;
    }
  });

  it("refuses to launch when the host's config parser cannot be located", async () => {
    // Round-8: /launch must FAIL CLOSED when it cannot resolve the host's
    // own parser — never silently skip the hooks-disabled verification.
    // Resolution order is PENGUIN_CORE -> anchors derived from the running
    // process (argv[1]/execPath walked up to node_modules) -> fixed
    // fallback paths. This case fakes the anchors to an empty stub tree and
    // clears PENGUIN_CORE, so only the fixed fallbacks remain; on machines
    // where a real core IS installed there the state cannot be simulated
    // without unmounting the host's own files, so the case runs on checkouts
    // without a harness installation (CI) only.
    const realCoreInstalled = [
      "/usr/local/lib/node_modules/@prismshadow/penguin-cli/node_modules/@prismshadow/penguin-core/dist/index.js",
      "/usr/local/lib/node_modules/@prismshadow/penguin-core/dist/index.js",
    ].some((p) => existsSync(p));
    if (realCoreInstalled) {
      console.log(
        "host penguin-core installed; cannot simulate an unresolvable parser; skipping refuse-to-locate case",
      );
      return;
    }
    const savedCli = process.argv[1];
    const savedExec = process.execPath;
    const savedCore = process.env.PENGUIN_CORE;
    delete process.env.PENGUIN_CORE;
    try {
      const root = await fs.mkdtemp(path.join(os.tmpdir(), "atb-anchor-"));
      await buildStubCli(root);
      process.argv[1] = path.join(root, "dist", "penguin.js");
      process.execPath = path.join(root, "node");
      const h = openHost();
      await h.useDiskAgents({
        "captain-agent": ["read_file", "run_subagent", "input_subagent"],
        "review-bot": ["read_file"],
      });
      const call = open(h.host);
      const res = await launch(call, "review-bot");
      expect(res.status).toBe(400);
      expect((res.body as any).error).toContain(
        "cannot locate the host's config parser",
      );
      expect(h.runs).toHaveLength(0);
    } finally {
      if (savedCore === undefined) delete process.env.PENGUIN_CORE;
      else process.env.PENGUIN_CORE = savedCore;
      process.argv[1] = savedCli as string;
      process.execPath = savedExec;
    }
  });
});
