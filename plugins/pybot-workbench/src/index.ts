import { Component } from "@prismshadow/penguin-core/plugin";
import type { Plugin } from "@prismshadow/penguin-core/plugin";

/**
 * Everything this plugin carries, declared for the PenguinHarness plugin library.
 * Data only: `npm run build` compiles this static literal into ifaces.json.
 */
@Component({
  contributes: {
    "PluginLibraryModule.cards": [
      {
        id: "pybot-workbench.card",
        title: "PyBot Self-Evolution Workbench",
        titleZh: "纯 Python 规则对话自进化工作台",
        descriptionZh:
          "基于纯 Python 标准库三阶段规则引擎（observe → modules.respond → arbiter.choose）的本地对话与白盒透视工作台。支持新建中文/双语模板 Bot 或导入 PyBot 兼容规则包，点击任意回复透视记忆变化、候选竞争、仲裁理由与源码行号，并通过 PenguinHarness Agent 驱动单点坏例修复与批量多轮自进化（含纯标准库 AST 安全检查、单测防退化门控、Judge 评分对比与自动热加载）。",
        shortDescription:
          "Chat with pure-Python rule bots, inspect decision traces, and evolve rules with an Agent.",
        shortDescriptionZh:
          "纯 Python 规则本地对话、白盒链路透视与 Agent 自动进化闭环。",
        category: "software-development",
        icon: "icon.svg",
        preinstall: false,
        quickStart: {
          prompt:
            "Open the PyBot Self-Evolution Workbench from the App Center, initialize the bilingual starter bot, chat with it, and run an Agent-driven rule evolution round.",
          promptZh:
            "从应用中心打开纯 Python 规则对话自进化工作台，初始化双语模板 Bot 进行多轮对话，并体验一次 Agent 驱动的规则自进化。",
        },
      },
    ],
    "PluginLibraryModule.workbenches": [
      {
        id: "pybot-workbench.workbench.pybot-workbench",
        name: "pybot-workbench",
        path: "workbenches/pybot-workbench",
      },
    ],
  },
})
export class PyBotWorkbenchPlugin {}

export default { modules: [PyBotWorkbenchPlugin] } satisfies Plugin;
