import {
  addDays,
  CN_MONTHS,
  CN_WEEK,
  EN_MONTHS,
  isWeekend,
  mondayOf,
  parse,
  today,
  weekDates,
  weekNo,
  weekRange,
} from "../lib/date";
import { dayInfo } from "../lib/lunar";
import { Paper } from "./Paper";
import { emptyWeek, useRecord, WeekData, weekId } from "../lib/store";

export function WeekPage({ date }: { date: string }) {
  const monday = mondayOf(date);
  const days = weekDates(monday);
  const [w, update] = useRecord<WeekData>(weekId(monday), emptyWeek);
  const no = weekNo(monday);
  const mon = parse(monday);

  return (
    <Paper
      day={`W${no}`}
      title={
        <span className="h1-text">
          第 {no} 周 / {CN_MONTHS[mon.getMonth()]}
        </span>
      }
      en={`Weekly Planner · ${EN_MONTHS[mon.getMonth()]}`}
      tag="周计划页"
      sub={`${weekRange(monday)} · 经典八分格：左上本周重点，其余七格一天一格`}
      month={monday.slice(0, 7)}
      year={Number(monday.slice(0, 4))}
      footerLeft={`第 ${no} 周 · ${weekRange(monday)}`}
      accent={`var(--c${mon.getMonth() + 1})`}
      toolbar={
        <div style={{ display: "flex", gap: 6 }}>
          <a href={`#/week/${addDays(monday, -7)}`} className="chip plain">
            ←
          </a>
          <a href={`#/week/${mondayOf(today())}`} className="chip">
            本周
          </a>
          <a href={`#/week/${addDays(monday, 7)}`} className="chip plain">
            →
          </a>
        </div>
      }
    >
      <div className="week-grid eight">
        <div className="wk" style={{ background: "var(--paper-2)" }}>
          <div className="wk-h">
            <b style={{ fontSize: "calc(15px * var(--fs))" }}>本周重点</b>
            <span>TO-DO</span>
          </div>
          <div className="wk-focus" style={{ flex: 1, minHeight: 0 }}>
            {w.focus.map((f, i) => (
              <div key={i} className="focus-row">
                <span>●</span>
                <input
                  value={f}
                  placeholder="…"
                  onChange={(e) => update((x) => (x.focus[i] = e.target.value))}
                />
              </div>
            ))}
          </div>
          <div
            style={{
              flex: "none",
              fontSize: "calc(12px * var(--fs))",
              color: "var(--ink-3)",
              paddingTop: 6,
            }}
          >
            <a
              href={`#/habit/${monday.slice(0, 7)}`}
              style={{ textDecoration: "none", color: "inherit" }}
            >
              习惯打卡 →
            </a>
          </div>
        </div>

        {days.map((d, i) => (
          <DayCell
            key={d}
            d={d}
            i={i}
            text={w.cells[d] || ""}
            onChange={(v) => update((x) => (x.cells[d] = v))}
          />
        ))}
      </div>
    </Paper>
  );
}

function DayCell({
  d,
  i,
  text,
  onChange,
}: {
  d: string;
  i: number;
  text: string;
  onChange: (v: string) => void;
}) {
  const info = dayInfo(d);
  const dt = parse(d);
  return (
    <div className={"wk " + (isWeekend(d) ? "we" : "")}>
      <div className="wk-h">
        <b>{dt.getDate()}</b>
        <span
          style={{
            fontFamily: "var(--serif)",
            letterSpacing: "0.12em",
            marginLeft: 0,
          }}
        >
          {CN_WEEK[i]}
        </span>
        <span>{info.jieqi || info.lunar}</span>
      </div>
      <textarea
        value={text}
        placeholder=""
        onChange={(e) => onChange(e.target.value)}
      />
      <a
        href={`#/day/${d}`}
        style={{
          flex: "none",
          fontSize: "calc(12px * var(--fs))",
          color: "var(--ink-3)",
          textDecoration: "none",
          paddingTop: 3,
        }}
      >
        进入这一天 →
      </a>
    </div>
  );
}
