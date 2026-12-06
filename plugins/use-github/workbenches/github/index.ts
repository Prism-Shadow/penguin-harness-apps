import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import {
  lstat,
  mkdir,
  readdir,
  readFile,
  rename,
  rm,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import type {
  WorkbenchHost,
  WorkbenchPackage,
  WorkbenchResponse,
} from "@prismshadow/penguin-server/plugin";

type ItemKind = "issue" | "pr";
type KindFilter = "all" | ItemKind;
type ScopeFilter = "involves" | "author" | "assignee" | "review-requested";
type StateFilter = "open" | "closed" | "all";

interface UserPrefs {
  kind: KindFilter;
  scope: ScopeFilter;
  state: StateFilter;
  repo: string;
}

interface StoredState {
  prefs?: Partial<UserPrefs>;
}

interface GhLabel {
  name: string;
  color?: string;
  description?: string;
}

interface GhAuthor {
  login?: string;
  name?: string;
}

interface SearchRawItem {
  number: number;
  title: string;
  state: string;
  isDraft?: boolean;
  repository?: { name?: string; nameWithOwner?: string };
  url: string;
  updatedAt: string;
  author?: GhAuthor;
  labels?: GhLabel[];
  commentsCount?: number;
}

interface NormalizedItem {
  id: string;
  kind: ItemKind;
  number: number;
  title: string;
  state: "open" | "closed" | "merged";
  isDraft: boolean;
  repo: string;
  url: string;
  updatedAt: string;
  author: string;
  labels: GhLabel[];
  commentsCount: number;
}

interface CachedDetailEntry {
  kind: ItemKind;
  repo: string;
  number: number;
  detail: Record<string, unknown>;
  cachedAt: number;
}

interface CachedItemsEntry {
  key: string;
  items: NormalizedItem[];
  cachedAt: number;
}

const REPO_RE = /^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/;
const ISSUE_SEARCH_FIELDS =
  "number,title,state,repository,url,updatedAt,author,labels,commentsCount";
const PR_SEARCH_FIELDS =
  "number,title,state,isDraft,repository,url,updatedAt,author,labels,commentsCount";
const ISSUE_VIEW_FIELDS =
  "number,title,state,stateReason,body,author,createdAt,updatedAt,closedAt,labels,assignees,comments,url";
const PR_VIEW_FIELDS =
  "number,title,state,isDraft,body,author,createdAt,updatedAt,mergedAt,closedAt,baseRefName,headRefName,mergeable,reviewDecision,additions,deletions,changedFiles,labels,assignees,reviewRequests,reviews,comments,commits,files,statusCheckRollup,url";

const ITEMS_CACHE_TTL_MS = 90 * 1000;
const DETAIL_CACHE_TTL_MS = 10 * 60 * 1000;
const MAX_DISK_CACHE_FILES = 200;

export type GhRunner = (args: string[], timeoutMs?: number) => Promise<string>;

function defaultRunGh(args: string[], timeoutMs = 20_000): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(
      "gh",
      args,
      {
        timeout: timeoutMs,
        maxBuffer: 10 * 1024 * 1024,
        windowsHide: true,
        env: { ...process.env, GH_PAGER: "cat", NO_COLOR: "1" },
      },
      (err, stdout, stderr) => {
        if (err) {
          const msg = (
            stderr ||
            stdout ||
            err.message ||
            "gh command failed"
          ).trim();
          reject(new Error(msg));
          return;
        }
        resolve(stdout);
      },
    );
  });
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function asKindFilter(v: unknown): KindFilter {
  return v === "issue" || v === "pr" || v === "all" ? v : "all";
}

function asScopeFilter(v: unknown): ScopeFilter {
  return v === "involves" ||
    v === "author" ||
    v === "assignee" ||
    v === "review-requested"
    ? v
    : "involves";
}

function asStateFilter(v: unknown): StateFilter {
  return v === "open" || v === "closed" || v === "all" ? v : "open";
}

function normalizeState(raw: string): "open" | "closed" | "merged" {
  const lower = raw.toLowerCase();
  if (lower === "merged") return "merged";
  if (lower === "closed") return "closed";
  return "open";
}

function normalizeSearchItem(
  raw: SearchRawItem,
  kind: ItemKind,
): NormalizedItem {
  const repo = raw.repository?.nameWithOwner || "";
  return {
    id: `${kind}:${repo}#${raw.number}`,
    kind,
    number: raw.number,
    title: raw.title,
    state: normalizeState(raw.state),
    isDraft: Boolean(raw.isDraft),
    repo,
    url: raw.url,
    updatedAt: raw.updatedAt,
    author: raw.author?.login || raw.author?.name || "unknown",
    labels: Array.isArray(raw.labels) ? raw.labels : [],
    commentsCount:
      typeof raw.commentsCount === "number" ? raw.commentsCount : 0,
  };
}

function readPrefs(host: WorkbenchHost): UserPrefs {
  const raw = host.getState();
  const stored = isRecord(raw) ? (raw as StoredState) : {};
  const prefs = isRecord(stored.prefs) ? stored.prefs : {};
  const repo =
    typeof prefs.repo === "string" && REPO_RE.test(prefs.repo)
      ? prefs.repo
      : "";
  return {
    kind: asKindFilter(prefs.kind),
    scope: asScopeFilter(prefs.scope),
    state: asStateFilter(prefs.state),
    repo,
  };
}

function buildSearchArgs(
  subcommand: "issues" | "prs",
  opts: {
    scope: ScopeFilter;
    state: StateFilter;
    repo: string;
    q: string;
    limit: number;
  },
): string[] {
  const args = ["search", subcommand];
  if (opts.scope === "author") args.push("--author=@me");
  else if (opts.scope === "assignee") args.push("--assignee=@me");
  else if (opts.scope === "review-requested" && subcommand === "prs") {
    args.push("--review-requested=@me");
  } else {
    args.push("--involves=@me");
  }

  if (opts.state === "open" || opts.state === "closed") {
    args.push(`--state=${opts.state}`);
  }
  if (opts.repo) {
    args.push("--repo", opts.repo);
  }
  args.push(
    "--sort",
    "updated",
    "--order",
    "desc",
    "--limit",
    String(opts.limit),
    "--json",
    subcommand === "issues" ? ISSUE_SEARCH_FIELDS : PR_SEARCH_FIELDS,
  );
  if (opts.q) {
    args.push("--", opts.q);
  }
  return args;
}

function parseRepoAndNumber(
  kindRaw: unknown,
  repoRaw: unknown,
  numberRaw: unknown,
): { kind: ItemKind; repo: string; number: number } | { error: string } {
  if (kindRaw !== "issue" && kindRaw !== "pr") {
    return { error: "kind 必须是 issue 或 pr" };
  }
  if (typeof repoRaw !== "string" || !REPO_RE.test(repoRaw.trim())) {
    return { error: "repo 格式无效，应为 owner/repo" };
  }
  const num =
    typeof numberRaw === "number"
      ? numberRaw
      : typeof numberRaw === "string"
        ? Number.parseInt(numberRaw, 10)
        : Number.NaN;
  if (!Number.isInteger(num) || num <= 0) {
    return { error: "number 必须是正整数" };
  }
  return { kind: kindRaw, repo: repoRaw.trim(), number: num };
}

function hashKey(prefix: string, key: string): string {
  const digest = createHash("sha256")
    .update(`v2:${key}`)
    .digest("hex")
    .slice(0, 28);
  return `${prefix}-${digest}.json`;
}

export function createGithubWorkbench(
  runGh: GhRunner = defaultRunGh,
): WorkbenchPackage {
  const runGhJson = async <T>(
    args: string[],
    timeoutMs = 20_000,
  ): Promise<T> => {
    const out = await runGh(args, timeoutMs);
    try {
      return JSON.parse(out) as T;
    } catch {
      throw new Error("gh 返回了无法解析的 JSON 数据");
    }
  };

  return {
    modules: {
      Workbench: {
        create({ use }) {
          const host = use.host;
          const { cacheDir } = host.dataPaths();
          let stateQueue: Promise<void> = Promise.resolve();
          let cacheDirReady = false;

          const detailMemory = new Map<string, CachedDetailEntry>();
          const itemsMemory = new Map<string, CachedItemsEntry>();
          const inflightDetails = new Map<string, Promise<CachedDetailEntry>>();
          const inflightItems = new Map<string, Promise<CachedItemsEntry>>();

          const ensureCacheDir = async () => {
            if (cacheDirReady) return;
            await mkdir(cacheDir, { recursive: true });
            cacheDirReady = true;
          };

          const readDiskJson = async <T>(
            fileName: string,
          ): Promise<T | null> => {
            try {
              await ensureCacheDir();
              const bytes = await readFile(path.join(cacheDir, fileName));
              const raw = new TextDecoder().decode(bytes);
              return JSON.parse(raw) as T;
            } catch {
              return null;
            }
          };

          const writeDiskJson = async (
            fileName: string,
            data: unknown,
          ): Promise<void> => {
            try {
              await ensureCacheDir();
              const target = path.join(cacheDir, fileName);
              const tmp = `${target}.${Date.now()}.tmp`;
              await writeFile(tmp, JSON.stringify(data));
              await rename(tmp, target);
            } catch {
              // Disk cache is best-effort; never fail a request over it.
            }
          };

          const pruneDiskCache = async (): Promise<void> => {
            try {
              await ensureCacheDir();
              const dirents = await readdir(cacheDir, { withFileTypes: true });
              const jsonFiles = dirents
                .map((d) => d.name)
                .filter((n) => n.endsWith(".json"));
              if (jsonFiles.length <= MAX_DISK_CACHE_FILES) return;
              const entries = await Promise.all(
                jsonFiles.map(async (name) => {
                  try {
                    const st = await lstat(path.join(cacheDir, name));
                    return { name, mtimeMs: st.mtimeMs };
                  } catch {
                    return { name, mtimeMs: 0 };
                  }
                }),
              );
              entries.sort((a, b) => a.mtimeMs - b.mtimeMs);
              const toDelete = entries.slice(
                0,
                entries.length - MAX_DISK_CACHE_FILES,
              );
              await Promise.all(
                toDelete.map((e) =>
                  rm(path.join(cacheDir, e.name), {
                    recursive: true,
                    force: true,
                  }),
                ),
              );
            } catch {
              // Ignore cleanup errors.
            }
          };

          const clearItemsCache = async (): Promise<void> => {
            itemsMemory.clear();
            try {
              await ensureCacheDir();
              const dirents = await readdir(cacheDir, { withFileTypes: true });
              await Promise.all(
                dirents
                  .map((d) => d.name)
                  .filter((n) => n.startsWith("items-") && n.endsWith(".json"))
                  .map((n) =>
                    rm(path.join(cacheDir, n), {
                      recursive: true,
                      force: true,
                    }),
                  ),
              );
            } catch {
              // Ignore cleanup errors.
            }
          };

          const clearDetailCache = async (
            kind: ItemKind,
            repo: string,
            number: number,
          ): Promise<void> => {
            const key = `${kind}:${repo}#${number}`;
            detailMemory.delete(key);
            try {
              await rm(path.join(cacheDir, hashKey("detail", key)), {
                recursive: true,
                force: true,
              });
            } catch {
              // Ignore cleanup errors.
            }
          };

          const clearAllCache = async (): Promise<void> => {
            detailMemory.clear();
            itemsMemory.clear();
            try {
              await ensureCacheDir();
              const dirents = await readdir(cacheDir, { withFileTypes: true });
              await Promise.all(
                dirents
                  .map((d) => d.name)
                  .filter((n) => n.endsWith(".json"))
                  .map((n) =>
                    rm(path.join(cacheDir, n), {
                      recursive: true,
                      force: true,
                    }),
                  ),
              );
            } catch {
              // Ignore cleanup errors.
            }
          };

          const fetchDetailLive = async (
            kind: ItemKind,
            repo: string,
            number: number,
          ): Promise<CachedDetailEntry> => {
            const key = `${kind}:${repo}#${number}`;
            const existing = inflightDetails.get(key);
            if (existing) return existing;

            const p = (async (): Promise<CachedDetailEntry> => {
              const args =
                kind === "issue"
                  ? [
                      "issue",
                      "view",
                      String(number),
                      "-R",
                      repo,
                      "--json",
                      ISSUE_VIEW_FIELDS,
                    ]
                  : [
                      "pr",
                      "view",
                      String(number),
                      "-R",
                      repo,
                      "--json",
                      PR_VIEW_FIELDS,
                    ];
              const detail = await runGhJson<Record<string, unknown>>(args);
              const entry: CachedDetailEntry = {
                kind,
                repo,
                number,
                detail,
                cachedAt: Date.now(),
              };
              detailMemory.set(key, entry);
              void writeDiskJson(hashKey("detail", key), entry).then(() =>
                pruneDiskCache(),
              );
              return entry;
            })();

            inflightDetails.set(key, p);
            try {
              return await p;
            } finally {
              if (inflightDetails.get(key) === p) inflightDetails.delete(key);
            }
          };

          const fetchItemsLive = async (
            key: string,
            opts: {
              kind: KindFilter;
              scope: ScopeFilter;
              state: StateFilter;
              repo: string;
              q: string;
              limit: number;
            },
          ): Promise<CachedItemsEntry> => {
            const existing = inflightItems.get(key);
            if (existing) return existing;

            const p = (async (): Promise<CachedItemsEntry> => {
              const wantIssues =
                (opts.kind === "all" || opts.kind === "issue") &&
                opts.scope !== "review-requested";
              const wantPrs = opts.kind === "all" || opts.kind === "pr";

              const tasks: Array<Promise<NormalizedItem[]>> = [];
              if (wantIssues) {
                tasks.push(
                  runGhJson<SearchRawItem[]>(
                    buildSearchArgs("issues", {
                      scope: opts.scope,
                      state: opts.state,
                      repo: opts.repo,
                      q: opts.q,
                      limit: opts.limit,
                    }),
                  ).then((rows) =>
                    rows.map((row) => normalizeSearchItem(row, "issue")),
                  ),
                );
              }
              if (wantPrs) {
                tasks.push(
                  runGhJson<SearchRawItem[]>(
                    buildSearchArgs("prs", {
                      scope: opts.scope,
                      state: opts.state,
                      repo: opts.repo,
                      q: opts.q,
                      limit: opts.limit,
                    }),
                  ).then((rows) =>
                    rows.map((row) => normalizeSearchItem(row, "pr")),
                  ),
                );
              }

              const settled = await Promise.all(tasks);
              const items = settled
                .flat()
                .sort(
                  (a, b) =>
                    new Date(b.updatedAt).getTime() -
                    new Date(a.updatedAt).getTime(),
                );

              const entry: CachedItemsEntry = {
                key,
                items,
                cachedAt: Date.now(),
              };
              itemsMemory.set(key, entry);
              void writeDiskJson(hashKey("items", key), entry);
              return entry;
            })();

            inflightItems.set(key, p);
            try {
              return await p;
            } finally {
              if (inflightItems.get(key) === p) inflightItems.delete(key);
            }
          };

          const updatePrefs = (
            patch: Partial<UserPrefs>,
          ): Promise<UserPrefs> => {
            const next = stateQueue.then(async () => {
              const raw = host.getState();
              const base = isRecord(raw) ? { ...raw } : {};
              const current = readPrefs(host);
              const merged: UserPrefs = {
                kind:
                  patch.kind !== undefined
                    ? asKindFilter(patch.kind)
                    : current.kind,
                scope:
                  patch.scope !== undefined
                    ? asScopeFilter(patch.scope)
                    : current.scope,
                state:
                  patch.state !== undefined
                    ? asStateFilter(patch.state)
                    : current.state,
                repo:
                  patch.repo !== undefined
                    ? typeof patch.repo === "string" &&
                      REPO_RE.test(patch.repo.trim())
                      ? patch.repo.trim()
                      : ""
                    : current.repo,
              };
              await host.setState({ ...base, prefs: merged });
              return merged;
            });
            stateQueue = next.then(
              () => undefined,
              () => undefined,
            );
            return next;
          };

          return {
            api: {
              main: {
                async handle(req): Promise<WorkbenchResponse> {
                  try {
                    if (req.path === "/status" && req.method === "GET") {
                      try {
                        const user = await runGhJson<{
                          login: string;
                          name?: string | null;
                          avatar_url?: string;
                          html_url?: string;
                        }>(["api", "user"]);
                        return {
                          body: {
                            authenticated: true,
                            user: {
                              login: user.login,
                              name: user.name || user.login,
                              avatarUrl: user.avatar_url || "",
                              htmlUrl:
                                user.html_url ||
                                `https://github.com/${user.login}`,
                            },
                          },
                        };
                      } catch (err) {
                        return {
                          status: 200,
                          body: {
                            authenticated: false,
                            error:
                              err instanceof Error
                                ? err.message
                                : "GitHub CLI 未登录或不可用",
                          },
                        };
                      }
                    }

                    if (req.path === "/prefs" && req.method === "GET") {
                      return { body: { prefs: readPrefs(host) } };
                    }

                    if (req.path === "/prefs" && req.method === "POST") {
                      const body = isRecord(req.body) ? req.body : {};
                      const prefs = await updatePrefs({
                        kind: body.kind as KindFilter | undefined,
                        scope: body.scope as ScopeFilter | undefined,
                        state: body.state as StateFilter | undefined,
                        repo: body.repo as string | undefined,
                      });
                      return { body: { prefs } };
                    }

                    if (req.path === "/cache/clear" && req.method === "POST") {
                      await clearAllCache();
                      return { body: { ok: true } };
                    }

                    if (req.path === "/items" && req.method === "GET") {
                      const kind = asKindFilter(req.query.kind);
                      const scope = asScopeFilter(req.query.scope);
                      const state = asStateFilter(req.query.state);
                      const repoRaw = (req.query.repo || "").trim();
                      if (repoRaw && !REPO_RE.test(repoRaw)) {
                        return {
                          status: 400,
                          body: { error: "仓库名格式无效，应为 owner/repo" },
                        };
                      }
                      const q = (req.query.q || "").trim();
                      const rawLimit = Number.parseInt(
                        req.query.limit || "30",
                        10,
                      );
                      const limit = Number.isFinite(rawLimit)
                        ? Math.min(Math.max(rawLimit, 1), 50)
                        : 30;
                      const force =
                        req.query.force === "1" || req.query.force === "true";

                      const cacheKey = JSON.stringify({
                        kind,
                        scope,
                        state,
                        repo: repoRaw,
                        q,
                        limit,
                      });
                      if (!force) {
                        let cached = itemsMemory.get(cacheKey) ?? null;
                        if (!cached) {
                          cached = await readDiskJson<CachedItemsEntry>(
                            hashKey("items", cacheKey),
                          );
                          if (cached) itemsMemory.set(cacheKey, cached);
                        }
                        if (
                          cached &&
                          Date.now() - cached.cachedAt < ITEMS_CACHE_TTL_MS
                        ) {
                          return {
                            body: {
                              items: cached.items,
                              fromCache: true,
                              cachedAt: cached.cachedAt,
                            },
                          };
                        }
                      }

                      const fresh = await fetchItemsLive(cacheKey, {
                        kind,
                        scope,
                        state,
                        repo: repoRaw,
                        q,
                        limit,
                      });
                      return {
                        body: {
                          items: fresh.items,
                          fromCache: false,
                          cachedAt: fresh.cachedAt,
                        },
                      };
                    }

                    if (req.path === "/detail" && req.method === "GET") {
                      const parsed = parseRepoAndNumber(
                        req.query.kind,
                        req.query.repo,
                        req.query.number,
                      );
                      if ("error" in parsed) {
                        return { status: 400, body: { error: parsed.error } };
                      }
                      const force =
                        req.query.force === "1" || req.query.force === "true";
                      const expectedUpdatedAt = (
                        req.query.updatedAt || ""
                      ).trim();
                      const key = `${parsed.kind}:${parsed.repo}#${parsed.number}`;

                      if (!force) {
                        let cached = detailMemory.get(key) ?? null;
                        if (!cached) {
                          cached = await readDiskJson<CachedDetailEntry>(
                            hashKey("detail", key),
                          );
                          if (cached) detailMemory.set(key, cached);
                        }
                        if (cached) {
                          const cachedUpdatedAt =
                            typeof cached.detail.updatedAt === "string"
                              ? cached.detail.updatedAt
                              : "";
                          const notOlderThanList =
                            !expectedUpdatedAt ||
                            (cachedUpdatedAt !== "" &&
                              new Date(cachedUpdatedAt).getTime() >=
                                new Date(expectedUpdatedAt).getTime());
                          const withinTtl =
                            Date.now() - cached.cachedAt < DETAIL_CACHE_TTL_MS;

                          if (
                            notOlderThanList &&
                            (Boolean(expectedUpdatedAt) || withinTtl)
                          ) {
                            return {
                              body: {
                                kind: cached.kind,
                                repo: cached.repo,
                                detail: cached.detail,
                                fromCache: true,
                                cachedAt: cached.cachedAt,
                              },
                            };
                          }
                        }
                      }

                      const fresh = await fetchDetailLive(
                        parsed.kind,
                        parsed.repo,
                        parsed.number,
                      );
                      return {
                        body: {
                          kind: fresh.kind,
                          repo: fresh.repo,
                          detail: fresh.detail,
                          fromCache: false,
                          cachedAt: fresh.cachedAt,
                        },
                      };
                    }

                    if (req.path === "/comment" && req.method === "POST") {
                      const body = isRecord(req.body) ? req.body : {};
                      const parsed = parseRepoAndNumber(
                        body.kind,
                        body.repo,
                        body.number,
                      );
                      if ("error" in parsed) {
                        return { status: 400, body: { error: parsed.error } };
                      }
                      const text =
                        typeof body.body === "string" ? body.body.trim() : "";
                      if (!text) {
                        return {
                          status: 400,
                          body: { error: "评论内容不能为空" },
                        };
                      }
                      await runGh([
                        parsed.kind === "issue" ? "issue" : "pr",
                        "comment",
                        String(parsed.number),
                        "-R",
                        parsed.repo,
                        "--body",
                        text,
                      ]);
                      await Promise.all([
                        clearDetailCache(
                          parsed.kind,
                          parsed.repo,
                          parsed.number,
                        ),
                        clearItemsCache(),
                      ]);
                      return { body: { ok: true } };
                    }

                    if (req.path === "/state" && req.method === "POST") {
                      const body = isRecord(req.body) ? req.body : {};
                      const parsed = parseRepoAndNumber(
                        body.kind,
                        body.repo,
                        body.number,
                      );
                      if ("error" in parsed) {
                        return { status: 400, body: { error: parsed.error } };
                      }
                      const action = body.action;
                      if (action !== "close" && action !== "reopen") {
                        return {
                          status: 400,
                          body: { error: "action 必须是 close 或 reopen" },
                        };
                      }
                      const comment =
                        typeof body.comment === "string"
                          ? body.comment.trim()
                          : "";
                      const args = [
                        parsed.kind === "issue" ? "issue" : "pr",
                        action,
                        String(parsed.number),
                        "-R",
                        parsed.repo,
                      ];
                      if (comment) {
                        args.push("--comment", comment);
                      }
                      if (
                        parsed.kind === "issue" &&
                        action === "close" &&
                        (body.reason === "completed" ||
                          body.reason === "not planned")
                      ) {
                        args.push("--reason", body.reason);
                      }
                      await runGh(args);
                      await Promise.all([
                        clearDetailCache(
                          parsed.kind,
                          parsed.repo,
                          parsed.number,
                        ),
                        clearItemsCache(),
                      ]);
                      return { body: { ok: true } };
                    }

                    if (req.path === "/issue" && req.method === "POST") {
                      const body = isRecord(req.body) ? req.body : {};
                      const repo =
                        typeof body.repo === "string" ? body.repo.trim() : "";
                      if (!REPO_RE.test(repo)) {
                        return {
                          status: 400,
                          body: { error: "仓库格式无效，应为 owner/repo" },
                        };
                      }
                      const title =
                        typeof body.title === "string" ? body.title.trim() : "";
                      if (!title) {
                        return {
                          status: 400,
                          body: { error: "Issue 标题不能为空" },
                        };
                      }
                      const issueBody =
                        typeof body.body === "string" ? body.body : "";
                      const stdout = await runGh([
                        "issue",
                        "create",
                        "-R",
                        repo,
                        "--title",
                        title,
                        "--body",
                        issueBody,
                      ]);
                      const url = stdout.trim().split(/\s+/).pop() || "";
                      const match = url.match(/\/issues\/(\d+)$/);
                      const number = match
                        ? Number.parseInt(match[1], 10)
                        : null;
                      await clearItemsCache();
                      return { body: { ok: true, url, number, repo } };
                    }

                    return { status: 404, body: { error: "未知接口路径" } };
                  } catch (err) {
                    const message =
                      err instanceof Error ? err.message : "操作失败";
                    host.log(`GitHub workbench error: ${message}`);
                    return { status: 500, body: { error: message } };
                  }
                },
              },
            },
          };
        },
      },
    },
  };
}

const workbench = createGithubWorkbench();
export default workbench satisfies WorkbenchPackage;
