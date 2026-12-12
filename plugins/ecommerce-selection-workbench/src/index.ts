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
        id: "ecommerce-selection-workbench.card",
        title: "AI E-Commerce Selection & Strategy",
        titleZh: "AI 电商选品与策略分析",
        descriptionZh:
          "导入商品经营表与用户评论并按行列自动校验，横向对比毛利、库存周转与促销保本增幅，并借助 Agent 生成可溯源至具体 SKU 指标与评论编号的痛点聚类、选品推荐与卖点文案。",
        shortDescription:
          "Compare SKU unit economics, simulate promotion break-even lifts, and generate evidence-cited AI review clustering and marketing copy.",
        shortDescriptionZh:
          "多维商品毛利与促销保本试算，结合 Agent 生成可溯源评论痛点聚类、选品推荐与卖点文案。",
        category: "office-productivity",
        icon: "icon.svg",
        preinstall: false,
        quickStart: {
          prompt:
            "Open the AI E-Commerce Selection & Strategy workbench from the App Center, load the built-in 8-SKU & 48-review sample dataset, simulate a 15% discount promotion, and generate a citation-verified AI selection and marketing strategy report.",
          promptZh:
            "从应用中心打开 AI 电商选品与策略分析工作台，加载内置 8 款候选商品与 48 条评论样表，试算 85 折促销保本增幅并生成可溯源的 AI 选品与营销策略报告。",
        },
      },
    ],
    "PluginLibraryModule.workbenches": [
      {
        id: "ecommerce-selection-workbench.workbench.ecommerce-selection-workbench",
        name: "ecommerce-selection-workbench",
        path: "workbenches/ecommerce-selection-workbench",
      },
    ],
  },
})
export class EcommerceSelectionWorkbenchPlugin {}

export default {
  modules: [EcommerceSelectionWorkbenchPlugin],
} satisfies Plugin;
