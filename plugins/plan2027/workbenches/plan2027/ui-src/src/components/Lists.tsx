import React from "react";
import { Paper } from "./Paper";
import { CN_MONTHS, currentYear, today } from "../lib/date";
import { pickImage } from "../lib/image";
import {
  MONEY_CATS,
  MoneyData,
  MoneyEntry,
  MinutesData,
  MinutesSheet,
  NotesData,
  ShelfData,
  TravelData,
  bookYear,
  booksId,
  set,
  emptyMinutes,
  emptyMoney,
  emptyNotes,
  emptyShelf,
  newNoteRow,
  newSheet,
  emptyTravel,
  minutesId,
  moneyId,
  moviesId,
  notesId,
  travelId,
  useRecord,
  useStore,
} from "../lib/store";

/* 六个列表页，照参照图复刻：顶部一条浅色栏（跟主题走）、表头 uppercase 小字、
 * 一格一行、行与行之间是实线（不是虚线），栏与栏之间有一列竖线。 */

const In = ({
  value,
  onChange,
  placeholder,
  center,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  center?: boolean;
}) => (
  <input
    className={"lf-in" + (center ? " c" : "")}
    value={value}
    placeholder={placeholder}
    onChange={(e) => onChange(e.target.value)}
  />
);

/** 五星评分：点一次填一颗，再点同一颗清空 */
const Stars = ({ n, onPick }: { n: number; onPick: (v: number) => void }) => (
  <span className="lf-stars" role="group" aria-label="评分">
    {[1, 2, 3, 4, 5].map((i) => (
      <button
        key={i}
        type="button"
        className={i <= n ? "on" : ""}
        onClick={() => onPick(n === i ? 0 : i)}
        aria-label={`${i} 星`}
      >
        <svg
          viewBox="0 0 24 24"
          width="13"
          height="13"
          fill={i <= n ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.4"
        >
          <path d="M12 3.8l2.6 5.2 5.7.8-4.1 4 1 5.7L12 16.7l-5.2 2.8 1-5.7-4.1-4 5.7-.8L12 3.8Z" />
        </svg>
      </button>
    ))}
  </span>
);

/* ---------------- 工作笔记：三栏，照着纸面一格一行 ---------------- */

export function NotesPage() {
  const [d, update] = useRecord<NotesData>(notesId(), emptyNotes);
  const rows = d.rows;

  const addRow = () => update((x) => void x.rows.push(newNoteRow()));
  const delRow = (i: number) =>
    update((x) => {
      x.rows.splice(i, 1);
      // 至少留一行空白，删空了就补回来
      if (!x.rows.length) x.rows.push(newNoteRow());
    });

  return (
    <Paper
      day="N"
      title={<span className="h1-text">工作笔记</span>}
      en="Notes · 工作笔记"
      tag="工作笔记"
      sub="三栏：日期 / 主要笔记 / 小结，一行记一次。"
      footerLeft={`工作笔记 · 共 ${rows.filter((r) => r.main.trim() || r.date.trim()).length} 条`}
      accent="var(--c11)"
      toolbar={
        <div style={{ display: "flex", gap: 6 }}>
          <button className="chip" onClick={addRow} title="在最前面加一行">
            ＋ 一行
          </button>
          <button
            className="chip plain"
            onClick={() => delRow(rows.length - 1)}
            title="删掉最后一行"
          >
            删除
          </button>
        </div>
      }
    >
      <div className="lf lf-notes">
        <div className="lf-h">
          <span>DATE</span>
          <span>MAIN NOTES</span>
          <span>SUMMARY</span>
          <span />
        </div>
        {rows.map((r, i) => (
          <div className="lf-row" key={i}>
            <div className="lf-c">
              <In
                value={r.date}
                onChange={(v) => update((x) => (x.rows[i].date = v))}
                placeholder="01.20"
              />
            </div>
            <div className="lf-c">
              <In
                value={r.main}
                onChange={(v) => update((x) => (x.rows[i].main = v))}
                placeholder="今天做了什么…"
              />
            </div>
            <div className="lf-c">
              <In
                value={r.summary}
                onChange={(v) => update((x) => (x.rows[i].summary = v))}
                placeholder="一句话小结"
              />
            </div>
            <div className="lf-c lf-row-x-wrap">
              <button
                className="lf-row-x"
                onClick={() => delRow(i)}
                title="删掉这一行"
                aria-label="删掉这一行"
              >
                ×
              </button>
            </div>
          </div>
        ))}
        <div className="lf-total">
          <span>NOTES</span>
          <b>{rows.length} 行</b>
        </div>
      </div>
    </Paper>
  );
}

/* ---------------- 会议纪要：一叠页，一页一次会 ---------------- */

/** 纪要里的可增减小列表（参会人 / 议程） */
function Lines({
  label,
  rows,
  ph,
  onChange,
  onAdd,
  onDel,
}: {
  label: string;
  rows: string[];
  ph: string;
  onChange: (i: number, v: string) => void;
  onAdd: () => void;
  onDel: (i: number) => void;
}) {
  return (
    <div className="lf-block grow">
      <div className="lf-lab">
        {label}
        <button
          className="mins-x"
          onClick={onAdd}
          title="加一行"
          aria-label="加一行"
        >
          ＋
        </button>
      </div>
      <div className="lf-lines grow">
        {rows.map((a, i) => (
          <div className="mins-line" key={i}>
            <In value={a} onChange={(v) => onChange(i, v)} placeholder={ph} />
            <button
              className="mins-x"
              onClick={() => onDel(i)}
              title="删掉这一行"
              aria-label="删掉这一行"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MinutesPage() {
  const [d, update] = useRecord<MinutesData>(minutesId(), emptyMinutes);

  // 旧数据（一页一张）没有 pages，读出来时补一页，别让人以为记录丢了
  const pages = d.pages?.length ? d.pages : [newSheet()];
  const cur = Math.min(Math.max(0, d.cur || 0), pages.length - 1);
  const p = pages[cur];

  /** 改当前这一页 */
  const edit = (fn: (s: MinutesSheet) => void) =>
    update((x) => {
      if (!x.pages?.length) x.pages = [newSheet()];
      const i = Math.min(Math.max(0, x.cur || 0), x.pages.length - 1);
      fn(x.pages[i]);
      x.cur = i;
    });

  const addPage = () =>
    update((x) => {
      if (!x.pages?.length) x.pages = [newSheet()];
      x.pages.push(newSheet());
      x.cur = x.pages.length - 1;
    });

  const delPage = (i: number) =>
    update((x) => {
      if (!x.pages?.length) x.pages = [newSheet()];
      x.pages.splice(i, 1);
      // 删空了补一页空白，页面不会变空
      if (!x.pages.length) x.pages.push(newSheet());
      x.cur = Math.min(i, x.pages.length - 1);
    });

  const lineActs = (k: "attendees" | "agenda") => ({
    onChange: (i: number, v: string) => edit((s) => ((s[k][i] as string) = v)),
    onAdd: () => edit((s) => void s[k].push("")),
    onDel: (i: number) =>
      edit((s) => {
        s[k].splice(i, 1);
        if (!s[k].length) s[k].push("");
      }),
  });

  const filled = pages.filter(
    (s) => s.date.trim() || s.main.trim() || s.summary.trim(),
  ).length;

  return (
    <Paper
      day="M"
      title={<span className="h1-text">会议纪要</span>}
      en="Meeting Minutes · 会议纪要"
      tag="会议纪要"
      sub="左：时间 / 参会人 / 议程；中：主要笔记；右：小结与待办。一次会一页。"
      footerLeft={`会议纪要 · 共 ${pages.length} 页，已记 ${filled} 页`}
      accent="var(--c1)"
      toolbar={
        <div className="mins-bar">
          <button
            className="chip plain"
            onClick={() => update((x) => (x.cur = Math.max(0, cur - 1)))}
            disabled={cur <= 0}
            aria-label="上一页"
          >
            ←
          </button>
          <span className="mins-pg">
            第 {cur + 1} / {pages.length} 页
          </span>
          <button
            className="chip plain"
            onClick={() =>
              update((x) => (x.cur = Math.min(pages.length - 1, cur + 1)))
            }
            disabled={cur >= pages.length - 1}
            aria-label="下一页"
          >
            →
          </button>
          <span className="mins-sep" />
          <button className="chip" onClick={addPage} title="加到最后一页后面">
            ＋ 新页
          </button>
          <button
            className="chip plain"
            onClick={() => delPage(cur)}
            title="删掉当前这一页"
          >
            删除本页
          </button>
        </div>
      }
    >
      <div className="lf lf-minutes">
        <div className="lf-left">
          <div className="lf-block">
            <div className="lf-lab">DATE</div>
            <In
              value={p.date}
              onChange={(v) => edit((s) => (s.date = v))}
              placeholder="2026.12.10 14:00"
            />
          </div>
          <Lines
            label="ATTENDEES"
            rows={p.attendees}
            ph="参会人"
            {...lineActs("attendees")}
          />
          <Lines
            label="AGENDA"
            rows={p.agenda}
            ph="议题"
            {...lineActs("agenda")}
          />
        </div>

        <div className="lf-col grow">
          <div className="lf-lab">MAIN NOTES</div>
          <textarea
            className="lf-area"
            value={p.main}
            onChange={(e) => edit((s) => (s.main = e.target.value))}
            placeholder="记下讨论、结论、谁的活…"
          />
        </div>

        <div className="lf-col">
          <div className="lf-lab">SUMMARY</div>
          <textarea
            className="lf-area"
            value={p.summary}
            onChange={(e) => edit((s) => (s.summary = e.target.value))}
            placeholder="三句话讲完，下次先看这里。"
          />
        </div>
      </div>
    </Paper>
  );
}

/* ---------------- 阅读 / 观影（同一套结构） ---------------- */

function ShelfPage({ kind }: { kind: "books" | "movies" }) {
  const isBook = kind === "books";
  const [d, update] = useRecord<ShelfData>(
    isBook ? booksId() : moviesId(),
    emptyShelf,
  );
  const items = d.items;
  const filled = items.filter((it) => it.name.trim()).length;

  const addOne = () =>
    update((x) => {
      x.items.push({
        id: Math.random().toString(36).slice(2, 9),
        name: "",
        by: "",
        tags: "",
        score: 0,
        comments: "",
        aside: "",
      });
    });

  const delOne = (id: string) =>
    update((x) => {
      const i = x.items.findIndex((it) => it.id === id);
      if (i >= 0) x.items.splice(i, 1);
      // 至少留一块空白，免得删完页面空了没法继续加
      if (!x.items.length)
        x.items.push({
          id: Math.random().toString(36).slice(2, 9),
          name: "",
          by: "",
          tags: "",
          score: 0,
          comments: "",
          aside: "",
        });
    });

  return (
    <Paper
      day={isBook ? "B" : "V"}
      title={
        <span className="h1-text">{isBook ? "阅读清单" : "观影清单"}</span>
      }
      en={isBook ? "Books · 阅读清单" : "Movies · 观影清单"}
      tag={isBook ? "阅读清单" : "观影清单"}
      sub={isBook ? "一本一块，右边可以贴封面。" : "一部一块，右边可以贴海报。"}
      footerLeft={`${isBook ? "阅读" : "观影"} · 已记 ${filled} 条`}
      accent={isBook ? "var(--c6)" : "var(--c9)"}
      toolbar={
        <div style={{ display: "flex", gap: 6 }}>
          <button className="chip" onClick={addOne} title="在最前面加一条">
            ＋ 一条
          </button>
          <button
            className="chip plain"
            onClick={() => delOne(items[items.length - 1]?.id)}
            title="删掉最后一条"
          >
            删除
          </button>
        </div>
      }
    >
      <div className="lf lf-shelf">
        {items.map((it, i) => (
          <div className="lf-card" key={it.id}>
            <div className="lf-card-h">
              <span>{isBook ? "BOOK" : "MOVIE"}</span>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <button
                className="lf-card-x"
                onClick={() => delOne(it.id)}
                title="删掉这一条"
                aria-label="删掉这一条"
              >
                ×
              </button>
            </div>
            <div className="lf-fields">
              <div className="lf-f">
                <span className="lf-k">NAME</span>
                <In
                  value={it.name}
                  onChange={(v) => update((x) => (x.items[i].name = v))}
                  placeholder={isBook ? "书名" : "片名"}
                />
              </div>
              <div className="lf-f">
                <span className="lf-k">{isBook ? "AUTHOR" : "DIRECTOR"}</span>
                <In
                  value={it.by}
                  onChange={(v) => update((x) => (x.items[i].by = v))}
                  placeholder={isBook ? "作者" : "导演"}
                />
              </div>
              <div className="lf-f">
                <span className="lf-k">{isBook ? "TAGS" : "ACTORS"}</span>
                <In
                  value={it.tags}
                  onChange={(v) => update((x) => (x.items[i].tags = v))}
                  placeholder={isBook ? "标签" : "主演"}
                />
              </div>
              <div className="lf-f">
                <span className="lf-k">MY SCORE</span>
                <Stars
                  n={it.score}
                  onPick={(v) => update((x) => (x.items[i].score = v))}
                />
              </div>
              <div className="lf-f">
                <span className="lf-k">COMMENTS</span>
                <In
                  value={it.comments}
                  onChange={(v) => update((x) => (x.items[i].comments = v))}
                  placeholder="一句话"
                />
              </div>
            </div>

            {/* 右栏：有图就显示图，没图就是一个「插入封面」的位置 */}
            <div className="lf-aside-wrap">
              {it.cover ? (
                <>
                  <img
                    className="lf-cover"
                    src={it.cover}
                    alt={it.name || (isBook ? "封面" : "海报")}
                  />
                  <div className="lf-cover-acts">
                    <button
                      onClick={() => update((x) => (x.items[i].cover = ""))}
                      title="移除图片"
                    >
                      移除
                    </button>
                  </div>
                </>
              ) : (
                <button
                  className="lf-pick"
                  onClick={() =>
                    pickImage((url) => update((x) => (x.items[i].cover = url)))
                  }
                  title={isBook ? "从电脑选一张封面" : "从电脑选一张海报"}
                >
                  <span className="lf-pick-plus">＋</span>
                  <span>{isBook ? "插入封面" : "插入海报"}</span>
                </button>
              )}
              <textarea
                className="lf-aside"
                value={it.aside}
                onChange={(e) =>
                  update((x) => (x.items[i].aside = e.target.value))
                }
                placeholder={isBook ? "摘录…" : "名场面…"}
              />
            </div>
          </div>
        ))}
      </div>
    </Paper>
  );
}

export const BooksPage = () => <ShelfPage kind="books" />;
export const MoviesPage = () => <ShelfPage kind="movies" />;

/* ---------------- 收支记录（流水账 + 自动汇总） ---------------- */

const num = (s: unknown) => {
  const n = Number(String(s ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
};

/** 金额显示：整数不带小数，有角分才带；进账带 +，开销带 − */
const yuan = (n: number) => {
  if (!n) return "0";
  const abs = Math.abs(n);
  const s = Number.isInteger(abs)
    ? String(abs)
    : abs.toFixed(2).replace(/0$/, "");
  return (n < 0 ? "−" : "+") + s;
};
const plain = (n: number) =>
  Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/0$/, "");

/** 旧版数据（左右两栏的 incomes / expenses）迁移成流水，别让用户已经记的丢掉 */
function normalizeMoney(v: any): MoneyData {
  if (!v) return emptyMoney();
  if (Array.isArray(v.entries)) {
    return {
      entries: v.entries,
      budget:
        typeof v.budget === "string"
          ? v.budget
          : String(v.budget?.budget ?? ""),
    };
  }
  const out: MoneyEntry[] = [];
  const push = (rows: any[], sign: number) => {
    for (const r of rows || []) {
      const a = num(r?.amount);
      if (!a && !String(r?.desc || "").trim()) continue;
      const mm = String(r?.month || "").padStart(2, "0");
      out.push({
        id: r?.id || Math.random().toString(36).slice(2, 9),
        date: /^\d{4}-\d{2}/.test(String(r?.month))
          ? String(r.month)
          : `${currentYear()}-${mm || "01"}-01`,
        desc: String(r?.desc || ""),
        amount: String(sign * Math.abs(a)),
        category: "",
      });
    }
  };
  push(v.incomes, 1);
  push(v.expenses, -1);
  return { entries: out, budget: String(v?.budget?.budget ?? "") };
}

export function MoneyPage() {
  useStore();
  const [d, update] = useRecord<MoneyData>(moneyId(), () => emptyMoney());
  const data = normalizeMoney(d);
  const all = data.entries;

  // 选中的月份：默认落在最近一笔记账的那个月
  // 默认落在「这个月」：有记账就用最近一笔所在月，没记账就用真正的今天
  const monthsWith = Array.from(
    new Set(all.map((e) => (e.date || "").slice(0, 7)).filter(Boolean)),
  ).sort();
  // 这一本只记这一年的账，默认停在今天所在的月（不是这一年就停在这一年的一月）
  const Y0 = bookYear();
  const thisMonth = today().slice(0, 7);
  const inBook = thisMonth.startsWith(String(Y0)) ? thisMonth : `${Y0}-01`;
  const latest = monthsWith[monthsWith.length - 1] || inBook;
  const [ym, setYm] = React.useState(latest);
  const month = ym || latest;
  /** 正在看的是哪一年（页脚合计、全年小柱都按它算，不再写死） */
  const YEAR = Number(month.slice(0, 4));

  const inMonth = all.filter((e) => (e.date || "").slice(0, 7) === month);

  const sum = (rows: MoneyEntry[]) =>
    rows.reduce((a, e) => a + num(e.amount), 0);
  const income = inMonth
    .filter((e) => num(e.amount) > 0)
    .reduce((a, e) => a + num(e.amount), 0);
  const spend = inMonth
    .filter((e) => num(e.amount) < 0)
    .reduce((a, e) => a + Math.abs(num(e.amount)), 0);
  const net = income - spend;

  const sameYear = all.filter((e) => (e.date || "").startsWith(String(YEAR)));
  const yearIn = sameYear
    .filter((e) => num(e.amount) > 0)
    .reduce((a, e) => a + num(e.amount), 0);
  const yearOut = sameYear
    .filter((e) => num(e.amount) < 0)
    .reduce((a, e) => a + Math.abs(num(e.amount)), 0);

  // 按分类汇总（当月开销）
  const byCat = new Map<string, number>();
  for (const e of inMonth) {
    const v = num(e.amount);
    if (v >= 0) continue;
    const k = (e.category || "未分类").trim() || "未分类";
    byCat.set(k, (byCat.get(k) || 0) + Math.abs(v));
  }
  const cats = Array.from(byCat.entries()).sort((a, b) => b[1] - a[1]);
  const catMax = cats[0]?.[1] || 1;

  const budget = num(data.budget);
  const left = budget - spend;
  const pct =
    budget > 0 ? Math.min(100, Math.round((spend / budget) * 100)) : 0;

  // 全年每月支出（12 根小柱）：跟着正在看的那一年
  const monthly = Array.from({ length: 12 }, (_, i) => {
    const key = `${YEAR}-${String(i + 1).padStart(2, "0")}`;
    return all
      .filter((e) => (e.date || "").slice(0, 7) === key)
      .reduce((a, e) => a + Math.abs(num(e.amount)), 0);
  });
  const monthMax = Math.max(1, ...monthly);

  const addEntry = (
    date: string,
    desc: string,
    amount: string,
    category: string,
  ) => {
    update((x) => {
      const cur = normalizeMoney(x);
      cur.entries.unshift({
        id: Math.random().toString(36).slice(2, 9),
        date,
        desc,
        amount,
        category,
      });
      x.entries = cur.entries;
      x.budget = cur.budget;
    });
  };

  const setEntry = (id: string, patch: Partial<MoneyEntry>) =>
    update((x) => {
      const cur = normalizeMoney(x);
      const i = cur.entries.findIndex((e) => e.id === id);
      if (i >= 0) cur.entries[i] = { ...cur.entries[i], ...patch };
      x.entries = cur.entries;
      x.budget = cur.budget;
    });

  const delEntry = (id: string) =>
    update((x) => {
      const cur = normalizeMoney(x);
      x.entries = cur.entries.filter((e) => e.id !== id);
      x.budget = cur.budget;
    });

  // 快速记一笔：一个输入框搞定「说明 + 金额」，带符号自动判断进出
  const [qDesc, setQDesc] = React.useState("");
  const [qAmount, setQAmount] = React.useState("");
  const [qSign, setQSign] = React.useState<-1 | 1>(-1);
  const [qCat, setQCat] = React.useState("");
  const commit = () => {
    const a = num(qAmount);
    if (!a) return;
    // 记的是「此刻这一笔」，日期就是今天；翻到别的月份看时落在那个月的一号
    const t = today();
    const day = t.slice(0, 7) === month ? t : `${month}-01`;
    addEntry(day, qDesc.trim(), String(qSign * Math.abs(a)), qCat);
    setQDesc("");
    setQAmount("");
  };

  return (
    <Paper
      day="¥"
      title={<span className="h1-text">收支记录</span>}
      en="Incomes & Expenses · 收支记录"
      tag="收支记录"
      sub="记一笔只要一行；下面所有数字都是它自己算的。"
      footerLeft={`${YEAR} · 收入 ${plain(yearIn)} · 支出 ${plain(yearOut)} · 结余 ${plain(yearIn - yearOut)}`}
      year={YEAR}
      accent="var(--c4)"
      toolbar={
        <div className="mone-months">
          <button
            className="chip plain"
            onClick={() => setYm(prevMonth(month))}
            aria-label="上个月"
          >
            ←
          </button>
          <span className="mone-ym">{month.replace("-", " / ")}</span>
          <button
            className="chip plain"
            onClick={() => setYm(nextMonth(month))}
            aria-label="下个月"
          >
            →
          </button>
        </div>
      }
    >
      {/* ① 记一笔：一行填完 */}
      <div className="mone-add">
        <input
          className="mone-q-desc"
          value={qDesc}
          onChange={(e) => setQDesc(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          placeholder="记一笔：午饭 / 打车 / 工资…"
        />
        <button
          className={"mone-sign " + (qSign < 0 ? "out" : "in")}
          onClick={() => setQSign((s) => (s === -1 ? 1 : -1))}
          title="点一下切换「支出 / 收入」"
        >
          {qSign < 0 ? "支出" : "收入"}
        </button>
        <input
          className="mone-q-amount"
          value={qAmount}
          onChange={(e) => setQAmount(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && commit()}
          placeholder="0.00"
          inputMode="decimal"
        />
        <select
          className="mone-q-cat"
          value={qCat}
          onChange={(e) => setQCat(e.target.value)}
          aria-label="分类"
        >
          <option value="">分类</option>
          {MONEY_CATS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button className="btn primary mone-q-go" onClick={commit}>
          记一笔
        </button>
      </div>

      <div className="mone-main">
        {/* ② 流水：这个月的每一笔 */}
        <section className="mone-list">
          <div className="mone-list-h">
            <span>DATE</span>
            <span>说明</span>
            <span>分类</span>
            <span>金额</span>
            <span />
          </div>
          <div className="mone-rows">
            {inMonth.length === 0 && (
              <div className="mone-empty">
                这个月还没记。上面一行填完按回车就行。
              </div>
            )}
            {inMonth.map((e) => {
              const v = num(e.amount);
              return (
                <div className="mone-row" key={e.id}>
                  <input
                    className="mone-d"
                    value={e.date}
                    onChange={(ev) => setEntry(e.id, { date: ev.target.value })}
                    placeholder={`${YEAR}-01-20`}
                  />
                  <input
                    className="mone-desc"
                    value={e.desc}
                    onChange={(ev) => setEntry(e.id, { desc: ev.target.value })}
                    placeholder="买了什么"
                  />
                  <select
                    className="mone-cat"
                    value={e.category}
                    onChange={(ev) =>
                      setEntry(e.id, { category: ev.target.value })
                    }
                  >
                    <option value="">—</option>
                    {MONEY_CATS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                  <input
                    className={"mone-a " + (v < 0 ? "out" : v > 0 ? "in" : "")}
                    value={e.amount}
                    onChange={(ev) =>
                      setEntry(e.id, { amount: ev.target.value })
                    }
                    placeholder="0"
                    inputMode="decimal"
                  />
                  <button
                    className="mone-x"
                    onClick={() => delEntry(e.id)}
                    aria-label="删掉这笔"
                  >
                    ×
                  </button>
                </div>
              );
            })}
          </div>
          <div className="mone-sum">
            <span>本月 {inMonth.length} 笔</span>
            <span>
              收入 <b className="in">{plain(income)}</b>
            </span>
            <span>
              支出 <b className="out">{plain(spend)}</b>
            </span>
            <span>
              结余 <b className={net < 0 ? "out" : "in"}>{plain(net)}</b>
            </span>
          </div>
        </section>

        {/* ③ 汇总：全自动 */}
        <aside className="mone-side">
          <div className="mone-card">
            <div className="mone-card-h">
              <b>本月结余</b>
              <span>{month.replace("-", " / ")}</span>
            </div>
            <div className={"mone-big " + (net < 0 ? "out" : "in")}>
              {plain(net)}
            </div>
            <div className="mone-kv">
              <span>进账</span>
              <b className="in">{plain(income)}</b>
            </div>
            <div className="mone-kv">
              <span>花掉</span>
              <b className="out">{plain(spend)}</b>
            </div>
          </div>

          <div className="mone-card">
            <div className="mone-card-h">
              <b>预算</b>
              <span>{budget ? `${pct}%` : "未设"}</span>
            </div>
            <input
              className="mone-budget-in"
              value={data.budget}
              onChange={(e) =>
                update((x) => {
                  const cur = normalizeMoney(x);
                  x.entries = cur.entries;
                  x.budget = e.target.value;
                })
              }
              placeholder="本月预算填这里"
              inputMode="decimal"
            />
            {budget > 0 && (
              <>
                <div className="mone-bar">
                  <i
                    className={left < 0 ? "over" : ""}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="mone-kv">
                  <span>{left < 0 ? "超了" : "还能花"}</span>
                  <b className={left < 0 ? "out" : "in"}>
                    {plain(Math.abs(left))}
                  </b>
                </div>
              </>
            )}
          </div>

          <div className="mone-card grow">
            <div className="mone-card-h">
              <b>花在哪</b>
              <span>按分类</span>
            </div>
            {cats.length === 0 && (
              <div className="mone-empty sm">
                记一笔并选上分类，这里就会自动分好。
              </div>
            )}
            {cats.slice(0, 6).map(([k, v]) => (
              <div className="mone-cat-row" key={k}>
                <span className="mone-cat-n">{k}</span>
                <div className="mone-cat-bar">
                  <i style={{ width: `${Math.round((v / catMax) * 100)}%` }} />
                </div>
                <b>{plain(v)}</b>
              </div>
            ))}
          </div>

          <div className="mone-card">
            <div className="mone-card-h">
              <b>全年</b>
              <span>每月支出</span>
            </div>
            <div className="mone-mini">
              {monthly.map((v, i) => (
                <span
                  key={i}
                  className={v ? "on" : ""}
                  title={`${i + 1} 月 ${plain(v)}`}
                >
                  <i
                    style={{
                      height: `${Math.max(4, Math.round((v / monthMax) * 100))}%`,
                    }}
                  />
                </span>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </Paper>
  );
}

const prevMonth = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};
const nextMonth = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  const d = new Date(y, m, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
};

/* ---------------- 旅行清单 ---------------- */

export function TravelPage() {
  const [d, update] = useRecord<TravelData>(travelId(), emptyTravel);

  const delRow = (k: "destinations" | "tickets" | "packing", i: number) =>
    update((y) => {
      y[k].splice(i, 1);
      // 每栏至少留一行，删空了补回来
      if (!y[k].length) y[k].push("");
    });

  const Col = ({
    title,
    en,
    rows,
    k,
  }: {
    title: string;
    en: string;
    rows: string[];
    k: "destinations" | "tickets" | "packing";
  }) => (
    <section className="lf-travel-col">
      <div className="lf-travel-h">
        <b>{title}</b>
        <span>{en}</span>
        <button
          className="lf-travel-x"
          onClick={() => update((y) => void y[k].push(""))}
          title="加一行"
          aria-label={`${title} 加一行`}
        >
          ＋
        </button>
        <button
          className="lf-travel-x"
          onClick={() => delRow(k, rows.length - 1)}
          title="删掉最后一行"
          aria-label={`${title} 删掉最后一行`}
        >
          －
        </button>
      </div>
      <div className="lf-lines grow">
        {rows.map((v, i) => (
          <div className="mins-line" key={i}>
            <In
              value={v}
              onChange={(x) => update((y) => ((y[k][i] as string) = x))}
              placeholder=""
            />
            <button
              className="mins-x"
              onClick={() => delRow(k, i)}
              title="删掉这一行"
              aria-label="删掉这一行"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </section>
  );

  return (
    <Paper
      day="T"
      title={<span className="h1-text">旅行清单</span>}
      en="Travel Plan · 旅行清单"
      tag="旅行清单"
      sub="三栏：想去哪 / 订票与攻略 / 打包清单。"
      footerLeft="旅行清单 · 出发前逐条勾"
      accent="var(--c10)"
    >
      <div className="lf lf-travel">
        <Col
          title="DESTINATIONS"
          en="目的地"
          rows={d.destinations}
          k="destinations"
        />
        <Col
          title="TICKETS & GUIDES"
          en="订票与攻略"
          rows={d.tickets}
          k="tickets"
        />
        <Col title="PACKING LIST" en="行李" rows={d.packing} k="packing" />
      </div>
    </Paper>
  );
}
