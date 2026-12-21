/* AI 要能真的替你把事办了：它回一段话 + 一个 actions 列表，
 * 这里负责把 actions 落到本子上（记账、加待办），并给一个「撤销」。
 */
import { today } from "./date";
import { dayId, emptyDay, get, moneyId, set, uid } from "./store";

export type AiAction =
  | {
      type: "money.add";
      date?: string;
      desc: string;
      amount: number | string;
      category?: string;
    }
  | { type: "todo.add"; date?: string; text: string };

export type Applied = {
  id: string;
  action: AiAction;
  label: string;
  undo: () => void;
};

const num = (s: unknown) => {
  const n = Number(String(s ?? "").replace(/[^\d.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
};
const plain = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

/* ---------- 账本：和 MoneyPage 用的是同一条记录 ---------- */

export type MoneyRow = {
  id: string;
  date: string;
  desc: string;
  amount: string;
  category: string;
};

/** 读出来统一成流水（老数据 incomes/expenses 也认） */
export function readMoney(): { entries: MoneyRow[]; budget: string } {
  const raw: any = get<any>(moneyId(), () => ({ entries: [], budget: "" }));
  if (!raw) return { entries: [], budget: "" };
  if (Array.isArray(raw.entries))
    return { entries: raw.entries, budget: String(raw.budget ?? "") };
  const out: MoneyRow[] = [];
  const push = (rows: any[], sign: number) => {
    for (const r of rows || []) {
      const a = num(r?.amount);
      if (!a && !String(r?.desc || "").trim()) continue;
      out.push({
        id: r?.id || uid(),
        date: /^\d{4}-\d{2}/.test(String(r?.month))
          ? String(r.month)
          : `${today().slice(0, 4)}-${String(r?.month || "01").padStart(2, "0")}-01`,
        desc: String(r?.desc || ""),
        amount: String(sign * Math.abs(a)),
        category: "",
      });
    }
  };
  push(raw.incomes, 1);
  push(raw.expenses, -1);
  return { entries: out, budget: String(raw?.budget?.budget ?? "") };
}

const writeMoney = (entries: MoneyRow[], budget: string) =>
  set(moneyId(), { entries, budget });

/** 存一条流水，返回可撤销的句柄 */
function moneyAdd(a: Extract<AiAction, { type: "money.add" }>): Applied | null {
  const amount = num(a.amount);
  if (!amount) return null;
  const { entries, budget } = readMoney();
  const row: MoneyRow = {
    id: uid(),
    date: (a.date || today()).slice(0, 10),
    desc: String(a.desc || "").trim() || (amount < 0 ? "一笔支出" : "一笔收入"),
    amount: String(amount),
    category: String(a.category || "").trim(),
  };
  writeMoney([row, ...entries], budget);
  const sign = amount < 0 ? "−" : "+";
  return {
    id: row.id,
    action: a,
    label: `已记账：${row.date.slice(5)} ${row.desc} ${sign}${plain(Math.abs(amount))}${row.category ? " · " + row.category : ""}`,
    undo: () => {
      const cur = readMoney();
      writeMoney(
        cur.entries.filter((e) => e.id !== row.id),
        cur.budget,
      );
    },
  };
}

/** 存一条待办，写到那一天 */
function todoAdd(a: Extract<AiAction, { type: "todo.add" }>): Applied | null {
  const text = String(a.text || "").trim();
  if (!text) return null;
  const date = (a.date || today()).slice(0, 10);
  const d = get<any>(dayId(date), emptyDay);
  const next = JSON.parse(JSON.stringify(d));
  const item = { id: uid(), text };
  next.todo = [...(next.todo || []), item];
  set(dayId(date), next);
  return {
    id: item.id,
    action: a,
    label: `已加到 ${date.slice(5)} 的待办：${text}`,
    undo: () => {
      const cur = get<any>(dayId(date), emptyDay);
      const nx = JSON.parse(JSON.stringify(cur));
      nx.todo = (nx.todo || []).filter((t: any) => t.id !== item.id);
      set(dayId(date), nx);
    },
  };
}

/** 把这批动作落到本子上；返回成功的那几条（每条都能撤销） */
export function applyActions(list: AiAction[]): Applied[] {
  const done: Applied[] = [];
  for (const a of list) {
    try {
      const r =
        a.type === "money.add"
          ? moneyAdd(a)
          : a.type === "todo.add"
            ? todoAdd(a)
            : null;
      if (r) done.push(r);
    } catch {
      /* 一条失败不影响其它 */
    }
  }
  return done;
}

/** 从 AI 的回答里把 ```json {actions:[...]} ``` 抠出来 */
export function parseReply(text: string): { say: string; actions: AiAction[] } {
  let actions: AiAction[] = [];
  let say = text.trim();

  const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(say);
  const tryParse = (s: string) => {
    try {
      const j = JSON.parse(s);
      const arr = Array.isArray(j) ? j : j?.actions;
      if (Array.isArray(arr)) {
        actions = arr.filter((x: any) => x && typeof x.type === "string");
        return true;
      }
    } catch {
      /* 不是合法 JSON */
    }
    return false;
  };

  if (fence && tryParse(fence[1])) {
    say = say.replace(fence[0], "").trim();
  } else {
    // 没有围栏时，找最后一段带 "actions" 的 {...}
    const i = say.lastIndexOf('{"actions"');
    if (i >= 0) {
      const j = say.indexOf("}", say.lastIndexOf("]"));
      const tail = j > 0 ? say.slice(i, j + 1) : "";
      if (tail && tryParse(tail)) say = say.slice(0, i).trim();
    }
  }
  return { say, actions };
}
