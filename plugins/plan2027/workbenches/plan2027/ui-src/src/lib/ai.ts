/* AI 助手：走工作台自己的后端（/main/ai/*），用 Penguin 里的模型，
 * 不需要单独配 key；页面拿 sessionId 后轮询结果。
 */

const api = (p: string) => `../api/main${p}`;

/* 页头的「AI」按钮和浮层不在同一棵子树里，用一个极小的订阅把两者连起来 */
const openers = new Set<() => void>();
export const openAi = () => openers.forEach((f) => f());
export const onOpenAi = (f: () => void) => {
  openers.add(f);
  return () => {
    openers.delete(f);
  };
};

export type AiState = "idle" | "asking" | "done" | "error";

async function jfetch(url: string, init?: RequestInit, ms = 20000) {
  const r = await fetch(url, { ...init, signal: AbortSignal.timeout(ms) });
  const j: any = await r.json().catch(() => null);
  return { ok: r.ok, status: r.status, j };
}

/** 工作台后端在不在（不在应用中心里打开时就没有） */
export async function aiReady(): Promise<boolean> {
  try {
    const { ok, j } = await jfetch(api("/ai/ready"), undefined, 6000);
    return Boolean(ok && j?.ready);
  } catch {
    return false;
  }
}

/** 问一句；成功返回 sessionId，之后用 aiResult 轮询 */
export async function aiAsk(
  prompt: string,
  context?: string,
  todayStr?: string,
): Promise<string> {
  const { ok, j } = await jfetch(api("/ai/ask"), {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ prompt, context, today: todayStr || "" }),
  });
  if (!ok || !j?.sessionId) throw new Error(j?.error || "AI 没有回应");
  return j.sessionId as string;
}

export async function aiResult(
  sid: string,
): Promise<{ status: string; text: string; error: string | null }> {
  const { ok, j } = await jfetch(
    `${api("/ai/result")}?sid=${encodeURIComponent(sid)}`,
    undefined,
    15000,
  );
  if (!ok) throw new Error(j?.error || "拿不到结果");
  return { status: j.status, text: j.text || "", error: j.error || null };
}

/** 一直问到出结果（最多等 90 秒） */
export async function aiWait(
  sid: string,
  onTick?: (s: string) => void,
): Promise<string> {
  const t0 = Date.now();
  for (;;) {
    if (Date.now() - t0 > 90000) throw new Error("等太久了，先试一次短一点的");
    const r = await aiResult(sid);
    onTick?.(r.status);
    if (r.status === "completed") return r.text;
    if (r.status === "failed") throw new Error(r.error || "AI 出错了");
    await new Promise((ok) => setTimeout(ok, 1200));
  }
}
