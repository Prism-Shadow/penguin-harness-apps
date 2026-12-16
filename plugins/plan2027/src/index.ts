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
        id: "plan2027.card",
        title: "2027 Planner",
        titleZh: "2027 计划本",
        descriptionZh:
          "一整年的纸质电子手账：日、周、月、年、打卡、目标、记账和书架都在同一本里，能手写、贴便利贴、导成 PDF。数据保存在本机，在 PenguinHarness 工作台里会自动同步到这台电脑的工作台状态，不需要账号，也不开后台服务。",
        shortDescription:
          "A whole year in one paper-feeling planner: day, week, month and year pages, habits, goals, expenses and a reading shelf.",
        shortDescriptionZh:
          "日、周、月、年一整本电子手账，打卡、目标、记账、书架都在一起。",
        category: "learning-life",
        icon: "icon.svg",
        preinstall: false,
        quickStart: {
          prompt:
            "Open the 2027 Planner from the App Center, write a plan for today on the day page, and use the assistant panel to record a purchase.",
          promptZh:
            "从应用中心打开 2027 计划本，在今天的日页写一条安排，再用本子助手记一笔账。",
        },
      },
    ],
    "PluginLibraryModule.workbenches": [
      {
        id: "plan2027.workbench.plan2027",
        name: "plan2027",
        path: "workbenches/plan2027",
      },
    ],
  },
})
export class Plan2027Plugin {}

export default { modules: [Plan2027Plugin] } satisfies Plugin;
