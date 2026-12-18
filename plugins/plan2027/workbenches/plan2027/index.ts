import type { WorkbenchPackage } from "@prismshadow/penguin-server/plugin";

/** The synced document: `{ id: { v: value, u: updatedAt } }`. */
type Doc = { records: Record<string, { v: unknown; u: number }> };

const emptyDoc = (): Doc => ({ records: {} });

export default {
  modules: {
    Workbench: {
      create({ use }) {
        const host = use.host;

        const read = (): Doc => {
          const raw = host.getState() as Doc | null;
          if (!raw || typeof raw !== "object" || !raw.records)
            return emptyDoc();
          return { records: { ...raw.records } };
        };

        return {
          api: {
            main: {
              async handle(req) {
                if (req.path === "/main/state" && req.method === "GET") {
                  const doc = read();
                  const since = Number(req.query?.since ?? 0) || 0;
                  const out: Doc["records"] = {};
                  for (const [id, r] of Object.entries(doc.records)) {
                    if (!r || typeof r.u !== "number") continue;
                    if (r.u > since) out[id] = r;
                  }
                  return { body: { records: out, now: Date.now() } };
                }

                if (req.path === "/main/state" && req.method === "POST") {
                  const body = req.body as
                    | { records?: Record<string, { v: unknown; u: number }> }
                    | undefined;
                  const incoming = body?.records || {};
                  const doc = read();
                  let applied = 0;
                  for (const [id, r] of Object.entries(incoming)) {
                    if (!r || typeof r.u !== "number") continue;
                    const cur = doc.records[id];
                    if (!cur || r.u >= cur.u) {
                      doc.records[id] = r;
                      applied++;
                    }
                  }
                  await host.setState(doc);
                  return {
                    body: {
                      applied,
                      count: Object.keys(doc.records).length,
                      now: Date.now(),
                    },
                  };
                }

                if (req.path === "/main/reset" && req.method === "POST") {
                  await host.setState(emptyDoc());
                  return { body: { ok: true, count: 0 } };
                }

                /* ---------------- The assistant: records what you say, no key to configure ---------------- */

                if (req.path === "/main/ai/ask" && req.method === "POST") {
                  const body = (req.body || {}) as {
                    prompt?: string;
                    context?: string;
                    today?: string;
                  };
                  const q = String(body.prompt || "")
                    .trim()
                    .slice(0, 2000);
                  if (!q)
                    return {
                      status: 400,
                      body: {
                        error: "Say what you would like me to do first.",
                      },
                    };
                  const ctx = String(body.context || "")
                    .trim()
                    .slice(0, 4000);
                  const today = String(body.today || "").slice(0, 10);

                  const SYSTEM = [
                    "You are the assistant of this person's paper planner, and you can really write things into it.",
                    `Today is ${today || "(not given)"}.`,
                    ctx ? `This is the page they are looking at: ${ctx}` : "",
                    "",
                    "Rules:",
                    "1. Answer in one or two short sentences first, in Chinese, plainly.",
                    "2. If what they said has to be written down (money spent, a thing to do), end the answer with a JSON block in a ```json fence:",
                    '   {"actions":[{"type":"money.add","desc":"breakfast","amount":-5,"category":"餐饮"}]}',
                    "   · Money spent is negative, money received is positive; even one cent is -0.01.",
                    "   · category is one of: 餐饮、交通、购物、住房、水电、娱乐、医疗、学习、人情、工资、奖金、报销、其他.",
                    '   · A to-do: {"type":"todo.add","text":"buy milk"}; without a date it is today.',
                    "3. When nothing has to be written down, answer and give no JSON.",
                    "4. Do not explain the JSON, and do not ask the user to copy anything.",
                  ]
                    .filter(Boolean)
                    .join("\n");

                  try {
                    const { sessionId } = await host.createSession({
                      approvalMode: "deny-all",
                    });
                    await host.run(sessionId, [{ text: SYSTEM }, { text: q }]);
                    return { body: { sessionId } };
                  } catch (e: any) {
                    return {
                      status: 502,
                      body: {
                        error:
                          "The assistant did not start: " +
                          String(e?.message || e),
                      },
                    };
                  }
                }

                if (req.path === "/main/ai/result" && req.method === "GET") {
                  const sid = String(req.query?.sid || "");
                  if (!sid)
                    return { status: 400, body: { error: "missing sid" } };
                  try {
                    const r = await host.sessionResult(sid);
                    return {
                      body: {
                        status: r.status,
                        text: r.text || "",
                        error: r.error || null,
                      },
                    };
                  } catch (e: any) {
                    return {
                      status: 502,
                      body: { error: String(e?.message || e) },
                    };
                  }
                }

                if (req.path === "/main/ai/ready" && req.method === "GET") {
                  const agents = host.listAgents();
                  return {
                    body: { ready: agents.length > 0, agents: agents.length },
                  };
                }

                return {
                  status: 404,
                  body: { error: "no such route", path: req.path },
                };
              },
            },
          },
        };
      },
    },
  },
} satisfies WorkbenchPackage;
