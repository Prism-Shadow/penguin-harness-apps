/// <reference path="./node-builtins.d.ts" />
import type {
  WorkbenchHost,
  WorkbenchPackage,
  WorkbenchRecord,
  WorkbenchResponse,
} from "@prismshadow/penguin-server/plugin";

// ---------------------------------------------------------------------------
// Agent Teams Board — backend.
//
// Every piece of state shown on the board is derived from real harness
// records: the captain session's AMSP stream (run_subagent tool calls,
// subagent session payloads, partial text, task lifecycle) captured live via
// host.subscribe() while the review run is executing, then persisted through
// host.setState() as the workbench's own state.json. There are no timers that
// fake progress and no canned data: if nothing ran, the board is empty.
//
// Data shapes follow the AgentTeams team.json idea (captain + members +
// dependency-ordered tasks) so the UI can render a faithful DAG.
// ---------------------------------------------------------------------------

type TaskStatus =
  | "pending"
  | "claimed"
  | "in_progress"
  | "waiting_on_dependencies"
  | "completed"
  | "failed"
  | "cancelled";

type Member = {
  id: string; // child session id; "pending-N" until the harness reports it
  name: string;
  role: string;
  status: "idle" | "working" | "removed";
  joinedAt: string;
  lastActiveAt: string | null;
  output: string | null; // text streamed back from this member's session
};

type Task = {
  id: string; // t1, t2, ...
  subject: string;
  description: string;
  status: TaskStatus;
  assignee: string | null; // member id
  dependencies: string[]; // task ids that must complete first
  output: string | null;
  deliverable: string | null; // text after the DELIVERABLE: marker
  kind: "parallel" | "summary";
  createdAt: string;
  updatedAt: string;
};

type FeedItem = {
  at: string;
  member: string; // member id or "captain"
  kind: string; // record type / tool name
  summary: string;
};

type Team = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  phase: "running" | "done" | "failed";
  repoUrl: string;
  captainSessionId: string;
  members: Member[];
  tasks: Task[];
  feed: FeedItem[];
};

type BoardState = { teams?: Team[] };

const FEED_LIMIT = 200;
const MEMBER_OUTPUT_LIMIT = 40_000;
const DELIVERABLE_MARKER = "DELIVERABLE:";

const now = () => new Date().toISOString();
const str = (v: unknown): string | null =>
  typeof v === "string" && v.length > 0 ? v : null;
const clip = (s: string, n: number): string =>
  s.length <= n ? s : s.slice(0, n - 1) + "…";
const oneLine = (s: string): string => s.replace(/\s+/g, " ").trim();

// --- run_subagent tool call parsing -----------------------------------------

type SpawnBrief = { taskId: string | null; role: string; subject: string };

function spawnBriefOf(record: WorkbenchRecord): SpawnBrief | null {
  if (record.payload?.type !== "tool_call") return null;
  if (record.origin && record.origin.length > 0) return null; // captain only
  const name = str(record.payload.tool) ?? str(record.payload.name);
  if (name !== "run_subagent") return null;
  // The harness streams tool arguments as a raw JSON string (the LLM's
  // original arguments text); tolerate object shapes defensively.
  const raw = record.payload.arguments ?? record.payload.args;
  let args: Record<string, unknown> | null = null;
  if (typeof raw === "string") {
    try {
      args = JSON.parse(raw) as Record<string, unknown>;
    } catch {
      return null;
    }
  } else if (raw && typeof raw === "object") {
    args = raw as Record<string, unknown>;
  }
  if (!args) return null;
  const prompt = str(args.prompt);
  if (!prompt) return null;
  const pick = (key: string): string | null => {
    const m = prompt.match(new RegExp(`^${key}\\s*[:：]\\s*(.+)$`, "mi"));
    return m ? m[1].trim() : null;
  };
  const taskId = pick("TASK-ID");
  const role = pick("ROLE") ?? "subagent";
  let subject = pick("SUBJECT") ?? pick("TASK") ?? "";
  if (!subject) {
    subject =
      prompt
        .split("\n")
        .map((l) => l.trim())
        .find((l) => l && !/^(TASK-ID|ROLE|DEPENDS-ON|SUBJECT)\b/i.test(l)) ??
      "";
  }
  return {
    taskId,
    role: oneLine(role).slice(0, 60),
    subject: clip(oneLine(subject) || "untitled task", 160),
  };
}

// --- module -----------------------------------------------------------------

export default {
  modules: {
    Workbench: {
      create({ use }) {
        const host: WorkbenchHost = use.host;
        const live = new Map<string, Team>();
        const unsubs = new Map<string, () => void>();
        let serial: Promise<unknown> = Promise.resolve();
        let pendingSeq = 0;

        const json = (body: unknown, status = 200): WorkbenchResponse => ({
          body,
          status,
        });

        // Trailing-debounce disk writes: record callbacks can fire many times
        // per second while four subagents stream in parallel, so coalesce
        // persist calls into one write per 400ms window (finalize forces an
        // immediate flush so the terminal state always lands on disk). The
        // platform persists the whole board via host.setState() (atomic
        // state.json write owned by the host), so writes here are strictly
        // read-modify-write over the current team list.
        const flushTimers = new Map<string, ReturnType<typeof setTimeout>>();
        const readBoard = async (): Promise<Team[]> => {
          try {
            const saved = (await host.getState()) as BoardState | null;
            return saved?.teams ?? [];
          } catch {
            return [];
          }
        };
        const writeBoard = async (teams: Team[]): Promise<void> => {
          try {
            await host.setState({ teams });
          } catch (err) {
            // A failed disk write must not break the run; the live copy stays.
            try {
              host.log(
                "agent-teams-board: persist failed: " +
                  (err instanceof Error ? err.message : String(err)),
              );
            } catch {
              // logging is best-effort
            }
          }
        };
        const writeNow = async (team: Team): Promise<void> => {
          const teams = await readBoard();
          const at = teams.findIndex((t) => t.id === team.id);
          if (at >= 0) teams[at] = team;
          else teams.push(team);
          teams.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
          await writeBoard(teams);
        };
        const persist = (team: Team): Promise<void> => {
          live.set(team.id, team);
          team.updatedAt = now();
          const id = team.id;
          return new Promise((resolve) => {
            const pending = flushTimers.get(id);
            if (pending) clearTimeout(pending);
            flushTimers.set(
              id,
              setTimeout(() => {
                flushTimers.delete(id);
                void writeNow(team).then(resolve);
              }, 400),
            );
          });
        };
        const flushNow = (team: Team): Promise<void> => {
          live.set(team.id, team);
          const id = team.id;
          const pending = flushTimers.get(id);
          if (pending) {
            clearTimeout(pending);
            flushTimers.delete(id);
          }
          return writeNow(team);
        };

        const readTeam = async (id: string): Promise<Team | null> => {
          const mem = live.get(id);
          if (mem) return mem;
          const teams = await readBoard();
          return teams.find((t) => t.id === id) ?? null;
        };

        const listTeams = async (): Promise<Team[]> => readBoard();

        // --- board state derivation ---------------------------------------

        const isDone = (team: Team, id: string): boolean =>
          team.tasks.find((x) => x.id === id)?.status === "completed";

        const blockedOf = (team: Team, task: Task): string[] =>
          task.dependencies.filter((d) => !isDone(team, d));

        // Recompute volatile statuses from member activity + dependencies.
        // Terminal statuses (completed/failed/cancelled) are never touched here.
        const recompute = (team: Team): void => {
          for (const task of team.tasks) {
            if (
              task.status === "completed" ||
              task.status === "failed" ||
              task.status === "cancelled"
            )
              continue;
            const blocked = blockedOf(team, task);
            const member = task.assignee
              ? team.members.find((m) => m.id === task.assignee)
              : undefined;
            let next: TaskStatus = task.status;
            if (blocked.length > 0) {
              next = "waiting_on_dependencies";
            } else if (member && member.status === "working") {
              next = "in_progress";
            } else if (member && (task.deliverable || member.output)) {
              next = "completed";
              task.output = task.deliverable ?? member.output;
            } else if (member) {
              next = "in_progress";
            } else if (task.status === "waiting_on_dependencies") {
              next = "pending";
            }
            if (next !== task.status) {
              task.status = next;
              task.updatedAt = now();
            }
          }
        };

        const feed = (
          team: Team,
          member: string,
          kind: string,
          summary: string,
        ): void => {
          team.feed.unshift({ at: now(), member, kind, summary });
          if (team.feed.length > FEED_LIMIT) team.feed.length = FEED_LIMIT;
        };

        const bindMember = (team: Team, pendingId: string, realId: string) => {
          const member = team.members.find((m) => m.id === pendingId);
          if (!member || member.id === realId) return;
          member.id = realId;
          for (const task of team.tasks) {
            if (task.assignee === pendingId) task.assignee = realId;
          }
          feed(team, realId, "session", `session bound: ${realId}`);
        };

        // The harness reports a child session pointer ("subagent" payload with
        // session_id) when it spawns the run; bind it in spawn order.
        const bindSubagent = (team: Team, sessionId: string) => {
          if (team.members.some((m) => m.id === sessionId)) return;
          const pending = team.members.find((m) => m.id.startsWith("pending-"));
          if (pending) bindMember(team, pending.id, sessionId);
        };

        const appendMemberText = (
          team: Team,
          memberId: string,
          text: string,
        ) => {
          const member = team.members.find((m) => m.id === memberId);
          if (!member || !text) return;
          member.lastActiveAt = now();
          member.output = clip(
            (member.output ?? "") + text,
            MEMBER_OUTPUT_LIMIT,
          );
        };

        const deliverableOf = (text: string | null): string | null => {
          if (!text) return null;
          const idx = text.lastIndexOf(DELIVERABLE_MARKER);
          return idx >= 0
            ? text.slice(idx + DELIVERABLE_MARKER.length).trim() || null
            : null;
        };

        // --- live capture ---------------------------------------------------

        const attach = (team: Team): (() => void) => {
          const teamId = team.id;
          const captainSessionId = team.captainSessionId;
          const unsub = host.subscribe(captainSessionId, (record) => {
            const team = live.get(teamId);
            if (!team) return;
            const type = str(record.payload?.type) ?? record.type;
            const origin = record.origin ?? [];
            const tail = origin.length
              ? origin[origin.length - 1]
              : team.captainSessionId;
            const isCaptain =
              origin.length === 0 || tail === team.captainSessionId;

            // 1) Captain declares and spawns a task via run_subagent.
            const brief = spawnBriefOf(record);
            if (brief) {
              const target = brief.taskId
                ? team.tasks.find((x) => x.id === brief.taskId)
                : undefined;
              let member: Member;
              // Reuse is only for explicitly removed members re-entering the
              // run; a live idle member must never be hijacked by a later
              // spawn (that would alias t5 onto a finished t1-t4 session and
              // defeat the dependency gate).
              const reused = team.members.find((m) => m.status === "removed");
              if (reused) {
                member = reused;
                member.status = "working";
              } else {
                member = {
                  id: `pending-${++pendingSeq}`,
                  name: brief.role,
                  role: brief.role,
                  status: "working",
                  joinedAt: now(),
                  lastActiveAt: null,
                  output: null,
                };
                team.members.push(member);
              }
              if (target) {
                target.assignee = member.id;
                if (brief.subject && brief.subject !== "untitled task") {
                  target.subject = brief.subject;
                }
                target.updatedAt = now();
              }
              feed(
                team,
                member.id,
                "run_subagent",
                `spawned ${brief.role}${target ? ` for ${target.id}` : ""}: ${target?.subject ?? brief.subject}`,
              );
              recompute(team);
              void persist(team);
              return;
            }

            // 2) Child session pointer from the harness.
            if (record.payload?.type === "subagent") {
              const sid = str(record.payload.session_id);
              if (sid) bindSubagent(team, sid);
              return;
            }

            // 3) Resolve the acting member for routed records.
            let actorId = isCaptain ? "captain" : tail;
            if (!isCaptain && !team.members.some((m) => m.id === tail)) {
              // Unknown child session: bind it to the oldest unbound member if
              // any, otherwise surface it verbatim in the feed.
              const pending = team.members.find((m) =>
                m.id.startsWith("pending-"),
              );
              if (pending) {
                bindMember(team, pending.id, tail);
                actorId = tail;
              }
            }

            // 4) Member output accumulation + deliverable extraction.
            if (actorId !== "captain") {
              const text =
                str(record.payload?.text) ?? str(record.payload?.delta);
              if (type === "partial_text" && text) {
                appendMemberText(team, actorId, text);
                const member = team.members.find((m) => m.id === actorId);
                const task = team.tasks.find((x) => x.assignee === actorId);
                if (member && task) {
                  const del = deliverableOf(member.output);
                  if (del && del !== task.deliverable) {
                    task.deliverable = del;
                    task.updatedAt = now();
                  }
                }
              }
              if (memberHasActivity(type)) {
                const member = team.members.find((m) => m.id === actorId);
                if (member) member.lastActiveAt = now();
              }
            }

            // 5) Activity feed: tool calls everywhere, captain narration,
            //    task lifecycle events.
            if (type === "tool_call") {
              const name =
                str(record.payload.tool) ?? str(record.payload.name) ?? "tool";
              let summary = "";
              try {
                summary = oneLine(
                  JSON.stringify(
                    record.payload.arguments ?? record.payload.args ?? {},
                  ),
                );
              } catch {
                summary = "";
              }
              feed(team, actorId, name, clip(summary, 140));
            } else if (type === "task_begin" || type === "task_end") {
              const label = oneLine(
                str(record.payload?.title) ?? str(record.payload?.text) ?? type,
              );
              feed(team, actorId, type, clip(label, 140));
            } else if (isCaptain && type === "partial_text") {
              const text =
                str(record.payload?.text) ?? str(record.payload?.delta);
              if (text && oneLine(text)) {
                feed(team, "captain", "message", clip(oneLine(text), 140));
              }
            }
            recompute(team);
            void persist(team);
          });
          return unsub;
        };

        const memberHasActivity = (type: string): boolean =>
          type === "partial_text" ||
          type === "tool_call" ||
          type === "task_begin" ||
          type === "task_end";

        // --- run lifecycle ---------------------------------------------------

        const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

        const finalize = async (
          team: Team,
          sessionStatus: string,
        ): Promise<void> => {
          for (const task of team.tasks) {
            if (
              task.status === "completed" ||
              task.status === "failed" ||
              task.status === "cancelled"
            )
              continue;
            const member = task.assignee
              ? team.members.find((m) => m.id === task.assignee)
              : undefined;
            const blocked = blockedOf(team, task);
            const text = task.deliverable ?? member?.output ?? null;
            // Only a completed captain session may bless captured text into a
            // completed task; a failed/cancelled session must never have its
            // leftover output counted as success (e.g. restored from disk).
            if (sessionStatus === "completed" && blocked.length === 0 && text) {
              task.status = "completed";
              task.output = text;
            } else if (blocked.length === 0 && !member) {
              task.status = "failed";
              task.output = "no subagent was assigned to this task";
            } else if (blocked.length === 0 && member && !text) {
              task.status = "failed";
              task.output = "no output was captured from this member";
            } else {
              // Upstream never completed: keep the dependency story visible.
              task.status = "failed";
              task.output =
                "blocked by unfinished dependencies: " + blocked.join(", ");
            }
            task.updatedAt = now();
          }
          for (const m of team.members) {
            if (m.status === "working") m.status = "idle";
          }
          recompute(team);
          team.phase = sessionStatus === "completed" ? "done" : "failed";
          feed(
            team,
            "captain",
            "run_end",
            `run ${team.phase}; tasks: ` +
              team.tasks.map((t) => `${t.id}=${t.status}`).join(", "),
          );
          await flushNow(team);
          const unsub = unsubs.get(team.id);
          if (unsub) {
            unsub();
            unsubs.delete(team.id);
          }
        };

        const waitFinished = async (teamId: string): Promise<void> => {
          const team = live.get(teamId);
          if (!team) return;
          const deadline = Date.now() + 2 * 60 * 60 * 1000;
          for (;;) {
            let res;
            try {
              res = await host.sessionResult(team.captainSessionId);
            } catch {
              await finalize(team, "failed");
              return;
            }
            if (res.status !== "running") {
              await finalize(team, res.status);
              return;
            }
            if (Date.now() > deadline) {
              // Watchdog only gives up WAITING: keep the subscription and the
              // live capture so a late real terminal state still lands on the
              // board; do not finalize (that would freeze task states and cut
              // the record stream while the captain may still be running).
              team.phase = "failed";
              feed(team, "captain", "run_timeout", "gave up after 2h");
              void flushNow(team);
              return;
            }
            await sleep(2000);
          }
        };

        // --- the review plan (four parallel + one gated summary) -------------

        const brief = (repoUrl: string): string =>
          [
            "You are the captain of an AgentTeams-style repository review.",
            "Repository to review: " + repoUrl,
            "",
            "Delegate ALL analysis to subagents with the run_subagent tool (depth 1).",
            "Never analyze the repository in your own session.",
            "",
            "Spawn five subagents. Each run_subagent call MUST use arguments of exactly this shape:",
            '  {"description": "<role>", "run_in_background": true, "prompt": "TASK-ID: tN\\nROLE: <role>\\nSUBJECT: <one line>\\n\\n<full brief>"}',
            "",
            "The five tasks:",
            "- t1 ROLE feature-analyst: summarize the repository's main features and user workflows.",
            "- t2 ROLE bug-analyst: list concrete bugs or fragile code paths.",
            "- t3 ROLE security-reviewer: list security risks and unsafe patterns.",
            "- t4 ROLE performance-reviewer: list performance risks and hot paths.",
            "- t5 ROLE captain-summary, DEPENDS-ON t1,t2,t3,t4: cross-check the four reports, mark",
            "  agreements and contradictions, and produce the final review summary.",
            "  t5 MUST NOT be spawned until the reports of t1, t2, t3 and t4 have ALL returned.",
            "",
            "Rules for every subagent brief:",
            "- Self-contained and read-only; include the repository URL.",
            "- The report must end with a final section starting with 'DELIVERABLE:'.",
            "",
            "After t5 returns, write a short captain summary.",
          ].join("\n");

        // --- http -------------------------------------------------------------

        return {
          api: {
            main: {
              async handle(req) {
                if (req.method === "POST" && req.path === "/launch") {
                  const data = req.body as { repoUrl?: unknown } | null;
                  const repoUrl =
                    data && typeof data.repoUrl === "string"
                      ? data.repoUrl.trim()
                      : "";
                  if (!/^https?:\/\/\S+$/.test(repoUrl) || repoUrl.length > 300)
                    return json({ error: "invalid repoUrl" }, 400);
                  const task = serial.then(async () => {
                    const session = await host.createSession();
                    const id =
                      "team-" +
                      session.sessionId
                        .replace(/[^a-zA-Z0-9-]/g, "")
                        .slice(-10) +
                      "-" +
                      Date.now().toString(36);
                    const stamp = now();
                    const team: Team = {
                      id,
                      title: "Review " + repoUrl.replace(/^https?:\/\//, ""),
                      createdAt: stamp,
                      updatedAt: stamp,
                      phase: "running",
                      repoUrl,
                      captainSessionId: session.sessionId,
                      members: [
                        {
                          id: session.sessionId,
                          name: "captain",
                          role: "captain",
                          status: "working",
                          joinedAt: stamp,
                          lastActiveAt: null,
                          output: null,
                        },
                      ],
                      tasks: [
                        ...(["t1", "t2", "t3", "t4"] as const).map((tid) => ({
                          id: tid,
                          subject: tid + " parallel analysis",
                          description: "",
                          status: "pending" as TaskStatus,
                          assignee: null,
                          dependencies: [] as string[],
                          output: null,
                          deliverable: null,
                          kind: "parallel" as const,
                          createdAt: stamp,
                          updatedAt: stamp,
                        })),
                        {
                          id: "t5",
                          subject: "cross-check summary",
                          description: "Depends on t1, t2, t3, t4",
                          status: "waiting_on_dependencies",
                          assignee: null,
                          dependencies: ["t1", "t2", "t3", "t4"],
                          output: null,
                          deliverable: null,
                          kind: "summary",
                          createdAt: stamp,
                          updatedAt: stamp,
                        },
                      ],
                      feed: [],
                    };
                    await flushNow(team);
                    unsubs.set(id, attach(team));
                    try {
                      await host.run(session.sessionId, [
                        { text: brief(repoUrl) },
                      ]);
                    } catch (err) {
                      feed(
                        team,
                        "captain",
                        "run_error",
                        err instanceof Error ? err.message : String(err),
                      );
                      await finalize(team, "failed");
                      return json({ teamId: id }, 202);
                    }
                    void waitFinished(id);
                    return json({ teamId: id }, 202);
                  });
                  serial = task.catch(() => undefined);
                  return task;
                }

                if (req.method === "GET" && req.path === "/teams") {
                  // Resume runs left "running" in state by a previous host
                  // process: the host ends every subscription on reload, so
                  // re-attach and re-arm the finish poller exactly once per
                  // team. Records missed while the process was down stay in
                  // the session history; the board keeps what was captured.
                  for (const past of await listTeams()) {
                    if (
                      past.phase === "running" &&
                      !unsubs.has(past.id) &&
                      !live.has(past.id)
                    ) {
                      live.set(past.id, past);
                      unsubs.set(past.id, attach(past));
                      void waitFinished(past.id);
                    }
                  }
                  return json({ teams: await listTeams() });
                }

                const one = req.path.match(/^\/teams\/([a-zA-Z0-9-]+)$/);
                if (one && req.method === "GET") {
                  const team = await readTeam(one[1]);
                  if (!team) return json({ error: "missing" }, 404);
                  return json({ team });
                }

                return json({ error: "missing" }, 404);
              },
            },
          },
        };
      },
    },
  },
} satisfies WorkbenchPackage;
