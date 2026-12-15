// The 粑猪游戏厅 (BAZHU ARCADE) works packaged as PenguinHarness plugins, one plugin per work.
//
// Each entry names the work on play.gros-michel.com (`kind` and `id`) and what PenguinHarness
// shows for it. The prompts, model, times and source digest are not repeated here: build.mjs reads
// them from the plugin's own `original/meta.json`, which import.mjs copied from the download.
//
// - `pointerLock`: the work locks the mouse (a first-person game), so the workbench tab asks the
//   host for pointer lock.
// - `genre`: set for the first-person shooters whose prompt names an existing game. Their notice
//   says they are not affiliated with it. Titles, descriptions and icons name no franchise.
// - `three`: the Three.js build the original bundles, and the copyright line of the MIT notice
//   inside it, reproduced in NOTICE.md.
// - `language`: the language of the original's own interface, which is never translated.

export const author = "白龙娘";
export const site = {
  zh: "粑猪游戏厅",
  en: "BAZHU ARCADE",
  url: "https://play.gros-michel.com/",
};
export const issues =
  "https://github.com/Prism-Shadow/penguin-harness-apps/issues";

const three180 = {
  revision: "180",
  copyright: "Copyright © 2010-2025 three.js authors",
};
const three160 = {
  revision: "160",
  copyright: "Copyright © 2010-2023 three.js authors",
};

/** The rounded tile every icon is clipped to. */
const tile = (slug, fill, body) =>
  `<defs><clipPath id="${slug}-tile"><rect width="64" height="64" rx="13"/></clipPath></defs>` +
  `<g clip-path="url(#${slug}-tile)"><rect width="64" height="64" fill="${fill}"/>${body}</g>`;

/**
 * Each work has two drawings of the same subject, taken from the running work: its protagonist or
 * its scene as it appears there. `icon` is the full-colour artwork in the work's own palette,
 * shown in the workbench header; the build also writes it without its rounded corners as the
 * plugin's `colorIcon`, which a host that knows the field draws filling the App Center tile, the
 * sidebar mark and the plugin-market card. `mark` is a 24-unit silhouette in `currentColor` only,
 * its tones made with opacity: the plugin's `icon`, drawn as a white mark on a tile whose colour
 * the host picks from the app's id where it draws no colour icon (an older host), and as the bare
 * glyph in docks and launchers.
 */
/**
 * The versions every plugin shares while the collection changes as one; an entry that changes on
 * its own gets its own versions.
 */
const first = { version: "0.1.0-rc.3", workbenchVersion: "2026.12.15.2" };

export const works = [
  {
    slug: "bazhu-dustfall",
    ...first,
    kind: "games",
    id: "481edf10d2ca66a6",
    name: "Dustfall · Desert FPS",
    zh: "赤砂风暴 · 沙漠射击",
    description:
      "A first-person shooter in a burning desert port: link the beacons and get out within five minutes. By 白龙娘 on 粑猪游戏厅, made with GPT-6.3 Astra. Runs offline.",
    descriptionZh:
      "在燃烧的沙漠港口里作战的第一人称射击游戏，五分钟内接通信标并撤离。白龙娘发布于粑猪游戏厅，由 GPT-6.3 Astra 生成，离线运行。",
    controls:
      "Click the game to lock the mouse. WASD to move, mouse to aim and shoot, Shift to sprint, Space to jump, Esc to pause.",
    controlsZh:
      "点击画面锁定鼠标。WASD 移动，鼠标瞄准射击，Shift 冲刺，空格跳跃，Esc 暂停。",
    pointerLock: true,
    genre: true,
    three: null,
    language: "zh",
    mark: '<g fill="currentColor" stroke="none"><circle cx="17.6" cy="6.4" r="3.6" opacity=".4"/><rect x="2.4" y="4.4" width="15.4" height="1.6" rx=".8"/><rect x="9.3" y="5.4" width="1.7" height="2.9"/><path fill-rule="evenodd" d="M3.4 12.3c0-2.4 2-4.3 4.5-4.3h5.4c2.1 0 3.6 1.5 3.6 3.4v1.4c0 1-.8 1.8-1.8 1.8H5.2c-1 0-1.8-.8-1.8-1.8zm2.4-1.4c0-.8.6-1.4 1.4-1.4h2v2.8H7.2c-.8 0-1.4-.6-1.4-1.4z"/><path d="M5.8 10.9c0-.8.6-1.4 1.4-1.4h2v2.8H7.2c-.8 0-1.4-.6-1.4-1.4z" opacity=".4"/><path d="M15.8 9.7 21.6 8.2v2l-5.6 2.7z"/><rect x="20.7" y="5.8" width="1.5" height="5.6" rx=".75"/><rect x="7.2" y="14.2" width="1.2" height="1.9"/><rect x="12.6" y="14.2" width="1.2" height="1.9"/><rect x="5" y="15.6" width="11.2" height="1.3" rx=".65"/><path d="M2 21.6c3-2.3 6.4-2.5 9.8-.9 3.3 1.5 6.8 1.1 10.2-1.3V22H2z" opacity=".45"/></g>',
    icon: tile(
      "bazhu-dustfall",
      "#e9a05f",
      '<defs><linearGradient id="df-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6c27e"/><stop offset="1" stop-color="#d9783f"/></linearGradient></defs><rect width="64" height="64" fill="url(#df-sky)"/><circle cx="47" cy="17" r="11" fill="#fbd9a0" opacity=".55"/><circle cx="47" cy="17" r="6.5" fill="#fff1cf"/><path d="M2 46c4-9 9-14 15-16-3 4-4 8-3 12z" fill="#6e4636" opacity=".45"/><path d="M0 50h64v14H0z" fill="#9c4a2a"/><path d="M5 44h14v8H5z" fill="#c8572c"/><path d="M5 44h14v2H5z" fill="#e2774a"/><path d="M19 46h13v6H19z" fill="#3d6f90"/><path d="M19 46h13v1.6H19z" fill="#5a8fb0"/><path d="M42 47h16v5H42z" fill="#d9a441"/><path d="M8 20h33" stroke="#262b33" stroke-width="2" stroke-linecap="round"/><path d="M23.5 21h2.4v3.4h-2.4z" fill="#262b33"/><path d="M12 31.5c0-4.4 3.7-8 8.2-8h9.6c4 0 6.8 2.7 6.8 6.2v2.6c0 1.9-1.5 3.4-3.4 3.4H15.4c-1.9 0-3.4-1.5-3.4-3.4z" fill="#3a424d"/><path d="M12.4 28.6c1-3 3.9-5.1 7.8-5.1h9.6c3 0 5.3 1.5 6.3 3.8z" fill="#56606d"/><path d="M15 28.8c0-1.6 1.2-2.8 2.8-2.8h4v5.2h-4c-1.6 0-2.8-1.1-2.8-2.4z" fill="#9fd0ea"/><path d="m35.6 27 15-4.4v4l-14.6 6z" fill="#3a424d"/><rect x="49.6" y="18.5" width="3" height="12" rx="1.5" fill="#262b33"/><path d="M17 38.6h18" stroke="#262b33" stroke-width="2" stroke-linecap="round"/><path d="M20 35.6v3M31 35.6v3" stroke="#262b33" stroke-width="2"/><circle cx="33" cy="33.4" r="1.6" fill="#ff4a3a"/>',
    ),
  },
  {
    slug: "bazhu-cloud-voyage",
    ...first,
    kind: "games",
    id: "6ef1354f18e7e0f0",
    name: "Cloud Voyage · Fly a Dragon",
    zh: "云海飞行 · 操控小白龙",
    description:
      "Glide a small white dragon over a sunset sea of clouds, through rings and a thunderstorm, to fly beside a giant whale. By 白龙娘 on 粑猪游戏厅, made with GPT-6.3 Astra. Runs offline.",
    descriptionZh:
      "操控小白龙掠过夕阳云海，穿过光环与雷雨云，与巨鲸并行。白龙娘发布于粑猪游戏厅，由 GPT-6.3 Astra 生成，离线运行。",
    controls:
      "Enter to take off. W to climb, S to dive, A/D to turn, Shift to speed up, R to retry, M to mute.",
    controlsZh:
      "回车起飞。W 拉升，S 俯冲，A/D 转向，Shift 疾飞，R 重试，M 静音。",
    pointerLock: false,
    genre: false,
    three: null,
    language: "zh",
    mark: '<g fill="currentColor" stroke="none"><path d="M2 22v-1.2a2.3 2.3 0 0 1 3.7-1.9 3 3 0 0 1 5.6-.7 2.6 2.6 0 0 1 4.7.6 2.4 2.4 0 0 1 4.2 1.4l-.2 1.8z" opacity=".45"/><path d="M10.8 9.4 2 7.6c.4 1.1 1 1.8 1.8 2.2l-.8 1.3c.9.1 1.8 0 2.5-.3l-.3 1.5c.9-.2 1.8-.6 2.4-1.2l.2 1.4c.9-.6 1.5-1.3 1.9-2.2z"/><path d="M13.2 9.4 22 7.6c-.4 1.1-1 1.8-1.8 2.2l.8 1.3c-.9.1-1.8 0-2.5-.3l.3 1.5c-.9-.2-1.8-.6-2.4-1.2l-.2 1.4c-.9-.6-1.5-1.3-1.9-2.2z"/><ellipse cx="12" cy="10.6" rx="2" ry="3.8"/><ellipse cx="12" cy="5.6" rx="1.6" ry="1.5"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.1" d="m11.1 4.6-1.2-2.2M12.9 4.6l1.2-2.2"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" d="M12 14.2c.2 2-.8 3.4-2.8 4.2"/></g>',
    icon: tile(
      "bazhu-cloud-voyage",
      "#c9a2c2",
      '<defs><linearGradient id="cv-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a993c8"/><stop offset="1" stop-color="#f7c9a6"/></linearGradient></defs><rect width="64" height="64" fill="url(#cv-sky)"/><circle cx="18" cy="22" r="11" fill="#ffe8c8" opacity=".5"/><circle cx="18" cy="22" r="6" fill="#fff6e4"/><path d="M36 12c5-3.4 12-4 18-1.4 2.4 1 2.8 2.8.8 3.8-6 2.8-13 2.4-18.4-.4-.8-.4-.8-1.4-.4-2z" fill="#a8d9f6" opacity=".85"/><path d="M53 11l5-3-.8 4z" fill="#a8d9f6" opacity=".85"/><path d="M0 50c4-4 9-4 12-1 3-4 10-5 14-1 4-4 11-4 14 0 4-3 10-3 13 1 4-2 8-2 11 0v15H0z" fill="#fff6ee"/><path d="M0 57c6-2 12-2 18 0s14 2 20 0 16-2 26 0v7H0z" fill="#f1d4cf"/><path d="M28.6 26.6 4 21.6c1 2.8 2.8 4.6 4.8 5.6l-2 3.2c2.4.4 4.8 0 6.6-.8l-.8 3.8c2.4-.4 4.8-1.4 6.4-3l.6 3.6c2.2-1.4 4-3.2 5-5.6z" fill="#fdfdff"/><path d="M35.4 26.6 60 21.6c-1 2.8-2.8 4.6-4.8 5.6l2 3.2c-2.4.4-4.8 0-6.6-.8l.8 3.8c-2.4-.4-4.8-1.4-6.4-3l-.6 3.6c-2.2-1.4-4-3.2-5-5.6z" fill="#fdfdff"/><path d="M8.8 27.2c3.6 1 8 1.2 12 .6M55.2 27.2c-3.6 1-8 1.2-12 .6" stroke="#c9d6ea" stroke-width="1.2" fill="none" stroke-linecap="round"/><path d="M32 40c.6 5-1.6 8.6-6.4 10.8" stroke="#fdfdff" stroke-width="3.6" stroke-linecap="round" fill="none"/><path d="M25.6 50.8c-2 .2-3.8 1.2-4.8 3 2 .4 4 0 5.6-1.4z" fill="#5fb4c9"/><ellipse cx="32" cy="30.4" rx="5.2" ry="10" fill="#fdfdff"/><path d="M32 22v16" stroke="#5fb4c9" stroke-width="1.6" stroke-linecap="round" opacity=".85"/><path d="M27.4 28.6h9.2" stroke="#e5b54a" stroke-width="1.4"/><ellipse cx="32" cy="17.4" rx="4" ry="3.6" fill="#fdfdff"/><path d="m29.6 15-3-5.4M34.4 15l3-5.4M28.4 12.6l-2.4-.4M35.6 12.6l2.4-.4" stroke="#e5b54a" stroke-width="2" stroke-linecap="round"/>',
    ),
  },
  {
    slug: "bazhu-banana-yard",
    ...first,
    kind: "games",
    id: "7c9748ca8cf88abd",
    name: "Banana Yard · Rat Defense",
    zh: "蕉园保卫战 · 龙战鼠群",
    description:
      "Guard four banana plants in a courtyard until dawn as a little white dragon, with level-ups and a rat king at the end. By 白龙娘 on 粑猪游戏厅, made with GPT-6.3 Astra. Runs offline.",
    descriptionZh:
      "扮演小白龙守住小院里的四株香蕉直到天亮，升级变强，最后迎战鼠王。白龙娘发布于粑猪游戏厅，由 GPT-6.3 Astra 生成，离线运行。",
    controls:
      "Enter to start. WASD or the arrow keys to move, Space to dash, P to pause.",
    controlsZh: "回车开始。WASD 或方向键移动，空格冲刺甩尾，P 暂停。",
    pointerLock: false,
    genre: false,
    three: null,
    language: "zh",
    mark: '<g fill="currentColor" stroke="none"><path d="M2 15.5C2.6 9.6 6.4 5.6 11 4.4 9 7.6 6.6 11.4 2 15.5zM22 15.5c-.6-5.9-4.4-9.9-9-11.1 2 3.2 4.4 7 9 11.1z" opacity=".35"/><path d="M17 19.2c2.2-.2 3.6-1.8 3.4-4 1.2 1 1.7 2.3 1.6 3.6-.2 2.2-2.2 3.6-4.8 3.4z" opacity=".6"/><path fill-rule="evenodd" d="M6.4 17.4c0-2.6 2.5-4.6 5.6-4.6s5.6 2 5.6 4.6-2.5 4.6-5.6 4.6-5.6-2-5.6-4.6zm3.2.4c0-1.4 1.1-2.4 2.4-2.4s2.4 1 2.4 2.4-1.1 2.6-2.4 2.6-2.4-1.2-2.4-2.6z"/><path d="M9.6 17.8c0-1.4 1.1-2.4 2.4-2.4s2.4 1 2.4 2.4-1.1 2.6-2.4 2.6-2.4-1.2-2.4-2.6z" opacity=".55"/><path fill-rule="evenodd" d="M6.8 11.2a5.2 5 0 1 1 10.4 0 5.2 5 0 1 1-10.4 0zm2.4.2a1 1.1 0 1 0 2 0 1 1.1 0 1 0-2 0zm3.6 0a1 1.1 0 1 0 2 0 1 1.1 0 1 0-2 0z"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.3" d="M9.4 6.8 8.4 3.6M8.9 5.2 7 4.5M14.6 6.8l1-3.2M15.1 5.2l1.9-.7"/></g>',
    icon: tile(
      "bazhu-banana-yard",
      "#5f8f3a",
      '<defs><linearGradient id="by-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a56d"/><stop offset="1" stop-color="#c76a6a"/></linearGradient></defs><rect width="64" height="64" fill="#5f8f3a"/><rect width="64" height="14" fill="url(#by-sky)"/><rect y="12" width="64" height="5" fill="#a9493a"/><path d="M0 13h64" stroke="#c9634b" stroke-width="1"/><path d="M-2 46C0 30 10 20 24 16c-6 9-12 20-26 30zM66 46C64 30 54 20 40 16c6 9 12 20 26 30z" fill="#7cc44a"/><path d="M-2 46C6 36 14 26 24 16M66 46C58 36 50 26 40 16" stroke="#4d8a2a" stroke-width="1.6" fill="none"/><path d="M44 49c5-.4 8.4-4 8-9 3 2.4 4.4 5.6 4 8.8-.6 5-5.4 8.4-11.2 7.8z" fill="#ff8a2a"/><path d="M45 50c3-.4 5.4-2.6 5.4-5.6 1.6 1.6 2.2 3.4 1.8 5.4-.6 2.6-3.6 4.2-7 3.6z" fill="#ffd04a"/><ellipse cx="32" cy="48" rx="13" ry="11" fill="#f4f7fb"/><ellipse cx="32" cy="50" rx="7" ry="6.4" fill="#ffffff"/><path d="M22 40c3 2 6.6 3 10 3s7-1 10-3" stroke="#d9423a" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="32" cy="43.6" r="2.4" fill="#f2c230"/><path d="M19 27c-2 2-2.6 5-1.6 7.4L21 33zM45 27c2 2 2.6 5 1.6 7.4L43 33z" fill="#4fb8b8"/><circle cx="32" cy="29" r="13" fill="#ffffff"/><path d="M19.4 32c1.6 5.4 6.6 9 12.6 9s11-3.6 12.6-9c-3.4 2.4-7.8 3.6-12.6 3.6S22.8 34.4 19.4 32z" fill="#e6edf4"/><path d="M24 18 21 9M22.6 13.6l-4.4-2M40 18l3-9M41.4 13.6l4.4-2" stroke="#f2b632" stroke-width="3" stroke-linecap="round"/><ellipse cx="27" cy="29" rx="2.4" ry="3" fill="#2b4a8a"/><ellipse cx="37" cy="29" rx="2.4" ry="3" fill="#2b4a8a"/><circle cx="27.8" cy="28" r=".9" fill="#fff"/><circle cx="37.8" cy="28" r=".9" fill="#fff"/><ellipse cx="23" cy="34" rx="2.4" ry="1.4" fill="#ffb3c0"/><ellipse cx="41" cy="34" rx="2.4" ry="1.4" fill="#ffb3c0"/><path d="M30 34.6c1.2 1.2 2.8 1.2 4 0" stroke="#2b4a8a" stroke-width="1.4" fill="none" stroke-linecap="round"/>',
    ),
  },
  {
    slug: "bazhu-trackshift",
    ...first,
    kind: "games",
    id: "99f206cb44ed5b75",
    name: "Trackshift · Mech Racing",
    zh: "越轨 · 机甲列车竞速",
    description:
      "Race two-legged walkers across the roofs of moving freight trains in a rainy valley, with a replayable 18-second film. By 白龙娘 on 粑猪游戏厅, made with GPT-6.3 Astra. Runs offline.",
    descriptionZh:
      "驾驶双足步行机在雨中山谷的货运列车车顶竞速，附可重播的 18 秒电影演示。白龙娘发布于粑猪游戏厅，由 GPT-6.3 Astra 生成，离线运行。",
    controls:
      "A/D to steer, W to sprint, S to crouch, hold Space to charge a jump, E to change trains, F to fire.",
    controlsZh: "A/D 转向，W 冲刺，S 蹲伏，按住空格蓄跳，E 换轨，F 发射脉冲。",
    pointerLock: false,
    genre: false,
    three: three180,
    language: "zh",
    mark: '<g fill="currentColor" stroke="none"><rect x="2" y="21" width="20" height="1.3" rx=".65" opacity=".45"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6" opacity=".5" d="M12.6 12.2 16 14.8l-1.4 4.6h3"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" d="M10.6 12.2 7.6 15.6l3.4 3.8h3.2"/><circle cx="10.6" cy="12.2" r="1.6"/><path d="M3.6 8.4c0-.9.7-1.6 1.6-1.6h10.6l5.6 2.5c.5.2.5.9 0 1.2l-2.8 1.3H6.2c-1.4 0-2.6-1.1-2.6-2.6z"/><path d="M3.6 8.4c0-.9.7-1.6 1.6-1.6h10.6l2 .9H5.4c-.6 0-1 .3-1 .8v1.8c-.5-.4-.8-1-.8-1.6z" opacity=".55"/><circle cx="10.4" cy="3.9" r="1.9"/><path d="M8.6 5.4h3.6l.9 1.6H7.8z"/></g>',
    icon: tile(
      "bazhu-trackshift",
      "#6d8287",
      '<defs><linearGradient id="ts-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a6b7b8"/><stop offset="1" stop-color="#64777b"/></linearGradient></defs><rect width="64" height="64" fill="url(#ts-sky)"/><path d="M0 30 10 18l8 8 10-14 12 14 8-6 16 12v8H0z" fill="#4c6064"/><path d="M10 18l3 4-3 1-3-1zM28 12l4 5-4 1.5-3-1.5z" fill="#e4ecec"/><path d="M0 54h64v10H0z" fill="#3a4045"/><path d="M0 54h64v2H0z" fill="#5d666c"/><path d="M30 30 38 38l-4 12h8" fill="none" stroke="#8b949c" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 30 19 39l9 11h9" fill="none" stroke="#a3acb4" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M27 30 23 34.6" stroke="#2f6fd6" stroke-width="5" stroke-linecap="round"/><circle cx="19.4" cy="39" r="2.4" fill="#ff7a2f"/><circle cx="27" cy="30" r="4" fill="#e6eaee"/><circle cx="27" cy="30" r="1.8" fill="#ff7a2f"/><path d="M8 22.5c0-2.2 1.8-4 4-4h28l13 6c1.2.6 1.2 2.2 0 2.8L46.4 30H15c-3.9 0-7-3.1-7-7z" fill="#2f6fd6"/><path d="M8.4 21.2c.6-1.6 2-2.7 3.6-2.7h28l5 2.3H12c-1.6 0-2.9.2-3.6.4z" fill="#6c9cee"/><path d="M14 25h22" stroke="#ff7a2f" stroke-width="2" stroke-linecap="round"/><circle cx="27" cy="9.6" r="4.6" fill="#f1f3f5"/><path d="M26.4 9.2h5.2c.6 0 1 .5.9 1-.2 1-.9 1.6-1.9 1.6h-4.2z" fill="#1f2a3a"/><path d="M22.6 13.4h8.4l2 5.2H20.6z" fill="#22262b"/><path d="M10 2 8 8M46 4l-2 6M56 12l-2 6M3 30l-2 6" stroke="#dfe7e8" stroke-width="1" opacity=".55" stroke-linecap="round"/>',
    ),
  },
  {
    slug: "bazhu-undertow",
    ...first,
    kind: "games",
    id: "ce7ae077f8e05f7f",
    name: "Undertow · Dockyard FPS",
    zh: "暗潮 · 雨夜码头射击",
    description:
      "A first-person shooter at night: slip from a rain-soaked container dock into a warehouse and reach the extraction point. By 白龙娘 on 粑猪游戏厅, made with GPT-6.3 Astra. Runs offline.",
    descriptionZh:
      "夜间第一人称射击游戏，从暴雨中的集装箱码头潜入仓库，抵达撤离点。白龙娘发布于粑猪游戏厅，由 GPT-6.3 Astra 生成，离线运行。",
    controls:
      "Click the game to lock the mouse. WASD to move, mouse to aim and shoot, R to reload, F to interact, Esc to pause.",
    controlsZh:
      "点击画面锁定鼠标。WASD 移动，鼠标瞄准射击，R 换弹，F 互动，Esc 暂停。",
    pointerLock: true,
    genre: true,
    three: three180,
    language: "zh",
    mark: '<g fill="currentColor" stroke="none"><path d="M14.6 5.4h6l2.4 9.8H12.2z" opacity=".22"/><rect x="16.9" y="4.6" width="1.5" height="17" rx=".4"/><rect x="14.4" y="2.8" width="6.4" height="2.4" rx=".7"/><path fill-rule="evenodd" d="M2 15.4c0-.4.3-.7.7-.7h12.6c.4 0 .7.3.7.7v5.9c0 .4-.3.7-.7.7H2.7a.7.7 0 0 1-.7-.7zm2.2 1.2v4h.9v-4zm2.6 0v4h.9v-4zm2.6 0v4h.9v-4zm2.6 0v4h.9v-4z"/><path fill-rule="evenodd" d="M3.4 9.6c0-.4.3-.7.7-.7h9.2c.4 0 .7.3.7.7v4.4H3.4zm2 1v2.4h.8v-2.4zm2.4 0v2.4h.8v-2.4zm2.4 0v2.4h.8v-2.4z" opacity=".6"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1" opacity=".5" d="M4 2.6 3.2 4.8M8 2 7.2 4.2M11.4 3.4l-.8 2.2M6.2 5.8l-.6 1.6"/></g>',
    icon: tile(
      "bazhu-undertow",
      "#132033",
      '<defs><linearGradient id="ut-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0e1726"/><stop offset="1" stop-color="#223349"/></linearGradient><linearGradient id="ut-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffcf8a"/><stop offset="1" stop-color="#ffcf8a00"/></linearGradient></defs><rect width="64" height="64" fill="url(#ut-sky)"/><path d="M37 14h16l9 32H28z" fill="url(#ut-cone)" opacity=".55"/><rect x="43.5" y="13" width="3" height="46" fill="#3b4859"/><rect x="37" y="8" width="16" height="6" rx="1.5" fill="#56657a"/><rect x="38.5" y="9.5" width="13" height="3" rx="1" fill="#ffd28c"/><path d="M0 56h64v8H0z" fill="#0b121d"/><path d="M6 58h40" stroke="#ffb85c" stroke-width="1.6" opacity=".45" stroke-linecap="round"/><rect x="4" y="40" width="34" height="16" rx="1.5" fill="#a8362e"/><rect x="4" y="40" width="34" height="2.4" fill="#c84b3f"/><path d="M9 44v9M14 44v9M19 44v9M24 44v9M29 44v9M34 44v9" stroke="#7c241f" stroke-width="1.6"/><rect x="8" y="26" width="26" height="14" rx="1.5" fill="#2e5d9a"/><rect x="8" y="26" width="26" height="2.2" fill="#4679b9"/><path d="M13 30v8M18 30v8M23 30v8M28 30v8" stroke="#22477a" stroke-width="1.6"/><path d="M10 4 7 12M20 2l-3 8M29 6l-3 8M56 20l-3 8M14 16l-2 6" stroke="#a9c1df" stroke-width="1.2" stroke-linecap="round" opacity=".6"/>',
    ),
  },
  {
    slug: "bazhu-dryfall",
    ...first,
    kind: "games",
    id: "e6521666e79dde71",
    name: "Operation Dryfall · FPS",
    zh: "断流行动 · 水坝突袭射击",
    description:
      "A first-person shooter at a canyon dam: upload three pieces of intel and get out within five minutes. By 白龙娘 on 粑猪游戏厅, made with GPT-6.3 Astra. Runs offline.",
    descriptionZh:
      "在峡谷水坝作战的第一人称射击游戏，五分钟内上传三份情报并撤离。白龙娘发布于粑猪游戏厅，由 GPT-6.3 Astra 生成，离线运行。",
    controls:
      "Click the game to lock the mouse. WASD to move, mouse to aim and shoot, Shift to sprint, R to reload, G for a grenade, Esc to pause.",
    controlsZh:
      "点击画面锁定鼠标。WASD 移动，鼠标瞄准射击，Shift 冲刺，R 换弹，G 手雷，Esc 暂停。",
    pointerLock: true,
    genre: true,
    three: three160,
    language: "zh",
    mark: '<g fill="currentColor" stroke="none"><path d="M2 5.5 5 7v15H2zM22 5.5 19 7v15h3z" opacity=".3"/><path fill-rule="evenodd" d="M4.6 6.2h14.8l-1.4 5.6H6zm2.8 1.6v2.6h1.7V7.8zm3.75 0v2.6h1.7V7.8zm3.75 0v2.6h1.7V7.8z" opacity=".6"/><rect x="4.4" y="5.2" width="15.2" height="1.4" rx=".5"/><path d="M7.4 7.8h1.7v11.6H7.4zM11.15 7.8h1.7v11.6h-1.7zM14.9 7.8h1.7v11.6h-1.7z"/><path d="M4.5 20.4c1.2-.9 2.4-1.1 3.6-.6 1.3.5 2.6.5 3.9 0s2.6-.5 3.9 0 2.4.4 3.6-.4V22H4.5z" opacity=".55"/></g>',
    icon: tile(
      "bazhu-dryfall",
      "#e89a5a",
      '<defs><linearGradient id="dr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f8cf94"/><stop offset="1" stop-color="#e8925a"/></linearGradient><linearGradient id="dr-fall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#bfe3f4"/></linearGradient></defs><rect width="64" height="64" fill="url(#dr-sky)"/><path d="M0 10l12 6v48H0zM64 10l-12 6v48h12z" fill="#b5613a"/><path d="M0 10l12 6v6L0 16zM64 10l-12 6v6l12-6z" fill="#cf7a4b"/><path d="M11 18h42l-4 16H15z" fill="#aea79b"/><path d="M10 15h44v4H10z" fill="#d8d2c6"/><path d="M19 19h5v36h-5zM29.5 19h5v36h-5zM40 19h5v36h-5z" fill="url(#dr-fall)"/><path d="M8 52c4-2 8-2 12 0s8 2 12 0 8-2 12 0 8 2 12 0v12H8z" fill="#4f9ec0"/><path d="M16 52c2-1.6 5-1.6 7 0M27 52c2-1.6 5-1.6 7 0M38 52c2-1.6 5-1.6 7 0" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M40 7h18" stroke="#2c3138" stroke-width="1.6" stroke-linecap="round"/><path d="M42 11.4c0-1.8 1.5-3 3.4-3h5c1.8 0 3 1.1 3 2.5v.6c0 .8-.6 1.4-1.4 1.4h-8.6c-.8 0-1.4-.6-1.4-1.4z" fill="#2c3138"/><path d="m53 10 5-1.6v1.6l-5 2z" fill="#2c3138"/>',
    ),
  },
  {
    slug: "bazhu-sunchaser",
    ...first,
    kind: "animations",
    id: "1c5983b7c7743ddb",
    name: "Sunchaser · Bottle Voyage",
    zh: "逐日号 · 瓶中帆船动画",
    description:
      "A voxel ship sails a small ocean inside a glass bottle. Drag to look around, click the water to make waves and switch day and night. By 白龙娘 on 粑猪游戏厅, made with GPT-6.3 Astra. Runs offline.",
    descriptionZh:
      "体素小船在玻璃瓶里的海洋中航行，可拖动环视、点水起浪、切换日夜。白龙娘发布于粑猪游戏厅，由 GPT-6.3 Astra 生成，离线运行。",
    controls:
      "Drag to look around, scroll to zoom, click the water to make waves. Space plays or pauses, N switches day and night, 1–5 change the view.",
    controlsZh:
      "拖动环视，滚轮缩放，单击水面激起波纹。空格播放或暂停，N 切换日夜，1–5 切换视角。",
    pointerLock: false,
    genre: false,
    three: three180,
    language: "zh",
    mark: '<g fill="currentColor" stroke="none"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4" d="M5 5.4h9.2c1.6 0 2.5 1 3.2 2.4l.6 1.7h1v5h-1l-.6 1.7c-.7 1.4-1.6 2.4-3.2 2.4H5a3 3 0 0 1-3-3V8.4a3 3 0 0 1 3-3z"/><rect x="19.6" y="9" width="2.9" height="6" rx=".8"/><path d="M3.4 14.2c1.4-.8 2.8-.9 4.2-.2 1.4.7 2.8.7 4.2 0s2.8-.7 4.2 0v1.8c0 .9-.6 1.6-1.4 1.6H5c-.9 0-1.6-.7-1.6-1.6z" opacity=".45"/><path d="M4.8 12.6h9.4l-1.3 1.9H6.2z"/><rect x="6.6" y="8.6" width="2.6" height="3.4" rx=".3"/><rect x="9.8" y="7" width="3.1" height="5" rx=".3"/><circle cx="15" cy="8.6" r="1.2" opacity=".5"/></g>',
    icon: tile(
      "bazhu-sunchaser",
      "#1f4b5a",
      '<defs><linearGradient id="sc-bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b3f4d"/><stop offset="1" stop-color="#2e6f7c"/></linearGradient><linearGradient id="sc-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3cc6e2"/><stop offset="1" stop-color="#1584ad"/></linearGradient></defs><rect width="64" height="64" fill="url(#sc-bg)"/><path d="M10 16h30c4.6 0 7 2.6 9 6.2l1.6 3.4H54v12.8h-3.4L49 41.8c-2 3.6-4.4 6.2-9 6.2H10c-4.4 0-8-3.6-8-8V24c0-4.4 3.6-8 8-8z" fill="#bfe9f2" opacity=".22"/><path d="M5 37c3-2 6-2.4 9.4-.6 3.4 1.8 6.8 1.8 10.2 0s6.8-1.8 10.2 0 6.8 1.6 10-.4V40c0 3.6-2.6 6-6 6H12c-3.8 0-7-3-7-7z" fill="url(#sc-sea)"/><circle cx="41" cy="25" r="4" fill="#ffd84a"/><path d="M11 33h26l-3.6 5H14.4z" fill="#3a2a1e"/><path d="M11 33h26l-.8 1.2H11.8z" fill="#d9a441"/><path d="M17.6 19v14M26 15v18" stroke="#5a3e28" stroke-width="1.4"/><rect x="13.4" y="21" width="8.6" height="9.6" rx="1" fill="#f6ead0"/><rect x="21.4" y="17.4" width="9.6" height="13.4" rx="1" fill="#d8392b"/><path d="M26.2 20.4v7.6M22.6 24.2h7.2" stroke="#f6ead0" stroke-width="1.6"/><path d="M17.8 23.4v5M15.4 25.9h4.8" stroke="#d8392b" stroke-width="1.4"/><path d="M26 15l5 1.6-5 1.6z" fill="#e2463a"/><path d="M10 16h30c4.6 0 7 2.6 9 6.2l1.6 3.4H54v12.8h-3.4L49 41.8c-2 3.6-4.4 6.2-9 6.2H10c-4.4 0-8-3.6-8-8V24c0-4.4 3.6-8 8-8z" fill="none" stroke="#d6f4fa" stroke-width="2"/><path d="M8 20c-1.6 1.4-2.4 3.4-2.4 6" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none" opacity=".8"/><rect x="53.6" y="24.6" width="8.4" height="14.8" rx="2" fill="#c98a4b"/><rect x="53.6" y="24.6" width="2.6" height="14.8" fill="#1f5f63"/><path d="M53.6 24.6h2.6v14.8h-2.6z" fill="#d9b24c" opacity=".5"/>',
    ),
  },
  {
    slug: "bazhu-musa",
    ...first,
    kind: "animations",
    id: "70a9fd33779b38da",
    name: "Arc · Banana Epic Film",
    zh: "弧光 · 香蕉史诗短片",
    description:
      "A wordless short film seen by a banana, from the rainforest to tables around the world, with music and sound made in code. By 白龙娘 on 粑猪游戏厅, made with GPT-6.3 Astra. Runs offline.",
    descriptionZh:
      "以一根香蕉的视角，讲述香蕉从热带雨林走上全球餐桌的无对白短片，配乐由代码实时生成。白龙娘发布于粑猪游戏厅，由 GPT-6.3 Astra 生成，离线运行。",
    controls:
      "Select play or press Space to start the film. Space pauses and resumes it.",
    controlsZh: "点击播放或按空格开始放映，空格暂停和继续。",
    pointerLock: false,
    genre: false,
    three: null,
    language: "zh",
    mark: '<g fill="currentColor" stroke="none"><circle cx="16.4" cy="8" r="4.4" opacity=".35"/><path d="M2 19.6c2.4-1.4 4.8-1.6 7.2-.4s4.8 1.2 7.2 0 3.6-1.2 5.6-.4V22H2z" opacity=".45"/><rect x="9.7" y="9.4" width="1.4" height="7"/><path d="M10.2 10.8C7.6 7.4 5 6 2.4 6.2c1 2.6 3.6 4.6 7.8 4.6z"/><path d="M10.6 11.4c2.4-2.8 5.6-4 9.4-3.6-1.6 2.6-5 4-9.4 3.6z"/><path d="M10.2 10.2c-.6-3.4.4-6.2 3-8 .8 3-.2 6-3 8z"/><path d="M7.6 16.2h5.6l1 5H6.6z"/><rect x="7.2" y="15.4" width="6.4" height="1.2" rx=".5"/></g>',
    icon: tile(
      "bazhu-musa",
      "#2b7c86",
      '<defs><linearGradient id="mu-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#24505e"/><stop offset="1" stop-color="#ecd99a"/></linearGradient></defs><rect width="64" height="64" fill="url(#mu-sky)"/><circle cx="26" cy="33" r="9" fill="#fff3c4" opacity=".92"/><path d="M0 38c3-6 7-9 12-9 4 0 7 3 9 9z" fill="#3e6b5e" opacity=".75"/><rect y="38" width="64" height="26" fill="#2b7c86"/><path d="M4 50h10M24 44h12M20 56h8" stroke="#8fd0cf" stroke-width="1.4" stroke-linecap="round"/><path d="M3 45h20l-3.4 3.4H6.4z" fill="#5a3222"/><path d="M12 44V25" stroke="#5a3222" stroke-width="1.4"/><path d="M12.6 43.4V26.4l9 17z" fill="#f0a050"/><path d="M47 57V35" stroke="#e2d98a" stroke-width="3" stroke-linecap="round"/><path d="M47 38c-6-6-12-8-18-6 3 5 10 8 18 6z" fill="#3f9a4c"/><path d="M47 37c-5-3.4-10-4.6-15-4.6" stroke="#c7e39a" stroke-width="1" fill="none"/><path d="M47.6 36c4-7 10-10 16-9-2 6-8 9-16 9z" fill="#2f7d3e"/><path d="M48 35.4c4-4 8.6-6.6 14-7.6" stroke="#a9d98a" stroke-width="1" fill="none"/><path d="M46.6 35.6c-2-7 0-13 5-17 2 6 0 12-5 17z" fill="#55b85e"/><path d="M47 34.6c.2-5 1.6-10 4.4-15" stroke="#d4eea6" stroke-width="1" fill="none"/><path d="M40.4 50h13.2l2 9H38.4z" fill="#c9a06a"/><path d="M40 50.4h14" stroke="#8a6a3e" stroke-width="2.2" stroke-linecap="round"/><rect width="64" height="7" fill="#071018"/><rect y="57" width="64" height="7" fill="#071018"/>',
    ),
  },
  {
    slug: "bazhu-tide-rider",
    ...first,
    kind: "animations",
    id: "8111d6ddb4ea2cb0",
    name: "Tide Rider · 3D Pelican",
    zh: "逐潮 · 3D 鹈鹕动画",
    description:
      "A white pelican pedals a vintage bicycle along the coast in 3D. Orbit the camera, change the speed and switch the light. By 白龙娘 on 粑猪游戏厅, made with GPT-6.3 Astra. Runs offline.",
    descriptionZh:
      "白鹈鹕骑着复古自行车沿海岸前行的 3D 场景，可环绕视角、调整车速、切换光照。白龙娘发布于粑猪游戏厅，由 GPT-6.3 Astra 生成，离线运行。",
    controls:
      "Drag to orbit, scroll to zoom. Space pauses, ←/→ change the speed, 1–6 change the camera, L switches the light.",
    controlsZh:
      "拖动旋转，滚轮缩放。空格暂停，←/→ 调速，1–6 切换机位，L 切换光照。",
    pointerLock: false,
    genre: false,
    three: three160,
    language: "zh",
    mark: '<g fill="currentColor" stroke="none"><path d="M18.6 2.6v4.8h3.2z" opacity=".45"/><path fill-rule="evenodd" d="M4.6 21.4c-.2-4 .3-7.6 1.6-10.6C7.2 8.4 8.8 6.8 11 6.6c1.9-.1 3.2 1 3.6 2.4L10 12.4c-.7 3-.7 6-.1 9zm6.2-12.6a.9.9 0 1 0 1.8 0 .9.9 0 1 0-1.8 0z"/><path d="M13.6 8.4 21.8 13.8c.3.2.2.7-.2.7l-9-2.6z"/><path d="M10 11.8c3.6.4 7.4 1.4 11.6 3-2.4 2.6-6.4 3.2-9.4 2.4-1.6-.4-2.6-1.8-2.2-5.4z" opacity=".6"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M8.2 7.6 6.6 5.2M9.4 6.9 8.6 4.4"/></g>',
    icon: tile(
      "bazhu-tide-rider",
      "#2fb7c9",
      '<defs><linearGradient id="tr-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c9c8e6"/><stop offset="1" stop-color="#f6d3c2"/></linearGradient><linearGradient id="tr-pouch" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b24a"/><stop offset="1" stop-color="#e07a1f"/></linearGradient></defs><rect width="64" height="64" fill="url(#tr-sky)"/><path d="M0 26h64v38H0z" fill="#2fb7c9"/><path d="M0 26h64v3H0z" fill="#7fd6e0"/><path d="M4 36h10M38 44h12M50 34h8" stroke="#bdf0f4" stroke-width="1.4" stroke-linecap="round"/><path d="M52 8v14h8z" fill="#fff"/><path d="M51 8v14h-5z" fill="#f08a4a"/><path d="M45 23h16l-2 2H47z" fill="#e8e2d6"/><path d="M10 64c-1-12 0-22 4-30 2.6-5.6 6.6-9.6 12.6-10.2 5-.4 8.4 2.4 9.6 6.4L24 38c-1.6 8-1.6 17 .4 26z" fill="#f8f5ef"/><path d="M10 64c-1-12 0-22 4-30l3 3c-2 8-2.6 17-1.6 27z" fill="#e2dccf"/><path d="M19 22 14 15M22 21l-2-7M25 21.4l1-6" stroke="#c9a47a" stroke-width="1.8" stroke-linecap="round"/><path d="M35.4 28.2 60 44c.8.6.4 1.8-.6 1.6L33 38.8z" fill="#e9b56c"/><path d="M24 36c10 1.2 21 3.6 34 8.6-6 7-17.6 8.8-26 6.4-4.6-1.2-8-5-8-15z" fill="url(#tr-pouch)"/><circle cx="58.4" cy="44.8" r="1.8" fill="#e0442f"/><circle cx="28" cy="29.6" r="3.4" fill="#f08a6a"/><circle cx="28.4" cy="29.4" r="1.6" fill="#1d1d1f"/>',
    ),
  },
  {
    slug: "bazhu-northern-tour",
    ...first,
    kind: "animations",
    id: "a02d541adc0853ba",
    name: "Northern Tour · Qin & Bear",
    zh: "北巡 · 秦始皇骑北极熊",
    description:
      "A 2D SVG animation of Qin Shi Huang riding a polar bear across the snow. By 白龙娘 on 粑猪游戏厅, made with GPT-6.3 Astra. Runs offline.",
    descriptionZh:
      "秦始皇骑北极熊踏雪北巡的 2D SVG 动画。白龙娘发布于粑猪游戏厅，由 GPT-6.3 Astra 生成，离线运行。",
    controls: "The animation plays on its own.",
    controlsZh: "动画自动播放。",
    pointerLock: false,
    genre: false,
    three: null,
    language: "zh",
    mark: '<g fill="currentColor" stroke="none"><circle cx="18" cy="6.4" r="4" opacity=".35"/><path d="M8.8 8C7 8.6 5.4 9 3.6 8.8c.8 1.3 2.6 2.1 5 2z" opacity=".55"/><path d="M2.6 15.6c0-2.6 2.2-4.5 5-4.5h7.2c1.1-1 2.4-1.6 3.8-1.6 1.6 0 2.6.9 3.2 2.2l.9.5c.4.2.4.8 0 1l-1.7.6c-.6 1.1-1.7 1.6-3 1.7V20h-2v-3.3l-.8-.5h-4V20H9.1v-3.6c-.9 0-1.7-.2-2.4-.5L5.6 20H3.5l.7-4c-.8-.3-1.6-.2-1.6-.4z"/><circle cx="17.6" cy="9.8" r=".9"/><path d="M8 11.4 8.7 7.4c.1-.6.6-1 1.2-1h1.4c.6 0 1.1.4 1.2 1l.7 4z"/><circle cx="10.6" cy="5" r="1.4"/><rect x="7.8" y="2.4" width="5.6" height="1.2" rx=".3"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width=".8" d="M8.4 3.6v1.6M12.8 3.6v1.6"/></g>',
    icon: tile(
      "bazhu-northern-tour",
      "#2f5b7e",
      '<defs><linearGradient id="nt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c5578"/><stop offset="1" stop-color="#94b8d1"/></linearGradient></defs><rect width="64" height="64" fill="url(#nt-sky)"/><circle cx="46" cy="18" r="11" fill="#ef4a2f"/><circle cx="46" cy="18" r="13.5" fill="none" stroke="#f6b07c" stroke-width="1" opacity=".6"/><path d="M0 40 12 26l8 8 10-12 12 14 10-8 12 10v8H0z" fill="#dfe9f2"/><path d="M12 26l3 10-7 4zM30 22l4 12-8 2zM52 28l2 8-6-2z" fill="#9cb7cc"/><path d="M0 50h64v14H0z" fill="#eef4f8"/><path d="M6 44c0-6 5-10.4 11.4-10.4H34c2.6-2.4 5.6-3.6 8.8-3.6 3.8 0 6 2 7.4 5l2.2 1.2c1 .6 1 1.8 0 2.4l-4 1.4c-1.4 2.6-4 3.8-7 4V57h-4.6v-7.6l-1.8-1.2h-9.4V57h-4.8v-8.4c-2.2 0-4-.4-5.6-1.2L13 57H8l1.6-9.4c-2-.8-3.6-1.6-3.6-3.6z" fill="#fbfcfd"/><path d="M6 44c0 2 1.6 2.8 3.6 3.6L8 57h5l2.6-9.6c1.6.8 3.4 1.2 5.6 1.2V57H26v-9c-8 0-16-1.6-20-4z" fill="#d7e1ea"/><circle cx="51.6" cy="37.4" r="1.4" fill="#1d1f24"/><circle cx="41.8" cy="33.4" r="1.2" fill="#1d1f24"/><path d="M38 30.6c.6-1.6 2-2.4 3.6-2.2" stroke="#d7e1ea" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M21 22C16.6 23.6 12 24.6 7.4 24c2 3 6.6 5 13 4.6z" fill="#c8322a"/><path d="M18.6 35.6 20.4 22c.2-1.6 1.6-2.8 3.2-2.8h3.8c1.6 0 3 1.2 3.2 2.8l1.8 13.6z" fill="#1d1f24"/><path d="M20.6 22h10.6M24 22v13.6" stroke="#d9a63a" stroke-width="1.4"/><path d="M19 33.6h13" stroke="#c8322a" stroke-width="2.4"/><circle cx="25.6" cy="14.6" r="4" fill="#e9b98f"/><path d="M22.4 16.4c1 2.6 2.2 3.8 3.2 3.8s2.2-1.2 3.2-3.8" fill="#1d1f24"/><rect x="18.4" y="8" width="14.4" height="3" rx=".8" fill="#1d1f24"/><path d="M18.4 8h14.4v1H18.4z" fill="#d9a63a"/><path d="M19.6 11v5M21.4 11v4M29.8 11v4M31.6 11v5" stroke="#d9a63a" stroke-width="1.1" stroke-linecap="round"/>',
    ),
  },
  {
    slug: "bazhu-pelican-svg",
    ...first,
    kind: "animations",
    id: "dacce0be022b2b5f",
    name: "Pelican on a Bike · Cartoon",
    zh: "鹈鹕骑自行车 · 动画",
    description:
      "A 2D SVG animation of a pelican riding a bicycle. Click or press Space to make it react. By 白龙娘 on 粑猪游戏厅, made with Gemini 4 Krypton. Runs offline.",
    descriptionZh:
      "鹈鹕骑自行车的 2D SVG 动画，点击画面或按空格互动。白龙娘发布于粑猪游戏厅，由 Gemini 4 Krypton 生成，离线运行。",
    controls: "Click the picture or press Space to interact.",
    controlsZh: "点击画面或按空格互动。",
    pointerLock: false,
    genre: false,
    three: null,
    language: "zh",
    mark: '<g fill="currentColor" stroke="none"><circle cx="6" cy="17.4" r="3.6" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><circle cx="18" cy="17.4" r="3.6" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.4" d="m6 17.4 4-5.6h6.2l1.8 5.6M10 11.8l2.6 5.6M16.2 11.8l.8-2.4h1.6"/><rect x="17.2" y="9.8" width="3.4" height="2.6" rx=".5" opacity=".55"/><ellipse cx="10.6" cy="9.4" rx="3.8" ry="2.6"/><path fill-rule="evenodd" d="M12.2 7.8c.6-1.8.7-3.1.4-4.4.6-1 2.2-1 2.8.1l.1.6 5.8 1c.3 0 .3.5 0 .6l-5.6 1.4c-.7.4-1.3 1-1.5 1.7zm1.4-4.2a.6.6 0 1 0 1.2 0 .6.6 0 1 0-1.2 0z"/><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.2" d="m11.2 11.8 1.4 5.6"/></g>',
    icon: tile(
      "bazhu-pelican-svg",
      "#7cc6ef",
      '<defs><linearGradient id="ps-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#62b4ea"/><stop offset="1" stop-color="#c4e8fb"/></linearGradient></defs><rect width="64" height="64" fill="url(#ps-sky)"/><circle cx="50" cy="13" r="6" fill="#fff3a8"/><path d="M0 34h64v8H0z" fill="#1f72b6"/><path d="M0 42h64v4H0z" fill="#e8d9b8"/><path d="M0 46h64v18H0z" fill="#56606a"/><path d="M6 56h8M22 56h8M38 56h8M54 56h8" stroke="#e9eef2" stroke-width="1.6"/><circle cx="16" cy="47" r="10" fill="none" stroke="#2b3440" stroke-width="3"/><circle cx="48" cy="47" r="10" fill="none" stroke="#2b3440" stroke-width="3"/><circle cx="16" cy="47" r="8" fill="none" stroke="#c2ccd6" stroke-width=".8"/><circle cx="48" cy="47" r="8" fill="none" stroke="#c2ccd6" stroke-width=".8"/><path d="m16 47 11-15h16.6l4.4 15M27 32l7 15M43.6 32l2.4-6.6h4.4" fill="none" stroke="#1fb59a" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="46" y="26.4" width="9.4" height="7.4" rx="1.4" fill="#c98a3a"/><path d="M46 29h9.4M46 31.4h9.4" stroke="#a56c26" stroke-width=".9"/><path d="M30 33l4 13.4" stroke="#f08a2a" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="28.6" cy="25.4" rx="10.4" ry="7" fill="#ffffff"/><path d="M18.6 26.4c2 4 6 6 10.6 6 4 0 7.6-1.8 9.6-5-2.6 1.4-6 2.2-9.6 2.2-4.4 0-8.2-1.2-10.6-3.2z" fill="#dfe8f0"/><path d="M31.6 21.6c1.6-4.6 1.8-8.2 1.2-11.6 1.6-2.6 5.8-2.6 7.4.2l.4 1.6 15.6 2.6c.8.1.8 1.3 0 1.5l-15 3.8c-1.8 1-3.4 2.6-4 4.6z" fill="#ffffff"/><path d="M40.6 11.8 56.2 14.4l-15 3.8z" fill="#ff9a2e"/><path d="M40.8 16.4 55 15c-3 3.4-8.4 5-13 4.4z" fill="#f07a1a"/><circle cx="37.2" cy="11.6" r="1.4" fill="#1d1d1f"/><path d="M33 20c-4 .4-9 0-13.6-2.4l1.6 2.6-2.6 1.4c4.6 1.4 10 1.2 14.4-.4z" fill="#e2463a"/>',
    ),
  },
  {
    slug: "bazhu-sea-breeze",
    ...first,
    kind: "animations",
    id: "e684b6d1a8bd365d",
    name: "Sea Breeze · Pelican Ride",
    zh: "乘着海风 · 鹈鹕骑行动画",
    description:
      "A short SVG animation of a pelican cycling along the sea in the breeze. By 白龙娘 on 粑猪游戏厅, made with GPT-6.3 Astra. Runs offline.",
    descriptionZh:
      "鹈鹕迎着海风沿海骑行的 SVG 短动画。白龙娘发布于粑猪游戏厅，由 GPT-6.3 Astra 生成，离线运行。",
    controls: "The animation plays on its own. Space pauses and resumes it.",
    controlsZh: "动画自动播放，空格暂停和继续。",
    pointerLock: false,
    genre: false,
    three: null,
    language: "zh",
    mark: '<g fill="currentColor" stroke="none"><path d="M8 14.4 2.4 12.6l1.4 1.8-1.6 1.2 6 .8z" opacity=".55"/><path d="M7.6 6.4C8 4.6 9.6 3.4 11.6 3.4s3.6 1.2 4 3z"/><circle cx="11.6" cy="2.6" r="1.1"/><path fill-rule="evenodd" d="M7.8 7.4c0-.4.3-.7.7-.7h6.2c.4 0 .7.3.7.7 0 1.2-.3 2.2-.8 3.1l7.4 1.4c.4.1.4.6 0 .7l-7.6 2.4c-.6 1.6-.8 3.6-.7 6.4H8.4c-.5-2.4-.7-5-.5-7.4-.2-1.6-.2-4.4-.1-6.6zm3.2 1.4a.85.85 0 1 0 1.7 0 .85.85 0 1 0-1.7 0z"/><path d="m14 12.6 7.4-.2c-1.4 2-4.4 3.4-7.6 3.4z" opacity=".6"/><rect x="7.6" y="6.4" width="8" height="1" opacity=".5"/></g>',
    icon: tile(
      "bazhu-sea-breeze",
      "#7fd3e0",
      '<defs><linearGradient id="sb-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#62c9dc"/><stop offset="1" stop-color="#c4eef2"/></linearGradient></defs><rect width="64" height="64" fill="url(#sb-sky)"/><circle cx="51" cy="18" r="8" fill="#ffe08a"/><path d="M0 44h64v20H0z" fill="#2b8fb4"/><path d="M0 44h64v2H0z" fill="#7fd0e4"/><path d="M6 52h10M40 56h12M24 60h8" stroke="#bdeef6" stroke-width="1.4" stroke-linecap="round"/><path d="M24 40 3 34l4 5-5 3.4 22 3.6z" fill="#e2463a"/><path d="M8 37.4 22 41M6 42.6l16 1.6" stroke="#fff" stroke-width="1.2" opacity=".8"/><path d="M20 64c-1.6-8-2-16-1-23.4-.6-5-.6-12-.2-17.4 0-1 .8-1.8 1.8-1.8h17c1 0 1.8.8 1.8 1.8 0 3.6-1 6.6-2.4 9L36.4 64z" fill="#ffffff"/><path d="M20 64c-1.6-8-2-16-1-23.4l4 2c-.8 7-.4 14 1 21.4z" fill="#dfe8f0"/><path d="M35 33.4 60 37.6c1 .2 1 1.6 0 1.8L36.4 46z" fill="#ffc24a"/><path d="M36 39.6 59 38.6c-4 5.6-12.6 9-21.6 8.8z" fill="#f6a43a"/><circle cx="31.4" cy="27.4" r="2.2" fill="#1d1d1f"/><circle cx="32.2" cy="26.6" r=".7" fill="#fff"/><path d="M17.4 22c1-5.6 5.6-9.4 11.6-9.4s10.6 3.8 11.6 9.4z" fill="#ffffff"/><rect x="17.4" y="19.6" width="23.2" height="3.6" rx="1" fill="#233a5e"/><circle cx="29" cy="10.6" r="3" fill="#e2463a"/><path d="M20 40c4 2 10 2.4 15 .6" stroke="#e2463a" stroke-width="3.4" stroke-linecap="round" fill="none"/>',
    ),
  },
  {
    slug: "bazhu-petal-tide",
    ...first,
    kind: "animations",
    id: "fdd5de2cfcca7abc",
    name: "Petal Tide · Voxel Sakura",
    zh: "Petal Tide · 体素樱花园",
    description:
      "A voxel pagoda garden with cherry blossoms in 3D. Drag to orbit and scroll to zoom. By 白龙娘 on 粑猪游戏厅, made with GPT-6.3 Astra. Runs offline.",
    descriptionZh:
      "樱花环绕的体素宝塔庭园 3D 场景，拖动环视、滚轮缩放。白龙娘发布于粑猪游戏厅，由 GPT-6.3 Astra 生成，离线运行。",
    controls: "Drag to orbit, scroll or pinch to zoom.",
    controlsZh: "拖动环视，滚轮或双指缩放。",
    pointerLock: false,
    genre: false,
    three: three160,
    language: "en",
    mark: '<g fill="currentColor" stroke="none"><path d="M2 14.4a3 3 0 0 1 2.2-4.9 3.2 3.2 0 0 1 4.8.6 2.9 2.9 0 0 1-.2 5.6H3.8A1.8 1.8 0 0 1 2 14.4zM22 14.4a3 3 0 0 0-2.2-4.9 3.2 3.2 0 0 0-4.8.6 2.9 2.9 0 0 0 .2 5.6h5A1.8 1.8 0 0 0 22 14.4z" opacity=".4"/><rect x="11.4" y="1.8" width="1.2" height="3.4"/><path d="M8.4 5.2h7.2l1.6 1.5H6.8zM7.4 8.4h9.2l1.8 1.5H5.6zM6.4 11.6h11.2l1.9 1.6H4.5zM5.4 15h13.2l2 1.7H3.4z"/><path d="M9.4 6.7h5.2v1.7H9.4zM8.6 9.9h6.8v1.7H8.6zM7.8 13.2h8.4v1.8H7.8zM7.2 16.7h9.6v2.6H7.2z" opacity=".55"/><rect x="4.8" y="19.3" width="14.4" height="1.6" rx=".4"/></g>',
    icon: tile(
      "bazhu-petal-tide",
      "#f2b6cc",
      '<defs><linearGradient id="pt-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb6ea"/><stop offset="1" stop-color="#f7b9cf"/></linearGradient></defs><rect width="64" height="64" fill="url(#pt-sky)"/><circle cx="16" cy="14" r="6" fill="#fff1c2"/><path d="M0 52h64v12H0z" fill="#6fb8c4"/><path d="M12 54c6-6 14-6 20 0" stroke="#d2452f" stroke-width="2.6" fill="none"/><rect x="30.8" y="4" width="2.4" height="8" fill="#e3b04b"/><path d="M25 12h14l4 3.4H21zM22.6 20.4h18.8l4.6 3.6H18zM20.4 29h23.2l5 3.8H15.4zM18 38h28l5.4 4H12.6z" fill="#2f6f7a"/><path d="M21 15.4h22v1H21zM18 24h28v1H18zM15.4 32.8h33.2v1H15.4zM12.6 42h38.8v1H12.6z" fill="#4e97a0"/><path d="M26.4 16.4h11.2v4H26.4zM24.4 25h15.2v4H24.4zM22.2 33.8h19.6v4.2H22.2zM20.4 43h23.2v7H20.4z" fill="#c8402f"/><path d="M29 17.4h2v2h-2zM33 17.4h2v2h-2zM27 26h2v2h-2zM31 26h2v2h-2zM35 26h2v2h-2zM25 35h2.4v2H25zM30.8 35h2.4v2h-2.4zM36.6 35h2.4v2h-2.4zM29.4 45h5.2v5h-5.2z" fill="#ffd38a"/><rect x="17" y="50" width="30" height="2.4" fill="#9aa3a8"/><path d="M-2 22h8v-4h8v4h4v8h-2v6H6v-2H-2zM66 26h-8v-4h-8v4h-4v8h2v6h12v-2h6z" fill="#f07aa3"/><path d="M2 26h6v-4h4v4h2v4H2zM62 30h-6v-4h-4v4h-2v4h12z" fill="#f9a8c6"/><rect x="6" y="36" width="3" height="16" fill="#6b3a3a"/><rect x="55" y="40" width="3" height="12" fill="#6b3a3a"/>',
    ),
  },
];
