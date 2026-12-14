import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const plugin = new URL("../", import.meta.url);
const workbench = new URL("workbenches/penguin-snowboard/", plugin);
const read = (url) => readFileSync(url, "utf8");

it("shows its own mark, not the default icon, on App Center and market tiles", () => {
  // The host draws a plugin's own icon on those tiles only when every paint in it is
  // currentColor or none; any other icon gets the default app icon.
  const penguin = JSON.parse(read(new URL("package.json", workbench))).penguin;
  const ifaces = JSON.parse(read(new URL("ifaces.json", plugin)));
  const [card] = Object.values(ifaces.modules).flatMap(
    (entry) => entry.contributes?.["PluginLibraryModule.cards"] ?? [],
  );
  for (const svg of [
    read(new URL(penguin.appCenter.icon, workbench)),
    read(new URL(card.icon, plugin)),
  ]) {
    const paints = [
      ...svg.matchAll(
        /\b(?:fill|stroke|stop-color|flood-color|lighting-color|color)\s*=\s*"([^"]*)"/g,
      ),
    ].map((m) => m[1].toLowerCase());
    expect(paints).toContain("currentcolor");
    expect(paints.filter((p) => p !== "currentcolor" && p !== "none")).toEqual(
      [],
    );
    expect(svg).not.toMatch(/style\s*=|<style/);
  }
});
