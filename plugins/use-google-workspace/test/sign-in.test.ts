/**
 * sign-in.sh, as a person runs it in a terminal, with a stand-in for gwscli that waits on a port.
 *
 * - Given no terminal, when it is started, then it refuses and nothing is stored.
 * - Given no key file yet, when its content is pasted and the sign-in page's address after it,
 *   then gwscli gets both, and no copy of the key file stays behind.
 * - Given an address of another site or with characters that do not belong in one, when it is
 *   pasted, then it is not handed over, and the right one still works afterwards.
 * - Given a stored key file, when the person refuses at Google, then the key file is not asked for
 *   again and the run ends as failed.
 */
import { spawn, spawnSync } from "node:child_process";
import {
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import { afterEach, beforeEach, describe, expect, it } from "vitest";

const script = path.join(
  import.meta.dirname,
  "../skills/google-workspace/scripts/sign-in.sh",
);
const KEY = '{"installed":{"client_id":"made-up","client_secret":"made-up"}}';

const STAND_IN = `#!${process.execPath}
const fs = require("node:fs"), http = require("node:http"), path = require("node:path");
const dir = path.join(process.env.XDG_CONFIG_HOME, "gwscli"), args = process.argv.slice(2);
if (args[0] === "logging") process.exit(0);
if (args[1] === "setup") {
  if (!fs.readFileSync(0, "utf8").startsWith("Y")) process.exit(1);
  fs.copyFileSync(args[2].split("=")[1], path.join(dir, "client_credentials.json"));
  process.exit(0);
}
const server = http.createServer((req, res) => {
  const query = new URL(req.url, "http://x").searchParams;
  fs.appendFileSync(path.join(dir, "asked"), req.url + "\\n");
  res.end();
  if (query.get("error")) { console.log("Error: authorization failed"); process.exit(1); }
  fs.writeFileSync(path.join(dir, "token.json"), args.slice(2).join("|"));
  console.log("Successfully authorized"); process.exit(0);
});
server.listen(0, "127.0.0.1", () => {
  console.log("https://accounts.google.com/made-up\\n\\nWaiting for authorization code on localhost:" + server.address().port + "...");
});
`;

describe.skipIf(process.platform !== "linux")("sign-in.sh", () => {
  let root: string, env: NodeJS.ProcessEnv, kept: string, temp: string;

  beforeEach(() => {
    root = mkdtempSync(path.join(tmpdir(), "google-sign-in-"));
    temp = path.join(root, "tmp");
    kept = path.join(root, "config/gwscli");
    for (const dir of ["bin", "tmp", "home"]) mkdirSync(path.join(root, dir));
    writeFileSync(path.join(root, "bin/gwscli"), STAND_IN);
    chmodSync(path.join(root, "bin/gwscli"), 0o755);
    env = {
      PATH: `${root}/bin:/usr/bin:/bin`,
      HOME: path.join(root, "home"),
      TMPDIR: temp,
      XDG_CONFIG_HOME: path.join(root, "config"),
      TERM: "xterm",
      SHELL: "/bin/bash",
    };
  });
  afterEach(() => rmSync(root, { recursive: true, force: true }));

  /** Runs it in a terminal; `answers` are typed in turn, each once its text is on the screen. */
  function inTerminal(
    args: string,
    answers: [after: string, type: () => string][],
  ) {
    return new Promise<{ code: number | null; screen: string }>((done) => {
      const run = spawn(
        "script",
        ["-qefc", `bash '${script}' ${args}`, "/dev/null"],
        { env, stdio: ["pipe", "pipe", "pipe"] },
      );
      let screen = "",
        seen = 0;
      run.stdout!.on("data", (chunk) => {
        screen += chunk;
        const next = answers[0];
        const at = next ? screen.indexOf(next[0], seen) : -1;
        if (!next || at < 0) return;
        answers.shift();
        seen = at + next[0].length;
        run.stdin!.write(`${next[1]()}\n`);
      });
      run.on("close", (code) => done({ code, screen }));
    });
  }
  const portOf = () =>
    spawnSync(
      "bash",
      ["-c", `sed -n 's/.*localhost:\\([0-9]*\\).*/\\1/p' "${temp}"/*/out`],
      {
        encoding: "utf8",
      },
    ).stdout.trim();
  const asked = () =>
    existsSync(path.join(kept, "asked"))
      ? readFileSync(path.join(kept, "asked"), "utf8").trim().split("\n")
      : [];

  it("refuses to run without a terminal", () => {
    const run = spawnSync("bash", [script], { env, input: KEY });
    expect(run.status).not.toBe(0);
    expect(existsSync(kept)).toBe(false);
  });

  it("stores the pasted key file and hands over the address the browser ended on", async () => {
    const run = await inTerminal("'gmail create_draft' calendar", [
      ["not shown.", () => KEY],
      [
        "press Enter.",
        () =>
          `http://127.0.0.1:${portOf()}/?state=s&code=4/0A-b_c&scope=https://a.b/c`,
      ],
    ]);
    expect(run.code).toBe(0);
    expect(
      JSON.parse(
        readFileSync(path.join(kept, "client_credentials.json"), "utf8"),
      ),
    ).toEqual(JSON.parse(KEY));
    expect(asked()).toEqual(["/?state=s&code=4/0A-b_c&scope=https://a.b/c"]);
    expect(readFileSync(path.join(kept, "token.json"), "utf8")).toBe(
      "gmail create_draft|calendar",
    );
    expect(run.screen).not.toContain('client_secret":');
    expect(readdirSync(temp)).toEqual([]);
  });

  it("does not hand over an address that is not its own", async () => {
    const run = await inTerminal("gmail", [
      ["not shown.", () => KEY],
      ["press Enter.", () => "http://example.com/?state=s&code=1"],
      ["not the address", () => `http://127.0.0.1:${portOf()}/?code="$(id)`],
      ["do not belong", () => `http://127.0.0.1:${portOf()}/?state=s&code=2`],
    ]);
    expect(run.code).toBe(0);
    expect(asked()).toEqual(["/?state=s&code=2"]);
  });

  it("fails when the person refuses, and does not ask for the key file again", async () => {
    mkdirSync(kept, { recursive: true });
    writeFileSync(path.join(kept, "client_credentials.json"), KEY);
    const run = await inTerminal("gmail", [
      [
        "press Enter.",
        () => `http://127.0.0.1:${portOf()}/?error=access_denied`,
      ],
    ]);
    expect(run.code).not.toBe(0);
    expect(run.screen).not.toContain("key file");
    expect(existsSync(path.join(kept, "token.json"))).toBe(false);
  });
});
