/** Prepare the shared sources, Skills and PDF reader each workbench ships. */
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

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

// A restricted workbench session cannot call read_file. Bundle the same SKILL.md
// that ships to the Agent so each turn can carry it without filesystem access.
const paperdraw = new URL("../../plugins/paperdraw/", shared);
const workbench = new URL("workbenches/paperdraw/", paperdraw);
const skill = await readFile(
  new URL("skills/paperdraw/SKILL.md", paperdraw),
  "utf8",
);
const header = /^---\r?\n([\s\S]*?)\r?\n---\r?\n/.exec(skill);
if (!header || !skill.slice(header[0].length).trim())
  throw new Error("PaperDraw needs SKILL.md with frontmatter and instructions");
const { name, version } = parse(header[1]) ?? {};
if (name !== "paperdraw" || typeof version !== "string" || !version.trim())
  throw new Error("Invalid PaperDraw Skill name or version");
await writeFile(
  new URL("paperdraw-skill.ts", workbench),
  [
    "// Generated from skills/paperdraw/SKILL.md by build:desks.",
    `export const paperdrawSkill = ${JSON.stringify({ name, version })} as const;`,
    `export const skillDocument: string = ${JSON.stringify(skill)};`,
    "",
  ].join("\n"),
);

// Reuse the same PDF.js release and notices without checking in another copy.
const classroom = new URL(
  "../../plugins/penguin-classroom/workbenches/penguin-classroom/ui/vendor/",
  shared,
);
const vendor = new URL("ui/vendor/", workbench);
await mkdir(vendor, { recursive: true });
for (const file of ["pdf.min.mjs", "pdf.worker.min.mjs", "LICENSE", "NOTICE"])
  await copyFile(new URL(file, classroom), new URL(file, vendor));
