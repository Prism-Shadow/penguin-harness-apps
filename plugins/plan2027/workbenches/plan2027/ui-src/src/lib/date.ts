// 日期工具：全部以本地时间的 YYYY-MM-DD 字符串为键
import { HolidayUtil } from "lunar-javascript";

export const pad = (n: number) => String(n).padStart(2, "0");

export const ymd = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

export const parse = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

export const addDays = (s: string, n: number) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return ymd(d);
};

export const today = () => ymd(new Date());

/** 周一为一周之首 */
export const mondayOf = (s: string) => {
  const d = parse(s);
  const w = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - w);
  return ymd(d);
};

export const weekDates = (s: string) => {
  const start = mondayOf(s);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
};

/**
 * 周号：第 1 周 = 包含某年 1 月 1 日的那一周（12.28–1.3 即次年第 1 周）。
 * 年份跟着日子走，任何一年都对得上，不再把别的年份一律压成「第 1 周」。
 */
export const weekNo = (s: string) => {
  const m = mondayOf(s);
  const y = Number(m.slice(0, 4));
  const sunday = addDays(m, 6);
  // 跨年的那一周（周日已到次年）算次年的第 1 周
  const wy = Number(sunday.slice(0, 4)) > y ? y + 1 : y;
  const anchor = mondayOf(`${wy}-01-01`);
  return (
    Math.floor(
      Math.round((parse(m).getTime() - parse(anchor).getTime()) / 86400000) / 7,
    ) + 1
  );
};

export const weekRange = (s: string) => {
  const ds = weekDates(s);
  const f = (k: string) => `${parse(k).getMonth() + 1}.${parse(k).getDate()}`;
  return `${f(ds[0])}–${f(ds[6])}`;
};

/** 月视图的 6 行 × 7 列，周一为首 */
export const monthGrid = (ym: string) => {
  const first = `${ym}-01`;
  const start = mondayOf(first);
  const cells: { date: string; inMonth: boolean }[] = [];
  for (let i = 0; i < 42; i++) {
    const date = addDays(start, i);
    cells.push({ date, inMonth: date.slice(0, 7) === ym });
  }
  // 去掉整行空白
  while (cells.length > 7 && cells.slice(-7).every((c) => !c.inMonth))
    cells.splice(-7, 7);
  return cells;
};

export const monthRange = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return { first: `${ym}-01`, last: ymd(new Date(y, m, 0)) };
};

export const monthsOf = (year: number) =>
  Array.from({ length: 12 }, (_, i) => `${year}-${pad(i + 1)}`);

/** 当前年份：所有「本子属于哪一年」的默认值都从这里来 */
export const currentYear = () => new Date().getFullYear();

export const monthTitle = (ym: string) => {
  const m = Number(ym.split("-")[1]);
  return `${pad(m)} ${CN_MONTHS[m - 1]}`;
};

export const CN_MONTHS = [
  "一月",
  "二月",
  "三月",
  "四月",
  "五月",
  "六月",
  "七月",
  "八月",
  "九月",
  "十月",
  "十一月",
  "十二月",
];
export const EN_MONTHS = [
  "JANUARY",
  "FEBRUARY",
  "MARCH",
  "APRIL",
  "MAY",
  "JUNE",
  "JULY",
  "AUGUST",
  "SEPTEMBER",
  "OCTOBER",
  "NOVEMBER",
  "DECEMBER",
];
export const EN_WEEK = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
export const CN_WEEK = ["一", "二", "三", "四", "五", "六", "日"];

/* ---------- 法定假日 / 调休：任何一年都查得到，不写死某一个年份 ---------- */

export type Holiday = {
  name: string;
  start: string;
  end: string;
  days: number;
};

/** 库给的是「春节 / 清明节 / 元旦节」这种全名，本子上用短名，但「春节」不能截成「春」 */
const SHORT: Record<string, string> = {
  元旦节: "元旦",
  春节: "春节",
  清明节: "清明",
  劳动节: "劳动节",
  端午节: "端午",
  中秋节: "中秋",
  国庆节: "国庆",
};
const shortName = (n: string) => SHORT[n] || n.replace(/节$/, "");

const HOL_CACHE = new Map<number, { list: Holiday[]; work: string[] }>();

/** 某年的假日区间与调休上班日；没有当年的数据时退回固定的三个大节 */
export function holidaysOf(year: number): { list: Holiday[]; work: string[] } {
  const hit = HOL_CACHE.get(year);
  if (hit) return hit;
  let list: Holiday[] = [];
  const work: string[] = [];
  try {
    const raw: any[] = (HolidayUtil.getHolidays(year) as any[]) || [];
    const rest = new Map<string, string[]>();
    for (const h of raw) {
      const day = String(h.getDay());
      if (h.isWork()) {
        work.push(day);
        continue;
      }
      const name = shortName(String(h.getName() || ""));
      const arr = rest.get(name) || [];
      arr.push(day);
      rest.set(name, arr);
    }
    list = Array.from(rest.entries())
      .map(([name, days]) => {
        days.sort();
        return {
          name,
          start: days[0],
          end: days[days.length - 1],
          days: days.length,
        };
      })
      .sort((a, b) => (a.start < b.start ? -1 : 1));
  } catch {
    /* 这个库没有那一年的数据 */
  }
  if (!list.length) {
    list = [
      { name: "元旦", start: `${year}-01-01`, end: `${year}-01-03`, days: 3 },
      { name: "劳动节", start: `${year}-05-01`, end: `${year}-05-05`, days: 5 },
      { name: "国庆", start: `${year}-10-01`, end: `${year}-10-07`, days: 7 },
    ];
  }
  work.sort();
  const v = { list, work };
  HOL_CACHE.set(year, v);
  return v;
}

export const holidayOf = (date: string) => {
  const y = Number(date.slice(0, 4));
  for (const h of holidaysOf(y).list)
    if (date >= h.start && date <= h.end) return h;
  // 元旦那种「上年 12 月底就开始了」的区间，也看一眼上一年
  for (const h of holidaysOf(y - 1).list)
    if (date >= h.start && date <= h.end) return h;
  return null;
};

export const isRest = (date: string) => !!holidayOf(date);
export const isExtraWork = (date: string) =>
  holidaysOf(Number(date.slice(0, 4))).work.includes(date);
export const isWeekend = (date: string) => {
  const d = parse(date).getDay();
  return d === 0 || d === 6;
};

export const fmtDays = (h: { start: string; end: string; days: number }) =>
  `${Number(h.start.slice(5, 7))}.${Number(h.start.slice(8))}–${Number(h.end.slice(5, 7))}.${Number(h.end.slice(8))} · ${h.days}天`;
