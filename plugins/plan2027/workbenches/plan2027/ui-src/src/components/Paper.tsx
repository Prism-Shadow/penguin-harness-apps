import React from "react";
import { currentYear, monthsOf } from "../lib/date";
import { bookYear } from "../lib/books";
import { Book, Calendar, Check, Coin, Gear, Gift, Note, Target } from "./Icons";

/** 页头顶部那一排线性小图标（参照：左上 2027 + 一排细线图标），每个都对应一个真路由 */
const QUICK = [
  { href: "#/index", icon: <Note />, title: "目录" },
  { href: "#/day", icon: <Calendar />, title: "今天" },
  { href: "#/month", icon: <Book />, title: "月计划" },
  { href: "#/week", icon: <Check />, title: "周计划" },
  { href: "#/year", icon: <Target />, title: "年历" },
  { href: "#/goal", icon: <Gift />, title: "年度目标" },
  { href: "#/habit", icon: <Coin />, title: "打卡" },
  { href: "#/settings", icon: <Gear />, title: "设置" },
];

export function Paper({
  title,
  en,
  tag,
  sub,
  day,
  month,
  footerLeft,
  accent,
  children,
  toolbar,
  /** 这一年：页头的年份、月份条都跟着它走，默认今年 */
  year,
  /** 额外类名：个别页面要整页换排版 */
  className,
}: {
  title: React.ReactNode;
  en: string;
  /** 页面名：参照图里是黑胶囊 + 白字，钉在页头右上 */
  tag?: string;
  sub?: React.ReactNode;
  day?: React.ReactNode;
  month?: string;
  footerLeft: string;
  accent?: string;
  children: React.ReactNode;
  toolbar?: React.ReactNode;
  year?: number;
  className?: string;
}) {
  // 没指定年份的页（目录 / 全册 / 设置…）也显示「正在写的那一本」
  const Y = year || bookYear();
  return (
    <article
      className={"sheet" + (className ? " " + className : "")}
      style={
        accent
          ? ({
              ["--accent" as any]: accent,
              ["--accent-soft" as any]: `color-mix(in oklab, ${accent} 16%, var(--paper))`,
            } as any)
          : undefined
      }
    >
      {/* 顶部细条：左上 2027 + 线性图标，右上 01–12 月条（当前月实心胶囊） */}
      <div className="head-meta">
        <div className="meta-left">
          {/* 年份是个按钮：点一下直接前后翻年，任何一页都能换 */}
          <span className="meta-year-wrap">
            <button
              className="meta-year-step"
              onClick={() => (location.hash = `#/year/${Y - 1}`)}
              title="上一年"
              aria-label="上一年"
            >
              ‹
            </button>
            <button
              className="meta-year"
              onClick={() => (location.hash = `#/year/${Y}`)}
              title="今年的年历"
            >
              {Y}
            </button>
            <button
              className="meta-year-step"
              onClick={() => (location.hash = `#/year/${Y + 1}`)}
              title="下一年"
              aria-label="下一年"
            >
              ›
            </button>
          </span>
          <nav className="meta-icons">
            {QUICK.map((q) => (
              <a
                key={q.title + q.href}
                href={q.href}
                title={q.title}
                aria-label={q.title}
              >
                {q.icon}
              </a>
            ))}
          </nav>
        </div>
        <div className="meta-right">
          <button
            className="meta-mark"
            onClick={() => (location.hash = `#/year/${Y}`)}
            title={`${Y} 年历`}
          >
            NoteColl / {Y}
          </button>
          <div className="strip">
            {monthsOf(Y).map((ym, i) => (
              <a
                key={ym}
                href={`#/month/${ym}`}
                className={month === ym ? "on" : ""}
              >
                {String(i + 1).padStart(2, "0")}
              </a>
            ))}
          </div>
        </div>
      </div>

      <header className="sheet-head">
        <div className="head-left">
          {day ? <div className="head-day">{day}</div> : null}
          <div className="head-title">
            <div className="head-en">{en}</div>
            <h1>{title}</h1>
            {sub ? <p className="head-sub">{sub}</p> : null}
          </div>
        </div>
        <div className="head-right">
          {tag ? <span className="head-tag">{tag}</span> : null}
          {toolbar}
        </div>
      </header>
      <div className="sheet-body">{children}</div>
      <footer className="sheet-foot">
        <span>{footerLeft}</span>
        <a href="#/index" className="chip plain">
          ‹ 目录
        </a>
      </footer>
    </article>
  );
}
