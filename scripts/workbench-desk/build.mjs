/** Install shared desk sources, the Design Style Library skills and the PaperDraw PDF reader
 * beside their standalone workbenches before packing. */
import { copyFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const shared = new URL("./", import.meta.url);
const deskApps = [
  "action-minutes",
  "daily-draw",
  "fridge-keeper",
  "party-charades",
  "tabletop-desk",
];
for (const slug of deskApps) {
  const target = new URL(`../../plugins/${slug}/workbenches/${slug}/`, shared);
  for (const file of ["desk-kit.ts", "ui/desk-kit.js", "ui/desk-kit.css"]) {
    await copyFile(
      new URL(file.split("/").at(-1), shared),
      new URL(file, target),
    );
  }
}

// The Design Style Library carries its Skills inside its workbench, binary files as base64 text.
const { encodeStyles } = await import("../design-styles-encode.mjs");
const designStyles = new URL("../../plugins/design-styles/", shared);
await encodeStyles(
  fileURLToPath(new URL("skills/", designStyles)),
  fileURLToPath(new URL("workbenches/design-styles/styles/", designStyles)),
);

// Reuse the same PDF.js release and notices without checking in another copy.
const classroom = new URL(
  "../../plugins/penguin-classroom/workbenches/penguin-classroom/ui/vendor/",
  shared,
);
const paperdraw = new URL(
  "../../plugins/paperdraw/workbenches/paperdraw/ui/vendor/",
  shared,
);
await mkdir(paperdraw, { recursive: true });
for (const file of ["pdf.min.mjs", "pdf.worker.min.mjs", "LICENSE", "NOTICE"])
  await copyFile(new URL(file, classroom), new URL(file, paperdraw));
