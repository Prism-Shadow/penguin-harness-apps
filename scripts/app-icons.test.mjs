// PenguinHarness draws a plugin's own icon on its App Center tiles and its plugin-market card only
// when the icon is a plain, monochrome SVG: every paint it names is currentColor or none, and it
// holds nothing the host's deny-list refuses. It draws the mark in white on a tile coloured from
// the app's id. Any other icon, a colour SVG or a picture, gets the default app icon instead.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../", import.meta.url));
const read = (file) => readFileSync(file, "utf8");

// The host's rules (packages/core/src/plugin/icon-svg.ts in PenguinHarness).
const PAINTS = "fill|stroke|color|stop-color|flood-color|lighting-color";
const PAINT_ATTRIBUTE = new RegExp(
  `(?:^|[\\s"'/])(?:${PAINTS})\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'>/]+))`,
  "gi",
);
const PAINT_DECLARATION = new RegExp(
  `(?:^|[\\s;{"'])(?:${PAINTS})\\s*:\\s*([^;}"'<>]+)`,
  "gi",
);
const UNSAFE_SVG = [
  /<script/i,
  /<foreignobject/i,
  /<iframe/i,
  /<embed/i,
  /<object/i,
  /<use[\s/>]/i,
  /<animate/i,
  /<set[\s/>]/i,
  /<handler/i,
  /<listener/i,
  /href\s*=/i,
  /javascript:/i,
  /data:text\/html/i,
  /[\s"'/]on[a-z]+\s*=/i,
  /<!entity/i,
  /@import/i,
  /url\(\s*(?!['"]?\s*#)/i,
];

/** The paints an SVG names, lower-cased. */
function paints(svg) {
  return [
    ...[...svg.matchAll(PAINT_ATTRIBUTE)].map((m) => m[1] ?? m[2] ?? m[3]),
    ...[...svg.matchAll(PAINT_DECLARATION)].map((m) => m[1]),
  ].map((v) =>
    v
      .replace(/!important/i, "")
      .trim()
      .toLowerCase(),
  );
}

/** Every icon a plugin shows on a tile: its card's, and each App Center app's. */
function tileIcons(slug) {
  const dir = path.join(root, "plugins", slug);
  const icons = [];
  const ifaces = JSON.parse(read(path.join(dir, "ifaces.json")));
  for (const module of Object.values(ifaces.modules ?? {}))
    for (const card of module.contributes?.["PluginLibraryModule.cards"] ?? [])
      icons.push(["the market card", path.join(dir, card.icon ?? "icon.svg")]);
  const workbenches = path.join(dir, "workbenches");
  if (existsSync(workbenches))
    for (const name of readdirSync(workbenches)) {
      const wb = path.join(workbenches, name);
      const manifest = path.join(wb, "package.json");
      if (!existsSync(manifest)) continue;
      const appCenter = JSON.parse(read(manifest)).penguin?.appCenter;
      if (appCenter?.show && appCenter.icon)
        icons.push([`the ${name} app`, path.join(wb, appCenter.icon)]);
    }
  return icons;
}

const plugins = readdirSync(path.join(root, "plugins"), {
  withFileTypes: true,
})
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .filter((slug) =>
    existsSync(path.join(root, "plugins", slug, "ifaces.json")),
  );

describe("a plugin's own icon on its tiles", () => {
  for (const slug of plugins)
    it(`${slug} shows its own mark, not the default app icon`, () => {
      for (const [where, file] of tileIcons(slug)) {
        const svg = read(file);
        const named = paints(svg);
        expect(named, `${where} (${file})`).toContain("currentcolor");
        expect(
          named.filter((v) => v !== "currentcolor" && v !== "none"),
          `${where} (${file}) paints in a colour of its own`,
        ).toEqual([]);
        expect(
          UNSAFE_SVG.filter((rule) => rule.test(svg)).map(String),
          `${where} (${file})`,
        ).toEqual([]);
      }
    });
});
