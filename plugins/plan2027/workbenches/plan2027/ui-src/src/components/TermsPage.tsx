/* 24 节气图谱：外圈 24 节气按四季分四色、一年 24 段；内圈四季 + 五行；
 * 点任意节气，右侧换成它的日期与「宜吃 · 宜做」，也能跳到那个月。
 * 圆盘用 SVG 画，不用贴图：任何主题色下都跟着 --c* 一起换。
 */
import { useState } from "react";
import { CN_MONTHS, currentYear } from "../lib/date";
import { termsOfYear } from "../lib/lunar";
import { TERM_ADVICE } from "../lib/terms";
import { Paper } from "./Paper";

const SEASONS = [
  { zh: "春", en: "Spring", color: "var(--c3)" },
  { zh: "夏", en: "Summer", color: "var(--c7)" },
  { zh: "秋", en: "Autumn", color: "var(--c10)" },
  { zh: "冬", en: "Winter", color: "var(--c1)" },
];

const ELEMENTS = [
  { zh: "肝木", en: "Wood" },
  { zh: "心火", en: "Fire" },
  { zh: "脾土", en: "Earth" },
  { zh: "肺金", en: "Metal" },
  { zh: "肾水", en: "Water" },
];

/** 一年 24 个节气依次：小寒从 1 月开始。第 i 个落在角度 i*15° 上（从正上方顺时针） */
const termYear = (y: number) => termsOfYear(y).slice(0, 24);

const R = 88;
const CX = 100;
const CY = 100;
const DEG = (deg: number) => ((deg - 90) * Math.PI) / 180;
const pt = (r: number, deg: number) => [
  CX + r * Math.cos(DEG(deg)),
  CY + r * Math.sin(DEG(deg)),
];

/** 一段圆环的路径 */
function arc(r1: number, r2: number, a1: number, a2: number) {
  const [x1, y1] = pt(r1, a1);
  const [x2, y2] = pt(r1, a2);
  const [x3, y3] = pt(r2, a2);
  const [x4, y4] = pt(r2, a1);
  return `M${x1} ${y1}A${r1} ${r1} 0 0 1 ${x2} ${y2}L${x3} ${y3}A${r2} ${r2} 0 0 0 ${x4} ${y4}Z`;
}

export function TermsPage({ year }: { year?: number }) {
  const YEAR = year || currentYear();
  const terms = termYear(YEAR);
  const [pick, setPick] = useState(() => {
    const t = terms.findIndex(
      (x) => x.date >= new Date().toISOString().slice(0, 10),
    );
    return t < 0 ? 0 : t;
  });
  const cur = terms[pick];
  const advice = TERM_ADVICE[cur?.name] || { do: "", eat: "" };
  const mi = Number(cur?.date?.slice(5, 7) || 1);

  return (
    <Paper
      day={String(YEAR).slice(2)}
      title={<span className="h1-text">二十四节气</span>}
      en={`Solar terms · ${YEAR} 养生图谱`}
      tag="节气图谱"
      sub="点圆盘上任意节气，右边就是它的日子和这一节气宜吃宜做。"
      month=""
      year={YEAR}
      footerLeft={`${YEAR} · 二十四节气`}
      accent={`var(--c${mi})`}
      toolbar={
        <div style={{ display: "flex", gap: 6 }}>
          <a
            href={`#/month/${cur?.date?.slice(0, 7) || `${YEAR}-01`}`}
            className="chip"
          >
            进 {CN_MONTHS[mi - 1]} →
          </a>
          <a href={`#/year/${YEAR}`} className="chip plain">
            年历 →
          </a>
        </div>
      }
    >
      <div className="tm-body">
        <div className="tm-disc">
          <svg viewBox="-14 -14 228 228" aria-label="二十四节气圆盘">
            {/* 外圈：24 段，四季四色轮流 */}
            {terms.map((t, i) => {
              const s = Math.floor(i / 6);
              const a1 = i * 15;
              const a2 = a1 + 15;
              return (
                <path
                  key={t.name}
                  d={arc(R, R - 22, a1, a2)}
                  fill={SEASONS[s].color}
                  fillOpacity={i === pick ? 0.95 : 0.42}
                  stroke="var(--paper)"
                  strokeWidth="0.6"
                  className="tm-seg"
                  onClick={() => setPick(i)}
                >
                  <title>{`${t.name} · ${t.date}`}</title>
                </path>
              );
            })}

            {/* 内圈：四季 */}
            {SEASONS.map((s, i) => (
              <path
                key={s.zh}
                d={arc(R - 30, R - 46, i * 90, (i + 1) * 90)}
                fill="var(--paper-2)"
                stroke="var(--line)"
                strokeWidth="0.6"
              />
            ))}
            {SEASONS.map((s, i) => {
              const [x, y] = pt(R - 38, i * 90 + 45);
              return (
                <text key={s.zh} x={x} y={y} className="tm-season">
                  {s.zh}
                </text>
              );
            })}

            {/* 最内圈：五行 */}
            <circle
              cx={CX}
              cy={CY}
              r={R - 52}
              fill="var(--paper)"
              stroke="var(--line)"
              strokeWidth="0.6"
            />
            {ELEMENTS.map((e, i) => {
              const [x, y] = pt(R - 63, i * 72);
              return (
                <text key={e.zh} x={x} y={y} className="tm-el">
                  {e.zh}
                </text>
              );
            })}
            <text x={CX} y={CY - 3} className="tm-year">
              {YEAR}
            </text>
            <text x={CX} y={CY + 7} className="tm-year-sub">
              24 节气
            </text>

            {/* 24 个节气名：外圈之外，跟着段心角度 */}
            {terms.map((t, i) => {
              const [x, y] = pt(R + 12, i * 15 + 7.5);
              return (
                <text
                  key={"n" + t.name}
                  x={x}
                  y={y}
                  className={"tm-name" + (i === pick ? " on" : "")}
                  onClick={() => setPick(i)}
                >
                  {t.name}
                </text>
              );
            })}
          </svg>
        </div>

        <div className="tm-side">
          <div className="card" style={{ flex: "none" }}>
            <div className="card-h">
              <b>
                {cur?.name} · {Number(cur?.date?.slice(5, 7))}.
                {Number(cur?.date?.slice(8))}
              </b>
              <span>{SEASONS[Math.floor(pick / 6)].en}</span>
            </div>
            <div className="tm-advice">
              <div>
                <span>宜做</span>
                <b>{advice.do || "按自己的节奏来"}</b>
              </div>
              <div>
                <span>宜吃</span>
                <b>{advice.eat || "当季新鲜的就好"}</b>
              </div>
            </div>
            <a
              href={`#/day/${cur?.date}`}
              className="chip"
              style={{ alignSelf: "flex-start", marginTop: 8 }}
            >
              这一天的日页 →
            </a>
          </div>

          <div className="card" style={{ flex: 1, minHeight: 0 }}>
            <div className="card-h">
              <b>全年二十四节气</b>
              <span>2 × 12</span>
            </div>
            <div className="tm-list">
              {terms.map((t, i) => (
                <button
                  key={t.name}
                  className={"tm-row" + (i === pick ? " on" : "")}
                  onClick={() => setPick(i)}
                >
                  <i style={{ background: SEASONS[Math.floor(i / 6)].color }} />
                  <b>{t.name}</b>
                  <span>
                    {Number(t.date.slice(5, 7))}.{Number(t.date.slice(8))}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Paper>
  );
}
