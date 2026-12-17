/**
 * - Given invalid or oversized inputs, reject them before opening a Session.
 * - If restricted approvals cannot be confirmed, send no manuscript to the Agent.
 * - Four independent compositions get distinct instructions and their own results.
 * - A revision retains the chosen figure and the author's exact notes. A second Session
 *   can review the same source without reading another artist's conversation.
 * - Retrying a job concurrently or after reload never resends a prompt. Changed inputs
 *   need a fresh key, and a raw Session ID cannot retrieve another conversation.
 * - If the host cannot save the job, it must not dispatch. An ambiguous acknowledgement
 *   after dispatch must leave the original job discoverable.
 * - A running, missing, failed or malformed response cannot leak partial artwork or errors.
 */
import { describe, expect, it, vi } from "vitest";
import plugin from "../workbenches/paperdraw/index.ts";

const key = "a".repeat(32);
const draw = {
  key,
  mode: "draw",
  brief: "Accuracy (%) by step\nstep,control,treatment\n1,71,79\n2,82,91",
  lang: "en",
  variant: 0,
};
const svg = "<svg><text>Accuracy (%)</text></svg>";
const completed = (text) => ({ status: "completed", text, error: null });

function desk() {
  let state;
  let count = 0;
  const host = {
    getState: () => structuredClone(state),
    setState: vi.fn(async (next) => {
      state = structuredClone(next);
    }),
    createSession: vi.fn(async ({ approvalMode }) => ({
      approvalMode,
      sessionId: (++count).toString(16).padStart(32, "0"),
    })),
    run: vi.fn(async (sessionId) => ({ sessionId, queued: false })),
    sessionResult: vi.fn(async (sessionId) =>
      completed(`<svg><text>${sessionId}</text></svg>`),
    ),
  };
  const open = () =>
    plugin.modules.Workbench.create({ use: { host } }).api.main;
  let main = open();
  return {
    host,
    reload: () => {
      main = open();
    },
    post: (body) => main.handle({ method: "POST", path: "/jobs", body }),
    get: (id) => main.handle({ method: "GET", path: "/jobs/" + id }),
  };
}

describe("PaperDraw workbench jobs", () => {
  it("rejects malformed, oversized and incomplete jobs before creating a Session", async () => {
    const { post, host } = desk();
    for (const invalid of [
      null,
      { ...draw, key: "short" },
      { ...draw, key: "z".repeat(32) },
      { ...draw, lang: "fr" },
      { ...draw, variant: -1 },
      { ...draw, variant: 4 },
      { ...draw, variant: 0.5 },
      { ...draw, brief: "   " },
      { ...draw, brief: "x".repeat(30_001) },
      { ...draw, feedback: "x".repeat(4_001) },
      { ...draw, feedback: false },
      { ...draw, svg },
      { ...draw, mode: "publish" },
      { ...draw, mode: "review" },
      { ...draw, mode: "refine", svg: "<svg>" },
      {
        ...draw,
        mode: "review",
        svg: "<svg>" + "x".repeat(120_000) + "</svg>",
      },
    ]) {
      expect((await post(invalid)).status).toBe(400);
    }
    expect(host.createSession).not.toHaveBeenCalled();
  });

  it("withholds the manuscript when the host cannot confirm restricted approvals", async () => {
    const { post, host } = desk();
    host.createSession
      .mockResolvedValueOnce({ sessionId: "old" })
      .mockResolvedValueOnce({ sessionId: "open", approvalMode: "allow-all" });
    for (let i = 0; i < 2; i++) {
      expect(await post(draw)).toEqual({
        status: 409,
        body: { error: "unsupported" },
      });
    }
    expect(host.run).not.toHaveBeenCalled();
    expect(host.setState).not.toHaveBeenCalled();
  });

  it("gives four artists distinct instructions and retrieves each independent figure", async () => {
    const { post, get, host } = desk();
    const drafts = [0, 1, 2, 3].map((variant) => ({
      ...draw,
      key: String(variant).repeat(32),
      variant,
    }));
    await Promise.all(drafts.map(post));
    const prompts = new Set();
    for (const [index, draft] of drafts.entries()) {
      const [sessionId, [{ text }]] = host.run.mock.calls[index];
      expect(host.createSession.mock.calls[index][0]).toEqual({
        approvalMode: "deny-all",
      });
      expect(text).not.toContain(draft.key);
      expect(text).toContain(JSON.stringify(draw.brief));
      expect(text).toContain("viewBox");
      prompts.add(text);
      expect((await get(draft.key)).body).toEqual(
        completed(`<svg><text>${sessionId}</text></svg>`),
      );
    }
    expect(prompts.size).toBe(4);
    expect(new Set(host.run.mock.calls.map(([id]) => id)).size).toBe(4);
    expect(JSON.stringify(host.getState())).not.toContain("treatment");
  });

  it("keeps the author's exact remarks in the revision and gives the proofreader a separate Session", async () => {
    const { post, get, host } = desk();
    const feedback = 'Please align the "Accuracy" label.\nKeep its units.';
    const previous = '<?xml version="1.0"?>\n' + svg;
    const reviewKey = "b".repeat(32);
    await post({ ...draw, mode: "refine", brief: "", svg: previous, feedback });
    await post({
      ...draw,
      mode: "review",
      key: reviewKey,
      variant: 1,
      lang: "zh",
      svg,
    });
    const [[artist, [{ text: revision }]], [reviewer, [{ text: review }]]] =
      host.run.mock.calls;
    expect(reviewer).not.toBe(artist);
    expect(revision).toContain(JSON.stringify(previous));
    expect(revision).toContain(JSON.stringify(feedback));
    expect(revision).toContain("viewBox");
    expect(review).not.toContain("Please align");
    expect(review).toContain(JSON.stringify(svg));
    expect(review).toContain("Simplified Chinese");
    expect(JSON.stringify(host.getState())).not.toContain("Accuracy");
    const report = "The y-axis label is clipped.";
    host.sessionResult
      .mockResolvedValueOnce(completed("```svg\n" + previous + "\n```"))
      .mockResolvedValueOnce(completed(report));
    expect((await get(key)).body).toEqual(completed(svg));
    expect((await get(reviewKey)).body).toEqual(completed(report));
  });

  it("deduplicates retries across reloads and refuses to reuse a key with changed evidence", async () => {
    const { post, get, reload, host } = desk();
    const [a, b] = await Promise.all([post(draw), post(draw)]);
    expect(a.body).toEqual({ key });
    expect(b.body).toEqual({ key });
    reload();
    expect((await post({ ...draw, feedback: "" })).body).toEqual({ key });
    expect((await post({ ...draw, variant: 1 })).status).toBe(409);
    expect(host.createSession).toHaveBeenCalledTimes(1);
    expect(host.run).toHaveBeenCalledTimes(1);
    const sessionId = host.run.mock.calls[0][0];
    expect((await get(sessionId)).status).toBe(404);
    expect((await get(key + "/anything")).status).toBe(404);
    expect(host.sessionResult).not.toHaveBeenCalled();
    expect((await get(key)).body.status).toBe("completed");
  });

  it("permits a retry after failed registration and never runs an unregistered job", async () => {
    const { post, get, host } = desk();
    host.setState.mockRejectedValueOnce(new Error("disk full"));
    expect((await post(draw)).status).toBe(503);
    expect(host.run).not.toHaveBeenCalled();
    expect((await get(key)).status).toBe(404);
    expect((await post(draw)).status).toBe(202);
    expect(host.run).toHaveBeenCalledTimes(1);
  });

  it("keeps a dispatched job reachable if its acknowledgement was lost", async () => {
    const { post, get, reload, host } = desk();
    host.run.mockRejectedValueOnce(new Error("lost acknowledgement"));
    expect((await post(draw)).status).toBe(502);
    reload();
    expect((await post(draw)).body).toEqual({ key });
    expect(host.run).toHaveBeenCalledTimes(1);
    expect((await get(key)).body.status).toBe("completed");
  });

  it("keeps partial output and private host errors out of the response", async () => {
    const { post, get, host } = desk();
    await post(draw);
    host.sessionResult
      .mockResolvedValueOnce({ status: "running", text: "<svg>", error: null })
      .mockResolvedValueOnce({
        status: "failed",
        text: svg,
        error: "provider secrets",
      })
      .mockRejectedValueOnce(new Error("private Session path"))
      .mockResolvedValueOnce(completed("missing drawing"))
      .mockResolvedValueOnce(
        completed("<svg>" + "x".repeat(120_000) + "</svg>"),
      );
    expect((await get(key)).body).toEqual({
      status: "running",
      text: "",
      error: null,
    });
    for (const error of [
      "model",
      "unavailable",
      "invalid_result",
      "invalid_result",
    ]) {
      expect((await get(key)).body).toEqual({
        status: "failed",
        text: "",
        error,
      });
    }
  });
});
