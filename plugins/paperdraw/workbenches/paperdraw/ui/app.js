import { sampleFigure } from "./figures.js";
import {
  vector,
  preview,
  importFile,
  imageURL,
  pixels,
  download,
} from "./files.js";
import { artist } from "./jobs.js";
import { lang, t } from "./words.js";

const $ = (id) => document.getElementById(id);
const elements = (selector) => document.querySelectorAll(selector);
function el(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}
const icons = {
  upload: "M12 16V3m-5 5 5-5 5 5M4 14v6h16v-6",
  download: "M12 3v13m-5-5 5 5 5-5M4 15v5h16v-5",
  pen: "M4 20l1-5L17 3l4 4L9 19l-5 1Zm10-14 4 4M14 20h7",
  line: "M3 3v18h18M5 15l5-6 5 3 6-8",
  bar: "M3 21h18M6 17V9m6 8V3m6 14v-5",
  flow: "M8 3h8v6H8zM12 9v4M5 16v-3h14v3M2 16h6v5H2zM16 16h6v5h-6z",
  code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  compare: "M3 4h7v16H3zM14 4h7v16h-7z",
  adjust: "M3 7h5m4 0h9M3 17h9m4 0h5M8 4h4v6H8zM12 14h4v6h-4z",
  check: "M8 4h8v4H8zM8 6H4v15h16V6h-4M8 14l3 3 5-6",
  close: "M6 6l12 12M18 6 6 18",
  tick: "m4 12 5 5 11-11",
};
function icon(key) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(svg.namespaceURI, "path");
  for (const [k, v] of Object.entries({
    d: icons[key],
    fill: "none",
    stroke: "currentColor",
    "stroke-width": "1.8",
    "stroke-linecap": "round",
    "stroke-linejoin": "round",
  }))
    path.setAttribute(k, v);
  svg.append(path);
  return svg;
}
document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
for (const n of elements("[data-i]")) n.textContent = t[n.dataset.i];
for (const n of elements("[data-icon]")) n.prepend(icon(n.dataset.icon));
for (const close of elements(".close")) {
  close.setAttribute("aria-label", t.close);
  close.onclick = () => close.closest("dialog").close();
}
for (const id of ["zoom", "history"]) $(id).setAttribute("aria-label", t[id]);
$("import").title = t.formats;
$("preview").alt = t.preview;
for (let i = 14; i <= 22; i++) $("fontSize").add(new Option(i, i));
let toast;
function showError(message) {
  $("status").hidden = false;
  $("status").textContent = message;
  clearTimeout(toast);
  toast = setTimeout(() => ($("status").hidden = true), 6000);
}

// Keep each author's choice and its source editable, including the draft before a revision.
const versions = [];
let current,
  figure,
  choices = [];
function openVersion(spec) {
  if (!versions.includes(spec)) versions.push(spec);
  current = spec;
  const svg = current.kind === "svg",
    flow = current.kind === "flow";
  $("history").replaceChildren(
    ...versions.map(
      (v, i) => new Option(t.version + " " + (i + 1) + " · " + t[v.kind], i),
    ),
  );
  $("history").value = versions.indexOf(spec);
  $("history").hidden = versions.length === 1;
  $("previewLabel").hidden = versions.length > 1;
  $("sourceLabel").textContent = svg ? t.svg : flow ? t.steps : t.csv;
  $("hint").textContent = svg ? t.svgHint : flow ? t.flowHint : t.csvHint;
  $("axes").hidden = flow || svg;
  $("appearance").hidden = svg;
  $("evidence").hidden = !svg;
  $("context").value = spec.brief ?? "";
  $("reset").hidden = svg;
  $("editLabels").hidden = !svg;
  $("source").toggleAttribute("data-flow", flow);
  $("source").toggleAttribute("data-svg", svg);
  for (const id of ["source", "xLabel", "yLabel", "fontSize", "font"])
    $(id).value = spec[id] ?? "";
  for (const b of elements("[data-kind]"))
    b.setAttribute("aria-pressed", b.dataset.kind === spec.kind);
  render();
}
$("history").onchange = () => openVersion(versions[Number($("history").value)]);
for (const b of elements("[data-kind]")) {
  b.onclick = () => {
    const kind = b.dataset.kind;
    if (kind === current.kind) return;
    if (kind === "svg") {
      if (figure) {
        const spec = vector(figure, context());
        try {
          if (spec.brief.length > 30000) throw Error(t.fileSize);
          preview(spec);
          openVersion(spec);
        } catch (e) {
          showError(e.message);
        }
      }
      return;
    }
    const chart = (k) => k === "line" || k === "bar";
    if (chart(kind) && chart(current.kind) && !example())
      openVersion({ ...current, kind });
    else
      openVersion(
        versions.findLast((v) => v.kind === kind) ?? sampleFigure(kind, lang),
      );
  };
}
function example() {
  return (
    current.kind !== "svg" &&
    current.source === sampleFigure(current.kind, lang).source
  );
}
function context() {
  if (current.kind === "svg") return current.brief;
  return [current.xLabel, current.yLabel, current.source]
    .filter(Boolean)
    .join("\n");
}
$("reset").onclick = () => openVersion(sampleFigure(current.kind, lang));
for (const id of ["source", "xLabel", "yLabel", "font", "fontSize"])
  $(id).oninput = () => {
    // A replacement CSV must never inherit the sample's measurements or units.
    if (
      id === "source" &&
      example() &&
      current.kind !== "flow" &&
      current.source.split("\n")[0] !== $("source").value.split("\n")[0]
    ) {
      const initial = sampleFigure(current.kind, lang);
      for (const key of ["xLabel", "yLabel"])
        if (current[key] === initial[key]) current[key] = $(key).value = "";
    }
    current[id] = id === "fontSize" ? Number($(id).value) : $(id).value;
    render();
  };
$("context").oninput = () => {
  current.brief = $("context").value;
};
for (const b of elements("[data-palette]")) {
  const key = b.dataset.palette;
  const swatch = el("div");
  swatch.className = "swatch";
  for (const color of {
    ocean: ["#145d91", "#bd531b", "#087768"],
    earth: ["#8e462e", "#1e7068", "#626197"],
    mono: ["#181818", "#757575", "#b4b4b4"],
  }[key]) {
    const chip = el("i");
    chip.style.backgroundColor = color;
    swatch.append(chip);
  }
  b.prepend(swatch);
  b.onclick = () => {
    current.palette = key;
    render();
  };
}

function card(item, pick, selected = false) {
  const button = el("button");
  const img = el("img");
  img.alt = "";
  img.src = imageURL(item.figure);
  const label = el("span", item.name);
  if (selected) label.prepend(icon("tick"));
  button.setAttribute("aria-pressed", selected);
  button.append(img, label);
  button.onclick = pick;
  return button;
}
function select(item) {
  if (item.spec) openVersion(item.spec);
  else {
    current.variant = item.variant;
    render();
  }
}
function render() {
  const svg = current.kind === "svg";
  $("demo").hidden = !example();
  for (const b of elements("[data-palette]"))
    b.setAttribute("aria-pressed", current.palette === b.dataset.palette);
  $("problem").hidden = true;
  $("drafts").replaceChildren();
  $("stripLabel").textContent = svg ? t.drafts : t.layout;
  choices = [];
  try {
    figure = preview(current);
    if (svg) {
      for (const [i, spec] of versions.entries()) {
        if (spec.kind !== "svg") continue;
        try {
          choices.push({
            spec,
            figure: spec === current ? figure : preview(spec),
            name: t.version + " " + (i + 1),
          });
        } catch {
          /* An earlier version can still be mid-edit. */
        }
      }
    } else {
      const titles = current.kind === "flow" ? t.flows : t.layouts;
      choices = titles.map((name, variant) => ({
        name,
        variant,
        figure:
          current.variant === variant
            ? figure
            : preview({ ...current, variant }),
      }));
    }
    $("preview").src = imageURL(figure);
    for (const item of choices) {
      const active = svg
        ? item.spec === current
        : item.variant === current.variant;
      $("drafts").append(card(item, () => select(item), active));
    }
  } catch (e) {
    figure = null;
    $("problem").hidden = false;
    $("problem").textContent = e.message;
  }
  $("source").setAttribute("aria-invalid", !figure);
  $("preview").hidden = !figure;
  document.querySelector(".strip").hidden = choices.length < 2;
  for (const id of ["review", "export", "refine", "editLabels"])
    $(id).disabled = !figure;
  document.querySelector("[data-kind=svg]").disabled = !figure && !svg;
  scale();
}
function scale() {
  const mm = Number($("zoom").value);
  const img = $("preview"),
    holder = img.parentElement;
  holder.classList.toggle("print", !!mm);
  img.style.width = mm ? mm + "mm" : "";
  const warnings = figure ? [...figure.warnings] : [];
  if (figure && mm) {
    if (
      current.kind !== "svg" &&
      (((current.fontSize / figure.width) * mm) / 25.4) * 72 < 7
    )
      warnings.push(t.tooSmall);
    if (holder.clientWidth < (mm * 96) / 25.4) warnings.push(t.smallScreen);
  }
  $("warning").hidden = !warnings.length;
  $("warning").textContent = warnings.join(" ");
}
$("zoom").onchange = scale;
$("compare").onclick = () => {
  $("galleryTitle").textContent = t.compare;
  $("notice").textContent = "";
  $("grid").replaceChildren(
    ...choices.map((item) =>
      card(
        item,
        () => {
          $("gallery").close();
          select(item);
        },
        item.spec ? item.spec === current : item.variant === current.variant,
      ),
    ),
  );
  $("gallery").showModal();
};

// Change text nodes only. Preserve the placement and styling of nested tspans.
$("editLabels").onclick = () => {
  const xml = new DOMParser().parseFromString(figure.svg, "application/xml");
  const targets = Array.from(xml.querySelectorAll("text,tspan")).flatMap(
    (node) =>
      Array.from(node.childNodes).filter(
        (child) => child.nodeType === Node.TEXT_NODE && child.data.trim(),
      ),
  );
  if (!targets.length) {
    showError(t.noLabels);
    return;
  }
  $("fields").replaceChildren();
  const inputs = targets.map((node, index) => {
    const label = el("label", t.label + " " + (index + 1));
    const input = el("input");
    input.value = node.data;
    label.append(input);
    $("fields").append(label);
    return input;
  });
  $("labelForm").onsubmit = (e) => {
    e.preventDefault();
    for (const [index, input] of inputs.entries())
      targets[index].data = input.value;
    const revised = {
      ...current,
      source: new XMLSerializer().serializeToString(xml),
    };
    $("labels").close();
    try {
      preview(revised);
      openVersion(revised);
    } catch (error) {
      showError(error.message);
    }
  };
  $("labels").showModal();
};
$("import").onclick = () => $("file").click();
$("file").onchange = async () => {
  const file = $("file").files[0];
  if (!file) return;
  $("file").value = "";
  try {
    const spec = await importFile(file);
    if (spec.excerpt) ask("draw", spec.excerpt);
    else openVersion(spec);
  } catch (e) {
    showError(e.message);
  }
};
function details() {
  const format = $("format").value;
  $("widthLabel").hidden = format !== "png";
  const submit = $("saveForm").querySelector(".primary");
  submit.disabled = false;
  let text = format === "svg" ? t.svgNote : t.sourceNote;
  if (format === "png") {
    try {
      const { width, height } = pixels(figure, Number($("width").value));
      text = width + " × " + height + " px";
    } catch (e) {
      text = e.message;
      submit.disabled = true;
    }
  }
  $("details").textContent = text;
}
$("export").onclick = () => {
  if (Number($("zoom").value)) $("width").value = $("zoom").value;
  details();
  $("save").showModal();
};
$("format").onchange = $("width").onchange = details;
$("saveForm").onsubmit = async (e) => {
  e.preventDefault();
  const submit = e.submitter;
  submit.disabled = true;
  try {
    await download(
      figure,
      current,
      $("format").value,
      $("filename").value,
      Number($("width").value),
    );
    $("save").close();
  } catch {
    $("details").textContent = t.pngError;
  } finally {
    submit.disabled = false;
  }
};
let mode,
  lastBatch,
  watching = false;
const results = el("button", t.results);
results.hidden = true;
$("history").after(results);
results.onclick = () => {
  watching = true;
  showResults();
  $("gallery").showModal();
};
$("gallery").onclose = () => {
  watching = false;
};
function ask(kind, excerpt = "") {
  if (lastBatch?.pending) {
    results.click();
    return;
  }
  mode = kind;
  const draw = mode === "draw",
    review = mode === "review";
  if (!draw && (context().length > 30000 || figure.svg.length > 120000)) {
    showError(t.fileSize);
    return;
  }
  $("aTitle").textContent = t[mode];
  $("requestLabel").textContent = draw ? t.prompt : t.feedback;
  $("instructions").hidden = review;
  $("brief").required = draw;
  $("brief").maxLength = draw ? 30000 : 4000;
  $("brief").value = draw ? excerpt : "";
  $("brief").placeholder = draw ? t.placeholder : t.remark;
  $("quality").hidden = review;
  $("count").value = draw ? "4" : "1";
  $("privacy").textContent = draw
    ? t.sendDraw
    : review
      ? t.sendReview
      : t.sendRefine;
  $("start").textContent = draw ? t.generate : review ? t.check : t.revise;
  $("action").showModal();
  if (!review) $("brief").focus();
}
for (const key of ["draw", "refine", "review"]) $(key).onclick = () => ask(key);
function showResults() {
  const { mode, slots, original, brief, pending } = lastBatch;
  const review = mode === "review";
  $("galleryTitle").textContent = review ? t.review : t.drafts;
  $("notice").textContent = pending ? t.background : review ? "" : t.pick;
  const grid = $("grid");
  grid.replaceChildren();
  if (original)
    grid.append(
      card({ figure: original.figure, name: t.original }, () => {
        $("gallery").close();
        openVersion(original.spec);
      }),
    );
  for (const [i, slot] of slots.entries()) {
    const name = review
      ? t.reports[i]
      : (original ? t.polished : t.draft) + " " + String.fromCharCode(65 + i);
    if (slot.figure) {
      grid.append(
        card({ name, figure: slot.figure }, () => {
          slot.spec ??= vector(slot.figure, brief);
          $("gallery").close();
          openVersion(slot.spec);
        }),
      );
    } else {
      const section = el("section");
      section.append(
        el("strong", name),
        el("p", slot.report || slot.error || t.checking),
      );
      grid.append(section);
    }
  }
}
$("request").onsubmit = (e) => {
  e.preventDefault();
  const draw = mode === "draw",
    review = mode === "review";
  const brief = draw ? $("brief").value : context();
  if (draw && !brief.trim()) {
    $("brief").focus();
    return;
  }
  const input = { mode, brief };
  if (!draw) input.svg = figure.svg;
  if (mode === "refine") input.feedback = $("brief").value;
  const count = review ? 2 : Number($("count").value);
  const batch = (lastBatch = {
    mode,
    brief,
    slots: Array.from({ length: count }, () => ({})),
    pending: count,
    original: mode === "refine" ? { figure, spec: { ...current } } : null,
  });
  results.textContent = t.working;
  results.hidden = false;
  $("action").close();
  results.click();
  for (const [i, slot] of batch.slots.entries()) {
    artist(input, i)
      .then((value) => Object.assign(slot, value))
      .catch((e) => {
        slot.error = e.message;
      })
      .finally(() => {
        batch.pending--;
        if (!batch.pending) results.textContent = t.results;
        if (watching) showResults();
      });
  }
};
openVersion(sampleFigure("line", lang));
