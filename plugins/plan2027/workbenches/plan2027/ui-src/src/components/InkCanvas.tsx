import { useEffect, useRef, useState } from "react";
import { getSettings, InkData, set, Stroke, useRecord } from "../lib/store";

const COLORS = [
  "#2f2a26",
  "#a8bedc",
  "#c3d2a8",
  "#f2b3b0",
  "#d5a177",
  "#8e8bb0",
];

export function InkCanvas({
  pageId,
  onClose,
}: {
  pageId: string;
  onClose?: () => void;
}) {
  const [ink, update] = useRecord<InkData>(pageId, () => ({ strokes: [] }));
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cur = useRef<Stroke | null>(null);
  const size = useRef({ w: 0, h: 0 });
  const [color, setColor] = useState(
    COLORS[getSettings().penColor % COLORS.length] || COLORS[0],
  );
  const [tool, setTool] = useState<"pen" | "marker" | "eraser">("pen");

  const draw = () => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const { w, h } = size.current;
    ctx.clearRect(0, 0, w, h);
    const all = cur.current ? [...ink.strokes, cur.current] : ink.strokes;
    for (const s of all) {
      if (!s.pts.length) continue;
      ctx.beginPath();
      ctx.globalCompositeOperation =
        s.tool === "marker" ? "multiply" : "source-over";
      ctx.globalAlpha = s.tool === "marker" ? 0.35 : 1;
      ctx.strokeStyle = s.tool === "eraser" ? "#fff" : s.color;
      ctx.lineWidth = Math.max(1, s.width * w * (s.tool === "marker" ? 4 : 1));
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      const pts = s.pts;
      if (pts.length === 1) {
        ctx.arc(
          pts[0][0] * w,
          pts[0][1] * h,
          ctx.lineWidth / 2,
          0,
          Math.PI * 2,
        );
        ctx.fillStyle = ctx.strokeStyle as string;
        ctx.fill();
        continue;
      }
      ctx.moveTo(pts[0][0] * w, pts[0][1] * h);
      for (let i = 1; i < pts.length - 1; i++) {
        const xc = ((pts[i][0] + pts[i + 1][0]) / 2) * w;
        const yc = ((pts[i][1] + pts[i + 1][1]) / 2) * h;
        ctx.quadraticCurveTo(pts[i][0] * w, pts[i][1] * h, xc, yc);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last[0] * w, last[1] * h);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
  };

  const fit = () => {
    const wrap = wrapRef.current;
    const cv = canvasRef.current;
    if (!wrap || !cv) return;
    const r = wrap.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    size.current = { w: r.width, h: r.height };
    cv.width = Math.round(r.width * dpr);
    cv.height = Math.round(r.height * dpr);
    cv.style.width = `${r.width}px`;
    cv.style.height = `${r.height}px`;
    const ctx = cv.getContext("2d");
    ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw();
  };

  useEffect(() => {
    fit();
    const ro = new ResizeObserver(() => fit());
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(draw, [ink]);

  const pos = (e: PointerEvent | React.PointerEvent) => {
    const cv = canvasRef.current!;
    const r = cv.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    const p = (e as PointerEvent).pressure;
    return [
      Math.min(1, Math.max(0, x)),
      Math.min(1, Math.max(0, y)),
      p > 0 && p < 1 ? p : 0.6,
    ];
  };

  const hit = (x: number, y: number) => {
    const { w, h } = size.current;
    return ink.strokes.filter(
      (s) =>
        s.tool !== "eraser" &&
        s.pts.some((p) => Math.hypot((p[0] - x) * w, (p[1] - y) * h) < 14),
    );
  };

  return (
    <div
      ref={wrapRef}
      className="ink-wrap on"
      style={{ position: "absolute", inset: 0, zIndex: 8 }}
      onPointerDown={(e) => {
        if (e.button !== 0) return;
        // 「点工具条没反应」的真凶：pointerdown 冒泡到这里就 setPointerCapture，
        // 后续 pointerup 全被 canvas 收走，按钮的 click 永远不触发。
        if ((e.target as HTMLElement)?.closest?.(".ink-bar")) return;
        const cv = canvasRef.current!;
        cv.setPointerCapture(e.pointerId);
        const [x, y] = pos(e);
        if (tool === "eraser") {
          const victims = hit(x, y);
          if (victims.length)
            update(
              (d) =>
                (d.strokes = d.strokes.filter((s) => !victims.includes(s))),
            );
          return;
        }
        cur.current = { tool, color, width: 0.004, pts: [[x, y]] };
        draw();
      }}
      onPointerMove={(e) => {
        if (!cur.current) return;
        const [x, y, p] = pos(e);
        cur.current.pts.push([x, y, p]);
        draw();
      }}
      onPointerUp={() => {
        if (!cur.current) return;
        const s = cur.current;
        cur.current = null;
        update((d) => d.strokes.push(s));
      }}
      onPointerLeave={() => {
        if (cur.current) {
          const s = cur.current;
          cur.current = null;
          update((d) => d.strokes.push(s));
        }
      }}
    >
      <canvas
        ref={canvasRef}
        style={{
          touchAction: "none",
          display: "block",
          width: "100%",
          height: "100%",
        }}
      />
      <div
        className="ink-bar"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
      >
        {(["pen", "marker", "eraser"] as const).map((t) => (
          <button
            key={t}
            className={"ink-t" + (tool === t ? " on" : "")}
            onClick={() => setTool(t)}
          >
            {t === "pen" ? "笔" : t === "marker" ? "荧光" : "擦"}
          </button>
        ))}
        <span className="ink-sep" />
        {COLORS.map((c) => (
          <button
            key={c}
            className={"ink-c" + (color === c ? " on" : "")}
            onClick={() => {
              setColor(c);
              setTool((t) => (t === "eraser" ? "pen" : t));
            }}
            aria-label={`颜色 ${c}`}
            style={{ background: c }}
          />
        ))}
        <span className="ink-sep" />
        <button
          className="ink-t"
          onClick={() => update((d) => (d.strokes = d.strokes.slice(0, -1)))}
          title="撤销上一笔"
        >
          撤销
        </button>
        <button
          className="ink-t"
          onClick={() => update((d) => (d.strokes = []))}
          title="清空本页笔迹"
        >
          清空
        </button>
        <span className="ink-sep" />
        <button
          className="ink-t done"
          onClick={() => onClose?.()}
          title="退出书写，回到页面"
        >
          完成 ✕
        </button>
      </div>
    </div>
  );
}
