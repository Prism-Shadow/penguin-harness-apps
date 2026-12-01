/// <reference path="./node-builtins.d.ts" />
import * as fs from "node:fs/promises";
import * as path from "node:path";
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
  status: "idle" | "working" | "failed" | "removed";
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
  gate?: string; // t5: the dispatch instruction queued once all deps deliver
  gateQueued?: boolean; // t5: the instruction was already sent to the captain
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
  reviewerAgentId: string; // restricted agent every spawn must carry (required)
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

// --- agent tool permissions (read from the project's agent state on disk) ---

// Tools that can change workspace state. A reviewer agent must expose none of
// them; the captain must expose the delegation tool.
const WRITE_TOOLS = new Set([
  "edit_file",
  "write_file",
  "exec_command",
  "input_command",
]);
const DELEGATE_TOOLS = new Set(["run_subagent", "input_subagent"]);

/**
 * Where the server's data root may live, most specific first:
 * 1. PENGUIN_HOME — the official override (`penguin server` derives it from
 *    the CLI launch); 2. host.dataPaths() — forward-compatible, newer server
 *    builds expose the root through the host; 3. `$HOME/.penguin/data` — the
 *    default release layout. Below the root the layout is stable:
 *    <root>/default_project/agents/<agentId>/agent_state/.
 */
const dataRoots = (host: WorkbenchHost): string[] => {
  const env = (
    globalThis as unknown as {
      process?: { env?: Record<string, string | undefined> };
    }
  ).process?.env;
  const roots: string[] = [];
  const penguinHome = env?.PENGUIN_HOME;
  if (typeof penguinHome === "string" && penguinHome.length > 0)
    roots.push(penguinHome);
  const viaHost = (
    host as unknown as { dataPaths?: () => { dataDir?: string } }
  ).dataPaths?.()?.dataDir;
  if (typeof viaHost === "string" && viaHost.length > 0) roots.push(viaHost);
  const home = env?.HOME ?? env?.USERPROFILE;
  if (typeof home === "string" && home.length > 0)
    roots.push(path.join(home, ".penguin", "data"));
  return roots;
};

/**
 * Launch-time verification that the guard would actually load. Must agree
 * with the harness: the host parses `<agent_state>/system_config.yaml` with
 * a real YAML parser and skips every hook package only when
 * `hooks.enabled === false` (strict boolean), and a missing config makes
 * the host's `loadAgentState` throw — no session can be created at all.
 * So this precheck never guesses and never passes on failure: a config it
 * cannot read is a refusal (fail closed), and the disabled check is the
 * same strict `enabled === false` the host applies — a quoted "false" or
 * any other type keeps hooks enabled, exactly like the host. The decision
 * depends only on the top-level `hooks` section, so that section is
 * extracted and parsed alone; the rest of the document (long prompts,
 * multi-line quoted tool descriptions) is never touched. A hooks section
 * that cannot be parsed is a refusal, never a pass — and a globally
 * corrupted config fails the host's own config load, so a launch cannot
 * produce a guard-less session through a hole here.
 */
const guardEnabled = async (
  guardDir: string | undefined,
): Promise<string | null> => {
  if (!guardDir)
    return "cannot locate the installed spawn guard package for the captain agent; refusing to launch without verifying the guard would load";
  // <agent_state>/hooks/<package> -> <agent_state>/system_config.yaml
  const configPath = path.join(guardDir, "..", "..", "system_config.yaml");
  let raw: string;
  try {
    raw = await fs.readFile(configPath, "utf8");
  } catch {
    return "cannot read the captain agent's system_config.yaml; refusing to launch without verifying the guard would load";
  }
  const section = hooksSectionOf(raw);
  if (section === null) return null; // no top-level hooks key: hooks enabled, as the host decides
  let doc: unknown;
  try {
    doc = miniYamlBlockAt(section.split(/\r?\n/), 0, -1).value;
  } catch {
    return "cannot parse the captain agent's system_config.yaml; refusing to launch without verifying the guard would load";
  }
  const hooks =
    doc !== null &&
    typeof doc === "object" &&
    !Array.isArray(doc) &&
    typeof (doc as Record<string, unknown>).hooks === "object" &&
    (doc as Record<string, unknown>).hooks !== null &&
    !Array.isArray((doc as Record<string, unknown>).hooks)
      ? ((doc as Record<string, unknown>).hooks as Record<string, unknown>)
      : null;
  if (hooks && hooks.enabled === false)
    return "the captain agent has hooks disabled (hooks.enabled=false); the spawn guard could never load, refusing to launch";
  return null;
};

/**
 * Extracts the top-level `hooks` section of an agent config, or null when
 * the first document has no such key. Only lines at column 0 start or end
 * a section — block scalar bodies are indented by YAML rules, so a
 * column-0 `hooks:` can never be scalar content (the trapdoor the round-5
 * regex precheck fell for). Everything after a second `---` document
 * marker is ignored, matching a first-document YAML parse.
 */
const hooksSectionOf = (raw: string): string | null => {
  const lines = raw.split(/\r?\n/);
  const start = lines.findIndex((l) => /^hooks[ \t]*:(|$|[ {[])/.test(l));
  if (start < 0) return null;
  let docMarkers = 0;
  const section: string[] = [];
  for (let i = start; i < lines.length; i += 1) {
    const line = lines[i];
    if (/^---([ \t]|$)/.test(line)) {
      docMarkers += 1;
      if (docMarkers >= 2) break;
      if (i !== start) break; // first document ended before hooks
      continue;
    }
    if (
      i > start &&
      line.length > 0 &&
      !line.startsWith(" ") &&
      !line.startsWith("\t") &&
      !line.startsWith("#")
    )
      break; // next top-level key
    section.push(line);
  }
  return section.join("\n");
};

/**
 * Minimal YAML-subset reader for the one decision above: whether the
 * agent's config disables hooks. It runs ONLY on the extracted top-level
 * `hooks` section (see hooksSectionOf) — never on the whole document — so
 * the rest of the config (long prompts, multi-line quoted tool
 * descriptions) cannot trip it. The host reads the same file with the
 * `yaml` package, so this reproduces the shapes that decision depends on:
 * block mappings nested to any depth, flow collections
 * (`hooks: {enabled: false}` on ONE line — the case a regex precheck
 * misjudged), quoted and plain scalars, comments, and block scalars (their
 * bodies are skipped, so an `enabled: false` inside a literal block never
 * counts). Type rules match YAML: only a bare `false` is boolean false.
 * Anything outside this subset throws — the caller refuses to launch,
 * mirroring the harness where an unparseable config fails loadAgentState
 * and no session can be created.
 */
const miniYamlScalar = (text: string): unknown => {
  const v = text.trim();
  if (v === "" || v === "~" || v === "null") return null;
  if (v === "true") return true;
  if (v === "false") return false;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  if (
    (v.startsWith('"') && v.endsWith('"') && v.length >= 2) ||
    (v.startsWith("'") && v.endsWith("'") && v.length >= 2)
  )
    return v.slice(1, -1);
  if (v.startsWith("{") && v.endsWith("}")) {
    const body = v.slice(1, -1);
    const out: Record<string, unknown> = {};
    for (const part of splitFlow(body)) {
      const i = part.indexOf(":");
      if (i < 0) throw new Error(`unsupported flow mapping entry: ${part}`);
      out[miniYamlScalar(part.slice(0, i)) as string] = miniYamlScalar(
        part.slice(i + 1),
      );
    }
    return out;
  }
  if (v.startsWith("[") && v.endsWith("]")) {
    const body = v.slice(1, -1);
    return body.trim() === "" ? [] : splitFlow(body).map(miniYamlScalar);
  }
  return v;
};

const splitFlow = (body: string): string[] => {
  const parts: string[] = [];
  let depth = 0;
  let quote: string | null = null;
  let cur = "";
  for (const ch of body) {
    if (quote) {
      cur += ch;
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === "{" || ch === "[") depth += 1;
    if (ch === "}" || ch === "]") depth -= 1;
    if (ch === "," && depth === 0) {
      parts.push(cur);
      cur = "";
      continue;
    }
    cur += ch;
  }
  if (cur.trim() !== "" || parts.length > 0) parts.push(cur);
  return parts;
};

/** Strips a trailing `# comment` that is not inside quotes. */
const miniYamlLine = (line: string): string => {
  let quote: string | null = null;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
      continue;
    }
    if (ch === "#" && (i === 0 || /[ \t]/.test(line[i - 1])))
      return line.slice(0, i);
  }
  return line;
};

const miniYamlBlockAt = (
  lines: string[],
  start: number,
  parentIndent: number,
): { value: unknown; next: number } => {
  let i = start;
  while (i < lines.length && miniYamlLine(lines[i]).trim() === "") i += 1;
  if (i >= lines.length) return { value: null, next: i };
  const first = miniYamlLine(lines[i]);
  const indent = first.match(/^[ \t]*/)![0].length;
  if (/^\t/.test(first)) throw new Error("tabs are not valid YAML indentation");
  if (indent <= parentIndent) return { value: null, next: i };
  const map: Record<string, unknown> = {};
  while (i < lines.length) {
    const cur = miniYamlLine(lines[i]);
    if (cur.trim() === "") {
      i += 1;
      continue;
    }
    const ci = cur.match(/^[ \t]*/)![0].length;
    if (ci < indent) break;
    if (ci > indent) throw new Error(`unsupported nesting: ${cur.trim()}`);
    const m = cur.match(/^(?:"([^"]+)"|'([^']+)'|[^:#]+?)\s*:(.*)$/);
    if (!m) throw new Error(`unsupported line: ${cur.trim()}`);
    const key = (m[1] ?? m[2] ?? m[0].slice(0, m[0].indexOf(":"))).trim();
    const rest = m[3].trim();
    if (rest === "") {
      const sub = miniYamlBlockAt(lines, i + 1, indent);
      map[key] = sub.value;
      i = sub.next;
      continue;
    }
    if (/^[|>][-+\d]*$/.test(rest)) {
      // Block scalar: its body never carries structure for this decision.
      i += 1;
      while (i < lines.length) {
        const body = lines[i];
        if (body.trim() === "") {
          i += 1;
          continue;
        }
        if (body.match(/^[ \t]*/)![0].length > indent) {
          i += 1;
          continue;
        }
        break;
      }
      map[key] = "<block scalar>";
      continue;
    }
    map[key] = miniYamlScalar(rest);
    i += 1;
  }
  return { value: map, next: i };
};

const miniYamlDocument = (raw: string): unknown =>
  miniYamlBlockAt(raw.split(/\r?\n/), 0, -1).value;

/**
 * builtin tool names of one agent, read from the project's agent state on
 * disk. Returns null when the config cannot be read or parsed — callers must
 * treat that as "permission unknown" and refuse, never as "allowed".
 */
const agentBuiltinTools = async (
  host: WorkbenchHost,
  agentId: string,
): Promise<Set<string> | null> => {
  let raw: string | null = null;
  for (const root of dataRoots(host)) {
    const configPath = path.join(
      root,
      "default_project",
      "agents",
      agentId,
      "agent_state",
      "system_config.yaml",
    );
    try {
      raw = await fs.readFile(configPath, "utf8");
      break;
    } catch {
      // try the next candidate root
    }
  }
  if (raw === null) return null;
  // The tools block is top-level ("tools:") with one indentation level of
  // "- name:" entries; a tiny scan avoids pulling in a YAML dependency.
  const section = raw.match(/^tools:\s*$(?:\n(?![\w-]+:)[^\n]*)*/m);
  if (!section) return null;
  const names = new Set<string>();
  for (const m of section[0].matchAll(/^\s+-\s+name:\s*"?([\w-]+)"?\s*$/gm))
    names.add(m[1]);
  return names;
};

/**
 * Launch-time permission precheck. The captain must keep its delegation
 * surface (run_subagent/input_subagent); the reviewer must have no write tool
 * at all. Any config that cannot be verified fails closed: the run is refused.
 */
const verifyLaunchPermissions = async (
  host: WorkbenchHost,
  captainAgentId: string,
  reviewerAgentId: string,
): Promise<string | null> => {
  const known = host.listAgents().some((a) => a.agentId === reviewerAgentId);
  if (!known) return `reviewer agent '${reviewerAgentId}' not found`;
  const captainTools = await agentBuiltinTools(host, captainAgentId);
  if (!captainTools)
    return `cannot verify captain '${captainAgentId}' tool permissions; refusing to launch`;
  // The harness spawns subagents as the current agent when run_subagent is
  // called without agent_id, so a write-capable captain IS a write-capable
  // fallback path for every reviewer task. The captain keeps only the
  // read/delegation surface; anything else refuses to launch.
  const captainWrites = [...captainTools].filter((t) => WRITE_TOOLS.has(t));
  if (captainWrites.length > 0)
    return `captain '${captainAgentId}' still exposes write tools (${captainWrites.join(", ")}); refusing to launch`;
  if (![...captainTools].some((t) => DELEGATE_TOOLS.has(t)))
    return `captain '${captainAgentId}' has no delegation tool (run_subagent); refusing to launch`;
  const reviewerTools = await agentBuiltinTools(host, reviewerAgentId);
  if (!reviewerTools)
    return `cannot verify reviewer '${reviewerAgentId}' tool permissions; refusing to launch`;
  const writes = [...reviewerTools].filter((t) => WRITE_TOOLS.has(t));
  if (writes.length > 0)
    return `reviewer '${reviewerAgentId}' still exposes write tools (${writes.join(", ")}); refusing to launch`;
  return null;
};

// --- runtime enforcement hook ------------------------------------------------

/**
 * pre_tool_use hook installed next to the CAPTAIN agent's config at launch.
 *
 * Why the captain and not the reviewer: the harness loads agent hook packages
 * when a session's context is assembled — for `host.createSession()` that
 * means the FIRST turn already carries the hook set captured at session
 * creation — while a spawned subagent session (subagentDepth > 0) runs with
 * an empty hook set. The captain session is a root session, so installing
 * the package BEFORE createSession guarantees the harness has loaded it
 * before the captain's first tool call.
 *
 * Verdict policy (per review round 5): the hook never returns `allow` — an
 * `allow` would bypass the host's normal approval flow and outrank later
 * hooks (the host honors the FIRST hook verdict, then skips its approve
 * callback). Every non-violating call exits silently with no output; the
 * harness core treats that as "no verdict" and proceeds through the regular
 * approval chain. Only a violating call gets `deny`: a run_subagent from an
 * enlisted run's captain session that omits agent_id (it would inherit the
 * captain's own toolset) or names any other agent than that run's verified
 * reviewer.
 *
 * Per-run state: the script is static (installed once per captain agent) and
 * reads `runs/<sessionId>.json` next to it — written by the plugin after the
 * captain session exists and holding that run's reviewer agent id. Sessions
 * without such a file are not enlisted and pass through untouched; removing
 * the file releases the session. Concurrent runs of one captain get separate
 * state files, so a new run never overwrites the guard another live run is
 * using.
 */
const SPAWN_GUARD_HOOK_NAME = "agent-teams-board-spawn-guard";

const spawnGuardScript = (): string =>
  [
    "#!/usr/bin/env node",
    "// Installed by the agent-teams-board plugin. Denies, before approval, a",
    "// run_subagent call from an enlisted review captain session that omits",
    "// agent_id or does not target that run's verified reviewer. Every other",
    "// call exits silently (no verdict) so the host's normal approval flow",
    "// and any later hooks stay in charge.",
    "const fs = require('node:fs');",
    "const path = require('node:path');",
    "let raw = '';",
    "process.stdin.on('data', (c) => (raw += c));",
    "process.stdin.on('end', () => {",
    "  let input = {};",
    "  try { input = JSON.parse(raw); } catch {}",
    "  if (input.tool_name !== 'run_subagent') return; // silent: no verdict",
    "  const sid = String(input.session_id ?? '');",
    "  if (!sid) return;",
    "  let reviewer = null;",
    "  try {",
    "    reviewer = JSON.parse(fs.readFileSync(",
    "      path.join(__dirname, 'runs', sid + '.json'), 'utf8'",
    "    )).reviewerAgentId ?? null;",
    "  } catch { return; } // not an enlisted run: silent pass-through",
    "  if (!reviewer) return;",
    "  let args = {};",
    "  try { args = JSON.parse(String(input.arguments ?? '{}')); } catch {}",
    "  if (String(args.agent_id ?? '') === reviewer) return; // correct: silent",
    "  const why = args.agent_id === undefined",
    "    ? 'agent-teams-board: run_subagent without agent_id would inherit the captain toolset; it must target the verified read-only reviewer \"' + reviewer + '\"'",
    "    : 'agent-teams-board: run_subagent must target the verified read-only reviewer \"' + reviewer + '\", not \"' + String(args.agent_id) + '\"';",
    "  process.stdout.write(JSON.stringify({ decision: 'deny', reason: why }));",
    "});",
    "",
  ].join("\n");

/**
 * Installs the static guard package into EVERY agent's hooks/ dir listed by
 * the host. The captain session is created without naming an agent (it lands
 * on the workbench host agent), and the harness assembles a session's hook
 * set at creation time — so the package must already be on disk before
 * createSession, when the captain agent is not yet known. A blanket install
 * is safe: the script is static, and it stays silent for any session without
 * an enlistment file, so agents that never host a review captain are
 * unaffected. Only a root that actually holds an agent's system_config.yaml
 * is used. Idempotent: re-launching refreshes the script in place; existing
 * run state files are left untouched, so a concurrent run keeps its guard.
 * Returns the install dirs keyed by agent id, or null when none succeeded.
 */
const installSpawnGuardHook = async (
  host: WorkbenchHost,
): Promise<Record<string, string> | null> => {
  const installed: Record<string, string> = {};
  for (const { agentId } of host.listAgents()) {
    for (const root of dataRoots(host)) {
      const agentState = path.join(
        root,
        "default_project",
        "agents",
        agentId,
        "agent_state",
      );
      try {
        // Install only next to a config that exists: the harness reads hooks
        // from the same agent_state tree it reads the config from.
        await fs.access(path.join(agentState, "system_config.yaml"));
        const dir = path.join(agentState, "hooks", SPAWN_GUARD_HOOK_NAME);
        await fs.mkdir(path.join(dir, "runs"), { recursive: true });
        const manifest = {
          name: SPAWN_GUARD_HOOK_NAME,
          description:
            "Denies run_subagent calls from enlisted review captain sessions that omit agent_id or skip the run's verified reviewer; silent for everything else. Installed by the agent-teams-board plugin.",
          version: "1.1.0",
          pre_tool_use: [{ command: "guard.cjs", timeout: 5 }],
        };
        await fs.writeFile(
          path.join(dir, "hooks.json"),
          JSON.stringify(manifest, null, 2),
        );
        await fs.writeFile(path.join(dir, "guard.cjs"), spawnGuardScript());
        installed[agentId] = dir;
        break;
      } catch {
        // try the next candidate root
      }
    }
  }
  return Object.keys(installed).length > 0 ? installed : null;
};

/**
 * Enlists one run: writes the per-session state file the guard script reads,
 * next to the guard package of the CAPTAIN agent (the agent the captain
 * session actually landed on). Must run after the captain session exists
 * (the file is keyed by its session id) and before the captain's first tool
 * call (the launch brief is the first input, and it delegates immediately).
 * Returns false when the captain agent has no guard package on disk.
 */
const enlistSpawnGuard = async (
  installed: Record<string, string> | null,
  captainAgentId: string,
  captainSessionId: string,
  reviewerAgentId: string,
): Promise<boolean> => {
  const dir = installed?.[captainAgentId];
  if (!dir) return false;
  try {
    await fs.writeFile(
      path.join(dir, "runs", `${captainSessionId}.json`),
      JSON.stringify({ reviewerAgentId }, null, 2),
    );
    return true;
  } catch {
    return false;
  }
};

// --- run_subagent tool call parsing -----------------------------------------

type SpawnBrief = {
  taskId: string | null;
  role: string;
  subject: string;
  agentId: string | null; // agent_id on the run_subagent call; null when omitted
};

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
    agentId: str(args.agent_id),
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
        // Test seams: the run deadline and the poll tick are overridable via
        // env so the watchdog (including its gate-in-flight wait) can be
        // exercised without waiting real hours. Production never sets them.
        const envOf = (
          globalThis as unknown as {
            process?: { env?: Record<string, string | undefined> };
          }
        ).process?.env;
        const numEnv = (key: string, fallback: number): number => {
          const raw = envOf?.[key];
          if (raw === undefined) return fallback;
          const n = Number(raw);
          return Number.isFinite(n) && n > 0 ? n : fallback;
        };
        const RUN_DEADLINE_MS = numEnv(
          "TEAMS_BOARD_RUN_DEADLINE_MS",
          2 * 60 * 60 * 1000,
        );
        const POLL_TICK_MS = Math.max(
          numEnv("TEAMS_BOARD_POLL_TICK_MS", 2000),
          20,
        );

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
        let writeChain: Promise<unknown> = Promise.resolve();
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
        // All disk writes run on one promise chain: setState replaces the
        // whole board, so two concurrent read-modify-write cycles would race
        // and the loser would silently drop the winner's tasks (observed as
        // lost member/task rows while four subagents stream in parallel).
        const enqueueWrite = <T>(job: () => Promise<T>): Promise<T> => {
          const run = writeChain.then(job, job);
          writeChain = run.catch(() => undefined);
          return run;
        };
        const writeNow = (team: Team): Promise<void> =>
          enqueueWrite(async () => {
            const teams = await readBoard();
            const at = teams.findIndex((t) => t.id === team.id);
            if (at >= 0) teams[at] = team;
            else teams.push(team);
            teams.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
            await writeBoard(teams);
          });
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
            } else if (member && member.status === "failed") {
              next = "failed";
              task.output =
                task.output ??
                member.output ??
                "subagent reported failure without output";
            } else if (
              member &&
              task.deliverable &&
              (member.status === "idle" || member.status === "removed")
            ) {
              // Completed requires BOTH a valid DELIVERABLE report and the
              // member's success receipt (status settled to idle). Process
              // output alone never completes a task.
              next = "completed";
              task.output = task.deliverable;
            } else if (member) {
              // A spawn call only claims the task; a member without a session
              // id still has no harness-side execution. in_progress waits for
              // the harness-reported child session binding (attachMember).
              next = member.id.startsWith("pending-")
                ? "claimed"
                : "in_progress";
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

        // A member session must never write (WRITE_TOOLS is defined at module
        // level with the launch precheck). The harness approval layer is the
        // real gate (see README); this marks the breach on the board so a run
        // that slipped through cannot pose as a clean review.

        const enqueueGate = async (team: Team): Promise<void> => {
          // The gate dispatches only while the run is still live. After a
          // timeout (or any other finalize) late receipts keep landing on the
          // board — statuses and deliverables update as usual — but the
          // summary must not be dispatched for a run that already ended.
          if (team.phase !== "running") return;
          const summary = team.tasks.find((x) => x.id === "t5");
          if (!summary) return;
          const unfinished = summary.dependencies.filter(
            (d) => !isDone(team, d),
          );
          if (unfinished.length > 0) {
            if (summary.status !== "waiting_on_dependencies") {
              summary.status = "waiting_on_dependencies";
              summary.updatedAt = now();
            }
            summary.output =
              "waiting on dependencies: " + unfinished.join(", ");
            return;
          }
          if (
            summary.status === "completed" ||
            summary.status === "in_progress" ||
            summary.gateQueued
          )
            return;
          // Set the flag synchronously: the async dispatch below must never
          // run twice for the same summary task (a second gate signal while
          // host.run is still awaiting would double-spawn t5). The task only
          // claims here; it turns in_progress when the harness actually
          // starts the t5 subagent session (spawn record / receipt path).
          summary.gateQueued = true;
          summary.status = "claimed";
          summary.updatedAt = now();
          feed(
            team,
            "captain",
            "gate_open",
            "all four upstream reports delivered; dispatching " + summary.id,
          );
          void persist(team);
          try {
            await host.run(team.captainSessionId, [{ text: summary.gate! }]);
          } catch (err) {
            summary.gateQueued = false;
            summary.status = "failed";
            summary.output =
              "gate dispatch failed: " +
              (err instanceof Error ? err.message : String(err));
            feed(team, "captain", "gate_error", summary.output);
          }
        };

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
            let gateSignal = false;

            // 1) Captain declares and spawns a task via run_subagent.
            const brief = spawnBriefOf(record);
            if (brief) {
              const target = brief.taskId
                ? team.tasks.find((x) => x.id === brief.taskId)
                : undefined;
              // Runtime spawn audit (the review's round-3 item 2): the
              // harness enforces only agent existence — a spawn without
              // agent_id inherits the captain's own (write-capable) toolset.
              // Enforce here what the harness does not: every spawn must
              // name the launch-time verified read-only reviewer.
              if (brief.agentId !== team.reviewerAgentId) {
                const why =
                  brief.agentId === null
                    ? "spawn omitted agent_id (would inherit the captain's tools)"
                    : `spawn used agent_id '${brief.agentId}' instead of the verified reviewer`;
                if (target && target.status !== "completed") {
                  target.status = "failed";
                  target.updatedAt = now();
                  target.output = `spawn audit: ${why}`;
                }
                team.phase = "failed";
                feed(team, "captain", "spawn_audit", why);
                void persist(team);
                return;
              }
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
              if (sid) {
                bindSubagent(team, sid);
                // The binding is what turns a claimed task in_progress —
                // recompute here so the flip does not wait for a later
                // unrelated record.
                recompute(team);
                void persist(team);
              }
              return;
            }

            // A captain-side text record: no origin, or the user-role text the
            // harness writes into the captain's own stream (system notices).
            const isCaptainTextOf = (record: WorkbenchRecord): boolean =>
              !record.origin || record.origin.length === 0;

            // 2b) Harness completion receipts arrive on the captain stream in two
            // shapes (both observed in real traces): an event_msg carrying
            // payload_type=background_task_done, and a system user text message
            // holding the [background_task_done] block plus the finished task's
            // TASK-ID line. Either way this is the authoritative end-of-task
            // signal — a member that finished must not stay "working".
            const backgroundDoneOf = (
              record: WorkbenchRecord,
            ): {
              taskId: string | null;
              subId: string | null;
              outcome: "completed" | "failed";
            } | null => {
              const p = record.payload ?? {};
              if (str(p.payload_type) === "background_task_done") {
                return {
                  taskId: null,
                  subId: str(p.subagent_id),
                  outcome:
                    str(p.status) === "completed" ? "completed" : "failed",
                };
              }
              if (str(p.type) === "text" && isCaptainTextOf(record)) {
                const text = str(p.text);
                if (!text || !text.includes("[background_task_done]"))
                  return null;
                const id = text.match(/^\s*id:\s*(\S+)/m)?.[1] ?? null;
                const status = text.match(/^\s*status:\s*(\S+)/m)?.[1] ?? null;
                const taskId =
                  text.match(/TASK-ID:\s*([a-zA-Z0-9_-]+)/)?.[1] ?? null;
                return {
                  taskId,
                  subId: id,
                  outcome: status === "completed" ? "completed" : "failed",
                };
              }
              return null;
            };

            const memberByReceipt = (team: Team, subId: string | null) => {
              if (!subId) return undefined;
              const suffix = subId.replace(/^subagent-/, "");
              return (
                team.members.find((m) => m.id === subId) ??
                team.members.find((m) => m.id.endsWith(suffix))
              );
            };

            {
              const done = backgroundDoneOf(record);
              if (done) {
                const member = memberByReceipt(team, done.subId);
                const note = `background task done: ${done.subId ?? "unknown"} ${done.outcome}`;
                if (member && member.status === "working") {
                  member.status =
                    done.outcome === "completed" ? "idle" : "failed";
                }
                const task = done.taskId
                  ? team.tasks.find((x) => x.id === done.taskId)
                  : member
                    ? team.tasks.find((x) => x.assignee === member.id)
                    : undefined;
                if (task && task.status !== "completed") {
                  if (done.outcome === "failed") {
                    task.status = "failed";
                    task.updatedAt = now();
                    task.output =
                      task.output ??
                      "subagent run ended without success (see harness receipt)";
                  } else if (
                    member &&
                    member.status !== "failed" &&
                    !task.deliverable
                  ) {
                    // A successful receipt without a valid DELIVERABLE report
                    // is not completion: the summary gate must keep waiting
                    // until the required report actually exists.
                    task.status = "failed";
                    task.updatedAt = now();
                    task.output =
                      member && member.output
                        ? "subagent completed but produced no DELIVERABLE: report (only process output)"
                        : "subagent completed but no output was captured";
                  }
                }
                feed(team, "captain", "background_task_done", note);
                recompute(team);
                gateSignal = true;
              }
            }

            // 2c) Permission breach: a member reached for a write tool.
            if (!isCaptain && type === "tool_call") {
              const name = str(record.payload.tool) ?? str(record.payload.name);
              if (name && WRITE_TOOLS.has(name)) {
                const member = team.members.find((m) => m.id === tail);
                if (member) {
                  member.status = "failed";
                  const task = team.tasks.find((x) => x.assignee === tail);
                  if (task && task.status !== "completed") {
                    task.status = "failed";
                    task.updatedAt = now();
                    task.output = `permission breach: member used ${name} during a read-only review`;
                  }
                  feed(
                    team,
                    tail,
                    "permission_breach",
                    `${member.role} used write tool ${name} — task failed`,
                  );
                }
              }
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
            if (gateSignal) void enqueueGate(team);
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
          // A completed task keeps its status: a receipt may already have
          // marked it completed while its member record still said working.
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
            // Only a captured DELIVERABLE report may bless a task into
            // completed; bare process output never counts as the report.
            const text = task.deliverable;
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
              task.output = task.deliverable
                ? "member output captured but no valid DELIVERABLE: report"
                : "no output was captured from this member";
            } else {
              // Upstream never completed: keep the dependency story visible.
              task.status = "failed";
              task.output =
                "blocked by unfinished dependencies: " + blocked.join(", ");
            }
            task.updatedAt = now();
          }
          // Members settle per their own session's real status: a child that
          // finished cleanly is idle, one that died with the run is failed —
          // nobody is left showing "working" after the run is over.
          for (const m of team.members) {
            if (m.id === team.captainSessionId) continue;
            if (m.status !== "working") continue;
            let childStatus = "idle";
            try {
              childStatus = host.sessionStatus(m.id);
            } catch {
              childStatus = "idle";
            }
            m.status =
              childStatus === "failed" || sessionStatus === "failed"
                ? "failed"
                : "idle";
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

        const CAPTAIN_IDLE_GRACE_MS = 10 * 60 * 1000;

        const waitFinished = async (teamId: string): Promise<void> => {
          const team = live.get(teamId);
          if (!team) return;
          const deadline = Date.now() + RUN_DEADLINE_MS;
          for (;;) {
            // Receipt-driven terminal detection: only finalize when every task
            // has reached a terminal state. A captain turn going idle does NOT
            // end the run — background receipts wake the captain again later.
            if (
              team.tasks.length > 0 &&
              team.tasks.every(
                (t) =>
                  t.status === "completed" ||
                  t.status === "failed" ||
                  t.status === "cancelled",
              )
            ) {
              const allDone =
                team.tasks.every((t) => t.status === "completed") &&
                team.phase !== "failed";
              await finalize(team, allDone ? "completed" : "failed");
              return;
            }
            // The run deadline bounds every wait, including the gate-in-flight
            // one below: a captain that never acts on the queued gate must
            // time the run out, not hang forever.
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
            // A claimed summary (gate instruction queued, subagent not yet
            // started) is NOT terminal: the gate dispatch is still in flight,
            // so the run must keep waiting instead of finalizing early.
            const summary = team.tasks.find((t) => t.id === "t5");
            const gateInFlight =
              !!summary &&
              summary.gateQueued === true &&
              (summary.status === "claimed" ||
                summary.status === "waiting_on_dependencies");
            if (gateInFlight) {
              await sleep(POLL_TICK_MS);
              continue;
            }
            let status: string;
            try {
              status = host.sessionStatus(team.captainSessionId);
            } catch {
              await finalize(team, "failed");
              return;
            }
            if (status !== "running") {
              // Captain is between turns. As long as tasks are still open,
              // wait for the receipt that re-arms the captain; only give up
              // after the whole team has gone quiet for the grace period.
              const unfinished = team.tasks.filter(
                (t) =>
                  t.status !== "completed" &&
                  t.status !== "failed" &&
                  t.status !== "cancelled",
              );
              if (unfinished.length === 0) {
                await finalize(team, status);
                return;
              }
              const lastAct = [
                team.feed.length
                  ? Date.parse(team.feed[team.feed.length - 1].at) || 0
                  : 0,
                ...team.members.map((m) =>
                  m.lastActiveAt ? Date.parse(m.lastActiveAt) || 0 : 0,
                ),
                Date.parse(team.updatedAt) || 0,
              ].reduce((a, b) => Math.max(a, b));
              const quietFor =
                Date.now() -
                (lastAct || Date.parse(team.createdAt) || Date.now());
              if (quietFor > CAPTAIN_IDLE_GRACE_MS) {
                await finalize(team, "failed");
                return;
              }
            }
            await sleep(POLL_TICK_MS);
          }
        };

        // --- the review plan (four parallel + one gated summary) -------------

        const brief = (repoUrl: string, reviewerAgent: string): string =>
          [
            "You are the captain of an AgentTeams-style repository review.",
            "Repository to review: " + repoUrl,
            "",
            "Delegate ALL analysis to subagents with the run_subagent tool (depth 1).",
            "Never analyze the repository in your own session.",
            "",
            'Every run_subagent call MUST set "agent_id": "' +
              reviewerAgent +
              '". That agent is restricted to read-only review tooling; ' +
              "spawning without it would grant write access and is forbidden.",
            "",
            "Each run_subagent call MUST use arguments of exactly this shape:",
            '  {"description": "<role>", "run_in_background": true, "agent_id": "' +
              reviewerAgent +
              '", "prompt": "TASK-ID: tN\\nROLE: <role>\\nSUBJECT: <one line>\\n\\n<full brief>"}',
            "",
            "The five tasks:",
            "- t1 ROLE feature-analyst: summarize the repository's main features and user workflows.",
            "- t2 ROLE bug-analyst: list concrete bugs or fragile code paths.",
            "- t3 ROLE security-reviewer: list security risks and unsafe patterns.",
            "- t4 ROLE performance-reviewer: list performance risks and hot paths.",
            "- t5 ROLE captain-summary: cross-check the four reports, mark agreements and",
            "  contradictions, and produce the final review summary.",
            "",
            "Spawn t1, t2, t3 and t4 now, in parallel. Do NOT spawn t5 yourself:",
            "the board dispatches t5 only after the four reports have ALL been delivered.",
            "When t5's turn comes you will receive its dispatch as a new message — run it",
            "exactly like the others, then write a short captain summary of the review.",
            "",
            "Rules for every subagent brief:",
            "- Self-contained and strictly read-only; include the repository URL.",
            "- Never modify, create or delete anything in the reviewed repository or",
            "  the workspace; read-only inspection only.",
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
                  const data = req.body as {
                    repoUrl?: unknown;
                    reviewerAgentId?: unknown;
                  } | null;
                  const repoUrl =
                    data && typeof data.repoUrl === "string"
                      ? data.repoUrl.trim()
                      : "";
                  if (!/^https?:\/\/\S+$/.test(repoUrl) || repoUrl.length > 300)
                    return json({ error: "invalid repoUrl" }, 400);
                  const reviewerAgentId =
                    data && typeof data.reviewerAgentId === "string"
                      ? data.reviewerAgentId.trim()
                      : "";
                  if (!reviewerAgentId)
                    return json(
                      {
                        error:
                          "reviewerAgentId is required: every reviewer must run as a restricted read-only agent",
                      },
                      400,
                    );
                  // The harness assembles a session's hook set when the
                  // session is created, so the guard package must be on disk
                  // BEFORE createSession — the captain agent is not yet
                  // known, hence the blanket install (the script stays
                  // silent for every session without an enlistment file).
                  const installed = await installSpawnGuardHook(host);
                  if (!installed)
                    return json(
                      {
                        error:
                          "cannot install the spawn guard hook next to the agents' configs; refusing to launch without the before-execution permission gate",
                      },
                      400,
                    );
                  const captainSession = await host.createSession();
                  const probeAgentId = (
                    captainSession as unknown as { agentId?: unknown }
                  ).agentId;
                  const captainAgentId =
                    typeof probeAgentId === "string" ? probeAgentId : null;
                  if (!captainAgentId)
                    return json(
                      {
                        error:
                          "cannot determine the captain agent for permission verification; refusing to launch",
                      },
                      400,
                    );
                  const permissionError = await verifyLaunchPermissions(
                    host,
                    captainAgentId,
                    reviewerAgentId,
                  );
                  if (permissionError)
                    return json({ error: permissionError }, 400);
                  const guardError = await guardEnabled(
                    installed[captainAgentId],
                  );
                  if (guardError) return json({ error: guardError }, 400);
                  // Enlist the run: write the per-session state file the
                  // guard script reads. The captain session now exists and
                  // its first input (the launch brief) has not been sent, so
                  // the file is in place before the first tool call.
                  if (
                    !(await enlistSpawnGuard(
                      installed,
                      captainAgentId,
                      captainSession.sessionId,
                      reviewerAgentId,
                    ))
                  )
                    return json(
                      {
                        error:
                          "cannot enlist the run with the spawn guard (per-session state file not writable); refusing to launch",
                      },
                      400,
                    );
                  const task = serial.then(async () => {
                    const session = captainSession;
                    const id =
                      "team-" +
                      session.sessionId
                        .replace(/[^a-zA-Z0-9-]/g, "")
                        .slice(-10) +
                      "-" +
                      Date.now().toString(36);
                    const stamp = now();
                    const reviewer = reviewerAgentId;
                    const team: Team = {
                      id,
                      title: "Review " + repoUrl.replace(/^https?:\/\//, ""),
                      createdAt: stamp,
                      updatedAt: stamp,
                      phase: "running",
                      repoUrl,
                      captainSessionId: session.sessionId,
                      reviewerAgentId: reviewer,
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
                          output: "waiting on dependencies: t1, t2, t3, t4",
                          deliverable: null,
                          kind: "summary",
                          createdAt: stamp,
                          updatedAt: stamp,
                          gate:
                            'All four reports (t1, t2, t3, t4) are now delivered. Spawn the t5 captain-summary subagent now via run_subagent — same shape as before: {"description": "captain-summary", "run_in_background": true, "agent_id": "' +
                            reviewer +
                            '", "prompt": "TASK-ID: t5\\nROLE: captain-summary\\nSUBJECT: cross-check the four reports\\n\\n<restate the four DELIVERABLE sections below, then cross-check them>"} — wait for it, then write the final captain summary.',
                        },
                      ],
                      feed: [],
                    };
                    await flushNow(team);
                    unsubs.set(id, attach(team));
                    feed(
                      team,
                      "captain",
                      "guard_hook",
                      `spawn guard loaded from ${installed[captainAgentId]}: run_subagent calls from ${captainSession.sessionId} must target ${reviewerAgentId}, denied before approval; other calls keep the normal approval flow`,
                    );
                    await persist(team);
                    try {
                      await host.run(session.sessionId, [
                        { text: brief(repoUrl, reviewer) },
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
