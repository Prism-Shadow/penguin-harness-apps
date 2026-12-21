import { useCallback, useEffect, useRef, useState } from "react";
import { today } from "./date";

export type Item = { id: string; text: string; done?: boolean };
export type DayData = {
  todo: Item[];
  done: Item[];
  brain: string;
  flow: string;
  notes: string;
  meals: { b: string; l: string; d: string };
  joys: string[];
  weather: number | null;
  mood: number | null;
  water: number;
  lucky: number;
  hwpl: { health: number; work: number; love: number; play: number };
  top3: string[];
};
export type MonthData = {
  goals: string[];
  notes: string;
  events: Record<string, string>;
  review: string;
  nextMonth: string;
};
export type WeekData = {
  focus: string[];
  remember: string;
  next: string;
  todo: string[];
  cells: Record<string, string>;
  review?: string;
};
export type HabitRow = {
  id: string;
  name: string;
  color: number;
  days: number[];
};
export type HabitData = { rows: HabitRow[] };
export type YearData = {
  three: string[];
  keywords: string[];
  monthly: string[];
  endSelf: string;
  groups?: Record<string, string[]>;
};

/* ---------- 六个列表页（参照图里的 NOTES / BOOKS / MEETING / MOVIES / INCOMES / TRAVEL） ---------- */

/** 工作笔记：三栏，一格一行 */
export type NotesData = {
  rows: { date: string; main: string; summary: string }[];
};

/** 会议纪要的一页：一次会 */
export type MinutesSheet = {
  id: string;
  date: string;
  attendees: string[];
  agenda: string[];
  main: string;
  summary: string;
};
/** 会议纪要：一叠页，可以随时加一页、删这一页 */
export type MinutesData = {
  pages: MinutesSheet[];
  /** 当前看的是第几页 */
  cur?: number;
};

/** 阅读 / 观影共用：一条记录一块，左右两列排 */
export type ShelfItem = {
  id: string;
  name: string;
  by: string;
  tags: string;
  score: number;
  comments: string;
  /** 右侧那块可以贴封面 / 写摘录 */
  aside: string;
  /** 封面或海报：直接存压缩后的 data URL，离线也能看 */
  cover?: string;
};
export type ShelfData = { items: ShelfItem[] };

/** 收支记录：一条一笔流水，日期 + 说明 + 金额 + 分类，钱进钱出靠正负号 */
export type MoneyEntry = {
  id: string;
  /** 记账日，YYYY-MM-DD */
  date: string;
  desc: string;
  /** 正数进账，负数开销 —— 只填一个数，比一列「收入」一列「开销」快得多 */
  amount: string;
  /** 分类，用于下方自动汇总 */
  category: string;
};
export type MoneyData = {
  entries: MoneyEntry[];
  /** 预算：只留一个本月预算，其余全自动算 */
  budget: string;
};

/** 记账分类：点一下就带出，不用手打 */
export const MONEY_CATS = [
  "餐饮",
  "交通",
  "购物",
  "住房",
  "水电",
  "娱乐",
  "医疗",
  "学习",
  "人情",
  "工资",
  "奖金",
  "报销",
  "其他",
] as const;

/** 旅行清单：三栏（目的地 / 订票 / 打包） */
export type TravelData = {
  destinations: string[];
  tickets: string[];
  packing: string[];
};
/* ---------- 年末回顾 / 年看板 / 心愿清单（也都是「一年一本」） ---------- */

/** 年末回顾：这一年最想记住的 12 个瞬间 / 三个词 / 写给明年 */
export type ReviewData = { moments: string[]; words: string[]; letter: string };

/** 年看板：12 月 × 31 格点阵 + Health/Work/Love/Play 四行 + 一句话 */
export type BoardData = {
  /** 点过的格子，键是 `月-日`（如 3-14），一年一本所以不用带年 */
  marks: Record<string, boolean>;
  hwpl: { health: string; work: string; love: string; play: string };
  sentence: string;
};

/** 心愿清单：一个愿一条，可以勾掉，也可以留一行小注 */
export type WishItem = {
  id: string;
  text: string;
  note: string;
  done: boolean;
};
export type WishData = { items: WishItem[] };

export type Stroke = {
  tool: "pen" | "marker" | "eraser";
  color: string;
  width: number;
  pts: number[][];
};
export type InkData = { strokes: Stroke[] };

export type Rec = { v: any; u: number };
export type DB = Record<string, Rec>;

/* ---------------- where this planner is opened ----------------
 * The same browser can open the workbench under several Projects and Agents, each with its own
 * workbench state on the server. Give every (project, agent) its own local copy and sync
 * bookkeeping so notes never leak between them. A page served outside a workbench (a local
 * preview) keeps the original unscoped keys.
 */
function safeDecode(s: string) {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
}
function detectScope(): { project: string; agent: string } | null {
  try {
    const path = typeof location === "undefined" ? "" : location.pathname;
    const m =
      path.match(/\/projects\/([^/]+)\/agents\/([^/]+)\//) ||
      path.match(/\/app\/([^/]+)\/([^/]+)(?:\/|$)/);
    if (!m) return null;
    return { project: safeDecode(m[1]), agent: safeDecode(m[2]) };
  } catch {
    return null;
  }
}
const scope = detectScope();
const scopePrefix = scope
  ? `planner2027:${encodeURIComponent(scope.project)}:${encodeURIComponent(scope.agent)}`
  : "planner2027";
export const STORAGE_KEYS = {
  db: `${scopePrefix}.db`,
  settings: `${scopePrefix}.settings`,
  lastSync: `${scopePrefix}.lastSync`,
  pending: `${scopePrefix}.pending`,
} as const;

const LEGACY_DB = "planner2027.db";
const LEGACY_SET = "planner2027.settings";
const MIGRATED = "planner2027.scopeMigrated";

/** The old version had one unscoped cache shared by every Agent. Hand it once to the first
 * scoped workbench opened after the update; later Agents start with their own empty cache. */
function migrateLegacyCache() {
  if (!scope) return;
  try {
    if (localStorage.getItem(MIGRATED)) return;
    if (
      localStorage.getItem(STORAGE_KEYS.db) === null &&
      localStorage.getItem(LEGACY_DB) !== null
    ) {
      const legacy = localStorage.getItem(LEGACY_DB)!;
      localStorage.setItem(STORAGE_KEYS.db, legacy);
      /* Old versions lost their in-memory pending marks on refresh. Re-queue every migrated
       * record once so local-only edits made before the update are written on the first sync. */
      try {
        const parsed = JSON.parse(legacy) as DB;
        if (
          parsed &&
          typeof parsed === "object" &&
          localStorage.getItem(STORAGE_KEYS.pending) === null
        ) {
          const ids = Object.keys(parsed).filter(
            (id) =>
              parsed[id] &&
              typeof parsed[id].u === "number" &&
              parsed[id].u > 0,
          );
          if (ids.length)
            localStorage.setItem(STORAGE_KEYS.pending, JSON.stringify(ids));
        }
      } catch {
        /* not a readable database */
      }
    }
    if (
      localStorage.getItem(STORAGE_KEYS.settings) === null &&
      localStorage.getItem(LEGACY_SET) !== null
    ) {
      localStorage.setItem(
        STORAGE_KEYS.settings,
        localStorage.getItem(LEGACY_SET)!,
      );
    }
    localStorage.setItem(MIGRATED, `${scope.project}/${scope.agent}`);
  } catch {
    /* storage unavailable: run in memory */
  }
}

export type Settings = {
  theme: number;
  dark: boolean;
  fontScale: 0 | 1 | 2;
  showLunar: boolean;
  showQuote: boolean;
  showInk: boolean;
  penColor: number;
  name: string;
  /** 现在写的是哪一本：2026 和 2027 是两本不同的本子 */
  bookYear?: number;
};

export const DEFAULT_SETTINGS: Settings = {
  theme: 0,
  dark: false,
  fontScale: 1,
  showLunar: true,
  showQuote: true,
  showInk: false,
  penColor: 1,
  name: "",
};

export const uid = () => Math.random().toString(36).slice(2, 9);

export const emptyDay = (): DayData => ({
  todo: [],
  done: [],
  brain: "",
  flow: "",
  notes: "",
  meals: { b: "", l: "", d: "" },
  joys: ["", "", ""],
  weather: null,
  mood: null,
  water: 0,
  lucky: 0,
  hwpl: { health: 60, work: 50, love: 55, play: 40 },
  top3: ["", "", ""],
});

const read = <T>(k: string, fallback: T): T => {
  try {
    const s = localStorage.getItem(k);
    return s ? (JSON.parse(s) as T) : fallback;
  } catch {
    return fallback;
  }
};

/* ---------------- 全局 store ---------------- */

migrateLegacyCache();

type Listener = () => void;
const listeners = new Set<Listener>();
let db: DB = read<DB>(STORAGE_KEYS.db, {});
let settings: Settings = {
  ...DEFAULT_SETTINGS,
  ...read<Partial<Settings>>(STORAGE_KEYS.settings, {}),
};
const storedPending = read<unknown>(STORAGE_KEYS.pending, []);
export const pending = new Set<string>(
  Array.isArray(storedPending)
    ? storedPending.filter((id): id is string => typeof id === "string")
    : [],
);

const emit = () => listeners.forEach((l) => l());
export const saveDB = () => {
  try {
    localStorage.setItem(STORAGE_KEYS.db, JSON.stringify(db));
  } catch (e) {
    console.warn("localStorage 写入失败", e);
  }
};
const savePending = () => {
  try {
    if (pending.size)
      localStorage.setItem(STORAGE_KEYS.pending, JSON.stringify([...pending]));
    else localStorage.removeItem(STORAGE_KEYS.pending);
  } catch (e) {
    console.warn("localStorage 写入失败", e);
  }
};

export const getDB = () => db;
export const getSettings = () => settings;
export const subscribe = (l: Listener) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const get = <T>(id: string, make: () => T): T => {
  const r = db[id];
  if (!r) return make();
  return r.v as T;
};

export const set = (id: string, v: any, opts: { silent?: boolean } = {}) => {
  db[id] = { v, u: Date.now() };
  pending.add(id);
  savePending();
  saveDB();
  if (!opts.silent) emit();
};

/** The upload wrote these exact record versions: clear only those pending marks. An edit made
 * while the request was in flight is a new object and stays pending for the next sync. */
export const confirmSynced = (sent: Record<string, Rec>) => {
  let changed = false;
  for (const [id, record] of Object.entries(sent)) {
    if (db[id] === record && pending.has(id)) {
      pending.delete(id);
      changed = true;
    }
  }
  if (changed) savePending();
};

/** Put records back in the upload queue (migrated data, cloud reset, …). */
export const markPending = (...ids: string[]) => {
  let changed = false;
  for (const id of ids) {
    if (db[id] && !pending.has(id)) {
      pending.add(id);
      changed = true;
    }
  }
  if (changed) savePending();
};

/** Put every record with real content back in the upload queue (e.g. after clearing cloud state). */
export const markAllPending = () => {
  let changed = false;
  for (const [id, r] of Object.entries(db)) {
    if (r && typeof r.u === "number" && r.u > 0 && !pending.has(id)) {
      pending.add(id);
      changed = true;
    }
  }
  if (changed) savePending();
};

/** Drop pending ids whose record is gone (e.g. after clearing or replacing local data). */
export const prunePending = () => {
  let changed = false;
  for (const id of pending) {
    if (!db[id]) {
      pending.delete(id);
      changed = true;
    }
  }
  if (changed) savePending();
};

/** 合并云端记录：last-write-wins，遇到双向修改记为冲突 */
export const mergeRemote = (
  remote: Record<string, Rec>,
  localU: Record<string, number>,
) => {
  let conflicts = 0;
  for (const [id, r] of Object.entries(remote)) {
    const mine = db[id];
    if (!mine) {
      db[id] = r;
      if (pending.delete(id)) savePending();
      continue;
    }
    if (r.u > mine.u) {
      db[id] = r;
      if (pending.delete(id)) savePending();
    } else if (r.u !== mine.u && mine.u > 0 && !pending.has(id)) {
      conflicts++;
    }
  }
  saveDB();
  emit();
  return conflicts;
};

export const updateSettings = (patch: Partial<Settings>) => {
  settings = { ...settings, ...patch };
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
  emit();
};

/* ---------------- React 小钩子 ---------------- */

export function useStore() {
  const [, force] = useState(0);
  useEffect(() => subscribe(() => force((n) => n + 1)) as any, []);
}

/** 记录读取 + 写入（自动更新记录时间戳） */
export function useRecord<T>(id: string, make: () => T) {
  const [, force] = useState(0);
  const ref = useRef({ id });
  ref.current.id = id;
  useEffect(() => subscribe(() => force((n) => n + 1)) as any, []);
  const value = get<T>(id, make);
  const update = useCallback(
    (fn: (draft: T) => any) => {
      const cur = get<T>(id, make);
      const draft: T = JSON.parse(JSON.stringify(cur));
      fn(draft);
      set(id, draft);
    },
    [id, make],
  );
  return [value, update] as const;
}

/** 今日数据 */
export const dayId = (d: string) => `day:${d}`;
export const monthId = (ym: string) => `month:${ym}`;
export const habitId = (ym: string) => `habit:${ym}`;
export const weekId = (monday: string) => `week:${monday}`;
export const yearId = (y: number) => `year:${y}`;
export const inkId = (page: string) => `ink:${page}`;
/* 一年一本：下面这些「整本的记录」都按年份分开存，
 * 翻到 2027 就只看得到 2027 那本里的笔记 / 账 / 书单，2026 不串进来。 */
export const bookYear = () => settings.bookYear || new Date().getFullYear();
export const notesId = (y: number = bookYear()) => `notes:${y}`;
export const minutesId = (y: number = bookYear()) => `minutes:${y}`;
export const booksId = (y: number = bookYear()) => `shelf:books:${y}`;
export const moviesId = (y: number = bookYear()) => `shelf:movies:${y}`;
export const moneyId = (y: number | string = bookYear()) => `money:${y}`;
export const travelId = (y: number = bookYear()) => `travel:${y}`;
export const reviewId = (y: number = bookYear()) => `review:${y}`;
export const boardId = (y: number = bookYear()) => `board:${y}`;
export const wishId = (y: number = bookYear()) => `wish:${y}`;

export const emptyMonth = (): MonthData => ({
  goals: ["", "", ""],
  notes: "",
  events: {},
  review: "",
  nextMonth: "",
});

export const emptyWeek = (): WeekData => ({
  focus: ["", "", "", "", ""],
  remember: "",
  next: "",
  todo: [],
  cells: {},
});

const HABITS = [
  { name: "阅读", color: 1 },
  { name: "运动", color: 6 },
  { name: "早睡", color: 3 },
  { name: "喝水", color: 11 },
  { name: "英语", color: 2 },
  { name: "冥想", color: 4 },
];

export const emptyHabit = (): HabitData => ({
  rows: HABITS.map((h) => ({
    id: uid(),
    name: h.name,
    color: h.color,
    days: [],
  })),
});

export const emptyYear = (): YearData => ({
  three: ["", "", ""],
  keywords: ["", "", ""],
  monthly: Array(12).fill(""),
  endSelf: "",
  groups: {
    work: ["", ""],
    health: ["", ""],
    money: ["", ""],
    life: ["", ""],
    hobby: ["", ""],
    other: ["", ""],
  },
});

const blank = (n: number) => Array.from({ length: n }, () => "");

export const emptyNotes = (): NotesData => ({
  rows: Array.from({ length: 6 }, () => ({ date: "", main: "", summary: "" })),
});
/** 笔记里新加一行 */
export const newNoteRow = () => ({ date: "", main: "", summary: "" });

export const newSheet = (): MinutesSheet => ({
  id: uid(),
  date: "",
  attendees: blank(4),
  agenda: blank(4),
  main: "",
  summary: "",
});
export const emptyMinutes = (): MinutesData => ({
  pages: [newSheet()],
  cur: 0,
});

export const emptyShelf = (): ShelfData => ({
  items: Array.from({ length: 3 }, () => ({
    id: uid(),
    name: "",
    by: "",
    tags: "",
    score: 0,
    comments: "",
    aside: "",
  })),
});

export const emptyMoney = (): MoneyData => ({ entries: [], budget: "" });
/** 记一笔：默认今天、空说明 */
export const newEntry = (date: string): MoneyEntry => ({
  id: uid(),
  date,
  desc: "",
  amount: "",
  category: "",
});

export const emptyTravel = (): TravelData => ({
  destinations: blank(5),
  tickets: blank(5),
  packing: blank(5),
});

export const emptyReview = (): ReviewData => ({
  moments: blank(12),
  words: blank(3),
  letter: "",
});
export const emptyBoard = (): BoardData => ({
  marks: {},
  hwpl: { health: "", work: "", love: "", play: "" },
  sentence: "",
});
export const emptyWish = (): WishData => ({
  items: [{ id: uid(), text: "", note: "", done: false }],
});
export const newWish = (): WishItem => ({
  id: uid(),
  text: "",
  note: "",
  done: false,
});

export const useToday = () => today();
