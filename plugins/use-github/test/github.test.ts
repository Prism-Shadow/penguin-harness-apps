import * as fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { WorkbenchHost } from "@prismshadow/penguin-server/plugin";
import {
  createGithubWorkbench,
  type GhRunner,
} from "../workbenches/github/index.ts";

const tempDirs: string[] = [];

afterEach(async () => {
  for (const dir of tempDirs.splice(0)) {
    await fs.rm(dir, { recursive: true, force: true });
  }
});

async function setupHarness(runner: GhRunner, initialState: unknown = null) {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "use-github-test-"));
  tempDirs.push(root);
  let state: unknown = initialState;
  const logs: string[] = [];

  const host: WorkbenchHost = {
    listAgents: () => [{ agentId: "default_agent" }],
    createSession: async () => ({ sessionId: "session-1" }),
    run: async () => ({ sessionId: "session-1", queued: false }),
    sessionStatus: () => "idle",
    sessionTitle: () => null,
    sessionResult: async () => ({ status: "completed", text: "", error: null }),
    subscribe: () => () => {},
    dataPaths: () => ({
      dataDir: path.join(root, "data"),
      cacheDir: path.join(root, "cache"),
      stateDir: path.join(root, "state"),
    }),
    socketPath: (name) => path.join(root, name),
    getState: () => state,
    setState: async (next) => {
      state = structuredClone(next);
    },
    log: (msg) => {
      logs.push(msg);
    },
  };

  const pkg = createGithubWorkbench(runner);
  const created = pkg.modules.Workbench.create({
    use: { host },
    effect: () => {},
  });

  const call = (
    method: string,
    reqPath: string,
    opts?: { query?: Record<string, string>; body?: unknown },
  ) =>
    created.api.main.handle({
      method,
      path: reqPath,
      query: opts?.query ?? {},
      headers: {},
      body: opts?.body ?? null,
    });

  return {
    call,
    getState: () => state,
    logs,
    cacheDir: path.join(root, "cache"),
  };
}

describe("GitHub Hub workbench handler", () => {
  it("reports authentication status from gh api user and degrades gracefully when unauthenticated", async () => {
    let authed = true;
    const { call } = await setupHarness(async (args) => {
      expect(args).toEqual(["api", "user"]);
      if (!authed)
        throw new Error(
          "To get started with GitHub CLI, please run: gh auth login",
        );
      return JSON.stringify({
        login: "octocat",
        name: "Mona Lisa Octocat",
        avatar_url: "https://avatars.githubusercontent.com/u/583231",
        html_url: "https://github.com/octocat",
      });
    });

    const okRes = await call("GET", "/status");
    expect(okRes.status ?? 200).toBe(200);
    expect(okRes.body).toEqual({
      authenticated: true,
      user: {
        login: "octocat",
        name: "Mona Lisa Octocat",
        avatarUrl: "https://avatars.githubusercontent.com/u/583231",
        htmlUrl: "https://github.com/octocat",
      },
    });

    authed = false;
    const errRes = await call("GET", "/status");
    expect(errRes.status).toBe(200);
    expect(errRes.body).toMatchObject({
      authenticated: false,
      error: "To get started with GitHub CLI, please run: gh auth login",
    });
  });

  it("persists and sanitizes user filter preferences via host state", async () => {
    const { call, getState } = await setupHarness(async () => "{}");

    const initial = await call("GET", "/prefs");
    expect(initial.body).toEqual({
      prefs: { kind: "all", scope: "involves", state: "open", repo: "" },
    });

    const updated = await call("POST", "/prefs", {
      body: {
        kind: "pr",
        scope: "review-requested",
        state: "closed",
        repo: "Prism-Shadow/penguin-harness",
      },
    });
    expect(updated.body).toEqual({
      prefs: {
        kind: "pr",
        scope: "review-requested",
        state: "closed",
        repo: "Prism-Shadow/penguin-harness",
      },
    });
    expect(getState()).toEqual({
      prefs: {
        kind: "pr",
        scope: "review-requested",
        state: "closed",
        repo: "Prism-Shadow/penguin-harness",
      },
    });

    const invalidRepo = await call("POST", "/prefs", {
      body: { repo: "not a valid repo/name/extra" },
    });
    expect((invalidRepo.body as { prefs: { repo: string } }).prefs.repo).toBe(
      "",
    );
  });

  it("merges issue and PR searches, caches results on disk, and validates repo format", async () => {
    const calls: string[][] = [];
    const { call } = await setupHarness(async (args) => {
      calls.push(args);
      if (args[0] === "search" && args[1] === "issues") {
        return JSON.stringify([
          {
            number: 12,
            title: "Fix sidebar alignment",
            state: "OPEN",
            repository: { nameWithOwner: "Prism-Shadow/penguin-harness" },
            url: "https://github.com/Prism-Shadow/penguin-harness/issues/12",
            updatedAt: "2026-11-29T10:00:00Z",
            author: { login: "alice" },
            labels: [{ name: "bug", color: "d73a4a" }],
            commentsCount: 2,
          },
        ]);
      }
      if (args[0] === "search" && args[1] === "prs") {
        return JSON.stringify([
          {
            number: 34,
            title: "Add GitHub Hub plugin",
            state: "OPEN",
            isDraft: true,
            repository: { nameWithOwner: "Prism-Shadow/penguin-harness-apps" },
            url: "https://github.com/Prism-Shadow/penguin-harness-apps/pull/34",
            updatedAt: "2026-11-30T12:00:00Z",
            author: { login: "bob" },
            labels: [],
            commentsCount: 5,
          },
        ]);
      }
      throw new Error(`unexpected args: ${args.join(" ")}`);
    });

    const badRepo = await call("GET", "/items", {
      query: { repo: "invalid repo" },
    });
    expect(badRepo.status).toBe(400);

    const first = await call("GET", "/items", {
      query: { kind: "all", scope: "involves", state: "open" },
    });
    expect(first.status ?? 200).toBe(200);
    const firstBody = first.body as {
      items: Array<{ id: string; kind: string }>;
      fromCache: boolean;
    };
    expect(firstBody.fromCache).toBe(false);
    expect(firstBody.items.map((i) => i.id)).toEqual([
      "pr:Prism-Shadow/penguin-harness-apps#34",
      "issue:Prism-Shadow/penguin-harness#12",
    ]);
    expect(calls).toHaveLength(2);

    const second = await call("GET", "/items", {
      query: { kind: "all", scope: "involves", state: "open" },
    });
    expect((second.body as { fromCache: boolean }).fromCache).toBe(true);
    expect(calls).toHaveLength(2);
  });

  it("fetches details, posts comments, toggles state, creates issues and invalidates caches", async () => {
    const executed: string[][] = [];
    const { call } = await setupHarness(async (args) => {
      executed.push(args);
      if (args[0] === "issue" && args[1] === "view") {
        return JSON.stringify({
          number: 12,
          title: "Fix sidebar alignment",
          state: "OPEN",
          body: "Details here",
          author: { login: "alice" },
          createdAt: "2026-11-28T00:00:00Z",
          updatedAt: "2026-11-29T10:00:00Z",
          labels: [],
          assignees: [],
          comments: [],
          url: "https://github.com/Prism-Shadow/penguin-harness/issues/12",
        });
      }
      if (
        args[0] === "issue" &&
        (args[1] === "comment" || args[1] === "close")
      ) {
        return "";
      }
      if (args[0] === "issue" && args[1] === "create") {
        return "https://github.com/Prism-Shadow/penguin-harness/issues/99\n";
      }
      throw new Error(`unexpected args: ${args.join(" ")}`);
    });

    const d1 = await call("GET", "/detail", {
      query: {
        kind: "issue",
        repo: "Prism-Shadow/penguin-harness",
        number: "12",
      },
    });
    expect((d1.body as { fromCache: boolean }).fromCache).toBe(false);

    const d2 = await call("GET", "/detail", {
      query: {
        kind: "issue",
        repo: "Prism-Shadow/penguin-harness",
        number: "12",
      },
    });
    expect((d2.body as { fromCache: boolean }).fromCache).toBe(true);

    const emptyComment = await call("POST", "/comment", {
      body: {
        kind: "issue",
        repo: "Prism-Shadow/penguin-harness",
        number: 12,
        body: "   ",
      },
    });
    expect(emptyComment.status).toBe(400);

    const commentRes = await call("POST", "/comment", {
      body: {
        kind: "issue",
        repo: "Prism-Shadow/penguin-harness",
        number: 12,
        body: "Looks good!",
      },
    });
    expect(commentRes.body).toEqual({ ok: true });

    // Detail cache must be invalidated after commenting.
    const d3 = await call("GET", "/detail", {
      query: {
        kind: "issue",
        repo: "Prism-Shadow/penguin-harness",
        number: "12",
      },
    });
    expect((d3.body as { fromCache: boolean }).fromCache).toBe(false);

    const closeRes = await call("POST", "/state", {
      body: {
        kind: "issue",
        repo: "Prism-Shadow/penguin-harness",
        number: 12,
        action: "close",
        reason: "completed",
        comment: "Resolved in PR #34",
      },
    });
    expect(closeRes.body).toEqual({ ok: true });
    expect(executed).toContainEqual([
      "issue",
      "close",
      "12",
      "-R",
      "Prism-Shadow/penguin-harness",
      "--comment",
      "Resolved in PR #34",
      "--reason",
      "completed",
    ]);

    const createdIssue = await call("POST", "/issue", {
      body: {
        repo: "Prism-Shadow/penguin-harness",
        title: "Track plugin release",
        body: "Release checklist",
      },
    });
    expect(createdIssue.body).toEqual({
      ok: true,
      url: "https://github.com/Prism-Shadow/penguin-harness/issues/99",
      number: 99,
      repo: "Prism-Shadow/penguin-harness",
    });
  });
});
