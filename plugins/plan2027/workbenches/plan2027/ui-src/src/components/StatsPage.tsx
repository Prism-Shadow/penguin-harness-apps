/* 统计页：今日完成率 / 连续记录 / 打卡热力 / 心情曲线。
 * 四块 2×2，全部细线 + 单色（用 accent 的不同透明度分层），不出现渐变。
 * 数据全部从这一本的记录里现算：不另存一份统计，写什么这里就变成什么。
 */
import { CN_MONTHS, addDays, monthRange, parse, today } from "../lib/date";
import { Paper } from "./Paper";
import { bookYear } from "../lib/books";
import { DB, DayData, HabitData, getDB, habitId, useStore } from "../lib/store";

/** 这一本里所有「写过字」的日子：键 day:YYYY-MM-DD */
function dayRecords(y: number): Map<string, DayData> {
  const db = getDB() as DB;
  const out = new Map<string, DayData>();
  for (const k of Object.keys(db)) {
    if (!k.startsWith(`day:${y}-`)) continue;
    const v = db[k]?.v as DayData | undefined;
    if (v) out.set(k.slice(4), v);
  }
  return out;
}

/** 一天算不算「有记录」：待办、写作块、心情、饮水任一有值即可 */
const hasContent = (d?: DayData) =>
  !!d &&
  (d.todo.length > 0 ||
    d.done.length > 0 ||
    !!(d.brain || "").trim() ||
    !!(d.flow || "").trim() ||
    !!(d.notes || "").trim() ||
    d.mood !== null ||
    d.water > 0);

const pctOf = (d: DayData) => {
  const total = d.todo.length + d.done.length;
  return total ? Math.round((d.done.length / total) * 100) : 0;
};

export function StatsPage() {
  useStore();
  const Y = bookYear();
  const t = today();
  const days = dayRecords(Y);
  const habit = (() => {
    const db = getDB() as any;
    return db[habitId(t.slice(0, 7))]?.v as HabitData | undefined;
  })();

  /* ---------- ① 今日完成率：今天没写就看最后写过的那天 ---------- */
  const todayRec = days.get(t);
  let focusDate = t;
  let focusDay: DayData | undefined = todayRec;
  if (!hasContent(todayRec)) {
    const keys = Array.from(days.keys()).sort();
    for (let i = keys.length - 1; i >= 0; i--) {
      if (hasContent(days.get(keys[i]))) {
        focusDate = keys[i];
        focusDay = days.get(keys[i]);
        break;
      }
    }
  }
  const done = focusDay?.done.length || 0;
  const left = focusDay?.todo.length || 0;
  const rate = focusDay ? pctOf(focusDay) : 0;
  const weekRate = (() => {
    let d = 0;
    let n = 0;
    for (let i = 0; i < 7; i++) {
      const rec = days.get(addDays(t, -i));
      if (!hasContent(rec)) continue;
      d += rec!.done.length;
      n += rec!.done.length + rec!.todo.length;
    }
    return n ? Math.round((d / n) * 100) : 0;
  })();

  // 近 7 天逐日：完成 / 全部，铺一排小竖条
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = addDays(t, -6 + i);
    const rec = days.get(date);
    const d = rec?.done.length || 0;
    const n = d + (rec?.todo.length || 0);
    return {
      date,
      d,
      n,
      pct: n ? Math.round((d / n) * 100) : 0,
      has: hasContent(rec),
    };
  });

  /* ---------- ② 连续记录：从今天往前数，中间断了就从最后那天算 ---------- */
  let streak = 0;
  for (let i = 0; i < 400; i++) {
    if (!hasContent(days.get(addDays(t, -i)))) break;
    streak++;
  }
  let longest = 0;
  {
    const keys = Array.from(days.keys())
      .filter((k) => hasContent(days.get(k)))
      .sort();
    let run = 0;
    let prev = "";
    for (const k of keys) {
      run = prev && addDays(prev, 1) === k ? run + 1 : 1;
      prev = k;
      longest = Math.max(longest, run);
    }
  }
  const written = Array.from(days.values()).filter(hasContent).length;

  /* ---------- ③ 打卡热力：近 13 周 × 7 天，格子是「当天打了几个卡」 ---------- */
  const heat = (() => {
    const db = getDB() as any;
    const count = new Map<string, number>();
    for (const k of Object.keys(db)) {
      if (!k.startsWith(`habit:${Y}-`)) continue;
      const ym = k.slice(6);
      const h = db[k]?.v as HabitData | undefined;
      if (!h) continue;
      for (const row of h.rows)
        for (const d of row.days)
          count.set(
            `${ym}-${String(d).padStart(2, "0")}`,
            (count.get(`${ym}-${String(d).padStart(2, "0")}`) || 0) + 1,
          );
    }
    return count;
  })();
  const WEEKS = 13;
  // 最后一列以本周为终点，周一起头（和全站一致）
  const endMon = (() => {
    const d = parse(t);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  })();
  const heatCells = Array.from({ length: WEEKS * 7 }, (_, i) => {
    const date = addDays(endMon, -(WEEKS - 1) * 7 + i);
    return { date, n: heat.get(date) || 0 };
  });
  const heatMax = Math.max(1, ...heatCells.map((c) => c.n));

  /* ---------- ④ 心情曲线：这个月每一天的心情，0–4 ---------- */
  const { first, last } = monthRange(t.slice(0, 7));
  const moodDays = Number(last.slice(8));
  const moods = Array.from({ length: moodDays }, (_, i) => {
    const rec = days.get(`${t.slice(0, 7)}-${String(i + 1).padStart(2, "0")}`);
    return rec && rec.mood !== null ? (rec.mood as number) : null;
  });
  const moodAvg = (() => {
    const v = moods.filter((m): m is number => m !== null);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  })();

  return (
    <Paper
      day="S"
      title={<span className="h1-text">统计</span>}
      en="Stats · 这一年写了些什么"
      tag="统计"
      sub={`${Y} 本 · 已写 ${written} 天 · 连续 ${streak} 天`}
      month={t.slice(0, 7)}
      year={Y}
      footerLeft={`${Y} · 统计 · 细线单色`}
      accent="var(--c11)"
      toolbar={
        <div style={{ display: "flex", gap: 6 }}>
          <a href={`#/habit/${t.slice(0, 7)}`} className="chip plain">
            打卡 →
          </a>
          <a href={`#/day/${t}`} className="chip plain">
            今天 →
          </a>
        </div>
      }
    >
      <div className="st-body">
        {/* ① 今日完成率 */}
        <section className="st-card">
          <div className="card-h">
            <b>今日完成率</b>
            <span>{focusDate === t ? "Today" : `最近 ${focusDate}`}</span>
          </div>
          <div className="st-big">
            <b>{rate}</b>
            <i>%</i>
          </div>
          <div className="st-track">
            <i style={{ width: `${rate}%` }} />
          </div>
          <div className="st-kv">
            <span>已完成</span>
            <b>{done}</b>
          </div>
          <div className="st-kv">
            <span>待办</span>
            <b>{left}</b>
          </div>
          <div className="st-week">
            {week.map((w) => (
              <span
                key={w.date}
                className={w.has ? "" : "off"}
                title={`${w.date} · ${w.d}/${w.n}`}
              >
                <i style={{ height: `${w.has ? Math.max(6, w.pct) : 3}%` }} />
              </span>
            ))}
          </div>
          <div className="st-kv">
            <span>近 7 天</span>
            <b>{weekRate}%</b>
          </div>
        </section>

        {/* ② 连续记录 */}
        <section className="st-card">
          <div className="card-h">
            <b>连续记录</b>
            <span>Streak</span>
          </div>
          <div className="st-big">
            <b>{streak}</b>
            <i>天</i>
          </div>
          <div className="st-streak">
            {Array.from({ length: 14 }, (_, i) => {
              const on = i < Math.min(streak, 14);
              return <i key={i} className={on ? "on" : ""} />;
            })}
          </div>
          <div className="st-kv">
            <span>最长一次</span>
            <b>{longest} 天</b>
          </div>
          <div className="st-kv">
            <span>今年共写</span>
            <b>{written} 天</b>
          </div>
          <div className="st-note">断一天不算失败，第二天接着写就好。</div>
        </section>

        {/* ③ 打卡热力 */}
        <section className="st-card">
          <div className="card-h">
            <b>打卡热力</b>
            <span>
              近 {WEEKS} 周 · {CN_MONTHS[Number(t.slice(5, 7)) - 1]}
            </span>
          </div>
          <div className="st-heat">
            {heatCells.map((c) => {
              const lv = c.n ? Math.min(4, Math.ceil((c.n / heatMax) * 4)) : 0;
              return (
                <i
                  key={c.date}
                  className={"lv" + lv}
                  title={`${c.date} · ${c.n} 个打卡`}
                />
              );
            })}
          </div>
          <div className="st-legend">
            <span>少</span>
            {[0, 1, 2, 3, 4].map((l) => (
              <i key={l} className={"lv" + l} />
            ))}
            <span>多</span>
          </div>
          <div className="st-kv">
            <span>这个月最勤</span>
            <b>
              {habit?.rows?.length
                ? Math.max(...habit.rows.map((r) => r.days.length))
                : 0}{" "}
              / {moodDays} 天
            </b>
          </div>
        </section>

        {/* ④ 心情曲线 */}
        <section className="st-card">
          <div className="card-h">
            <b>心情曲线</b>
            <span>{t.slice(5, 7)} 月 · 0–4</span>
          </div>
          <div className="st-mood">
            <svg
              viewBox={`0 0 ${moodDays - 1} 4`}
              preserveAspectRatio="none"
              aria-label="本月心情曲线"
            >
              {[0, 2, 4].map((y) => (
                <line
                  key={y}
                  x1={0}
                  x2={moodDays - 1}
                  y1={y}
                  y2={y}
                  className="grid"
                />
              ))}
              <polyline
                className="line"
                points={moods
                  .map((m, i) => (m === null ? null : `${i},${4 - m}`))
                  .filter(Boolean)
                  .join(" ")}
              />
              {moods.map((m, i) =>
                m === null ? null : (
                  <circle key={i} cx={i} cy={4 - m} r={0.09} className="dot" />
                ),
              )}
            </svg>
          </div>
          <div className="st-kv">
            <span>平均心情</span>
            <b>{moodAvg === null ? "—" : moodAvg.toFixed(1)}</b>
          </div>
          <div className="st-kv">
            <span>记了几天</span>
            <b>
              {moods.filter((m) => m !== null).length} / {moodDays}
            </b>
          </div>
        </section>
      </div>
    </Paper>
  );
}
