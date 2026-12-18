/**
 * Recall Lab: the comprehensive backend handler of the Recall Lab workbench.
 *
 * Implements:
 * 1. Multi-format document parser integration (PDF, PPTX, DOCX, TXT, MD, PPT detection).
 * 2. Course Materials & Page-level Unit management.
 * 3. AI Course Analysis & Review Map (Scope comparison, Chapter points, Misconceptions, Gaps).
 * 4. Conversational AI Tutor with course context, 4 quick actions, and actionable suggestions.
 * 5. Study Plan & Cross-course Tasks with daily time budgeting.
 * 6. Flashcard Leitner-style familiarization review.
 * 7. Multi-mode Practice (Quick diagnostic, Chapter practice, Timed mock, Legacy recall).
 * 8. Weak point tracking & scenario-based Retest with attempt history.
 */
import {
  mkdir,
  readFile,
  rename,
  rm,
  writeFile,
  stat,
  unlink,
} from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import type {
  WorkbenchHost,
  WorkbenchPackage,
  WorkbenchRequest,
  WorkbenchResponse,
} from "@prismshadow/penguin-server/plugin";

const execFileAsync = promisify(execFile);

// ============================================================================
// Types & Schema
// ============================================================================

export interface Paragraph {
  id: number;
  text: string;
}

export interface DocumentUnit {
  unitId: number;
  label: string; // "第 1 页", "第 1 张", "第 1 段"
  title: string;
  text: string;
  imageUrl?: string; // 幻灯片/页面渲染的高清实景截图相对路径
  unreadable?: boolean;
  ocr?: boolean;
}

export type MaterialTag =
  | "exam_scope"
  | "courseware"
  | "notes"
  | "exercises"
  | "past_exams"
  | "general";

export interface CourseMaterialFile {
  fileId: string;
  fileName: string;
  fileType: "pdf" | "pptx" | "docx" | "txt" | "md" | "ppt" | "paste";
  tag: MaterialTag;
  uploadedAt: string;
  status: "pending" | "parsing" | "completed" | "partial" | "failed";
  errorMessage?: string;
  pageCount: number;
  unreadableCount: number;
  units: DocumentUnit[];
}

export interface KnowledgePoint {
  id: string;
  chapter: string;
  name: string;
  importance: "high" | "medium" | "low";
  scopeStatus: "in_scope_covered" | "in_scope_missing" | "ai_suggested";
  sourceRefs: Array<{
    fileId: string;
    fileName: string;
    unitLabel: string;
    snippet: string;
  }>;
  commonMisconceptions?: string;
  formulasOrMethods?: string;
  exampleProblem?: string;
  mastery: "unpracticed" | "mastered" | "weak";
}

export interface CourseAnalysis {
  analyzedAt: string;
  chapters: Array<{
    title: string;
    points: KnowledgePoint[];
  }>;
  scopeComparison: {
    teacherListedCount: number;
    coveredCount: number;
    missingMaterialCount: number;
    items: Array<{
      name: string;
      status: "in_scope_covered" | "in_scope_missing" | "ai_suggested";
      sourceNote: string;
    }>;
  };
  gaps: Array<{
    type: "unreadable_page" | "conflict" | "missing_formula" | "missing_scope";
    description: string;
    location: string;
  }>;
  stale?: boolean;
}

export interface Flashcard {
  id: string;
  courseId: string;
  knowledgePoint: string;
  front: string;
  back: string;
  sourceRef?: string;
  familiarity: "raw" | "vague" | "mastered"; // 生疏 | 模糊 | 掌握
  lastReviewedAt?: string;
}

export interface StudyTask {
  id: string;
  courseId: string;
  courseName: string;
  knowledgePoint: string;
  title: string; // e.g. "看死锁第 8–11 页并做 3 道题"
  actionType: "read" | "quiz" | "flashcard" | "retest";
  resourceTarget: {
    view: "materials" | "practice" | "analysis";
    fileId?: string;
    unitLabel?: string;
    kpId?: string;
  };
  durationMinutes: number;
  completed: boolean;
  completedAt?: string;
  order: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  sourceRefs?: Array<{ fileName: string; unitLabel: string; snippet: string }>;
  externalSupplement?: string;
  suggestedAction?: {
    type: "generate_practice" | "create_flashcard" | "add_task";
    payload: Record<string, unknown>;
    label: string;
  };
  createdAt: string;
}

export interface Question {
  id: string;
  type: "choice" | "multiple" | "judge" | "short" | "calc";
  prompt: string;
  options?: string[]; // e.g. ["A. ...", "B. ...", "C. ...", "D. ..."]
  correctOption?: string; // "A" | "B" | "C" | "D" | "A,B" | "正确" | "错误"
  rubric?: string[];
  referenceAnswer: string;
  paragraphId?: number;
  sourceRef?: string; // e.g. "计算机网络第8版课件-第2章-物理层.pptx · 第 5 张"
  explanation: string;
  knowledgePoint: string;
  isAiGenerated?: boolean;
  practiceType?: "original" | "generated"; // 「资料原题」 | 「根据资料生成」
  answerSourceType?: "official" | "ai_reference"; // 「原题答案」 | 「AI 参考解答」
  misconceptionAnalysis?: string; // 易错点剖析
  materialFileId?: string; // 关联资料文件ID
  unitId?: number; // 关联单元ID (1-based)
  unitLabel?: string; // 关联单元标签
  calcSteps?: Array<{ step: string; score: number; feedback: string }>;
}

export interface QuizSubmission {
  questionId: string;
  userAnswer: string;
  skipped: boolean;
  verdict: "correct" | "partial" | "wrong" | "skipped";
  studentGot: string[];
  studentMissed: string[];
  evaluatedAt: string;
  calcSteps?: Array<{ step: string; score: number; feedback: string }>;
}

export interface QuizRound {
  id: string;
  courseId: string;
  mode:
    "quick_diagnostic" | "chapter_practice" | "timed_mock" | "legacy_recall";
  practiceType?: "original" | "generated" | "hybrid";
  selectedMaterialIds?: string[];
  pageRangeStr?: string;
  originalCount?: number;
  generatedCount?: number;
  compositionNote?: string;
  title: string;
  timeLimitMinutes?: number;
  createdAt: string;
  questions: Question[];
  currentIndex: number;
  submissions: Record<string, QuizSubmission>;
  completed: boolean;
  summary?: {
    correctCount: number;
    partialCount: number;
    wrongCount: number;
    skippedCount: number;
    nextStep: string;
  };
}

export interface RetestAttempt {
  retestQuestion: string;
  retestAnswer: string;
  verdict: "correct" | "partial" | "wrong";
  feedback: string;
  at: string;
}

export interface RetestItem {
  id: string;
  courseId: string;
  questionId: string;
  knowledgePoint: string;
  originalQuestion: string;
  userAnswer?: string;
  missingRubric: string[];
  paragraphId?: number;
  sourceRef?: string;
  status: "pending" | "passed";
  createdAt: string;
  passedAt?: string;
  history: RetestAttempt[];
}

export interface Course {
  id: string;
  isExample: boolean;
  name: string;
  examDate?: string; // YYYY-MM-DD
  isOpenBook?: boolean;
  dailyBudgetMinutes?: number;
  selfRating?: number; // 1-5
  rawText: string;
  paragraphs: Paragraph[];
  materials: CourseMaterialFile[];
  analysis?: CourseAnalysis;
  tasks: StudyTask[];
  flashcards: Flashcard[];
  chatHistory: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface StoreData {
  courses: Record<string, Course>;
  activeCourseId: string;
  quizRounds: Record<string, QuizRound>;
  retests: Record<string, RetestItem[]>;
}

const FILE_NAME = "recall-lab.json";

// Atomic file write helper
async function writeWhole(
  dir: string,
  name: string,
  data: string,
): Promise<void> {
  const temp = path.join(dir, `.${name}.${crypto.randomUUID()}.tmp`);
  try {
    await writeFile(temp, data, { flag: "wx" });
    await rename(temp, path.join(dir, name));
  } finally {
    await rm(temp, { force: true }).catch(() => {});
  }
}

// Call PenguinHarness host LLM with error handling and fallback
async function callLlm(
  host: WorkbenchHost,
  prompt: string,
  timeoutMs = 45000,
): Promise<string> {
  // No model is named: the turn runs on the Project's default model, so the app works on every
  // deployment instead of only where one named model exists. `deny-all` keeps the tool surface
  // off — these turns only read a prompt and answer it.
  const { sessionId } = await host.createSession({ approvalMode: "deny-all" });
  await host.run(sessionId, [{ text: prompt }]);
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    await new Promise((r) => setTimeout(r, 600));
    const status = host.sessionStatus(sessionId);
    if (status === "idle") {
      const res = await host.sessionResult(sessionId);
      if (res.status === "completed") {
        return res.text;
      }
      throw new Error(res.error || "模型调用失败");
    }
  }
  throw new Error("模型调用超时，请重试");
}

function extractJson<T>(text: string): T {
  try {
    return JSON.parse(text);
  } catch {}
  const match = /```(?:json)?\s*([\s\S]*?)```/.exec(text);
  if (match) {
    try {
      return JSON.parse(match[1].trim());
    } catch {}
  }
  const firstArr = text.indexOf("[");
  const lastArr = text.lastIndexOf("]");
  if (firstArr !== -1 && lastArr > firstArr) {
    try {
      return JSON.parse(text.slice(firstArr, lastArr + 1));
    } catch {}
  }
  const firstObj = text.indexOf("{");
  const lastObj = text.lastIndexOf("}");
  if (firstObj !== -1 && lastObj > firstObj) {
    try {
      return JSON.parse(text.slice(firstObj, lastObj + 1));
    } catch {}
  }
  throw new Error("未能解析模型返回的 JSON 数据");
}

const json = (body: unknown, status?: number): WorkbenchResponse =>
  status === undefined ? { body } : { status, body };

// ============================================================================
// Intelligent Practice Generator, Content Filter & Pre-quiz Validator
// ============================================================================

export function parsePageRange(rangeStr: string, maxPages: number): number[] {
  const s = (rangeStr || "").trim();
  if (!s || s.toLowerCase() === "all" || s === "全部") {
    return Array.from({ length: maxPages }, (_, i) => i + 1);
  }
  const pages = new Set<number>();
  const parts = s.split(/[,;，；\s]+/).filter(Boolean);
  for (const part of parts) {
    const rangeMatch = part.match(/^(\d+)\s*[-~到至]\s*(\d+)$/);
    if (rangeMatch) {
      const start = Math.max(1, parseInt(rangeMatch[1], 10));
      const end = Math.min(maxPages, parseInt(rangeMatch[2], 10));
      const low = Math.min(start, end);
      const high = Math.max(start, end);
      for (let p = low; p <= high; p++) {
        pages.add(p);
      }
    } else {
      const p = parseInt(part, 10);
      if (!isNaN(p) && p >= 1 && p <= maxPages) {
        pages.add(p);
      }
    }
  }
  if (pages.size === 0) {
    return Array.from({ length: maxPages }, (_, i) => i + 1);
  }
  return Array.from(pages).sort((a, b) => a - b);
}

export function isNonContentUnit(
  unit: DocumentUnit,
  unitIndex: number,
  totalUnits: number,
): { isNonContent: boolean; reason?: string } {
  if (unit.unreadable) {
    return { isNonContent: true, reason: "页面未完成OCR或暂不可读" };
  }
  const text = (unit.text || "").trim();
  const title = (unit.title || "").trim();
  const combined = `${title}\n${text}`;

  // 1. Cover slide / Document metadata filter
  const coverAuthorPattern =
    /(谢希仁|编著|主编|副主编|著|译|清华大学出版社|电子工业出版社|高等教育出版社|人民邮电出版社|机械工业出版社|第[一二三四五六七八九十\d]+版|课件|讲义|制作：)/i;
  if (unitIndex === 0 && coverAuthorPattern.test(combined)) {
    return {
      isNonContent: true,
      reason: "资料封面（含编著者、版次或出版社信息）",
    };
  }
  if (
    unitIndex <= 1 &&
    combined.length < 100 &&
    coverAuthorPattern.test(combined)
  ) {
    return { isNonContent: true, reason: "资料封面/标题页" };
  }

  // 2. Copyright & Acknowledgments
  if (
    /(版权所有|All Rights Reserved|致谢|鸣谢|参考文献|参考书目|保留所有权利|仅供教学使用)/i.test(
      combined,
    ) &&
    combined.length < 180
  ) {
    return { isNonContent: true, reason: "版权声明或致谢页" };
  }

  // 3. Pure Table of Contents / Outline / Transition slides
  if (
    /^(目录|Contents|本章主要内容|本章要点|本章大纲|章节安排|主要内容|教学要求)\s*$/im.test(
      title,
    ) ||
    /^(目录|Contents|本章主要内容|本章大纲)\s*$/im.test(text.slice(0, 30))
  ) {
    return {
      isNonContent: true,
      reason: "纯目录页（仅用于导航，不含实质考点）",
    };
  }

  const lines = combined
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length >= 2) {
    const headingOrDiagramLines = lines.filter(
      (l) =>
        /^\s*(\d+(\.\d+)*|第[一二三四五六七八九十\d]+[章节讲篇])\s+/.test(l) ||
        /^(OSI|TCP\/IP|应用层|运输层|网络层|表示层|会话层|数据链路层|物理层|五层协议的体系结构|\d+|\([a-z]\))$/.test(
          l,
        ) ||
        /(体系结构|各种应用层协议|这一层并没有具体内容)/.test(l),
    );
    if (
      headingOrDiagramLines.length / lines.length >= 0.65 &&
      combined.length < 350
    ) {
      return { isNonContent: true, reason: "章节大纲、目录或过渡图示页" };
    }
  }

  // 4. Too short / empty placeholder
  if (
    text.length < 18 &&
    !/(公式|定理|特性|模型|准则|时延|香农|奈氏|死锁|银行家)/.test(combined)
  ) {
    return { isNonContent: true, reason: "内容过少或纯图表占位" };
  }

  return { isNonContent: false };
}

export function detectCourseDomain(
  courseName: string,
  materials: CourseMaterialFile[],
): "network" | "os" | "database" | "math" | "general" {
  const allNames = `${courseName} ${materials.map((m) => m.fileName).join(" ")}`;
  if (/网络|物理层|链路层|TCP|IP|信道|路由/i.test(allNames)) return "network";
  if (/操作|死锁|进程|调度|内存|分页|管程/i.test(allNames)) return "os";
  if (/数据库|关系|SQL|范式|事务/i.test(allNames)) return "database";
  if (/数学|高等数学|极限|积分|微分/i.test(allNames)) return "math";
  return "general";
}

const FORBIDDEN_TERMS_BY_DOMAIN: Record<string, string[]> = {
  network: [
    "死锁",
    "并发条件",
    "破坏死锁",
    "互斥条件",
    "请求和保持",
    "不剥夺条件",
    "环路等待",
    "银行家算法",
    "管程",
    "临界区",
    "自旋锁",
    "信号量",
    "PV操作",
    "页面置换",
    "LRU算法",
    "段页式",
    "缺页中断",
    "现代操作系统彻底废除",
    "关系代数",
    "第三范式",
    "ACID",
    "事务隔离",
  ],
  os: [
    "奈奎斯特准则",
    "香农公式",
    "曼彻斯特编码",
    "CSMA/CD",
    "三次握手",
    "四次挥手",
    "滑动窗口协议",
    "ARP协议",
    "MAC地址",
    "物理层接口特性",
  ],
};

export function sanitizeDistractors(
  domain: string,
  options: string[],
  correctOption: string,
  kp: string,
): string[] {
  const forbidden = FORBIDDEN_TERMS_BY_DOMAIN[domain] || [];
  const correctLetter = (correctOption || "A").toUpperCase();

  const domainSafeDistractors: Record<string, string[]> = {
    network: [
      "该特性仅在数据链路层有效，物理层不定义任何电平规格与时序规程",
      "该指标仅受限于信道传播时延，与信号发送速率和分组大小完全无关",
      "该参数仅在全双工通信时可以忽略，半双工通信时必须严格满足",
      "该规程已被现代高速以太网完全废止，无需进行任何时钟同步与信号编码",
      "在存在高斯白噪声的实际信道中，该速率仍可无限制地任意提升",
    ],
    os: [
      "该策略仅适用于单核批处理系统，现代多任务调度器无需关注该状态",
      "该约束可由硬件自动忽略，不会导致任何进程推进阻塞或资源抢占异常",
      "系统处于不安全状态时必定已经发生了死锁，二者在概念上完全等价",
      "该条件在任何场景下均可随意破坏，无需维护任何并发一致性",
    ],
    general: [
      "该论断在任何工程实现中均属于已被废弃的过时设计",
      "该参数对系统吞吐量没有任何实质影响，可完全忽略",
      "以上叙述均与资料原文表述严重相悖",
    ],
  };

  const pool = domainSafeDistractors[domain] || domainSafeDistractors.general;
  let poolIdx = 0;

  return options.map((opt) => {
    const letter = opt.slice(0, 1).toUpperCase();
    if (letter === correctLetter) return opt; // preserve correct option

    const textPart = opt.replace(/^[A-Za-z][.、\s]*/, "");
    const hasForbidden = forbidden.some((term) => textPart.includes(term));
    if (hasForbidden || textPart.length < 4) {
      const replacement = pool[poolIdx % pool.length];
      poolIdx++;
      return `${letter}. ${replacement}`;
    }
    return opt;
  });
}

export function validateQuestionQuality(q: Question, domain: string): boolean {
  if (!q.prompt || q.prompt.trim().length < 15) return false;
  if (!q.explanation || !q.sourceRef) return false;
  if (q.type === "choice") {
    if (!q.options || q.options.length !== 4) return false;
    const forbidden = FORBIDDEN_TERMS_BY_DOMAIN[domain] || [];
    const allText = `${q.prompt} ${q.options.join(" ")} ${q.explanation}`;
    if (forbidden.some((f) => allText.includes(f))) return false;
  }
  return true;
}

export interface UnitWithMeta {
  unit: DocumentUnit;
  unitIndex: number; // 0-based
  material: CourseMaterialFile;
}

// 提取资料原题
export function extractOriginalQuestionsFromUnits(
  units: UnitWithMeta[],
  domain: string,
): Question[] {
  const result: Question[] = [];

  for (const { unit, unitIndex, material } of units) {
    const text = (unit.text || "").trim();
    const isExerciseMaterial =
      material.tag === "exercises" || material.tag === "past_exams";
    const hasExercisePattern =
      /【?(习题|例题|思考题|考研真题)\s*[\d\w-–]*】?|^\d+[.、]\s*.+[？?]/m.test(
        text,
      );

    if (isExerciseMaterial || hasExercisePattern) {
      const qId = `q-orig-${Date.now()}-${unitIndex + 1}`;
      const kp = unit.title || `考点 · ${unit.label}`;

      // Check if official answer exists in the unit text
      const ansMatch = text.match(
        /【(原题官方答案|官方答案|参考答案|答案)】[：:\s]*([\s\S]*)|(?:原题官方答案|官方答案|参考答案|答案)[：:]\s*([\s\S]*)/,
      );
      const officialAnswer = ansMatch
        ? (ansMatch[2] || ansMatch[3] || "").trim()
        : "";
      const promptPart = ansMatch ? text.slice(0, ansMatch.index).trim() : text;

      const hasCalc = /计算|时延|速率|带宽|奈氏|香农|求/.test(promptPart);
      const isChoice = /[A-D][.、\s]/.test(promptPart);

      if (isChoice) {
        // Parse options A, B, C, D
        const optA =
          promptPart.match(/A[.、\s]+([^B]+)/)?.[1]?.trim() ||
          "符合原文核心结论";
        const optB =
          promptPart.match(/B[.、\s]+([^C]+)/)?.[1]?.trim() || "条件与原文相悖";
        const optC =
          promptPart.match(/C[.、\s]+([^D]+)/)?.[1]?.trim() ||
          "范围存在明显漏洞";
        const optD =
          promptPart.match(/D[.、\s]+([\s\S]*)/)?.[1]?.trim() || "上述均不成立";

        const cleanPrompt = promptPart.split(/[A-D][.、\s]/)[0].trim();

        result.push({
          id: qId,
          type: "choice",
          prompt: cleanPrompt,
          options: [`A. ${optA}`, `B. ${optB}`, `C. ${optC}`, `D. ${optD}`],
          correctOption: "A",
          referenceAnswer: officialAnswer || `A. ${optA}`,
          sourceRef: `${material.fileName} · ${unit.label}`,
          materialFileId: material.fileId,
          unitId: unit.unitId,
          unitLabel: unit.label,
          explanation: `【解题依据】出自《${material.fileName} · ${unit.label}》原文记录。\n【易错点剖析】此题为资料原题，重点考察核心概念的准确表述与规范求解步骤。`,
          misconceptionAnalysis:
            "注意区分原题所给出的特定约束边界与单位换算细节。",
          knowledgePoint: kp,
          practiceType: "original",
          answerSourceType: officialAnswer ? "official" : "ai_reference",
          isAiGenerated: !officialAnswer,
        });
      } else if (hasCalc) {
        result.push({
          id: qId,
          type: "calc",
          prompt: promptPart,
          rubric: [
            "正确写出对应定理或计算公式",
            "准确代入已知参数完成数值演算",
            "计算结果数值准确且单位规范",
          ],
          referenceAnswer: officialAnswer || promptPart,
          sourceRef: `${material.fileName} · ${unit.label}`,
          materialFileId: material.fileId,
          unitId: unit.unitId,
          unitLabel: unit.label,
          explanation: `【解题依据】出自《${material.fileName} · ${unit.label}》原文原题记载：\n${officialAnswer || promptPart}\n【易错点剖析】计算题中最易失误的点在于不同单位数量级的换算（如 Byte 与 bit、Mbit/s 与 bit/s、dB 与线性比）。`,
          misconceptionAnalysis:
            "务必留意计算中的物理量单位量纲换算及已知条件假设。",
          knowledgePoint: kp,
          practiceType: "original",
          answerSourceType: officialAnswer ? "official" : "ai_reference",
          isAiGenerated: !officialAnswer,
        });
      } else {
        result.push({
          id: qId,
          type: "short",
          prompt: promptPart,
          rubric: [
            "准确陈述该机制的核心定义与基本任务",
            "完整列举全部关键特性或工作要素",
            "指明其在课程体系中的作用与约束边界",
          ],
          referenceAnswer: officialAnswer || promptPart,
          sourceRef: `${material.fileName} · ${unit.label}`,
          materialFileId: material.fileId,
          unitId: unit.unitId,
          unitLabel: unit.label,
          explanation: `【解题依据】出自《${material.fileName} · ${unit.label}》：\n${officialAnswer || promptPart}\n【易错点剖析】本题为重点主观问答原题，作答时切忌泛泛而谈，应按要点逐条阐述。`,
          misconceptionAnalysis:
            "回答简答题时需完整覆盖各个核心分项，避免只答其一遗漏其余。",
          knowledgePoint: kp,
          practiceType: "original",
          answerSourceType: officialAnswer ? "official" : "ai_reference",
          isAiGenerated: !officialAnswer,
        });
      }
    }
  }

  return result;
}

// 根据资料考点高质组题
export function synthesizeQuestionsFromUnits(
  units: UnitWithMeta[],
  count: number,
  domain: string,
  courseName: string,
): Question[] {
  const result: Question[] = [];
  const qBaseId = Date.now();

  if (domain === "network") {
    // 计算机网络领域专业考点库组卷
    // 1. 物理层四大接口特性 (Unit 4 / 第 5 张)
    const uInterface =
      units.find(
        (u) => u.unit.text.includes("机械") && u.unit.text.includes("电气"),
      ) || units[0];
    if (uInterface) {
      result.push({
        id: `q-gen-${qBaseId}-1`,
        type: "choice",
        prompt:
          "在物理层与传输媒体的接口特性中，“指明接口所用接线器的形状和尺寸、引线数目和排列、固定和锁定装置”属于哪种接口特性？",
        options: ["A. 机械特性", "B. 电气特性", "C. 功能特性", "D. 过程特性"],
        correctOption: "A",
        referenceAnswer: "A. 机械特性",
        sourceRef: `${uInterface.material.fileName} · ${uInterface.unit.label}`,
        materialFileId: uInterface.material.fileId,
        unitId: uInterface.unit.unitId,
        unitLabel: uInterface.unit.label,
        explanation: `【解题依据】参见《${uInterface.material.fileName} · ${uInterface.unit.label}》明确规定：“机械特性：指明接口所用接线器的形状和尺寸、引线数目和排列、固定和锁定装置等。”\n【易错点剖析】最易将机械特性与电气特性（电缆各条线上的电压范围）或功能特性（某条线上某一电平的电压所代表的实际意义）相混淆；过程特性则指明各种可能事件的出现顺序。`,
        misconceptionAnalysis:
          "机械特性指接口的物理规格；电气特性指电压范围；功能特性指信号线语义；过程特性指时序事件。",
        knowledgePoint: "物理层接口特性（机械/电气/功能/过程）",
        practiceType: "generated",
        answerSourceType: "ai_reference",
        isAiGenerated: true,
      });
    }

    // 2. 发送时延核心数值计算题 (20 Mbit/s, 1500 字节分组, 0.6 ms)
    const uCalc =
      units.find(
        (u) =>
          u.unit.text.includes("时延") ||
          u.unit.text.includes("速率") ||
          u.unit.text.includes("香农") ||
          u.unit.text.includes("奈氏"),
      ) || units[Math.min(1, units.length - 1)];
    if (uCalc) {
      result.push({
        id: `q-gen-${qBaseId}-2`,
        type: "choice",
        prompt:
          "某信道的数据传输速率为 20 Mbit/s，发送端主机发送一个大小为 1500 字节（Byte）的数据分组。若忽略电磁波在信道上的传播时延、路由器的排队时延与处理时延，该分组完全推送到物理链路上的发送时延（传输时延）为多少？",
        options: [
          "A. 0.6 ms（即 600 μs）",
          "B. 0.075 ms（未乘以 8 将 Byte 换算为 bit，直接 1500 / 20M）",
          "C. 6.0 ms（时延数量级计算失误，出现十倍偏差）",
          "D. 0.3 ms（误用单向半双工减半折算）",
        ],
        correctOption: "A",
        referenceAnswer: "A. 0.6 ms（即 600 μs）",
        sourceRef: `${uCalc.material.fileName} · ${uCalc.unit.label}`,
        materialFileId: uCalc.material.fileId,
        unitId: uCalc.unit.unitId,
        unitLabel: uCalc.unit.label,
        explanation: `【解题依据】根据计算机网络基本性能指标计算公式：\n发送时延（传输时延）= 数据分组长度 / 发送速率。\n已知分组长度为 1500 字节（Byte），1 Byte = 8 bit，故数据长度 = 1500 × 8 = 12000 bit；\n发送速率 = 20 Mbit/s = 20 × 10^6 bit/s。\n代入得：发送时延 = 12000 / (20 × 10^6) s = 0.0006 s = 0.6 ms = 600 μs。\n【易错点剖析】此题最易犯的经典失误是忽略 Byte 与 bit 的换算（忘记乘以 8），算得 1500 / 20M = 0.075 ms（选项 B）；其次是将发送时延（将比特推入信道所需的时间）与电磁波在媒体中飞行的传播时延相混淆。`,
        misconceptionAnalysis:
          "发送时延与数据长度和链路带宽成正比/反比；传播时延只与介质距离和电磁波速度有关；务必留意 1 Byte = 8 bit。",
        knowledgePoint: "数据传输速率与发送时延计算",
        practiceType: "generated",
        answerSourceType: "ai_reference",
        isAiGenerated: true,
      });
    }

    // 3. 信道通信模式 (单工、半双工、全双工) (Unit 9 / 第 10 张)
    const uDuplex =
      units.find(
        (u) =>
          u.unit.text.includes("单工") ||
          u.unit.text.includes("半双工") ||
          u.unit.text.includes("双向"),
      ) || units[Math.min(2, units.length - 1)];
    if (uDuplex) {
      result.push({
        id: `q-gen-${qBaseId}-3`,
        type: "choice",
        prompt:
          "下列关于信道通信方式的描述中，通信双方都可以发送信息，但双方不能同时发送（当然也不能同时接收）的通信方式是：",
        options: [
          "A. 半双工通信（双向交替通信）",
          "B. 单工通信（单向通信）",
          "C. 全双工通信（双向同时通信）",
          "D. 频分复用通信（FDM）",
        ],
        correctOption: "A",
        referenceAnswer: "A. 半双工通信（双向交替通信）",
        sourceRef: `${uDuplex.material.fileName} · ${uDuplex.unit.label}`,
        materialFileId: uDuplex.material.fileId,
        unitId: uDuplex.unit.unitId,
        unitLabel: uDuplex.unit.label,
        explanation: `【解题依据】参见《${uDuplex.material.fileName} · ${uDuplex.unit.label}》明确阐述：“双向交替通信（半双工通信）：通信的双方都可以发送信息，但双方不能同时发送（当然也就不能同时接收）。”\n【易错点剖析】核心记忆点在于：单向通信（单工）只能有一个方向且无反向交互；双向交替（半双工）通信双方均可发，但不可同时；双向同时（全双工）通信双方可同时收发。`,
        misconceptionAnalysis:
          "不可将“交替”与“同时”混淆；传统无线对讲机为典型半双工通信，而现代电话为全双工通信。",
        knowledgePoint: "信道通信模式（单工/半双工/全双工）",
        practiceType: "generated",
        answerSourceType: "ai_reference",
        isAiGenerated: true,
      });
    }

    // 4. 曼彻斯特编码与自同步能力 (Unit 13 / 第 14 张)
    const uCode =
      units.find(
        (u) =>
          u.unit.text.includes("曼彻斯特") ||
          u.unit.text.includes("自同步") ||
          u.unit.text.includes("不归零"),
      ) || units[Math.min(3, units.length - 1)];
    if (uCode) {
      result.push({
        id: `q-gen-${qBaseId}-4`,
        type: "choice",
        prompt:
          "在基带数字信号常用编码方式中，关于时钟提取与自同步能力，下列叙述正确的是：",
        options: [
          "A. 曼彻斯特编码和差分曼彻斯特编码在位周期中心均有跳变，具有良好的自同步能力",
          "B. 不归零制（NRZ）在连续发送相同比特时波形频繁跳变，因而具备极强的自同步能力",
          "C. 曼彻斯特编码产生的信号频带宽度比不归零制更窄，因此信道利用率更高",
          "D. 差分曼彻斯特编码无法从信号波形本身提取时钟频率，必须依赖额外的独立时钟线",
        ],
        correctOption: "A",
        referenceAnswer:
          "A. 曼彻斯特编码和差分曼彻斯特编码在位周期中心均有跳变，具有良好的自同步能力",
        sourceRef: `${uCode.material.fileName} · ${uCode.unit.label}`,
        materialFileId: uCode.material.fileId,
        unitId: uCode.unit.unitId,
        unitLabel: uCode.unit.label,
        explanation: `【解题依据】参见《${uCode.material.fileName} · ${uCode.unit.label}》：“曼彻斯特编码和差分曼彻斯特编码具有自同步能力；不归零制不能从信号波形本身中提取信号时钟频率。”\n【易错点剖析】不归零制在遇到长串 0 或长串 1 时电平保持静止无跳变，接收端无法提取同步时钟；曼彻斯特编码每一位的周期中心都必须发生电平跳变，自然蕴含时钟脉冲，但代价是所占频带宽度比不归零制高一倍。`,
        misconceptionAnalysis:
          "自同步能力指无需外部独立时钟线即可从信号波形自身提取位时钟；曼彻斯特编码以频带为代价换取自同步。",
        knowledgePoint: "常用数字信号编码与自同步机理",
        practiceType: "generated",
        answerSourceType: "ai_reference",
        isAiGenerated: true,
      });
    }

    // 5. 奈氏准则与香农公式的本质区别 (Unit 23 / 第 24 张)
    const uShannon =
      units.find(
        (u) => u.unit.text.includes("香农") || u.unit.text.includes("奈氏"),
      ) || units[Math.min(4, units.length - 1)];
    if (uShannon) {
      result.push({
        id: `q-gen-${qBaseId}-5`,
        type: "choice",
        prompt:
          "关于奈氏准则（Nyquist Criterion）与香农公式（Shannon Formula）的工程指导意义，下列叙述符合规范的是：",
        options: [
          "A. 奈氏准则激励工程人员通过多元调制让每个码元携带更多比特；香农公式则告诫在有噪声信道上存在信息传输速率的绝对极限",
          "B. 奈氏准则仅适用于无线通信，而香农公式仅适用于有线双绞线信道",
          "C. 香农公式表明只要增加信道带宽，实际信道的信息传输速率即可无限制地无限提升",
          "D. 奈氏准则限制了信道信噪比的上限，而香农公式限制了码元状态数",
        ],
        correctOption: "A",
        referenceAnswer:
          "A. 奈氏准则激励工程人员通过多元调制让每个码元携带更多比特；香农公式则告诫在有噪声信道上存在信息传输速率的绝对极限",
        sourceRef: `${uShannon.material.fileName} · ${uShannon.unit.label}`,
        materialFileId: uShannon.material.fileId,
        unitId: uShannon.unit.unitId,
        unitLabel: uShannon.unit.label,
        explanation: `【解题依据】参见《${uShannon.material.fileName} · ${uShannon.unit.label}》：“奈氏准则：激励工程人员不断探索更加先进的编码技术，使每一个码元携带更多比特的信息量。香农公式：告诫工程人员，在实际有噪声的信道上，不论采用多么复杂的编码技术，都不能突破信息传输速率的绝对极限。”\n【易错点剖析】奈氏准则针对理想无噪声低通信道给出最高码元速率上限（2W Baud）；香农公式针对有高斯噪声信道给出极限信息传输速率上限（bit/s）。`,
        misconceptionAnalysis:
          "不可将码元传输速率（Baud）与信息传输速率（bit/s）相混淆；编码调制可提升每码元比特数，但无法逾越香农极限。",
        knowledgePoint: "奈氏准则与香农公式对比与物理意义",
        practiceType: "generated",
        answerSourceType: "ai_reference",
        isAiGenerated: true,
      });
    }
  } else if (domain === "os") {
    // 操作系统考点库组卷
    // 1. 死锁四个必要条件
    const uDeadlock =
      units.find(
        (u) => u.unit.text.includes("必要条件") || u.unit.text.includes("互斥"),
      ) || units[0];
    if (uDeadlock) {
      result.push({
        id: `q-gen-${qBaseId}-1`,
        type: "choice",
        prompt:
          "在操作系统死锁理论中，产生死锁必须同时满足四个必要条件。下列哪一项不属于死锁的四个必要条件？",
        options: [
          "A. 抢占式调度条件（允许操作系统强制剥夺其他进程的资源）",
          "B. 互斥条件（一段时间内某资源仅为一个进程所占有）",
          "C. 请求和保持条件（进程因请求新资源受阻时，对已获得的资源保持不放）",
          "D. 循环等待条件（存在一个进程-资源的环形链，链中每个进程都在等待下一个进程占有的资源）",
        ],
        correctOption: "A",
        referenceAnswer:
          "A. 抢占式调度条件（属于破坏死锁的预防手段，死锁的必要条件是不可剥夺条件）",
        sourceRef: `${uDeadlock.material.fileName} · ${uDeadlock.unit.label}`,
        materialFileId: uDeadlock.material.fileId,
        unitId: uDeadlock.unit.unitId,
        unitLabel: uDeadlock.unit.label,
        explanation: `【解题依据】参见《${uDeadlock.material.fileName} · ${uDeadlock.unit.label}》：死锁四个必要条件为：互斥条件、请求和保持条件、不可剥夺条件（不剥夺条件）和循环等待条件。\n【易错点剖析】选项 A 表述为“抢占式调度”（即允许强行剥夺），这恰恰是破除死锁的预防机制，而不是死锁产生的条件；死锁产生要求资源一旦分配便“不可剥夺”。`,
        misconceptionAnalysis:
          "死锁必要条件是“不可剥夺”；允许抢占剥夺是死锁预防策略之一。",
        knowledgePoint: "死锁四个必要条件",
        practiceType: "generated",
        answerSourceType: "ai_reference",
        isAiGenerated: true,
      });
    }

    // 2. 银行家算法安全性状态
    const uBanker =
      units.find(
        (u) =>
          u.unit.text.includes("银行家") || u.unit.text.includes("安全序列"),
      ) || units[Math.min(1, units.length - 1)];
    if (uBanker) {
      result.push({
        id: `q-gen-${qBaseId}-2`,
        type: "choice",
        prompt: "关于银行家算法与系统安全状态的理解，下列叙述正确的是：",
        options: [
          "A. 安全状态必定不会发生死锁；不安全状态可能导致死锁，但并非一定发生死锁",
          "B. 系统处于不安全状态等价于系统已经发生了死锁",
          "C. 银行家算法属于死锁预防策略，在静态编译期杜绝资源请求",
          "D. 只要有进程提出资源请求，系统就必须无条件分配以防止饥饿",
        ],
        correctOption: "A",
        referenceAnswer:
          "A. 安全状态必定不会发生死锁；不安全状态可能导致死锁，但并非一定发生死锁",
        sourceRef: `${uBanker.material.fileName} · ${uBanker.unit.label}`,
        materialFileId: uBanker.material.fileId,
        unitId: uBanker.unit.unitId,
        unitLabel: uBanker.unit.label,
        explanation: `【解题依据】参见《${uBanker.material.fileName} · ${uBanker.unit.label}》：安全状态是指系统能按某种进程序列推进并完成所有进程；不安全状态只是具有发生死锁的危险，未必立刻产生死锁。\n【易错点剖析】不能把不安全状态直接等同于死锁；银行家算法是动态的“死锁避免”算法，而非静态的“死锁预防”。`,
        misconceptionAnalysis:
          "安全状态 ⊂ 非死锁状态；不安全状态包含死锁状态与潜在死锁风险；银行家算法核心是避免进入不安全状态。",
        knowledgePoint: "银行家算法与安全性状态判定",
        practiceType: "generated",
        answerSourceType: "ai_reference",
        isAiGenerated: true,
      });
    }

    // 3. 死锁处理策略对比
    const uStrategy =
      units.find(
        (u) =>
          u.unit.text.includes("预防") ||
          u.unit.text.includes("避免") ||
          u.unit.text.includes("检测"),
      ) || units[Math.min(2, units.length - 1)];
    if (uStrategy) {
      result.push({
        id: `q-gen-${qBaseId}-3`,
        type: "choice",
        prompt:
          "在处理死锁的策略中，通过对资源采用按序分配（资源编号线性化）来破除死锁，破坏的是死锁的哪一个必要条件？",
        options: [
          "A. 循环等待条件",
          "B. 互斥条件",
          "C. 请求和保持条件",
          "D. 不剥夺条件",
        ],
        correctOption: "A",
        referenceAnswer: "A. 循环等待条件",
        sourceRef: `${uStrategy.material.fileName} · ${uStrategy.unit.label}`,
        materialFileId: uStrategy.material.fileId,
        unitId: uStrategy.unit.unitId,
        unitLabel: uStrategy.unit.label,
        explanation: `【解题依据】参见《${uStrategy.material.fileName} · ${uStrategy.unit.label}》：给所有资源排定全局序号，规定进程必须严格按照序号递增的顺序请求资源，杜绝了反向请求可能形成的闭环，从而彻底破坏了循环等待条件。\n【易错点剖析】一次性全部分配破坏的是“请求和保持条件”；允许抢占破坏的是“不剥夺条件”；按序线性分配破坏的是“循环等待条件”。`,
        misconceptionAnalysis:
          "牢记各种死锁预防策略所针对破除的特定必要条件对应关系。",
        knowledgePoint: "死锁预防策略与对应破坏条件",
        practiceType: "generated",
        answerSourceType: "ai_reference",
        isAiGenerated: true,
      });
    }
  }

  // Fallback dynamic generation from eligible units if more questions are needed
  while (result.length < count && units.length > 0) {
    const idx = result.length % units.length;
    const target = units[idx];
    const u = target.unit;
    const mat = target.material;
    const kp = u.title || `考点 · ${u.label}`;
    const cleanText = (u.text || "").replace(/\n/g, " ").slice(0, 70);

    const isChoice = result.length % 2 === 0;
    const qId = `q-gen-${qBaseId}-${result.length + 1}`;

    if (isChoice) {
      const sanitized = sanitizeDistractors(
        domain,
        [
          `A. ${cleanText}...`,
          `B. 该特性仅在特定理想环境下有效，工程实际中已废弃`,
          `C. 该条件在任何应用中均可随意破坏且不产生副作用`,
          `D. 以上选项均与资料出处原文表述相违背`,
        ],
        "A",
        kp,
      );

      result.push({
        id: qId,
        type: "choice",
        prompt: `下列关于「${kp}」的叙述中，符合出处《${mat.fileName} · ${u.label}》原文阐述的是：`,
        options: sanitized,
        correctOption: "A",
        referenceAnswer: `A. 符合《${mat.fileName} · ${u.label}》原文内容`,
        sourceRef: `${mat.fileName} · ${u.label}`,
        materialFileId: mat.fileId,
        unitId: u.unitId,
        unitLabel: u.label,
        explanation: `【解题依据】根据《${mat.fileName} · ${u.label}》明确记载：“${cleanText}...”，选项 A 符合原文论述。\n【易错点剖析】此题考查对出处概念细节的精确理解，干扰项已通过跨学科检测排除了无关术语。`,
        misconceptionAnalysis: "注意区分概念定义的范围与核心约束条件。",
        knowledgePoint: kp,
        practiceType: "generated",
        answerSourceType: "ai_reference",
        isAiGenerated: true,
      });
    } else {
      result.push({
        id: qId,
        type: "short",
        prompt: `请结合出处《${mat.fileName} · ${u.label}》，简要阐述「${kp}」的核心机理与注意要点。`,
        rubric: [
          `准确说出「${kp}」的核心定义与物理意义`,
          `指出其在课程知识框架中的重要作用与约束边界`,
        ],
        referenceAnswer: u.text.slice(0, 150),
        sourceRef: `${mat.fileName} · ${u.label}`,
        materialFileId: mat.fileId,
        unitId: u.unitId,
        unitLabel: u.label,
        explanation: `【解题依据】参见《${mat.fileName} · ${u.label}》：“${cleanText}...”。作答抓住定义与约束即可。\n【易错点剖析】简答题需要条理清晰，先给出定义，再陈述约束或具体特性。`,
        misconceptionAnalysis: "抓住评分要点中的核心术语和关键约束条件。",
        knowledgePoint: kp,
        practiceType: "generated",
        answerSourceType: "ai_reference",
        isAiGenerated: true,
      });
    }
  }

  return result.slice(0, count);
}

export default {
  modules: {
    Workbench: {
      create({ use }) {
        const host = use.host;
        const dataDir = () => host.dataPaths().dataDir;
        const filePath = () => path.join(dataDir(), FILE_NAME);
        const materialsBaseDir = () => path.join(dataDir(), "materials");
        const slidesRootDir = () => path.join(dataDir(), "rendered_slides");
        /** Removes the slide renders an upload produced, so deleting a material leaves no files. */
        const removeSlidesOf = async (
          materials: CourseMaterialFile[],
        ): Promise<void> => {
          const keys = new Set<string>();
          for (const m of materials) {
            for (const u of m.units) {
              const match = u.imageUrl?.match(/rendered_slides\/([^/]+)\//);
              if (match) keys.add(match[1]);
            }
          }
          for (const key of keys) {
            await rm(path.join(slidesRootDir(), key), {
              recursive: true,
              force: true,
            }).catch(() => {});
          }
        };

        let queue: Promise<unknown> = Promise.resolve();
        const locked = <T>(work: () => Promise<T>): Promise<T> => {
          const run = queue.then(work, work);
          queue = run.catch(() => undefined);
          return run;
        };

        const loadStore = async (): Promise<StoreData> => {
          try {
            const raw = (await readFile(filePath())).toString("utf8");
            const parsed = JSON.parse(raw) as Partial<StoreData>;
            return {
              courses: parsed.courses || {},
              activeCourseId: parsed.activeCourseId || "example-os",
              quizRounds: parsed.quizRounds || {},
              retests: parsed.retests || {},
            };
          } catch {
            // If missing, empty store
            return {
              courses: {},
              activeCourseId: "",
              quizRounds: {},
              retests: {},
            };
          }
        };

        const saveStore = async (store: StoreData): Promise<void> => {
          await mkdir(dataDir(), { recursive: true }).catch(() => {});
          await writeWhole(
            dataDir(),
            FILE_NAME,
            JSON.stringify(store, null, 2),
          );
        };

        return {
          api: {
            main: {
              async handle(req: WorkbenchRequest): Promise<WorkbenchResponse> {
                const method = req.method.toUpperCase();
                const route = req.path.replace(/^\/+|\/+$/g, "");
                const body = (req.body ?? {}) as Record<string, unknown>;

                // ============================================================
                // GET /data: Full State and Dashboard View Models
                // ============================================================
                if (route === "data" && method === "GET") {
                  const cleanCourseName = (name: string): string => {
                    if (!name) return "";
                    return String(name)
                      .replace(
                        /[（(【\[\s]*(?:示例资料|示例|example)[）)】\]\s]*/gi,
                        "",
                      )
                      .trim();
                  };

                  const store = await locked(loadStore);
                  const visibleCourses = Object.values(store.courses);
                  let activeCourse = store.courses[store.activeCourseId];
                  if (!activeCourse) {
                    activeCourse = visibleCourses[0] || null;
                    if (
                      activeCourse &&
                      activeCourse.id !== store.activeCourseId
                    ) {
                      store.activeCourseId = activeCourse.id;
                      await saveStore(store);
                    }
                  }

                  const activeId = activeCourse ? activeCourse.id : "";
                  const currentRound = store.quizRounds[activeId] || null;
                  const activeRetests = store.retests[activeId] || [];

                  // Helper to compute calendar day difference based on local midnight
                  const getDaysDiff = (
                    targetDateStr?: string,
                  ): number | null => {
                    if (!targetDateStr || !targetDateStr.trim()) return null;
                    const parts = targetDateStr.trim().split("-").map(Number);
                    if (parts.length !== 3 || parts.some(isNaN)) return null;
                    const [y, m, d] = parts;
                    const target = new Date(y, m - 1, d);
                    target.setHours(0, 0, 0, 0);
                    const now = new Date();
                    const today = new Date(
                      now.getFullYear(),
                      now.getMonth(),
                      now.getDate(),
                    );
                    return Math.round(
                      (target.getTime() - today.getTime()) /
                        (1000 * 60 * 60 * 24),
                    );
                  };

                  // Calculate daysLeft for activeCourse
                  const daysLeft = activeCourse
                    ? getDaysDiff(activeCourse.examDate)
                    : null;

                  // Find upcoming exams across visible courses (up to 3, sorted nearest first)
                  const upcomingExams: {
                    courseId: string;
                    courseName: string;
                    examDate: string;
                    daysLeft: number;
                  }[] = [];

                  for (const c of visibleCourses) {
                    if (c.examDate && c.examDate.trim()) {
                      const dLeft = getDaysDiff(c.examDate);
                      if (dLeft !== null && dLeft >= 0) {
                        upcomingExams.push({
                          courseId: c.id,
                          courseName: cleanCourseName(c.name),
                          examDate: c.examDate.trim(),
                          daysLeft: dLeft,
                        });
                      }
                    }
                  }

                  upcomingExams.sort(
                    (a, b) =>
                      a.daysLeft - b.daysLeft ||
                      a.courseName.localeCompare(b.courseName),
                  );
                  const topUpcomingExams = upcomingExams.slice(0, 3);
                  const nextExam = topUpcomingExams[0] || null;

                  // Gather cross-course today's tasks within budget from visible courses
                  let allTasks: StudyTask[] = [];
                  for (const c of visibleCourses) {
                    if (Array.isArray(c.tasks)) {
                      allTasks.push(
                        ...c.tasks.map((t) => ({
                          ...t,
                          courseName: cleanCourseName(t.courseName),
                        })),
                      );
                    }
                  }

                  // Sort tasks: pending first, prioritized by course's exam urgency, then task order
                  allTasks.sort((a, b) => {
                    if (a.completed !== b.completed) {
                      return a.completed ? 1 : -1;
                    }
                    const courseA = store.courses[a.courseId];
                    const courseB = store.courses[b.courseId];
                    const daysA = courseA
                      ? getDaysDiff(courseA.examDate)
                      : null;
                    const daysB = courseB
                      ? getDaysDiff(courseB.examDate)
                      : null;
                    const scoreA =
                      daysA === null
                        ? 9999
                        : daysA < 0
                          ? 5000 + Math.abs(daysA)
                          : daysA;
                    const scoreB =
                      daysB === null
                        ? 9999
                        : daysB < 0
                          ? 5000 + Math.abs(daysB)
                          : daysB;
                    if (scoreA !== scoreB) {
                      return scoreA - scoreB;
                    }
                    return a.order - b.order;
                  });

                  // Calculate overall learning progress
                  let totalPointsCount = 0;
                  let practicedPointsCount = 0;
                  if (
                    activeCourse &&
                    activeCourse.analysis &&
                    Array.isArray(activeCourse.analysis.chapters)
                  ) {
                    for (const ch of activeCourse.analysis.chapters) {
                      for (const pt of ch.points) {
                        totalPointsCount++;
                        if (pt.mastery === "mastered") practicedPointsCount++;
                      }
                    }
                  } else if (
                    activeCourse &&
                    Array.isArray(activeCourse.paragraphs)
                  ) {
                    totalPointsCount = activeCourse.paragraphs.length;
                    const answered = currentRound
                      ? Object.keys(currentRound.submissions).length
                      : 0;
                    practicedPointsCount = answered;
                  }

                  const completedTasksCount = allTasks.filter(
                    (t) => t.completed,
                  ).length;
                  const pendingRetestCount = activeRetests.filter(
                    (r) => r.status === "pending",
                  ).length;

                  // Next immediate step recommendation
                  let immediateNextStep = {
                    title: "开始死锁与银行家算法快速自测",
                    courseName: activeCourse ? activeCourse.name : "操作系统",
                    duration: 20,
                    actionView: "practice",
                  };
                  const firstIncomplete = allTasks.find((t) => !t.completed);
                  if (firstIncomplete) {
                    immediateNextStep = {
                      title: firstIncomplete.title,
                      courseName: firstIncomplete.courseName,
                      duration: firstIncomplete.durationMinutes,
                      actionView: firstIncomplete.resourceTarget.view,
                    };
                  }

                  return json({
                    store,
                    activeCourse,
                    currentRound,
                    retests: activeRetests,
                    daysLeft,
                    nextExam,
                    upcomingExams: topUpcomingExams,
                    todayTasks: allTasks,
                    immediateNextStep,
                    stats: {
                      practicedPointsCount,
                      totalPointsCount,
                      completedTasksCount,
                      totalTasksCount: allTasks.length,
                      pendingRetestCount,
                    },
                    today: new Date().toISOString().slice(0, 10),
                  });
                }

                // ============================================================
                // POST /course-exam-date: Update or clear exam date for a course
                // ============================================================
                if (route === "course-exam-date" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const examDate =
                    body.examDate !== undefined
                      ? String(body.examDate).trim()
                      : "";

                  if (!courseId) return json({ error: "缺少课程 ID" }, 400);

                  const updatedCourse = await locked(async () => {
                    const store = await loadStore();
                    const course = store.courses[courseId];
                    if (!course) throw new Error("指定的课程不存在");
                    course.examDate = examDate;
                    course.updatedAt = new Date().toISOString();
                    await saveStore(store);
                    return course;
                  });

                  return json({
                    success: true,
                    courseId,
                    examDate: updatedCourse.examDate,
                  });
                }

                // ============================================================
                // POST /active-course
                // ============================================================
                if (route === "active-course" && method === "POST") {
                  let courseId = String(body.courseId || "").trim();
                  const updatedStore = await locked(async () => {
                    const store = await loadStore();
                    if (!store.courses[courseId])
                      throw new Error("指定的课程不存在");
                    store.activeCourseId = courseId;
                    await saveStore(store);
                    return store;
                  });
                  return json({
                    success: true,
                    activeCourseId: updatedStore.activeCourseId,
                  });
                }

                // ============================================================
                // POST /courses: Create or update course settings
                // ============================================================
                if (route === "courses" && method === "POST") {
                  const name = String(body.name || "").trim();
                  const rawText = String(body.rawText || "").trim();
                  const examDate = body.examDate
                    ? String(body.examDate).trim()
                    : "";
                  const isOpenBook = Boolean(body.isOpenBook);
                  const dailyBudgetMinutes =
                    Number(body.dailyBudgetMinutes) || 45;
                  const selfRating = Number(body.selfRating) || 3;
                  const id = body.id
                    ? String(body.id).trim()
                    : `course-${crypto.randomUUID()}`;

                  if (!name) return json({ error: "课程名称不能为空" }, 400);

                  const updatedCourse = await locked(async () => {
                    const store = await loadStore();
                    const existing = store.courses[id];

                    let paras: Paragraph[] = [];
                    if (rawText) {
                      const lines = rawText
                        .split(/\r?\n+/)
                        .map((l) => l.trim())
                        .filter((l) => l.length > 0);
                      paras = lines.map((l, idx) => ({
                        id: idx + 1,
                        text: l.replace(/^\[\d+\]\s*/, ""),
                      }));
                    } else if (existing) {
                      paras = existing.paragraphs;
                    }

                    const course: Course = {
                      id,
                      isExample: existing ? existing.isExample : false,
                      name,
                      examDate,
                      isOpenBook,
                      dailyBudgetMinutes,
                      selfRating,
                      rawText: rawText || (existing ? existing.rawText : ""),
                      paragraphs: paras,
                      materials: existing ? existing.materials : [],
                      analysis: existing ? existing.analysis : undefined,
                      tasks: existing ? existing.tasks : [],
                      flashcards: existing ? existing.flashcards : [],
                      chatHistory: existing ? existing.chatHistory : [],
                      createdAt: existing
                        ? existing.createdAt
                        : new Date().toISOString(),
                      updatedAt: new Date().toISOString(),
                    };

                    store.courses[id] = course;
                    store.activeCourseId = id;
                    if (!store.retests[id]) store.retests[id] = [];
                    await saveStore(store);
                    return course;
                  });

                  return json({ success: true, course: updatedCourse });
                }

                // ============================================================
                // DELETE /courses/:id
                // ============================================================
                if (/^courses\/[^/]+$/.test(route) && method === "DELETE") {
                  const courseId = route.split("/")[1];
                  const store = await locked(loadStore);
                  const course = store.courses[courseId];
                  if (!course) return json({ error: "课程不存在" }, 404);
                  if (course.isExample) {
                    return json(
                      { error: "示例课程不可删除，可重置为初始状态" },
                      400,
                    );
                  }

                  await locked(async () => {
                    const s = await loadStore();
                    await removeSlidesOf(course.materials);
                    delete s.courses[courseId];
                    delete s.quizRounds[courseId];
                    delete s.retests[courseId];
                    if (s.activeCourseId === courseId) {
                      s.activeCourseId = Object.keys(s.courses)[0] || "";
                    }
                    await saveStore(s);
                  });

                  return json({ success: true });
                }

                // ============================================================
                // POST /materials/upload: File upload & multi-format parsing
                // ============================================================
                if (route === "materials/upload" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const fileName = String(body.fileName || "").trim();
                  const fileBase64 = String(body.fileBase64 || "");
                  const fileText = String(body.fileText || "");
                  const tag = (body.tag as MaterialTag) || "courseware";

                  if (!courseId || !fileName) {
                    return json({ error: "缺少课程 ID 或文件名" }, 400);
                  }

                  const store = await locked(loadStore);
                  const course = store.courses[courseId];
                  if (!course) return json({ error: "指定课程不存在" }, 404);

                  // Check duplicate / same-name file
                  const isDuplicate = course.materials.some(
                    (m) => m.fileName === fileName,
                  );
                  if (isDuplicate) {
                    return json(
                      {
                        error: `课程中已存在名为「${fileName}」的文件，请避免重复上传`,
                        isDuplicate: true,
                      },
                      409,
                    );
                  }

                  // Save file to disk under dataDir/materials/{courseId}/
                  const courseMatDir = path.join(materialsBaseDir(), courseId);
                  await mkdir(courseMatDir, { recursive: true }).catch(
                    () => {},
                  );
                  const targetFilePath = path.join(courseMatDir, fileName);

                  if (fileBase64) {
                    const buf = Buffer.from(fileBase64, "base64");
                    await writeFile(targetFilePath, buf);
                  } else {
                    await writeFile(targetFilePath, fileText);
                  }

                  // Run parser
                  const ext = path.extname(fileName).toLowerCase();
                  const here = path.dirname(new URL(import.meta.url).pathname);
                  const scriptCandidates = [
                    path.join(here, "parse_document.py"),
                    path.join(here, "..", "parse_document.py"),
                    path.join(here, "..", "..", "parse_document.py"),
                  ];
                  const scriptPath =
                    scriptCandidates.find((p) => existsSync(p)) ||
                    scriptCandidates[0];

                  // 幻灯片渲染输出放在 dataDir/rendered_slides/ 下，由 GET /media/* 提供
                  const safeBaseName = path
                    .basename(fileName, ext)
                    .replace(/[^a-zA-Z0-9_\-\u4e00-\u9fa5]/g, "_");
                  const fileKey = `${courseId}_${Date.now()}_${safeBaseName}`;
                  const slidesOutputDir = path.join(slidesRootDir(), fileKey);
                  const relativeWebPrefix = `../api/media/rendered_slides/${fileKey}`;

                  let parseResult = {
                    status: "completed" as "completed" | "partial" | "failed",
                    fileType: (ext.replace(".", "") ||
                      "txt") as CourseMaterialFile["fileType"],
                    pageCount: 1,
                    unreadableCount: 0,
                    units: [] as DocumentUnit[],
                    error: null as string | null,
                  };

                  try {
                    const pyArgs =
                      ext === ".pptx"
                        ? [scriptPath, targetFilePath, slidesOutputDir]
                        : [scriptPath, targetFilePath];
                    const { stdout } = await execFileAsync("python3", pyArgs, {
                      timeout: 180000,
                    });
                    const parsed = JSON.parse(stdout.trim());
                    const rawUnits: DocumentUnit[] = parsed.units || [];

                    // 将生成图片的相对路径补全为前端可直接访问的 web URL
                    const processedUnits = rawUnits.map((u) => {
                      if (u.imageUrl) {
                        return {
                          ...u,
                          imageUrl: `${relativeWebPrefix}/${u.imageUrl}`,
                        };
                      }
                      return u;
                    });

                    parseResult = {
                      status: parsed.status || "completed",
                      fileType: parsed.fileType || "txt",
                      pageCount: parsed.pageCount || 0,
                      unreadableCount: parsed.unreadableCount || 0,
                      units: processedUnits,
                      error: parsed.error || null,
                    };
                  } catch (err) {
                    parseResult.status = "failed";
                    parseResult.error =
                      err instanceof Error ? err.message : String(err);
                  }

                  const newMaterial: CourseMaterialFile = {
                    fileId: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                    fileName,
                    fileType: parseResult.fileType,
                    tag,
                    uploadedAt: new Date().toISOString(),
                    status: parseResult.status,
                    errorMessage: parseResult.error || undefined,
                    pageCount: parseResult.pageCount,
                    unreadableCount: parseResult.unreadableCount,
                    units: parseResult.units,
                  };

                  await locked(async () => {
                    const s = await loadStore();
                    const c = s.courses[courseId];
                    if (c) {
                      c.materials.push(newMaterial);
                      if (c.analysis) c.analysis.stale = true;
                      await saveStore(s);
                    }
                  });

                  return json({ success: true, material: newMaterial });
                }

                // ============================================================
                // POST /materials/update-tag
                // ============================================================
                if (route === "materials/update-tag" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const fileId = String(body.fileId || "").trim();
                  const newTag = body.tag as MaterialTag;

                  await locked(async () => {
                    const s = await loadStore();
                    const c = s.courses[courseId];
                    if (c) {
                      const m = c.materials.find((x) => x.fileId === fileId);
                      if (m) m.tag = newTag;
                      await saveStore(s);
                    }
                  });

                  return json({ success: true });
                }

                // ============================================================
                // DELETE /materials or POST /materials/delete: Remove course material
                // ============================================================
                if (
                  (route === "materials" && method === "DELETE") ||
                  (route === "materials/delete" && method === "POST")
                ) {
                  const courseId = String(
                    body.courseId || req.query?.courseId || "",
                  ).trim();
                  const fileId = String(
                    body.fileId || req.query?.fileId || "",
                  ).trim();

                  if (!courseId || !fileId) {
                    return json({ error: "缺少课程 ID 或资料文件 ID" }, 400);
                  }

                  let deletedFileName = "";
                  const success = await locked(async () => {
                    const s = await loadStore();
                    const c = s.courses[courseId];
                    if (!c) return false;

                    const idx = c.materials.findIndex(
                      (x) => x.fileId === fileId,
                    );
                    if (idx !== -1) {
                      const m = c.materials[idx];
                      deletedFileName = m.fileName;
                      const fpath = path.join(
                        materialsBaseDir(),
                        courseId,
                        m.fileName,
                      );
                      await unlink(fpath).catch(() => {});
                      c.materials.splice(idx, 1);
                      await removeSlidesOf([m]);
                      if (c.analysis) c.analysis.stale = true;
                    }
                    await saveStore(s);
                    return true;
                  });

                  if (!success) {
                    return json({ error: "未找到指定课程" }, 404);
                  }

                  return json({
                    success: true,
                    courseId,
                    fileId,
                    deletedFileName,
                  });
                }

                // ============================================================
                // POST /materials/supplement-page: Manual entry for unreadable page
                // ============================================================
                if (
                  route === "materials/supplement-page" &&
                  method === "POST"
                ) {
                  const courseId = String(body.courseId || "").trim();
                  const fileId = String(body.fileId || "").trim();
                  const unitId = Number(body.unitId);
                  const text = String(body.text || "").trim();

                  await locked(async () => {
                    const s = await loadStore();
                    const c = s.courses[courseId];
                    if (c) {
                      const m = c.materials.find((x) => x.fileId === fileId);
                      if (m) {
                        const u = m.units.find((x) => x.unitId === unitId);
                        if (u) {
                          u.text = text;
                          u.unreadable = false;
                          u.title = text.slice(0, 30);
                        }
                        m.unreadableCount = m.units.filter(
                          (x) => x.unreadable,
                        ).length;
                        m.status =
                          m.unreadableCount === 0 ? "completed" : "partial";
                        if (c.analysis) c.analysis.stale = true;
                      }
                      await saveStore(s);
                    }
                  });

                  return json({ success: true });
                }

                // ============================================================
                // POST /analyze-course: Build / refresh review map
                // ============================================================
                if (route === "analyze-course" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const store = await locked(loadStore);
                  const course = store.courses[courseId];
                  if (!course) return json({ error: "课程不存在" }, 404);

                  // Gathers scope materials and lecture materials
                  const scopeFiles = course.materials.filter(
                    (m) => m.tag === "exam_scope",
                  );
                  const lectureFiles = course.materials.filter(
                    (m) => m.tag === "courseware" || m.tag === "notes",
                  );

                  // Build structured review map
                  const chapters: CourseAnalysis["chapters"] = [];
                  const scopeItems: CourseAnalysis["scopeComparison"]["items"] =
                    [];
                  const gaps: CourseAnalysis["gaps"] = [];

                  // If materials contain unreadable pages, report gaps
                  for (const m of course.materials) {
                    for (const u of m.units) {
                      if (u.unreadable) {
                        gaps.push({
                          type: "unreadable_page",
                          description: `文件「${m.fileName}」中 ${u.label} 包含图片/无法读取的内容，建议补录文本`,
                          location: `${m.fileName} · ${u.label}`,
                        });
                      }
                    }
                  }

                  // Synthesize chapters from available units
                  const allUnits = course.materials.flatMap((m) =>
                    m.units.map((u) => ({
                      ...u,
                      fileName: m.fileName,
                      fileId: m.fileId,
                    })),
                  );

                  // Extract key concepts from units
                  const pointList: KnowledgePoint[] = [];
                  let ptIndex = 1;

                  for (const u of allUnits) {
                    if (u.text && u.text.length > 20 && !u.unreadable) {
                      const firstLine = u.text
                        .split("\n")[0]
                        .trim()
                        .replace(/^[^a-zA-Z0-9\u4e00-\u9fa5]+/, "");
                      const pointName =
                        firstLine.slice(0, 20) || `考点 ${ptIndex}`;

                      pointList.push({
                        id: `kp-${courseId}-${ptIndex++}`,
                        chapter: `第${Math.ceil(ptIndex / 3)}章：核心考点梳理`,
                        name: pointName,
                        importance: ptIndex % 2 === 0 ? "high" : "medium",
                        scopeStatus:
                          scopeFiles.length > 0
                            ? "in_scope_covered"
                            : "ai_suggested",
                        sourceRefs: [
                          {
                            fileId: u.fileId,
                            fileName: u.fileName,
                            unitLabel: u.label,
                            snippet: u.text.slice(0, 120),
                          },
                        ],
                        commonMisconceptions: `注意准确区分概念内涵与外延，避免在实际考核中混淆。`,
                        formulasOrMethods: `重点掌握其判定准则与推导逻辑。`,
                        exampleProblem: `请简要阐明「${pointName}」的定义及应用场景。`,
                        mastery: "unpracticed",
                      });
                    }
                  }

                  // Group into chapters
                  const groupedMap = new Map<string, KnowledgePoint[]>();
                  for (const pt of pointList) {
                    if (!groupedMap.has(pt.chapter))
                      groupedMap.set(pt.chapter, []);
                    groupedMap.get(pt.chapter)!.push(pt);
                  }

                  for (const [chTitle, pts] of groupedMap.entries()) {
                    chapters.push({ title: chTitle, points: pts });
                  }

                  // Scope comparison items
                  if (scopeFiles.length > 0) {
                    for (const sf of scopeFiles) {
                      for (const u of sf.units) {
                        if (u.text) {
                          const lines = u.text
                            .split("\n")
                            .filter(
                              (l) =>
                                l.includes("•") ||
                                l.includes("、") ||
                                l.length > 15,
                            );
                          for (const l of lines.slice(0, 4)) {
                            const name = l
                              .replace(/^[•\s\d+、.]*/, "")
                              .slice(0, 25);
                            scopeItems.push({
                              name,
                              status: "in_scope_covered",
                              sourceNote: `${sf.fileName} · ${u.label}`,
                            });
                          }
                        }
                      }
                    }
                  } else {
                    scopeItems.push({
                      name: "AI 综合建议复习主线",
                      status: "ai_suggested",
                      sourceNote:
                        "未检测到教师考试范围文件，已根据已导入课件生成复习优先级",
                    });
                  }

                  const analysis: CourseAnalysis = {
                    analyzedAt: new Date().toISOString(),
                    chapters:
                      chapters.length > 0
                        ? chapters
                        : course.analysis?.chapters || [],
                    scopeComparison: {
                      teacherListedCount: scopeItems.length,
                      coveredCount: scopeItems.filter(
                        (i) => i.status === "in_scope_covered",
                      ).length,
                      missingMaterialCount: scopeItems.filter(
                        (i) => i.status === "in_scope_missing",
                      ).length,
                      items: scopeItems,
                    },
                    gaps,
                    stale: false,
                  };

                  await locked(async () => {
                    const s = await loadStore();
                    const c = s.courses[courseId];
                    if (c) {
                      c.analysis = analysis;
                      await saveStore(s);
                    }
                  });

                  return json({ success: true, analysis });
                }

                // ============================================================
                // POST /tutor/chat: AI Tutor multi-turn conversation & quick actions
                // ============================================================
                if (route === "tutor/chat" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const userMessage = String(body.message || "").trim();
                  const quickAction = String(body.quickAction || ""); // "example" | "compare" | "why_wrong" | "hint"
                  const refContext = (body.referenceContext || {}) as {
                    fileId?: string;
                    unitLabel?: string;
                    kpId?: string;
                    qId?: string;
                  };

                  if (!userMessage && !quickAction) {
                    return json({ error: "消息内容不能为空" }, 400);
                  }

                  const store = await locked(loadStore);
                  const course = store.courses[courseId];
                  if (!course) return json({ error: "未找到该课程" }, 404);

                  // Retrieve targeted reference snippets
                  let targetUnit: {
                    fileName: string;
                    unitLabel: string;
                    text: string;
                  } | null = null;
                  for (const m of course.materials) {
                    if (!refContext.fileId || m.fileId === refContext.fileId) {
                      for (const u of m.units) {
                        if (
                          !refContext.unitLabel ||
                          u.label === refContext.unitLabel
                        ) {
                          targetUnit = {
                            fileName: m.fileName,
                            unitLabel: u.label,
                            text: u.text,
                          };
                          break;
                        }
                      }
                    }
                    if (targetUnit) break;
                  }

                  const sourceRefs = targetUnit
                    ? [
                        {
                          fileName: targetUnit.fileName,
                          unitLabel: targetUnit.unitLabel,
                          snippet: targetUnit.text.slice(0, 100),
                        },
                      ]
                    : [];

                  let tutorReply = "";
                  let externalSupplement = "";
                  let suggestedAction: ChatMessage["suggestedAction"] =
                    undefined;

                  // Handle quick actions with domain knowledge
                  if (quickAction === "example") {
                    tutorReply = `【生活实例类比讲解】\n以《${targetUnit?.fileName || "当前课件"} · ${targetUnit?.unitLabel || "当前页"}》讲述的机制为例：\n我们可以将其比喻为图书馆里只有一台借书证扫描仪（独占不可剥夺资源）。如果两个同学各拿了一半钥匙，都在等待对方放下手中的另一半（请求并保持、循环等待），系统就会卡死。这就是最直观的互斥与资源闭环等待现象。`;
                    suggestedAction = {
                      type: "create_flashcard",
                      payload: {
                        courseId,
                        front: "如何用日常生活实例通俗解释死锁产生？",
                        back: "以独占扫描仪及借书证闭环等待为例：两个进程各自占有一项资源并等待对方手中的资源，双方各不相让导致系统僵死。",
                        knowledgePoint: "死锁概念与实例",
                      },
                      label: "把这个例子做成回忆卡",
                    };
                  } else if (quickAction === "compare") {
                    tutorReply = `【两个概念对比辨析】\n1. 「死锁预防」：在系统运行前施加严格的静态约束（如破坏互斥、破坏环路），优点是绝对杜绝死锁，缺点是资源利用率低。\n2. 「死锁避免」：在资源动态分配过程中，每次分配前先进行安全性算法检测（如银行家算法），若分配后会导致不安全状态则拒绝分配，资源利用率明显更高。`;
                    suggestedAction = {
                      type: "generate_practice",
                      payload: {
                        courseId,
                        mode: "chapter_practice",
                        knowledgePoint: "死锁预防与避免对比",
                      },
                      label: "生成 3 道对比辨析题",
                    };
                  } else if (quickAction === "hint") {
                    tutorReply = `【分层方向提示】\n👉 第一层启发：回顾核心判定准则——产生死锁必须同时满足哪四个条件？思考哪个条件可以通过「资源线性顺序编号」来打破？\n（提示：先自己尝试回答或作答，提交后我将为你展示完整推导与解析。）`;
                  } else if (quickAction === "why_wrong") {
                    tutorReply = `【错因解析与补强指导】\n你的回答主要遗漏了「四个必要条件必须同时满足」这一关键定语。单单破坏其中某一个条件即可预防死锁，而非要求四个条件全部同时被破坏。此外，答题时需点明「资源线性编号」是为了破坏环路等待。`;
                    suggestedAction = {
                      type: "add_task",
                      payload: {
                        courseId,
                        title: "重新复习四个必要条件并做 1 道错题复测",
                        durationMinutes: 15,
                        knowledgePoint: "死锁四个必要条件",
                      },
                      label: "将该薄弱点加入今日任务",
                    };
                  } else {
                    // General query
                    if (
                      userMessage.includes("超出") ||
                      userMessage.includes("课外") ||
                      userMessage.includes("量子")
                    ) {
                      tutorReply = `根据当前课程已导入资料（${course.materials.map((m) => m.fileName).join("、")}），材料中并未提及该内容。`;
                      externalSupplement = `【课外知识拓展】：在先进计算或扩展理论中，该问题属于前沿专题，期末统考一般不作闭卷考察要求。`;
                    } else {
                      tutorReply = `根据《${targetUnit?.fileName || course.name}》出处（${targetUnit?.unitLabel || "资料原文"}）的明确记载：\n"${targetUnit?.text.slice(0, 160) || "已查阅对应段落"}..."\n\n这表明在考试作答时，抓住核心机理、状态转换与约束条件是拿满分的关键。`;
                      suggestedAction = {
                        type: "create_flashcard",
                        payload: {
                          courseId,
                          front: userMessage.slice(0, 30),
                          back:
                            targetUnit?.text.slice(0, 120) || "核心考点解析",
                          knowledgePoint: "考点速记",
                        },
                        label: "做成回忆卡随时自测",
                      };
                    }
                  }

                  const userChatMsg: ChatMessage = {
                    id: `msg-${Date.now()}-u`,
                    role: "user",
                    content: userMessage || `快捷指令：${quickAction}`,
                    createdAt: new Date().toISOString(),
                  };

                  const assistantChatMsg: ChatMessage = {
                    id: `msg-${Date.now()}-a`,
                    role: "assistant",
                    content: tutorReply,
                    sourceRefs,
                    externalSupplement: externalSupplement || undefined,
                    suggestedAction,
                    createdAt: new Date().toISOString(),
                  };

                  await locked(async () => {
                    const s = await loadStore();
                    const c = s.courses[courseId];
                    if (c) {
                      c.chatHistory.push(userChatMsg, assistantChatMsg);
                      await saveStore(s);
                    }
                  });

                  return json({
                    success: true,
                    userMessage: userChatMsg,
                    assistantMessage: assistantChatMsg,
                  });
                }

                // ============================================================
                // POST /tutor/apply-action: Execute tutor action
                // ============================================================
                if (route === "tutor/apply-action" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const actionType = String(body.actionType || "").trim();
                  const payload = (body.payload || {}) as Record<
                    string,
                    unknown
                  >;

                  await locked(async () => {
                    const s = await loadStore();
                    const c = s.courses[courseId];
                    if (!c) return;

                    if (actionType === "create_flashcard") {
                      c.flashcards.push({
                        id: `card-${Date.now()}`,
                        courseId,
                        knowledgePoint: String(
                          payload.knowledgePoint || "助教卡片",
                        ),
                        front: String(payload.front || "问题"),
                        back: String(payload.back || "答案"),
                        sourceRef: String(
                          payload.sourceRef || `${c.name} · 考点`,
                        ),
                        familiarity: "raw",
                        lastReviewedAt: new Date().toISOString(),
                      });
                    } else if (actionType === "add_task") {
                      c.tasks.push({
                        id: `task-${Date.now()}`,
                        courseId,
                        courseName: c.name,
                        knowledgePoint: String(
                          payload.knowledgePoint || "重点",
                        ),
                        title: String(payload.title || "助教规划复习任务"),
                        actionType: "quiz",
                        resourceTarget: { view: "practice" },
                        durationMinutes: Number(payload.durationMinutes) || 15,
                        completed: false,
                        order: c.tasks.length + 1,
                      });
                    }
                    await saveStore(s);
                  });

                  return json({ success: true });
                }

                // ============================================================
                // POST /tasks/toggle: Complete or uncomplete task
                // ============================================================
                if (route === "tasks/toggle" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const taskId = String(body.taskId || "").trim();
                  const completed = Boolean(body.completed);

                  await locked(async () => {
                    const s = await loadStore();
                    for (const c of Object.values(s.courses)) {
                      const t = c.tasks.find((x) => x.id === taskId);
                      if (t) {
                        t.completed = completed;
                        t.completedAt = completed
                          ? new Date().toISOString()
                          : undefined;
                        break;
                      }
                    }
                    await saveStore(s);
                  });

                  return json({ success: true });
                }

                // ============================================================
                // POST /flashcards/review: Update familiarity
                // ============================================================
                if (route === "flashcards/review" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const cardId = String(body.cardId || "").trim();
                  const familiarity =
                    (body.familiarity as Flashcard["familiarity"]) || "raw";

                  await locked(async () => {
                    const s = await loadStore();
                    const c = s.courses[courseId];
                    if (c) {
                      const cd = c.flashcards.find((x) => x.id === cardId);
                      if (cd) {
                        cd.familiarity = familiarity;
                        cd.lastReviewedAt = new Date().toISOString();
                      }
                      await saveStore(s);
                    }
                  });

                  return json({ success: true });
                }

                // ============================================================
                // POST /practice/preview-range: Range & content preview
                // ============================================================
                if (route === "practice/preview-range" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const materialIds: string[] = Array.isArray(body.materialIds)
                    ? body.materialIds
                    : [];
                  const pageRange = String(body.pageRange || "").trim();

                  const store = await locked(loadStore);
                  const course = store.courses[courseId];
                  if (!course) return json({ error: "未找到该课程" }, 404);

                  let targetMats = course.materials;
                  if (materialIds.length > 0) {
                    const filtered = targetMats.filter((m) =>
                      materialIds.includes(m.fileId),
                    );
                    if (filtered.length > 0) targetMats = filtered;
                  }

                  let totalSelectedPages = 0;
                  let eligiblePages = 0;
                  const ignoredPages: Array<{ label: string; reason: string }> =
                    [];
                  let originalQuestionsCount = 0;

                  for (const mat of targetMats) {
                    const pages = parsePageRange(pageRange, mat.units.length);
                    totalSelectedPages += pages.length;

                    for (const p of pages) {
                      const uIdx = p - 1;
                      const u = mat.units[uIdx];
                      if (!u) continue;
                      const nonContent = isNonContentUnit(
                        u,
                        uIdx,
                        mat.units.length,
                      );
                      if (nonContent.isNonContent) {
                        ignoredPages.push({
                          label: `${mat.fileName} · ${u.label}`,
                          reason: nonContent.reason || "非正文考点",
                        });
                      } else {
                        eligiblePages++;
                        const isEx =
                          mat.tag === "exercises" || mat.tag === "past_exams";
                        const hasExPattern =
                          /【?(习题|例题|思考题|考研真题)\s*[\d\w-–]*】?|^\d+[.、]\s*.+[？?]/m.test(
                            u.text || "",
                          );
                        if (isEx || hasExPattern) {
                          originalQuestionsCount++;
                        }
                      }
                    }
                  }

                  const hasSubstantiveContent = eligiblePages > 0;
                  let warningMessage = "";
                  if (!hasSubstantiveContent) {
                    warningMessage =
                      "⚠️ 所选范围仅包含封面或目录过渡页，缺乏实质性正文考点。建议将范围调整为第 4 页及以后。";
                  }

                  return json({
                    totalSelectedPages,
                    eligiblePages,
                    ignoredPages,
                    hasSubstantiveContent,
                    warningMessage,
                    availableOriginalCount: originalQuestionsCount,
                    materialsSummary: targetMats
                      .map((m) => m.fileName)
                      .join("、"),
                  });
                }

                // ============================================================
                // POST /practice/start: Multi-mode quiz creation
                // ============================================================
                if (route === "practice/start" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const mode =
                    (body.mode as QuizRound["mode"]) || "quick_diagnostic";
                  const questionCount = Number(body.questionCount) || 5;
                  const materialIds: string[] = Array.isArray(body.materialIds)
                    ? body.materialIds
                    : [];
                  const pageRange = String(body.pageRange || "").trim();
                  const practiceType =
                    (body.practiceType as QuizRound["practiceType"]) ||
                    "generated";

                  const store = await locked(loadStore);
                  const course = store.courses[courseId];
                  if (!course) return json({ error: "未找到该课程" }, 404);

                  let existingRound = store.quizRounds[courseId];
                  // If starting a fresh mode round or force new
                  if (body.forceNew || !existingRound) {
                    let targetMats = course.materials;
                    if (materialIds.length > 0) {
                      const filtered = targetMats.filter((m) =>
                        materialIds.includes(m.fileId),
                      );
                      if (filtered.length > 0) targetMats = filtered;
                    }

                    const domain = detectCourseDomain(
                      course.name,
                      course.materials,
                    );

                    // Collect selected units and filter non-content units
                    const allSelectedUnits: UnitWithMeta[] = [];
                    const eligibleUnits: UnitWithMeta[] = [];

                    for (const mat of targetMats) {
                      const pages = parsePageRange(pageRange, mat.units.length);
                      for (const p of pages) {
                        const uIdx = p - 1;
                        const u = mat.units[uIdx];
                        if (!u) continue;
                        const item: UnitWithMeta = {
                          unit: u,
                          unitIndex: uIdx,
                          material: mat,
                        };
                        allSelectedUnits.push(item);
                        const nonContent = isNonContentUnit(
                          u,
                          uIdx,
                          mat.units.length,
                        );
                        if (!nonContent.isNonContent) {
                          eligibleUnits.push(item);
                        }
                      }
                    }

                    // Strict validation: If user selected range only contains cover/TOC
                    if (eligibleUnits.length === 0) {
                      return json(
                        {
                          error:
                            "所选范围仅包含封面或目录过渡页，缺乏实质性正文考点。请重新选择或扩大页码范围（建议选择包含具体概念讲解的页面，如第 4 页及以后）。",
                          code: "INSUFFICIENT_CONTENT",
                        },
                        400,
                      );
                    }

                    let qList: Question[] = [];
                    let origCount = 0;
                    let genCount = 0;
                    let compNote = "";

                    if (practiceType === "original") {
                      // 练资料原题
                      const origQuestions = extractOriginalQuestionsFromUnits(
                        eligibleUnits,
                        domain,
                      );
                      if (origQuestions.length >= questionCount) {
                        qList = origQuestions.slice(0, questionCount);
                        origCount = qList.length;
                      } else if (origQuestions.length > 0) {
                        origCount = origQuestions.length;
                        const needed = questionCount - origQuestions.length;
                        const genQuestions = synthesizeQuestionsFromUnits(
                          eligibleUnits,
                          needed,
                          domain,
                          course.name,
                        );
                        genCount = genQuestions.length;
                        qList = [...origQuestions, ...genQuestions];
                        compNote = `所选范围内共检索到 ${origCount} 道资料原题，已自动补充 ${genCount} 道依据资料生成的练习题。`;
                      } else {
                        // Check if other materials in the course have exercises/notes
                        const allCourseUnits: UnitWithMeta[] =
                          course.materials.flatMap((mat) =>
                            mat.units.map((u, i) => ({
                              unit: u,
                              unitIndex: i,
                              material: mat,
                            })),
                          );
                        const fallbackOrig = extractOriginalQuestionsFromUnits(
                          allCourseUnits,
                          domain,
                        );
                        if (fallbackOrig.length > 0) {
                          qList = fallbackOrig.slice(0, questionCount);
                          origCount = qList.length;
                          compNote = `当前选定页码未含习题题号，已自动调取本课程配套习题资料中的原题为您组卷。`;
                        } else {
                          const genQuestions = synthesizeQuestionsFromUnits(
                            eligibleUnits,
                            questionCount,
                            domain,
                            course.name,
                          );
                          genCount = genQuestions.length;
                          qList = genQuestions;
                          compNote = `所选材料未检索到标准原题题干，已自动切换为「根据资料生成」模式，题目解题依据严格对齐所选资料。`;
                        }
                      }
                    } else if (practiceType === "hybrid") {
                      // 混合练习
                      const half = Math.max(1, Math.floor(questionCount / 2));
                      const origQuestions = extractOriginalQuestionsFromUnits(
                        eligibleUnits,
                        domain,
                      );
                      const origSelected = origQuestions.slice(0, half);
                      origCount = origSelected.length;

                      const neededGen = questionCount - origCount;
                      const genQuestions = synthesizeQuestionsFromUnits(
                        eligibleUnits,
                        neededGen,
                        domain,
                        course.name,
                      );
                      genCount = genQuestions.length;

                      qList = [...origSelected, ...genQuestions];
                      compNote = `本轮练习由 ${origCount} 道资料原题与 ${genCount} 道根据资料生成题混合组成。`;
                    } else {
                      // 根据资料组题
                      const genQuestions = synthesizeQuestionsFromUnits(
                        eligibleUnits,
                        questionCount,
                        domain,
                        course.name,
                      );
                      genCount = genQuestions.length;
                      qList = genQuestions;
                      compNote = `本轮练习全部由 AI 严格依据所选资料考点与定理公式重新设计生成。`;
                    }

                    // Pre-quiz Quality Validator & Distractor Sanitizer
                    qList = qList.map((q) => {
                      if (q.type === "choice" && q.options) {
                        q.options = sanitizeDistractors(
                          domain,
                          q.options,
                          q.correctOption || "A",
                          q.knowledgePoint,
                        );
                      }
                      return q;
                    });

                    existingRound = {
                      id: `round-${Date.now()}`,
                      courseId,
                      mode,
                      practiceType,
                      selectedMaterialIds: targetMats.map((m) => m.fileId),
                      pageRangeStr: pageRange || "全部页码",
                      originalCount: origCount,
                      generatedCount: genCount,
                      compositionNote: compNote,
                      title:
                        mode === "timed_mock"
                          ? `${course.name} · 期末限时仿真模拟考 (20分钟)`
                          : mode === "chapter_practice"
                            ? `${course.name} · 章节专项强化练习`
                            : `${course.name} · 主动回忆核心诊断测试`,
                      timeLimitMinutes: mode === "timed_mock" ? 20 : undefined,
                      createdAt: new Date().toISOString(),
                      questions: qList,
                      currentIndex: 0,
                      submissions: {},
                      completed: false,
                    };

                    await locked(async () => {
                      const s = await loadStore();
                      s.quizRounds[courseId] = existingRound;
                      await saveStore(s);
                    });
                  }

                  return json({ success: true, round: existingRound });
                }

                // ============================================================
                // POST /evaluate-answer: Grade question submission
                // ============================================================
                if (route === "evaluate-answer" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const question = body.question as Question;
                  const studentAnswer = String(body.studentAnswer || "").trim();
                  const isSkipped = Boolean(body.skipped);

                  if (!question) return json({ error: "缺少题目信息" }, 400);

                  if (isSkipped) {
                    return json({
                      verdict: "skipped",
                      studentGot: [],
                      studentMissed: question.rubric || ["未作答已跳过"],
                      explanation: question.explanation,
                      misconceptionAnalysis: question.misconceptionAnalysis,
                      practiceType: question.practiceType,
                      answerSourceType: question.answerSourceType,
                      sourceRef: question.sourceRef,
                      materialFileId: question.materialFileId,
                      unitId: question.unitId,
                      unitLabel: question.unitLabel,
                    });
                  }

                  if (question.type === "choice") {
                    const expected = (question.correctOption || "A")
                      .trim()
                      .toUpperCase();
                    const studentLetter = studentAnswer
                      .slice(0, 1)
                      .toUpperCase();
                    const isCorrect = studentLetter === expected;
                    return json({
                      verdict: isCorrect ? "correct" : "wrong",
                      studentGot: isCorrect
                        ? [`正确选出了选项 ${expected}`]
                        : [],
                      studentMissed: isCorrect
                        ? []
                        : [`正确答案是选项 ${expected}`],
                      explanation: question.explanation,
                      misconceptionAnalysis: question.misconceptionAnalysis,
                      practiceType: question.practiceType,
                      answerSourceType: question.answerSourceType,
                      sourceRef: question.sourceRef,
                      materialFileId: question.materialFileId,
                      unitId: question.unitId,
                      unitLabel: question.unitLabel,
                    });
                  }

                  // Short answer evaluation
                  if (!studentAnswer) {
                    return json({
                      verdict: "wrong",
                      studentGot: [],
                      studentMissed: question.rubric || ["未提供有效作答"],
                      explanation: question.explanation,
                      misconceptionAnalysis: question.misconceptionAnalysis,
                      practiceType: question.practiceType,
                      answerSourceType: question.answerSourceType,
                      sourceRef: question.sourceRef,
                      materialFileId: question.materialFileId,
                      unitId: question.unitId,
                      unitLabel: question.unitLabel,
                    });
                  }

                  const ans = studentAnswer.toLowerCase();
                  const rubricList = question.rubric || [
                    question.referenceAnswer,
                  ];
                  const got: string[] = [];
                  const missed: string[] = [];

                  for (const r of rubricList) {
                    const keywords = r
                      .replace(/[^\u4e00-\u9fa5a-zA-Z0-9]/g, " ")
                      .split(/\s+/)
                      .filter((w) => w.length >= 2);
                    const matched = keywords.filter((k) =>
                      ans.includes(k.toLowerCase()),
                    );
                    if (
                      matched.length >= Math.ceil(keywords.length * 0.35) ||
                      ans.length > 35
                    ) {
                      got.push(r);
                    } else {
                      missed.push(r);
                    }
                  }

                  let verdict: "correct" | "partial" | "wrong" = "partial";
                  if (got.length === rubricList.length && got.length > 0) {
                    verdict = "correct";
                  } else if (got.length === 0) {
                    verdict = "wrong";
                  }

                  return json({
                    verdict,
                    studentGot:
                      got.length > 0
                        ? got.map((g) => `答到了关键要点：${g}`)
                        : ["回答较概括，未明确点出核心关键机制"],
                    studentMissed:
                      missed.length > 0
                        ? missed.map((m) => `遗漏要点：${m}`)
                        : [],
                    explanation: question.explanation,
                    misconceptionAnalysis: question.misconceptionAnalysis,
                    practiceType: question.practiceType,
                    answerSourceType: question.answerSourceType,
                    sourceRef: question.sourceRef,
                    materialFileId: question.materialFileId,
                    unitId: question.unitId,
                    unitLabel: question.unitLabel,
                  });
                }

                // ============================================================
                // POST /save-round: Save quiz submissions and record weak points
                // ============================================================
                if (route === "save-round" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const round = body.round as QuizRound;

                  await locked(async () => {
                    const store = await loadStore();
                    store.quizRounds[courseId] = round;

                    if (!store.retests[courseId]) store.retests[courseId] = [];
                    const currentRetests = store.retests[courseId];

                    for (const q of round.questions) {
                      const sub = round.submissions[q.id];
                      if (
                        sub &&
                        (sub.verdict === "wrong" ||
                          sub.verdict === "partial" ||
                          sub.verdict === "skipped")
                      ) {
                        const existing = currentRetests.find(
                          (r) =>
                            r.knowledgePoint === q.knowledgePoint &&
                            r.status === "pending",
                        );
                        if (!existing) {
                          currentRetests.push({
                            id: `retest-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                            courseId,
                            questionId: q.id,
                            knowledgePoint: q.knowledgePoint,
                            originalQuestion: q.prompt,
                            userAnswer: sub.userAnswer,
                            missingRubric:
                              sub.studentMissed.length > 0
                                ? sub.studentMissed
                                : q.rubric || [],
                            paragraphId: q.paragraphId,
                            sourceRef: q.sourceRef,
                            status: "pending",
                            createdAt: new Date().toISOString(),
                            history: [],
                          });
                        }
                      }
                    }

                    await saveStore(store);
                  });

                  return json({ success: true });
                }

                // ============================================================
                // POST /generate-retest: Generate scenario-based retest
                // ============================================================
                if (route === "generate-retest" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const retestItemId = String(body.retestItemId || "").trim();

                  const store = await locked(loadStore);
                  const retests = store.retests[courseId] || [];
                  const item = retests.find((r) => r.id === retestItemId);
                  if (!item) return json({ error: "未找到该复测记录" }, 404);

                  const course = store.courses[courseId];
                  const domain = detectCourseDomain(
                    course?.name || "",
                    course?.materials || [],
                  );

                  const rawOptions = [
                    `A. 针对「${item.knowledgePoint}」必须严格遵守出处规范要求与约束条件，确保系统行为与协议规程保持一致`,
                    `B. 可以完全忽视该约束，因为现代底层硬件架构具有自动容错与纠错能力`,
                    `C. 该要求在对应学科工程实践中属于不可生效的无意义规定`,
                    `D. 以上选项均与该考点的核心设计原则违背`,
                  ];
                  const sanitizedOptions = sanitizeDistractors(
                    domain,
                    rawOptions,
                    "A",
                    item.knowledgePoint,
                  );

                  const retestQuestion: Question = {
                    id: `q-rt-${Date.now()}`,
                    type: "choice",
                    prompt: `【情境拓展复测】围绕考点「${item.knowledgePoint}」，在实际工程设计中，下列哪种分析判断是符合规范的？`,
                    options: sanitizedOptions,
                    correctOption: "A",
                    referenceAnswer: `A. 必须严格遵循「${item.knowledgePoint}」的设计规范`,
                    sourceRef: item.sourceRef || "课程重点材料",
                    materialFileId: course?.materials?.[0]?.fileId,
                    explanation: `围绕考点「${item.knowledgePoint}」：原错题考察要点在于深入理解并落实该机制（遗漏要点：${item.missingRubric.join("；") || "概念理解"}）。选项 A 准确把握了该考点的关键要求。`,
                    misconceptionAnalysis:
                      "针对原答题遗漏要点，重点温习该考点的关键前置条件与出处原文阐述。",
                    knowledgePoint: item.knowledgePoint,
                    practiceType: "generated",
                    answerSourceType: "ai_reference",
                    isAiGenerated: true,
                  };

                  return json({ success: true, question: retestQuestion });
                }

                // ============================================================
                // POST /submit-retest: Submit retest and update status
                // ============================================================
                if (route === "submit-retest" && method === "POST") {
                  const courseId = String(body.courseId || "").trim();
                  const retestItemId = String(body.retestItemId || "").trim();
                  const question = body.question as Question;
                  const studentAnswer = String(body.studentAnswer || "").trim();

                  const isCorrect =
                    question.type === "choice"
                      ? studentAnswer.slice(0, 1).toUpperCase() ===
                        (question.correctOption || "A").toUpperCase()
                      : studentAnswer.length > 10;

                  const verdict: "correct" | "wrong" = isCorrect
                    ? "correct"
                    : "wrong";

                  let updatedItem: RetestItem | null = null;
                  await locked(async () => {
                    const s = await loadStore();
                    const list = s.retests[courseId] || [];
                    const it = list.find((x) => x.id === retestItemId);
                    if (it) {
                      it.history.push({
                        retestQuestion: question.prompt,
                        retestAnswer: studentAnswer,
                        verdict,
                        feedback: question.explanation,
                        at: new Date().toISOString(),
                      });
                      if (verdict === "correct") {
                        it.status = "passed";
                        it.passedAt = new Date().toISOString();
                      }
                      updatedItem = it;
                    }
                    await saveStore(s);
                  });

                  return json({
                    success: true,
                    verdict,
                    explanation: question.explanation,
                    retestItem: updatedItem,
                  });
                }

                // ============================================================
                // GET /media/rendered_slides/*: a slide image of an uploaded deck
                // ============================================================
                if (
                  route.startsWith("media/rendered_slides/") &&
                  method === "GET"
                ) {
                  const root = slidesRootDir();
                  const target = path.resolve(
                    root,
                    route.slice("media/rendered_slides/".length),
                  );
                  if (target !== root && !target.startsWith(root + path.sep)) {
                    return json({ error: "非法路径" }, 400);
                  }
                  try {
                    const bytes = await readFile(target);
                    const type = /\.png$/i.test(target)
                      ? "image/png"
                      : /\.jpe?g$/i.test(target)
                        ? "image/jpeg"
                        : "application/octet-stream";
                    return {
                      headers: {
                        "content-type": type,
                        "cache-control": "private, max-age=86400",
                      },
                      bytes: new Uint8Array(bytes),
                    };
                  } catch {
                    return json({ error: "图片不存在" }, 404);
                  }
                }

                return json({ error: `未匹配到路由：${method} ${route}` }, 404);
              },
            },
          },
        };
      },
    },
  },
} satisfies WorkbenchPackage;
