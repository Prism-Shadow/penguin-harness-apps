import { CN_MONTHS, monthRange, monthsOf, today } from "../lib/date";
import { Paper } from "./Paper";
import { emptyHabit, HabitData, habitId, uid, useRecord } from "../lib/store";

export function HabitPage({ ym }: { ym: string }) {
  const [h, update] = useRecord<HabitData>(habitId(ym), emptyHabit);
  const { last } = monthRange(ym);
  const total = Number(last.slice(8));
  const mi = Number(ym.slice(5, 7));
  const list = monthsOf(Number(ym.slice(0, 4)));
  const idx = list.indexOf(ym);
  const allMarked = h.rows.reduce((s, r) => s + r.days.length, 0);
  const t = today();

  const toggle = (ri: number, day: number) =>
    update((x) => {
      const row = x.rows[ri];
      row.days = row.days.includes(day)
        ? row.days.filter((d) => d !== day)
        : [...row.days, day].sort((a, b) => a - b);
    });

  return (
    <Paper
      day={String(mi).padStart(2, "0")}
      title={<span className="h1-text">{CN_MONTHS[mi - 1]}打卡</span>}
      en={`Habit Tracker · ${CN_MONTHS[mi - 1]}`}
      tag="月打卡页"
      sub={`共 ${allMarked} 次打卡 · 点一下填色，再点取消`}
      month={ym}
      year={Number(ym.slice(0, 4))}
      footerLeft={`${CN_MONTHS[mi - 1]} · 月打卡`}
      accent={`var(--c${mi})`}
      toolbar={
        <div style={{ display: "flex", gap: 6 }}>
          {idx > 0 && (
            <a href={`#/habit/${list[idx - 1]}`} className="chip plain">
              ←
            </a>
          )}
          <a href={`#/habit/${t.slice(0, 7)}`} className="chip">
            本月
          </a>
          <span className="year-jump">
            <a
              href={`#/habit/${Number(ym.slice(0, 4)) - 1}-${ym.slice(5)}`}
              title="上一年"
            >
              {Number(ym.slice(0, 4)) - 1}
            </a>
            <a
              href={`#/habit/${Number(ym.slice(0, 4)) + 1}-${ym.slice(5)}`}
              title="下一年"
            >
              {Number(ym.slice(0, 4)) + 1}
            </a>
          </span>
          {idx < 11 && (
            <a href={`#/habit/${list[idx + 1]}`} className="chip plain">
              →
            </a>
          )}
        </div>
      }
    >
      <div className="habit-body">
        <div className="habit-tabs">
          {list.map((ym2, i) => (
            <a
              key={ym2}
              href={`#/habit/${ym2}`}
              className={"chip" + (ym2 === ym ? " on" : "")}
              style={{ padding: "2px 9px" }}
            >
              {i + 1} 月
            </a>
          ))}
        </div>

        <div className="habit-grid">
          {h.rows.map((row, ri) => (
            <div className="hg" key={row.id}>
              <div className="h">
                <input
                  value={row.name}
                  onChange={(e) =>
                    update((x) => {
                      x.rows[ri].name = e.target.value;
                    })
                  }
                  style={{
                    fontFamily: "var(--serif)",
                    fontSize: "calc(13px * var(--fs))",
                  }}
                />
                <span>
                  {row.days.length}/{total}
                </span>
              </div>
              <div className="days">
                {Array.from({ length: total }, (_, i) => {
                  const on = row.days.includes(i + 1);
                  return (
                    <div
                      key={i}
                      className={"d" + (on ? " on" : "")}
                      style={
                        on ? { background: `var(--c${row.color})` } : undefined
                      }
                      onClick={() => toggle(ri, i + 1)}
                      title={`${row.name} · ${i + 1} 日`}
                    >
                      {i + 1}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          <div
            className="hg"
            style={{
              justifyContent: "center",
              alignItems: "center",
              gap: 6,
              borderStyle: "dashed",
            }}
          >
            <button
              className="btn"
              onClick={() =>
                update((x) =>
                  x.rows.push({
                    id: uid(),
                    name: "新习惯",
                    color: 1 + (x.rows.length % 12),
                    days: [],
                  }),
                )
              }
            >
              ＋ 加一行
            </button>
            <button
              className="btn"
              onClick={() => update((x) => x.rows.length > 1 && x.rows.pop())}
              title="删除最后一行"
            >
              删一行
            </button>
            <a
              href={`#/month/${ym}`}
              className="hint"
              style={{ textDecoration: "none" }}
            >
              回到本月月历 →
            </a>
          </div>
        </div>
      </div>
    </Paper>
  );
}
