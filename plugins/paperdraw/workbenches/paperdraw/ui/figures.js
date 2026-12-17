/** The export and all candidate previews use the same self-contained, editable SVG. */
const palettes = {
  ocean: ["#145d91", "#bd531b", "#087768", "#805596", "#916915", "#ad4262"],
  earth: ["#8e462e", "#1e7068", "#626197", "#9c7514", "#426180", "#973e6f"],
  mono: ["#181818", "#757575", "#454545", "#a7a7a7", "#303030", "#8e8e8e"],
};
const fonts = {
  sans: "Arial, Helvetica, 'Noto Sans CJK SC', 'Microsoft YaHei', sans-serif",
  serif: "Georgia, 'Times New Roman', 'Noto Serif CJK SC', SimSun, serif",
};
const ink = "#172430";
const muted = "#475766";
const axis = "#616e78";
const grid = "#dce2e7";
const languages = {
  en: {
    invalid: "Check the figure settings and remove unsupported characters.",
    csv: "Use comma-separated values with a header row and quote fields containing commas.",
    headings: "Use a named x column and 1–6 series with distinct names.",
    pointCount: "Provide 2–200 observations for a line chart.",
    barCount: "Provide 1–24 groups for a bar chart.",
    category: "Each row needs a distinct x value or category.",
    numeric: "Use a finite decimal number in every value column.",
    precision:
      "Rescale the values or subtract a common offset to preserve precision.",
    flow: "Enter 2–8 stages, one per line. Use Stage | Description or just Stage.",
    overflow:
      "Some labels are shortened. Shorten the wording or reduce the type size before export.",
    dense:
      "Some x labels are hidden to avoid overlap. All observations are plotted.",
    crowded:
      "Some marks are very close. Consider splitting the series or the x range.",
    missing: "Add axis labels and units where relevant before submission.",
    row: (n) => `Row ${n}`,
    kinds: { line: "Line chart", bar: "Bar chart", flow: "Method diagram" },
  },
  zh: {
    invalid: "请检查绘图设置，移除不支持的字符。",
    csv: "请在首行填写列名，用逗号分隔各列，包含逗号的字段请用双引号括起。",
    headings:
      "首列为横轴，另需 1 至 6 个系列。请填写列名，各系列名称不可重复。",
    pointCount: "折线图需要 2 至 200 行数据。",
    barCount: "柱状图需要 1 至 24 组数据。",
    category: "每行的横轴值或类别不能为空或重复。",
    numeric: "每个数值单元格都需要填写有效数字。",
    precision: "请调整数值单位或减去公共偏移量，以保留绘图精度。",
    flow: "请每行填写一个步骤，共 2 至 8 步。可单写步骤名，也可用「步骤名 | 说明」。",
    overflow: "部分标签显示不全，请在导出前精简文字或缩小字号。",
    dense: "已隐藏部分横轴标签以免重叠，图中保留了全部数据点。",
    crowded: "部分标记过于密集，建议按系列或横轴区间分图。",
    missing: "投稿前请补充适用的坐标轴标题和单位。",
    row: (n) => `第 ${n} 行`,
    kinds: { line: "折线图", bar: "柱状图", flow: "方法流程图" },
  },
};

export function sampleFigure(kind, lang = "en") {
  const zh = lang === "zh";
  const base = {
    kind,
    variant: 0,
    palette: "ocean",
    font: "sans",
    fontSize: 16,
    xLabel: "",
    yLabel: "",
  };
  if (kind === "flow")
    return {
      ...base,
      source: zh
        ? "图像分块 | 将输入切分为不重叠的图块\n特征编码 | 通过自注意力融合上下文信息\n全局池化 | 对图块特征取平均值\n分类预测 | 输出各类别的概率"
        : "Patches | Split the input image into patches\nEncoder | Mix context via self-attention\nPooling | Average the patch vectors\nClassifier | Predict a score for each class",
    };
  if (kind === "bar") {
    const xLabel = zh ? "评估任务" : "Evaluation task";
    return {
      ...base,
      xLabel,
      yLabel: zh ? "推理时延 (ms)" : "Inference latency (ms)",
      source: zh
        ? "评估任务,基线,剪枝,量化\n图像,84,66,45\n语音,118,89,72\n文本,68,47,31\n视频,149,113,85"
        : "Task,Baseline,Pruned,Quantized\nImage,84,66,45\nSpeech,118,89,72\nText,68,47,31\nVideo,149,113,85",
    };
  }
  if (kind !== "line") throw Error(languages[zh ? "zh" : "en"].invalid);
  const names = zh
    ? "数据占比,联合训练,微调,冻结编码器"
    : "Data,Joint training,Fine-tuning,Frozen encoder";
  return {
    ...base,
    xLabel: zh ? "训练数据占比 (%)" : "Training data (%)",
    yLabel: zh ? "验证集准确率 (%)" : "Validation accuracy (%)",
    source: `${names}\n10,67.5,63.8,61.2\n25,74.6,70.0,65.2\n40,79.2,74.3,68.4\n55,82.1,77.6,69.0\n70,84.7,79.7,71.0\n85,86.1,80.1,72.8\n100,87.8,81.9,72.1`,
  };
}

// CSV fields may contain escaped quotes, commas and line breaks. Never let an
// empty cell silently become a measured zero through Number("").
function readCSV(input, t) {
  const rows = [];
  let cells = [];
  const field = /(?:[ \t]*"((?:[^"]|"")*)"[ \t]*|([^",\n]*))(,|\n|$)/y;
  while (field.lastIndex < input.length) {
    const match = field.exec(input);
    if (!match) throw Error(`${t.row(rows.length + 1)} · ${t.csv}`);
    const [, quoted, plain, sep] = match;
    cells.push(
      (plain ?? quoted.replaceAll('""', '"')).trim().replace(/\s+/gu, " "),
    );
    if (sep !== ",") {
      if (cells.length > 1 || cells[0]) rows.push(cells);
      cells = [];
    }
  }
  if (cells.length) throw Error(t.csv);
  return rows;
}

const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
function number(s, t, row) {
  const n = Number(s);
  if (!decimal.test(s) || !Number.isFinite(n))
    throw Error(`${t.row(row)} · ${t.numeric}`);
  if (
    Math.abs(n) > 1e100 ||
    (n !== 0 && Math.abs(n) < 1e-100) ||
    (!n && /[1-9]/.test(s.split(/[eE]/)[0]))
  )
    throw Error(t.precision);
  return n;
}
function readChart(input, bar, t) {
  const [header = [], ...rows] = readCSV(input, t);
  const [xName, ...series] = header;
  if (
    !xName ||
    !series.length ||
    series.length > 6 ||
    series.includes("") ||
    new Set(series).size !== series.length
  )
    throw Error(t.headings);
  if (
    bar
      ? rows.length < 1 || rows.length > 24
      : rows.length < 2 || rows.length > 200
  )
    throw Error(bar ? t.barCount : t.pointCount);
  const numeric = !bar && rows.every(([name]) => decimal.test(name));
  const keys = new Set();
  const points = rows.map(([name, ...values], i) => {
    const row = i + 2;
    if (series.length !== values.length)
      throw Error(`${t.row(row)} · ${t.csv}`);
    const x = numeric ? number(name, t, row) : i;
    const key = numeric ? x : name;
    if (!name || keys.has(key)) throw Error(`${t.row(row)} · ${t.category}`);
    keys.add(key);
    return { name, x, ys: values.map((v) => number(v, t, row)) };
  });
  // Numeric x coordinates represent distances. Categorical order follows the paper.
  if (numeric) points.sort((a, b) => a.x - b.x);
  return { xName, series, points };
}

// Extend to whole ticks, explicitly including zero for every bar scale.
function scale(values, bar, t) {
  let min = Math.min(...values),
    max = Math.max(...values);
  if (bar) {
    min = Math.min(min, 0);
    max = Math.max(max, 0);
  }
  if (min === max) {
    const pad = Math.abs(min) / 10 || 1;
    if (!bar) min -= pad;
    max += pad;
  }
  if (max - min < 1e-11 * Math.max(Math.abs(max), Math.abs(min)))
    throw Error(t.precision);
  const rough = (max - min) / 6;
  const unit = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 2.5, 5, 10].find((n) => n * unit >= rough) * unit;
  const low = Math.floor(min / step),
    high = Math.ceil(max / step);
  // Multiply integer tick indices once, rather than accumulating floating point steps.
  const ticks = Array.from({ length: high - low + 1 }, (_, i) => {
    const value = (low + i) * step;
    const clean = Number(value.toPrecision(14));
    const label =
      !clean || (Math.abs(clean) >= 0.0001 && Math.abs(clean) < 1e6)
        ? String(clean)
        : clean.toExponential();
    return { value, label: label.replaceAll("-", "−") };
  });
  return { ticks, fraction: (value) => (value / step - low) / (high - low) };
}

const fmt = (n) => Number(n.toFixed(3));
const escapeXML = (s) =>
  s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
function path(d, color, width = 1) {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
}
function box(x, y, w, h, color, attrs = "") {
  return `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${fmt(h)}" fill="${color}"${attrs}/>`;
}
function label(x, y, s, size, anchor = "middle", color = ink, weight = 400) {
  return `<text x="${fmt(x)}" y="${fmt(y + size * 0.33)}" font-size="${fmt(size)}" fill="${color}" font-weight="${weight}" text-anchor="${anchor}">${escapeXML(s)}</text>`;
}
function block(x, y, lines, size, anchor, color, weight) {
  return lines
    .map((s, i) =>
      label(
        x,
        y + (i - (lines.length - 1) / 2) * size * 1.3,
        s,
        size,
        anchor,
        color,
        weight,
      ),
    )
    .join("");
}

// Conservative advances keep wrapping independent of fonts installed on the host.
function advance(c) {
  if (/[ilI.,;:! ']/.test(c)) return 0.36;
  if (/[MW@%]/.test(c)) return 1;
  if (/[A-Z]/.test(c)) return 0.78;
  if (c.codePointAt(0) > 0x2fff) return 1.05;
  if (/[a-z0-9]/.test(c)) return 0.61;
  return 0.8;
}
function measure(s, size) {
  return Array.from(s).reduce((width, c) => width + advance(c) * size, 0);
}
function wrap(ctx, text, size, space, limit = 2) {
  const lines = [];
  let run = "",
    width = 0;
  for (const token of text.match(/[a-zA-Z0-9_.]+-?|./gu) ?? []) {
    const w = measure(token, size);
    if (width + w > space && w <= space && run.trim()) {
      lines.push(run.trim());
      run = "";
      width = 0;
    }
    for (const c of token) {
      const cw = advance(c) * size;
      if (width + cw > space && run.trim()) {
        lines.push(run.trim());
        run = "";
        width = 0;
      }
      if (!run && !c.trim()) continue;
      run += c;
      width += cw;
    }
  }
  if (run.trim()) lines.push(run.trim());
  if (lines.length > limit) {
    ctx.warnings.add(ctx.t.overflow);
    lines.length = limit;
    const last = Array.from(lines[limit - 1]);
    while (last.length && measure(last.join(""), size) + size > space)
      last.pop();
    lines[limit - 1] = last.join("").trimEnd() + "…";
  }
  return lines;
}

const dashes = ["", "10 5", "3 5", "12 5 2 5", "2 4 7 4", "14 4 4 4 4 4"];
function trace(coords, k, color) {
  const dash = k ? ` stroke-dasharray="${dashes[k]}"` : "";
  const points = coords.map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(" ");
  return `<polyline points="${points}" stroke="${color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"${dash}/>`;
}
function marker(x, y, k, color) {
  const attrs = `fill="#ffffff" stroke="${color}" stroke-width="2.5"`;
  if (!k) return `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="4.6" ${attrs}/>`;
  const shape = [
    null,
    [
      [0, -6],
      [5.6, 4],
      [-5.6, 4],
    ],
    [
      [-4, -4],
      [4, -4],
      [4, 4],
      [-4, 4],
    ],
    [
      [0, -6],
      [6, 0],
      [0, 6],
      [-6, 0],
    ],
    [
      [0, 6],
      [5.6, -4],
      [-5.6, -4],
    ],
    [
      [-5, 0],
      [-2.5, -4.4],
      [2.5, -4.4],
      [5, 0],
      [2.5, 4.4],
      [-2.5, 4.4],
    ],
  ][k];
  const points = shape
    .map(([dx, dy]) => `${fmt(x + dx)},${fmt(y + dy)}`)
    .join(" ");
  return `<polygon points="${points}" ${attrs} stroke-linejoin="round"/>`;
}
function key(ctx, k, x, y) {
  const color = ctx.colors[k];
  return ctx.bar
    ? box(x + 7, y - 7, 20, 14, color)
    : trace(
        [
          [x, y],
          [x + 34, y],
        ],
        k,
        color,
      ) + marker(x + 17, y, k, color);
}

function legend(ctx, series, width) {
  const { size } = ctx;
  if (ctx.variant === 0) {
    const rows = [{ width: 0, items: [] }];
    for (const [k, name] of series.entries()) {
      const lines = wrap(ctx, name, size, width - 100);
      const itemWidth = 62 + Math.max(...lines.map((s) => measure(s, size)));
      let row = rows.at(-1);
      if (row.width + itemWidth > width - 30) {
        row = { width: 0, items: [] };
        rows.push(row);
      }
      row.width += itemWidth;
      row.items.push({ k, lines, itemWidth });
    }
    let body = "",
      top = 10;
    for (const row of rows) {
      let x = (width - row.width) / 2 + 10;
      const h =
        Math.max(...row.items.map((m) => m.lines.length)) * size * 1.3 + 12;
      for (const { k, lines, itemWidth } of row.items) {
        body +=
          key(ctx, k, x, top + h / 2) +
          block(x + 43, top + h / 2, lines, size, "start");
        x += itemWidth;
      }
      top += h;
    }
    return { body, top: top + 17, right: 30, items: [], height: 0 };
  }
  const textWidth = Math.min(
    200,
    Math.max(...series.map((s) => measure(s, size))) + 4,
  );
  const items = series.map((s, k) => {
    const lines = wrap(ctx, s, size, textWidth, 3);
    return { k, lines, h: lines.length * size * 1.3 + 14 };
  });
  return {
    body: "",
    top: 30,
    right: textWidth + 83,
    items,
    height: items.reduce((sum, m) => sum + m.h, 0),
  };
}

// Place end labels near their own series, separating ties in both directions.
function sideLegend(ctx, items, right, top, bottom, lastY) {
  if (!items.length) return "";
  const direct = ctx.variant === 2;
  if (direct) items.sort((a, b) => lastY[a.k] - lastY[b.k]);
  let cursor = direct
    ? top
    : (top + bottom - items.reduce((s, m) => s + m.h, 0)) / 2;
  for (const item of items) {
    item.y = Math.max(cursor + item.h / 2, direct ? lastY[item.k] : 0);
    cursor = item.y + item.h / 2;
  }
  cursor = bottom;
  for (const item of items.toReversed()) {
    item.y = Math.min(cursor - item.h / 2, item.y);
    cursor = item.y - item.h / 2;
  }
  return items
    .map(({ k, y, lines }) => {
      const color = ctx.colors[k];
      const symbol = direct
        ? path(
            `M${fmt(right + 7)} ${fmt(lastY[k])} L${fmt(right + 34)} ${fmt(y)} H${fmt(right + 44)}`,
            color,
            1.5,
          ) + marker(right + 44, y, k, color)
        : key(ctx, k, right + 13, y);
      return symbol + block(right + 57, y, lines, ctx.size, "start");
    })
    .join("");
}

function axisTitle(ctx, s, space, x, y, rotate = false) {
  if (!s) return "";
  const lines = wrap(ctx, s, ctx.size, space, 1);
  const title = block(x, y, lines, ctx.size, "middle", ink, 600);
  return rotate
    ? `<g transform="rotate(-90 ${fmt(x)} ${fmt(y)})">${title}</g>`
    : title;
}
function chart(ctx, input, xLabel, yLabel) {
  const { size, t, warnings, colors, bar } = ctx;
  const data = readChart(input, bar, t);
  const { points, series } = data;
  const scales = scale(
    points.flatMap((p) => p.ys),
    bar,
    t,
  );
  xLabel ??= data.xName;
  if (!xLabel || !yLabel) warnings.add(t.missing);
  if (bar && ctx.variant === 2)
    return horizontalBars(ctx, data, scales, xLabel, yLabel);
  const width = Math.max(
    800,
    bar
      ? Math.min(1800, points.length * Math.max(75, series.length * 12) + 230)
      : 800,
  );
  const { ticks, fraction } = scales;
  const leg = legend(ctx, series, width);
  const left = Math.ceil(
    Math.max(...ticks.map((p) => measure(p.label, size))) +
      25 +
      (yLabel ? 2.2 * size : 0),
  );
  const top = leg.top,
    right = width - leg.right;
  const plotWidth = right - left;
  const n = points.length;
  const slot = plotWidth / n;
  const first = points[0].x;
  const span = points.at(-1).x - first;
  const xs = points.map(
    ({ x }, i) =>
      left + (bar ? slot * (i + 0.5) : (plotWidth * (x - first)) / span),
  );
  const labels = points.map(({ name }, i) => {
    const x = xs[i];
    const lines = wrap(
      ctx,
      name,
      size,
      bar
        ? Math.max(slot - 6, 2 * size)
        : Math.max(82, Math.min(140, slot - 5)),
    );
    const w = Math.max(...lines.map((line) => measure(line, size)));
    const center = Math.max(w / 2 + 10, Math.min(x, width - w / 2 - 10));
    return { x, center, lines, w };
  });
  const depth = Math.max(...labels.map((l) => l.lines.length)) * size * 1.3;
  const footer = 26 + depth + (xLabel ? size * 1.9 : 0);
  const height = Math.ceil(
    Math.max(460, top + Math.max(300, leg.height) + footer),
  );
  const bottom = height - footer,
    plotHeight = bottom - top;
  const y = (value) => bottom - fraction(value) * plotHeight;
  let body = leg.body;
  for (const tick of ticks) {
    const yy = y(tick.value);
    body += path(`M${left} ${fmt(yy)}H${right}`, grid);
    body += label(left - 12, yy, tick.label, size, "end", muted);
  }
  body += path(`M${left} ${fmt(top)}V${fmt(bottom)}H${right}`, axis, 1.3);
  body += axisTitle(ctx, yLabel, plotHeight, 21, (bottom + top) / 2, true);
  body += axisTitle(
    ctx,
    xLabel,
    plotWidth,
    (left + right) / 2,
    height - size * 0.95,
  );
  let edge = -Infinity;
  const last = labels.at(-1);
  for (const [i, l] of labels.entries()) {
    const start = l.center - l.w / 2,
      end = l.center + l.w / 2;
    if (start < edge + 8 || (i < n - 1 && end + 8 > last.center - last.w / 2)) {
      warnings.add(t.dense);
      continue;
    }
    edge = end;
    body += path(`M${fmt(l.x)} ${fmt(bottom)}v6`, axis);
    body += block(
      l.center,
      bottom + 13 + depth / 2,
      l.lines,
      size,
      "middle",
      muted,
    );
  }
  if (bar) {
    const span = Math.min(slot * 0.76, series.length * 54) / series.length;
    const baseline = y(0);
    if (span < 6) warnings.add(t.crowded);
    for (const [i, p] of points.entries()) {
      p.ys.forEach((v, k) => {
        const x = xs[i] + (k - series.length / 2 + 0.055) * span;
        const yy = y(v);
        body += box(
          x,
          Math.min(yy, baseline),
          span * 0.89,
          Math.abs(baseline - yy),
          colors[k],
        );
      });
    }
    body += path(`M${left} ${fmt(baseline)}H${right}`, axis, 1.4);
  } else {
    const sparse = xs.every((x, i) => !i || x - xs[i - 1] > 11);
    if (!sparse) warnings.add(t.crowded);
    const stride = sparse ? 1 : Math.ceil((n * 16) / plotWidth);
    series.forEach((_, k) => {
      const coords = points.map((p, i) => [xs[i], y(p.ys[k])]);
      body += trace(coords, k, colors[k]);
      coords.forEach(([x, yy], i) => {
        if (i === n - 1 || (i % stride === 0 && xs.at(-1) - x > 10))
          body += marker(x, yy, k, colors[k]);
      });
    });
  }
  body += sideLegend(
    ctx,
    leg.items,
    right,
    top,
    bottom,
    points.at(-1).ys.map(y),
  );
  return { width, height, body };
}

function horizontalBars(ctx, { points, series }, scales, xLabel, yLabel) {
  const { size, colors, warnings, t } = ctx;
  const { ticks, fraction } = scales;
  const categoryWidth = Math.min(
    170,
    Math.max(...points.map((p) => measure(p.name, size))) + 10,
  );
  const nameWidth = Math.min(
    180,
    Math.max(...series.map((s) => measure(s, size))) + 10,
  );
  const left = 30 + categoryWidth + nameWidth + (xLabel ? 2 * size : 0);
  const widestTick = Math.max(...ticks.map((p) => measure(p.label, size)));
  const width = Math.ceil(
    Math.max(
      800,
      left +
        Math.max(416, (widestTick + 12) * ticks.length) +
        widestTick / 2 +
        32,
    ),
  );
  const right = width - widestTick / 2 - 14;
  const top = 14;
  const stride = Math.max(25, size * 1.45);
  const groupHeight = Math.ceil(Math.max(72, series.length * stride + 22));
  const height = Math.ceil(
    Math.max(
      400,
      top + groupHeight * points.length + size * (yLabel ? 4 : 2.3),
    ),
  );
  const bottom = height - size * (yLabel ? 4 : 2.3);
  const x = (v) => left + fraction(v) * (right - left);
  const zero = x(0);
  const names = series.map((s) => wrap(ctx, s, size, nameWidth, 1));
  if (points.length * series.length > 36) warnings.add(t.crowded);
  let body = axisTitle(ctx, xLabel, bottom - top, 21, (top + bottom) / 2, true);
  body += axisTitle(
    ctx,
    yLabel,
    right - left,
    (left + right) / 2,
    height - size * 0.95,
  );
  for (const tick of ticks) {
    body += path(`M${fmt(x(tick.value))} ${top}V${fmt(bottom)}`, grid);
    body += label(
      x(tick.value),
      bottom + size * 1.3,
      tick.label,
      size,
      "middle",
      muted,
    );
  }
  points.forEach(({ name, ys }, i) => {
    const cy = top + ((i + 0.5) * (bottom - top)) / points.length;
    const title = wrap(ctx, name, size, categoryWidth, 2);
    body += block(
      left - nameWidth - categoryWidth / 2 - 23,
      cy,
      title,
      size,
      "middle",
      ink,
      600,
    );
    ys.forEach((v, k) => {
      const y = cy + (k - (ys.length - 1) / 2) * stride;
      body += block(left - 12, y, names[k], size, "end", muted);
      body += box(
        Math.min(zero, x(v)),
        y - size * 0.49,
        Math.abs(x(v) - zero),
        size * 0.98,
        colors[k],
      );
    });
  });
  body += path(`M${fmt(zero)} ${top}V${fmt(bottom)}`, axis, 1.4);
  return { width, height, body };
}

function arrow(x, y, dx, dy) {
  const tx = x + dx,
    ty = y + dy;
  const u = Math.sign(dx),
    v = Math.sign(dy);
  const bx = tx - 9 * u,
    by = ty - 9 * v;
  const stem = path(`M${fmt(x)} ${fmt(y)} L${fmt(bx)} ${fmt(by)}`, axis, 2);
  const point = `M${fmt(tx)} ${fmt(ty)}L${fmt(bx - 5 * v)} ${fmt(by - 5 * u)}L${fmt(bx + 5 * v)} ${fmt(by + 5 * u)}Z`;
  return stem + `<path d="${point}" fill="${axis}"/>`;
}

function diagram(ctx, input) {
  const {
    t,
    size,
    variant,
    colors: [accent],
  } = ctx;
  const stages = input
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean)
    .map((row) => row.split("|").map((s) => s.trim()));
  if (
    stages.length < 2 ||
    stages.length > 8 ||
    stages.some(([name, desc, ...rest]) => !name || desc === "" || rest.length)
  )
    throw Error(t.flow);
  const width = 800;
  const gap = 40,
    margin = 26;
  const horizontal = variant === 0;
  const cols = horizontal
    ? Math.ceil(stages.length / (stages.length > 4 ? 2 : 1))
    : 1;
  const rows = Math.ceil(stages.length / cols);
  const indent = variant === 2 ? Math.min(72, 266 / (stages.length - 1)) : 0;
  const w =
    (width - margin * 2 - (cols - 1) * gap - indent * (rows - 1)) / cols;
  const headingSize = size * 1.12;
  const entries = stages.map(([name, note = ""]) => ({
    title: wrap(ctx, name, headingSize, w - (horizontal ? 24 : 102), 3),
    desc: wrap(ctx, note, size, w - (horizontal ? 26 : 102), 5),
  }));
  const headerHeight =
    Math.max(...entries.map((m) => m.title.length)) * headingSize * 1.3;
  const descHeight =
    Math.max(...entries.map((m) => m.desc.length)) * size * 1.3;
  const h = Math.ceil(
    (horizontal ? 80 : 36) +
      headerHeight +
      (descHeight ? descHeight + (horizontal ? 28 : 6) : 0),
  );
  const height = h * rows + gap * (rows - 1) + margin * 2;
  let body = "";
  for (const [i, { title, desc }] of entries.entries()) {
    const row = Math.floor(i / cols),
      col = i % cols;
    const direction = row % 2 ? -1 : 1;
    const x =
      margin +
      (direction === 1 ? col : cols - 1 - col) * (w + gap) +
      row * indent;
    const y = margin + row * (h + gap);
    const number = String(i + 1).padStart(2, "0");
    body += box(x, y, w, h, "#ffffff", ` stroke="${axis}" stroke-width="1.25"`);
    if (horizontal) {
      const mid = x + w / 2;
      body += box(x, y, w, 4, accent);
      body += label(mid, y + 30, number, size, "middle", accent, 700);
      body += block(
        mid,
        y + 54 + headerHeight / 2,
        title,
        headingSize,
        "middle",
        ink,
        700,
      );
      if (desc.length) {
        const rule = y + headerHeight + 68;
        body += path(`M${fmt(x + 16)} ${fmt(rule)}h${fmt(w - 32)}`, grid);
        body += block(
          mid,
          rule + 15 + descHeight / 2,
          desc,
          size,
          "middle",
          muted,
        );
      }
    } else {
      const cy = y + h / 2;
      body += box(x, y, 66, h, accent, ' fill-opacity="0.08"');
      body += label(x + 33, cy, number, size * 1.25, "middle", accent, 700);
      const th = title.length * headingSize * 1.3;
      const dh = desc.length * size * 1.3;
      body += block(
        x + 84,
        cy - (dh ? dh + 6 : 0) / 2,
        title,
        headingSize,
        "start",
        ink,
        700,
      );
      body += block(x + 84, cy + (th + 6) / 2, desc, size, "start", muted);
    }
    if (i < entries.length - 1) {
      body +=
        col < cols - 1
          ? arrow(
              x + (direction === 1 ? w + 4 : -4),
              y + h / 2,
              direction * (gap - 8),
              0,
            )
          : arrow(x + (w + indent) / 2, y + h + 4, 0, gap - 8);
    }
  }
  return { width, height, body };
}

export function renderFigure(spec, lang = "en") {
  const t = lang === "zh" ? languages.zh : languages.en;
  const {
    kind,
    source,
    xLabel,
    yLabel = "",
    palette = "ocean",
    font = "sans",
    variant = 0,
    fontSize: size = 16,
  } = spec ?? {};
  const valid = (s) =>
    typeof s === "string" &&
    !/[\p{Cs}\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/u.test(s);
  if (
    typeof kind !== "string" ||
    typeof palette !== "string" ||
    typeof font !== "string" ||
    !Object.hasOwn(t.kinds, kind) ||
    !Object.hasOwn(palettes, palette) ||
    !Object.hasOwn(fonts, font) ||
    ![0, 1, 2].includes(variant) ||
    !Number.isFinite(size) ||
    size < 14 ||
    size > 22 ||
    !valid(source) ||
    source.length > 100000 ||
    (xLabel !== undefined && (!valid(xLabel) || xLabel.length > 2000)) ||
    !valid(yLabel) ||
    yLabel.length > 2000
  )
    throw Error(t.invalid);
  const warnings = new Set();
  const ctx = {
    size,
    t,
    warnings,
    bar: kind === "bar",
    variant,
    colors: palettes[palette],
  };
  const input = source.replace(/\r\n?/g, "\n").trim();
  const { body, width, height } =
    kind === "flow"
      ? diagram(ctx, input)
      : chart(ctx, input, xLabel?.trim(), yLabel.trim());
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" font-family="${fonts[font]}"><title>${t.kinds[kind]}</title>${box(0, 0, width, height, "#ffffff")}${body}</svg>`;
  return { svg, width, height, warnings: [...warnings] };
}
