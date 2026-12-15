"use strict";

// AudioContext schedules the original songs. A bundled recording is its own clock.
let audio = null,
  music = null,
  bus = null,
  noise = null,
  origin = 0,
  nextTick = 0,
  timer = 0,
  muted = false;
const elapsed = () =>
  music
    ? music.currentTime
    : audio
      ? Math.max(0, (audio.currentTime - origin) * tempo())
      : 0;
const chartTime = () => Math.max(0, elapsed() - (offsetMs * tempo()) / 1000);
function tone(hz, when, length, volume, wave = "sine", endHz = hz) {
  const osc = audio.createOscillator(),
    env = audio.createGain();
  osc.type = wave;
  osc.frequency.setValueAtTime(hz, when);
  osc.frequency.exponentialRampToValueAtTime(endHz, when + length);
  env.gain.setValueAtTime(0.0001, when);
  env.gain.exponentialRampToValueAtTime(volume, when + 0.012);
  env.gain.exponentialRampToValueAtTime(0.0001, when + length);
  osc.connect(env).connect(bus);
  osc.start(when);
  osc.stop(when + length + 0.02);
}
function hiss(when, length, volume, cutoff) {
  const src = audio.createBufferSource(),
    filter = audio.createBiquadFilter(),
    env = audio.createGain();
  src.buffer = noise;
  filter.type = "highpass";
  filter.frequency.value = cutoff;
  env.gain.setValueAtTime(volume, when);
  env.gain.exponentialRampToValueAtTime(0.0001, when + length);
  src.connect(filter).connect(env).connect(bus);
  src.start(when);
  src.stop(when + length);
}
const hz = (n) => 440 * Math.pow(2, (n - 69) / 12);
const roots = [50, 46, 53, 48],
  encoreRoots = [53, 48, 50, 46],
  encoreLead = [
    [12, 10, 7, 5, 3, 7, 10, 7],
    [7, 5, 3, 0, 3, 7, 5, 10],
    [5, 7, 12, 10, 7, 3, 5, 7],
    [10, 7, 5, 3, 7, 10, 12, 15],
  ],
  lead = [
    [0, 7, 10, 7, 12, 10, 7, 3],
    [0, 5, 7, 10, 7, 5, 3, 0],
    [0, 3, 7, 12, 10, 7, 3, 7],
    [0, 7, 5, 3, 0, 3, 5, 7],
  ];
function schedule() {
  if (phase !== "playing" && !audition) return;
  const stepDuration = beat / (2 * tempo());
  while (
    nextTick < endBeat * 2 &&
    origin + nextTick * stepDuration < audio.currentTime + 0.2
  ) {
    const tick = nextTick++,
      bar = Math.floor(tick / 8),
      pos = tick % 8,
      when = origin + tick * stepDuration;
    if (when < audio.currentTime - 0.03) continue;
    const section = Math.floor(bar / 4);
    const root =
      (route ? encoreRoots : roots)[bar % 4] + (section === 3 ? 5 : 0);
    if (bar >= bars) {
      if (pos === 0) tone(hz(62), when, beat * 1.8, 0.12);
      continue;
    }
    if (pos % 4 === 0) tone(130, when, 0.16, 0.28, "sine", 44);
    if (pos % 4 === 2) {
      hiss(when, 0.11, 0.11, 1250);
      tone(155, when, 0.09, 0.045, "triangle", 90);
    }
    if (section >= 2 && (pos === 3 || pos === 7))
      tone(hz(root + 19), when, beat * 0.18, 0.045, "sine");
    if (section === 1 && pos % 2 === 1)
      tone(hz(root + 24), when, beat * 0.24, 0.032, "sine");
    hiss(when, pos % 2 ? 0.055 : 0.035, pos % 2 ? 0.022 : 0.038, 5800);
    if (pos % 2 === 0)
      tone(
        hz(root - 12 + (pos === 6 ? 7 : 0)),
        when,
        beat * 0.7,
        0.17,
        "triangle",
      );
    if (pos === 0 || pos === 4) {
      for (const n of [0, bar % 4 === 0 || bar % 4 === 3 ? 3 : 4, 7])
        tone(hz(root + n + 12), when, beat * 1.22, 0.035, "sine");
    }
    if (route && (pos === 3 || pos === 6)) {
      tone(hz(root + 7), when, beat * 0.32, 0.09, "triangle");
    }
    const melody = route ? encoreLead : lead;
    const pitch = hz(
      root + 12 + melody[bar % 4][pos] + (bar >= 8 && bar < 12 ? 12 : 0),
    );
    if (pos !== 3 || bar % 2 === 1)
      tone(
        pitch,
        when,
        beat * (pos % 4 === 0 ? 0.75 : 0.36),
        pos % 2 ? 0.054 : 0.086,
        "triangle",
      );
  }
}
function syncSound() {
  if (music) music.muted = muted;
  if (bus) bus.gain.setTargetAtTime(muted ? 0 : 0.64, audio.currentTime, 0.015);
  $("sound").setAttribute("aria-pressed", String(!muted));
  $("sound").innerHTML = muted
    ? '<svg aria-hidden="true"><use href="#i-muted"/></svg>'
    : '<svg aria-hidden="true"><use href="#i-volume"/></svg>';
}
$("sound").onclick = () => {
  muted = !muted;
  if (muted) stopPreview();
  setListening(false);
  syncSound();
};
syncSound();

function stopSound() {
  clearInterval(timer);
  if (music) {
    music.pause();
    music.removeAttribute("src");
    music.load();
    music = null;
  }
  if (audio && audio.state !== "closed") void audio.close().catch(() => {});
  audio = bus = noise = null;
}
function prepareSound() {
  stopSound();
  nextTick = Math.max(0, Math.ceil((trackOrigin() * 2) / beat - 1e-6));
  if (route >= 2) {
    music = new Audio(clubTracks[route - 2].file);
    music.volume = 0.72;
    music.playbackRate = tempo();
    music.preservesPitch = true;
    if (drill) music.currentTime = trackOrigin();
  }
  audio = new (window.AudioContext || window.webkitAudioContext)();
  bus = audio.createGain();
  bus.connect(audio.destination);
  if (!music) {
    noise = audio.createBuffer(
      1,
      Math.ceil(audio.sampleRate * 0.16),
      audio.sampleRate,
    );
    const v = noise.getChannelData(0);
    for (let i = 0; i < v.length; i++) v[i] = Math.random() * 2 - 1;
  }
  syncSound();
}
async function resumeSound(resume) {
  // A media promise can stay pending indefinitely if the workbench stops serving bytes.
  // Start both operations inside the original input gesture for mobile audio policies.
  const context = audio;
  let timeout;
  try {
    await Promise.race([
      Promise.all([audio.resume(), music?.play()]),
      new Promise((_, reject) => {
        timeout = setTimeout(
          () => reject(new Error("Audio start timeout")),
          10000,
        );
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
  if (context !== audio) return;
  if (music && Number.isFinite(music.duration)) duration = music.duration;
  if (!resume) origin = audio.currentTime + 0.12 - trackOrigin() / tempo();
}
function startSchedule() {
  clearInterval(timer);
  if (!music) {
    schedule();
    timer = setInterval(schedule, 35);
  }
}
function pauseSound() {
  clearInterval(timer);
  music?.pause();
  if (audio?.state === "running") void audio.suspend().catch(() => {});
}
