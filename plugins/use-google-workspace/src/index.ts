import { Component } from "@prismshadow/penguin-core/plugin";
import type { Plugin } from "@prismshadow/penguin-core/plugin";

/**
 * Everything this plugin carries, declared for the PenguinHarness plugin library. Data only:
 * the class has no body and the package no entry point; the build writes this literal into
 * ifaces.json. gwscli itself is Google's and is not part of the package.
 */
@Component({
  contributes: {
    "PluginLibraryModule.cards": [
      {
        id: "use-google-workspace.card",
        title: "Gmail & Google Workspace",
        titleZh: "Gmail 与 Google Workspace",
        descriptionZh:
          "通过 Google 官方命令行工具 gwscli 使用 Gmail、日历、云端硬盘、文档和表格。由你自己登录，先只读，发送前先给你看。",
        shortDescription:
          "Read, search and draft mail, and use Calendar, Drive, Docs and Sheets.",
        shortDescriptionZh:
          "读信、找信、起草回复，也能用日历、云端硬盘、文档和表格。",
        category: "office-productivity",
        icon: "icon.svg",
        preinstall: false,
        quickStart: {
          prompt:
            "Connect my Gmail, then tell me which unread mail from this week needs an answer.",
          promptZh: "连接我的 Gmail，然后告诉我这周的未读邮件里哪些需要回复。",
          skills: ["google-workspace"],
        },
      },
    ],
    "PluginLibraryModule.skills": [
      {
        id: "use-google-workspace.skill.google-workspace",
        name: "google-workspace",
        path: "skills/google-workspace",
      },
    ],
  },
})
export class UseGoogleWorkspacePlugin {}

export default { modules: [UseGoogleWorkspacePlugin] } satisfies Plugin;
