import { useEffect, useState } from "react";
import { Paper } from "./Paper";
import {
  getDB,
  getSettings,
  markAllPending,
  STORAGE_KEYS,
  updateSettings,
  useStore,
} from "../lib/store";
import { onSync, syncMode, syncNow, syncState } from "../lib/sync";
import { today } from "../lib/date";

const THEMES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const THEME_NAMES = [
  "雾蓝",
  "藕紫",
  "苔绿",
  "嫩芽",
  "黛紫",
  "藕粉",
  "陶土",
  "杏仁",
  "樱粉",
  "麦黄",
  "青瓷",
  "灰绿",
];

export function SettingsPage() {
  useStore();
  const s = getSettings();
  const [msg, setMsg] = useState("");
  const [, force] = useState(0);

  useEffect(() => {
    const off = onSync(() => force((n) => n + 1));
    return () => {
      off();
    };
  }, []);

  const st = syncState();

  const exportJSON = () => {
    const blob = new Blob(
      [JSON.stringify({ settings: getSettings(), db: getDB() }, null, 1)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const el = document.createElement("a");
    el.href = url;
    el.download = `2027-plan-${today()}.json`;
    el.click();
    URL.revokeObjectURL(url);
  };

  return (
    <Paper
      day="S"
      title={<span className="h1-text">设置</span>}
      en="Settings · 这本本子怎么长"
      tag="设置"
      sub="配色、字号、纸色、同步与备份，都在这一页。"
      month=""
      footerLeft="设置"
    >
      <div className="set-body">
        <div className="set-col">
          <div className="field">
            <span>主题色</span>
            <div className="swatches-wrap">
              <div className="swatches">
                {THEMES.map((i) => (
                  <button
                    key={i}
                    className={"swatch" + (s.theme === i - 1 ? " on" : "")}
                    style={{ background: `var(--c${i})` }}
                    onClick={() => updateSettings({ theme: i - 1 })}
                    aria-label={`主题 ${i}`}
                    title={THEME_NAMES[i - 1]}
                  />
                ))}
              </div>
              <span className="swatch-name">
                当前：{THEME_NAMES[s.theme] || THEME_NAMES[0]} · 月份色 / 打卡条
                / 目标卡 / 周末底 一起换
              </span>
            </div>
          </div>

          <div className="field">
            <span>纸色</span>
            <div className="seg">
              <button
                className={!s.dark ? "on" : ""}
                onClick={() => updateSettings({ dark: false })}
              >
                纸白
              </button>
              <button
                className={s.dark ? "on" : ""}
                onClick={() => updateSettings({ dark: true })}
              >
                夜墨
              </button>
            </div>
          </div>

          <div className="field">
            <span>字号</span>
            <div className="seg">
              {["小", "标准", "大"].map((t, i) => (
                <button
                  key={t}
                  className={s.fontScale === i ? "on" : ""}
                  onClick={() => updateSettings({ fontScale: i as 0 | 1 | 2 })}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="field">
            <span>农历与节气</span>
            <div className="seg">
              <button
                className={s.showLunar ? "on" : ""}
                onClick={() => updateSettings({ showLunar: true })}
              >
                显示
              </button>
              <button
                className={!s.showLunar ? "on" : ""}
                onClick={() => updateSettings({ showLunar: false })}
              >
                隐藏
              </button>
            </div>
          </div>

          <div className="field">
            <span>页脚鼓励语</span>
            <div className="seg">
              <button
                className={s.showQuote ? "on" : ""}
                onClick={() => updateSettings({ showQuote: true })}
              >
                显示
              </button>
              <button
                className={!s.showQuote ? "on" : ""}
                onClick={() => updateSettings({ showQuote: false })}
              >
                隐藏
              </button>
            </div>
          </div>
        </div>
        <div className="set-col">
          <div className="section">
            <h3>云同步</h3>
            {syncMode() === "workbench" ? (
              <>
                <div className={"sync " + st.state}>
                  <i className="dot" />
                  {st.state === "error"
                    ? "连接异常"
                    : `已连接应用中心 · ${st.message || "待同步"}`}
                </div>
                <div className="hint">
                  这份数据存在这台电脑的 PenguinHarness
                  里，换设备只要打开同一个「2027
                  计划本」标签页，就是同一本；不需要账号，也不用另开服务。
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    marginTop: 12,
                    flexWrap: "wrap",
                  }}
                >
                  <button className="btn" onClick={() => syncNow()}>
                    立即同步
                  </button>
                  <button
                    className="btn"
                    onClick={async () => {
                      if (
                        !confirm(
                          "清空云端记录？（本机不受影响，下次同步会重新推上去）",
                        )
                      )
                        return;
                      try {
                        const r = await fetch("../api/main/reset", {
                          method: "POST",
                        });
                        if (r.ok) markAllPending();
                        setMsg(r.ok ? "云端已清空" : "清空失败");
                      } catch {
                        setMsg("清空失败");
                      }
                    }}
                  >
                    清空云端记录
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className={"sync " + st.state}>
                  <i className="dot" />
                  本地模式 · 数据只存在这台设备上
                </div>
                <div className="hint">
                  在 PenguinHarness 里打开「2027
                  计划本」工作台时会自动连上应用中心同步；直接打开页面时，本子保存在这个浏览器的本地存储里，可以用下面的导出
                  / 导入迁移。
                </div>
              </>
            )}
            {msg ? (
              <div className="hint" style={{ marginTop: 8 }}>
                {msg}
              </div>
            ) : null}
          </div>

          <div className="section">
            <h3>数据</h3>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn" onClick={exportJSON}>
                导出全部 JSON
              </button>
              <label className="btn" style={{ cursor: "pointer" }}>
                导入 JSON
                <input
                  type="file"
                  accept="application/json"
                  style={{ display: "none" }}
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      const data = JSON.parse(await f.text());
                      const db = data.db || data;
                      localStorage.setItem(STORAGE_KEYS.db, JSON.stringify(db));
                      if (data.settings && typeof data.settings === "object") {
                        localStorage.setItem(
                          STORAGE_KEYS.settings,
                          JSON.stringify(data.settings),
                        );
                      }
                      localStorage.removeItem(STORAGE_KEYS.pending);
                      location.reload();
                    } catch {
                      alert("这个文件读不出来");
                    }
                  }}
                />
              </label>
              <button
                className="btn"
                onClick={() => {
                  if (confirm("清空本机所有记录？云端的不会被删。")) {
                    localStorage.removeItem(STORAGE_KEYS.db);
                    localStorage.removeItem(STORAGE_KEYS.pending);
                    location.reload();
                  }
                }}
              >
                清空本机数据
              </button>
            </div>
            <div className="hint">
              建议每周导出一次备份；同步只负责多设备对齐，不是备份。
            </div>
          </div>
        </div>
      </div>
    </Paper>
  );
}
