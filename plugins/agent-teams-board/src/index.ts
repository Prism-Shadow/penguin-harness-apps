import { Component } from "@prismshadow/penguin-core/plugin";
import type { Plugin } from "@prismshadow/penguin-core/plugin";

/**
 * Everything this plugin carries, declared for the PenguinHarness plugin library. Data only:
 * the class has no body and the package no entry point; `npm run build` writes this literal
 * into ifaces.json.
 */
@Component({
  contributes: {
    "PluginLibraryModule.cards": [
      {
        id: "agent-teams-board.card",
        title: "Agent Teams Board",
        titleZh: "任务树与依赖看板",
        descriptionZh:
          "发起一次 Agent 队长 + 四路并行子代理的仓库评审，左栏看子代理实时活动流，右栏看任务依赖 DAG：依赖未完成时汇总节点显示等待前置依赖，全部交付后自动解锁完成。看板数据全部来自真实运行记录并持久化，关闭重开与底层记录完全一致。",
        shortDescription:
          "Watch subagent activity and the task dependency DAG live.",
        shortDescriptionZh: "实时查看子代理活动流与任务依赖 DAG 看板。",
        category: "software-development",
        icon: "icon.svg",
        preinstall: false,
        quickStart: {
          prompt:
            "Open the Agent Teams Board from the App Center and start a review run.",
          promptZh: "从应用中心打开任务树与依赖看板，发起一次评审运行。",
        },
      },
    ],
    "PluginLibraryModule.workbenches": [
      {
        id: "agent-teams-board.workbench.agent-teams-board",
        name: "agent-teams-board",
        path: "workbenches/agent-teams-board",
      },
    ],
  },
})
export class AgentTeamsBoardPlugin {}

export default { modules: [AgentTeamsBoardPlugin] } satisfies Plugin;
