// Progress comes only from the main assistant. The final job result remains
// available after disconnect, a failed subscription or a workbench reload.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import plugin from "../workbenches/paperdraw/index.ts";

const key = "c".repeat(32);
const session = "b".repeat(32);
const request = {
  key,
  mode: "assist",
  brief: "Draw the comparison.",
  lang: "en",
  variant: 0,
};
const progress = (text) => ({ type: "progress", text, drawing: false });
const tick = () => vi.advanceTimersByTimeAsync(60);

function desk() {
  let state, listener, dispose;
  const stop = vi.fn(() => {
    listener = undefined;
  });
  const host = {
    createSession: async ({ approvalMode }) => ({
      sessionId: session,
      approvalMode,
    }),
    getState: () => state,
    setState: async (next) => {
      state = next;
    },
    run: vi.fn(async () => {}),
    subscribe: vi.fn((id, callback) => {
      expect(id).toBe(session);
      listener = callback;
      return stop;
    }),
    sessionResult: vi.fn(async () => ({
      status: "running",
      text: "",
      error: null,
    })),
  };
  const open = () =>
    plugin.modules.Workbench.create({
      use: { host },
      effect: (close) => {
        dispose = close;
      },
    }).api.main;
  let main = open();
  const get = (path) => main.handle({ method: "GET", path: "/jobs/" + path });
  const model = (payload, origin) =>
    listener?.({
      type: "model_msg",
      payload: { role: "assistant", ...payload },
      origin,
    });
  const event = (type, detail = {}, origin) =>
    listener?.({ type: "event_msg", payload: { type, ...detail }, origin });
  return {
    host,
    stop,
    model,
    event,
    get,
    delta: (text) => model({ type: "partial_text", event_type: "delta", text }),
    post: (body = request) =>
      main.handle({ method: "POST", path: "/jobs", body }),
    reload: () => {
      dispose();
      main = open();
    },
    reader: async () => {
      const response = await get(key + "/stream");
      expect(response.headers["content-type"]).toMatch(
        /^application\/x-ndjson/,
      );
      expect(response.headers["cache-control"]).toContain("no-store");
      return response.stream[Symbol.asyncIterator]();
    },
  };
}
async function frame(reader) {
  const chunk = await reader.next();
  expect(chunk.done).toBe(false);
  expect(chunk.value.endsWith("\n")).toBe(true);
  return JSON.parse(chunk.value);
}

describe("PaperDraw live turns", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("subscribes before dispatch, coalesces bursts and flushes corrected text before task_end", async () => {
    const d = desk();
    d.host.run.mockImplementationOnce(async () => d.delta("Com"));
    expect((await d.post()).status).toBe(202);
    const reader = await d.reader();
    expect(await frame(reader)).toEqual(progress(""));
    d.delta("pare");
    d.delta(" the trials");
    await tick();
    expect(await frame(reader)).toEqual(progress("Compare the trials"));
    d.model({ type: "partial_text", event_type: "stop", text: "" });
    d.model({ type: "text", text: "Compare both trials." });
    d.event("task_end");
    expect(await frame(reader)).toEqual(progress("Compare both trials."));
    expect(await frame(reader)).toEqual({ type: "done" });
    expect((await reader.next()).done).toBe(true);
    expect(d.stop).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
    expect((await d.get(key)).body.status).toBe("running");
    expect((await d.get(key + "/stream")).status).toBe(404);
    expect(JSON.stringify(d.host.getState())).not.toContain("trials");
  });

  it("excludes private records, tool traffic and children even while drawing", async () => {
    const d = desk();
    await d.post();
    expect((await d.get(session + "/stream")).status).toBe(404);
    const reader = await d.reader();
    const secret = "<svg>internal</svg>";
    d.model({ type: "text", role: "user", text: secret });
    d.model({ type: "text", text: secret }, ["child"]);
    d.event("task_end", {}, ["child"]);
    d.model({
      type: "partial_thinking",
      event_type: "delta",
      thinking: secret,
      text: secret,
    });
    d.model({
      type: "partial_tool_call",
      event_type: "delta",
      arguments: secret,
      text: secret,
    });
    d.model({ type: "tool_call_output", output: secret });
    d.delta("An overview.\n`");
    await tick();
    expect(await frame(reader)).toEqual(progress("An overview."));
    d.delta("``svg\n<svg>");
    await tick();
    expect(await frame(reader)).toEqual({
      type: "progress",
      text: "An overview.",
      drawing: true,
      drawingChars: 5,
    });
    d.delta("</svg>\n```\nPrivate source stays out of the stream.");
    d.event("task_end");
    expect(await frame(reader)).toEqual({
      type: "progress",
      text: "An overview.",
      drawing: true,
      drawingChars: 11,
    });
    expect(await frame(reader)).toEqual({ type: "done" });
  });

  it("withholds split XML and JSON, including when a failed request restarts", async () => {
    const d = desk();
    await d.post();
    const reader = await d.reader();
    d.delta("Method <s");
    await tick();
    expect(await frame(reader)).toEqual(progress("Method"));
    d.delta("vg width='100'>");
    await tick();
    expect(await frame(reader)).toEqual({
      type: "progress",
      text: "Method",
      drawing: true,
      drawingChars: "<svg width='100'>".length,
    });
    d.event("request_end", { status: "retryable", error_message: "internal" });
    await tick();
    expect(await frame(reader)).toEqual(progress(""));
    d.event("request_begin");
    const source = '{"kind":"line","source":"@experiment.csv"}';
    d.model({
      type: "text",
      text: "Two curves.\n```paperdraw\n" + source + "\n```",
    });
    d.event("task_end");
    expect(await frame(reader)).toEqual({
      type: "progress",
      text: "Two curves.",
      drawing: true,
      drawingChars: source.length,
    });
  });

  it("resumes from a bounded snapshot without redispatching or queuing intermediate frames", async () => {
    const d = desk();
    await d.post();
    const slow = await d.reader();
    expect(await frame(slow)).toEqual(progress(""));
    d.delta("A");
    await tick();
    d.delta("B");
    await tick();
    expect(await frame(slow)).toEqual(progress("AB"));
    const pending = slow.next();
    await slow.return();
    expect((await pending).done).toBe(true);
    d.delta("C");
    await tick();
    expect((await d.post()).status).toBe(200);
    const again = await d.reader();
    expect(await frame(again)).toEqual(progress("ABC"));
    expect(d.host.run).toHaveBeenCalledTimes(1);
    expect(d.host.subscribe).toHaveBeenCalledTimes(1);
    d.reload();
    expect(await frame(again)).toEqual({ type: "done" });
    expect((await d.get(key + "/stream")).status).toBe(404);
    expect((await d.post()).status).toBe(200);
    expect(d.host.subscribe).toHaveBeenCalledTimes(1);
    expect(d.stop).toHaveBeenCalledTimes(1);
  });

  it("keeps polling available when the live channel fails", async () => {
    const d = desk();
    d.host.subscribe.mockImplementationOnce(() => {
      throw Error("no channel");
    });
    expect((await d.post()).status).toBe(202);
    expect((await d.get(key + "/stream")).status).toBe(404);
    d.host.sessionResult.mockResolvedValueOnce({
      status: "completed",
      text: "Which group?",
      error: null,
    });
    expect((await d.get(key)).body.text).toBe("Which group?");
  });

  it("releases a subscription on dispatch failure, terminal poll or expiry", async () => {
    const d = desk();
    d.host.run.mockRejectedValueOnce(Error("lost acknowledgement"));
    expect((await d.post()).status).toBe(502);
    expect(d.stop).toHaveBeenCalledTimes(1);
    const other = "d".repeat(32);
    await d.post({ ...request, key: other });
    d.host.sessionResult.mockResolvedValueOnce({
      status: "failed",
      error: "internal",
      text: "",
    });
    expect((await d.get(other)).body.status).toBe("failed");
    expect(d.stop).toHaveBeenCalledTimes(2);
    await d.post({ ...request, key: "e".repeat(32) });
    await vi.advanceTimersByTimeAsync(20 * 60_000);
    expect(d.stop).toHaveBeenCalledTimes(3);
    expect(vi.getTimerCount()).toBe(0);
  });
});
