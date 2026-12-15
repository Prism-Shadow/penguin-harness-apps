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
 * Each work has two drawings. `icon` is its full-colour artwork, shown in the workbench header.
 * `mark` is a 24-unit line drawing in `currentColor` only: the host draws a third-party plugin's
 * icon on its App Center and plugin-market tiles only when it is monochrome, as a white mark on a
 * coloured tile, and shows the default app icon for anything else.
 */
/**
 * The versions every plugin shares while the collection changes as one; an entry that changes on
 * its own gets its own versions.
 */
const first = { version: "0.1.0-rc.2", workbenchVersion: "2026.12.15.1" };

export const works = [
  {
    slug: "bazhu-dustfall",
    ...first,
    kind: "games",
    id: "481edf10d2ca66a6",
    name: "Dustfall",
    zh: "赤砂风暴",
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
    mark: '<path d="M4 5h13"/><path d="M10.5 5v3"/><path d="M7 8h6a4 4 0 0 1 4 4v1H7a2.5 2.5 0 0 1 0-5z"/><path d="M17 11h5"/><path d="M22 9v4"/><path d="M10 13v4"/><path d="M14 13v4"/><path d="M7 17h10"/>',
    icon: tile(
      "bazhu-dustfall",
      "#e3995a",
      '<circle cx="47" cy="17" r="8" fill="#fbe2a8"/><path d="M0 46c12-6 22-4 32 0s22 4 32-2v20H0Z" fill="#b9582f"/><path d="M0 55c14-4 26 2 38 0s18-4 26-2v11H0Z" fill="#8a3a22"/><path d="M5 14h13M3 21h8M48 37h11" stroke="#fbe2a8" stroke-width="2" stroke-linecap="round"/><path d="M11 24h33M28 24v4" stroke="#3a1f17" stroke-width="2.5" stroke-linecap="round"/><path d="M17 34c0-4 4-6 9-6h7c5 0 8 3 8 6s-3 5-8 5h-9c-4 0-7-2-7-5Z" fill="#3a1f17"/><path d="m39 31 14-4v3l-13 5Z" fill="#3a1f17"/><path d="M53 24v9" stroke="#3a1f17" stroke-width="2" stroke-linecap="round"/><path d="M18 34c0-3 2-5 6-5v5Z" fill="#f3c07a"/><path d="M19 43h21M24 39v4M35 39v4" stroke="#3a1f17" stroke-width="2" stroke-linecap="round"/>',
    ),
  },
  {
    slug: "bazhu-cloud-voyage",
    ...first,
    kind: "games",
    id: "6ef1354f18e7e0f0",
    name: "Cloud Voyage",
    zh: "云海飞行",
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
    mark: '<path d="M7 4.5c1.5-1.5 3-1.5 4.5 0 1.5-1.5 3-1.5 4.5 0"/><path d="M17.5 21H9a5 5 0 1 1 4.8-6.5h3.7a3.25 3.25 0 1 1 0 6.5z"/>',
    icon: tile(
      "bazhu-cloud-voyage",
      "#ef9f5c",
      '<path d="M0 0h64v22H0Z" fill="#d6645a"/><circle cx="46" cy="31" r="9" fill="#ffe1a1"/><path d="M0 41c6-4 12-4 16 0 4-5 12-5 16 0 4-4 12-4 16 0 5-4 11-3 16 0v23H0Z" fill="#fff4e6"/><path d="M0 52c8-3 14-3 20 0 6-3 14-3 20 0 6-3 16-3 24 0v12H0Z" fill="#f6d9c4"/><path d="M11 29c6-6 12-6 17-2s10 5 17-1" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="11" cy="29" r="3.6" fill="#fff"/><path d="m21 26-5-9 11 6Zm9 1 1-10 5 11Z" fill="#fff"/><circle cx="10" cy="28" r="1" fill="#6b3b3b"/>',
    ),
  },
  {
    slug: "bazhu-banana-yard",
    ...first,
    kind: "games",
    id: "7c9748ca8cf88abd",
    name: "Banana Yard Defense",
    zh: "蕉园保卫战",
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
    mark: '<path d="M4 20C4 11 10 4 20 4c0 10-7 16-16 16z"/><path d="M4 20 15 9"/><path d="M9 15v-3.5"/><path d="M12 12V8.5"/>',
    icon: tile(
      "bazhu-banana-yard",
      "#2e6a4a",
      '<path d="M6 58C12 32 28 13 58 6c-6 24-22 43-52 52Z" fill="#7bc26a"/><path d="M6 58 58 6M18 46l-4-12M18 46l12 2M28 36l-3-13M28 36l13 2M38 26l-2-12M38 26l12 1" fill="none" stroke="#3e8d4d" stroke-width="2" stroke-linecap="round"/><circle cx="45" cy="47" r="9.5" fill="#fff"/><path d="m41 38-3-6 6 4Zm8-1 1-6 3 7Z" fill="#fff"/><circle cx="48.5" cy="45" r="1.7" fill="#28302b"/><path d="M54 48c4-3 6-2 9 0-3 3-5 4-9 2Z" fill="#ff9a3c"/><path d="M38 54c-4 1-6 4-5 6 3 0 5-2 6-4Z" fill="#fff"/>',
    ),
  },
  {
    slug: "bazhu-trackshift",
    ...first,
    kind: "games",
    id: "99f206cb44ed5b75",
    name: "Trackshift",
    zh: "越轨",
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
    mark: '<path d="M5 21 9 3"/><path d="M19 21 15 3"/><path d="M8.3 6h7.4"/><path d="M7.2 11h9.6"/><path d="M6.1 16h11.8"/>',
    icon: tile(
      "bazhu-trackshift",
      "#3c4f63",
      '<path d="M0 35 14 20l10 9 12-14 14 13 14-8v15H0Z" fill="#5c7187"/><path d="m11 6-3 8m24-9-3 8m25-4-3 8" stroke="#a9bccf" stroke-width="1.5" stroke-linecap="round"/><path d="M0 46h64v18H0Z" fill="#26303b"/><path d="M0 46h64" stroke="#7d8d9c" stroke-width="2"/><path d="M8 50v10m12-10v10m12-10v10m12-10v10m12-10v10" stroke="#3a4654" stroke-width="2"/><path d="M23 24h17l3 7H20Z" fill="#4b8fd8"/><path d="M27 23c1-3 3-4 5-4s4 1 5 4Z" fill="#c9d6e3"/><path d="m26 31-5 6 5 7m12-13 6 6-5 7" fill="none" stroke="#c9d6e3" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M22 44h8m5 0h8" stroke="#c9d6e3" stroke-width="3" stroke-linecap="round"/>',
    ),
  },
  {
    slug: "bazhu-undertow",
    ...first,
    kind: "games",
    id: "ce7ae077f8e05f7f",
    name: "Undertow",
    zh: "暗潮",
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
    mark: '<path d="M3 14h12v6H3z"/><path d="M7 14v6"/><path d="M11 14v6"/><path d="M7 8h12v6"/><path d="M11 8v6"/><path d="M15 8v6"/><path d="M10 3 9 5"/><path d="M15 3l-1 2"/><path d="M20 3l-1 2"/>',
    icon: tile(
      "bazhu-undertow",
      "#142034",
      '<path d="M42 13h8l9 37H33Z" fill="#ffc46b" fill-opacity=".3"/><path d="M46 12v38" stroke="#33435b" stroke-width="3"/><path d="M40 10h12v3H40Z" fill="#ffb347"/><path d="M10 27h22v11H10Z" fill="#3e6e8f"/><path d="M5 38h28v12H5Z" fill="#b5503a"/><path d="M14 27v11m6-11v11m6-11v11M10 38v12m6-12v12m6-12v12m6-12v12" stroke="#00000033" stroke-width="1.5"/><path d="M0 50h64v14H0Z" fill="#0c1523"/><path d="M43 54h6m-8 4h10" stroke="#ffb347" stroke-width="2" stroke-linecap="round" opacity=".75"/><path d="m8 6-3 9m17-11-3 9m40-3-3 9" stroke="#8ea6c4" stroke-width="1.5" stroke-linecap="round"/>',
    ),
  },
  {
    slug: "bazhu-dryfall",
    ...first,
    kind: "games",
    id: "e6521666e79dde71",
    name: "Operation Dryfall",
    zh: "断流行动",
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
    mark: '<path d="M4 5h16"/><path d="M6 5l1 13h10l1-13"/><path d="M10 9v4"/><path d="M14 9v4"/><path d="M3 21c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0 3 1 4.5 0"/>',
    icon: tile(
      "bazhu-dryfall",
      "#e0a75f",
      '<circle cx="51" cy="12" r="5" fill="#fde7b3"/><path d="M0 18 10 12l6 8v40H0Z" fill="#b8663a"/><path d="M64 16 54 12l-6 8v40h16Z" fill="#b8663a"/><path d="M14 22h36l-5 30H19Z" fill="#9ba2a7"/><path d="M12 19h40v4H12Z" fill="#6c757c"/><path d="M21 23h5v10h-5Zm9 0h4v10h-4Zm8 0h5v10h-5Z" fill="#5a6268"/><path d="M32 33c0 7 1 11-1 19" stroke="#86c8e3" stroke-width="2" stroke-linecap="round"/><path d="M0 52h64v12H0Z" fill="#8b5b34"/><path d="m8 56 6 2 5-3m12 4 6-2 4 3m9-4 5 2 6-3" fill="none" stroke="#5f3b20" stroke-width="1.5" stroke-linecap="round"/>',
    ),
  },
  {
    slug: "bazhu-sunchaser",
    ...first,
    kind: "animations",
    id: "1c5983b7c7743ddb",
    name: "Sunchaser · Ship in a Bottle",
    zh: "逐日号 · 瓶中远航",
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
    mark: '<path d="M3 8h11l3 2h4v4h-4l-3 2H3a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><path d="M17 10v4"/><path d="M8 10v4"/><path d="M8 10l4 4H8"/>',
    icon: tile(
      "bazhu-sunchaser",
      "#1e4d6d",
      '<rect x="7" y="20" width="42" height="27" rx="11" fill="#bfe7f0" fill-opacity=".22"/><path d="M9 38c5-2 9 2 14 0s9-2 14 0 8 1 11 0v2c0 4-4 7-9 7H18c-5 0-9-3-9-7Z" fill="#37a5c9"/><path d="M19 36h18l-3 4H22Z" fill="#8b4b2a"/><path d="M28 22v14" stroke="#f3e7d3" stroke-width="1.5"/><path d="M29 23 37 34h-8Zm-2 2-6 9h6Z" fill="#fff"/><circle cx="41" cy="27" r="2.5" fill="#ffd36b"/><rect x="7" y="20" width="42" height="27" rx="11" fill="none" stroke="#e1f5f9" stroke-width="2.5"/><path d="M49 28h5v11h-5" fill="none" stroke="#e1f5f9" stroke-width="2.5"/><rect x="54" y="29" width="5" height="9" rx="1.5" fill="#b27a45"/>',
    ),
  },
  {
    slug: "bazhu-musa",
    ...first,
    kind: "animations",
    id: "70a9fd33779b38da",
    name: "Arc · MUSA",
    zh: "弧光 · MUSA",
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
    mark: '<path d="M20 13A8 8 0 1 1 11 4a6 6 0 0 0 9 9z"/><path d="M18 3v3"/><path d="M16.5 4.5h3"/>',
    icon: tile(
      "bazhu-musa",
      "#1d1a2f",
      '<path d="M0 46h64v18H0Z" fill="#2e2846"/><path d="M0 46h64" stroke="#5b4d86" stroke-width="1.5"/><path d="M10 40c8 11 36 11 44-15 1 0 2 1 2 2-3 23-34 29-47 15Z" fill="#f7cf45"/><path d="M12 41c9 8 32 7 41-12" fill="none" stroke="#c99b1c" stroke-width="1.5" stroke-linecap="round"/><path d="m54 25 3-5 3 2-3 5Z" fill="#6b5a2a"/><path d="M9 41 6 43l2 2 3-2Z" fill="#3b3320"/><circle cx="19" cy="16" r="1.6" fill="#fff4c4"/><circle cx="31" cy="9" r="1.1" fill="#fff4c4"/><circle cx="44" cy="14" r="1.3" fill="#fff4c4"/>',
    ),
  },
  {
    slug: "bazhu-tide-rider",
    ...first,
    kind: "animations",
    id: "8111d6ddb4ea2cb0",
    name: "Tide Rider",
    zh: "逐潮",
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
    mark: '<path d="M2 7c1.7-1.3 3.3-1.3 5 0s3.3 1.3 5 0 3.3-1.3 5 0 3.3 1.3 5 0"/><path d="M2 12c1.7-1.3 3.3-1.3 5 0s3.3 1.3 5 0 3.3-1.3 5 0 3.3 1.3 5 0"/><path d="M2 17c1.7-1.3 3.3-1.3 5 0s3.3 1.3 5 0 3.3-1.3 5 0 3.3 1.3 5 0"/>',
    icon: tile(
      "bazhu-tide-rider",
      "#f1b26a",
      '<circle cx="14" cy="13" r="6" fill="#fde3ad"/><path d="M0 40h64v24H0Z" fill="#2e7e8f"/><path d="M0 42c8-3 14 3 22 0s14-3 22 0 14 3 20 0" fill="none" stroke="#e9f6f2" stroke-width="2"/><circle cx="22" cy="47" r="11" fill="none" stroke="#24282c" stroke-width="3"/><path d="M22 36v22M11 47h22m-19-8 16 16m0-16L14 55" stroke="#24282c" stroke-width="1"/><path d="M36 27c-3 6-1 11 4 13" fill="none" stroke="#fbf4e6" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="22" r="7" fill="#fbf4e6"/><path d="m45 20 16 4-15 4Z" fill="#e8913a"/><path d="M46 26c5 4 10 3 14 0l-14 1Z" fill="#cf6f34"/><circle cx="41.5" cy="20" r="1.4" fill="#222"/>',
    ),
  },
  {
    slug: "bazhu-northern-tour",
    ...first,
    kind: "animations",
    id: "a02d541adc0853ba",
    name: "Northern Tour",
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
    mark: '<path d="M7 4l2 3 3-3 3 3 2-3v5H7z"/><path d="M2 20l6-8 4 5 3-3 7 6z"/>',
    icon: tile(
      "bazhu-northern-tour",
      "#24303f",
      '<circle cx="13" cy="13" r="4.5" fill="#f1e6c3"/><path d="M0 49h64v15H0Z" fill="#e7eff5"/><path d="M15 50v-5m8 5v-5m18 5v-5m8 5v-5" stroke="#f7f9fb" stroke-width="5" stroke-linecap="round"/><path d="M10 46c0-9 7-14 18-14h13c7 0 12 4 12 9v5Z" fill="#f7f9fb"/><path d="M48 34c5 0 10 3 11 7l-3 2h-8Z" fill="#f7f9fb"/><circle cx="49" cy="33" r="2.2" fill="#f7f9fb"/><circle cx="58" cy="41" r="1.2" fill="#24303f"/><circle cx="52.5" cy="37" r="1" fill="#24303f"/><path d="m27 33 2-11h9l2 11Z" fill="#b5332b"/><path d="M27 33h13" stroke="#24303f" stroke-width="1.5"/><circle cx="33.5" cy="18" r="3.6" fill="#f0c7a2"/><path d="M27 12h13v2.2H27Z" fill="#141414"/><path d="M28.5 14.5v4m10-4v4" stroke="#141414" stroke-width="1"/>',
    ),
  },
  {
    slug: "bazhu-pelican-svg",
    ...first,
    kind: "animations",
    id: "dacce0be022b2b5f",
    name: "Pelican on a Bicycle (SVG)",
    zh: "鹈鹕骑自行车",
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
    mark: '<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><circle cx="15" cy="5" r="1"/><path d="M12 17.5V14l-3-3 4-3 2 3h2"/>',
    icon: tile(
      "bazhu-pelican-svg",
      "#8fcfe8",
      '<path d="M0 52h64v12H0Z" fill="#5eac6a"/><circle cx="17" cy="44" r="8.5" fill="none" stroke="#22344a" stroke-width="2.5"/><circle cx="47" cy="44" r="8.5" fill="none" stroke="#22344a" stroke-width="2.5"/><path d="m17 44 11-12h14l5 12M28 32l6 12H17m25-12-2-4" fill="none" stroke="#e2523a" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="30" cy="25" rx="9" ry="6" fill="#fff"/><path d="M35 22c2-3 3-6 3-9" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/><circle cx="39" cy="12" r="4.2" fill="#fff"/><path d="m42 11 13 3-12 3Z" fill="#f4a224"/><circle cx="39.5" cy="11" r="1" fill="#22344a"/><path d="M31 30v5" stroke="#f4a224" stroke-width="2" stroke-linecap="round"/>',
    ),
  },
  {
    slug: "bazhu-sea-breeze",
    ...first,
    kind: "animations",
    id: "e684b6d1a8bd365d",
    name: "Riding the Sea Breeze",
    zh: "乘着海风",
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
    mark: '<path d="M12.8 19.6A2 2 0 1 0 14 16H2"/><path d="M17.5 8a2.5 2.5 0 1 1 2 4H2"/><path d="M9.8 4.4A2 2 0 1 1 11 8H2"/>',
    icon: tile(
      "bazhu-sea-breeze",
      "#2b8a8b",
      '<path d="M5 17h16M3 25h11m-7 8h10" stroke="#bfeee5" stroke-width="2.5" stroke-linecap="round"/><path d="M0 56c10-3 20 3 32 0s22-3 32 0v8H0Z" fill="#1f6f73"/><circle cx="36" cy="45" r="12" fill="none" stroke="#143c3d" stroke-width="3"/><circle cx="36" cy="45" r="2" fill="#143c3d"/><path d="M36 45 30 33" stroke="#143c3d" stroke-width="2.5" stroke-linecap="round"/><path d="M25 30c0-6 6-9 12-8l8 2c2 4 0 9-5 10H29c-3 0-4-2-4-4Z" fill="#fffaf0"/><path d="M43 24c1-3 2-5 2-8" fill="none" stroke="#fffaf0" stroke-width="4" stroke-linecap="round"/><circle cx="46" cy="15" r="5" fill="#fffaf0"/><path d="m50 14 13 2-12 4Z" fill="#f2a541"/><circle cx="46.5" cy="14" r="1.2" fill="#143c3d"/>',
    ),
  },
  {
    slug: "bazhu-petal-tide",
    ...first,
    kind: "animations",
    id: "fdd5de2cfcca7abc",
    name: "Petal Tide",
    zh: "Petal Tide · 花潮",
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
    mark: '<path d="M12 2v2"/><path d="M7 7l5-3 5 3z"/><path d="M9 7v3"/><path d="M15 7v3"/><path d="M5 12l3-2h8l3 2z"/><path d="M8 12v4"/><path d="M16 12v4"/><path d="M3 17l3-1h12l3 1z"/><path d="M7 17v4"/><path d="M17 17v4"/><path d="M4 21h16"/>',
    icon: tile(
      "bazhu-petal-tide",
      "#f6d4de",
      '<path d="M0 51h64v13H0Z" fill="#7eb6c7"/><circle cx="9" cy="40" r="8" fill="#f096b1"/><circle cx="56" cy="43" r="6" fill="#f096b1"/><path d="M32 7v13" stroke="#6f2a2a" stroke-width="2" stroke-linecap="round"/><path d="M22 41h20v6H22Zm3-10h14v5H25Zm3-9h8v4h-8Z" fill="#ebcfae"/><path d="M12 47h40l-7-6H19Zm5-11h30l-6-5H23Zm5-10h20l-5-5H27Z" fill="#7a2c2c"/><path d="M9 47h46v4H9Z" fill="#5a4838"/><circle cx="17" cy="15" r="2" fill="#e8668f"/><circle cx="47" cy="22" r="1.8" fill="#e8668f"/><circle cx="51" cy="10" r="1.5" fill="#e8668f"/><circle cx="24" cy="56" r="1.6" fill="#f7c6d6"/><circle cx="40" cy="58" r="1.6" fill="#f7c6d6"/>',
    ),
  },
];
