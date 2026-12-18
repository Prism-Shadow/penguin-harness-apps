/* 主题调色板
 * 12 张低饱和色卡（莫兰迪），选第 t 个主题时，整套配色从这一张开始循环取用：
 *   12 个月份色、HWPL 四条、目标卡六色、目录分组点、accent、周末底 全部一起换。
 *
 * 为什么不按色相旋转：旋转会把某些月份推到鲜艳的蓝紫区，那些颜色一出现，
 * 整本的低饱和气质就破了。循环移位保证任何主题下用的都还是这 12 个调好的色。
 */

export const THEME_ANCHORS = [
  "#a8bedc", // 1 雾蓝
  "#c9b8dc", // 2 藕紫
  "#b3c7ad", // 3 苔绿
  "#c3d2a8", // 4 嫩芽
  "#8e8bb0", // 5 黛紫
  "#f2b3b0", // 6 藕粉
  "#d5a177", // 7 陶土
  "#f0c9a8", // 8 杏仁
  "#e7c3c8", // 9 樱粉
  "#f3dfa8", // 10 麦黄
  "#a9c8c8", // 11 青瓷
  "#9fb8a8", // 12 灰绿
];

export const THEME_NAMES = [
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

/** 已配色（OKLCH），用来在深色底上统一压明度 */
type Lch = { l: number; c: number; h: number };

const srgbToLinear = (v: number) =>
  v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
const linearToSrgb = (v: number) =>
  v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const norm = (h: number) => ((h % 360) + 360) % 360;

function hexToLch(hex: string): Lch {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = srgbToLinear(((n >> 16) & 255) / 255);
  const g = srgbToLinear(((n >> 8) & 255) / 255);
  const b = srgbToLinear((n & 255) / 255);

  const l_ = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m_ = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s_ = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l_ + 0.793617785 * m_ - 0.0040720468 * s_;
  const A = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_;
  const B = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_;

  return {
    l: L,
    c: Math.sqrt(A * A + B * B),
    h: norm((Math.atan2(B, A) * 180) / Math.PI),
  };
}

function lchToHex({ l, c, h }: Lch): string {
  const rad = (h * Math.PI) / 180;
  const A = c * Math.cos(rad);
  const B = c * Math.sin(rad);

  const l_ = l + 0.3963377774 * A + 0.2158037573 * B;
  const m_ = l - 0.1055613458 * A - 0.0638541728 * B;
  const s_ = l - 0.0894841775 * A - 1.291485548 * B;

  const L = l_ * l_ * l_;
  const M = m_ * m_ * m_;
  const S = s_ * s_ * s_;

  const r = 4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S;
  const g = -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S;
  const b = -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S;

  const to255 = (v: number) => Math.round(clamp01(linearToSrgb(v)) * 255);
  return (
    "#" +
    [to255(r), to255(g), to255(b)]
      .map((v) => v.toString(16).padStart(2, "0"))
      .join("")
  );
}

const BASE = THEME_ANCHORS.map(hexToLch);

/**
 * 取色卡里的某一张。
 * 深色底不是简单反色：明度压到能和白字拉开距离，饱和再收一点，纸黑了才不会刺眼。
 */
function card(i: number, dark: boolean): string {
  const b = BASE[((i % 12) + 12) % 12];
  if (!dark) return THEME_ANCHORS[((i % 12) + 12) % 12];
  return lchToHex({
    l: Math.max(0.36, Math.min(0.6, b.l * 0.7)),
    c: b.c * 0.86,
    h: b.h,
  });
}

/** 需要「实心底 + 白字」的地方（当前月胶囊、强调按钮）用同色更深一档 */
function inkOf(i: number, dark: boolean): string {
  const b = BASE[((i % 12) + 12) % 12];
  return dark
    ? lchToHex({ l: Math.min(0.8, b.l * 0.8 + 0.16), c: b.c * 1.05, h: b.h })
    : lchToHex({
        l: Math.max(0.44, b.l - 0.27),
        c: Math.min(0.15, b.c * 1.45),
        h: b.h,
      });
}

/* 各语义色相对主题色的色卡偏移，保证彼此拉开又不撞色 */
const HWPL_SHIFT = [0, 4, 8, 10];
const GOAL_SHIFT = [0, 2, 4, 6, 8, 10];
const GROUP_SHIFT = [0, 2, 8];

/** 生成整套 CSS 变量 */
export function paletteFor(
  theme: number,
  dark: boolean,
): Record<string, string> {
  const t = Math.max(0, Math.min(11, Math.round(theme) || 0));
  const out: Record<string, string> = {};

  for (let i = 0; i < 12; i++) out[`--c${i + 1}`] = card(t + i, dark);

  out["--accent"] = out["--c1"];
  out["--accent-ink"] = inkOf(t, dark);

  HWPL_SHIFT.forEach((d, i) => (out[`--hwpl-${i + 1}`] = card(t + d, dark)));
  GOAL_SHIFT.forEach((d, i) => (out[`--goal-${i + 1}`] = card(t + d, dark)));
  GROUP_SHIFT.forEach((d, i) => (out[`--group-${i + 1}`] = card(t + d, dark)));

  return out;
}
