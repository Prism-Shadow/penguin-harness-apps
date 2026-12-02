/// <reference path="./node-builtins.d.ts" />
import { spawn } from "node:child_process";
import { readFile } from "node:fs/promises";
import { createServer, type Server } from "node:http";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type {
  WorkbenchPackage,
  WorkbenchResponse,
} from "@prismshadow/penguin-server/plugin";

function resolveUiDir(): string {
  const here = dirname(fileURLToPath(import.meta.url));
  // When compiled by the host, import.meta.url is inside <workbench>/.build/<rev>/index.js
  if (
    here.includes("/.build/") ||
    here.includes("\\.build\\") ||
    here.endsWith("/.build")
  ) {
    return join(resolve(here, "..", ".."), "ui");
  }
  return join(here, "ui");
}

function openExternalUrl(url: string): boolean {
  try {
    const plat = process.platform;
    const cmd =
      plat === "darwin" ? "open" : plat === "win32" ? "cmd" : "xdg-open";
    const args = plat === "win32" ? ["/c", "start", "", url] : [url];
    const child = spawn(cmd, args, { stdio: "ignore", detached: true });
    child.on("error", () => {});
    child.unref();
    return true;
  } catch {
    return false;
  }
}

export default {
  modules: {
    Workbench: {
      create(ctx?: { effect?: (dispose: () => void) => void }) {
        let standaloneServer: Server | null = null;
        let standaloneUrl: string | null = null;
        const uiDir = resolveUiDir();

        const ensureStandaloneServer = async (): Promise<string> => {
          if (standaloneServer && standaloneUrl) return standaloneUrl;
          const srv = createServer((req, res) => {
            const rawUrl = (req.url || "/").split("?")[0] || "/";
            const fileName =
              rawUrl === "/classic.html"
                ? "classic.html"
                : rawUrl === "/icon.svg"
                  ? "icon.svg"
                  : "index.html";
            const contentType = fileName.endsWith(".svg")
              ? "image/svg+xml"
              : "text/html; charset=utf-8";
            void readFile(join(uiDir, fileName)).then(
              (bytes) => {
                res.writeHead(200, {
                  "content-type": contentType,
                  "cache-control": "no-store",
                });
                res.end(bytes);
              },
              () => {
                res.writeHead(404, { "content-type": "text/plain" });
                res.end("Not found");
              },
            );
          });
          await new Promise<void>((resolveListen, rejectListen) => {
            srv.on("error", rejectListen);
            srv.listen(0, "127.0.0.1", () => resolveListen());
          });
          const addr = srv.address();
          const port = typeof addr === "object" && addr ? addr.port : 0;
          standaloneServer = srv;
          standaloneUrl = `http://127.0.0.1:${port}/`;
          return standaloneUrl;
        };

        ctx?.effect?.(() => {
          if (standaloneServer) {
            standaloneServer.close();
            standaloneServer = null;
            standaloneUrl = null;
          }
        });

        return {
          api: {
            main: {
              async handle(req): Promise<WorkbenchResponse> {
                if (req.path === "/health" && req.method === "GET") {
                  return { body: { ok: true, app: "christmas-tree" } };
                }
                if (req.path === "/open-browser" && req.method === "POST") {
                  try {
                    const url = await ensureStandaloneServer();
                    const opened = openExternalUrl(url);
                    return { body: { ok: true, url, opened } };
                  } catch (err) {
                    return {
                      status: 500,
                      body: {
                        ok: false,
                        error:
                          err instanceof Error
                            ? err.message
                            : "failed to start standalone server",
                      },
                    };
                  }
                }
                return {
                  status: 404,
                  body: { error: "no such route: " + req.path },
                };
              },
            },
          },
        };
      },
    },
  },
} satisfies WorkbenchPackage;
