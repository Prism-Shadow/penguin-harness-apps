import { existsSync } from "node:fs";
import type {
  WorkbenchPackage,
  WorkbenchResponse,
} from "@prismshadow/penguin-server/plugin";
import {
  attributeConnectionsToApps,
  buildMinimizedAiAuditPrompt,
  collectLiveNetworkAndTraffic,
  getReferenceCaseReports,
  resolveAppById,
  scanAllInstalledApps,
  scanSingleMacApp,
  type AppScanReport,
} from "./scanner.js";

interface AiAuditJob {
  id: string;
  appId: string;
  appName: string;
  sessionId: string;
  status: "running" | "completed" | "failed";
  answer: string;
  error: string | null;
  createdAt: string;
  mode?: "penguin_agent" | "local_rule_summary";
}

interface PersistedWorkbenchState {
  customAppPaths: string[];
  auditJobs: AiAuditJob[];
}

function readPersistedState(raw: unknown): PersistedWorkbenchState {
  if (!raw || typeof raw !== "object") {
    return { customAppPaths: [], auditJobs: [] };
  }
  const obj = raw as Record<string, unknown>;
  return {
    customAppPaths: Array.isArray(obj.customAppPaths)
      ? obj.customAppPaths.filter((x): x is string => typeof x === "string")
      : [],
    auditJobs: Array.isArray(obj.auditJobs)
      ? (obj.auditJobs as AiAuditJob[])
      : [],
  };
}

export default {
  modules: {
    Workbench: {
      create({ use }) {
        const host = use.host;
        let cachedScan: Awaited<
          ReturnType<typeof scanAllInstalledApps>
        > | null = null;
        const customReportsByPath = new Map<string, AppScanReport>();

        async function runFullScan(): Promise<NonNullable<typeof cachedScan>> {
          const base = await scanAllInstalledApps(true);
          const state = readPersistedState(host.getState());
          let stateMigrated = false;

          for (const customPath of state.customAppPaths) {
            if (
              !base.apps.some(
                (a) => !a.isReferenceCase && a.appPath === customPath,
              )
            ) {
              try {
                const customReport =
                  customReportsByPath.get(customPath) ??
                  (await scanSingleMacApp(customPath, base.liveConnections, {
                    networkSamplingStatus: base.networkSampling.status,
                    networkSamplingNote: base.networkSampling.note,
                    sampledAt: base.networkSampling.sampledAt,
                  }));
                customReportsByPath.set(customPath, customReport);
                base.apps.unshift(customReport);
                base.summary.totalApps += 1;
                if (customReport.overallRisk === "safe")
                  base.summary.safeCount += 1;
                else if (customReport.overallRisk === "caution")
                  base.summary.cautionCount += 1;
                else if (customReport.overallRisk === "high")
                  base.summary.highCount += 1;
                else if (customReport.overallRisk === "unknown")
                  base.summary.unknownCount += 1;
                else if (customReport.overallRisk === "error")
                  base.summary.errorCount += 1;
              } catch {
                // ignore unexpected error
              }
            }
          }

          // Migrate legacy auditJob appIds if unambiguous
          for (const job of state.auditJobs) {
            const matched = resolveAppById(base.apps, job.appId);
            if (matched && matched.id !== job.appId) {
              job.appId = matched.id;
              stateMigrated = true;
            }
          }
          if (stateMigrated) {
            await host.setState(state);
          }

          cachedScan = base;
          return base;
        }

        async function reconcileAuditJobs(): Promise<AiAuditJob[]> {
          const state = readPersistedState(host.getState());
          let changed = false;
          for (const job of state.auditJobs) {
            if (job.status === "running" && job.sessionId) {
              try {
                const snap = await host.sessionResult(job.sessionId);
                if (snap.status === "completed") {
                  job.status = "completed";
                  job.answer = snap.text;
                  changed = true;
                } else if (snap.status === "failed") {
                  job.status = "failed";
                  job.error = snap.error || "分析会话执行失败";
                  changed = true;
                }
              } catch (err) {
                job.status = "failed";
                job.error =
                  err instanceof Error ? err.message : "无法读取会话状态";
                changed = true;
              }
            }
          }
          if (changed) {
            await host.setState(state);
          }
          return state.auditJobs;
        }

        return {
          api: {
            main: {
              async handle(req): Promise<WorkbenchResponse> {
                if (req.path === "/scan" && req.method === "GET") {
                  const forceRefresh = req.query.refresh === "1" || !cachedScan;
                  const data = forceRefresh ? await runFullScan() : cachedScan!;
                  const jobs = await reconcileAuditJobs();
                  return {
                    body: {
                      ok: true,
                      ...data,
                      auditJobs: jobs,
                      capabilities: {
                        aiAdvisorMode: "penguin_agent",
                        aiDataScopeNotice:
                          "点击后仅向当前 PenguinHarness 会话发送应用名称、Bundle ID 及包内相对特征摘要，已剥离本机安装路径、用户名与家目录信息，不会自动外发。",
                      },
                    },
                  };
                }

                if (req.path === "/live-network" && req.method === "GET") {
                  const netSample = await collectLiveNetworkAndTraffic();
                  const realApps = (cachedScan?.apps ?? []).filter(
                    (a) => !a.isReferenceCase,
                  );
                  const attr = attributeConnectionsToApps(
                    realApps.map((r) => ({
                      id: r.id,
                      appPath: r.appPath,
                      bundleId: r.bundleId,
                      name: r.name,
                      executableName: r.name,
                    })),
                    netSample.connections,
                    netSample.processes,
                  );
                  const external = netSample.connections
                    .filter((c) => c.remoteAddr !== "本地监听")
                    .sort(
                      (a, b) =>
                        (b.processBytesOut ?? -1) - (a.processBytesOut ?? -1),
                    )
                    .slice(0, 60);
                  const unattributed = attr.unattributedConnections
                    .filter((c) => c.remoteAddr !== "本地监听")
                    .sort(
                      (a, b) =>
                        (b.processBytesOut ?? -1) - (a.processBytesOut ?? -1),
                    )
                    .slice(0, 60);
                  return {
                    body: {
                      ok: true,
                      liveConnections: external,
                      unattributedConnections: unattributed,
                      networkSampling: {
                        status: netSample.samplingStatus,
                        note: netSample.samplingNote,
                        sampledAt: netSample.sampledAt,
                      },
                      sampledAt: netSample.sampledAt,
                    },
                  };
                }

                if (req.path === "/scan-custom" && req.method === "POST") {
                  const body = (req.body ?? {}) as { appPath?: string };
                  const rawPath = (body.appPath ?? "").trim();
                  if (!rawPath) {
                    return {
                      status: 400,
                      body: {
                        ok: false,
                        error:
                          "请输入有效的应用路径（例如 /Applications/xxx.app）",
                      },
                    };
                  }
                  if (!existsSync(rawPath)) {
                    return {
                      status: 404,
                      body: { ok: false, error: `找不到路径：${rawPath}` },
                    };
                  }
                  const netSample = await collectLiveNetworkAndTraffic();
                  const report = await scanSingleMacApp(
                    rawPath,
                    netSample.connections,
                    {
                      processes: netSample.processes,
                      networkSamplingStatus: netSample.samplingStatus,
                      networkSamplingNote: netSample.samplingNote,
                      sampledAt: netSample.sampledAt,
                    },
                  );
                  const state = readPersistedState(host.getState());
                  if (!state.customAppPaths.includes(rawPath)) {
                    state.customAppPaths.unshift(rawPath);
                    await host.setState(state);
                  }
                  customReportsByPath.set(rawPath, report);
                  if (cachedScan) {
                    const existingIdx = cachedScan.apps.findIndex(
                      (a) => !a.isReferenceCase && a.appPath === rawPath,
                    );
                    if (existingIdx >= 0) {
                      cachedScan.apps[existingIdx] = report;
                    } else {
                      cachedScan.apps.unshift(report);
                      cachedScan.summary.totalApps += 1;
                      if (report.overallRisk === "safe")
                        cachedScan.summary.safeCount += 1;
                      else if (report.overallRisk === "caution")
                        cachedScan.summary.cautionCount += 1;
                      else if (report.overallRisk === "high")
                        cachedScan.summary.highCount += 1;
                      else if (report.overallRisk === "unknown")
                        cachedScan.summary.unknownCount += 1;
                      else if (report.overallRisk === "error")
                        cachedScan.summary.errorCount += 1;
                    }
                  }
                  return {
                    body: {
                      ok: true,
                      report,
                    },
                  };
                }

                if (req.path === "/ai-audit" && req.method === "POST") {
                  const body = (req.body ?? {}) as {
                    appId?: string;
                    question?: string;
                  };
                  const appId = (body.appId ?? "").trim();
                  if (!appId) {
                    return {
                      status: 400,
                      body: { ok: false, error: "缺少 appId 参数" },
                    };
                  }
                  const fastPool = [
                    ...customReportsByPath.values(),
                    ...(cachedScan?.apps ?? []),
                    ...getReferenceCaseReports(),
                  ];
                  let app = resolveAppById(fastPool, appId);
                  if (!app && !cachedScan) {
                    const scanData = await runFullScan();
                    app = resolveAppById(scanData.apps, appId);
                  }
                  if (!app) {
                    return {
                      status: 404,
                      body: {
                        ok: false,
                        error:
                          "未找到对应的应用检测记录（ID 不存在或存在冲突）",
                      },
                    };
                  }

                  const state = readPersistedState(host.getState());
                  const jobId = `audit-${Date.now()}`;
                  const prompt = buildMinimizedAiAuditPrompt(
                    app,
                    body.question,
                  );

                  try {
                    const { sessionId } = await host.createSession({
                      approvalMode: "deny-all",
                    });
                    const job: AiAuditJob = {
                      id: jobId,
                      appId: app.id,
                      appName: app.name,
                      sessionId,
                      status: "running",
                      answer: "",
                      error: null,
                      createdAt: new Date().toISOString(),
                      mode: "penguin_agent",
                    };
                    state.auditJobs.unshift(job);
                    await host.setState(state);
                    await host.run(sessionId, [{ text: prompt }]);
                    return { body: { ok: true, job } };
                  } catch (err) {
                    return {
                      status: 500,
                      body: {
                        ok: false,
                        error:
                          err instanceof Error
                            ? err.message
                            : "启动 AI 顾问会话失败",
                      },
                    };
                  }
                }

                if (req.path === "/ai-audit" && req.method === "GET") {
                  const jobs = await reconcileAuditJobs();
                  return { body: { ok: true, jobs } };
                }

                if (req.path === "/export-report" && req.method === "GET") {
                  const scanData = cachedScan ?? (await runFullScan());
                  const badgeFor = (r: AppScanReport["overallRisk"]) => {
                    if (r === "high") return "[红灯·高风险特征]";
                    if (r === "caution") return "[黄灯·检出遥测特征]";
                    if (r === "error") return "[错误·扫描失败]";
                    if (r === "unknown") return "[未知·覆盖受限/待确认]";
                    return "[绿灯·已扫范围未见异常]";
                  };
                  const lines: string[] = [
                    `# macOS 遥测与外传检测报告 (Telemetry Inspector)`,
                    ``,
                    `- 生成时间：${scanData.summary.scannedAt}`,
                    `- 扫描本机应用总数：${scanData.summary.totalApps}（不含内置教学标本）`,
                    `- 绿灯（已扫描范围内未见异常）：${scanData.summary.safeCount}`,
                    `- 黄灯（检出统计遥测或配置线索）：${scanData.summary.cautionCount}`,
                    `- 红灯（检出高风险会话/代码库外传特征）：${scanData.summary.highCount}`,
                    `- 未知/覆盖受限（含原生二进制及未定性特征）：${scanData.summary.unknownCount}`,
                    `- 扫描错误/不可读：${scanData.summary.errorCount}`,
                    `- 网络采样状态：${scanData.networkSampling.status} (${scanData.networkSampling.note})`,
                    ``,
                    `> 声明：静态规则命中仅代表代码或配置特征存在，不等于已证实发生未授权泄露；静态未检出或单次快照无外连也不代表对未来运行或加密流量的绝对安全保证。`,
                    ``,
                    `---`,
                    ``,
                  ];
                  for (const app of scanData.apps.filter(
                    (a) => !a.isReferenceCase,
                  )) {
                    const badge = badgeFor(app.overallRisk);
                    lines.push(`## ${badge} ${app.name} (${app.version})`);
                    lines.push(`- 应用 ID: \`${app.id}\``);
                    lines.push(`- Bundle ID: \`${app.bundleId}\``);
                    lines.push(`- 架构: ${app.framework}`);
                    lines.push(
                      `- 扫描覆盖度: ${app.coverage.status} (${app.coverage.summary})`,
                    );
                    lines.push(`- 结论摘要: ${app.headline}`);
                    lines.push(
                      `- 四维状态: 静态特征=${app.dimensions.staticTrait} | 配置状态=${app.dimensions.configState} | 观测连接=${app.dimensions.observedBehavior} | 授权状态=${app.dimensions.authorizationState}`,
                    );
                    lines.push(
                      `- 1. 统计数据遥测: [${app.categories.telemetry.level}] ${app.categories.telemetry.statusText} (${app.categories.telemetry.findings.join("；")})`,
                    );
                    lines.push(
                      `- 2. 会话历史上传: [${app.categories.sessionHistory.level}] ${app.categories.sessionHistory.statusText} (${app.categories.sessionHistory.findings.join("；")})`,
                    );
                    lines.push(
                      `- 3. 本地代码库上传: [${app.categories.codebaseExfil.level}] ${app.categories.codebaseExfil.statusText} (${app.categories.codebaseExfil.findings.join("；")})`,
                    );
                    if (app.remediation.hostsBlockRules.length > 0) {
                      lines.push(
                        `- 已提取遥测域名参考规则 (Hosts): \`${app.remediation.hostsBlockRules.join(" | ")}\``,
                      );
                      lines.push(
                        `- 规则撤销命令: \`${app.remediation.rollbackCommand}\``,
                      );
                    }
                    lines.push(``);
                  }
                  return {
                    status: 200,
                    headers: {
                      "content-type": "text/markdown; charset=utf-8",
                      "content-disposition":
                        'attachment; filename="telemetry-inspector-report.md"',
                    },
                    body: lines.join("\n"),
                  };
                }

                return {
                  status: 404,
                  body: { ok: false, error: "未找到对应的接口路径" },
                };
              },
            },
          },
        };
      },
    },
  },
} satisfies WorkbenchPackage;
