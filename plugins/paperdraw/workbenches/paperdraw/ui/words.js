let locale = navigator.language;
try {
  if (parent !== window && parent.document.documentElement.lang)
    locale = parent.document.documentElement.lang;
  else locale = localStorage.getItem("penguin.lang") || locale;
} catch {}
export const lang = /^zh/i.test(locale) ? "zh" : "en";
const labels = {
  assistant: ["Research figure assistant", "论文绘图助手"],
  credit: ["Based on PaperDraw by Zixiang Xu", "原作 Zixiang Xu · PaperDraw"],
  past: ["History", "对话记录"],
  running: [(n) => n + " running", (n) => n + " 个进行中"],
  newReply: ["New reply", "新回复"],
  unread: [(n) => n + " new", (n) => n + " 条更新"],
  status: [
    {
      reading: "Reading files",
      running: "In progress",
      pending: "Check again",
      failed: "Failed",
      draft: "Draft",
      done: "Completed",
    },
    {
      reading: "读取中",
      running: "进行中",
      pending: "待查询",
      failed: "失败",
      draft: "草稿",
      done: "已完成",
    },
  ],
  new: ["New chat", "新对话"],
  hello: ["What should your figure explain?", "这张图要讲清什么？"],
  subtitle: [
    "Share a passage, your results or a draft. I’ll help you plan, draw and refine the figure.",
    "发来论文片段、实验数据或已有图稿，我会帮你构思、绘制和润色。",
  ],
  placeholder: [
    "Describe your idea, or paste a section of your paper…",
    "描述你的想法，或粘贴一段论文内容…",
  ],
  followup: [
    "Ask a follow-up or describe a change…",
    "继续提问，或告诉我想怎么改…",
  ],
  attach: ["Attach files", "添加材料"],
  send: ["Send", "发送"],
  remove: ["Remove", "移除"],
  formats: [
    "Text PDFs, Markdown, TeX, TXT, CSV, TSV, SVG or PaperDraw JSON",
    "可选取文字的 PDF、Markdown、TeX、TXT、CSV、TSV、SVG 或 PaperDraw JSON",
  ],
  privacy: [
    "The project model receives your message and files.",
    "发送后，项目模型会收到消息和所附材料。",
  ],
  examples: ["Try an example", "从示例开始"],
  topics: [
    ["Illustrate a method", "Plot experiment results", "Refine a draft"],
    ["绘制方法框架图", "展示实验结果", "润色已有插图"],
  ],
  prompts: [
    [
      "Draw an overview of our image classifier. Split the input into patches, encode the patches with self-attention, then pool the embeddings and predict a class. Show the data flow and where the representation changes.",
      "Plot the validation accuracy of two training methods using the attached example data. Make it easy to compare them at each training set size. Propose a caption.",
      "Polish this diagram for a two-column paper. Preserve the labels and meaning. Give the processing stages more breathing room and make the arrows easier to follow.",
    ],
    [
      "请为图像分类方法画一张框架图。先把图像分块，用自注意力编码，再把各块的特征汇聚起来，最后预测类别。标清数据流向和特征表示的变化。",
      "根据附件里的示例数据，比较两种训练方法在不同训练集规模下的验证集准确率。请画出变化趋势，并拟一条图注。",
      "请把这张流程图润色成适合双栏论文的插图。保留原来的标注和含义，拉开各阶段的间距，让箭头更容易看清。",
    ],
  ],
  exampleData: [
    "Training data (%),Baseline,Proposed\n10,61,66\n25,68,74\n40,72,80\n55,75,83\n70,77,85\n85,78,87\n100,79,88",
    "训练数据占比 (%),基线方法,本文方法\n10,61,66\n25,68,74\n40,72,80\n55,75,83\n70,77,85\n85,78,87\n100,79,88",
  ],
  exampleStages: [
    ["Input", "Encoder", "Prediction"],
    ["输入", "编码器", "预测结果"],
  ],
  hints: [
    ["New layout", "Check sources", "Write a caption"],
    ["换一种构图", "核对图文", "拟一条图注"],
  ],
  hintPrompts: [
    [
      "Draw a different composition of the selected figure, keeping its meaning and all data intact.",
      "Check the selected figure against my sources. Flag any unsupported claims, incorrect labels or layout problems. Don’t redraw yet.",
      "Suggest a concise, self-contained caption for the selected figure. Keep the figure unchanged.",
    ],
    [
      "请给选中的图换一种构图，保留原意和全部数据。",
      "请对照我提供的材料，核对这张图的事实、标注和排版，指出需要修改的地方，先不要重画。",
      "请为当前选稿拟一条简洁、能独立读懂的图注，保持图稿不变。",
    ],
  ],
  starting: ["Sending your request", "正在发送请求"],
  waiting: ["Waiting for the model", "等待模型回复"],
  writing: ["Writing a reply", "正在回复"],
  drawing: ["Drawing the figure", "正在绘制图稿"],
  drawingChars: [
    (n) => n + " characters of artwork",
    (n) => "图稿已生成 " + n + " 个字符",
  ],
  fetching: ["Retrieving the result", "正在获取结果"],
  skillLoaded: ["PaperDraw Skill loaded", "已加载 PaperDraw Skill"],
  skillInfo: [
    (version) =>
      "This turn includes the complete instructions from paperdraw/SKILL.md (v" +
      version +
      ").",
    (version) =>
      "本轮已将 paperdraw/SKILL.md（版本 " +
      version +
      "）的完整指令发送给模型。",
  ],
  reading: ["Reading the files…", "正在读取材料…"],
  volatile: [
    "The tab is out of storage. Download drafts before reloading.",
    "当前标签页无法保存记录，请在刷新前下载图稿。",
  ],
  resume: ["Check again", "重新查询"],
  draft: ["Draft", "图稿"],
  attached: ["Reference", "原图"],
  choose: ["Select a figure to continue.", "请选一张图继续修改。"],
  ready: [
    "Here’s the draft. Tell me what you’d like to change.",
    "图稿已生成。你可以继续告诉我想怎么改。",
  ],
  target: ["Using", "选中"],
  compare: ["Compare", "对比"],
  enlarge: ["Full size", "放大查看"],
  close: ["Close", "关闭"],
  export: ["Download", "下载"],
  vector: ["Editable vector with live text", "可编辑矢量图，保留文字"],
  noModel: [
    "Couldn’t get a reply. Check the project’s default model and connection.",
    "未能收到回复，请检查项目默认模型和网络。",
  ],
  models: ["Model settings", "模型设置"],
  unsupported: [
    "This host does not support restricted sessions. Update PenguinHarness.",
    "当前版本不支持受限会话，请更新 PenguinHarness。",
  ],
  badResult: [
    "I couldn’t display this draft safely. Ask for a simpler, static SVG.",
    "这份图稿无法安全显示，请让我改用更简单的静态 SVG。",
  ],
  timeout: [
    "The session is still pending. You can check again without sending another request.",
    "会话仍在等待结果，可重新查询，无需重复提交。",
  ],
  invalid: ["Check the file and try again.", "请检查文件后重试。"],
  tooLong: [
    "Attach up to 60,000 characters of source text in total. Use a shorter excerpt.",
    "材料总长度不能超过 60,000 个字符，请选取相关段落。",
  ],
  oneFigure: [
    "Attach one figure at a time. You can also include text and data.",
    "一次可附一张原图，还可以添加论文和数据。",
  ],
  tooLarge: [
    "This figure exceeds the size limit. Try a smaller SVG.",
    "图稿过大，请尝试更小的 SVG。",
  ],
  pngError: [
    "PNG would exceed the image size limit. Download the SVG instead.",
    "PNG 超出尺寸限制，请下载 SVG。",
  ],
  retention: [
    "These conversations stay in this tab. Download the figures you want to keep.",
    "对话仅保留在当前标签页中，关闭前请下载所需图稿。",
  ],
  fromFile: [
    "Please read the attached material and suggest what to illustrate. Ask me about any missing details.",
    "请阅读所附材料，建议应该画什么图。信息不足时请先问我。",
  ],
};
export const t = Object.fromEntries(
  Object.entries(labels).map(([key, pair]) => [
    key,
    pair[lang === "zh" ? 1 : 0],
  ]),
);
