"use strict";

const bars = 16;
const endBeat = bars * 4 + 2;
let beat, duration;
// Each four-bar station has its own phrase. The optional third value is a sustain in beats.
const stations = [
  [
    [0, 0],
    [2, 1],
    [4, 1],
    [6, 0],
    [8, 0, 1.5],
    [10, 1],
    [12, 0],
    [14, 1],
  ],
  [
    [0, 1],
    [1.5, 0],
    [3, 1],
    [4, 0, 2],
    [7, 1],
    [8, 1],
    [9.5, 0],
    [11, 0],
    [12, 1, 2],
    [15, 0],
  ],
  [
    [0, 0, 2],
    [3, 1],
    [4, 0],
    [5.5, 1],
    [7, 0],
    [8, 1, 2],
    [11, 0],
    [12, 1],
    [13.5, 0],
    [15, 1],
  ],
  [
    [0, 1],
    [1, 0],
    [2, 1],
    [4, 0, 1.5],
    [6, 1],
    [7, 0],
    [8, 1],
    [9.5, 0],
    [11, 1],
    [12, 0, 1.5],
  ],
];
const fills = [
  [
    [1, 1],
    [3, 0],
    [7, 1],
    [11, 0],
    [13, 1],
    [15, 0],
  ],
  [
    [0.5, 0],
    [2.5, 1],
    [6.5, 0],
    [8.5, 1],
    [10.5, 0],
    [14.5, 1],
  ],
  [
    [2.5, 0],
    [4.5, 1],
    [6.5, 1],
    [10.5, 0],
    [12.5, 1],
    [14.5, 0],
  ],
  [
    [0.5, 0],
    [2.5, 0],
    [3.5, 1],
    [5.5, 0],
    [7.5, 1],
    [10.5, 1],
    [13.5, 1],
    [14, 0],
  ],
];
let route = 0;
let chart = [];
let mode = "standard",
  offsetMs = 0;
const modes = ["easy", "standard", "duet"];
const descriptions = zh
  ? [
      "只需点按，没有长音或双押。",
      words.intro,
      "金线连接的两个音符要同时击打，双押成功额外加 100 分。",
    ]
  : [
      "Single taps only. No holds or chords.",
      words.intro,
      "Press both lanes together on gold links. Each completed chord earns 100 extra points.",
    ];
const routes = ["tour", "encore", "plains", "summit", "rush"];
const recordKey = () =>
  "midnight-rhythm.route-bests" + (mode === "standard" ? "" : "." + mode);
function loadRecords() {
  const out = routes.map(() => 0);
  try {
    const values = JSON.parse(localStorage.getItem(recordKey()) || "[]");
    out.forEach((_, i) => {
      if (Number.isSafeInteger(values[i]) && values[i] > 0) out[i] = values[i];
    });
  } catch {}
  return out;
}
let records = loadRecords();
try {
  const ms = Number(localStorage.getItem("midnight-rhythm.delay"));
  if (Number.isFinite(ms) && Math.abs(ms) <= 180) offsetMs = ms;
} catch {}
$("variants").setAttribute("aria-label", zh ? "谱面难度" : "Chart difficulty");
modes.forEach((key, i) => {
  $(key).textContent = (
    zh ? ["轻松", "标准", "双押"] : ["Easy", "Standard", "Duet"]
  )[i];
  $(key).onclick = () => {
    if (!["ready", "done"].includes(phase)) return;
    mode = key;
    records = loadRecords();
    for (const id of modes)
      $(id).setAttribute("aria-pressed", String(id === mode));
    preview(route);
  };
});
const formatOffset = (ms) => (ms > 0 ? "+" : "") + ms + " ms";
const showDelay = () => {
  $("adjust").innerHTML =
    '<svg aria-hidden="true"><use href="#i-sync"/></svg><span></span>';
  const label = (zh ? "校准 " : "Timing ") + formatOffset(offsetMs);
  $("adjust").querySelector("span").textContent = label;
  $("adjust").setAttribute("aria-label", label);
};
showDelay();
$("sync-title").textContent = zh ? "音画校准" : "Timing calibration";
$("sync-copy").textContent = zh
  ? "经常偏晚就向右调，偏早则向左调。蓝牙耳机有延迟时，试试 +80 ms。"
  : "Move right if hits are consistently late or left if early. Try +80 ms for Bluetooth headphones.";
$("offset-label").textContent = zh ? "判定延时" : "Judgement offset";
$("zero").textContent = zh ? "归零" : "Reset";
$("apply").textContent = zh ? "应用" : "Apply";
$("offset").oninput = () => {
  $("offset-value").textContent = formatOffset(Number($("offset").value));
};
$("zero").onclick = () => {
  $("offset").value = 0;
  $("offset").oninput();
};
$("adjust").onclick = () => {
  $("offset").value = offsetMs;
  $("offset").oninput();
  $("sync").showModal();
};
$("apply").onclick = () => {
  offsetMs = Number($("offset").value);
  try {
    localStorage.setItem("midnight-rhythm.delay", String(offsetMs));
  } catch {}
  showDelay();
  $("sync").close();
};
function chooseRoute(index) {
  route = index;
  document.querySelector(".stage").dataset.track = routes[index];
  const track = clubTracks[route - 2];
  beat = 60 / (track?.bpm ?? 112);
  duration = (track?.beats ?? endBeat) * beat;
  $("bpm").textContent = String(track?.bpm ?? 112);
  chart = track
    ? clubChart(track)
    : stations.flatMap((phrase, section) => {
        const steps = route
          ? [...phrase, ...fills[section]].sort((a, b) => a[0] - b[0])
          : phrase;
        return steps.map(([step, lane, length = 0]) => ({
          time: (2 + 16 * section + step) * beat,
          lane,
          length: length * beat,
        }));
      });
  chart = arrangeChart(chart, mode, beat);
  $("track").textContent =
    track?.title ?? (route ? words.encoreTrack : words.track);
  routes.forEach((id, i) => {
    $(id).setAttribute("aria-pressed", String(i === route));
  });
}
routes.forEach((id, i) => {
  $(id).setAttribute("aria-label", words.routes[i]);
  const art = document.createElement("span");
  art.className = "artwork";
  art.dataset.art = i;
  const caption = document.createElement("b");
  caption.textContent = words.routes[i];
  $(id).replaceChildren(art, caption);
  const tempo = document.createElement("small");
  tempo.textContent = (clubTracks[i - 2]?.bpm ?? 112) + " BPM";
  $(id).append(tempo);
});
chooseRoute(0);
for (const [index, id] of routes.entries())
  $(id).onclick = () => {
    if (phase === "starting" || phase === "playing") return;
    preview(index);
  };
