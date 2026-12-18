import { lang, t } from "./words.js";
import { readFigure } from "./svg.js";
import { renderFigure } from "./figures.js";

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
    return { figure: readFigure(source, lang), text: brief };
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
  return { figure: renderFigure(spec, lang), text: source };
}
export async function readSource(file) {
  if (file.size > 1500000) throw Error(t.tooLarge);
  try {
    return {
      name: file.name,
      ...sourceFile((await file.text()).replace(/^\uFEFF/, "")),
    };
  } catch (e) {
    throw e instanceof SyntaxError ? Error(t.invalid) : e;
  }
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
  // Avoid relying on an idle callback to finish a download after the author
  // has switched tabs. The pixel cap bounds the size of this one-off export.
  const url = canvas.toDataURL("image/png");
  if (!url.startsWith("data:image/png;")) throw Error(t.pngError);
  return url;
}
export async function download(figure, format, name, mm) {
  const a = document.createElement("a");
  a.href =
    format === "png"
      ? await raster(figure, mm)
      : URL.createObjectURL(
          new Blob([figure.svg], { type: "image/svg+xml;charset=utf-8" }),
        );
  a.download =
    (name.trim().replace(/[^\p{L}\p{N}_-]+/gu, "-") || "figure") + "." + format;
  document.body.append(a);
  a.click();
  a.remove();
  if (format === "svg") setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
