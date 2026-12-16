import { useEffect, useMemo, useState } from "react";
import { CN_MONTHS, currentYear, monthsOf, today, weekNo } from "./lib/date";
import { getSettings, subscribe, updateSettings } from "./lib/store";
import { startSyncLoop } from "./lib/sync";
import { paletteFor } from "./lib/theme";
import { DayPage } from "./components/DayPage";
import { MonthPage } from "./components/MonthPage";
import { WeekPage } from "./components/WeekPage";
import { GoalPage, YearPage } from "./components/YearPage";
import { IndexPage } from "./components/IndexPage";
import { HabitPage } from "./components/HabitPage";
import { SettingsPage } from "./components/SettingsPage";
import {
  BooksPage,
  MinutesPage,
  MoneyPage,
  MoviesPage,
  NotesPage,
  TravelPage,
} from "./components/Lists";
import { BookPage } from "./components/BookPage";
import { StatsPage } from "./components/StatsPage";
import { ReviewPage } from "./components/ReviewPage";
import { BoardPage } from "./components/BoardPage";
import { TermsPage } from "./components/TermsPage";
import { WishPage } from "./components/WishPage";
import { bookYear, migrateBooks, setBookYear } from "./lib/books";
import { SyncBadge } from "./components/SyncBadge";
import { AiPanel } from "./components/AiPanel";

type Route =
  | { name: "index" }
  | { name: "day"; date: string }
  | { name: "month"; ym: string }
  | { name: "week"; date: string }
  | { name: "year"; year: number }
  | { name: "goal"; year: number }
  | { name: "habit"; ym: string }
  | { name: "settings" }
  | { name: "notes" }
  | { name: "minutes" }
  | { name: "books" }
  | { name: "movies" }
  | { name: "money" }
  | { name: "travel" }
  | { name: "book" }
  | { name: "stats" }
  | { name: "review"; year: number }
  | { name: "board"; year: number }
  | { name: "terms"; year: number }
  | { name: "wish" };

function parseHash(): Route {
  const h = location.hash.replace(/^#\/?/, "");
  const [name, a] = h.split("/");
  switch (name) {
    case "day":
      return { name: "day", date: a || today() };
    case "month":
      return { name: "month", ym: a || today().slice(0, 7) };
    case "week":
      return { name: "week", date: a || today() };
    case "year":
      return { name: "year", year: (a ? Number(a) : 0) || currentYear() };
    case "goal":
      return { name: "goal", year: (a ? Number(a) : 0) || currentYear() };
    case "habit":
      return { name: "habit", ym: a || today().slice(0, 7) };
    case "settings":
      return { name: "settings" };
    case "notes":
      return { name: "notes" };
    case "minutes":
      return { name: "minutes" };
    case "books":
      return { name: "books" };
    case "movies":
      return { name: "movies" };
    case "money":
      return { name: "money" };
    case "travel":
      return { name: "travel" };
    case "book":
      return { name: "book" };
    case "stats":
      return { name: "stats" };
    case "review":
      return { name: "review", year: (a ? Number(a) : 0) || currentYear() };
    case "board":
      return { name: "board", year: (a ? Number(a) : 0) || currentYear() };
    case "terms":
      return { name: "terms", year: (a ? Number(a) : 0) || currentYear() };
    case "wish":
      return { name: "wish" };
    default:
      return { name: "index" };
  }
}

const NAV = [
  { key: "index", zh: "目录", en: "I", href: "#/index" },
  { key: "book", zh: "整本预览", en: "K", href: "#/book" },
  { key: "day", zh: "今天", en: "D", href: "#/day/" },
  { key: "month", zh: "月计划", en: "M", href: "#/month/" },
  { key: "week", zh: "周计划", en: "W", href: "#/week/" },
  { key: "year", zh: "年历", en: "Y", href: "#/year" },
  { key: "goal", zh: "年度目标", en: "G", href: "#/goal" },
  { key: "habit", zh: "打卡", en: "H", href: "#/habit/" },
  { key: "notes", zh: "工作笔记", en: "N", href: "#/notes" },
  { key: "minutes", zh: "会议纪要", en: "C", href: "#/minutes" },
  { key: "books", zh: "阅读清单", en: "B", href: "#/books" },
  { key: "movies", zh: "观影清单", en: "V", href: "#/movies" },
  { key: "money", zh: "收支记录", en: "Y", href: "#/money" },
  { key: "travel", zh: "旅行清单", en: "T", href: "#/travel" },
  { key: "settings", zh: "设置", en: "S", href: "#/settings" },
];

export default function App() {
  const [route, setRoute] = useState<Route>(parseHash);
  const [inkOn, setInkOn] = useState(getSettings().showInk);
  // App 必须自己订阅 store：换主题 / 纸色 / 字号后要立刻重算 CSS 变量，
  // 只靠子页面重渲染是不够的（这就是「换了主题像没生效」的原因）。
  const [, bump] = useState(0);
  useEffect(() => subscribe(() => bump((n) => n + 1)) as any, []);
  const s = getSettings();

  useEffect(() => {
    const f = () => setRoute(parseHash());
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);

  // 换主题不只是换一个 accent：整圈色相都转到选中的基色上，12 个月色、HWPL、
  // 目标卡、目录分组点、周末底、浅色底一起变（见 lib/theme.ts）。
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.dark = String(s.dark);
    root.style.setProperty("--fs", ["0.94", "1", "1.1"][s.fontScale] || "1");
    const p = paletteFor(s.theme, s.dark);
    for (const k in p) root.style.setProperty(k, p[k]);
    root.style.setProperty(
      "--accent-soft",
      `color-mix(in oklab, ${p["--accent"]} 18%, var(--paper))`,
    );
    root.style.setProperty(
      "--weekend",
      `color-mix(in oklab, ${p["--accent"]} 9%, var(--paper-2))`,
    );
  });

  useEffect(() => {
    // 老数据先归到「正在写的那一本」里，再开始同步
    migrateBooks();
    startSyncLoop();
  }, []);

  // 页面上是哪一年，正在写的就该是哪一本：从任何入口翻到某一年（年历 ‹ ›、年度目标、
  // 月份条、周计划、书架），书都跟着换。否则侧栏大年份会和页面打架（2026 对 2027）。
  const routeYear =
    "date" in route
      ? Number(route.date.slice(0, 4))
      : "ym" in route
        ? Number(route.ym.slice(0, 4))
        : "year" in route
          ? route.year
          : 0;
  useEffect(() => {
    if (routeYear && routeYear !== bookYear()) setBookYear(routeYear);
  }, [routeYear]);
  // 侧栏这些入口都留在「正在写的那一本」里：今年就跳今天，往年 / 明年就跳那本的第一天，
  // 这样点一下不会莫名其妙把书换掉。
  const inBook = (() => {
    const b = String(bookYear());
    const t = today();
    return t.slice(0, 4) === b ? t : `${b}-01-01`;
  })();
  const href = (k: string) => {
    if (k === "day") return `#/day/${inBook}`;
    if (k === "month") return `#/month/${inBook.slice(0, 7)}`;
    if (k === "week") return `#/week/${inBook}`;
    if (k === "habit") return `#/habit/${inBook.slice(0, 7)}`;
    if (k === "year") return `#/year/${bookYear()}`;
    if (k === "goal") return `#/goal/${bookYear()}`;
    return `#/${k}`;
  };

  const ctx = useMemo(() => ({ week: weekNo(today()) }), [route]);

  return (
    <div className="app">
      <aside className="rail">
        <div className="brand">
          <button
            className="brand-y"
            onClick={() => (location.hash = "#/book")}
            title={`正在写 ${bookYear()} 这本 — 点开书架换一本`}
          >
            {bookYear()}
          </button>
          <small>Daily Planner</small>
          <div className="brand-years" role="group" aria-label="换一本">
            {[bookYear() - 1, bookYear(), bookYear() + 1].map((y) => (
              <button
                key={y}
                className={y === bookYear() ? "on" : ""}
                onClick={() => {
                  setBookYear(y);
                  location.hash = "#/";
                }}
                title={y === bookYear() ? `正在写 ${y} 这本` : `换成 ${y} 这本`}
              >
                {String(y).slice(2)}
              </button>
            ))}
          </div>
        </div>

        <nav className="nav">
          {NAV.map((n) => (
            <a
              key={n.key}
              href={href(n.key)}
              aria-current={route.name === n.key ? "page" : undefined}
            >
              <span className="k">{n.en}</span>
              {n.zh}
            </a>
          ))}
        </nav>

        <div>
          <div className="rail-title">月</div>
          <div className="months">
            {monthsOf(bookYear()).map((ym, i) => (
              <a
                key={ym}
                href={`#/month/${ym}`}
                className={
                  route.name === "month" && route.ym === ym ? "on" : ""
                }
                style={{ color: `var(--c${i + 1})` }}
                title={CN_MONTHS[i]}
              >
                {String(i + 1).padStart(2, "0")}
              </a>
            ))}
          </div>
        </div>

        <div className="rail-foot">
          <SyncBadge />
          <div className="line">
            慢一点，
            <br />
            也是在往前走。
          </div>
          <div>
            W{ctx.week} · {today()}
          </div>
        </div>
      </aside>

      <div className="stage">
        {route.name === "index" && <IndexPage />}
        {route.name === "day" && (
          <DayPage
            date={route.date}
            inkOn={inkOn}
            toggleInk={() =>
              setInkOn((v) => (updateSettings({ showInk: !v }), !v))
            }
          />
        )}
        {route.name === "month" && <MonthPage ym={route.ym} />}
        {route.name === "week" && <WeekPage date={route.date} />}
        {route.name === "year" && <YearPage year={route.year} />}
        {route.name === "goal" && <GoalPage year={route.year} />}
        {route.name === "habit" && <HabitPage ym={route.ym} />}
        {route.name === "settings" && <SettingsPage />}
        {route.name === "notes" && <NotesPage />}
        {route.name === "minutes" && <MinutesPage />}
        {route.name === "books" && <BooksPage />}
        {route.name === "movies" && <MoviesPage />}
        {route.name === "money" && <MoneyPage />}
        {route.name === "travel" && <TravelPage />}
        {route.name === "book" && <BookPage />}
        {route.name === "stats" && <StatsPage />}
        {route.name === "review" && <ReviewPage year={route.year} />}
        {route.name === "board" && <BoardPage year={route.year} />}
        {route.name === "terms" && <TermsPage year={route.year} />}
        {route.name === "wish" && <WishPage />}
      </div>

      <AiPanel route={route.name} />

      <nav className="tabbar">
        {[
          { k: "day", zh: "今天" },
          { k: "month", zh: "月" },
          { k: "week", zh: "周" },
          { k: "year", zh: "年" },
          { k: "settings", zh: "我的" },
        ].map((t) => (
          <a
            key={t.k}
            href={href(t.k)}
            aria-current={route.name === t.k ? "page" : undefined}
          >
            {t.zh}
          </a>
        ))}
      </nav>
    </div>
  );
}
