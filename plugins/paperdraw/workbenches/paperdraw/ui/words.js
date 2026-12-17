let locale = navigator.language;
try {
  if (parent !== window && parent.document.documentElement.lang)
    locale = parent.document.documentElement.lang;
  else locale = localStorage.getItem("penguin.lang") || locale;
} catch {}
export const lang = /^zh/i.test(locale) ? "zh" : "en";
const labels = {
  editLabels: ["Edit labels", "编辑标注"],
  createVersion: ["Save as a new version", "存为新版本"],
  noLabels: [
    "This SVG has no editable text labels.",
    "这张 SVG 没有可编辑的文字标注。",
  ],
  label: ["Label", "标注"],

  credit: [
    "Based on Zixiang Xu’s PaperDraw ↗",
    "原作 Zixiang Xu · PaperDraw ↗",
  ],
  import: ["Import", "导入"],
  draw: ["Draw with Agent", "Agent 绘图"],
  export: ["Export", "导出"],
  kind: ["Figure type", "图形类型"],
  line: ["Line", "折线图"],
  bar: ["Bar", "柱状图"],
  flow: ["Flow", "流程图"],
  sample: ["Load example", "载入示例"],
  xLabel: ["X-axis title", "横轴标题"],
  yLabel: ["Y-axis title", "纵轴标题"],
  appearance: ["Appearance", "样式"],
  ocean: ["Marine", "海蓝"],
  earth: ["Clay", "陶土"],
  mono: ["Grayscale", "灰度"],
  font: ["Typeface", "字体"],
  fontSize: ["Size (px)", "字号 (px)"],
  sans: ["Sans serif", "无衬线"],
  serif: ["Serif", "衬线"],
  evidence: ["Manuscript or data for review", "校审用的论文原文或数据"],
  preview: ["Preview", "预览"],
  demo: ["Example data", "示例数据"],
  fit: ["Fit to view", "适应窗口"],
  single: ["85 mm · Single column", "85 mm · 单栏"],
  double: ["178 mm · Full width", "178 mm · 通栏"],
  refine: ["Refine", "润色"],
  review: ["Proofread", "校审"],
  compare: ["Compare", "并排比较"],
  count: ["Independent drafts", "独立出稿数"],
  filename: ["File name", "文件名"],
  format: ["File type", "文件类型"],
  vector: ["SVG · Editable vector", "SVG · 可编辑矢量图"],
  raster: ["PNG · 600 ppi at print size", "PNG · 印刷尺寸下 600 ppi"],
  editable: ["PaperDraw · Source file (.json)", "PaperDraw · 源文件 (.json)"],
  printWidth: ["Print width", "印刷宽度"],
  download: ["Download", "下载"],
  close: ["Close", "关闭"],
  svg: ["SVG source", "SVG 源码"],
  csv: ["Data (CSV)", "数据 (CSV)"],
  steps: ["Stages", "流程步骤"],
  csvHint: [
    "Put column names in the first row, with the x values in the first column.",
    "首行填写列名，第一列为横轴数据。",
  ],
  flowHint: [
    "One step per line. Separate the title and description with |.",
    "每行写一步，用 | 分隔步骤标题和说明。",
  ],
  svgHint: [
    "Use static SVG with presentation attributes. Scripts, styles and external files are blocked.",
    "使用静态 SVG 属性设置样式，不支持脚本、CSS 或外部文件。",
  ],
  layout: ["Layout", "构图"],
  layouts: [
    ["Top legend", "Side legend", "Direct labels"],
    ["上方图例", "右侧图例", "直接标注"],
  ],
  flows: [
    ["Horizontal", "Vertical", "Stepped"],
    ["横向", "纵向", "阶梯式"],
  ],
  drafts: ["Drafts", "候选稿"],
  history: ["Figure history", "历史版本"],
  version: ["Version", "版本"],
  original: ["Original", "原图"],
  draft: ["Draft", "稿件"],
  polished: ["Revision", "修订稿"],
  zoom: ["Preview width", "预览宽度"],
  tooSmall: [
    "Text under 7 pt at this width. Increase the type size or use a wider column.",
    "按此栏宽排版时文字小于 7 pt，建议增大字号或改用更宽的版面。",
  ],
  smallScreen: [
    "The frame is narrower than this print preview. Scroll to inspect the figure.",
    "画布比预览图窄，滚动查看全图。",
  ],
  invalid: [
    "Check the file structure and figure settings.",
    "请检查文件格式和绘图设置。",
  ],
  formats: [
    "Import CSV, SVG, PaperDraw JSON, or a manuscript in TXT, Markdown or TeX.",
    "可导入 CSV、SVG、PaperDraw JSON，或 TXT、Markdown、TeX 文稿。",
  ],
  fileSize: [
    "This file is too large. Use a shorter excerpt or a simpler figure.",
    "文件过大，请缩短论文片段或简化图形。",
  ],
  sourceNote: [
    "Includes the selected figure’s source and context. Reopen it with Import. Other versions stay in this tab.",
    "文件包含当前选稿的源码和上下文，可通过「导入」重新打开。其他版本仅保留在此标签页。",
  ],
  svgNote: [
    "Text stays editable. Check the fonts in the final manuscript.",
    "文字可编辑。排版后请检查字体。",
  ],
  pngError: [
    "Could not render this image at the selected size. Try SVG.",
    "无法按所选尺寸渲染，请尝试 SVG。",
  ],
  prompt: [
    "Paper excerpt and the point the figure should make",
    "论文片段和图要传达的结论",
  ],
  placeholder: [
    "Paste a passage or method description, then describe the comparison or mechanism to show.",
    "粘贴论文片段或方法描述，说明要展示的对比或机制。",
  ],
  feedback: ["What should change in this draft?", "希望怎么改这版图？"],
  remark: [
    "For example, separate the two branches and move their shared legend above them.",
    "例如，拉开两条分支的间距，把共用图例移到上方。",
  ],
  sendDraw: [
    "Sends this excerpt to your project’s default model in a separate session for each draft. Only share material you have permission to send.",
    "每版都会在独立会话中把这段材料发送给项目默认模型。请确认有权分享原文。",
  ],
  sendRefine: [
    "Sends the selected SVG, its source material and your remarks to the project model. You can compare the revision with the original.",
    "把选中的 SVG、原始材料和修改意见交给项目模型。润色后可与原图对照。",
  ],
  sendReview: [
    "Two independent sessions check the SVG source and supplied evidence for factual and layout issues. Review the rendered figure yourself before publication.",
    "项目模型会在两个独立会话中对照 SVG 源码和原始材料，分别检查事实与排版。投稿前请核对实际渲染效果。",
  ],
  generate: ["Generate drafts", "生成候选稿"],
  revise: ["Create revision", "生成修订稿"],
  check: ["Run two checks", "开始两项校审"],
  checking: ["Waiting for the Agent…", "正在等待 Agent 返回结果…"],
  background: [
    "You can close this window. Reopen the results from the toolbar.",
    "可暂时关闭此窗口，从工具栏重新查看结果。",
  ],
  pick: [
    "Select a draft to edit it. You can return to earlier versions in the preview.",
    "选择一份稿件继续编辑。可在预览区切回历史版本。",
  ],
  reports: [
    ["Evidence and labels", "Layout and typography"],
    ["事实与标注", "布局与排版"],
  ],
  results: ["Results", "查看结果"],
  working: ["Working…", "生成中…"],
  badResult: [
    "No usable figure or report returned. Try a shorter excerpt.",
    "未返回可用的插图或校审意见，请尝试更短的材料。",
  ],
  noModel: [
    "Could not run the Agent. Check your project’s default model and connection.",
    "Agent 未能运行，请检查项目默认模型和连接。",
  ],
  unsupported: [
    "Update PenguinHarness to use restricted Agent sessions.",
    "请更新 PenguinHarness 以使用受限 Agent 会话。",
  ],
  timeout: [
    "The Agent is taking longer than expected. Check the task in Sessions.",
    "等待时间过长，请在会话中查看任务。",
  ],
};
export const t = Object.fromEntries(
  Object.entries(labels).map(([key, pair]) => [
    key,
    pair[lang === "zh" ? 1 : 0],
  ]),
);
