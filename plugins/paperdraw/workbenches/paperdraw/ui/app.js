import { exampleFiles, illustrations } from "./examples.js";
import {
  emptyChat,
  loadChats,
  saveChats,
  figures,
  materials,
  begin,
  payload,
  restore,
  finish,
} from "./conversation.js";
import { readSource, imageURL, pixels, download } from "./files.js";
import { accept, readMaterial } from "./materials.js";
import { ask, answer } from "./jobs.js";
import { lang, t } from "./words.js";

const $ = (id) => document.getElementById(id);
const elements = (selector) => document.querySelectorAll(selector);
function el(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}
const icons = {
  sidebar: "M3 4h18v16H3zM9 4v16",
  draft: "m4 16-1 5 5-1L21 7l-4-4zM14 6l4 4",
  alert: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v6m0 3v.2",
  unread: "M21 14a3 3 0 0 1-3 3H9l-6 4V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3z",
  plus: "M12 4v16M4 12h16",
  clip: "M20 12 11 21a6 6 0 0 1-8-9L13 2a4 4 0 0 1 6 6L9 18a2 2 0 0 1-3-3l9-9",
  up: "M12 20V4m-7 7 7-7 7 7",
  arrow: "M5 19 18 6M7 6h11v11",
  expand: "M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6",
  download: "M12 3v13m-5-5 5 5 5-5M4 15v5h16v-5",
  compare: "M3 4h7v16H3zM14 4h7v16h-7z",
  close: "M6 6l12 12M18 6 6 18",
  applied: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M8 12l3 3 5-6",
  more: "m6 9 6 6 6-6",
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
for (const id of ["send", "enlarge", "past", "quickNew"]) {
  const label = id === "quickNew" ? t.new : t[id];
  $(id).setAttribute("aria-label", label);
  $(id).title = label;
}
const message = $("message");
const chats = loadChats();
let chat = chats[0];
// Only durable conversation data belongs in sessionStorage. A live reply
// keeps its own DOM and stream while another chat occupies the thread.
const activity = new WeakMap();
function state(c) {
  if (!activity.has(c)) activity.set(c, {});
  return activity.get(c);
}
let stored = true;
const names = () =>
  figures(chat).map(
    (item, index) => (item.name ? t.attached : t.draft) + " " + (index + 1),
  );

function button(label, fn) {
  const b = el("button", label);
  b.type = "button";
  b.onclick = fn;
  return b;
}
function remember() {
  stored = saveChats(chats);
}
function controls() {
  const { reading, problem } = state(chat);
  message.disabled = $("attach").disabled = !!(reading || chat.pending);
  $("send").disabled =
    message.disabled || !(message.value.trim() || chat.files.length);
  const notice = $("notice");
  const error = problem || (!stored ? t.volatile : "");
  notice.classList.toggle("problem", !!error);
  notice.replaceChildren(reading ? t.reading : error || t.privacy);
  if (problem === t.noModel) {
    const link = el("a", t.models);
    link.href = "/models";
    link.target = "_blank";
    link.rel = "noopener";
    notice.append(" ", link);
  }
  $("examples").hidden = !!chat.turns.length;
  $("examples").inert = !!(message.value || chat.files.length || reading);
  updateRow(chat);
  $("suggestions").hidden =
    !!(message.value || chat.files.length || chat.pending || reading) ||
    chat.selected < 0;
  const target = $("target");
  target.hidden = chat.selected < 0 || chat.files.some((item) => item.figure);
  target.textContent = t.target + " · " + (names()[chat.selected] || "");
}
function resize() {
  message.style.height = "auto";
  message.style.height = Math.min(message.scrollHeight + 2, 176) + "px";
}
message.oninput = () => {
  chat.draft = message.value;
  state(chat).problem = "";
  remember();
  controls();
  resize();
};
message.onkeydown = (event) => {
  if (
    event.key === "Enter" &&
    !event.shiftKey &&
    !event.isComposing &&
    event.keyCode !== 229
  ) {
    event.preventDefault();
    if (!$("send").disabled) $("composer").requestSubmit();
  }
};
function fill(text, files = []) {
  chat.draft = text;
  chat.files = files;
  state(chat).problem = "";
  compose();
  remember();
  message.focus();
  message.setSelectionRange(text.length, text.length);
}
for (const [i, topic] of t.topics.entries()) {
  const choice = button("", () => fill(t.prompts[i], exampleFiles(i)));
  const img = el("img");
  img.src = imageURL({ svg: illustrations[i] });
  img.alt = "";
  choice.append(img, el("span", topic), icon("arrow"));
  $("starters").append(choice);
}
for (const [i, hint] of t.hints.entries())
  $("suggestions").append(button(hint, () => fill(t.hintPrompts[i])));

function compose() {
  const box = $("attachments");
  box.hidden = !chat.files.length;
  box.replaceChildren();
  for (const file of chat.files) {
    const chip = button("", () => {
      chat.files = chat.files.filter((item) => item !== file);
      state(chat).problem = "";
      remember();
      compose();
    });
    chip.title = t.remove + " " + file.name;
    chip.setAttribute("aria-label", chip.title);
    chip.append(el("span", file.name), icon("close"));
    box.append(chip);
  }
  message.placeholder = chat.turns.length ? t.followup : t.placeholder;
  message.setAttribute("aria-label", message.placeholder);
  message.value = chat.draft;
  controls();
  resize();
}

$("file").accept = accept + ",.json";
$("attach").title = t.formats;
$("attach").onclick = () => $("file").click();
$("file").onchange = async () => {
  const files = Array.from($("file").files);
  $("file").value = "";
  if (!files.length) return;
  const owner = chat;
  const task = state(owner);
  task.reading = files[0].name;
  task.problem = "";
  controls();
  try {
    const staged = [];
    for (const file of files) {
      staged.push(
        /\.json$/i.test(file.name)
          ? await readSource(file)
          : await readMaterial(file, lang),
      );
      const combined = owner.files.concat(staged);
      if (combined.filter((item) => item.figure).length > 1)
        throw Error(t.oneFigure);
      if (materials(owner, combined).length > 60000) throw Error(t.tooLong);
    }
    owner.files.push(...staged);
    remember();
  } catch (error) {
    task.problem = error.message;
    task.failedFile = files[0].name;
  } finally {
    task.reading = "";
    if (owner === chat) {
      compose();
      message.focus();
    }
    updateHistory();
  }
};

function thumbnail(item, i, label) {
  const pick = button("", () => {
    chat.selected = i;
    remember();
    if ($("gallery").open) $("gallery").close();
    showFigure();
    controls();
    message.focus({ preventScroll: true });
  });
  const img = el("img");
  img.alt = "";
  img.src = imageURL(item.figure);
  pick.dataset.index = i;
  pick.append(img, el("span", label));
  return pick;
}
function showFigure() {
  const all = figures(chat);
  const labels = names();
  const current = all[chat.selected]?.figure;
  $("desk").hidden = !current;
  $("versions").replaceChildren();
  document.body.classList.toggle("split", !!current);
  if (!current) {
    $("preview").removeAttribute("src");
    return;
  }
  $("title").textContent = $("preview").alt = labels[chat.selected];
  $("preview").src = imageURL(current);
  $("warnings").hidden = !current.warnings.length;
  $("warnings").textContent = current.warnings.join(" ");
  $("versions").hidden = $("compare").hidden = all.length < 2;
  for (const [i, item] of all.entries())
    $("versions").append(thumbnail(item, i, labels[i]));
  for (const n of elements("[data-index]"))
    n.setAttribute(
      "aria-pressed",
      String(Number(n.dataset.index) === chat.selected),
    );
  const selected = $("versions").children[chat.selected];
  $("versions").scrollLeft =
    selected.offsetLeft -
    ($("versions").clientWidth - selected.offsetWidth) / 2;
}
function gallery(compare) {
  $("galleryTitle").textContent = compare ? t.compare : $("title").textContent;
  const grid = $("grid");
  grid.classList.toggle("solo", !compare);
  grid.replaceChildren();
  const labels = names();
  if (compare) {
    for (const [i, item] of figures(chat).entries()) {
      const node = thumbnail(item, i, labels[i]);
      node.setAttribute("aria-pressed", String(i === chat.selected));
      grid.append(node);
    }
  } else grid.append($("preview").cloneNode());
  if (!compare) grid.firstChild.removeAttribute("id");
  $("gallery").showModal();
}
$("compare").onclick = () => gallery(true);
$("enlarge").onclick = () => gallery(false);

function exportSize(figure) {
  for (const mm of [178, 85]) {
    try {
      return { ...pixels(figure, mm), mm };
    } catch {}
  }
}
$("export").onclick = () => {
  const size = exportSize(figures(chat)[chat.selected].figure);
  $("pngSize").textContent = size
    ? size.width + " × " + size.height + " px"
    : t.pngError;
  $("pngSize").parentElement.disabled = !size;
  $("saveError").textContent = "";
  $("save").showModal();
};
for (const option of elements("[data-format]"))
  option.onclick = async () => {
    const figure = figures(chat)[chat.selected].figure;
    option.disabled = true;
    try {
      await download(
        figure,
        option.dataset.format,
        "PaperDraw-" + (chat.selected + 1),
        exportSize(figure)?.mm,
      );
      $("save").close();
    } catch {
      $("saveError").textContent = t.pngError;
    } finally {
      option.disabled = false;
    }
  };

// Only text nodes and a small amount of emphasis are allowed in replies.
function prose(text) {
  const body = el("p");
  for (const part of text.split(/(\*\*[^*\n]+\*\*)/g)) {
    if (/^\*\*[^*\n]+\*\*$/.test(part))
      body.append(el("strong", part.slice(2, -2)));
    else body.append(part);
  }
  return body;
}
function attribution(skill) {
  if (skill?.name !== "paperdraw" || typeof skill.version !== "string")
    return el("strong", "PaperDraw");
  const details = el("details");
  details.className = "skill";
  const summary = el("summary");
  summary.append(icon("applied"), t.skillLoaded, icon("more"));
  details.append(summary, el("p", t.skillInfo(skill.version)));
  return details;
}

function nearBottom(log) {
  return log.scrollHeight - log.scrollTop - log.clientHeight < 48;
}

// Keep a single live reply in the thread. Rebuilding the entire conversation
// on a token would reset focus, open disclosures and the selected preview.
function startReply(job) {
  const log = $("thread");
  const block = el("article");
  block.className = "pending";
  const byline = attribution(job.skill);
  let body = el("p");
  body.hidden = true;
  body.setAttribute("aria-live", "off");
  const status = el("div");
  status.className = "progress";
  const phase = el("span", job.accepted ? t.waiting : t.starting);
  const count = el("span");
  const time = el("time");
  time.setAttribute("aria-hidden", "true");
  count.setAttribute("aria-hidden", "true");
  status.append(phase, count, time);
  block.append(byline, body, status);
  const start = job.started || Date.now();
  function tick() {
    const seconds = Math.max(0, Math.floor((Date.now() - start) / 1000));
    time.textContent =
      Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  }
  tick();
  const timer = setInterval(tick, 1000);
  let previous = "";
  return {
    block,
    accepted() {
      if (job.skill) byline.replaceWith(attribution(job.skill));
      phase.textContent = t.waiting;
    },
    update(frame) {
      const follow = block.isConnected && nearBottom(log);
      if (typeof frame.text === "string" && previous !== frame.text) {
        const next = prose(frame.text);
        next.hidden = !frame.text;
        next.setAttribute("aria-live", "off");
        body.replaceWith(next);
        body = next;
        previous = frame.text;
      }
      const label = frame.done
        ? t.fetching
        : frame.drawing
          ? t.drawing
          : previous
            ? t.writing
            : t.waiting;
      if (phase.textContent !== label) phase.textContent = label;
      count.textContent =
        frame.drawing && frame.drawingChars > 0
          ? t.drawingChars(frame.drawingChars.toLocaleString(lang))
          : "";
      if (follow) log.scrollTop = log.scrollHeight;
    },
    stop() {
      clearInterval(timer);
    },
  };
}
function render(preserveScroll = false) {
  const log = $("thread");
  const scroll = preserveScroll && !nearBottom(log) ? log.scrollTop : null;
  const started = !!chat.turns.length;
  $("intro").hidden = started;

  log.hidden = !started;
  document.body.classList.toggle("active", started);
  log.replaceChildren();
  let index = 0;
  const labels = names();
  for (const turn of chat.turns) {
    const block = el("article");
    block.className = turn.role;
    if (turn.role === "assistant") {
      block.append(attribution(turn.skill), prose(turn.text));
    } else {
      for (const file of turn.items) block.append(el("small", file.name));
      block.append(el("p", turn.text));
    }
    const cards = el("div");
    for (const item of turn.items) {
      if (!item.figure) continue;
      cards.append(thumbnail(item, index, labels[index]));
      index++;
    }
    if (cards.childElementCount) block.append(cards);
    if (turn.rejected) block.append(el("p", t.badResult));
    log.append(block);
  }
  const { reply } = state(chat);
  if (reply) log.append(reply.block);
  else if (chat.pending) {
    const retry = el("div");
    retry.className = "pending";
    retry.append(button(t.resume, () => run(chat)));
    log.append(retry);
  }
  showFigure();
  compose();
  log.scrollTop = scroll ?? log.scrollHeight;
}

async function run(owner) {
  const task = state(owner);
  const job = owner.pending;
  if (task.reply || !job) return;
  task.problem = "";
  task.reply = startReply(job);
  updateHistory();
  if (owner === chat) render();
  try {
    if (!job.accepted) {
      const receipt = await ask(job.key, payload(owner));
      job.accepted = true;
      job.live = receipt.live === true;
      job.skill = receipt.skill;
      task.reply.accepted();
      remember();
    }
    finish(owner, await answer(job, task.reply.update));
  } catch (error) {
    task.problem = error.message;
    if (task.problem !== t.timeout) restore(owner);
  } finally {
    task.reply.stop();
    delete task.reply;
    remember();
    task.unread = owner !== chat;
    updateHistory();
    if (owner === chat) {
      render(true);
      if (
        !owner.pending &&
        !mobile.matches &&
        document.activeElement === document.body
      )
        message.focus({ preventScroll: true });
    }
  }
}
$("composer").onsubmit = (event) => {
  event.preventDefault();
  if ($("send").disabled) return;
  begin(chat);
  remember();
  run(chat);
};

function titleOf(c) {
  const task = state(c);
  const first = c.turns[0];
  if (first?.text === t.fromFile && first.items.length)
    return first.items[0].name;
  return (
    first?.text ||
    c.draft ||
    c.files[0]?.name ||
    task.reading ||
    (task.problem && task.failedFile)
  );
}
function statusOf(c) {
  const task = state(c);
  if (task.reading) return "reading";
  if (task.reply) return "running";
  if (c.pending) return "pending";
  if (task.problem) return "failed";
  if (c.draft || c.files.length) return "draft";
  return "done";
}
const sidebar = $("sidebar");
const drawer = $("drawer");
const mobile = matchMedia("(max-width: 760px)");

// A single list lives in a modal drawer only on narrow screens. Moving it
// preserves the same buttons, live status and scroll position across resizes.
function positionSidebar() {
  if (mobile.matches) drawer.append(sidebar);
  else {
    drawer.close();
    drawer.before(sidebar);
  }
}
mobile.onchange = positionSidebar;
positionSidebar();
$("past").onclick = () => {
  drawer.showModal();
  $("past").setAttribute("aria-expanded", "true");
};
drawer.onclose = () => $("past").setAttribute("aria-expanded", "false");
drawer.onclick = (event) => {
  if (event.target === drawer) drawer.close();
};

const statusIcons = {
  draft: "draft",
  failed: "alert",
  pending: "alert",
  done: "applied",
  unread: "unread",
};
function updateRow(c) {
  const task = state(c);
  const title = titleOf(c);
  const list = $("sessions");
  if (!title) {
    task.row?.remove();
    $("emptyList").hidden = !!list.childElementCount;
    return;
  }
  if (!task.row) {
    task.row = button("", () => switchTo(c));
    task.row.append(el("span"), el("small"));
  }
  const row = task.row;
  if (c === chat && list.firstElementChild !== row) list.prepend(row);
  else if (!row.isConnected) list.append(row);
  $("emptyList").hidden = true;
  if (row.title !== title)
    row.firstElementChild.textContent = row.title = title;
  row.setAttribute("aria-pressed", String(c === chat));
  const status = statusOf(c);
  const unread = status === "done" && task.unread;
  const label = unread ? t.newReply : t.status[status];
  const detail = row.lastElementChild;
  if (detail.textContent !== label) {
    row.dataset.state = status;
    row.toggleAttribute("data-unread", !!unread);
    detail.textContent = label;
    const glyph = statusIcons[unread ? "unread" : status];
    if (glyph) detail.prepend(icon(glyph));
  }
}
function updateHistory() {
  let running = 0;
  let unread = 0;
  for (const c of chats) {
    if (state(c).reply) running++;
    if (state(c).unread) unread++;
    updateRow(c);
  }
  const summary = unread ? t.unread(unread) : running ? t.running(running) : "";
  $("activity").textContent = $("mobileActivity").textContent = summary;
}
function switchTo(next) {
  drawer.close();
  if (next !== chat) {
    const i = chats.indexOf(next);
    if (i >= 0) chats.splice(i, 1);
    if (!titleOf(chat)) chats.shift();
    chats.unshift(next);
    chat = next;
    state(chat).unread = false;
    remember();
    updateHistory();
    $("sessions").scrollTop = 0;
    render();
  }
  if (message.disabled) $("thread").focus({ preventScroll: true });
  else message.focus();
}
$("new").onclick = $("quickNew").onclick = () =>
  switchTo(titleOf(chat) ? emptyChat() : chat);

updateHistory();
for (const c of chats) {
  if (c.pending?.accepted) run(c);
}
if (!state(chat).reply) render();
