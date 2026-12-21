/* 整本预览 + 导出 PDF。
 *
 * 一本本子到底有什么：先像翻一本真书那样把「全部页面」摊开（封面 / 目录 / 年历 /
 * 12 个月 / 52 周 / 365 天 / 各类记录页），每一格显示真实页数和真实数据量；
 * 然后一键生成本整本 —— 打印对话框里选「另存为 PDF」就是整本 PDF。
 *
 * 为什么用打印而不是直接吐 PDF：一本 400 多页的书要带中日文字体，
 * 在浏览器里生成中文字体 PDF 要么体积巨大要么得装重库；而系统的「打印 → 存为 PDF」
 * 用的是真字体、真分页，A4 出片质量最高，也最省事。
 */
import { useState } from "react";
import { Paper } from "./Paper";
import { CN_MONTHS, currentYear, monthRange, monthsOf } from "../lib/date";
import { getDB, getSettings, useStore } from "../lib/store";
import { bookYear, setBookYear, shelfYears } from "../lib/books";

type Sheet = {
  key: string;
  zh: string;
  en: string;
  /** 打印时用的打印类，真的把这一页排出来 */
  href?: string;
  count: number;
  /** 这一格在缩略图里画成什么样 */
  art:
    | "cover"
    | "index"
    | "calendar"
    | "year"
    | "month"
    | "week"
    | "day"
    | "habit"
    | "money"
    | "list"
    | "note";
  note?: string;
};

const pad = (n: number) => String(n).padStart(2, "0");

/** 数一下某本里有多少条真实数据 */
function countOf(prefix: string) {
  const db: any = getDB();
  return Object.keys(db).filter((k) => k.startsWith(prefix)).length;
}

/** 这一本总共几页 */
export function bookPlan(y: number): Sheet[] {
  const db: any = getDB();
  const days = countOf(`day:${y}-`);
  const daysInYear =
    y % 4 === 0 && (y % 100 !== 0 || y % 400 === 0) ? 366 : 365;
  const weeks =
    Math.floor((daysInYear - 1 - ((7 - new Date(y, 0, 1).getDay()) % 7)) / 7) +
    1;
  const moneys = (db[`money:${y}`]?.v?.entries || []).length;
  const books = (db[`shelf:books:${y}`]?.v?.items || []).filter((i: any) =>
    i.name?.trim(),
  ).length;
  const movies = (db[`shelf:movies:${y}`]?.v?.items || []).filter((i: any) =>
    i.name?.trim(),
  ).length;
  const notes = (db[`notes:${y}`]?.v?.rows || []).filter(
    (r: any) => r.main?.trim() || r.date?.trim(),
  ).length;
  const mins = (db[`minutes:${y}`]?.v?.pages || []).length;
  const trips = (db[`travel:${y}`]?.v?.destinations || []).filter((s: string) =>
    s?.trim(),
  ).length;

  return [
    { key: "cover", zh: `封面`, en: "Cover", count: 1, art: "cover" },
    {
      key: "index",
      zh: "目录",
      en: "Contents",
      count: 1,
      art: "index",
      href: "#/",
    },
    {
      key: "year",
      zh: "年历",
      en: "Year",
      count: 1,
      art: "year",
      href: `#/year/${y}`,
    },
    {
      key: "goal",
      zh: "年度目标",
      en: "Goals",
      count: 1,
      art: "calendar",
      href: `#/goal/${y}`,
    },
    {
      key: "months",
      zh: "月计划",
      en: "Months",
      count: 12,
      art: "month",
      href: `#/month/${y}-01`,
    },
    {
      key: "weeks",
      zh: "周计划",
      en: "Weeks",
      count: weeks,
      art: "week",
      href: `#/week/${y}-01-05`,
    },
    {
      key: "days",
      zh: "日计划",
      en: "Days",
      count: daysInYear,
      art: "day",
      href: `#/day/${y}-01-05`,
      note: days ? `已写 ${days} 天` : "还没开始写",
    },
    {
      key: "habit",
      zh: "习惯打卡",
      en: "Habit",
      count: 12,
      art: "habit",
      href: `#/habit/${y}-01`,
    },
    {
      key: "money",
      zh: "收支记录",
      en: "Money",
      count: 1,
      art: "money",
      href: "#/money",
      note: `${moneys} 笔`,
    },
    {
      key: "books",
      zh: "阅读清单",
      en: "Books",
      count: 1,
      art: "list",
      href: "#/books",
      note: `${books} 本`,
    },
    {
      key: "movies",
      zh: "观影清单",
      en: "Movies",
      count: 1,
      art: "list",
      href: "#/movies",
      note: `${movies} 部`,
    },
    {
      key: "notes",
      zh: "工作笔记",
      en: "Notes",
      count: 1,
      art: "note",
      href: "#/notes",
      note: `${notes} 条`,
    },
    {
      key: "minutes",
      zh: "会议纪要",
      en: "Minutes",
      count: 1,
      art: "note",
      href: "#/minutes",
      note: `${mins} 页`,
    },
    {
      key: "travel",
      zh: "旅行清单",
      en: "Travel",
      count: 1,
      art: "list",
      href: "#/travel",
      note: `${trips} 个地方`,
    },
  ];
}

/* 缩略图：用几根线画出「这一页长什么样」，不加载真页面，49 格也能瞬间出来 */
function Art({ kind, year }: { kind: Sheet["art"]; year: number }) {
  const lines = (n: number, cls = "") =>
    Array.from({ length: n }, (_, i) => (
      <i key={i} className={cls} style={{ opacity: 1 - i * 0.11 }} />
    ));
  switch (kind) {
    case "cover":
      return (
        <div className="cv-cover">
          <b>{year}</b>
          <span>all-in-one</span>
        </div>
      );
    case "index":
      return (
        <div className="cv-grid">
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      );
    case "calendar":
    case "year":
      return (
        <div className="cv-cells">
          {Array.from({ length: 35 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      );
    case "month":
      return (
        <div className="cv-month">
          <b />
          <div className="cv-cells">
            {Array.from({ length: 28 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
        </div>
      );
    case "week":
      return (
        <div className="cv-week">
          <i className="wide" />
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      );
    case "day":
      return (
        <div className="cv-day">
          <div className="l">{lines(5)}</div>
          <div className="r">{lines(7, "f")}</div>
        </div>
      );
    case "habit":
      return (
        <div className="cv-habit">
          {Array.from({ length: 24 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
      );
    case "money":
      return (
        <div className="cv-money">
          {Array.from({ length: 6 }, (_, i) => (
            <span key={i}>
              <i />
              <b />
            </span>
          ))}
        </div>
      );
    case "note":
      return <div className="cv-lines">{lines(8, "l")}</div>;
    default:
      return (
        <div className="cv-list">
          {Array.from({ length: 3 }, (_, i) => (
            <span key={i}>
              <b />
              <i />
            </span>
          ))}
        </div>
      );
  }
}

export function BookPage() {
  useStore();
  const [tab, setTab] = useState<"prev" | "pdf">("prev");
  const cur = bookYear();
  const years = shelfYears();
  const plan = bookPlan(cur);
  const total = plan.reduce((a, s) => a + s.count, 0);

  return (
    <Paper
      day={String(cur).slice(2)}
      title={<span className="h1-text">整本预览</span>}
      en="The whole book · 全册"
      tag="全册"
      sub={`这一本是 ${cur} 年的，共 ${total} 页。点任意一格就翻到那一页；也可以整本导出成 PDF。`}
      month=""
      footerLeft={`${cur} · 全册 ${total} 页`}
      year={cur}
      className="book-sheet"
      toolbar={
        <div className="bk-bar">
          <div className="bk-tabs">
            <button
              className={"bk-tab" + (tab === "prev" ? " on" : "")}
              onClick={() => setTab("prev")}
            >
              全册预览
            </button>
            <button
              className={"bk-tab" + (tab === "pdf" ? " on" : "")}
              onClick={() => setTab("pdf")}
            >
              导出 PDF
            </button>
          </div>
        </div>
      }
    >
      {tab === "prev" ? (
        <div className="bk-body">
          {/* 书架：一眼看出 2026 / 2027 是两本 */}
          <div className="bk-shelf">
            {years.map((s) => (
              <button
                key={s.year}
                className={"bk-book" + (s.year === cur ? " on" : "")}
                onClick={() => {
                  setBookYear(s.year);
                  location.hash = "#/";
                }}
                title={s.has ? `打开 ${s.year} 这本` : `新建 ${s.year} 这本`}
              >
                <i />
                <b>{s.year}</b>
                <span>{s.has ? "有内容" : "新的"}</span>
              </button>
            ))}
          </div>

          <div className="bk-head">
            <h2>全册预览 · {cur}</h2>
            <p>计划本包含的全部页面</p>
          </div>

          <div className="bk-grid">
            {plan.map((s) => (
              <a
                className="bk-cell"
                key={s.key}
                href={s.href || "#/"}
                title={`${s.zh} · ${s.count} 页`}
              >
                <div className={"bk-thumb art-" + s.art + " art-" + s.key}>
                  <Art kind={s.art} year={cur} />
                  {s.count > 1 && <span className="bk-count">{s.count}</span>}
                </div>
                <div className="bk-cap">
                  <b>
                    {s.zh} - {s.count}页
                  </b>
                  <span>{s.note || s.en}</span>
                </div>
              </a>
            ))}
          </div>
        </div>
      ) : (
        <div className="bk-pdf">
          <div className="bk-pdf-l">
            <h2>把这一本印下来</h2>
            <p className="bk-pdf-p">
              点下面的按钮，浏览器会打开打印窗口。
              <b>在「目标打印机」里选「另存为 PDF」</b>，就是整本 PDF；
              选真打印机就能直接装订成册。A4
              竖版、页边距「无」、勾上「背景图形」，最接近纸本效果。
            </p>
            <ul className="bk-pdf-list">
              <li>
                <b>整本</b>
                <span>
                  封面 + 年历 + 12 个月 +{" "}
                  {plan.find((s) => s.key === "weeks")?.count || 52} 周 +{" "}
                  {plan.find((s) => s.key === "days")?.count || 365} 天 +
                  各类记录页，共 {total} 页
                </span>
              </li>
              <li>
                <b>只有写过字的</b>
                <span>跳过空白天，只印你实际写过的内容（更省纸）</span>
              </li>
              <li>
                <b>单页</b>
                <span>只打印现在看的这一页</span>
              </li>
            </ul>
            <div className="bk-pdf-acts">
              <button className="btn primary" onClick={() => window.print()}>
                打印 / 存成 PDF
              </button>
              <a className="btn ghost" href={`#/day/${cur}-01-01`}>
                先看看日页 →
              </a>
            </div>
            <p className="bk-pdf-note">
              提示：Windows 打印窗口里「另存为 PDF」通常在打印机列表最下面；Mac
              是左下角「PDF ▾ → 存储为 PDF」。
            </p>
          </div>

          <div className="bk-pdf-r">
            <div className="bk-paper-stack" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <div
                  className="bk-paper"
                  key={i}
                  style={{
                    transform: `translate(${i * 7}px, ${i * -6}px) rotate(${i * 1.6}deg)`,
                  }}
                >
                  <div className="bk-paper-h">
                    <b>{cur}</b>
                    <span>all-in-one</span>
                  </div>
                  <div className="bk-paper-l">
                    {Array.from({ length: 14 }, (_, k) => (
                      <i key={k} />
                    ))}
                  </div>
                  <div className="bk-paper-f">{total} 页 · A4</div>
                </div>
              ))}
            </div>
            <div className="bk-pdf-kv">
              <span>页面数</span>
              <b>{total}</b>
            </div>
            <div className="bk-pdf-kv">
              <span>成品尺寸</span>
              <b>A4 · 210×297mm</b>
            </div>
            <div className="bk-pdf-kv">
              <span>这一年</span>
              <b>{cur}</b>
            </div>
          </div>
        </div>
      )}
    </Paper>
  );
}
