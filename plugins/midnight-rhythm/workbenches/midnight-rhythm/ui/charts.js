// Each cell is an eighth note. Uppercase extends a hit through the next two cells.
const clubTracks = [
  {
    title: "Plains Stage",
    file: "./plains.mp3",
    bpm: 125,
    beats: 120,
    bars: [
      "d.u.d.u.",
      "d.u.ud..",
      "u.u.d.d.",
      "D...u.d.",
      "ud..d.u.",
      "d.duu.d.",
      "u.d.u.du",
      "U...d.u.",
      "u.dd..u.",
      "d.u.du..",
      "uu..d.ud",
      "D...U...",
    ],
    order: [
      0, 1, 2, 3, 0, 1, 2, 3, 4, 5, 6, 7, 4, 5, 6, 7, 8, 9, 10, 11, 8, 9, 10,
      11, 4, 5, 6, 7,
    ],
  },
  {
    // The source file name says 140. Its 152 beats span 62.8966 seconds.
    title: "Racing Game Result",
    file: "./summit.mp3",
    bpm: 145,
    beats: 152,
    bars: [
      "u..du.d.",
      "d.ud..u.",
      "u.d.d.uu",
      "D...u.d.",
      "du.d.u.d",
      "ud..du.d",
      "d.uu.d.u",
      "U...du.d",
      "dudu..d.",
      "u..dud.u",
      "ud.d..du",
      "D...U...",
      "u.du.dud",
      "d.ud.u.d",
      "udud.d.u",
      "D...u.u.",
    ],
    order: [
      0, 1, 2, 3, 0, 1, 2, 3, 4, 5, 6, 7, 4, 5, 6, 7, 8, 9, 10, 11, 8, 9, 10,
      11, 12, 13, 14, 15, 12, 13, 14, 15, 8, 9, 10, 11,
    ],
  },
];

function clubChart(track) {
  const beat = 60 / track.bpm;
  const notes = [];
  track.order.forEach((bar, i) => {
    [...track.bars[bar]].forEach((key, j) => {
      if (key === ".") return;
      notes.push({
        time: (4 + 4 * i + j / 2) * beat,
        lane: key.toLowerCase() === "u" ? 0 : 1,
        length: key === key.toUpperCase() ? beat : 0,
      });
    });
  });
  return notes;
}

// Virtual Rush has two sixteen-bar climaxes separated by a quieter bridge.
// A bar of count-in leaves the gates clear as the recording starts.
clubTracks.push({
  title: "Virtual Rush",
  file: "./virtual-rush.mp3",
  bpm: 120,
  beats: 317,
  bars: [
    "d...u...",
    "d...u.d.",
    "d.u.d.u.",
    "D...U...",
    "du..ud..",
    "u..du.d.",
    "ududd.u.",
    "d.uuD...",
    "u.duud.d",
    "dud.u.ud",
    "duuddudu",
    "U...d.u.",
    "d.duu.dd",
    "u.u.ddu.",
    "u...D...",
    "D.......",
  ],
  order: [
    0, 0, 1, 0, 1, 2, 3, 2, 4, 2, 5, 2, 4, 6, 7, 8, 9, 8, 6, 8, 9, 10, 7, 8, 9,
    8, 6, 12, 13, 10, 11, 3, 4, 5, 2, 3, 4, 2, 7, 1, 4, 2, 5, 6, 9, 12, 11, 8,
    10, 12, 9, 8, 10, 12, 7, 13, 10, 8, 9, 13, 10, 12, 11, 6, 5, 6, 7, 2, 4, 3,
    5, 2, 3, 1, 14, 0, 15,
  ],
});

// No hidden changes to the standard charts or their existing high scores.
function arrangeChart(source, mode, seconds) {
  if (mode === "easy") {
    let next = 0;
    return source
      .filter((n) => {
        if (n.time + 1e-5 < next) return false;
        next = n.time + seconds;
        return true;
      })
      .map((n) => ({ ...n, length: 0 }));
  }
  if (mode !== "duet") return source;
  let previousPair = -Infinity,
    holdUntil = -Infinity;
  return source.flatMap((n, i) => {
    const canPair =
      i >= 3 &&
      !n.length &&
      n.time > holdUntil + seconds * 0.5 &&
      n.time - previousPair >= seconds * 4 - 0.001 &&
      n.time - (source[i - 1]?.time ?? 0) >= seconds * 0.75 &&
      (source[i + 1]?.time ?? Infinity) - n.time >= seconds * 0.75;
    if (n.length) holdUntil = n.time + n.length;
    if (!canPair) return [n];
    previousPair = n.time;
    return [
      { ...n, pair: true },
      { ...n, pair: true, lane: 1 - n.lane },
    ];
  });
}
