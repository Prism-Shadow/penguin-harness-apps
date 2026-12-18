import type {
  WorkbenchHost,
  WorkbenchRecord,
  WorkbenchResponse,
} from "@prismshadow/penguin-server/plugin";

// Additional turns use the same final-result endpoint without reserving more
// buffers. Release orphaned turns at the browser's polling deadline.
const maxActiveTurns = 32;
const turnLifetime = 20 * 60_000;

// The browser receives an evolving caption or explanation, never partial
// artwork. Hold back even a split opening delimiter until it is unambiguous.
function snapshot(output: string, maxReply: number): string {
  const cut = output.search(
    /```|~~~|[`~]{1,2}$|<(?=[a-z/!?]|$)|\{(?=\s*(?:"|$))/i,
  );
  const text = output
    .slice(0, cut < 0 ? maxReply : Math.min(cut, maxReply))
    .trim();
  let drawingChars: number | undefined;
  const blocks =
    /(?:```|~~~)([\s\S]*?)(?:```|~~~|$)|<svg(?=[\s>])[\s\S]*?(?:<\/svg\s*>|$)/gi;
  for (const block of output.matchAll(blocks)) {
    const content = block[1]?.replace(/[`~]{1,2}$/, "").trim();
    let source = block[0];
    if (content !== undefined) {
      source = content.replace(/^(svg|xml|paperdraw|json)\b\s*/i, "");
      if (
        !/^(svg|paperdraw)\b/i.test(content) &&
        !/^<svg(?=[\s>])/i.test(source) &&
        !/^\{[\s\S]*?"(?:kind|source)"\s*:/.test(source)
      )
        continue;
    }
    drawingChars = (drawingChars ?? 0) + source.length;
  }
  return (
    JSON.stringify({
      type: "progress",
      text,
      drawing: drawingChars !== undefined,
      drawingChars,
    }) + "\n"
  );
}

// A reader pulls the latest frame. No per-reader backlog grows when a tab
// is slow, and cancelling an outstanding next() releases its waiter at once.
class Feed implements AsyncIterable<string> {
  private frame = snapshot("", 0);
  private revision = 0;
  private ended = false;
  private readonly waiting = new Set<() => void>();

  publish(frame: string, end = false) {
    if (frame !== this.frame) {
      this.frame = frame;
      this.revision++;
    } else if (!end) return;
    this.ended = end;
    for (const resolve of this.waiting) resolve();
    this.waiting.clear();
  }

  [Symbol.asyncIterator](): AsyncIterator<string> {
    let seen = -1;
    let closed = false;
    let wake: (() => void) | undefined;
    return {
      next: async () => {
        if (!closed && !this.ended && seen === this.revision) {
          await new Promise<void>((resolve) => {
            wake = resolve;
            this.waiting.add(resolve);
          });
          wake = undefined;
        }
        if (closed) return { done: true, value: undefined };
        if (seen !== this.revision) {
          seen = this.revision;
          return { done: false, value: this.frame };
        }
        closed = true;
        return { done: false, value: '{"type":"done"}\n' };
      },
      return: async () => {
        closed = true;
        if (wake) {
          this.waiting.delete(wake);
          wake();
        }
        return { done: true, value: undefined };
      },
    };
  }
}

export class TurnStreams {
  private readonly active = new Map<string, { feed: Feed; stop: () => void }>();
  private disposed = false;

  constructor(
    private readonly host: WorkbenchHost,
    private readonly maxReply: number,
    private readonly maxOutput: number,
  ) {}

  has(key: string) {
    return this.active.has(key);
  }

  // The host never replays deltas. Subscribe before dispatch, and keep one
  // subscription per running job across browser refreshes. After a workbench
  // reload the missing prefix could contain a fence, so only poll for the result.
  watch(key: string, sessionId: string) {
    if (
      this.disposed ||
      this.active.size >= maxActiveTurns ||
      !this.host.subscribe
    )
      return;
    const feed = new Feed();
    let output = "";
    let committed = 0;
    let batch: ReturnType<typeof setTimeout> | undefined;
    const flush = () => {
      batch = undefined;
      feed.publish(snapshot(output, this.maxReply));
    };
    const receive = ({ origin, type, payload }: WorkbenchRecord) => {
      if (origin?.length) return;
      if (type === "event_msg") {
        if (payload.type === "task_end") {
          this.finish(key);
          return;
        }
        if (
          payload.type !== "request_begin" &&
          !(payload.type === "request_end" && payload.status !== "completed")
        )
          return;
        // A retried request must replace the abandoned answer.
        output = "";
        committed = 0;
      } else {
        if (
          type !== "model_msg" ||
          payload.role !== "assistant" ||
          typeof payload.text !== "string"
        )
          return;
        if (payload.type === "partial_text" && payload.event_type === "delta") {
          output += payload.text.slice(0, this.maxOutput - output.length);
        } else if (payload.type === "text") {
          // A complete text item replaces its own partials and may differ
          // from them. Some providers send only this item.
          output =
            output.slice(0, committed) +
            payload.text.slice(0, this.maxOutput - committed);
          committed = output.length;
        } else return;
      }
      batch ??= setTimeout(flush, 60);
    };
    let unsubscribe;
    try {
      unsubscribe = this.host.subscribe(sessionId, receive);
    } catch {
      // A host without a live channel can still return the final answer.
      return;
    }
    const expiry = setTimeout(() => this.finish(key), turnLifetime);
    expiry.unref?.();
    this.active.set(key, {
      feed,
      stop: () => {
        clearTimeout(expiry);
        clearTimeout(batch);
        unsubscribe();
        feed.publish(snapshot(output, this.maxReply), true);
      },
    });
  }

  response(key: string): WorkbenchResponse | undefined {
    const turn = this.active.get(key);
    if (!turn) return;
    return {
      headers: {
        "content-type": "application/x-ndjson; charset=utf-8",
        "cache-control": "no-store, no-transform",
        "x-accel-buffering": "no",
      },
      stream: turn.feed,
    };
  }

  finish(key: string) {
    const turn = this.active.get(key);
    if (!turn) return;
    this.active.delete(key);
    turn.stop();
  }

  dispose() {
    this.disposed = true;
    for (const key of this.active.keys()) this.finish(key);
  }
}
