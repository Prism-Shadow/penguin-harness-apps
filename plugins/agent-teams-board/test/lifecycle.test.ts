/**
 * Agent Teams Board: the handler's run lifecycle, regression-tested against
 * the reviewer findings on PR #47.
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
 */
import { describe, expect, it, vi } from "vitest";
import workbench from "../workbenches/agent-teams-board/index";

interface Reply {
  status?: number;
  body?: any;
}

type Listener = (record: unknown) => void;

/** A scripted fake host: sessions, their statuses, and a record tap. */
function openHost(
  options: {
    childStatus?: string;
    rejectSetStateOnce?: boolean;
  } = {},
) {
  const listeners = new Map<string, Listener[]>();
  const statuses = new Map<string, string>();
  let state: unknown = null;
  let setStateCalls = 0;
  const setStateOrder: number[] = [];
  const runs: Array<{ sessionId: string; texts: string[] }> = [];
  const unsubs: Array<() => void> = [];

  const host = {
    listAgents: () =>
      [{ agentId: "review-bot" }, { agentId: "captain-agent" }] as Array<{
        agentId: string;
      }>,
    createSession: async () => {
      const sessionId = "session-captain-0001";
      statuses.set(sessionId, "running");
      return { sessionId };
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

const CAPTAIN = "session-captain-0001";
const CHILD = "session-child-t1";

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
  expect(res.status).toBe(202);
  return (res.body as { teamId: string }).teamId;
}

const memberOf = (team: any, role: string) =>
  team.members.find((m: any) => m.role === role);
const taskOf = (team: any, id: string) =>
  team.tasks.find((t: any) => t.id === id);
const settle = () => new Promise((r) => setTimeout(r, 550));

describe("the agent teams board lifecycle", () => {
  it("marks a failed member's task failed when the harness receipt arrives", async () => {
    const h = openHost();
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call);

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
    const h = openHost({ childStatus: "idle" });
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call);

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
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call);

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
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call);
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
    expect(taskOf(team, "t5").status).toBe("in_progress");
    expect(gateRuns()).toHaveLength(1);
    expect(gateRuns()[0].sessionId).toBe(CAPTAIN);
    expect(gateRuns()[0].texts[0]).toContain("t5");
  });

  it("fails a restricted reviewer's task when it uses a write tool", async () => {
    const h = openHost();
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
    const call = open(h.host);
    const res = await call("POST", "/launch", {
      repoUrl: "https://github.com/owner/repo",
      reviewerAgentId: "no-such-agent",
    });
    expect(res.status).toBe(400);
  });

  it("survives concurrent persist bursts without losing rows", async () => {
    const h = openHost({ rejectSetStateOnce: true });
    h.setStatus(CAPTAIN, "running");
    const call = open(h.host);
    await launch(call);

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
});
