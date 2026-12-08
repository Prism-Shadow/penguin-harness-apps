import fs from "node:fs";
import path from "node:path";
import type {
  WorkbenchPackage,
  WorkbenchResponse,
} from "@prismshadow/penguin-server/plugin";

/**
 * InkLens Workbench server side.
 *
 * The analysis itself runs in the page (segmentation, statistics, charts) so that personal
 * interview and questionnaire data never leaves this machine. The handler only keeps the
 * workbench document — datasets, projects, charts, themes, codebooks, coding logs — in the
 * workbench state so a tab reload or an app update never loses it.
 *
 * Besides the document it exposes one AI route: the page asks the Project's Agent (through the
 * host) to turn a sentence plus a table's column list into a chart plan. Numbers are never asked
 * from the model — it only names columns and operations, the page computes the values.
 */

type SaveBody = { doc?: unknown; revision?: number };

const MAX_BYTES = 24 * 1024 * 1024;

/** 一次「用一句话整理这张表」的 AI 任务；只活在进程内存里。 */
type AiJob = {
  id: string;
  status: "running" | "done" | "error";
  text: string;
  plan: unknown;
  error: string | null;
  at: string;
  prompt: string;
};

const AI_WAIT_MS = 120_000;
const AI_MAX_JOBS = 40;

const asRecord = (v: unknown): Record<string, unknown> =>
  v && typeof v === "object" ? (v as Record<string, unknown>) : {};

/** 从模型回话里抠出第一个 JSON 对象（模型偶尔会套 Markdown 代码块或加解释）。 */
const extractJson = (text: string): unknown => {
  const raw = String(text || "")
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) return null;
  try {
    return JSON.parse(raw.slice(start, end + 1));
  } catch {
    return null;
  }
};

export default {
  modules: {
    Workbench: {
      create({ use }) {
        const host = use.host;
        let writer: Promise<void> = Promise.resolve();

        // AI 任务与串行队列：同一时刻只让模型跑一个请求，避免两条指令互相串味。
        const aiJobs = new Map<string, AiJob>();
        let aiSeq = 0;
        let aiChain: Promise<void> = Promise.resolve();

        const aiModelOf = (
          raw: unknown,
        ): { provider: string; modelId: string } | undefined => {
          const m = asRecord(raw);
          const provider =
            typeof m.provider === "string" ? m.provider.trim() : "";
          const modelId = typeof m.modelId === "string" ? m.modelId.trim() : "";
          return provider && modelId ? { provider, modelId } : undefined;
        };

        /** 一列一行：列名｜类型｜取值数｜范围｜例值（用户允许时才带例值）。 */
        const columnLine = (raw: unknown, withSamples: boolean): string => {
          const c = asRecord(raw);
          const key = String(c.key ?? "").slice(0, 40);
          const type = c.type === "number" ? "数字" : "文字";
          const parts = [`- ${key}｜${type}`];
          const card = Number(c.cardinality);
          if (Number.isFinite(card) && card > 0) parts.push(`${card} 种取值`);
          if (c.range) parts.push(`范围 ${String(c.range).slice(0, 30)}`);
          if (withSamples && Array.isArray(c.sample)) {
            const sample = (c.sample as unknown[])
              .slice(0, 4)
              .map((v) => String(v ?? "").slice(0, 12))
              .filter(Boolean);
            if (sample.length) parts.push(`例：${sample.join("、")}`);
          }
          return parts.join("｜");
        };

        /** 组给模型看的提示词。结构固定，字段名固定，数值一律不让模型写。 */
        const buildPrompt = (body: unknown): string => {
          const b = asRecord(body);
          const ds = asRecord(b.dataset);
          const cols = Array.isArray(ds.columns)
            ? (ds.columns as unknown[])
            : [];
          const chart = asRecord(b.chart);
          const mapping = asRecord(chart.mapping);
          const withSamples = b.samples === true;
          const mapText = ["x", "y", "group", "size"]
            .filter(
              (k) =>
                typeof mapping[k] === "string" && String(mapping[k]).trim(),
            )
            .map((k) => `${k.toUpperCase()}=${String(mapping[k])}`)
            .join("，");
          const rows = Number(ds.rows);
          return [
            "你是「墨析工作台」里的数据整理助手。用户有一张表，想用自然语言把它整理成一张能画的图。",
            "这个会话没有工具：不要尝试调用任何工具，只读下面的内容，回一个 JSON。",
            "",
            `表「${String(ds.name ?? "未命名").slice(0, 60)}」：${Number.isFinite(rows) && rows > 0 ? rows : cols.length} 行，${cols.length} 列`,
            ...cols.slice(0, 40).map((c) => columnLine(c, withSamples)),
            "",
            `当前图：${String(chart.type ?? "未知")}「${String(chart.name ?? "").slice(0, 40)}」${mapText ? `，${mapText}` : ""}`,
            "",
            "用户的话：",
            `「${String(b.prompt ?? "").slice(0, 800)}」`,
            "",
            "只输出一个 JSON 对象（不要 Markdown 代码块、不要任何解释），字段如下：",
            '{"title":"建议图题（不超过 20 字）","chart":"grouped","x":"列名","y":"列名 或 __count__","group":"列名 或 空字符串","aggregate":"sum","filter":null,"sort":"none","topN":0,"network":null,"note":"一句话说明"}',
            "规则：",
            "1. x、y、group、filter.field、network.source、network.target、network.weight 只能用上面列出的列名，不许新编列名。",
            "2. 不要在 JSON 里写任何数字结果；数值由工作台自己算，你只说明「用哪列、怎么分组、怎么聚合」。",
            "3. chart 只能是：bar、hbar、grouped、stacked、percent、line、area、pie、scatter、bubble、network、heatmap、burst、radar、table。",
            "4. aggregate：y 是数字列时用 sum 或 mean；y 为 __count__（数条数）时用 count。",
            '5. 用户说「只看图 4 / 只看某一类」时用 filter：{"field":"图","value":"图4"}，字段名必须是表里的列。',
            '6. 用户要共现或关系网络，且表里有两列词（可选一列次数）时：chart 用 network，network 填 {"source":"列名","target":"列名","weight":"列名或空字符串"}。',
            "7. sort 取 none / desc / asc / alpha；topN 是只保留前几类，0 表示全部。",
            "8. note 用中文一句话说明你的理解；拿不准就沿用当前图型与当前字段。",
          ].join("\n");
        };

        const startAiJob = (body: unknown): AiJob => {
          const b = asRecord(body);
          const id = `ai_${Date.now().toString(36)}_${++aiSeq}`;
          const job: AiJob = {
            id,
            status: "running",
            text: "",
            plan: null,
            error: null,
            at: new Date().toISOString(),
            prompt: String(b.prompt ?? "").slice(0, 400),
          };
          aiJobs.set(id, job);
          if (aiJobs.size > AI_MAX_JOBS) {
            const oldest = aiJobs.keys().next().value;
            if (oldest) aiJobs.delete(oldest);
          }
          const model = aiModelOf(b.model);
          aiChain = aiChain.then(async () => {
            try {
              const created = await host.createSession({
                approvalMode: "deny-all",
                ...(model ? { model } : {}),
              });
              await host.run(created.sessionId, [{ text: buildPrompt(body) }]);
              const started = Date.now();
              for (;;) {
                const snap = await host.sessionResult(created.sessionId);
                if (snap.status === "completed") {
                  job.text = snap.text || "";
                  job.plan = extractJson(job.text);
                  job.status = "done";
                  break;
                }
                if (snap.status === "failed") {
                  job.error = snap.error || "模型返回失败";
                  job.status = "error";
                  break;
                }
                if (Date.now() - started > AI_WAIT_MS) {
                  job.error = "AI 超时（120 秒）";
                  job.status = "error";
                  break;
                }
                await new Promise((resolve) => setTimeout(resolve, 800));
              }
            } catch (error) {
              job.error = String((error as Error)?.message || error);
              job.status = "error";
            }
          });
          return job;
        };

        // 保存前留一份快照：误删、误清空之后还能找回来。
        // 数据量变了就立刻留（删除 / 清空 / 导入都算），否则最多每分钟留一份，
        // 免得连续输入把有用的版本挤出轮换。
        const KEEP_BACKUPS = 24;
        let lastSnapshotAt = 0;
        const shapeOf = (state: unknown) => {
          const doc =
            (state as { doc?: Record<string, unknown> } | null)?.doc ?? {};
          const datasets = Array.isArray(doc.datasets) ? doc.datasets : [];
          const rows = datasets.reduce(
            (n, x) =>
              n +
              (Array.isArray((x as { records?: unknown[] })?.records)
                ? (x as { records: unknown[] }).records.length
                : 0),
            0,
          );
          const charts = Array.isArray(doc.charts) ? doc.charts.length : 0;
          const projects = Array.isArray(doc.projects)
            ? doc.projects.length
            : 0;
          return `${datasets.length}/${rows}/${charts}/${projects}`;
        };
        const snapshotDue = (previous: unknown, next: unknown) => {
          if (Date.now() - lastSnapshotAt > 60_000) return true;
          return shapeOf(previous) !== shapeOf(next);
        };
        const snapshot = (state: unknown) => {
          if (!state) return;
          const dir = path.join(host.dataPaths().dataDir, "backups");
          fs.mkdirSync(dir, { recursive: true });
          const stamp = new Date().toISOString().replace(/[:.]/g, "-");
          fs.writeFileSync(
            path.join(dir, `state-${stamp}.json`),
            JSON.stringify(state),
          );
          const files = fs
            .readdirSync(dir)
            .filter((n) => /^state-.+\.json$/.test(n))
            .sort();
          for (const name of files.slice(
            0,
            Math.max(0, files.length - KEEP_BACKUPS),
          )) {
            fs.rmSync(path.join(dir, name), { force: true });
          }
          lastSnapshotAt = Date.now();
        };

        const readDoc = () => {
          const state = host.getState();
          if (
            state &&
            typeof state === "object" &&
            "doc" in (state as Record<string, unknown>)
          ) {
            const s = state as {
              doc?: unknown;
              revision?: unknown;
              savedAt?: unknown;
            };
            return {
              doc: s.doc ?? null,
              revision: typeof s.revision === "number" ? s.revision : 0,
              savedAt: typeof s.savedAt === "string" ? s.savedAt : null,
            };
          }
          return { doc: null, revision: 0, savedAt: null };
        };

        return {
          api: {
            main: {
              async handle(req): Promise<WorkbenchResponse> {
                if (req.path === "/health") {
                  return { body: { ok: true, workbench: "inklens" } };
                }

                /* ---------- AI：把一句话 + 表结构交给本项目的 Agent ---------- */
                if (req.path === "/ai/ping") {
                  try {
                    const agents = host.listAgents();
                    return { body: { ok: true, agents: agents.length } };
                  } catch (error) {
                    return {
                      body: {
                        ok: false,
                        error: String((error as Error)?.message || error),
                      },
                    };
                  }
                }

                if (req.path === "/ai/plan" && req.method === "POST") {
                  const body = asRecord(req.body);
                  if (typeof body.prompt !== "string" || !body.prompt.trim()) {
                    return { status: 400, body: { error: "prompt 不能为空" } };
                  }
                  const job = startAiJob(req.body);
                  return { body: { jobId: job.id, status: job.status } };
                }

                if (req.path === "/ai/plan" && req.method === "GET") {
                  const id = String(req.query?.id ?? "");
                  const job = aiJobs.get(id);
                  if (!job) {
                    return {
                      status: 404,
                      body: { error: "没有这个任务（可能服务重启过）" },
                    };
                  }
                  return {
                    body: {
                      jobId: job.id,
                      status: job.status,
                      text: job.text,
                      plan: job.plan,
                      error: job.error,
                    },
                  };
                }

                if (req.path === "/state" && req.method === "GET") {
                  return { body: readDoc() };
                }

                if (req.path === "/state" && req.method === "POST") {
                  const body = (req.body ?? {}) as SaveBody;
                  if (!body.doc || typeof body.doc !== "object") {
                    return { status: 400, body: { error: "doc 必须是对象" } };
                  }
                  let serialized = "";
                  try {
                    serialized = JSON.stringify(body.doc);
                  } catch {
                    return { status: 400, body: { error: "文档无法序列化" } };
                  }
                  if (serialized.length > MAX_BYTES) {
                    return {
                      status: 413,
                      body: { error: "项目数据超过 24MB，请拆分项目后保存" },
                    };
                  }
                  const current = readDoc();
                  const incoming =
                    typeof body.revision === "number" ? body.revision : -1;
                  if (incoming >= 0 && incoming < current.revision) {
                    return {
                      status: 409,
                      body: { ...current, error: "本地文档已过期，请重新加载" },
                    };
                  }
                  const next = {
                    doc: body.doc,
                    revision: current.revision + 1,
                    savedAt: new Date().toISOString(),
                  };
                  const previous = current.doc ? current : null;
                  // Serialize read/modify/write so two tabs cannot interleave saves.
                  writer = writer.then(async () => {
                    if (previous) {
                      try {
                        if (snapshotDue(previous, next)) snapshot(previous);
                      } catch (error) {
                        host.log(`snapshot failed: ${String(error)}`);
                      }
                    }
                    await host.setState(next);
                  });
                  try {
                    await writer;
                  } catch (error) {
                    return {
                      status: 500,
                      body: {
                        error: "保存失败，请重试",
                        detail: String(error),
                      },
                    };
                  }
                  return {
                    body: {
                      ok: true,
                      revision: next.revision,
                      savedAt: next.savedAt,
                    },
                  };
                }

                return { status: 404, body: { error: "no such route" } };
              },
            },
          },
        };
      },
    },
  },
} satisfies WorkbenchPackage;
