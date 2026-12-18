import { lang, t } from "./words.js";

async function request(path, input) {
  let response, data;
  try {
    response = await fetch("../api/jobs" + path, {
      ...(input
        ? {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify(input),
          }
        : {}),
      signal: AbortSignal.timeout(45000),
      cache: "no-store",
    });
    data = await response.json();
  } catch {
    throw Error(t.timeout);
  }
  if (!response.ok || data.error) {
    const messages = {
      invalid: t.invalid,
      unsupported: t.unsupported,
      invalid_result: t.badResult,
    };
    throw Error(messages[data.error] || t.noModel);
  }
  return data;
}

export function jobKey() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
}

export async function ask(key, input) {
  const job = await request("", {
    ...input,
    mode: "assist",
    lang,
    key,
    variant: 0,
  });
  if (job.key !== key) throw Error(t.noModel);
  return job;
}

// Each line is a public snapshot. UTF-8 characters and line endings can both
// span network chunks. Never surface an incomplete frame or a server error.
async function follow(key, signal, update) {
  const response = await fetch("../api/jobs/" + key + "/stream", {
    cache: "no-store",
    signal,
  });
  if (
    !response.ok ||
    !response.body ||
    !response.headers.get("content-type")?.startsWith("application/x-ndjson")
  )
    return;
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  try {
    while (!signal.aborted) {
      const { value, done } = await reader.read();
      if (done) return;
      const lines = (buffer + value).split("\n");
      buffer = lines.pop();
      if (buffer.length > 100000) return;
      for (const line of lines) {
        if (!line.trim()) continue;
        const frame = JSON.parse(line);
        if (frame?.type === "done") {
          update({ done: true });
          return;
        }
        if (
          frame?.type === "progress" &&
          typeof frame.text === "string" &&
          typeof frame.drawing === "boolean"
        ) {
          update(frame);
        }
      }
    }
  } finally {
    await reader.cancel();
  }
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
// Keep HTTP/1.1 connections available for submissions and result checks even
// when several chats and the host page share an origin.
const maxLiveStreams = 3;
let liveStreams = 0;

export async function answer(job, update) {
  const deadline = Date.now() + 20 * 60 * 1000;
  const controller = new AbortController();
  // A stream carries previews only. Polling the same key also covers an
  // interrupted stream, a buffering proxy and reloading the workbench.
  let live = job.live && liveStreams < maxLiveStreams;
  if (live) liveStreams++;
  const ended = live
    ? follow(job.key, controller.signal, update)
        .catch(() => {})
        .finally(() => {
          liveStreams--;
          live = false;
        })
    : null;
  try {
    while (Date.now() < deadline) {
      if (live) await Promise.race([ended, delay(5000)]);
      const result = await request("/" + job.key);
      if (
        result.status === "completed" &&
        typeof result.text === "string" &&
        Array.isArray(result.figures)
      )
        return result;
      if (result.status !== "running") throw Error(t.badResult);
      if (!live) await delay(1200);
    }
    throw Error(t.timeout);
  } finally {
    controller.abort();
  }
}
