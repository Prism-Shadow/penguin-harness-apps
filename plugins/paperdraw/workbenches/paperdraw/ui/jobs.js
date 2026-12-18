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
}

export async function answer(key) {
  const deadline = Date.now() + 20 * 60 * 1000;
  while (Date.now() < deadline) {
    const result = await request("/" + key);
    if (
      result.status === "completed" &&
      typeof result.text === "string" &&
      Array.isArray(result.figures)
    )
      return result;
    if (result.status !== "running") throw Error(t.badResult);
    await new Promise((resolve) => setTimeout(resolve, 1800));
  }
  throw Error(t.timeout);
}
