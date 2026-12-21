/* 年看板：12 个月 × 31 格的整年点阵，一眼看到一整年的密度。
 * 点一格就是「这天有点事」，再点取消；右上是 Health / Work / Love / Play 四行手写线，
 * 下方一条「My 2027 in One Sentence」。没有日期的格子画成不可点。
 */
import { currentYear, monthRange } from "../lib/date";
import { Paper } from "./Paper";
import {
  BoardData,
  boardId,
  emptyBoard,
  yearId,
  emptyYear,
  YearData,
  useRecord,
} from "../lib/store";
import { Star } from "./Stickers";

const HWPL = [
  { k: "health", zh: "Health", cn: "健康", color: "var(--hwpl-1)" },
  { k: "work", zh: "Work", cn: "事业", color: "var(--hwpl-2)" },
  { k: "love", zh: "Love", cn: "爱", color: "var(--hwpl-3)" },
  { k: "play", zh: "Play", cn: "娱乐", color: "var(--hwpl-4)" },
] as const;

export function BoardPage({ year }: { year?: number }) {
  const YEAR = year || currentYear();
  const [b, update] = useRecord<BoardData>(boardId(YEAR), emptyBoard);
  const [y] = useRecord<YearData>(yearId(YEAR), emptyYear);
  const months = Array.from(
    { length: 12 },
    (_, i) => `${YEAR}-${String(i + 1).padStart(2, "0")}`,
  );
  const marked = Object.keys(b.marks).filter((k) => b.marks[k]).length;
  const sentence = b.sentence || y.three.find((s) => s.trim()) || "";

  return (
    <Paper
      day={String(YEAR).slice(2)}
      title={<span className="h1-text">我的 {YEAR}</span>}
      en="Year board · 一整年摊在一页上"
      tag="年看板"
      sub="点格子记一天；下面四行写这一年的四个方向，最后给这一年一句话。"
      month=""
      year={YEAR}
      footerLeft={`${YEAR} · 年看板 · 已点 ${marked} 天`}
      accent="var(--c3)"
      toolbar={
        <div style={{ display: "flex", gap: 6 }}>
          <a href={`#/year/${YEAR}`} className="chip plain">
            年历 →
          </a>
          <a href={`#/goal/${YEAR}`} className="chip plain">
            目标 →
          </a>
        </div>
      }
    >
      <div className="bd-body">
        <div className="bd-main">
          <div className="bd-dots">
            <div className="bd-h">
              <span className="m" />
              {Array.from({ length: 31 }, (_, i) => (
                <span key={i} className="d">
                  {i + 1}
                </span>
              ))}
            </div>
            {months.map((ym, mi) => {
              const total = Number(monthRange(ym).last.slice(8));
              return (
                <div className="bd-r" key={ym}>
                  <a
                    className="m"
                    href={`#/month/${ym}`}
                    title={`${mi + 1} 月`}
                  >
                    {String(mi + 1).padStart(2, "0")}
                  </a>
                  {Array.from({ length: 31 }, (_, i) => {
                    const day = i + 1;
                    const on = !!b.marks[`${mi + 1}-${day}`];
                    const live = day <= total;
                    return (
                      <button
                        key={i}
                        className={
                          "x" + (on ? " on" : "") + (live ? "" : " off")
                        }
                        disabled={!live}
                        style={
                          on ? { background: `var(--c${mi + 1})` } : undefined
                        }
                        title={
                          live
                            ? `${YEAR}-${String(mi + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
                            : ""
                        }
                        onClick={() =>
                          update((x) => {
                            const k = `${mi + 1}-${day}`;
                            if (x.marks[k]) delete x.marks[k];
                            else x.marks[k] = true;
                          })
                        }
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>

          <div className="bd-sentence">
            <div className="lab">
              <b>My {YEAR} in One Sentence</b>
              <span>一句话说这一年</span>
            </div>
            <input
              value={b.sentence}
              placeholder={
                sentence ? `「${sentence}」` : "这一年，是……的一年。"
              }
              onChange={(e) => update((x) => (x.sentence = e.target.value))}
            />
            <Star />
          </div>
        </div>

        <aside className="bd-side">
          <div className="card" style={{ flex: 1, minHeight: 0 }}>
            <div className="card-h">
              <b>四个方向</b>
              <span>HWPL</span>
            </div>
            {HWPL.map((h) => (
              <label className="bd-hwpl" key={h.k}>
                <i style={{ background: h.color }} />
                <span>{h.zh}</span>
                <input
                  value={(b.hwpl as any)[h.k]}
                  placeholder={h.cn}
                  onChange={(e) =>
                    update((x) => {
                      (x.hwpl as any)[h.k] = e.target.value;
                    })
                  }
                />
              </label>
            ))}
          </div>

          <div className="card" style={{ flex: 1, minHeight: 0 }}>
            <div className="card-h">
              <b>这一年想做到</b>
              <span>Top 3</span>
            </div>
            {[0, 1, 2].map((i) => (
              <div className="line-row" key={i}>
                <span className="k">{String(i + 1).padStart(2, "0")}</span>
                <span className="ell">{y.three[i] || "还没写"}</span>
              </div>
            ))}
            <a
              href={`#/goal/${YEAR}`}
              className="chip"
              style={{ alignSelf: "flex-start", marginTop: 6 }}
            >
              去年度目标 →
            </a>
          </div>
        </aside>
      </div>
    </Paper>
  );
}
