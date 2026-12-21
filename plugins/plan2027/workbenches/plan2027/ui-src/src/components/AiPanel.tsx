/* AI 对话框：右下角一颗悬浮球，点开拉出一张可对话的纸窗；
 * AI 回的话能直接落笔（记账 / 加待办），每条都带撤销。
 */
import { useEffect, useRef, useState } from "react";
import { aiAsk, aiReady, aiWait, onOpenAi } from "../lib/ai";
import { applyActions, Applied, parseReply } from "../lib/actions";
import { today } from "../lib/date";

type Msg =
  | { role: "me"; text: string }
  | { role: "ai"; text: string; busy?: boolean; done?: Applied[] }
  | { role: "note"; text: string };

/** 每页给 AI 的一点上下文：只放这一页在干嘛 */
const CTX: Record<string, string> = {
  day: "日计划页（今天要做的事）",
  week: "周计划页（经典八分格）",
  month: "月计划页",
  year: "全年年历",
  goal: "年度目标页",
  habit: "打卡页",
  money: "收支记录（流水账）",
  books: "阅读清单",
  movies: "观影清单",
  notes: "工作笔记",
  minutes: "会议纪要",
  travel: "旅行清单",
  index: "目录页",
};

const PRESETS = [
  "早饭吃了 5 块",
  "打车 18，记一下",
  "今天最该做的三件小事",
  "帮我想 3 个小目标",
];

export function AiPanel({ route }: { route: string }) {
  const [open, setOpen] = useState(false);
  const [ok, setOk] = useState(true);
  const [q, setQ] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    aiReady().then(setOk);
    return onOpenAi(() => setOpen(true));
  }, []);

  // 新消息来了滚到底
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs, busy]);

  const ask = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    setQ("");
    setBusy(true);
    setMsgs((m) => [
      ...m,
      { role: "me", text: t },
      { role: "ai", text: "", busy: true },
    ]);
    try {
      const sid = await aiAsk(t, CTX[route] || "", today());
      const raw = await aiWait(sid);
      const { say, actions } = parseReply(raw);
      const done = actions.length ? applyActions(actions) : [];
      setMsgs((m) => {
        const next = [...m];
        const last = next[next.length - 1];
        if (last && last.role === "ai")
          next[next.length - 1] = {
            role: "ai",
            text: say || (done.length ? "记好了。" : ""),
            done,
          };
        return next;
      });
      if (actions.length && !done.length)
        setMsgs((m) => [
          ...m,
          {
            role: "note",
            text: "那条没记上（金额或内容没读出来），再说一次试试。",
          },
        ]);
    } catch (e: any) {
      setMsgs((m) => {
        const next = [...m];
        const last = next[next.length - 1];
        if (last && last.role === "ai")
          next[next.length - 1] = { role: "ai", text: String(e?.message || e) };
        return next;
      });
    } finally {
      setBusy(false);
    }
  };

  /* ---------- 收起状态：一颗悬浮球 ---------- */
  if (!open) {
    return (
      <button
        className={"ai-fab" + (ok ? "" : " off")}
        onClick={() => setOpen(true)}
        title="让 AI 帮你办事"
      >
        <span className="ai-fab-dot" />
        AI
      </button>
    );
  }

  /* ---------- 展开状态：对话框 ---------- */
  return (
    <div className="ai-dlg" role="dialog" aria-label="AI 助手">
      <header className="ai-dlg-h">
        <span className="ai-ava">AI</span>
        <div className="ai-who">
          <b>本子助手</b>
          <small>能替你记账、加待办</small>
        </div>
        <button
          className="ai-dlg-x"
          onClick={() => setOpen(false)}
          aria-label="收起"
        >
          ✕
        </button>
      </header>

      {!ok && (
        <div className="ai-warn">
          没连上应用中心的后端，AI 用不了。在「2027
          计划本」标签页里打开这一页就行。
        </div>
      )}

      <div className="ai-list" ref={listRef}>
        {msgs.length === 0 && (
          <div className="ai-hello">
            <p>跟我说句话就行，我能直接帮你把事情记到本子上。</p>
            <p className="ai-eg">
              比如：早饭吃了 5 块 · 打车 18 · 明天要交的稿子
            </p>
          </div>
        )}
        {msgs.map((m, i) =>
          m.role === "me" ? (
            <div className="ai-b me" key={i}>
              {m.text}
            </div>
          ) : m.role === "note" ? (
            <div className="ai-b note" key={i}>
              {m.text}
            </div>
          ) : (
            <div className="ai-t" key={i}>
              {m.busy && !m.text ? (
                <div className="ai-b ai thinking">
                  <i />
                  <i />
                  <i />
                </div>
              ) : (
                <div className="ai-b ai">{m.text}</div>
              )}
              {m.done?.map((d, k) => (
                <div className="ai-did" key={k}>
                  <span>{d.label}</span>
                  <button
                    onClick={() => {
                      d.undo();
                      setMsgs((mm) => [
                        ...mm,
                        { role: "note", text: "已撤销：" + d.label },
                      ]);
                    }}
                  >
                    撤销
                  </button>
                </div>
              ))}
            </div>
          ),
        )}
      </div>

      {msgs.length === 0 && (
        <div className="ai-chips">
          {PRESETS.map((p) => (
            <button
              key={p}
              className="ai-chip"
              onClick={() => ask(p)}
              disabled={busy || !ok}
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <div className="ai-compose">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && ask(q)}
          placeholder="说一句，我来记"
          disabled={busy || !ok}
        />
        <button
          className="ai-send"
          onClick={() => ask(q)}
          disabled={busy || !ok || !q.trim()}
          aria-label="发送"
        >
          ↑
        </button>
      </div>
    </div>
  );
}
