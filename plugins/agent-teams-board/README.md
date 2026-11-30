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

- The launch form accepts an optional **reviewer agent id**. Spawns carry
  `agent_id` on every `run_subagent` call, so the reviewers run as that
  agent. Create the agent once with a read-only toolset (a `tools.builtin`
  list whose write-capable entries are removed — keep `read_file`, drop
  `edit_file`, `write_file`, `exec_command`, `input_command`) and the
  harness refuses anything beyond reading at the approval layer.
- The board watches the record stream as a second line of defense: if a
  reviewer still reaches for a write-capable tool (`edit_file`,
  `write_file`, `exec_command`, `input_command`), its task is marked
  **failed** with a `permission breach` note in the feed and drawer.
- The captain brief itself forbids modifying the reviewed repository.

Without a reviewer agent id the board still demands read-only behavior in
the brief, but the host session's default approvals decide what is actually
possible — configure the restricted agent for a hard guarantee.

## Usage

1. Install the plugin and open "Agent Teams Board" from the app center.
2. Paste a repository URL (and, for a hard read-only guarantee, the id of
   your restricted reviewer agent) and start a review run.
3. Watch the activity feed and the DAG; click a node to highlight its
   upstream blocking chain and to inspect its deliverable and captured log.

The summary task t5 is dispatched by the board itself, at the execution
layer: until every upstream report is delivered it shows "waiting on
dependencies" with the unfinished items listed; the moment the fourth
report lands, the board queues t5's dispatch to the captain session and the
summary runs to completion.

## Requirements

- A PenguinHarness host exposing the `WorkbenchHost` interface.
- A model agent that supports the `run_subagent` tool (depth-1 subagents).

## License

Apache-2.0
