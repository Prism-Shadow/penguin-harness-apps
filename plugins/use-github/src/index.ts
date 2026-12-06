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
        id: "use-github.card",
        title: "GitHub Hub",
        titleZh: "GitHub 应用中心",
        descriptionZh:
          "在 Agent 对话旁的 GitHub 工作台中检索、筛选、查看 Issue 与 Pull Request 详情、CI 检查状态、变更文件与评论，并直接发表评论、关闭/重开条目或新建 Issue。",
        shortDescription:
          "Triage, inspect and act on GitHub Issues and Pull Requests.",
        shortDescriptionZh: "检索、查看并处理 GitHub Issue 与 PR。",
        category: "software-development",
        icon: "icon.svg",
        preinstall: false,
        quickStart: {
          prompt:
            "Open GitHub Hub from the App Center and show me my open Pull Requests and Issues.",
          promptZh:
            "从应用中心打开 GitHub 应用中心，查看我参与的开放 PR 和 Issue。",
        },
      },
    ],
    "PluginLibraryModule.workbenches": [
      {
        id: "use-github.workbench.github",
        name: "github",
        path: "workbenches/github",
      },
    ],
  },
})
export class UseGitHubPlugin {}

export default { modules: [UseGitHubPlugin] } satisfies Plugin;
