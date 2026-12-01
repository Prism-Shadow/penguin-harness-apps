import { isAbsolute, resolve } from "node:path";
import type {
  WorkbenchPackage,
  WorkbenchRequest,
  WorkbenchResponse,
} from "@prismshadow/penguin-server/plugin";

const actions = new Set([
  "/adapter/save",
  "/adapter/remove",
  "/archive/backfill",
  "/benchmarks/import",
  "/config/update",
  "/stage/select",
  "/stage/run",
  "/round/auto",
  "/round/deploy",
  "/round/next",
  "/env/reset",
  "/env/rollback",
]);

function error(status: number, message: string): WorkbenchResponse {
  return { status, body: { error: { message } } };
}

export default {
  modules: {
    Workbench: {
      create({ use: { host } }) {
        return {
          api: {
            main: {
              async handle(
                request: WorkbenchRequest,
              ): Promise<WorkbenchResponse> {
                const route = request.path.replace(
                  /^\/(?:main\/)?workbench(?=\/)/,
                  "",
                );
                const supported =
                  request.method === "GET"
                    ? route === "/state" ||
                      /^\/cases\/[A-Za-z0-9][A-Za-z0-9_.-]{0,127}$/.test(route)
                    : request.method === "POST" && actions.has(route);
                if (!supported)
                  return error(404, "Unknown RSI workbench route.");

                const port = Number(process.env.PENGUIN_RSI_WORKBENCH_PORT);
                const allowed =
                  process.env.PENGUIN_RSI_WORKBENCH_AGENT_DATA_DIR;
                if (
                  !Number.isInteger(port) ||
                  port < 1 ||
                  port > 65535 ||
                  !allowed ||
                  !isAbsolute(allowed)
                ) {
                  return error(
                    503,
                    "Configure the independent RSI backend on the Penguin server.",
                  );
                }
                if (
                  resolve(host.dataPaths("agent").dataDir) !== resolve(allowed)
                ) {
                  return error(
                    403,
                    "This Agent is not linked to the selected RSI backend.",
                  );
                }

                const backend = new URL(
                  "/api/main/workbench" + route,
                  `http://127.0.0.1:${port}`,
                );
                backend.search = new URLSearchParams(request.query).toString();
                try {
                  const response = await fetch(backend, {
                    method: request.method,
                    ...(request.method === "POST" && {
                      headers: { "content-type": "application/json" },
                      body: JSON.stringify(request.body ?? {}),
                    }),
                    redirect: "error",
                    signal: AbortSignal.timeout(90_000),
                  });
                  return {
                    status: response.status,
                    body: await response.json(),
                  };
                } catch {
                  return error(
                    502,
                    "The independent RSI backend did not return a valid response.",
                  );
                }
              },
            },
          },
        };
      },
    },
  },
} satisfies WorkbenchPackage;
