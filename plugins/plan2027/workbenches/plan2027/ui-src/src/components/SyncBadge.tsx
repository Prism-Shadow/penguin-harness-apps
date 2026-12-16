import { useEffect, useState } from "react";
import { onSync, syncMode, syncNow, syncState } from "../lib/sync";

export function SyncBadge() {
  const [, force] = useState(0);
  useEffect(() => {
    const off = onSync(() => force((n) => n + 1));
    return () => {
      off();
    };
  }, []);
  const { state, message } = syncState();
  const wb = syncMode() === "workbench";
  const label = !wb
    ? "本地模式"
    : state === "syncing"
      ? "同步中…"
      : state === "error"
        ? "应用中心连接异常"
        : message || "应用中心";
  return (
    <div
      className={"sync " + (wb ? state : "")}
      title={
        wb
          ? "数据通过这台电脑的 PenguinHarness 同步"
          : "数据只存在这台设备的浏览器里"
      }
      onClick={() => wb && syncNow()}
      style={{ cursor: wb ? "pointer" : "default" }}
    >
      <i className="dot" />
      <span>{label}</span>
    </div>
  );
}
