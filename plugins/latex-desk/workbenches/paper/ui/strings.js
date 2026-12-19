// The page's two dictionaries. Read at render time, so switching the language redraws the current
// view; the choice itself lives in localStorage and nowhere else.
const strings = {
  en: {
    "app.name": "LaTeX Paper Desk",
    "app.subtitle":
      "Pick a file, write, check the PDF, and let the Agent revise it.",
    "action.guide": "How to use",
    "action.guideTitle": "Open the four-step guide",
    "action.sample": "Open sample paper",
    "action.import": "Import ZIP",
    "action.export": "Export ZIP",
    "action.compile": "Compile",
    "action.compileTitle":
      "Typeset the paper and show the PDF (Ctrl/⌘ + Enter)",
    "action.save": "Save",
    "action.saveTitle": "Save the open file (Ctrl/⌘ + S)",
    "files.title": "Sources",
    "files.none": "No file open",
    "files.root": "project",
    "files.binaryMark": "That is a binary file; lines do not apply to it.",
    "files.empty":
      "No project yet. Open the sample paper or import an Overleaf ZIP.",
    "editor.label": "LaTeX source of the open file",
    "editor.empty": "Open a file from the left to edit it.",
    "welcome.title": "Start your paper here",
    "welcome.body":
      "The source files are on the left, the LaTeX editor in the middle, and the PDF with the Agent Assistant on the right. First, open a paper:",
    "welcome.s1":
      "Open a paper — try the sample, or import your own Overleaf ZIP.",
    "welcome.s2":
      "Edit the source in the middle, click Compile, and read the PDF on the right.",
    "welcome.s3":
      "Write what you want changed in the Assistant box and press Enter: the Agent polishes, reviews, tidies the bibliography or places a figure.",
    "welcome.import": "Import my Overleaf ZIP",
    "pdf.none": "Compile to see the PDF here.",
    "pdf.open": "Download PDF",
    "pdf.pages": "{n} pages",
    "pdf.locate": "Show line in PDF",
    "pdf.locateTitle":
      "Compile first, then jump from the caret's line to its place in the PDF",
    "pdf.stale": "Compile first: this PDF is older than the source.",
    "pdf.notFound": "This line has no place in the PDF.",
    "pdf.blocked":
      "This browser will not draw the PDF here. Download it instead.",
    "pdf.downloaded": "Downloaded the last build.",
    "status.compiling": "Compiling…",
    "status.compiled": "Compiled with {engine}.",
    "status.noEngine": "No LaTeX engine on this host.",
    "engine.none": "no engine",
    "status.importing": "Reading the archive…",
    "status.imported": "Imported {n} files.",
    "status.saved": "Saved.",
    "status.failed": "Compile failed. See the messages below.",
    "status.working": "Asking the Agent…",
    "status.done": "The Agent answered.",
    "editor.dirty": "Unsaved changes",
    "diag.warning": "warnings",
    "diag.error": "errors",
    "job.polish": "Polish",
    "job.review": "Review",
    "job.bib": "BibTeX",
    "job.figure": "Figure",
    "ai.skipped":
      "{n} proposal(s) could not be located in the source and were skipped.",
    "ai.repairing": "The answer was unreadable; asking the Agent to fix it…",
    "ai.preview": "Proposed change",
    "diag.title": "Compiler messages",
    "diag.none": "No errors or warnings.",
    "ai.title": "Assistant",
    "ai.label": "Tell the Agent what to change",
    "ai.targetFile": "File: {path}",
    "ai.polish": "Polish this file",
    "ai.polishTitle":
      "Let the Agent rewrite the open file and show the change before it is applied",
    "ai.review": "Review the paper",
    "ai.reviewTitle":
      "Let the Agent read the whole paper and give comments tied to specific lines",
    "ai.bib": "Tidy BibTeX",
    "ai.bibTitle":
      "Let the Agent reorganise the .bib using only what its entries already say",
    "ai.figure": "Place a figure",
    "ai.figureTitle":
      "Let the Agent insert a figure block into the open file after a quoted line",
    "ai.instruction": "e.g. Make the abstract shorter and clearer (optional)",
    "ai.hint":
      "Press Enter to polish the open file with your request. The other buttons read what you type too.",
    "ai.examples": "Try:",
    "example.shorter": "Make the abstract shorter",
    "example.logic": "Tighten the argument",
    "example.terms": "Unify the terminology",
    "ai.needsFile": "Open a .tex file on the left first.",
    "ai.summary": "Summary",
    "ai.issues": "{n} review comments",
    "ai.dropped":
      "{n} comments could not be located in the source and were left out.",
    "ai.apply": "Apply",
    "ai.empty":
      "Choose an action below, or write a request in the box and press Enter.",
    "ai.polishDone": "Read the proposed wording, then apply or discard it.",
    "ai.reviewDone": "Click a comment to jump to the line it refers to.",
    "ai.figureDone": "The figure is inserted after the quoted line.",
    "ai.bibDone": "The whole bibliography is replaced when you apply it.",
    "ai.running": "The Agent is reading the paper…",
    "diff.title": "Proposed change",
    "diff.before": "Before",
    "diff.after": "After",
    "diff.apply": "Apply and recompile",
    "diff.wholeFile":
      "Rewrites the whole file: {n} diff rows ({a} added, {r} removed).",
    "diff.discard": "Discard",
    "ai.adopted": "Adopted. The paper has been recompiled.",
    "ai.discarded": "Discarded. Nothing was changed.",
    "bib.missing": "Cited but not in the new .bib: {keys}",
    "sev.high": "high",
    "sev.medium": "medium",
    "sev.low": "low",
    "cat.logic": "logic",
    "cat.evidence": "evidence",
    "cat.clarity": "clarity",
    "cat.citation": "citation",
    "cat.notation": "notation",
    "cat.figures": "figures",
    "cat.grammar": "grammar",
    "err.network": "The workbench did not answer. Is the Agent running?",
    "err.invalidFiles": "The archive holds no usable files.",
    "err.invalidPath": "A file name in the archive is not allowed.",
    "err.fileTooLarge": "A file is larger than 8 MB.",
    "err.projectTooLarge": "The project is larger than 40 MB.",
    "err.noTexFile": "The archive holds no .tex file.",
    "err.noProject": "Open a project first.",
    "err.missing": "That file is not in the project.",
    "err.noPdf": "The last compile produced no PDF.",
    "err.invalid": "The request was not understood.",
    "err.binary": "That file is not text.",
    "err.method": "That method is not allowed here.",
    "err.invalidKind": "That assistant action does not exist.",
    "err.quoteMismatch":
      "The source changed since the proposal; the change was not applied.",
    "err.invalidRange":
      "The proposal names lines outside the file; the change was not applied.",
    "err.agent": "The Agent could not be reached.",
    "err.timeout":
      "The Agent did not answer in time. Ask again, or try a smaller file.",
    "err.unreadable": "The Agent's answer could not be read as a proposal.",
    "err.tooLarge": "That file is too large for the Agent to read at once.",
    "err.noChange":
      "The Agent found nothing to rewrite in this file. Files like main.tex that only \\input other files hold no prose — open a section such as sections/abstract.tex and try again.",
    "err.failed": "The Agent's turn failed. Ask again.",
    "pdf.inverseHint": "Double-click the PDF to find the source line.",
    "pdf.inverseNotFound":
      "This spot in the PDF has no source line to point at.",
    "notice.stale": "The source changed. Compile again to refresh the PDF.",
    "guide.title": "How this desk works",
    "guide.intro": "Four steps from a source folder to a revised PDF.",
    "guide.close": "Got it",
    "guide.s1.title": "1 · Open a paper",
    "guide.s1.text":
      "Click “Open sample paper” to try a finished paper, or “Import ZIP” to bring in a project exported from Overleaf. The files are listed on the left.",
    "guide.s2.title": "2 · Edit and compile",
    "guide.s2.text":
      "Pick a file in the middle to edit its text, then click Compile (or press Ctrl/⌘ + Enter). The typeset PDF appears on the right.",
    "guide.s3.title": "3 · Ask the Agent",
    "guide.s3.text":
      "In the Assistant box at the bottom right, write what you want in plain words — for example “make the abstract shorter” — and press Enter. The Agent only proposes a change; your paper is not touched until you accept it.",
    "guide.s4.title": "4 · Check, then apply",
    "guide.s4.text":
      "Read the before/after rows, then click Apply and recompile, or Discard. Ctrl/⌘ + S saves the open file; double-click the PDF to find the source line it came from.",
    "guide.never":
      "You can reopen this guide any time from “How to use” at the top.",
  },
  zh: {
    "app.name": "论文写作台",
    "app.subtitle": "选文件、写源码、看 PDF，再让 Agent 帮你改。",
    "action.guide": "使用指南",
    "action.guideTitle": "打开四步上手指南",
    "action.sample": "打开样例论文",
    "action.import": "导入 ZIP",
    "action.export": "导出 ZIP",
    "action.compile": "编译",
    "action.compileTitle": "编译论文并生成 PDF（Ctrl/⌘ + 回车）",
    "action.save": "保存",
    "action.saveTitle": "保存当前文件（Ctrl/⌘ + S）",
    "files.title": "源文件",
    "files.none": "未打开文件",
    "files.root": "项目根目录",
    "files.binaryMark": "这是二进制文件，行号定位对它不适用。",
    "files.empty": "还没有项目。打开样例论文，或导入 Overleaf 导出的 ZIP。",
    "editor.label": "当前文件的 LaTeX 源码",
    "editor.empty": "从左侧选择一个文件开始编辑。",
    "welcome.title": "从这里开始写论文",
    "welcome.body":
      "左边是源文件，中间是 LaTeX 编辑器，右边是 PDF 和 Agent 助手。先选一种方式打开你的论文：",
    "welcome.s1": "打开一篇论文：先用样例试试，或导入自己的 Overleaf ZIP。",
    "welcome.s2": "在中间编辑源码，点右上角「编译」，右边就会显示 PDF。",
    "welcome.s3":
      "在右下角「助手」输入框里写下要求后按回车，Agent 可以帮你润色、审阅、整理参考文献或插图。",
    "welcome.import": "导入我的 Overleaf ZIP",
    "pdf.none": "编译后 PDF 会显示在这里。",
    "pdf.open": "下载 PDF",
    "pdf.pages": "共 {n} 页",
    "pdf.locate": "在 PDF 中定位",
    "pdf.locateTitle": "先编译，再把光标所在行定位到 PDF 中的位置",
    "pdf.stale": "请先编译：当前 PDF 比源码旧。",
    "pdf.notFound": "这一行在 PDF 里没有对应位置。",
    "pdf.blocked": "这个浏览器无法在这里绘制 PDF，请改为下载。",
    "pdf.downloaded": "已下载最近一次编译的结果。",
    "status.compiling": "正在编译…",
    "status.compiled": "已用 {engine} 编译完成。",
    "engine.none": "无编译引擎",
    "status.noEngine": "这台机器上没有 LaTeX 引擎。",
    "status.importing": "正在读取压缩包…",
    "status.imported": "已导入 {n} 个文件。",
    "status.saved": "已保存。",
    "status.failed": "编译失败，请看下面的报错。",
    "status.working": "正在请求 Agent…",
    "status.done": "Agent 已回复。",
    "editor.dirty": "有未保存的改动",
    "diag.warning": "警告",
    "diag.error": "错误",
    "job.polish": "润色",
    "job.review": "审阅",
    "job.bib": "参考文献",
    "job.figure": "插图",
    "ai.skipped": "有 {n} 条建议无法在源码中定位，已跳过。",
    "ai.repairing": "回复无法解析，正在请 Agent 修正…",
    "ai.preview": "建议的改动",
    "diag.title": "编译消息",
    "diag.none": "没有错误或警告。",
    "ai.title": "助手",
    "ai.label": "告诉 Agent 你想怎么改",
    "ai.targetFile": "当前文件：{path}",
    "ai.polish": "润色当前文件",
    "ai.polishTitle": "让 Agent 改写当前打开的文件，先看建议改动再决定是否采纳",
    "ai.review": "审阅全文",
    "ai.reviewTitle": "让 Agent 通读全文，给出能定位到具体行的审阅意见",
    "ai.bib": "整理 BibTeX",
    "ai.bibTitle": "让 Agent 只依据已有条目重新整理参考文献 .bib",
    "ai.figure": "插入图表",
    "ai.figureTitle": "让 Agent 在当前文件引用的某一行之后插入图表代码",
    "ai.instruction": "例如：把摘要改得更简洁（可留空）",
    "ai.hint":
      "写下要求后按回车，即可润色当前文件；点其他按钮时也会参考你在这里写的要求。",
    "ai.examples": "试试：",
    "example.shorter": "把摘要改得更简洁",
    "example.logic": "把论证写得更紧凑",
    "example.terms": "统一术语写法",
    "ai.needsFile": "请先在左侧打开一个 .tex 文件。",
    "ai.summary": "总述",
    "ai.issues": "{n} 条审阅意见",
    "ai.dropped": "{n} 条意见无法在源码中定位，已略去。",
    "ai.apply": "采纳",
    "ai.empty": "点下面的按钮开始，或在输入框写下要求后按回车。",
    "ai.polishDone": "先读一遍建议的措辞，再决定采纳或放弃。",
    "ai.reviewDone": "点击某条意见可以跳到它指向的那一行。",
    "ai.figureDone": "图会插在被引用的那一行之后。",
    "ai.bibDone": "采纳后会整体替换参考文献文件。",
    "ai.running": "Agent 正在读这篇论文…",
    "diff.title": "建议的改动",
    "diff.before": "改前",
    "diff.after": "改后",
    "diff.apply": "采纳并重新编译",
    "diff.wholeFile":
      "重写整个文件：共 {n} 行差异（新增 {a} 行，删除 {r} 行）。",
    "diff.discard": "放弃",
    "ai.adopted": "已采纳，论文已重新编译。",
    "ai.discarded": "已放弃，未做任何修改。",
    "bib.missing": "正文引用但新 .bib 中缺失：{keys}",
    "sev.high": "高",
    "sev.medium": "中",
    "sev.low": "低",
    "cat.logic": "逻辑",
    "cat.evidence": "证据",
    "cat.clarity": "表述",
    "cat.citation": "引用",
    "cat.notation": "记号",
    "cat.figures": "图表",
    "cat.grammar": "语法",
    "err.network": "工作台没有响应，Agent 是否在运行？",
    "err.invalidFiles": "压缩包里没有可用的文件。",
    "err.invalidPath": "压缩包中有不允许的文件名。",
    "err.fileTooLarge": "有文件超过 8 MB。",
    "err.projectTooLarge": "整个项目超过 40 MB。",
    "err.noTexFile": "压缩包里没有 .tex 文件。",
    "err.noProject": "请先打开一个项目。",
    "err.missing": "项目里没有这个文件。",
    "err.noPdf": "上次编译没有产出 PDF。",
    "err.invalid": "请求无法识别。",
    "err.binary": "这个文件不是文本。",
    "err.method": "这里不允许这个方法。",
    "err.invalidKind": "没有这个助手操作。",
    "err.quoteMismatch": "源码在建议生成后已改动，本次没有应用。",
    "err.invalidRange": "建议引用的行超出文件范围，本次没有应用。",
    "err.agent": "联系不上 Agent。",
    "err.timeout": "Agent 超时没有回复，请重试，或换一个更小的文件。",
    "err.unreadable": "Agent 的回复无法解析为建议。",
    "err.tooLarge": "这个文件太大，Agent 无法一次读完。",
    "err.noChange":
      "Agent 没有找到可以改写的正文。像 main.tex 这类只写了 \\input 的文件本身没有正文，请在左侧打开具体章节（例如 sections/abstract.tex）再试。",
    "err.failed": "Agent 回合执行失败，请重试。",
    "pdf.inverseHint": "双击 PDF 可反查对应的源码行。",
    "pdf.inverseNotFound": "PDF 中的这个位置没有对应的源码行。",
    "notice.stale": "源码已改动，重新编译可刷新 PDF。",
    "guide.title": "论文写作台怎么用",
    "guide.intro": "从打开论文到让 Agent 改好，只要四步。",
    "guide.close": "知道了",
    "guide.s1.title": "1 · 打开论文",
    "guide.s1.text":
      "点「打开样例论文」可以直接试一篇现成的论文；有自己的项目就点「导入 ZIP」，选择从 Overleaf 导出的压缩包。文件会列在左侧。",
    "guide.s2.title": "2 · 编辑并编译",
    "guide.s2.text":
      "在中间选一个文件修改文字，然后点右上角「编译」（或按 Ctrl/⌘ + 回车）。右边会出现排版好的 PDF。",
    "guide.s3.title": "3 · 让 Agent 帮你改",
    "guide.s3.text":
      "在右下角「助手」的输入框里用大白话写下要求，例如「把摘要改得更简洁」，按回车即可。Agent 只会给出修改建议，你点头之前不会改动稿子。",
    "guide.s4.title": "4 · 看差异，再采纳",
    "guide.s4.text":
      "读一遍「改前 / 改后」，满意就点「采纳并重新编译」，不满意就点「放弃」。Ctrl/⌘ + S 保存当前文件；在 PDF 上双击可以找到对应的源码行。",
    "guide.never": "以后随时可以点顶部的「使用指南」再看一遍。",
  },
};

const KEY = "latex-desk.lang";

export function lang() {
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    saved = null;
  }
  if (saved === "zh" || saved === "en") return saved;
  return navigator.language && navigator.language.toLowerCase().startsWith("zh")
    ? "zh"
    : "en";
}

export function setLang(next) {
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // A browser that refuses storage still gets the switch for this visit.
  }
}

export function t(key, values) {
  const table = strings[lang()] ?? strings.en;
  let text = table[key] ?? strings.en[key] ?? key;
  for (const [name, value] of Object.entries(values ?? {}))
    text = text.split(`{${name}}`).join(String(value));
  return text;
}

export const languages = { en: "English", zh: "中文" };
