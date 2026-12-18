/* 年末回顾：这一年的 12 个瞬间 / 三个词 / 写给明年。
 * 版式是三段竖排：左边 12 行瞬间（4×3 小块，一眼看到整年），中间三个词（三个圆框），
 * 右边一整页长文。都按年存，翻到哪一年就是那一年的回顾。
 */
import { CN_MONTHS, currentYear } from "../lib/date";
import { Paper } from "./Paper";
import { emptyReview, reviewId, ReviewData, useRecord } from "../lib/store";
import { Star } from "./Stickers";

export function ReviewPage({ year }: { year?: number }) {
  const YEAR = year || currentYear();
  const [r, update] = useRecord<ReviewData>(reviewId(YEAR), emptyReview);
  const filled = r.moments.filter((m) => m.trim()).length;
  const words = r.words.map((w) => w.trim()).filter(Boolean);

  return (
    <Paper
      day={String(YEAR).slice(2)}
      title={<span className="h1-text">年末回顾</span>}
      en={`Year in review · ${YEAR} 这一年`}
      tag="年末回顾"
      sub="写满十二个瞬间，一年就真的被记住了。"
      month=""
      year={YEAR}
      footerLeft={`${YEAR} · 年末回顾`}
      accent="var(--c9)"
      toolbar={
        <div style={{ display: "flex", gap: 6 }}>
          <a
            href={`#/review/${YEAR - 1}`}
            className="chip plain"
            title="上一年"
          >
            ←
          </a>
          <a href={`#/stats`} className="chip">
            统计 →
          </a>
          <a
            href={`#/review/${YEAR + 1}`}
            className="chip plain"
            title="下一年"
          >
            →
          </a>
        </div>
      }
    >
      <div className="rv-body">
        {/* 左：12 个瞬间 */}
        <section className="rv-card rv-moments">
          <div className="card-h">
            <b>最想记住的 12 个瞬间</b>
            <span>{filled} / 12</span>
          </div>
          <div className="rv-grid">
            {r.moments.map((m, i) => {
              const mi = Math.min(11, Math.floor((i / 12) * 12));
              return (
                <label className="rv-m" key={i}>
                  <i style={{ background: `var(--c${mi + 1})` }} />
                  <span className="k">{String(i + 1).padStart(2, "0")}</span>
                  <input
                    value={m}
                    placeholder={["第一次…", "那天…", "", ""][i % 4] + ""}
                    onChange={(e) =>
                      update((x) => (x.moments[i] = e.target.value))
                    }
                  />
                </label>
              );
            })}
          </div>
        </section>

        {/* 中：三个词 */}
        <section className="rv-card rv-words">
          <div className="card-h">
            <b>{YEAR} 的三个词</b>
            <span>Three words</span>
          </div>
          <div className="rv-ws">
            {r.words.map((w, i) => (
              <label className="rv-w" key={i}>
                <input
                  value={w}
                  placeholder="一个词"
                  maxLength={6}
                  onChange={(e) => update((x) => (x.words[i] = e.target.value))}
                />
                <em>0{i + 1}</em>
              </label>
            ))}
          </div>
          <div className="rv-tip">
            {words.length ? (
              <>
                这一年你给了自己三个词：
                <b>{words.join(" · ")}</b>
              </>
            ) : (
              "三个词不急着写，年底回头看时自然就有了。"
            )}
          </div>
          <div className="rv-months">
            {CN_MONTHS.map((cn, i) => (
              <a
                className="rv-mrow"
                key={cn}
                href={`#/month/${YEAR}-${String(i + 1).padStart(2, "0")}`}
                title={`打开 ${cn}`}
              >
                <span style={{ color: `var(--c${i + 1})` }}>
                  {String(i + 1).padStart(2, "0")}
                </span>
                <b>{cn}</b>
                <em>→</em>
              </a>
            ))}
          </div>
          <div className="rv-links">
            <a href={`#/goal/${YEAR}`}>看看这一年定的目标 →</a>
            <a href={`#/stats`}>这一年写了多少 →</a>
            <a href={`#/year/${YEAR}`}>翻回整年 →</a>
          </div>
        </section>

        {/* 右：写给明年 */}
        <section className="rv-card rv-letter">
          <div className="card-h">
            <b>写给 {YEAR + 1} 的自己</b>
            <span>Letter</span>
          </div>
          <textarea
            value={r.letter}
            placeholder={`${YEAR} 这一年，你做得最好的是……\n明年想少一点什么，多一点什么？`}
            onChange={(e) => update((x) => (x.letter = e.target.value))}
          />
          <Star />
        </section>
      </div>
    </Paper>
  );
}
