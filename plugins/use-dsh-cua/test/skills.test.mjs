/**
 * Starting from the market card must select the shipped Skill, whose tool
 * names resolve to the MCP server installed with that same plugin.
 */
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { parse } from "yaml";

it("connects quick start to the Skill and its desktop bridge", () => {
  const root = join(import.meta.dirname, "..");
  const table = JSON.parse(readFileSync(join(root, "ifaces.json"), "utf8"));
  const { contributes } = table.modules[table.plugin.modules[0]];
  const [card] = contributes["PluginLibraryModule.cards"];
  const [skill] = contributes["PluginLibraryModule.skills"];
  const [server] = contributes["PluginLibraryModule.mcpServers"];

  expect(card.quickStart.skills).toEqual([skill.name]);
  const text = readFileSync(join(root, skill.path, "SKILL.md"), "utf8");
  const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(text);
  expect(frontmatter).not.toBeNull();
  expect(parse(frontmatter[1])).toMatchObject({
    name: skill.name,
    description: expect.stringMatching(/\S/),
  });
  for (const tool of ["cua_get_api_reference", "cua_run_code", "cua_reset"]) {
    expect(text).toContain(`mcp__${server.name}__${tool}`);
  }

  const { command, args } = server.config;
  expect(command).toBe("node");
  const script = args[0].replace("${PLUGIN_ROOT}", root);
  expect(statSync(script).isFile()).toBe(true);
});
