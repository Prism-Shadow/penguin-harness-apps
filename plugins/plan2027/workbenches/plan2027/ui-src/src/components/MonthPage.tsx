import {
  CN_MONTHS,
  EN_MONTHS,
  holidayOf,
  isExtraWork,
  isRest,
  isWeekend,
  monthGrid,
  monthsOf,
  today,
  weekNo,
} from "../lib/date";
import { dayInfo } from "../lib/lunar";
import { Paper } from "./Paper";
import { MonthData, monthId, emptyMonth, useRecord } from "../lib/store";

export function MonthPage({ ym }: { ym: string }) {
  const [m, update] = useRecord<MonthData>(monthId(ym), emptyMonth);
  const cells = monthGrid(ym);
  const mi = Number(ym.slice(5, 7));
  const year = ym.slice(0, 4);
  const list = monthsOf(Number(year));
  const idx = list.indexOf(ym);
  const t = today();
  const rows = cells.length / 7;

  return (
    <Paper
      day={String(mi).padStart(2, "0")}
      title={
        <span className="h1-text">
          {CN_MONTHS[mi - 1]} /{" "}
          <button
            className="h1-year"
            onClick={() => (location.hash = `#/year/${year}`)}
            title={`打开 ${year} 年历`}
          >
            {year}
          </button>
        </span>
      }
      en={`Monthly Planner · ${EN_MONTHS[mi - 1]}`}
      tag="月计划页"
      sub="点日期进入那一天。"
      month={ym}
      year={Number(year)}
      footerLeft={`${CN_MONTHS[mi - 1]} · 月计划`}
      accent={`var(--c${mi})`}
      toolbar={
        <div style={{ display: "flex", gap: 6 }}>
          {idx > 0 && (
            <a href={`#/month/${list[idx - 1]}`} className="chip plain">
              ←
            </a>
          )}
          <a href={`#/day/${t}`} className="chip">
            今天
          </a>
          {idx < 11 && (
            <a href={`#/month/${list[idx + 1]}`} className="chip plain">
              →
            </a>
          )}
          <span className="year-jump">
            <a
              href={`#/month/${Number(year) - 1}-${ym.slice(5)}`}
              title={`${Number(year) - 1} 年的这个月`}
            >
              {Number(year) - 1}
            </a>
            <a
              href={`#/month/${Number(year) + 1}-${ym.slice(5)}`}
              title={`${Number(year) + 1} 年的这个月`}
            >
              {Number(year) + 1}
            </a>
          </span>
        </div>
      }
    >
      <div className="month-body">
        <div
          className="cal"
          style={{ gridTemplateRows: `24px repeat(${rows}, minmax(0, 1fr))` }}
        >
          <div className="h wk">W</div>
          {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((w) => (
            <div className="h" key={w}>
              {w}
            </div>
          ))}
          {Array.from({ length: rows }, (_, r) => {
            const monday = cells[r * 7].date;
            return [
              <div className="wg" key={`w${r}`}>
                W{weekNo(monday)}
              </div>,
              ...cells.slice(r * 7, r * 7 + 7).map((c) => {
                const info = dayInfo(c.date);
                const hol = holidayOf(c.date);
                const cls = [
                  c.inMonth ? "" : "out",
                  isWeekend(c.date) ? "we" : "",
                  isRest(c.date) ? "rest" : "",
                  c.date === t ? "today" : "",
                ]
                  .filter(Boolean)
                  .join(" ");
                return (
                  <div
                    key={c.date}
                    className={"cell " + cls}
                    onClick={() => (location.hash = `#/day/${c.date}`)}
                  >
                    <div className="n">
                      {Number(c.date.slice(8))}
                      {hol && (
                        <span className="tag">{hol.name.slice(0, 1)}</span>
                      )}
                      {isExtraWork(c.date) && <span className="tag w">班</span>}
                    </div>
                    <div className={"l" + (info.jieqi ? " term" : "")}>
                      {info.jieqi || info.lunar}
                    </div>
                    {m.events[c.date] ? (
                      <div className="ev">{m.events[c.date]}</div>
                    ) : null}
                  </div>
                );
              }),
            ];
          })}
        </div>

        <div className="month-side">
          <div className="card" style={{ flex: "none" }}>
            <div className="card-h">
              <b>本月三件重点</b>
              <span>Top 3</span>
            </div>
            {m.goals.map((g, i) => (
              <div className="line-row" key={i}>
                <span className="k">{String(i + 1).padStart(2, "0")}</span>
                <input
                  value={g}
                  placeholder="…"
                  onChange={(e) => update((x) => (x.goals[i] = e.target.value))}
                />
              </div>
            ))}
          </div>

          <div className="card" style={{ flex: 1, minHeight: 0 }}>
            <div className="card-h">
              <b>本月备忘</b>
              <span>Notes</span>
            </div>
            <textarea
              value={m.notes}
              placeholder="这个月要记住的事…"
              style={{
                flex: 1,
                minHeight: 0,
                fontSize: "var(--t-item)",
                lineHeight: 1.95,
                background:
                  "repeating-linear-gradient(transparent,transparent calc(1.95em - 1px),var(--line) calc(1.95em - 1px),var(--line) 1.95em)",
                backgroundAttachment: "local",
                overflow: "hidden",
              }}
              onChange={(e) => update((x) => (x.notes = e.target.value))}
            />
          </div>

          <div className="card" style={{ flex: 1, minHeight: 0 }}>
            <div className="card-h">
              <b>本月复盘</b>
              <span>Review</span>
            </div>
            <textarea
              value={m.review}
              placeholder="做到了什么？下次可以怎样？"
              style={{
                flex: 1,
                minHeight: 0,
                fontSize: "var(--t-sm)",
                lineHeight: 1.95,
                background:
                  "repeating-linear-gradient(transparent,transparent calc(1.95em - 1px),var(--line) calc(1.95em - 1px),var(--line) 1.95em)",
                backgroundAttachment: "local",
                overflow: "hidden",
              }}
              onChange={(e) => update((x) => (x.review = e.target.value))}
            />
          </div>

          <div
            className="line-row"
            style={{
              flex: "none",
              fontSize: "var(--t-sm)",
              color: "var(--ink-2)",
            }}
          >
            <span style={{ whiteSpace: "nowrap" }}>下月，留一点时间给</span>
            <input
              value={m.nextMonth}
              placeholder="…"
              style={{ borderBottom: "1px solid var(--line)" }}
              onChange={(e) => update((x) => (x.nextMonth = e.target.value))}
            />
          </div>
        </div>
      </div>
    </Paper>
  );
}
