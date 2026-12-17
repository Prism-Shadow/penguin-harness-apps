import { lang, t } from "./words.js";
import { readFigure } from "./svg.js";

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
    throw Error(t.noModel);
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

export async function artist(input, variant) {
  const key = Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  const job = await request("", { ...input, lang, key, variant });
  if (job.key !== key) throw Error(t.noModel);
  const deadline = Date.now() + 20 * 60 * 1000;
  while (Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 1800));
    const result = await request("/" + key);
    if (result.status === "running") continue;
    if (result.status !== "completed" || typeof result.text !== "string")
      throw Error(t.badResult);
    return input.mode === "review"
      ? { report: result.text }
      : { figure: readFigure(result.text, lang) };
  }
  throw Error(t.timeout);
}
