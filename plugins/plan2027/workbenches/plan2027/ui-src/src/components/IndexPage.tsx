import { CN_MONTHS, monthsOf, today, weekNo } from "../lib/date";
import { bookYear } from "../lib/books";
import { Paper } from "./Paper";
import {
  dayId,
  get,
  monthId,
  useStore,
  DayData,
  emptyDay,
  MonthData,
  emptyMonth,
} from "../lib/store";
import { Flower, Star } from "./Stickers";

const bookDay = (y: number) => {
  const t = today();
  return t.slice(0, 4) === String(y) ? t : `${y}-01-01`;
};
const GROUPS = (curYear: number) => [
  {
    key: "plan",
    zh: "计划",
    en: "Plan",
    color: "var(--group-1)",
    items: [
      { zh: "年历", href: "#/year" },
      { zh: "年度目标", href: "#/goal" },
      { zh: "月计划", href: "#/month/" + bookDay(curYear).slice(0, 7) },
      { zh: "周计划", href: "#/week/" + bookDay(curYear) },
      { zh: "日计划", href: "#/day/" + bookDay(curYear) },
    ],
  },
  {
    key: "habit",
    zh: "打卡",
    en: "Habit",
    color: "var(--group-2)",
    items: monthsOf(curYear).map((ym, i) => ({
      zh: `${i + 1} 月`,
      href: `#/habit/${ym}`,
    })),
  },
  {
    key: "other",
    zh: "其他",
    en: "Else",
    color: "var(--group-3)",
    items: [
      { zh: "设置", href: "#/settings" },
      { zh: "导出备份", href: "#/settings" },
      { zh: "云同步", href: "#/settings" },
    ],
  },
  {
    key: "book",
    zh: "记录",
    en: "Log",
    color: "var(--group-1)",
    items: [
      { zh: "工作笔记", href: "#/notes" },
      { zh: "会议纪要", href: "#/minutes" },
      { zh: "阅读清单", href: "#/books" },
      { zh: "观影清单", href: "#/movies" },
      { zh: "收支记录", href: "#/money" },
      { zh: "旅行清单", href: "#/travel" },
      { zh: "心愿清单", href: "#/wish" },
    ],
  },
  {
    key: "review",
    zh: "回顾",
    en: "Look back",
    color: "var(--group-2)",
    items: [
      { zh: "统计", href: "#/stats" },
      { zh: "年看板", href: "#/board" },
      { zh: "年末回顾", href: "#/review" },
      { zh: "节气图谱", href: "#/terms" },
    ],
  },
];

export function IndexPage() {
  useStore();
  const t = today();
  const curYear = bookYear();
  const d = get<DayData>(dayId(t), emptyDay);
  const m = get<MonthData>(monthId(t.slice(0, 7)), emptyMonth);
  const done = d.done.length;
  const todo = d.todo.length;
  const rate = done + todo ? Math.round((done / (done + todo)) * 100) : 0;
  const goals = m.goals.filter(Boolean);
  const mi = Number(t.slice(5, 7));
  // 今年过到哪了：按天算，跨年那天正好 100%
  const start = new Date(curYear, 0, 1).getTime();
  const end = new Date(curYear + 1, 0, 1).getTime();
  const now = new Date(t).getTime();
  const pct = Math.max(
    0,
    Math.min(100, Math.round(((now - start) / (end - start)) * 100)),
  );
  const days = Math.max(0, Math.ceil((end - now) / 86400000));

  return (
    <Paper
      day={String(curYear).slice(2)}
      title={`我的 ${curYear}`}
      en="Contents · 目录"
      tag="目录"
      sub={`${t} · 第 ${weekNo(t)} 周 · 已完成 ${done} · 待办 ${todo}`}
      month=""
      footerLeft="选一个入口，从今天开始写。"
    >
      <div className="index-body">
        <div className="idx-left">
          {GROUPS(curYear).map((g) => (
            <div className="idx-group" key={g.key}>
              <div className="idx-label">
                <i style={{ background: g.color }} />
                <b>{g.zh}</b>
                <span>{g.en}</span>
              </div>
              <div className="idx-items">
                {g.items.map((it) => (
                  <a className="pill" key={it.zh + it.href} href={it.href}>
                    {it.zh}
                  </a>
                ))}
              </div>
            </div>
          ))}

          {/* 这半年走到哪了：一条细进度 + 数字，点年份能直接换年 */}
          <div className="idx-yearbar">
            <button
              className="idx-year-big"
              onClick={() => (location.hash = `#/year/${curYear}`)}
              title={`打开 ${curYear} 年历`}
            >
              {curYear}
            </button>
            <div className="idx-year-mid">
              <div className="idx-year-lab">
                <span>今年已过</span>
                <b>{pct}%</b>
              </div>
              <div className="idx-year-track">
                <i style={{ width: `${pct}%` }} />
                <span className="idx-year-now" style={{ left: `${pct}%` }} />
              </div>
              <div className="idx-year-note">
                第 {weekNo(t)} 周 / 共 52 周 · 还剩 {days} 天
              </div>
            </div>
            <div className="idx-year-jump">
              <a href={`#/year/${curYear - 1}`}>{curYear - 1}</a>
              <a href={`#/year/${curYear}`} className="on">
                {curYear}
              </a>
              <a href={`#/year/${curYear + 1}`}>{curYear + 1}</a>
            </div>
          </div>
        </div>

        <div className="idx-right">
          <div className="card" style={{ flex: "none" }}>
            <div className="card-h">
              <b>今天</b>
              <span>{t}</span>
            </div>
            <div className="stat-row">
              <span>已完成 / 待办</span>
              <b>
                {done} / {todo}
              </b>
            </div>
            <div className="stat-row">
              <span>完成率</span>
              <b>{rate}%</b>
            </div>
            <div className="stat-row" style={{ borderBottom: 0 }}>
              <span>本月主题色</span>
              <b style={{ color: `var(--c${mi})` }}>{CN_MONTHS[mi - 1]}</b>
            </div>
          </div>

          <div className="card" style={{ flex: "none" }}>
            <div className="card-h">
              <b>本月三件重点</b>
              <span>{CN_MONTHS[mi - 1]}</span>
            </div>
            <div className="idx-goals">
              {[0, 1, 2].map((i) => (
                <div className="line-row" key={i}>
                  <span className="k">{String(i + 1).padStart(2, "0")}</span>
                  <span className="ell">{goals[i] || "还没写"}</span>
                </div>
              ))}
            </div>
            <a
              href={`#/month/${t.slice(0, 7)}`}
              className="chip"
              style={{ alignSelf: "flex-start", marginTop: 6 }}
            >
              去月计划 →
            </a>
          </div>

          <div className="card" style={{ flex: 1, minHeight: 0 }}>
            <div className="card-h">
              <b>今天要做</b>
              <span>{todo ? `${todo} 件` : "To-do"}</span>
            </div>
            <div className="idx-goals">
              {d.todo.slice(0, 4).map((it) => (
                <div className="line-row" key={it.id}>
                  <span className="bullet" />
                  <span className="ell">{it.text}</span>
                </div>
              ))}
              {!todo && (
                <div className="hint">今天还没写待办，去「今天」写一件。</div>
              )}
            </div>
            <a
              href={`#/day/${t}`}
              className="chip"
              style={{ alignSelf: "flex-start", marginTop: 6 }}
            >
              去今天 →
            </a>
            <Flower />
          </div>

          <div className="idx-quote">
            <Star />
            <span>
              「不必全部完成，
              <br />
              做到一件就很好。」
            </span>
          </div>
        </div>
      </div>
    </Paper>
  );
}
