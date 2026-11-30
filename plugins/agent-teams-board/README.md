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
`run_subagent` tool calls, subagent session payloads, partial text) and is
persisted as `teams/<teamId>/team.json` under the workbench data directory,
so closing and reopening the board shows exactly the same members,
dependency edges, statuses and deliverables.

No mock data, no timer-driven fake progress.

## Usage

1. Install the plugin and open "Agent Teams Board" from the app center.
2. Paste a repository URL and start a review run.
3. Watch the activity feed and the DAG; click a node to highlight its
   upstream blocking chain and to inspect its deliverable and captured log.

## Requirements

- A PenguinHarness host exposing the `WorkbenchHost` interface.
- A model agent that supports the `run_subagent` tool (depth-1 subagents).

## License

Apache-2.0
