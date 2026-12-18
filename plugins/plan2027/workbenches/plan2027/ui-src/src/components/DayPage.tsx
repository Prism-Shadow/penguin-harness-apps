import { useState } from "react";
import {
  addDays,
  CN_MONTHS,
  CN_WEEK,
  holidayOf,
  parse,
  today,
  weekNo,
} from "../lib/date";
import { dayInfo } from "../lib/lunar";
import { Paper } from "./Paper";
import { MiniMonth } from "./MiniMonth";
import {
  Cloud,
  Cup,
  Face,
  Pen,
  Rain,
  Snow,
  Star,
  Storm,
  Sun,
  Wind,
} from "./Icons";
import { DayData, dayId, emptyDay, inkId, useRecord } from "../lib/store";
import { InkCanvas } from "./InkCanvas";
import { TERM_ADVICE } from "../lib/terms";

const WEATHERS = [Sun, Cloud, Rain, Storm, Wind, Snow];
const QUOTES = [
  "完成比完美重要。",
  "不必全部完成，做到一件就很好。",
  "我其实做了很多，我没有虚度。",
  "慢一点，也是在往前走。",
  "今天只做一件小事，也算数。",
];

export function DayPage({
  date,
  inkOn,
  toggleInk,
}: {
  date: string;
  inkOn: boolean;
  toggleInk: () => void;
}) {
  const [day, update] = useRecord<DayData>(dayId(date), emptyDay);
  return (
    <DayView
      key={date}
      date={date}
      day={day}
      update={update}
      inkOn={inkOn}
      toggleInk={toggleInk}
    />
  );
}

function DayView({
  date,
  day,
  update,
  inkOn,
  toggleInk,
}: {
  date: string;
  day: DayData;
  update: (fn: (d: DayData) => void) => void;
  inkOn: boolean;
  toggleInk: () => void;
}) {
  const d = parse(date);
  const info = dayInfo(date);
  const hol = holidayOf(date);
  const term = info.jieqi;
  const advice = TERM_ADVICE[term];
  const [quote] = useState(
    () => QUOTES[Math.floor(Math.random() * QUOTES.length)],
  );
  const [newTodo, setNewTodo] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);
  const ym = date.slice(0, 7);

  const addTodo = () => {
    const text = newTodo.trim();
    if (!text) return;
    update((x) => {
      x.todo.push({ id: Math.random().toString(36).slice(2, 9), text });
    });
    setNewTodo("");
  };

  const completeTodo = (id: string) =>
    update((x) => {
      const i = x.todo.findIndex((t) => t.id === id);
      if (i < 0) return;
      const [it] = x.todo.splice(i, 1);
      x.done.unshift({ ...it, done: true });
    });

  const moveToDone = (text: string) =>
    update((x) =>
      x.done.unshift({
        id: Math.random().toString(36).slice(2, 9),
        text,
        done: true,
      }),
    );

  return (
    <Paper
      day={d.getDate()}
      title={
        <span className="h1-text">
          {CN_MONTHS[d.getMonth()].replace("月", "")}月 /{" "}
          <button
            className="h1-year"
            onClick={() => (location.hash = `#/year/${d.getFullYear()}`)}
            title={`打开 ${d.getFullYear()} 年历`}
          >
            {d.getFullYear()}
          </button>
        </span>
      }
      en="Daily Planner · 日计划"
      tag="日计划页"
      sub={
        <span>
          {CN_WEEK[(d.getDay() + 6) % 7]} · 第 {weekNo(date)} 周
          {info.lunar ? ` · 农历${info.lunar}` : ""}
          {hol ? ` · ${hol.name}` : ""}
        </span>
      }
      month={ym}
      year={d.getFullYear()}
      footerLeft={`${CN_MONTHS[d.getMonth()]} · ${date} · ${quote}`}
      toolbar={
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          <a href={`#/day/${addDays(date, -1)}`} className="chip plain">
            ←
          </a>
          <a href={`#/day/${today()}`} className="chip">
            今天
          </a>
          <a href={`#/day/${addDays(date, 1)}`} className="chip plain">
            →
          </a>
          <button
            className={"chip" + (inkOn ? " on" : "")}
            onClick={toggleInk}
            title="手写"
          >
            <Pen /> {inkOn ? "书写中" : "手写"}
          </button>
        </div>
      }
    >
      <div className="day-terms">
        <b>{term || "今日"}</b>
        {advice ? (
          <>
            <span className="hide-sm">宜做：{advice.do}</span>
            <span className="hide-sm">宜吃：{advice.eat}</span>
            <span className="only-sm">宜做：{advice.do}</span>
          </>
        ) : (
          <span>今天也适合慢慢来。</span>
        )}
      </div>

      <div className="day-body">
        {/* 左栏：本月小历 + 天气心情饮水幸运 + HWPL */}
        <div className="day-left">
          <MiniMonth
            ym={ym}
            selected={date}
            onPick={(x) => (location.hash = `#/day/${x}`)}
            onWeek={(x) => (location.hash = `#/week/${x}`)}
          />

          <div className="card" style={{ flex: "none" }}>
            <div className="icons">
              {WEATHERS.map((W, i) => (
                <button
                  key={i}
                  className={day.weather === i ? "on" : ""}
                  onClick={() =>
                    update((x) => (x.weather = x.weather === i ? null : i))
                  }
                >
                  <W />
                </button>
              ))}
            </div>
            <div className="icons" style={{ marginTop: 4 }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <button
                  key={i}
                  className={day.mood === i ? "on" : ""}
                  onClick={() =>
                    update((x) => (x.mood = x.mood === i ? null : i))
                  }
                >
                  <Face level={i} />
                </button>
              ))}
            </div>
            <div className="icons" style={{ marginTop: 4 }}>
              {Array.from({ length: 6 }, (_, i) => (
                <button
                  key={i}
                  className={i < day.water ? "on" : ""}
                  onClick={() =>
                    update((x) => (x.water = x.water === i + 1 ? i : i + 1))
                  }
                >
                  <Cup on={i < day.water} />
                </button>
              ))}
            </div>
            <div className="icons stars" style={{ marginTop: 4 }}>
              {[0, 1, 2, 3, 4].map((i) => (
                <button
                  key={i}
                  className={i < day.lucky ? "on" : ""}
                  onClick={() =>
                    update((x) => (x.lucky = x.lucky === i + 1 ? 0 : i + 1))
                  }
                  aria-label={`${i + 1} 星`}
                >
                  <Star on={i < day.lucky} />
                </button>
              ))}
            </div>
          </div>

          <div className="card" style={{ flex: 1 }}>
            <div className="card-h">
              <b>HWPL</b>
              <span>健康 · 事业 · 爱 · 娱乐</span>
            </div>
            <div className="hwpl">
              {(
                [
                  ["health", "健康", "var(--hwpl-1)"],
                  ["work", "事业", "var(--hwpl-2)"],
                  ["love", "爱", "var(--hwpl-3)"],
                  ["play", "娱乐", "var(--hwpl-4)"],
                ] as const
              ).map(([k, label, color]) => {
                const v = (day.hwpl as any)[k] as number;
                return (
                  <div className="row" key={k}>
                    <span>{label}</span>
                    <div
                      className="bar"
                      onClick={(e) => {
                        const r = (
                          e.currentTarget as HTMLElement
                        ).getBoundingClientRect();
                        const pct = Math.max(
                          0,
                          Math.min(
                            100,
                            Math.round(((e.clientX - r.left) / r.width) * 100),
                          ),
                        );
                        update((x) => ((x.hwpl as any)[k] = pct));
                      }}
                    >
                      <i style={{ width: `${v}%`, background: color }} />
                    </div>
                    <span>{v}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 中栏：左 To-do，右 Done */}
        <div className="axis">
          <div className="col">
            <div className="head">
              <span>To-do</span>
              <span>{day.todo.length}</span>
            </div>
            <div className="items">
              {day.todo.map((it) => (
                <div
                  className="item"
                  key={it.id}
                  draggable
                  onDragStart={() => setDragId(it.id)}
                  onDragEnd={() => setDragId(null)}
                >
                  <span className="tick" onClick={() => completeTodo(it.id)} />
                  <span className="txt">{it.text}</span>
                  <button
                    className="x"
                    onClick={() =>
                      update(
                        (x) => (x.todo = x.todo.filter((t) => t.id !== it.id)),
                      )
                    }
                  >
                    ×
                  </button>
                </div>
              ))}
              {Array.from(
                { length: Math.max(0, 7 - day.todo.length) },
                (_, i) => (
                  <div className="ghost" key={"gt" + i} />
                ),
              )}
            </div>
            <div className="add" style={{ flex: "none" }}>
              <input
                value={newTodo}
                placeholder="＋ 写一件事…"
                onChange={(e) => setNewTodo(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addTodo()}
                onBlur={addTodo}
              />
            </div>
          </div>

          <div
            className="col"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (dragId) completeTodo(dragId);
              setDragId(null);
            }}
          >
            <div className="head">
              <span>Done</span>
              <span>{day.done.length}</span>
            </div>
            <div className="items">
              {day.done.map((it) => (
                <div className="item done" key={it.id}>
                  <span
                    className="tick"
                    onClick={() =>
                      update(
                        (x) => (x.done = x.done.filter((t) => t.id !== it.id)),
                      )
                    }
                  />
                  <span className="txt">{it.text}</span>
                  <button
                    className="x"
                    onClick={() =>
                      update(
                        (x) => (x.done = x.done.filter((t) => t.id !== it.id)),
                      )
                    }
                  >
                    ×
                  </button>
                </div>
              ))}
              {Array.from(
                { length: Math.max(0, 7 - day.done.length) },
                (_, i) => (
                  <div className="ghost" key={"g" + i} />
                ),
              )}
            </div>
            <div className="add" style={{ flex: "none" }}>
              <input
                placeholder="＋ 记一件做到的…"
                onKeyDown={(e) => {
                  const v = (e.target as HTMLInputElement).value.trim();
                  if (e.key === "Enter" && v) {
                    moveToDone(v);
                    (e.target as HTMLInputElement).value = "";
                  }
                }}
              />
            </div>
          </div>
        </div>

        {/* 右栏：Brain Dump / 心流一刻 */}
        <div className="day-right">
          <div className="note-box">
            <div className="card-h">
              <b>Brain Dump</b>
              <span>随手丢</span>
            </div>
            <textarea
              value={day.brain}
              placeholder="想到什么先写下来…"
              onChange={(e) => update((x) => (x.brain = e.target.value))}
            />
          </div>
          <div className="note-box flow">
            <div className="card-h">
              <b>心流一刻</b>
              <span>Flow</span>
            </div>
            <textarea
              value={day.flow}
              placeholder="哪一刻最专注？"
              onChange={(e) => update((x) => (x.flow = e.target.value))}
            />
          </div>
        </div>
      </div>

      {inkOn && <InkCanvas pageId={inkId(`day:${date}`)} onClose={toggleInk} />}
    </Paper>
  );
}
