/* Build the planner page with Vite and sync the output into ../ui.
 * The bundled fonts live in ../ui/assets as hashed files, so they are copied into
 * src/assets/fonts under the names src/styles.css imports for the build only and
 * are not duplicated in this source tree.
 * Usage: node build.mjs [target-ui-dir]
 */
import fs from "node:fs";
import path from "node:path";
import { build } from "vite";

const here = import.meta.dirname;
const ui = path.resolve(process.argv[2] || path.join(here, "..", "ui"));
const uiAssets = path.join(ui, "assets");
const fontsDst = path.join(here, "src", "assets", "fonts");
const fontNames = [
  "noto-serif-sc-cn-400",
  "noto-serif-sc-cn-500",
  "noto-serif-sc-cn-600",
  "noto-serif-sc-latin-400",
  "noto-serif-sc-latin-500",
  "noto-serif-sc-latin-600",
];
fs.mkdirSync(fontsDst, { recursive: true });
const shipped = fs.readdirSync(uiAssets);
for (const name of fontNames) {
  const found = shipped.find(
    (f) => f.startsWith(name + "-") && f.endsWith(".woff2"),
  );
  if (!found)
    throw new Error(`missing shipped font for ${name} in ${uiAssets}`);
  fs.copyFileSync(
    path.join(uiAssets, found),
    path.join(fontsDst, name + ".woff2"),
  );
}

await build({ root: here });

const dist = path.join(here, "dist");
fs.mkdirSync(uiAssets, { recursive: true });
fs.copyFileSync(path.join(dist, "index.html"), path.join(ui, "index.html"));
const built = fs.readdirSync(path.join(dist, "assets"));
for (const f of built) {
  fs.copyFileSync(path.join(dist, "assets", f), path.join(uiAssets, f));
}
for (const f of fs.readdirSync(uiAssets)) {
  if (!built.includes(f)) fs.unlinkSync(path.join(uiAssets, f));
}
console.log(`built and synced to ${ui}`);
