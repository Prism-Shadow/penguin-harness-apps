// "fs/promises", not "node:fs/promises": other workbenches in this typecheck narrow the latter.
import * as fs from "fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type {
  WorkbenchHost,
  WorkbenchResponse,
} from "@prismshadow/penguin-server/plugin";
import { createWorkbench, STYLES } from "../workbenches/design-styles/index";

const project = "studio";
const cleanup: string[] = [];
afterEach(async () => {
  for (const dir of cleanup.splice(0))
    await fs.rm(dir, { recursive: true, force: true });
});

const LINEAR = "ui-style-linear";
const VERCEL = "ui-style-vercel";
const PREVIEW = Uint8Array.from([
  0x52, 0x49, 0x46, 0x46, 0x00, 0xff, 0x80, 0x01,
]);

async function writeStyles(dir: string, version: string) {
  for (const { name } of STYLES) {
    const style = path.join(dir, name);
    await fs.mkdir(path.join(style, "reference"), { recursive: true });
    await fs.writeFile(
      path.join(style, "SKILL.md"),
      `---\nname: ${name}\ndescription: Build UI in the ${name} style.\nshort_description: "Short ${name}"\nshort_description_zh: 短描述 ${name}\nversion: ${version}\n---\n\n# ${name}\n`,
    );
    await fs.writeFile(
      path.join(style, "tokens.json"),
      `{"version":"${version}"}\n`,
    );
    await fs.writeFile(
      path.join(style, "example.html"),
      `<!doctype html><title>${name}</title>`,
    );
    await fs.writeFile(path.join(style, "reference", "notes.md"), "Notes\n");
    await fs.writeFile(
      path.join(style, "preview.webp.b64"),
      Buffer.from(PREVIEW).toString("base64") + "\n",
    );
  }
}

async function fixture() {
  const root = await fs.mkdtemp(path.join(os.tmpdir(), "design-styles-test-"));
  cleanup.push(root);
  const agents = path.join(root, "projects", project, "agents");
  for (const agent of ["owner", "designer"]) {
    await fs.mkdir(path.join(agents, agent, "agent_state"), {
      recursive: true,
    });
  }
  await fs.writeFile(
    path.join(agents, "designer", "agent_state", "system_config.yaml"),
    'name: "Design Lead"\nsystem_prompt: fixture\n',
  );
  const dataDir = path.join(agents, "owner", "app", "data", "design-styles");
  await fs.mkdir(dataDir, { recursive: true });
  const styles = path.join(root, "styles");
  await writeStyles(styles, "2026.12.10.1");
  const host: WorkbenchHost = {
    listAgents: () => [{ agentId: "owner" }, { agentId: "designer" }],
    createSession: async () => ({ sessionId: "unused" }),
    run: async (sessionId) => ({ sessionId, queued: false }),
    sessionStatus: () => "idle",
    sessionTitle: () => null,
    sessionResult: async () => ({ status: "completed", text: "", error: null }),
    subscribe: () => () => {},
    dataPaths: () => ({ dataDir, cacheDir: root, stateDir: root }),
    socketPath: () => path.join(root, "unused.sock"),
    getState: () => null,
    setState: async () => {},
    log: () => {},
  };
  const open = (dir = styles) => createWorkbench(host, Promise.resolve(dir));
  const skills = (agent: string) =>
    path.join(agents, agent, "agent_state", "skills");
  return { root, styles, open, skills };
}

type Handler = ReturnType<typeof createWorkbench>;
const get = (wb: Handler, p: string) =>
  wb.handle({ method: "GET", path: p, query: {}, headers: {}, body: null });
const post = (wb: Handler, p: string, body: unknown) =>
  wb.handle({ method: "POST", path: p, query: {}, headers: {}, body });
const json = (res: WorkbenchResponse) => res.body as Record<string, any>;

describe("the gallery overview", () => {
  it("lists every Agent by its display name with nothing installed", async () => {
    const { open } = await fixture();
    const res = json(await get(open(), "/overview"));
    expect(res.agents).toEqual([
      { agentId: "owner", name: "owner", self: true },
      { agentId: "designer", name: "Design Lead", self: false },
    ]);
    expect(res.styles.map((s: { name: string }) => s.name)).toEqual(
      STYLES.map((s) => s.name),
    );
    expect(res.styles[0]).toMatchObject({
      brand: "Linear",
      zh: "精密暗黑派",
      version: "2026.12.10.1",
      description: `Short ${LINEAR}`,
      descriptionZh: `短描述 ${LINEAR}`,
    });
    expect(Object.values(res.installs.designer)).toEqual(
      STYLES.map(() => "absent"),
    );
  });

  it("serves the preview as WebP bytes and the example page sandboxed", async () => {
    const { open } = await fixture();
    const wb = open();
    const preview = await get(wb, `/styles/${LINEAR}/preview.webp`);
    expect(preview.headers?.["content-type"]).toBe("image/webp");
    expect(preview.bytes).toEqual(Buffer.from(PREVIEW));
    const example = await get(wb, `/styles/${LINEAR}/example.html`);
    expect(example.headers?.["content-type"]).toMatch(/^text\/html/);
    expect(example.headers?.["content-security-policy"]).toBe(
      "sandbox allow-scripts",
    );
    expect(
      (await get(wb, "/styles/ui-style-unknown/preview.webp")).status,
    ).toBe(404);
  });
});

describe("installing a style on an Agent", () => {
  it("copies the Skill's files, decoding the preview, and marks the copy as its own", async () => {
    const { open, skills } = await fixture();
    const res = json(
      await post(open(), "/install", { agentId: "designer", skills: [LINEAR] }),
    );
    expect(res.results).toEqual([{ name: LINEAR, state: "installed" }]);
    expect(res.installs[LINEAR]).toBe("installed");
    expect(res.installs[VERCEL]).toBe("absent");
    const dir = path.join(skills("designer"), LINEAR);
    expect((await fs.readdir(dir)).sort()).toEqual([
      ".design-styles.json",
      "SKILL.md",
      "example.html",
      "preview.webp",
      "reference",
      "tokens.json",
    ]);
    expect(await fs.readFile(path.join(dir, "preview.webp"))).toEqual(
      Buffer.from(PREVIEW),
    );
    expect(
      await fs.readFile(path.join(dir, "reference", "notes.md"), "utf8"),
    ).toBe("Notes\n");
    expect(await fs.readdir(skills("designer"))).toEqual([LINEAR]);
  });

  it("refuses to replace a same-name Skill it did not install until the person confirms", async () => {
    const { open, skills } = await fixture();
    const theirs = path.join(skills("designer"), LINEAR);
    await fs.mkdir(theirs, { recursive: true });
    await fs.writeFile(
      path.join(theirs, "SKILL.md"),
      "---\nname: ui-style-linear\n---\nMine\n",
    );
    const wb = open();

    const refused = json(
      await post(wb, "/install", {
        agentId: "designer",
        skills: [LINEAR, VERCEL],
      }),
    );
    expect(refused.results).toEqual([
      { name: LINEAR, state: "foreign", refused: "foreign" },
      { name: VERCEL, state: "installed" },
    ]);
    expect(await fs.readFile(path.join(theirs, "SKILL.md"), "utf8")).toContain(
      "Mine",
    );

    const forced = json(
      await post(wb, "/install", {
        agentId: "designer",
        skills: [LINEAR],
        force: true,
      }),
    );
    expect(forced.installs[LINEAR]).toBe("installed");
    expect(await fs.readFile(path.join(theirs, "SKILL.md"), "utf8")).toContain(
      "# ui-style-linear",
    );
  });

  it("reports an edited copy and keeps the edit unless the person confirms", async () => {
    const { open, skills } = await fixture();
    const wb = open();
    await post(wb, "/install", { agentId: "designer", skills: [LINEAR] });
    const tokens = path.join(skills("designer"), LINEAR, "tokens.json");
    await fs.writeFile(tokens, '{"edited":true}\n');

    expect(json(await get(wb, "/overview")).installs.designer[LINEAR]).toBe(
      "edited",
    );
    const again = json(
      await post(wb, "/install", { agentId: "designer", skills: [LINEAR] }),
    );
    expect(again.results[0]).toMatchObject({ refused: "edited" });
    const removal = json(
      await post(wb, "/uninstall", { agentId: "designer", skills: [LINEAR] }),
    );
    expect(removal.results[0]).toMatchObject({ refused: "edited" });
    expect(await fs.readFile(tokens, "utf8")).toContain("edited");

    await post(wb, "/install", {
      agentId: "designer",
      skills: [LINEAR],
      force: true,
    });
    expect(await fs.readFile(tokens, "utf8")).toContain("2026.12.10.1");
  });

  it("offers an update when the package carries another version, and applies it", async () => {
    const { root, open, skills } = await fixture();
    await post(open(), "/install", { agentId: "designer", skills: [LINEAR] });
    const newer = path.join(root, "styles-newer");
    await writeStyles(newer, "2026.12.24.1");
    const wb = open(newer);

    expect(json(await get(wb, "/overview")).installs.designer[LINEAR]).toBe(
      "outdated",
    );
    const res = json(
      await post(wb, "/install", { agentId: "designer", skills: [LINEAR] }),
    );
    expect(res.installs[LINEAR]).toBe("installed");
    expect(
      await fs.readFile(
        path.join(skills("designer"), LINEAR, "tokens.json"),
        "utf8",
      ),
    ).toContain("2026.12.24.1");
  });

  it("refuses an Agent outside the Project and a style it does not carry", async () => {
    const { open } = await fixture();
    const wb = open();
    expect(
      (await post(wb, "/install", { agentId: "stranger", skills: [LINEAR] }))
        .status,
    ).toBe(404);
    expect(
      (await post(wb, "/install", { agentId: "../owner", skills: [LINEAR] }))
        .status,
    ).toBe(400);
    expect(
      (
        await post(wb, "/install", {
          agentId: "designer",
          skills: ["ui-style-other"],
        })
      ).status,
    ).toBe(400);
    expect(
      (await post(wb, "/install", { agentId: "designer", skills: [] })).status,
    ).toBe(400);
  });
});

describe("uninstalling a style", () => {
  it("removes only the copy it installed", async () => {
    const { open, skills } = await fixture();
    const wb = open();
    await post(wb, "/install", { agentId: "designer", skills: [LINEAR] });
    const theirs = path.join(skills("designer"), VERCEL);
    await fs.mkdir(theirs);
    await fs.writeFile(path.join(theirs, "SKILL.md"), "Mine\n");

    const res = json(
      await post(wb, "/uninstall", {
        agentId: "designer",
        skills: [LINEAR, VERCEL],
        force: true,
      }),
    );
    expect(res.results).toEqual([
      { name: LINEAR, state: "absent" },
      { name: VERCEL, state: "foreign", refused: "foreign" },
    ]);
    expect(await fs.readdir(skills("designer"))).toEqual([VERCEL]);
  });

  it("succeeds when the style is not there", async () => {
    const { open } = await fixture();
    const res = json(
      await post(open(), "/uninstall", { agentId: "owner", skills: [LINEAR] }),
    );
    expect(res.results).toEqual([{ name: LINEAR, state: "absent" }]);
  });
});
