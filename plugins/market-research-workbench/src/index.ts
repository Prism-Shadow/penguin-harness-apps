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
        id: "market-research-workbench.card",
        title: "AI Market Research & Backtest Workbench",
        titleZh: "AI 市场投研与策略回测工作台",
        descriptionZh:
          "导入 OHLCV 历史行情并检查数据质量，用自然语言或表单配置策略，按当时可用的数据回测。查看 K 线买卖信号、净值和回撤，对照交易账本核验 AI 复盘报告。",
        shortDescription:
          "Lookahead-free quantitative backtesting with K-line signals, benchmark curves, and ledger-traceable AI research reports.",
        shortDescriptionZh:
          "无未来函数历史行情回测、K 线与净值可视化及数据严格可溯源的 AI 投研复盘。",
        category: "office-productivity",
        icon: "icon.svg",
        preinstall: false,
        quickStart: {
          prompt:
            "Open the AI Market Research & Backtest Workbench from the App Center, load the DSH Chapter 10 CSI All Share (000985) 20/60 SMA preset, inspect the K-line signals and benchmark comparison, and generate a ledger-traceable AI research review report.",
          promptZh:
            "从应用中心打开 AI 市场投研与策略回测工作台，加载 DSH 第 10 章中证全指（000985）20/60 日均线预设完成回测，并生成一份数据可溯源的 AI 投研复盘报告。",
        },
      },
    ],
    "PluginLibraryModule.workbenches": [
      {
        id: "market-research-workbench.workbench.market-research-workbench",
        name: "market-research-workbench",
        path: "workbenches/market-research-workbench",
      },
    ],
  },
})
export class MarketResearchWorkbenchPlugin {}

export default { modules: [MarketResearchWorkbenchPlugin] } satisfies Plugin;
