# Agent Teams Board

A PenguinHarness workbench plugin that launches an AgentTeams-style repository
review and visualizes it while it runs.

Start a run and the plugin creates a captain session that delegates to four
parallel subagents (feature, bug, security, performance) plus one summary task
that is gated on all four upstream reports. The board renders the real run:

- Left column: subagent live activity feed (session bindings, tool calls,
  member status) and the member roster.
- Right column: the task tree as a dependency DAG. A summary node that is
  waiting on unfinished upstream work is shown as
  "waiting on dependencies" and lists the unfinished items; when every
  upstream task completes, it unlocks and runs to completion.

All board state is derived from real harness records captured via the
workbench `subscribe` API (the captain session's record stream:
`run_subagent` tool calls, subagent session payloads, completion receipts,
partial text) and is persisted through the host's `setState` API (the
platform writes it atomically as the workbench's `state.json`), so closing
and reopening the board shows exactly the same members, dependency edges,
statuses and deliverables.

No mock data, no timer-driven fake progress.

## Tool permissions

The four reviewer subagents are meant to be strictly read-only. Permission
is enforced where the harness can actually stop a call:

- The launch form **requires a reviewer agent id**. Spawns carry `agent_id`
  on every `run_subagent` call, so the reviewers run as that agent. Create
  the agent once with a read-only toolset (a `tools.builtin` list whose
  write-capable entries are removed — keep `read_file`, drop `edit_file`,
  `write_file`, `exec_command`, `input_command`) and the harness refuses
  anything beyond reading at the approval layer.
- At launch the board verifies both sides from the agents' on-disk config:
  the reviewer must expose no write-capable tool, the captain must expose
  no write-capable tool either (a spawn without `agent_id` inherits the
  captain's toolset, so a write-capable captain would be a write-capable
  fallback), the captain must keep its delegation tool (`run_subagent`),
  and the reviewer agent must exist in the project. Anything that cannot be
  verified **fails closed** — the launch is refused with the reason, nothing
  is dispatched. The runtime write-tool watch below stays as after-the-fact
  diagnostics.
- Every `run_subagent` call is audited at runtime: a spawn that omits
  `agent_id` (inheriting the captain) or names any other agent than the
  launch-verified reviewer fails the task and the run with a `spawn audit`
  note in the feed. The harness enforces agent existence only; this is the
  execution-layer constraint on top of it.
- Before any of that can matter, the launch installs a `pre_tool_use` guard
  package next to the agents' configs — BEFORE the captain session is
  created, because the harness assembles a session's hook set at creation
  time (the first turn must already carry the guard). The package is static:
  the script stays silent for every session that has no enlistment file, and
  the launch writes one (`runs/<captainSessionId>.json` naming the verified
  reviewer) after the captain session exists and before its first input.
  When the enlisted captain session calls `run_subagent` with a different
  agent or without `agent_id`, the harness denies the call BEFORE approval —
  no subagent session is ever created. Every other call exits silently: the
  host's normal approval flow and any later hooks stay in charge (the hook
  never returns `allow`, which would bypass both). A captain that starts a
  second run while the first is live gets its own state file — no live
  guard is overwritten. A launch whose package cannot be installed, whose
  captain agent has hooks disabled, or that cannot be enlisted is refused.
  The hooks-disabled precheck reads the captain's `system_config.yaml` the
  way the harness does (a real YAML read, not a regex — single-line
  `hooks: {enabled: false}` included, and only a strict boolean `false`
  counts as disabled): anything it cannot read or parse is a refusal, never
  a pass, so a launch never starts on an unverified guard. The regression
  suite drives the installed guard through the harness's own hook chain
  (`listInstalledHooks` → `scriptPreToolUseHook` → `runPreToolUseHooks`,
  real child process, real stdin protocol) and asserts the deny verdict and
  the silent pass-through it produces.
- The board watches the record stream as a second line of defense: if a
  reviewer still reaches for a write-capable tool (`edit_file`,
  `write_file`, `exec_command`, `input_command`), its task is marked
  **failed** with a `permission breach` note in the feed and drawer.
- The captain brief itself forbids modifying the reviewed repository.

## Usage

1. Install the plugin and open "Agent Teams Board" from the app center.
2. Create a restricted read-only reviewer agent (see above), then paste a
   repository URL and that agent's id and start a review run.
3. Watch the activity feed and the DAG; click a node to highlight its
   upstream blocking chain and to inspect its deliverable and captured log.

The summary task t5 is dispatched by the board itself, at the execution
layer: an upstream counts as delivered only with a success receipt plus a
valid `DELIVERABLE:` report (bare process output does not count). Until
every upstream is delivered, t5 shows "waiting on dependencies" with the
unfinished items listed; the moment the fourth report lands, the board
queues t5's dispatch to the captain session — t5 shows "claimed" while the
dispatch is in flight and turns in_progress once the harness actually
starts the t5 subagent session — and the summary runs to completion. The
queue wait is bounded by the run deadline: a captain that never acts on
the queued gate times the run out instead of hanging forever. Receipts
that arrive after a deadline still update the board (statuses and
deliverables), but the gate never dispatches for an ended run.

## Requirements

- A PenguinHarness host exposing the `WorkbenchHost` interface.
- A model agent that supports the `run_subagent` tool (depth-1 subagents).

## License

Apache-2.0
