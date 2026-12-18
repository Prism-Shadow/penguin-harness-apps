/* 择一本：这本本子属于哪一年。2026 和 2027 是两本独立的书，数据不串。 */
import {
  getSettings,
  updateSettings,
  getDB,
  saveDB,
  markPending,
  Rec,
  notesId,
  minutesId,
  booksId,
  moviesId,
  travelId,
  moneyId,
} from "./store";
import { currentYear } from "./date";

/** 正在写的那一本 */
export const bookYear = () => getSettings().bookYear || currentYear();

/** 换一本（之后所有整本记录都跟着它走） */
export const setBookYear = (y: number) => updateSettings({ bookYear: y });

/**
 * 老版本把整本记录存在不分年份的 key 里（notes:book / money:book …）。
 * 第一次打开时搬进「正在写的那一本」，只搬一次，之后两本各存各的。
 */
export function migrateBooks() {
  const db: Record<string, Rec> = getDB() as any;
  const y = bookYear();
  const pairs: [string, string][] = [
    ["notes:book", notesId(y)],
    ["minutes:book", minutesId(y)],
    ["shelf:books", booksId(y)],
    ["shelf:movies", moviesId(y)],
    ["travel:book", travelId(y)],
    ["money:book", moneyId(y)],
  ];
  let moved = false;
  const movedTo: string[] = [];
  for (const [old, to] of pairs) {
    if (!db[old]) continue;
    if (!db[to]) {
      db[to] = db[old];
      movedTo.push(to);
    }
    delete db[old];
    moved = true;
  }
  if (moved) {
    saveDB();
    markPending(...movedTo);
  }
}

const hasData = (prefixes: string[]) => {
  const db: Record<string, Rec> = getDB() as any;
  return Object.keys(db).some((k) => prefixes.some((p) => k.startsWith(p)));
};

/** 书架上应该摆哪几本：今年前后各一年 + 已经写过的年份 */
export function shelfYears(): { year: number; has: boolean }[] {
  const cy = currentYear();
  const years = new Set<number>([cy - 1, cy, cy + 1, bookYear()]);
  for (const k of Object.keys(getDB() as any)) {
    const m =
      /(?:^day:|^month:|^habit:|^week:|^year:|^notes:|^minutes:|^money:|^travel:|^shelf:[a-z]+:)(\d{4})/.exec(
        k,
      );
    if (m) years.add(Number(m[1]));
  }
  return Array.from(years)
    .sort((a, b) => b - a)
    .map((year) => ({
      year,
      has: hasData([
        `day:${year}-`,
        `month:${year}-`,
        `week:${year}-`,
        `habit:${year}-`,
        `year:${year}`,
        `notes:${year}`,
        `minutes:${year}`,
        `money:${year}`,
        `travel:${year}`,
        `shelf:books:${year}`,
        `shelf:movies:${year}`,
      ]),
    }));
}
