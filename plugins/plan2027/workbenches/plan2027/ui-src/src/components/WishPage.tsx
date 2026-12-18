/* 心愿清单：目录里缺的那一项。
 * 一条愿一行：空心勾 + 愿望 + 一行小注（什么时候 / 和谁 / 花多少），勾掉就算达成。
 * 条数不限，超过一屏时按 3 列排、页内仍不滚（每列各自 20 条上限，写满了会提示去下一本）。
 */
import { currentYear } from "../lib/date";
import { Paper } from "./Paper";
import { emptyWish, newWish, useRecord, WishData, wishId } from "../lib/store";
import { Flower } from "./Stickers";

export function WishPage() {
  const Y = currentYear();
  const [w, update] = useRecord<WishData>(wishId(Y), emptyWish);
  const done = w.items.filter((i) => i.done && i.text.trim()).length;
  const total = w.items.filter((i) => i.text.trim()).length;
  const pct = total ? Math.round((done / total) * 100) : 0;

  return (
    <Paper
      day="W"
      title={<span className="h1-text">心愿清单</span>}
      en={`Wish list · ${Y} 想做的事`}
      tag="心愿清单"
      sub="不必都做到；写下来说出来，就已经往前走了一步。"
      footerLeft={`心愿清单 · ${done} / ${total} 达成`}
      accent="var(--c9)"
      toolbar={
        <div style={{ display: "flex", gap: 6 }}>
          <button
            className="chip"
            onClick={() => update((x) => void x.items.push(newWish()))}
          >
            ＋ 一条
          </button>
          <a href={`#/travel`} className="chip plain">
            旅行清单 →
          </a>
        </div>
      }
    >
      <div className="ws-body">
        <div className="ws-head">
          <div className="ws-prog">
            <b>{pct}%</b>
            <span>
              达成 {done} / {total}
            </span>
          </div>
          <div className="ws-track">
            <i style={{ width: `${pct}%` }} />
          </div>
          <div className="ws-tip">
            一年里的心愿，别塞太满；三条做完，比三十条想一想更好。
          </div>
        </div>

        <div className="ws-list">
          {w.items.map((it, i) => (
            <div className={"ws-row" + (it.done ? " on" : "")} key={it.id}>
              <button
                className="ws-tick"
                onClick={() =>
                  update((x) => {
                    x.items[i].done = !x.items[i].done;
                  })
                }
                aria-label={it.done ? "取消完成" : "标记完成"}
              />
              <span className="k">{String(i + 1).padStart(2, "0")}</span>
              <input
                className="ws-t"
                value={it.text}
                placeholder="想做的事…"
                onChange={(e) =>
                  update((x) => {
                    x.items[i].text = e.target.value;
                  })
                }
              />
              <input
                className="ws-n"
                value={it.note}
                placeholder="什么时候 / 和谁"
                onChange={(e) =>
                  update((x) => {
                    x.items[i].note = e.target.value;
                  })
                }
              />
              <button
                className="ws-x"
                title="删掉这一条"
                onClick={() =>
                  update((x) => {
                    x.items.splice(i, 1);
                    if (!x.items.length) x.items.push(newWish());
                  })
                }
              >
                ×
              </button>
            </div>
          ))}
          {Array.from({ length: Math.max(0, 8 - w.items.length) }, (_, i) => (
            <div className="ws-ghost" key={"g" + i}>
              <span className="ws-tick" />
              <span className="k">
                {String(w.items.length + i + 1).padStart(2, "0")}
              </span>
            </div>
          ))}
          <button
            className="ws-add"
            onClick={() => update((x) => void x.items.push(newWish()))}
          >
            ＋ 再加一条心愿
          </button>
        </div>
        <Flower />
      </div>
    </Paper>
  );
}
