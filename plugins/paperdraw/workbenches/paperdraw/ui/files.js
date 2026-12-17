import { lang, t } from "./words.js";
import { readFigure } from "./svg.js";
import { renderFigure, sampleFigure } from "./figures.js";

export const vector = (figure, brief = "") => ({
  kind: "svg",
  source: figure.svg,
  brief,
});
export const preview = (spec) =>
  spec.kind === "svg"
    ? readFigure(spec.source, lang)
    : renderFigure(spec, lang);

function sourceFile(text) {
  const file = JSON.parse(text);
  if (
    file?.paperdraw !== 1 ||
    typeof file.source !== "string" ||
    file.source.length > 120000
  )
    throw Error(t.invalid);
  const {
    kind,
    source,
    xLabel,
    yLabel,
    variant,
    palette,
    font,
    fontSize,
    brief = "",
  } = file;
  if (kind === "svg") {
    if (typeof brief !== "string" || brief.length > 30000)
      throw Error(t.invalid);
    return vector(readFigure(source, lang), brief);
  }
  if (
    !["line", "bar", "flow"].includes(kind) ||
    ![0, 1, 2].includes(variant) ||
    !["ocean", "earth", "mono"].includes(palette) ||
    !["sans", "serif"].includes(font) ||
    !Number.isInteger(fontSize) ||
    ![xLabel, yLabel].every((v) => typeof v === "string" && v.length <= 100)
  )
    throw Error(t.invalid);
  const spec = {
    kind,
    source,
    xLabel,
    yLabel,
    variant,
    palette,
    font,
    fontSize,
  };
  preview(spec);
  return spec;
}
export async function importFile(file) {
  if (file.size > 1500000) throw Error(t.fileSize);
  const text = (await file.text()).replace(/^\uFEFF/, "").trim();
  if (!text) throw Error(t.invalid);
  const ext = file.name.split(".").pop().toLowerCase();
  if (ext === "json") {
    try {
      return sourceFile(text);
    } catch (e) {
      throw e instanceof SyntaxError ? Error(t.invalid) : e;
    }
  }
  if (text.length > 120000) throw Error(t.fileSize);
  if (ext === "svg") return vector(readFigure(text, lang));
  if (ext === "csv") {
    // A categorical file (or one row) can be a valid bar chart even when it is not a line series.
    const spec = {
      ...sampleFigure("line", lang),
      source: text,
      xLabel: "",
      yLabel: "",
    };
    try {
      preview(spec);
    } catch {
      spec.kind = "bar";
      preview(spec);
    }
    return spec;
  }
  if (["md", "tex", "txt"].includes(ext)) {
    if (text.length > 30000) throw Error(t.fileSize);
    return { excerpt: text };
  }
  throw Error(t.formats);
}
export function imageURL(figure) {
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(figure.svg);
}

export function pixels(figure, mm) {
  const width = Math.round((mm / 25.4) * 600);
  const height = Math.round((width * figure.height) / figure.width);
  if (height > 16384 || width * height > 32000000) throw Error(t.pngError);
  return { width, height };
}
async function raster(figure, mm) {
  const { width, height } = pixels(figure, mm);
  const img = new Image();
  img.src = imageURL(figure);
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);
  const blob = await new Promise((resolve) =>
    canvas.toBlob(resolve, "image/png"),
  );
  if (!blob) throw Error(t.pngError);
  return blob;
}
export async function download(figure, spec, format, name, mm) {
  const blob =
    format === "png"
      ? await raster(figure, mm)
      : format === "json"
        ? new Blob([JSON.stringify({ paperdraw: 1, ...spec }, null, 2)], {
            type: "application/json",
          })
        : new Blob([figure.svg], { type: "image/svg+xml;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download =
    (name.trim().replace(/[^\p{L}\p{N}_-]+/gu, "-") || "figure") + "." + format;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
