// An exported figure can be opened as a document. Keep the same static subset
// when reading from the editor, an uploaded file or an Agent response.
const NS = "http://www.w3.org/2000/svg";
const limit = 120000;
const common =
  "id transform fill fill-opacity fill-rule opacity stroke stroke-width stroke-opacity stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray stroke-dashoffset font-family font-size font-weight font-style letter-spacing text-anchor dominant-baseline alignment-baseline baseline-shift vector-effect";
const arrow = "marker-start marker-mid marker-end";
const position = "x y dx dy rotate textLength lengthAdjust";
const attributes = new Map(
  Object.entries({
    svg: "width height viewBox preserveAspectRatio version role aria-label aria-labelledby",
    title: "",
    desc: "",
    defs: "",
    marker:
      "markerWidth markerHeight markerUnits orient refX refY viewBox preserveAspectRatio",
    g: "",
    rect: "x y width height rx ry",
    circle: "cx cy r",
    ellipse: "cx cy rx ry",
    path: "d " + arrow,
    line: "x1 y1 x2 y2 " + arrow,
    polyline: "points " + arrow,
    polygon: "points " + arrow,
    text: position,
    tspan: position,
  }).map(([tag, names]) => [tag, new Set((common + " " + names).split(" "))]),
);
const id = /^[A-Za-z_][\w.-]*$/;
const color = /^(?:#[\da-f]{3,8}|[a-z]+|(?:rgba?|hsla?)\([\d.,%/+\s-]+\))$/i;
const transform =
  /^(?:(?:matrix|translate|scale|rotate|skewX|skewY)\([\d.,eE+\s-]+\)[\s,]*)+$/;

function plain(name, value) {
  switch (name) {
    case "fill":
    case "stroke":
      return (
        value === "none" || (color.test(value) && CSS.supports("color", value))
      );
    case "transform":
      return transform.test(value);
    case "font-family":
      return /^[\p{L}\p{M}\p{N}\s'"._,-]+$/u.test(value);
    case "aria-label":
      return true; // Serialized as a quoted attribute on the root.
    default:
      return /^[\w\s.,%+-]+$/.test(value);
  }
}

const number = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
function extent(value) {
  return Number.isFinite(value) && value >= 1 && value <= 10000;
}
function dimensions(root, fail) {
  const size = (name) => {
    if (!root.hasAttribute(name)) return;
    const token = root.getAttribute(name).trim().replace(/px$/, "");
    if (!number.test(token) || !extent(Number(token))) fail();
    return Number(token);
  };
  let width = size("width"),
    height = size("height");
  const box = root
    .getAttribute("viewBox")
    ?.trim()
    .split(/\s*,\s*|\s+/);
  if (
    box &&
    (box.length !== 4 ||
      !box.every((n) => number.test(n) && Number.isFinite(Number(n))))
  )
    fail();
  const [x, y, w, h] = box ? box.map(Number) : [0, 0, width, height];
  const valid = (a, b) =>
    extent(a) && extent(b) && Math.max(a / b, b / a) <= 20;
  if (!valid(w, h)) fail();
  width ??= height === undefined ? w : (height * w) / h;
  height ??= (width * h) / w;
  if (!valid(width, height)) fail();
  return {
    width,
    height,
    viewBox: [x, y, w, h].join(" "),
    mismatch: Math.abs((width * h) / (height * w) - 1) > 0.01,
  };
}

export function readFigure(text, lang = "en") {
  const local = (en, zh) => (lang === "zh" ? zh : en);
  const reject = (en, zh) => {
    throw new Error(local(en, zh));
  };
  const tooLarge = () =>
    reject(
      "Keep the SVG to 120,000 characters or fewer.",
      "SVG 长度不能超过 120,000 个字符。",
    );
  const unsafe = () =>
    reject(
      "Use static SVG shapes and text without scripts, styles or external files.",
      "请使用静态 SVG 图形和文字，移除脚本、样式和外部文件。",
    );
  if (typeof text !== "string" || text.length > limit) tooLarge();
  const source = text.trim();
  if (/<!DOCTYPE|<!ENTITY|<\?/i.test(source.replace(/^<\?xml\s[^?]*\?>/, "")))
    unsafe();
  const doc = new DOMParser().parseFromString(source, "application/xml");
  const root = doc.documentElement;
  if (
    root.nodeName !== "svg" ||
    doc.querySelector("parsererror") ||
    (root.namespaceURI !== null && root.namespaceURI !== NS)
  ) {
    reject(
      "Expected a well-formed SVG document.",
      "请输入格式正确的 SVG 文档。",
    );
  }
  const { width, height, viewBox, mismatch } = dimensions(root, () =>
    reject(
      "Set a width and height or a viewBox. Sizes must be 1–10,000 px, with at most a 20:1 aspect ratio.",
      "请设置宽高或 viewBox，宽高需在 1–10,000 像素内，长边不超过短边的 20 倍。",
    ),
  );
  const unsupported = (name) =>
    reject(
      `Unsupported SVG element or attribute “${name.slice(0, 48)}”. Use static shapes and text.`,
      `不支持 SVG 元素或属性「${name.slice(0, 48)}」，请使用静态图形和文字。`,
    );
  const output = document.implementation.createDocument(NS, "svg");
  const ids = new Set(),
    markers = new Set(),
    references = new Set();

  function copy(element, target, depth, inMarker) {
    const tag = element.nodeName;
    const allowed = attributes.get(tag);
    if (
      depth > 32 ||
      (depth && tag === "svg") ||
      element.namespaceURI !== root.namespaceURI
    )
      unsafe();
    for (const attr of element.attributes) {
      const name = attr.name,
        value = attr.value.trim();
      if (element === root && name === "xmlns" && value === NS) continue;
      if (!allowed.has(name)) unsupported(name);
      if (name === "id") {
        if (!id.test(value) || ids.has(value)) unsafe();
        ids.add(value);
        if (tag === "marker") markers.add(value);
      } else if (name.startsWith("marker-")) {
        // Never let an arrowhead recursively draw another arrowhead.
        const match = /^url\(#([\w.-]+)\)$/.exec(value);
        if (inMarker || !match) unsafe();
        references.add(match[1]);
      } else if (!plain(name, value)) unsafe();
      target.setAttribute(name, value);
    }
    const label = ["text", "tspan", "title", "desc"].includes(tag);
    for (const child of element.childNodes) {
      if (child.nodeType === Node.COMMENT_NODE) continue;
      if (
        child.nodeType === Node.TEXT_NODE ||
        child.nodeType === Node.CDATA_SECTION_NODE
      ) {
        if (label) target.append(child.data);
        else if (child.data.trim()) unsafe();
        continue;
      }
      if (child.nodeType !== Node.ELEMENT_NODE) unsafe();
      if (!attributes.has(child.nodeName)) unsupported(child.nodeName);
      if (
        label &&
        (child.nodeName !== "tspan" || tag === "title" || tag === "desc")
      )
        unsafe();
      const next = output.createElementNS(NS, child.nodeName);
      copy(child, next, depth + 1, inMarker || child.nodeName === "marker");
      target.append(next);
    }
  }
  const clean = output.documentElement;
  copy(root, clean, 0, false);
  for (const ref of references) {
    if (!markers.has(ref))
      reject(
        "An arrowhead is missing from the SVG.",
        "SVG 中缺少引用的箭头标记。",
      );
  }
  clean.setAttribute("width", String(width));
  clean.setAttribute("height", String(height));
  clean.setAttribute("viewBox", viewBox);
  const svg = new XMLSerializer().serializeToString(clean);
  if (svg.length > limit) tooLarge();
  const warnings = mismatch
    ? [
        local(
          "The image and viewBox have different proportions. Check the margins.",
          "图像和 viewBox 的宽高比不同，请检查留白。",
        ),
      ]
    : [];
  return { svg, width, height, warnings };
}
