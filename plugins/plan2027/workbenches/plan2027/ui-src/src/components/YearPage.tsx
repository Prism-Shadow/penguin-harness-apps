import {
  CN_MONTHS,
  EN_MONTHS,
  currentYear,
  fmtDays,
  holidayOf,
  holidaysOf,
  monthGrid,
  monthsOf,
  today,
} from "../lib/date";
import { termsOfYear } from "../lib/lunar";
import { Paper } from "./Paper";
import { emptyYear, useRecord, YearData, yearId } from "../lib/store";
import { Flower, Star } from "./Stickers";

function MiniCal({
  ym,
  onClick,
}: {
  ym: string;
  onClick?: (d: string) => void;
}) {
  const cells = monthGrid(ym);
  const mi = Number(ym.slice(5, 7));
  const t = today();
  return (
    <div className="ym">
      <div className="h">
        <b>{String(mi).padStart(2, "0")}</b>
        <span>{EN_MONTHS[mi - 1].slice(0, 3)}</span>
      </div>
      <table>
        <thead>
          <tr>
            {["一", "二", "三", "四", "五", "六", "日"].map((w) => (
              <th key={w}>{w}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: cells.length / 7 }, (_, r) => (
            <tr key={r}>
              {cells.slice(r * 7, r * 7 + 7).map((c) => (
                <td
                  key={c.date}
                  className={[
                    c.date === t ? "today" : "",
                    holidayOf(c.date) ? "hol" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  style={{ opacity: c.inMonth ? 1 : 0.24 }}
                  onClick={() => onClick?.(c.date)}
                >
                  {Number(c.date.slice(8))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function YearPage({ year }: { year?: number }) {
  const YEAR = year || currentYear();
  const months = monthsOf(YEAR);
  const terms = termsOfYear(YEAR);
  const holidays = holidaysOf(YEAR).list;
  return (
    <Paper
      day={String(YEAR).slice(2)}
      title={<span className="h1-text">{YEAR} 全年</span>}
      en="Year at a glance · 全年一览 Calendar"
      tag="年历"
      sub="点数字进入当月；红色是法定假日。"
      month=""
      footerLeft={`${YEAR} 全年 · 年历`}
      year={YEAR}
      toolbar={
        <div style={{ display: "flex", gap: 6 }}>
          <a href={`#/year/${YEAR - 1}`} className="chip plain" title="上一年">
            ←
          </a>
          <a href={`#/year/${currentYear()}`} className="chip">
            今年
          </a>
          <a href={`#/year/${YEAR + 1}`} className="chip plain" title="下一年">
            →
          </a>
          <a href={`#/goal/${YEAR}`} className="chip">
            年度目标 →
          </a>
        </div>
      }
    >
      <div className="year-body">
        <div className="year-grid">
          {months.map((ym) => (
            <MiniCal
              key={ym}
              ym={ym}
              onClick={(d) => (location.hash = `#/month/${d.slice(0, 7)}`)}
            />
          ))}
        </div>

        <div className="year-side">
          <div className="card" style={{ flex: "none" }}>
            <div className="card-h">
              <b>法定假日</b>
              <span>Holidays</span>
            </div>
            <div className="hol-list">
              {holidays.map((h) => (
                <div className="r" key={h.name}>
                  <b>{h.name}</b>
                  <span>{fmtDays(h)}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ flex: 1, minHeight: 0 }}>
            <div className="card-h">
              <b>二十四节气</b>
              <span>Solar terms</span>
            </div>
            <div className="term-grid">
              {terms.map((t) => (
                <a
                  key={t.name}
                  href={`#/month/${t.date.slice(0, 7)}`}
                  title={t.date}
                  className="term"
                >
                  <b>{t.name}</b>
                  <span>
                    {Number(t.date.slice(5, 7))}.{Number(t.date.slice(8))}
                  </span>
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Paper>
  );
}

const GOAL_GROUPS = [
  { key: "work", zh: "工作 / 学习", en: "WORK", color: "var(--goal-1)" },
  { key: "health", zh: "健康 / 运动", en: "HEALTH", color: "var(--goal-2)" },
  { key: "money", zh: "财务 / 储蓄", en: "MONEY", color: "var(--goal-3)" },
  { key: "life", zh: "生活 / 关系", en: "LIFE", color: "var(--goal-4)" },
  { key: "hobby", zh: "兴趣 / 成长", en: "HOBBY", color: "var(--goal-5)" },
  { key: "other", zh: "其他目标", en: "OTHER", color: "var(--goal-6)" },
] as const;

export function GoalPage({ year }: { year?: number }) {
  const YEAR = year || currentYear();
  const [y, update] = useRecord<YearData>(yearId(YEAR), emptyYear);
  return (
    <Paper
      day="G"
      title={<span className="h1-text">年度目标</span>}
      en={`Goals · ${YEAR} 今年想成为的样子`}
      tag="年度目标"
      sub="六个方向，每个方向写两三件就够了。"
      month=""
      footerLeft={`${YEAR} · 年度目标`}
      year={YEAR}
      toolbar={
        <div style={{ display: "flex", gap: 6 }}>
          <a href={`#/goal/${YEAR - 1}`} className="chip plain" title="上一年">
            ←
          </a>
          <a href={`#/goal/${currentYear()}`} className="chip">
            今年
          </a>
          <a href={`#/goal/${YEAR + 1}`} className="chip plain" title="下一年">
            →
          </a>
          <a href={`#/year/${YEAR}`} className="chip">
            全年 →
          </a>
        </div>
      }
    >
      <div className="goal-body">
        {GOAL_GROUPS.map((g, gi) => (
          <div className="goal-card" key={g.key}>
            <div className="tag">
              <b>
                <i
                  style={{
                    display: "inline-block",
                    width: 8,
                    height: 8,
                    borderRadius: 2,
                    background: g.color,
                    marginRight: 7,
                  }}
                />
                {g.zh}
              </b>
              <span>{g.en}</span>
            </div>
            <div className="rows">
              {[...((y.groups?.[g.key] as string[]) || ["", ""]), "", ""]
                .slice(0, 3)
                .map((v: string, i: number) => (
                  <div className="line-row" key={i}>
                    <span className="tick" />
                    <input
                      value={v}
                      placeholder="…"
                      onChange={(e) =>
                        update((x) => {
                          x.groups = x.groups || {};
                          const arr = [
                            ...((x.groups[g.key] as string[]) || ["", ""]),
                          ];
                          while (arr.length < 3) arr.push("");
                          arr[i] = e.target.value;
                          x.groups[g.key] = arr;
                        })
                      }
                    />
                  </div>
                ))}
            </div>
            {gi % 3 === 1 ? <Flower /> : gi === 0 ? <Star /> : null}
          </div>
        ))}
      </div>
    </Paper>
  );
}
