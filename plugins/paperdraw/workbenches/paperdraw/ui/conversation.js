import { lang, t } from "./words.js";
import { readFigure } from "./svg.js";
import { renderFigure } from "./figures.js";
import { jobKey } from "./jobs.js";

export function emptyChat() {
  return { turns: [], selected: -1, files: [], draft: "" };
}

const storageKey = "paperdraw:" + location.pathname;
export function loadChats() {
  try {
    const chats = JSON.parse(sessionStorage.getItem(storageKey));
    if (chats?.length) {
      for (const chat of chats) {
        for (const item of [
          ...chat.files,
          ...chat.turns.flatMap((turn) => turn.items),
        ]) {
          if (item.figure)
            item.figure = {
              ...readFigure(item.figure.svg, lang),
              warnings: item.figure.warnings,
            };
        }
        if (chat.pending && !/^[a-f0-9]{32}$/.test(chat.pending.key))
          throw Error(t.invalid);
      }
      return chats;
    }
  } catch {
    // Blocked storage or an unreadable draft must not prevent a new request.
  }
  return [emptyChat()];
}

export function saveChats(chats) {
  try {
    sessionStorage.setItem(storageKey, JSON.stringify(chats));
  } catch {
    // Do not revive an obsolete selection on reload after a quota failure.
    try {
      sessionStorage.removeItem(storageKey);
    } catch {}
    return false;
  }
  return true;
}

export const figures = (chat) =>
  chat.turns.flatMap((turn) => turn.items.filter((file) => file.figure));
export function materials(chat, files = []) {
  return [...chat.turns.flatMap((turn) => turn.items), ...files]
    .filter((file) => file.text)
    .map((file) => "[" + file.name + "]\n" + file.text)
    .join("\n\n");
}

export function begin(chat) {
  const turn = {
    role: "user",
    text: chat.draft.trim() || t.fromFile,
    items: chat.files,
  };
  const previous = chat.selected;
  chat.turns.push(turn);
  if (chat.files.some((file) => file.figure))
    chat.selected = figures(chat).length - 1;
  chat.pending = {
    key: jobKey(),
    previous,
    selected: chat.selected,
    started: Date.now(),
  };
  chat.files = [];
  chat.draft = "";
}

export function payload(chat) {
  return {
    brief: chat.turns.at(-1).text,
    materials: materials(chat),
    svg: figures(chat)[chat.pending.selected]?.figure.svg,
    history: chat.turns
      .slice(-13, -1)
      .map(({ role, text }) => ({ role, text: text.slice(0, 4000) })),
  };
}

export function restore(chat) {
  const turn = chat.turns.pop();
  chat.files = turn.items;
  chat.draft = turn.text;
  chat.selected = chat.pending.previous;
  delete chat.pending;
}

// For whole CSV plots the model chooses the presentation. The uploaded file
// supplies every observation and header, even when several designs are requested.
function plot(chat, spec) {
  if (spec.kind === "flow" || !/^@[^\r\n]+\.csv$/i.test(spec.source))
    return renderFigure(spec, lang);
  const matches = chat.turns
    .flatMap((turn) => turn.items)
    .filter((item) => item.name === spec.source.slice(1) && item.text);
  if (matches.length !== 1) throw Error(t.invalid);
  return renderFigure({ ...spec, source: matches[0].text }, lang);
}

export function finish(chat, reply) {
  const items = [];
  for (const candidate of reply.figures) {
    try {
      const figure = candidate.spec
        ? plot(chat, candidate.spec)
        : readFigure(candidate.svg, lang);
      if (figure.svg.length <= 120000) items.push({ figure });
    } catch {
      // A rejected candidate must not hide a valid alternative.
    }
  }
  const rejected = items.length < reply.figures.length;
  if (!items.length && rejected && !reply.text.trim()) throw Error(t.badResult);
  if (items.length && chat.selected === chat.pending.selected)
    chat.selected = figures(chat).length;
  chat.turns.push({
    role: "assistant",
    skill: chat.pending.skill,
    text: reply.text.trim() || (items.length > 1 ? t.choose : t.ready),
    items,
    rejected,
  });
  delete chat.pending;
}
