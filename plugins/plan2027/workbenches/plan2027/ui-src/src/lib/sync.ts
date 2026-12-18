import {
  confirmSynced,
  getDB,
  mergeRemote,
  pending,
  prunePending,
  STORAGE_KEYS,
} from "./store";

export type SyncState =
  "idle" | "syncing" | "ok" | "offline" | "error" | "conflict";
export type Mode = "workbench" | "local";
type Sub = (s: SyncState, msg?: string) => void;

const subs = new Set<Sub>();
let state: SyncState = "idle";
let mode: Mode = "local";
let message = "";
let conflicts = 0;
let timer: any = null;

export const onSync = (f: Sub) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};
const emit = (s: SyncState, msg = message) => {
  state = s;
  message = msg;
  subs.forEach((f) => f(s, msg));
};
export const syncState = () => ({ state, message, conflicts, mode });
export const syncMode = () => mode;

const since = () => Number(localStorage.getItem(STORAGE_KEYS.lastSync) || 0);
/** The workbench handler sits beside this page. */
const wb = (p: string) => `../api/main${p}`;

/** Probe whether this page is served inside a workbench; otherwise it is local-only. */
export async function detectMode(): Promise<Mode> {
  try {
    const r = await fetch(wb("/state?since=0"), {
      headers: { accept: "application/json" },
      signal: AbortSignal.timeout(8000),
    });
    if (r.ok) {
      const j = await r.json();
      if (j && typeof j.now === "number") {
        mode = "workbench";
        return mode;
      }
    }
  } catch {
    /* not inside a workbench */
  }
  mode = "local";
  return mode;
}

function pendingRecords() {
  prunePending();
  const db = getDB();
  const records: Record<string, any> = {};
  for (const id of pending) {
    if (db[id]) records[id] = db[id];
  }
  return records;
}

/** Workbench mode: same-origin state of this workbench, no account or extra service. */
async function syncWorkbench() {
  emit("syncing", "同步中…");
  try {
    const records = pendingRecords();
    if (Object.keys(records).length) {
      const r = await fetch(wb("/state"), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ records }),
        signal: AbortSignal.timeout(15000),
      });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      confirmSynced(records);
    }
    const res = await fetch(wb(`/state?since=${since()}`), {
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const d = await res.json();
    const remote = d?.records;
    conflicts =
      remote && Object.keys(remote).length ? mergeRemote(remote, {}) : 0;
    localStorage.setItem(STORAGE_KEYS.lastSync, String(d?.now || Date.now()));
    emit(
      conflicts ? "conflict" : "ok",
      `应用中心 · ${new Date().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })} 已同步`,
    );
  } catch (e: any) {
    emit(
      navigator.onLine === false ? "offline" : "error",
      String(e?.message || e),
    );
  }
}

export async function syncNow(): Promise<void> {
  if (mode === "local") await detectMode();
  if (mode !== "workbench") return emit("idle", "本地模式");
  if (state === "syncing") return;
  return syncWorkbench();
}

/** On start: detect the environment, then keep pulling while the page is visible. */
export function startSyncLoop() {
  if (timer) return;
  timer = setInterval(() => {
    if (mode === "workbench") syncNow();
  }, 30000);
  window.addEventListener("online", () => mode === "workbench" && syncNow());
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && mode === "workbench")
      syncNow();
  });
  detectMode().then(() => {
    if (mode === "workbench") syncNow();
  });
}
