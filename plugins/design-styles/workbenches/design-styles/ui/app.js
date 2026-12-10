// Design Style Library: a gallery of the style Skills this workbench carries. Pick an Agent of
// the Project, then install, update or remove styles on it. The handler does the copying.

const API = "../api";
const TARGET_KEY = "design-styles.target";

const zh = () => (document.documentElement.lang || "en").startsWith("zh");
const t = (en, cn) => (zh() ? cn : en);

const node = (tag, attrs = {}, ...children) => {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k.startsWith("on") && typeof v === "function")
      el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...children.filter((c) => c != null && c !== false));
  return el;
};

// 16px line icons, drawn on a 24 grid with the stroke the host uses.
const PATHS = {
  install: "M12 4v11M7 10l5 5 5-5M5 20h14",
  remove: "M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13",
  update: "M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6",
  check: "M5 12.5l4.5 4.5L19 7.5",
  edited: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  taken: "M12 3l9.5 17h-19L12 3zM12 10v4.5M12 17.5v.5",
  newer: "M12 19V6M6.5 11.5L12 6l5.5 5.5",
  external:
    "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
  close: "M6 6l12 12M18 6L6 18",
};
const icon = (name) => {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("class", "ds-glyph");
  const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
  p.setAttribute("d", PATHS[name]);
  svg.append(p);
  return svg;
};

const STATE_LABEL = {
  installed: ["Installed", "已安装"],
  outdated: ["Update available", "有新版本"],
  edited: ["Edited on this Agent", "已在该 Agent 上修改"],
  foreign: ["Name taken by another Skill", "同名 Skill 已存在"],
  absent: ["Not installed", "未安装"],
};
const STATE_ICON = {
  installed: ["check", "success"],
  outdated: ["newer", "attention"],
  edited: ["edited", "attention"],
  foreign: ["taken", "attention"],
};
const label = (state) => t(...STATE_LABEL[state]);

// What the one action on a style does for each state.
const ACTION = {
  absent: ["install", "install", ["Install", "安装"]],
  outdated: ["install", "update", ["Update", "更新"]],
  edited: ["install", "update", ["Reinstall", "重新安装"]],
  foreign: ["install", "install", ["Replace", "替换"]],
  installed: ["uninstall", "remove", ["Uninstall", "卸载"]],
};

const data = { styles: [], agents: [], installs: {} };
const selected = new Set();
let target = localStorage.getItem(TARGET_KEY);
let busy = false;
let message = null; // { tone, text }
let detail = null; // style name shown in the detail dialog

const previewUrl = (style) =>
  `${API}/styles/${style.name}/preview.webp?v=${encodeURIComponent(style.version)}`;
const exampleUrl = (style) =>
  `${API}/styles/${style.name}/example.html?v=${encodeURIComponent(style.version)}`;
const agentLabel = (agent) =>
  agent.self
    ? `${agent.name} ${t("(this Agent)", "（当前 Agent）")}`
    : agent.name;
const styleTitle = (style) => `${style.brand} · ${zh() ? style.zh : style.en}`;
const stateFor = (agentId, name) => data.installs[agentId]?.[name] ?? "absent";

// Images are made once so a redraw never reloads or flashes them.
const covers = new Map();
const coverOf = (style) => {
  if (!covers.has(style.name))
    covers.set(
      style.name,
      node("img", {
        src: previewUrl(style),
        alt: "",
        loading: "lazy",
        decoding: "async",
      }),
    );
  return covers.get(style.name);
};

async function call(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: body ? "POST" : "GET",
    headers: body ? { "content-type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || `HTTP ${res.status}`);
  return json;
}

async function load() {
  try {
    Object.assign(data, await call("/overview"));
    if (!data.agents.some((a) => a.agentId === target))
      target =
        (data.agents.find((a) => a.self) ?? data.agents[0])?.agentId ?? null;
    message = null;
  } catch (err) {
    message = { tone: "danger", text: err.message };
  }
  render();
}

/** Installs or removes `names` on `agentId`; a refused name is offered once for replacement. */
async function change(kind, agentId, names, force = false) {
  if (busy || !agentId || names.length === 0) return;
  busy = true;
  message = null;
  render();
  try {
    const res = await call(`/${kind}`, { agentId, skills: names, force });
    data.installs[agentId] = res.installs;
    // A same-name Skill from elsewhere is never removed; only an edited copy asks.
    const refused = res.results.filter(
      (r) => r.refused && (kind === "install" || r.refused === "edited"),
    );
    if (kind === "install") {
      for (const r of res.results) if (!r.refused) selected.delete(r.name);
      if (res.results.some((r) => !r.refused))
        message = {
          tone: "success",
          text: t(
            "Installed. The Agent uses it from its next new Session.",
            "已安装，该 Agent 从下一个新会话起可用。",
          ),
        };
    }
    busy = false;
    if (refused.length && !force && (await confirmReplace(kind, refused))) {
      return change(
        kind,
        agentId,
        refused.map((r) => r.name),
        true,
      );
    }
  } catch (err) {
    message = { tone: "danger", text: err.message };
  } finally {
    busy = false;
    render();
  }
}

const confirmDialog = node("dialog", { class: "ds-confirm" });
function confirmReplace(kind, refused) {
  const names = refused.map(
    (r) => data.styles.find((s) => s.name === r.name)?.brand ?? r.name,
  );
  const foreign = refused.some((r) => r.refused === "foreign");
  const text =
    kind === "uninstall"
      ? t(
          `${names.join(", ")} changed on this Agent since it was installed. Uninstall it anyway and lose the changes?`,
          `${names.join("、")} 安装后在该 Agent 上被修改过。仍要卸载并丢弃这些修改吗？`,
        )
      : foreign
        ? t(
            `The Agent already has a Skill with the same name as ${names.join(", ")} that this app did not install. Replace it?`,
            `该 Agent 已有与 ${names.join("、")} 同名、但并非本应用安装的 Skill。要替换它吗？`,
          )
        : t(
            `${names.join(", ")} changed on this Agent since it was installed. Replace it and lose the changes?`,
            `${names.join("、")} 安装后在该 Agent 上被修改过。要覆盖并丢弃这些修改吗？`,
          );
  return new Promise((resolve) => {
    const done = (value) => {
      confirmDialog.close();
      resolve(value);
    };
    confirmDialog.replaceChildren(
      node("p", {}, text),
      node(
        "div",
        { class: "ds-actions" },
        node(
          "button",
          { type: "button", onclick: () => done(false) },
          t("Cancel", "取消"),
        ),
        node(
          "button",
          { type: "button", class: "wb-primary", onclick: () => done(true) },
          kind === "uninstall" ? t("Uninstall", "卸载") : t("Replace", "替换"),
        ),
      ),
    );
    confirmDialog.onclose = () => resolve(false);
    confirmDialog.showModal();
  });
}

function stateMark(state) {
  const mark = STATE_ICON[state];
  if (!mark) return null;
  return node(
    "span",
    {
      class: "ds-state",
      "data-tone": mark[1],
      title: label(state),
      role: "img",
      "aria-label": label(state),
    },
    icon(mark[0]),
  );
}

function actionButton(style, agentId) {
  const state = stateFor(agentId, style.name);
  const [kind, glyph, words] = ACTION[state];
  const text = t(...words);
  return node(
    "button",
    {
      type: "button",
      class: "ds-icon",
      title: text,
      "aria-label": `${text} ${style.brand}`,
      disabled: busy || !agentId,
      onclick: (event) => {
        event.stopPropagation();
        change(kind, agentId, [style.name]);
      },
    },
    icon(glyph),
  );
}

function card(style) {
  const checked = selected.has(style.name);
  return node(
    "article",
    { class: "ds-card" + (checked ? " is-selected" : "") },
    node(
      "button",
      {
        type: "button",
        class: "ds-cover",
        "aria-label": t(`Open ${style.brand}`, `查看 ${style.brand}`),
        onclick: () => openDetail(style.name),
      },
      coverOf(style),
    ),
    node(
      "div",
      { class: "ds-row" },
      node("input", {
        type: "checkbox",
        checked,
        "aria-label": t(`Select ${style.brand}`, `选择 ${style.brand}`),
        onchange: (event) => {
          if (event.target.checked) selected.add(style.name);
          else selected.delete(style.name);
          render();
        },
      }),
      node(
        "span",
        { class: "ds-name", title: styleTitle(style) },
        node("strong", {}, style.brand),
        node("span", { class: "ds-tag" }, zh() ? style.zh : style.en),
      ),
      stateMark(stateFor(target, style.name)),
      actionButton(style, target),
    ),
  );
}

const detailDialog = node("dialog", { class: "ds-detail" });
detailDialog.addEventListener("close", () => {
  detail = null;
});
detailDialog.addEventListener("click", (event) => {
  if (event.target === detailDialog) detailDialog.close();
});
function openDetail(name) {
  detail = name;
  renderDetail();
  detailDialog.showModal();
  detailDialog.querySelector(".ds-full")?.scrollTo(0, 0);
}

function renderDetail() {
  const style = data.styles.find((s) => s.name === detail);
  if (!style) return;
  const scroll = detailDialog.querySelector(".ds-full")?.scrollTop ?? 0;
  const rows = data.agents.map((agent) => {
    const state = stateFor(agent.agentId, style.name);
    return node(
      "li",
      { class: "ds-agent" },
      node(
        "span",
        { class: "ds-agent-name", title: agentLabel(agent) },
        agentLabel(agent),
      ),
      node(
        "span",
        { class: "ds-agent-state", "data-state": state },
        label(state),
      ),
      actionButton(style, agent.agentId),
    );
  });
  detailDialog.replaceChildren(
    node(
      "div",
      {
        class: "ds-full",
        tabindex: "0",
        "aria-label": t("Reference card", "参考卡片"),
      },
      node("img", {
        src: previewUrl(style),
        alt: t(`${style.brand} reference card`, `${style.brand} 参考卡片`),
      }),
    ),
    node(
      "section",
      { class: "ds-info" },
      node(
        "header",
        { class: "ds-info-head" },
        node(
          "h2",
          {},
          style.brand,
          node("span", { class: "ds-tag" }, zh() ? style.zh : style.en),
        ),
        node(
          "button",
          {
            type: "button",
            class: "ds-icon",
            title: t("Close", "关闭"),
            "aria-label": t("Close", "关闭"),
            onclick: () => detailDialog.close(),
          },
          icon("close"),
        ),
      ),
      node("p", {}, zh() ? style.descriptionZh : style.description),
      node(
        "p",
        {},
        node(
          "a",
          {
            href: exampleUrl(style),
            target: "_blank",
            rel: "noopener",
            class: "ds-link",
          },
          t("Open the example page", "打开示例页"),
          icon("external"),
        ),
      ),
      node("h3", {}, t("Agents", "Agent")),
      node("ul", { class: "wb-rows ds-agents" }, ...rows),
      node(
        "p",
        { class: "wb-muted ds-note" },
        t(
          `Skill ${style.name}. Inspired by the public design language of ${style.brand}; trademarks belong to their owners.`,
          `Skill 名称 ${style.name}。灵感来自 ${style.brand} 公开的设计语言，商标归其所有者。`,
        ),
      ),
    ),
  );
  const full = detailDialog.querySelector(".ds-full");
  if (full) full.scrollTop = scroll;
}

function render() {
  document.title = t("Design Style Library", "设计风格库");
  const picker = node(
    "select",
    {
      "aria-label": t("Target Agent", "目标 Agent"),
      disabled: busy || data.agents.length === 0,
      onchange: (event) => {
        target = event.target.value;
        localStorage.setItem(TARGET_KEY, target);
        render();
      },
    },
    ...data.agents.map((agent) =>
      node(
        "option",
        { value: agent.agentId, selected: agent.agentId === target },
        agentLabel(agent),
      ),
    ),
  );
  const count = selected.size;
  const installed = data.styles.filter(
    (s) => stateFor(target, s.name) === "installed",
  ).length;
  page.replaceChildren(
    node(
      "header",
      { class: "ds-head" },
      node("img", { src: "./icon.svg", alt: "", class: "ds-logo" }),
      node("h1", {}, t("Design Style Library", "设计风格库")),
      node(
        "label",
        { class: "ds-target" },
        node("span", {}, t("Install to", "安装到")),
        picker,
      ),
      node(
        "button",
        {
          type: "button",
          class: "wb-primary",
          disabled: busy || count === 0 || !target,
          onclick: () => change("install", target, [...selected]),
        },
        count
          ? t(`Install selected (${count})`, `安装所选（${count}）`)
          : t("Install selected", "安装所选"),
      ),
    ),
    node(
      "p",
      { class: "ds-hint", role: "status", "data-tone": message?.tone },
      message
        ? message.text
        : t(
            `${installed} of ${data.styles.length} styles on this Agent. Each style is a Skill copied into the Agent; it takes effect from the Agent's next new Session.`,
            `该 Agent 已装 ${installed}/${data.styles.length} 种风格。每种风格是一个复制到 Agent 里的 Skill，从它的下一个新会话起生效。`,
          ),
    ),
    node("div", { class: "ds-grid" }, ...data.styles.map(card)),
  );
  if (detail) renderDetail();
}

// The dialogs stay in place across redraws: taking an open modal out of the document closes it.
const page = node("main", { class: "ds-page" });
document.body.append(page, detailDialog, confirmDialog);
new MutationObserver(render).observe(document.documentElement, {
  attributes: true,
  attributeFilter: ["lang"],
});
render();
load();
