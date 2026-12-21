import { Solar } from "lunar-javascript";
import { addDays } from "./date";

let ok = true;
try {
  Solar.fromYmd(2027, 1, 1).getLunar();
} catch {
  ok = false;
}

export type DayInfo = { lunar: string; jieqi: string; isLunarFirst: boolean };

const cache = new Map<string, DayInfo>();

export function dayInfo(date: string): DayInfo {
  const hit = cache.get(date);
  if (hit) return hit;
  let info: DayInfo = { lunar: "", jieqi: "", isLunarFirst: false };
  if (ok) {
    try {
      const [y, m, d] = date.split("-").map(Number);
      const lunar = Solar.fromYmd(y, m, d).getLunar();
      const dayCn: string = lunar.getDayInChinese();
      const isFirst = dayCn === "初一";
      info = {
        lunar: isFirst ? `${lunar.getMonthInChinese()}月` : dayCn,
        jieqi: lunar.getJieQi() || "",
        isLunarFirst: isFirst,
      };
    } catch {
      /* 保底不崩 */
    }
  }
  cache.set(date, info);
  return info;
}

export type Term = { name: string; date: string };

const termCache = new Map<number, Term[]>();

export function termsOfYear(year: number): Term[] {
  const hit = termCache.get(year);
  if (hit) return hit;
  const list: Term[] = [];
  let d = `${year}-01-01`;
  for (let i = 0; i < 366; i++) {
    const info = dayInfo(d);
    if (info.jieqi) list.push({ name: info.jieqi, date: d });
    if (d.startsWith(`${year + 1}`)) break;
    d = addDays(d, 1);
  }
  termCache.set(year, list);
  return list;
}

export const termOf = (date: string) => dayInfo(date).jieqi;
