import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { createRoot } from "react-dom/client";
import {
  Badge,
  Button,
  EmptyState,
  Input,
  Link,
  Modal,
  Notice,
  Pill,
  Prose,
  SearchInput,
  Segmented,
  Select,
  Spinner,
  Textarea,
  Toaster,
  Waiting,
  toastError,
  toastSuccess,
} from "@prismshadow/penguin-ui";
import {
  ArrowLeftIcon,
  BranchIcon,
  CheckSmallIcon,
  ChevronIcon,
  CommentIcon,
  CopyIcon,
  GitHubMark,
  ItemKindIcon,
  PlusIcon,
  RefreshIcon,
} from "./icons.js";
import type {
  AuthStatus,
  GhCheckRun,
  GhItem,
  IssueDetail,
  ItemKind,
  KindFilter,
  PrDetail,
  ScopeFilter,
  StateFilter,
  UserPrefs,
} from "./types.js";

const DEFAULT_PREFS: UserPrefs = {
  kind: "all",
  scope: "involves",
  state: "open",
  repo: "",
};

async function apiJson<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`../api${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...(init?.headers ?? {}),
    },
  });
  const text = await res.text();
  let parsed: unknown = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = null;
    }
  }
  if (!res.ok) {
    const errMsg =
      typeof parsed === "object" &&
      parsed !== null &&
      "error" in parsed &&
      typeof (parsed as { error?: unknown }).error === "string"
        ? (parsed as { error: string }).error
        : `请求失败 (HTTP ${res.status})`;
    throw new Error(errMsg);
  }
  return parsed as T;
}

function formatRelativeTime(iso: string): string {
  const ts = new Date(iso).getTime();
  if (!Number.isFinite(ts)) return "";
  const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
  if (diffSec < 60) return "刚刚";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin} 分钟前`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour} 小时前`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 30) return `${diffDay} 天前`;
  return new Date(iso).toLocaleDateString("zh-CN");
}

function formatFullTime(iso?: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function stateBadgeProps(
  state: string,
  isDraft?: boolean,
): { tone: "success" | "danger" | "done" | "neutral"; label: string } {
  const s = state.toLowerCase();
  if (s === "merged") return { tone: "done", label: "已合并" };
  if (s === "closed") return { tone: "danger", label: "已关闭" };
  if (isDraft) return { tone: "neutral", label: "草稿" };
  return { tone: "success", label: "开启中" };
}

function reviewBadgeProps(decision?: string | null): {
  tone: "success" | "attention" | "danger" | "neutral";
  label: string;
} | null {
  if (!decision) return null;
  if (decision === "APPROVED") return { tone: "success", label: "已批准" };
  if (decision === "CHANGES_REQUESTED")
    return { tone: "danger", label: "需要修改" };
  if (decision === "REVIEW_REQUIRED")
    return { tone: "attention", label: "待评审" };
  return { tone: "neutral", label: decision };
}

function mergeableBadgeProps(mergeable?: string): {
  tone: "success" | "danger" | "neutral";
  label: string;
} | null {
  if (!mergeable || mergeable === "UNKNOWN") return null;
  if (mergeable === "MERGEABLE") return { tone: "success", label: "可合并" };
  if (mergeable === "CONFLICTING") return { tone: "danger", label: "存在冲突" };
  return null;
}

function summarizeChecks(checks: GhCheckRun[] | undefined) {
  const list = checks ?? [];
  let passed = 0;
  let failed = 0;
  let pending = 0;
  for (const c of list) {
    const conclusion = (c.conclusion || "").toUpperCase();
    const state = (c.state || c.status || "").toUpperCase();
    if (
      conclusion === "FAILURE" ||
      conclusion === "TIMED_OUT" ||
      conclusion === "ACTION_REQUIRED" ||
      state === "FAILURE" ||
      state === "ERROR"
    ) {
      failed++;
    } else if (
      state === "IN_PROGRESS" ||
      state === "QUEUED" ||
      state === "PENDING" ||
      state === "WAITING" ||
      (!conclusion && state !== "COMPLETED" && state !== "SUCCESS")
    ) {
      pending++;
    } else {
      passed++;
    }
  }
  return { total: list.length, passed, failed, pending };
}

function checkStatusTone(check: GhCheckRun): {
  tone: "success" | "danger" | "attention" | "neutral";
  label: string;
  rank: number;
} {
  const conclusion = (check.conclusion || "").toUpperCase();
  const state = (check.state || check.status || "").toUpperCase();
  if (conclusion === "SKIPPED" || conclusion === "NEUTRAL") {
    return {
      tone: "neutral",
      label: conclusion === "SKIPPED" ? "已跳过" : "中性",
      rank: 3,
    };
  }
  if (conclusion === "SUCCESS" || state === "SUCCESS") {
    return { tone: "success", label: "通过", rank: 2 };
  }
  if (
    conclusion === "FAILURE" ||
    conclusion === "TIMED_OUT" ||
    conclusion === "ACTION_REQUIRED" ||
    state === "FAILURE" ||
    state === "ERROR"
  ) {
    return { tone: "danger", label: "失败", rank: 0 };
  }
  if (
    state === "IN_PROGRESS" ||
    state === "QUEUED" ||
    state === "PENDING" ||
    state === "WAITING" ||
    !conclusion
  ) {
    return { tone: "attention", label: "运行中", rank: 1 };
  }
  return { tone: "neutral", label: conclusion || state, rank: 3 };
}

function fileChangeLabel(changeType?: string): {
  tone: "success" | "danger" | "attention" | "neutral";
  short: string;
} {
  const t = (changeType || "").toUpperCase();
  if (t === "ADDED") return { tone: "success", short: "A" };
  if (t === "DELETED") return { tone: "danger", short: "D" };
  if (t === "RENAMED") return { tone: "attention", short: "R" };
  return { tone: "neutral", short: "M" };
}

function safeHexColor(hex?: string): string {
  if (!hex) return "#6b7280";
  const cleaned = hex.replace(/^#/, "");
  return /^[0-9a-fA-F]{6}$/.test(cleaned) ? `#${cleaned}` : "#6b7280";
}

function isImeComposing(e: KeyboardEvent<HTMLElement>): boolean {
  return e.nativeEvent.isComposing || e.keyCode === 229;
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}

function splitRepo(repo: string): { owner: string; name: string } {
  const idx = repo.indexOf("/");
  if (idx <= 0) return { owner: "", name: repo };
  return { owner: repo.slice(0, idx + 1), name: repo.slice(idx + 1) };
}

interface RepoOption {
  repo: string;
  count: number | null;
}

const REPO_CATALOG_KEY = "github-workbench.repo-catalog";

function loadRepoCatalog(): string[] {
  try {
    const raw = window.localStorage.getItem(REPO_CATALOG_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (repo): repo is string => typeof repo === "string" && repo.length > 0,
    );
  } catch {
    return [];
  }
}

function saveRepoCatalog(repos: string[]) {
  try {
    window.localStorage.setItem(REPO_CATALOG_KEY, JSON.stringify(repos));
  } catch {
    // localStorage may be unavailable; the filter still works for the current session.
  }
}

function RepoPicker({
  value,
  options,
  onChange,
}: {
  value: string;
  options: RepoOption[];
  onChange: (repo: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const searchRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLUListElement | null>(null);

  const entries = useMemo<RepoOption[]>(
    () => [{ repo: "", count: null }, ...options],
    [options],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    return entries.filter(
      (entry) => !entry.repo || entry.repo.toLowerCase().includes(q),
    );
  }, [entries, query]);

  const selected = value ? splitRepo(value) : null;

  const openPicker = () => {
    const idx = entries.findIndex((entry) => entry.repo === value);
    setActive(idx < 0 ? 0 : idx);
    setQuery("");
    setOpen(true);
  };

  const commit = (repo: string) => {
    if (repo !== value) onChange(repo);
    setOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => searchRef.current?.focus(), 0);
    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const el = listRef.current?.children[active] as HTMLElement | undefined;
    el?.scrollIntoView({ block: "nearest" });
  }, [active, open]);

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
      return;
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setActive((prev) => {
        const step = e.key === "ArrowDown" ? 1 : -1;
        return Math.min(filtered.length - 1, Math.max(0, prev + step));
      });
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const picked = filtered[active];
      if (picked) commit(picked.repo);
    }
  };

  return (
    <div className="gh-repo-picker" ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="gh-repo-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={value ? `按仓库筛选：${value}` : "按仓库筛选：全部仓库"}
        title={value || "全部仓库"}
        onClick={() => (open ? setOpen(false) : openPicker())}
      >
        <span className="gh-repo-trigger-label">
          {selected ? (
            <>
              <span className="gh-repo-opt-owner">{selected.owner}</span>
              {selected.name}
            </>
          ) : (
            "全部仓库"
          )}
        </span>
        <ChevronIcon size={12} open={open} />
      </button>

      {open ? (
        <div
          className="gh-repo-pop"
          role="listbox"
          aria-label="选择仓库"
          onKeyDown={handleKeyDown}
        >
          <input
            ref={searchRef}
            className="gh-repo-search-input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            placeholder="搜索仓库名…"
            aria-label="搜索仓库"
            spellCheck={false}
            autoComplete="off"
          />
          <ul className="gh-repo-pop-list" ref={listRef}>
            {filtered.map((entry, index) => {
              const parts = splitRepo(entry.repo);
              const isSelected = entry.repo === value;
              return (
                <li key={entry.repo || "__all"}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    data-active={index === active}
                    className="gh-repo-opt"
                    onClick={() => commit(entry.repo)}
                    onMouseEnter={() => setActive(index)}
                  >
                    <span className="gh-repo-opt-name">
                      {entry.repo ? (
                        <>
                          <span className="gh-repo-opt-owner">
                            {parts.owner}
                          </span>
                          {parts.name}
                        </>
                      ) : (
                        "全部仓库"
                      )}
                    </span>
                    <span className="gh-repo-opt-count">
                      {entry.count === null ? "" : entry.count}
                    </span>
                    <span className="gh-repo-opt-check">
                      {isSelected ? <CheckSmallIcon size={13} /> : null}
                    </span>
                  </button>
                </li>
              );
            })}
            {query.trim() && filtered.length === 1 ? (
              <li className="gh-repo-empty">没有匹配的仓库</li>
            ) : null}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

function App() {
  const [auth, setAuth] = useState<AuthStatus | null>(null);
  const [prefs, setPrefs] = useState<UserPrefs>(DEFAULT_PREFS);
  const [prefsReady, setPrefsReady] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [appliedQuery, setAppliedQuery] = useState("");

  const [items, setItems] = useState<GhItem[] | null>(null);
  const [itemsError, setItemsError] = useState<string | null>(null);
  const [itemsLoading, setItemsLoading] = useState(false);
  // Repos seen so far, so the filter still lists every repo while one is selected.
  const [repoCatalog, setRepoCatalog] = useState<string[]>(loadRepoCatalog);

  const [selectedItem, setSelectedItem] = useState<GhItem | null>(null);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);

  const [detailData, setDetailData] = useState<{
    kind: ItemKind;
    repo: string;
    detail: IssueDetail | PrDetail;
    fromCache?: boolean;
    cachedAt?: number;
  } | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailRefreshing, setDetailRefreshing] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const [checksOpen, setChecksOpen] = useState(false);
  const [filesOpen, setFilesOpen] = useState(false);
  const [commitsOpen, setCommitsOpen] = useState(false);
  const [reviewsOpen, setReviewsOpen] = useState(false);

  const [composerMode, setComposerMode] = useState<"write" | "preview">(
    "write",
  );
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [commentBusy, setCommentBusy] = useState(false);
  const [stateBusy, setStateBusy] = useState(false);
  const [cacheClearing, setCacheClearing] = useState(false);

  // Close confirmation modal
  const [closeModalOpen, setCloseModalOpen] = useState(false);
  const [closeComment, setCloseComment] = useState("");
  const [closeReason, setCloseReason] = useState<"completed" | "not planned">(
    "completed",
  );

  // New issue modal
  const [newIssueOpen, setNewIssueOpen] = useState(false);
  const [newIssueRepo, setNewIssueRepo] = useState("");
  const [newIssueTitle, setNewIssueTitle] = useState("");
  const [newIssueBody, setNewIssueBody] = useState("");
  const [newIssueBusy, setNewIssueBusy] = useState(false);

  const listSeqRef = useRef(0);
  const detailSeqRef = useRef(0);
  const rowRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const commentsAnchorRef = useRef<HTMLDivElement | null>(null);
  const itemsCacheRef = useRef<
    Map<string, { items: GhItem[]; cachedAt: number }>
  >(new Map());
  const detailCacheRef = useRef<
    Map<
      string,
      {
        kind: ItemKind;
        repo: string;
        detail: IssueDetail | PrDetail;
        cachedAt: number;
      }
    >
  >(new Map());

  const loadStatus = useCallback(async () => {
    try {
      const data = await apiJson<AuthStatus>("/status");
      setAuth(data);
    } catch (err) {
      setAuth({
        authenticated: false,
        error: err instanceof Error ? err.message : "无法检查 gh 登录状态",
      });
    }
  }, []);

  useEffect(() => {
    void loadStatus();
    apiJson<{ prefs: UserPrefs }>("/prefs")
      .then((res) => {
        if (res.prefs) setPrefs(res.prefs);
      })
      .catch(() => undefined)
      .finally(() => setPrefsReady(true));
  }, [loadStatus]);

  const updatePrefs = useCallback((patch: Partial<UserPrefs>) => {
    setPrefs((prev) => {
      const next = { ...prev, ...patch };
      void apiJson("/prefs", {
        method: "POST",
        body: JSON.stringify(next),
      }).catch(() => undefined);
      return next;
    });
  }, []);

  const rememberRepos = useCallback((list: GhItem[]) => {
    setRepoCatalog((prev) => {
      const next = new Set(prev);
      for (const item of list) {
        if (item.repo) next.add(item.repo);
      }
      if (next.size === prev.length) return prev;
      const merged = Array.from(next).sort((a, b) => a.localeCompare(b));
      saveRepoCatalog(merged);
      return merged;
    });
  }, []);

  const loadItems = useCallback(
    async (currentPrefs: UserPrefs, q: string, force = false) => {
      const seq = ++listSeqRef.current;
      const cacheKey = JSON.stringify({
        kind: currentPrefs.kind,
        scope: currentPrefs.scope,
        state: currentPrefs.state,
        repo: currentPrefs.repo,
        q: q.trim(),
      });
      const cached = !force ? itemsCacheRef.current.get(cacheKey) : undefined;
      if (cached) {
        rememberRepos(cached.items);
        setItems(cached.items);
        setSelectedItem((prev) => {
          if (!prev) return cached.items[0] ?? null;
          return (
            cached.items.find((it) => it.id === prev.id) ??
            cached.items[0] ??
            null
          );
        });
        if (Date.now() - cached.cachedAt < 60_000) {
          setItemsError(null);
          setItemsLoading(false);
          return;
        }
      }

      setItemsLoading(true);
      setItemsError(null);
      try {
        const params = new URLSearchParams({
          kind: currentPrefs.kind,
          scope: currentPrefs.scope,
          state: currentPrefs.state,
          limit: "30",
        });
        if (currentPrefs.repo) params.set("repo", currentPrefs.repo);
        if (q.trim()) params.set("q", q.trim());
        if (force) params.set("force", "1");
        const res = await apiJson<{ items: GhItem[]; cachedAt?: number }>(
          `/items?${params.toString()}`,
        );
        if (seq !== listSeqRef.current) return;
        itemsCacheRef.current.set(cacheKey, {
          items: res.items,
          cachedAt: res.cachedAt ?? Date.now(),
        });
        rememberRepos(res.items);
        setItems(res.items);
        setSelectedItem((prev) => {
          if (!prev) return res.items[0] ?? null;
          return (
            res.items.find((it) => it.id === prev.id) ?? res.items[0] ?? null
          );
        });
      } catch (err) {
        if (seq !== listSeqRef.current) return;
        if (!cached) {
          setItemsError(err instanceof Error ? err.message : "加载列表失败");
        }
      } finally {
        if (seq === listSeqRef.current) setItemsLoading(false);
      }
    },
    [rememberRepos],
  );

  useEffect(() => {
    if (!prefsReady) return;
    void loadItems(prefs, appliedQuery);
  }, [prefsReady, prefs, appliedQuery, loadItems]);

  // Debounced search while typing
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setAppliedQuery(searchInput);
    }, 320);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadDetail = useCallback(async (item: GhItem, force = false) => {
    const seq = ++detailSeqRef.current;
    setChecksOpen(false);
    setFilesOpen(false);
    setCommitsOpen(false);
    setReviewsOpen(false);
    setCopiedUrl(false);
    setDetailError(null);

    const cached = !force ? detailCacheRef.current.get(item.id) : undefined;
    const cachedFreshEnough =
      cached !== undefined &&
      new Date(cached.detail.updatedAt).getTime() >=
        new Date(item.updatedAt).getTime();

    if (cached && cachedFreshEnough) {
      setDetailData({
        kind: cached.kind,
        repo: cached.repo,
        detail: cached.detail,
        fromCache: true,
        cachedAt: cached.cachedAt,
      });
      setDetailLoading(false);
      if (Date.now() - cached.cachedAt < 180_000) {
        setDetailRefreshing(false);
        return;
      }
      setDetailRefreshing(true);
    } else {
      if (!cached) {
        setDetailData(null);
        setDetailLoading(true);
      } else {
        setDetailData({
          kind: cached.kind,
          repo: cached.repo,
          detail: cached.detail,
          fromCache: true,
          cachedAt: cached.cachedAt,
        });
        setDetailLoading(false);
        setDetailRefreshing(true);
      }
    }

    try {
      const params = new URLSearchParams({
        kind: item.kind,
        repo: item.repo,
        number: String(item.number),
      });
      if (item.updatedAt) params.set("updatedAt", item.updatedAt);
      if (force) params.set("force", "1");
      const res = await apiJson<{
        kind: ItemKind;
        repo: string;
        detail: IssueDetail | PrDetail;
        fromCache?: boolean;
        cachedAt?: number;
      }>(`/detail?${params.toString()}`);
      if (seq !== detailSeqRef.current) return;
      const entry = {
        kind: res.kind,
        repo: res.repo,
        detail: res.detail,
        cachedAt: res.cachedAt ?? Date.now(),
      };
      detailCacheRef.current.set(item.id, entry);
      setDetailData({ ...entry, fromCache: Boolean(res.fromCache) });
    } catch (err) {
      if (seq !== detailSeqRef.current) return;
      if (!cached) {
        setDetailError(err instanceof Error ? err.message : "加载详情失败");
      } else {
        toastError(err instanceof Error ? err.message : "刷新详情失败");
      }
    } finally {
      if (seq === detailSeqRef.current) {
        setDetailLoading(false);
        setDetailRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    if (!selectedItem) {
      setDetailData(null);
      setDetailError(null);
      setDetailLoading(false);
      setDetailRefreshing(false);
      return;
    }
    void loadDetail(selectedItem);
  }, [selectedItem, loadDetail]);

  // Gently pre-warm top 4 items sequentially so clicking them is instantaneous
  useEffect(() => {
    if (!items || items.length === 0) return;
    let cancelled = false;
    const candidates = items
      .slice(0, 4)
      .filter((it) => !detailCacheRef.current.has(it.id));
    if (candidates.length === 0) return;

    const timer = window.setTimeout(async () => {
      for (const item of candidates) {
        if (cancelled) break;
        if (detailCacheRef.current.has(item.id)) continue;
        try {
          const params = new URLSearchParams({
            kind: item.kind,
            repo: item.repo,
            number: String(item.number),
          });
          if (item.updatedAt) params.set("updatedAt", item.updatedAt);
          const res = await apiJson<{
            kind: ItemKind;
            repo: string;
            detail: IssueDetail | PrDetail;
            cachedAt?: number;
          }>(`/detail?${params.toString()}`);
          if (cancelled) break;
          detailCacheRef.current.set(item.id, {
            kind: res.kind,
            repo: res.repo,
            detail: res.detail,
            cachedAt: res.cachedAt ?? Date.now(),
          });
        } catch {
          // Best-effort pre-warm; ignore errors.
        }
      }
    }, 250);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [items]);

  // Keyboard navigation (Up/Down/j/k) and Escape for mobile detail
  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (closeModalOpen || newIssueOpen) return;
      if (e.key === "Escape" && mobileDetailOpen) {
        setMobileDetailOpen(false);
        return;
      }
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT" ||
        target?.isContentEditable ||
        target?.closest?.(".gh-repo-pop") ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey
      ) {
        return;
      }
      if (!items || items.length === 0) return;
      if (e.key === "ArrowDown" || e.key === "j") {
        e.preventDefault();
        const idx = selectedItem
          ? items.findIndex((it) => it.id === selectedItem.id)
          : -1;
        const next = items[Math.min(items.length - 1, idx + 1)] ?? items[0];
        if (next) {
          setSelectedItem(next);
          rowRefs.current.get(next.id)?.scrollIntoView({ block: "nearest" });
        }
      } else if (e.key === "ArrowUp" || e.key === "k") {
        e.preventDefault();
        const idx = selectedItem
          ? items.findIndex((it) => it.id === selectedItem.id)
          : 0;
        const prev = items[Math.max(0, idx - 1)] ?? items[0];
        if (prev) {
          setSelectedItem(prev);
          rowRefs.current.get(prev.id)?.scrollIntoView({ block: "nearest" });
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [items, selectedItem, mobileDetailOpen, closeModalOpen, newIssueOpen]);

  const repoOptions = useMemo<RepoOption[]>(() => {
    const counts = new Map<string, number>();
    for (const item of items ?? []) {
      if (item.repo) counts.set(item.repo, (counts.get(item.repo) ?? 0) + 1);
    }
    const repos = new Set<string>(repoCatalog);
    if (prefs.repo) repos.add(prefs.repo);
    for (const repo of counts.keys()) repos.add(repo);
    return Array.from(repos)
      .sort((a, b) => a.localeCompare(b))
      .map((repo) => ({ repo, count: counts.get(repo) ?? null }));
  }, [items, prefs.repo, repoCatalog]);

  const hasCustomFilter =
    prefs.kind !== DEFAULT_PREFS.kind ||
    prefs.scope !== DEFAULT_PREFS.scope ||
    prefs.state !== DEFAULT_PREFS.state ||
    prefs.repo !== DEFAULT_PREFS.repo ||
    searchInput.trim() !== "";

  const resetFilters = () => {
    setSearchInput("");
    setAppliedQuery("");
    updatePrefs(DEFAULT_PREFS);
  };

  const activeDraft = selectedItem ? (drafts[selectedItem.id] ?? "") : "";
  const setActiveDraft = (text: string) => {
    if (!selectedItem) return;
    const id = selectedItem.id;
    setDrafts((prev) => ({ ...prev, [id]: text }));
  };

  const handleSelectItem = (item: GhItem) => {
    setSelectedItem(item);
    setMobileDetailOpen(true);
  };

  const handleClearCache = async () => {
    if (cacheClearing) return;
    setCacheClearing(true);
    try {
      await apiJson("/cache/clear", { method: "POST" });
      itemsCacheRef.current.clear();
      detailCacheRef.current.clear();
      toastSuccess("本地缓存已清空");
      await loadItems(prefs, appliedQuery, true);
      if (selectedItem) await loadDetail(selectedItem, true);
    } catch (err) {
      toastError(err instanceof Error ? err.message : "清空缓存失败");
    } finally {
      setCacheClearing(false);
    }
  };

  const handleSubmitComment = async (alsoClose = false) => {
    if (!selectedItem || commentBusy || stateBusy) return;
    const body = activeDraft.trim();
    if (!body) {
      toastError("请输入评论内容");
      return;
    }
    if (alsoClose) {
      setCloseComment(body);
      setCloseModalOpen(true);
      return;
    }
    setCommentBusy(true);
    try {
      await apiJson("/comment", {
        method: "POST",
        body: JSON.stringify({
          kind: selectedItem.kind,
          repo: selectedItem.repo,
          number: selectedItem.number,
          body,
        }),
      });
      setActiveDraft("");
      setComposerMode("write");
      toastSuccess("评论已发表");
      detailCacheRef.current.delete(selectedItem.id);
      itemsCacheRef.current.clear();
      await Promise.all([
        loadDetail(selectedItem, true),
        loadItems(prefs, appliedQuery, true),
      ]);
    } catch (err) {
      toastError(err instanceof Error ? err.message : "发表评论失败");
    } finally {
      setCommentBusy(false);
    }
  };

  const handleStateAction = async (
    action: "close" | "reopen",
    opts?: { comment?: string; reason?: "completed" | "not planned" },
  ) => {
    if (!selectedItem || stateBusy) return;
    setStateBusy(true);
    try {
      await apiJson("/state", {
        method: "POST",
        body: JSON.stringify({
          kind: selectedItem.kind,
          repo: selectedItem.repo,
          number: selectedItem.number,
          action,
          comment: opts?.comment,
          reason: opts?.reason,
        }),
      });
      if (action === "close") {
        setCloseModalOpen(false);
        setCloseComment("");
        if (opts?.comment && opts.comment.trim() === activeDraft.trim()) {
          setActiveDraft("");
        }
        toastSuccess(selectedItem.kind === "pr" ? "PR 已关闭" : "Issue 已关闭");
      } else {
        toastSuccess(
          selectedItem.kind === "pr" ? "PR 已重新开启" : "Issue 已重新开启",
        );
      }
      detailCacheRef.current.delete(selectedItem.id);
      itemsCacheRef.current.clear();
      await Promise.all([
        loadDetail(selectedItem, true),
        loadItems(prefs, appliedQuery, true),
      ]);
    } catch (err) {
      toastError(err instanceof Error ? err.message : "更新状态失败");
    } finally {
      setStateBusy(false);
    }
  };

  const handleCreateIssue = async () => {
    const repo = newIssueRepo.trim();
    const title = newIssueTitle.trim();
    if (!repo) {
      toastError("请填写仓库名称（owner/repo）");
      return;
    }
    if (!title) {
      toastError("请填写 Issue 标题");
      return;
    }
    setNewIssueBusy(true);
    try {
      const res = await apiJson<{
        ok: boolean;
        url: string;
        number: number | null;
        repo: string;
      }>("/issue", {
        method: "POST",
        body: JSON.stringify({ repo, title, body: newIssueBody }),
      });
      toastSuccess(res.number ? `已创建 Issue #${res.number}` : "Issue 已创建");
      setNewIssueOpen(false);
      setNewIssueTitle("");
      setNewIssueBody("");
      itemsCacheRef.current.clear();
      await loadItems(prefs, appliedQuery, true);
      if (res.number) {
        const created: GhItem = {
          id: `issue:${res.repo}#${res.number}`,
          kind: "issue",
          number: res.number,
          title,
          state: "open",
          isDraft: false,
          repo: res.repo,
          url: res.url,
          updatedAt: new Date().toISOString(),
          author: auth?.user?.login || "me",
          labels: [],
          commentsCount: 0,
        };
        setSelectedItem(created);
        setMobileDetailOpen(true);
      }
    } catch (err) {
      toastError(err instanceof Error ? err.message : "创建 Issue 失败");
    } finally {
      setNewIssueBusy(false);
    }
  };

  const handleComposerKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (isImeComposing(e)) return;
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      void handleSubmitComment(false);
    }
  };

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (isImeComposing(e)) return;
    if (e.key === "Enter") {
      e.preventDefault();
      setAppliedQuery(searchInput);
    }
  };

  const currentDetail = detailData?.detail ?? null;
  const currentKind = detailData?.kind ?? selectedItem?.kind ?? "issue";
  const currentRepo = detailData?.repo ?? selectedItem?.repo ?? "";
  const isCurrentPr = currentKind === "pr";
  const prDetail = isCurrentPr ? (currentDetail as PrDetail | null) : null;
  const issueDetail = !isCurrentPr
    ? (currentDetail as IssueDetail | null)
    : null;

  const detailState = currentDetail
    ? currentDetail.state.toLowerCase()
    : "open";
  const isMerged = detailState === "merged";
  const isClosed = detailState === "closed";
  const checkSummary = prDetail
    ? summarizeChecks(prDetail.statusCheckRollup)
    : null;

  const sortedChecks = useMemo(() => {
    if (!prDetail?.statusCheckRollup) return [];
    return [...prDetail.statusCheckRollup].sort(
      (a, b) => checkStatusTone(a).rank - checkStatusTone(b).rank,
    );
  }, [prDetail]);

  return (
    <div className="gh-shell">
      <header className="gh-topbar">
        <div className="gh-topbar-inner">
          <div className="gh-brand">
            <span className="gh-brand-mark" aria-hidden="true">
              <GitHubMark size={18} />
            </span>
            <h1 className="gh-brand-title">GitHub 应用中心</h1>
            {auth?.authenticated && auth.user ? (
              <span
                className="gh-account-pill"
                title={`已通过 gh CLI 登录为 @${auth.user.login}`}
              >
                <span className="gh-status-dot" aria-hidden="true" />@
                {auth.user.login}
              </span>
            ) : auth ? (
              <span
                className="gh-account-pill"
                title={auth.error || "gh CLI 未登录"}
              >
                <span
                  className="gh-status-dot gh-status-dot-off"
                  aria-hidden="true"
                />
                未登录
              </span>
            ) : null}
          </div>

          <div className="gh-topbar-actions">
            <Button
              variant="ghost"
              size="sm"
              loading={cacheClearing}
              loadingLabel="清理中"
              title="清空本地缓存并重新拉取"
              onClick={() => void handleClearCache()}
            >
              清缓存
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leading={<RefreshIcon />}
              loading={itemsLoading}
              loadingLabel="正在刷新"
              onClick={() => {
                void loadStatus();
                void loadItems(prefs, appliedQuery, true);
                if (selectedItem) void loadDetail(selectedItem, true);
              }}
            >
              刷新
            </Button>
            <Button
              variant="primary"
              size="sm"
              leading={<PlusIcon />}
              onClick={() => {
                if (!newIssueRepo && (prefs.repo || repoOptions[0])) {
                  setNewIssueRepo(prefs.repo || repoOptions[0].repo);
                }
                setNewIssueOpen(true);
              }}
            >
              新建 Issue
            </Button>
          </div>
        </div>
      </header>

      <main className="gh-main">
        {auth && !auth.authenticated ? (
          <Notice
            tone="danger"
            role="alert"
            title="GitHub CLI 未就绪"
            retry={{
              label: "重试检查",
              onClick: () => void loadStatus(),
            }}
          >
            {auth.error ||
              "请先在终端运行 gh auth login 登录你的 GitHub 账号。"}
          </Notice>
        ) : null}

        <section className="gh-filters" aria-label="筛选条件">
          <div className="gh-filters-row">
            <Segmented<KindFilter>
              options={[
                { value: "all", label: "全部" },
                { value: "issue", label: "Issues" },
                { value: "pr", label: "Pull Requests", shortLabel: "PRs" },
              ]}
              value={prefs.kind}
              onChange={(kind) => updatePrefs({ kind })}
            />
            <Segmented<StateFilter>
              options={[
                { value: "open", label: "开启中" },
                { value: "closed", label: "已关闭" },
                { value: "all", label: "全部状态", shortLabel: "全部" },
              ]}
              value={prefs.state}
              onChange={(state) => updatePrefs({ state })}
            />
            <div className="gh-filter-meta">
              {hasCustomFilter ? (
                <Button variant="ghost" size="xs" onClick={resetFilters}>
                  重置筛选
                </Button>
              ) : null}
            </div>
          </div>

          <div className="gh-filters-row">
            <div className="gh-search-wrap">
              <SearchInput
                variant="panel"
                size="sm"
                icon
                value={searchInput}
                onChange={setSearchInput}
                onKeyDown={handleSearchKeyDown}
                placeholder="搜索标题、关键词…"
                clearLabel="清空搜索"
                aria-label="搜索 Issue 或 PR"
              />
            </div>

            <div className="gh-select-wrap">
              <Select
                size="sm"
                aria-label="账号范围"
                value={prefs.scope}
                onChange={(e) =>
                  updatePrefs({ scope: e.target.value as ScopeFilter })
                }
              >
                <option value="involves">与我相关</option>
                <option value="author">我创建的</option>
                <option value="assignee">指派给我的</option>
                <option value="review-requested">待我评审 (PR)</option>
              </Select>
            </div>

            <RepoPicker
              value={prefs.repo}
              options={repoOptions}
              onChange={(repo) => updatePrefs({ repo })}
            />
          </div>
        </section>

        <div className="gh-workspace">
          <section
            className={`gh-list-pane ${mobileDetailOpen ? "gh-list-hidden-mobile" : ""}`}
            aria-label="Issue 与 PR 列表"
          >
            <div className="gh-pane-subbar">
              <span>{items ? `共 ${items.length} 条` : "加载中…"}</span>
              {itemsLoading && items && items.length > 0 ? (
                <span className="gh-section-title-group">
                  <Spinner size="xs" label="同步列表中" />
                  <span>同步中</span>
                </span>
              ) : (
                <span className="gh-kbd-pill">↑↓ / J K 切换</span>
              )}
            </div>

            {itemsError ? (
              <div className="gh-pad">
                <Notice
                  tone="danger"
                  role="alert"
                  title="获取列表失败"
                  retry={{
                    label: "重试",
                    onClick: () => void loadItems(prefs, appliedQuery, true),
                  }}
                >
                  {itemsError}
                </Notice>
              </div>
            ) : items === null || (itemsLoading && items.length === 0) ? (
              <div className="gh-pad">
                <Waiting form="rows" rows={6} label="正在加载 Issue 和 PR" />
              </div>
            ) : items.length === 0 ? (
              <div className="gh-pad">
                <EmptyState
                  title="没有匹配的 Issue 或 PR"
                  description="可以切换筛选范围、状态，或清空搜索关键词再试。"
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={resetFilters}
                    >
                      重置筛选
                    </Button>
                  }
                />
              </div>
            ) : (
              <div className="gh-list-scroll">
                <ul className="gh-list">
                  {items.map((item) => {
                    const active = selectedItem?.id === item.id;
                    const badge = stateBadgeProps(item.state, item.isDraft);
                    const hasDraft = Boolean((drafts[item.id] ?? "").trim());
                    return (
                      <li key={item.id} className="gh-list-item">
                        <button
                          ref={(el) => {
                            if (el) rowRefs.current.set(item.id, el);
                            else rowRefs.current.delete(item.id);
                          }}
                          type="button"
                          className="gh-row-btn"
                          aria-current={active ? "true" : undefined}
                          onClick={() => handleSelectItem(item)}
                        >
                          <div className="gh-row-top">
                            <ItemKindIcon
                              kind={item.kind}
                              state={item.state}
                              isDraft={item.isDraft}
                              size={15}
                            />
                            <span className="gh-row-repo">{item.repo}</span>
                            <span className="gh-row-num">#{item.number}</span>
                            <span className="gh-row-time">
                              {formatRelativeTime(item.updatedAt)}
                            </span>
                          </div>
                          <div className="gh-row-title">{item.title}</div>
                          <div className="gh-row-meta">
                            <Badge tone={badge.tone} size="sm">
                              {badge.label}
                            </Badge>
                            <span>@{item.author}</span>
                            {hasDraft ? (
                              <span className="gh-draft-flag">草稿</span>
                            ) : null}
                            {item.labels.slice(0, 2).map((lbl) => (
                              <span key={lbl.name} className="gh-label-chip">
                                <span
                                  className="gh-label-dot"
                                  style={{
                                    backgroundColor: safeHexColor(lbl.color),
                                  }}
                                  aria-hidden="true"
                                />
                                {lbl.name}
                              </span>
                            ))}
                            {item.commentsCount > 0 ? (
                              <span className="gh-row-comments" title="评论数">
                                <CommentIcon size={12} />
                                {item.commentsCount}
                              </span>
                            ) : null}
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </section>

          <section
            className={`gh-detail-pane ${!mobileDetailOpen ? "gh-detail-hidden-mobile" : ""}`}
            aria-label="详情与操作"
          >
            {selectedItem ? (
              <div className="gh-detail-toolbar">
                <div className="gh-detail-toolbar-left">
                  <span className="gh-mobile-only">
                    <Button
                      variant="ghost"
                      size="xs"
                      leading={<ArrowLeftIcon />}
                      onClick={() => setMobileDetailOpen(false)}
                    >
                      列表
                    </Button>
                  </span>
                  <ItemKindIcon
                    kind={selectedItem.kind}
                    state={
                      currentDetail
                        ? (currentDetail.state.toLowerCase() as
                            "open" | "closed" | "merged")
                        : selectedItem.state
                    }
                    isDraft={prDetail?.isDraft ?? selectedItem.isDraft}
                    size={15}
                  />
                  <span className="gh-detail-toolbar-id">
                    {selectedItem.repo} #{selectedItem.number}
                  </span>
                  <Button
                    variant="ghost"
                    size="xs"
                    leading={copiedUrl ? <CheckSmallIcon /> : <CopyIcon />}
                    onClick={async () => {
                      const ok = await copyText(
                        currentDetail?.url || selectedItem.url,
                      );
                      if (ok) {
                        setCopiedUrl(true);
                        toastSuccess("已复制 GitHub 链接");
                        window.setTimeout(() => setCopiedUrl(false), 1600);
                      } else {
                        toastError("复制失败");
                      }
                    }}
                  >
                    {copiedUrl ? "已复制" : "复制链接"}
                  </Button>
                  <Link href={currentDetail?.url || selectedItem.url} external>
                    GitHub
                  </Link>
                </div>

                <div className="gh-detail-toolbar-right">
                  {detailData?.fromCache && !detailRefreshing ? (
                    <span className="gh-kbd-hint">
                      缓存
                      {detailData.cachedAt
                        ? ` · ${formatRelativeTime(new Date(detailData.cachedAt).toISOString())}`
                        : ""}
                    </span>
                  ) : null}
                  <Button
                    variant="secondary"
                    size="xs"
                    leading={<RefreshIcon />}
                    loading={detailLoading || detailRefreshing}
                    loadingLabel="刷新中"
                    onClick={() => void loadDetail(selectedItem, true)}
                  >
                    刷新详情
                  </Button>
                  {currentDetail && !isClosed && !isMerged ? (
                    <Button
                      variant="danger"
                      size="xs"
                      disabled={stateBusy}
                      onClick={() => {
                        setCloseComment("");
                        setCloseReason("completed");
                        setCloseModalOpen(true);
                      }}
                    >
                      {isCurrentPr ? "关闭 PR" : "关闭 Issue"}
                    </Button>
                  ) : null}
                  {currentDetail && isClosed && !isMerged ? (
                    <Button
                      variant="primary"
                      size="xs"
                      loading={stateBusy}
                      loadingLabel="开启中"
                      onClick={() => void handleStateAction("reopen")}
                    >
                      {isCurrentPr ? "重新开启 PR" : "重新开启 Issue"}
                    </Button>
                  ) : null}
                </div>
              </div>
            ) : null}

            {!selectedItem ? (
              <div className="gh-empty-detail">
                <EmptyState
                  title="选择一条 Issue 或 PR"
                  description="点击左侧条目（或使用 ↑ / ↓ / J / K 快捷键）即可查看正文、评论、变更文件、CI 状态并进行操作。"
                />
              </div>
            ) : detailError ? (
              <div className="gh-pad">
                <Notice
                  tone="danger"
                  role="alert"
                  title="加载详情失败"
                  retry={{
                    label: "重新加载",
                    onClick: () => void loadDetail(selectedItem, true),
                  }}
                >
                  {detailError}
                </Notice>
              </div>
            ) : detailLoading && !currentDetail ? (
              <div className="gh-pad">
                <Waiting form="page" label="正在获取详情" />
              </div>
            ) : currentDetail ? (
              <div className="gh-detail-scroll">
                <div className="gh-detail-head">
                  <h2 className="gh-detail-title">{currentDetail.title}</h2>

                  <div className="gh-detail-badges">
                    {(() => {
                      const badge = stateBadgeProps(
                        currentDetail.state,
                        prDetail?.isDraft,
                      );
                      return <Badge tone={badge.tone}>{badge.label}</Badge>;
                    })()}
                    {prDetail?.reviewDecision
                      ? (() => {
                          const rb = reviewBadgeProps(prDetail.reviewDecision);
                          return rb ? (
                            <Badge tone={rb.tone}>{rb.label}</Badge>
                          ) : null;
                        })()
                      : null}
                    {prDetail?.mergeable
                      ? (() => {
                          const mb = mergeableBadgeProps(prDetail.mergeable);
                          return mb ? (
                            <Badge tone={mb.tone}>{mb.label}</Badge>
                          ) : null;
                        })()
                      : null}
                    {issueDetail?.stateReason ? (
                      <Pill tone="neutral">{issueDetail.stateReason}</Pill>
                    ) : null}
                    <span>
                      @
                      {currentDetail.author?.login ||
                        currentDetail.author?.name ||
                        "unknown"}{" "}
                      创建于 {formatFullTime(currentDetail.createdAt)}
                    </span>
                    {currentDetail.comments &&
                    currentDetail.comments.length > 0 ? (
                      <Button
                        variant="ghost"
                        size="xs"
                        onClick={() =>
                          commentsAnchorRef.current?.scrollIntoView({
                            behavior: "smooth",
                          })
                        }
                      >
                        跳到评论 ({currentDetail.comments.length})
                      </Button>
                    ) : null}
                  </div>

                  {(currentDetail.labels?.length > 0 ||
                    currentDetail.assignees?.length > 0) && (
                    <div className="gh-detail-badges">
                      {currentDetail.labels.map((lbl) => (
                        <span key={lbl.name} className="gh-label-chip">
                          <span
                            className="gh-label-dot"
                            style={{ backgroundColor: safeHexColor(lbl.color) }}
                            aria-hidden="true"
                          />
                          {lbl.name}
                        </span>
                      ))}
                      {currentDetail.assignees.length > 0 ? (
                        <span>
                          指派：
                          {currentDetail.assignees
                            .map((a) => `@${a.login || a.name}`)
                            .join(", ")}
                        </span>
                      ) : null}
                    </div>
                  )}
                </div>

                {prDetail ? (
                  <>
                    <div className="gh-pr-summary">
                      <button
                        type="button"
                        className="gh-branch-btn"
                        title="点击复制源分支名"
                        onClick={async () => {
                          if (await copyText(prDetail.headRefName)) {
                            toastSuccess(`已复制分支 ${prDetail.headRefName}`);
                          }
                        }}
                      >
                        <BranchIcon size={14} />
                        <code>{prDetail.headRefName}</code>
                        <span>→</span>
                        <code>{prDetail.baseRefName}</code>
                      </button>
                      <span className="gh-diff-stats">
                        <span className="gh-diff-add">
                          +{prDetail.additions}
                        </span>
                        <span className="gh-diff-del">
                          -{prDetail.deletions}
                        </span>
                        <span>· {prDetail.changedFiles} 个文件</span>
                      </span>
                    </div>

                    {checkSummary && checkSummary.total > 0 ? (
                      <div className="gh-section-box">
                        <button
                          type="button"
                          className={`gh-section-head gh-section-toggle ${!checksOpen ? "gh-section-head-flat" : ""}`}
                          aria-expanded={checksOpen}
                          onClick={() => setChecksOpen((v) => !v)}
                        >
                          <span className="gh-section-title-group">
                            <ChevronIcon open={checksOpen} />
                            <span>CI 检查</span>
                            {checkSummary.passed > 0 ? (
                              <Badge tone="success" size="sm">
                                {checkSummary.passed} 通过
                              </Badge>
                            ) : null}
                            {checkSummary.pending > 0 ? (
                              <Badge tone="attention" size="sm">
                                {checkSummary.pending} 进行中
                              </Badge>
                            ) : null}
                            {checkSummary.failed > 0 ? (
                              <Badge tone="danger" size="sm">
                                {checkSummary.failed} 失败
                              </Badge>
                            ) : null}
                          </span>
                          <span className="gh-kbd-hint">
                            {checksOpen ? "收起" : "展开"}
                          </span>
                        </button>
                        {checksOpen ? (
                          <ul className="gh-sub-list">
                            {sortedChecks.map((chk, idx) => {
                              const st = checkStatusTone(chk);
                              const name =
                                chk.name || chk.context || `Check #${idx + 1}`;
                              const href = chk.detailsUrl || chk.targetUrl;
                              return (
                                <li
                                  key={`${name}-${idx}`}
                                  className="gh-sub-row"
                                >
                                  <span className="gh-mono-path" title={name}>
                                    {chk.workflowName
                                      ? `${chk.workflowName} / `
                                      : ""}
                                    {name}
                                  </span>
                                  <div className="gh-topbar-actions">
                                    <Badge tone={st.tone} size="sm">
                                      {st.label}
                                    </Badge>
                                    {href ? (
                                      <Link href={href} external>
                                        日志
                                      </Link>
                                    ) : null}
                                  </div>
                                </li>
                              );
                            })}
                          </ul>
                        ) : null}
                      </div>
                    ) : null}

                    {prDetail.files && prDetail.files.length > 0 ? (
                      <div className="gh-section-box">
                        <button
                          type="button"
                          className={`gh-section-head gh-section-toggle ${!filesOpen ? "gh-section-head-flat" : ""}`}
                          aria-expanded={filesOpen}
                          onClick={() => setFilesOpen((v) => !v)}
                        >
                          <span className="gh-section-title-group">
                            <ChevronIcon open={filesOpen} />
                            <span>变更文件 ({prDetail.files.length})</span>
                          </span>
                          <span className="gh-kbd-hint">
                            {filesOpen ? "收起" : "展开"}
                          </span>
                        </button>
                        {filesOpen ? (
                          <ul className="gh-sub-list">
                            {prDetail.files.map((f) => {
                              const badge = fileChangeLabel(f.changeType);
                              return (
                                <li key={f.path} className="gh-sub-row">
                                  <span
                                    className="gh-section-title-group"
                                    style={{ minWidth: 0 }}
                                  >
                                    <Badge tone={badge.tone} size="sm">
                                      {badge.short}
                                    </Badge>
                                    <span
                                      className="gh-mono-path"
                                      title={f.path}
                                    >
                                      {f.path}
                                    </span>
                                  </span>
                                  <span className="gh-diff-stats">
                                    <span className="gh-diff-add">
                                      +{f.additions}
                                    </span>
                                    <span className="gh-diff-del">
                                      -{f.deletions}
                                    </span>
                                  </span>
                                </li>
                              );
                            })}
                          </ul>
                        ) : null}
                      </div>
                    ) : null}

                    {prDetail.commits && prDetail.commits.length > 0 ? (
                      <div className="gh-section-box">
                        <button
                          type="button"
                          className={`gh-section-head gh-section-toggle ${!commitsOpen ? "gh-section-head-flat" : ""}`}
                          aria-expanded={commitsOpen}
                          onClick={() => setCommitsOpen((v) => !v)}
                        >
                          <span className="gh-section-title-group">
                            <ChevronIcon open={commitsOpen} />
                            <span>提交记录 ({prDetail.commits.length})</span>
                          </span>
                          <span className="gh-kbd-hint">
                            {commitsOpen ? "收起" : "展开"}
                          </span>
                        </button>
                        {commitsOpen ? (
                          <ul className="gh-sub-list">
                            {prDetail.commits.map((c) => (
                              <li key={c.oid} className="gh-sub-row">
                                <span
                                  className="gh-mono-path"
                                  title={c.messageHeadline}
                                >
                                  <code>{c.oid.slice(0, 7)}</code> ·{" "}
                                  {c.messageHeadline}
                                </span>
                                {c.committedDate ? (
                                  <span className="gh-row-time">
                                    {formatRelativeTime(c.committedDate)}
                                  </span>
                                ) : null}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                    ) : null}

                    {prDetail.reviews && prDetail.reviews.length > 0 ? (
                      <div className="gh-section-box">
                        <button
                          type="button"
                          className={`gh-section-head gh-section-toggle ${!reviewsOpen ? "gh-section-head-flat" : ""}`}
                          aria-expanded={reviewsOpen}
                          onClick={() => setReviewsOpen((v) => !v)}
                        >
                          <span className="gh-section-title-group">
                            <ChevronIcon open={reviewsOpen} />
                            <span>评审记录 ({prDetail.reviews.length})</span>
                          </span>
                          <span className="gh-kbd-hint">
                            {reviewsOpen ? "收起" : "展开"}
                          </span>
                        </button>
                        {reviewsOpen ? (
                          <div className="gh-section-body gh-comments-stack">
                            {prDetail.reviews.map((rv, idx) => (
                              <div
                                key={rv.id || idx}
                                className="gh-comment-card"
                              >
                                <div className="gh-comment-head">
                                  <span className="gh-comment-author">
                                    @{rv.author?.login || "unknown"}
                                  </span>
                                  <span>
                                    {rv.state} ·{" "}
                                    {formatFullTime(rv.submittedAt)}
                                  </span>
                                </div>
                                {rv.body ? (
                                  <div className="gh-comment-body">
                                    <Prose variant="compact" text={rv.body} />
                                  </div>
                                ) : null}
                              </div>
                            ))}
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </>
                ) : null}

                <div className="gh-section-box">
                  <div className="gh-section-head">
                    <span>描述</span>
                    <span className="gh-kbd-hint">
                      更新于 {formatRelativeTime(currentDetail.updatedAt)}
                    </span>
                  </div>
                  <div className="gh-section-body">
                    <Prose
                      variant="body"
                      text={currentDetail.body?.trim() || "*暂无正文描述*"}
                    />
                  </div>
                </div>

                <div ref={commentsAnchorRef} className="gh-comments-stack">
                  <div className="gh-comments-head">
                    <strong>
                      评论 ({currentDetail.comments?.length ?? 0})
                    </strong>
                  </div>
                  {currentDetail.comments &&
                  currentDetail.comments.length > 0 ? (
                    currentDetail.comments.map((cm, idx) => (
                      <article key={cm.id || idx} className="gh-comment-card">
                        <div className="gh-comment-head">
                          <span>
                            <span className="gh-comment-author">
                              @
                              {cm.author?.login || cm.author?.name || "unknown"}
                            </span>
                            {cm.authorAssociation &&
                            cm.authorAssociation !== "NONE"
                              ? ` · ${cm.authorAssociation}`
                              : ""}
                          </span>
                          <span>{formatFullTime(cm.createdAt)}</span>
                        </div>
                        <div className="gh-comment-body">
                          <Prose
                            variant="compact"
                            text={cm.body || "*空评论*"}
                          />
                        </div>
                      </article>
                    ))
                  ) : (
                    <EmptyState dashed title="暂无评论" />
                  )}
                </div>

                <div className="gh-composer">
                  <div className="gh-composer-head">
                    <strong>添加评论</strong>
                    <Segmented<"write" | "preview">
                      options={[
                        { value: "write", label: "撰写" },
                        { value: "preview", label: "预览" },
                      ]}
                      value={composerMode}
                      onChange={setComposerMode}
                    />
                  </div>
                  {composerMode === "write" ? (
                    <Textarea
                      aria-label="评论内容"
                      placeholder="支持 Markdown，输入评论内容…"
                      rows={4}
                      value={activeDraft}
                      onChange={(e) => setActiveDraft(e.target.value)}
                      onKeyDown={handleComposerKeyDown}
                      disabled={commentBusy || stateBusy}
                    />
                  ) : (
                    <div className="gh-composer-preview">
                      <Prose
                        variant="compact"
                        text={activeDraft.trim() || "*暂无预览内容*"}
                      />
                    </div>
                  )}
                  <div className="gh-composer-foot">
                    <span className="gh-kbd-hint">Ctrl + Enter 快速发送</span>
                    <div className="gh-composer-btns">
                      {!isClosed && !isMerged ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          disabled={
                            commentBusy || stateBusy || !activeDraft.trim()
                          }
                          onClick={() => void handleSubmitComment(true)}
                        >
                          评论并关闭
                        </Button>
                      ) : null}
                      <Button
                        variant="primary"
                        size="sm"
                        loading={commentBusy}
                        loadingLabel="发送中"
                        disabled={stateBusy || !activeDraft.trim()}
                        onClick={() => void handleSubmitComment(false)}
                      >
                        发表评论
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </section>
        </div>
      </main>

      <Modal
        open={closeModalOpen}
        title={
          isCurrentPr
            ? `关闭 PR #${selectedItem?.number ?? ""}`
            : `关闭 Issue #${selectedItem?.number ?? ""}`
        }
        onClose={() => {
          if (!stateBusy) setCloseModalOpen(false);
        }}
        closeLabel="关闭"
        footer={
          <div className="gh-composer-btns">
            <Button
              variant="secondary"
              size="sm"
              disabled={stateBusy}
              onClick={() => setCloseModalOpen(false)}
            >
              取消
            </Button>
            <Button
              variant="danger"
              size="sm"
              loading={stateBusy}
              loadingLabel="正在关闭"
              onClick={() =>
                void handleStateAction("close", {
                  comment: closeComment,
                  reason: !isCurrentPr ? closeReason : undefined,
                })
              }
            >
              {closeComment.trim() ? "评论并关闭" : "确认关闭"}
            </Button>
          </div>
        }
      >
        <div className="gh-modal-stack">
          {!isCurrentPr ? (
            <Select
              label="关闭原因"
              value={closeReason}
              onChange={(e) =>
                setCloseReason(e.target.value as "completed" | "not planned")
              }
            >
              <option value="completed">已完成 (completed)</option>
              <option value="not planned">不再计划 (not planned)</option>
            </Select>
          ) : null}
          <Textarea
            label="附带评论（可选）"
            placeholder="说明关闭原因或补充备注…"
            rows={3}
            value={closeComment}
            onChange={(e) => setCloseComment(e.target.value)}
            disabled={stateBusy}
          />
        </div>
      </Modal>

      <Modal
        open={newIssueOpen}
        title="新建 GitHub Issue"
        onClose={() => {
          if (!newIssueBusy) setNewIssueOpen(false);
        }}
        closeLabel="关闭"
        footer={
          <div className="gh-composer-btns">
            <Button
              variant="secondary"
              size="sm"
              disabled={newIssueBusy}
              onClick={() => setNewIssueOpen(false)}
            >
              取消
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={newIssueBusy}
              loadingLabel="正在创建"
              onClick={() => void handleCreateIssue()}
            >
              创建 Issue
            </Button>
          </div>
        }
      >
        <div className="gh-modal-stack">
          <Input
            label="目标仓库"
            required
            placeholder="例如 owner/repo"
            value={newIssueRepo}
            onChange={(e) => setNewIssueRepo(e.target.value)}
            disabled={newIssueBusy}
          />
          {repoOptions.length > 0 ? (
            <div className="gh-repo-suggestions" aria-label="快捷选择仓库">
              {repoOptions.slice(0, 6).map((option) => (
                <button
                  key={option.repo}
                  type="button"
                  className="gh-repo-chip"
                  onClick={() => setNewIssueRepo(option.repo)}
                >
                  {option.repo}
                </button>
              ))}
            </div>
          ) : null}
          <Input
            label="标题"
            required
            placeholder="简明描述问题或建议"
            value={newIssueTitle}
            onChange={(e) => setNewIssueTitle(e.target.value)}
            disabled={newIssueBusy}
          />
          <Textarea
            label="详细描述（Markdown）"
            placeholder="复现步骤、期望结果或相关上下文…"
            rows={5}
            value={newIssueBody}
            onChange={(e) => setNewIssueBody(e.target.value)}
            disabled={newIssueBusy}
          />
        </div>
      </Modal>

      <Toaster />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
