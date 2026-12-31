/**
 * Recall Lab: the handler the page calls.
 *
 * - A workbench that holds no course yet answers the dashboard with empty state, not an error.
 * - Creating a course keeps it in the workbench's own document, makes it the active course, and
 *   refuses a course with no name.
 * - A practice page range is read the way the dialog offers it, and an unusable range falls back
 *   to every page.
 * - A slide render is served from the data folder with its image type, a file that is not there
 *   answers 404, and a path that leaves the folder is refused.
 */
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import workbench, { parsePageRange } from "../workbenches/recall-lab/index";

interface Reply {
  status?: number;
  body?: any;
  headers?: Record<string, string>;
  bytes?: Uint8Array;
}

let dataDir: string;

/** The handler over a fake host: only the data folder is real. */
function open(model?: ReturnType<typeof mockModel>) {
  const host = {
    dataPaths: () => ({ dataDir, cacheDir: dataDir, stateDir: dataDir }),
    ...model,
  };
  const made = workbench.modules.Workbench.create({
    use: { host },
    effect: () => {},
  } as never) as {
    api: { main: { handle(req: unknown): Promise<Reply> } };
  };
  return (method: string, at: string, body?: unknown) =>
    made.api.main.handle({ method, path: at, query: {}, body });
}

function mockModel(answer: Record<string, unknown>) {
  return {
    createSession: vi.fn(async () => ({
      sessionId: "study-session",
      approvalMode: "deny-all",
    })),
    run: vi.fn(async (_sessionId: string, _messages: { text: string }[]) => {}),
    sessionStatus: () => "idle",
    sessionResult: async () => ({
      status: "completed",
      text: JSON.stringify(answer),
    }),
  };
}

const fileName = "Unit 1's Notes.txt";
const notes =
  "在植物学中，叶绿体利用光能合成有机物，光合作用的原料是水和二氧化碳。";

async function courseWithNotes(call: ReturnType<typeof open>) {
  const {
    body: { course },
  } = await call("POST", "courses", { name: "植物学" });
  const {
    body: { material },
  } = await call("POST", "materials/upload", {
    courseId: course.id,
    fileName,
    fileText: notes,
  });
  return { courseId: course.id as string, fileId: material.fileId as string };
}

beforeEach(async () => {
  dataDir = await mkdtemp(path.join(tmpdir(), "recall-lab-"));
});

afterEach(async () => {
  await rm(dataDir, { recursive: true, force: true });
});

describe("the dashboard", () => {
  it("opens on an empty state when the workbench holds no course", async () => {
    const reply = await open()("GET", "data");

    expect(reply.status).toBeUndefined();
    expect(reply.body.activeCourse).toBeNull();
    expect(reply.body.store.courses).toEqual({});
    expect(reply.body.todayTasks).toEqual([]);
    expect(reply.body.daysLeft).toBeNull();
  });
});

describe("a course", () => {
  it("is kept in the workbench document and becomes the active course", async () => {
    const call = open();
    const reply = await call("POST", "courses", {
      name: "操作系统",
      examDate: "2027-01-10",
      dailyBudgetMinutes: 30,
      selfRating: 3,
    });

    expect(reply.body.success).toBe(true);
    expect(reply.body.course.name).toBe("操作系统");

    const saved = JSON.parse(
      (await readFile(path.join(dataDir, "recall-lab.json"))).toString("utf8"),
    );
    expect(Object.keys(saved.courses)).toEqual([reply.body.course.id]);
    expect(saved.activeCourseId).toBe(reply.body.course.id);
    expect(saved.courses[reply.body.course.id].dailyBudgetMinutes).toBe(30);
  });

  it("is refused without a name", async () => {
    const reply = await open()("POST", "courses", { name: "   " });

    expect(reply.status).toBe(400);
    expect(reply.body.error).toBeTruthy();
  });
});

describe("a practice page range", () => {
  it("covers everything when it says all or nothing usable", () => {
    expect(parsePageRange("", 5)).toEqual([1, 2, 3, 4, 5]);
    expect(parsePageRange("全部", 3)).toEqual([1, 2, 3]);
    expect(parsePageRange("99", 4)).toEqual([1, 2, 3, 4]);
  });

  it("reads the pages, ranges and separators the dialog accepts", () => {
    expect(parsePageRange("1-3, 5", 6)).toEqual([1, 2, 3, 5]);
    expect(parsePageRange("4~9", 6)).toEqual([4, 5, 6]);
    expect(parsePageRange("2，2；3", 5)).toEqual([2, 3]);
  });
});

describe("an uploaded material", () => {
  it("parses an ordinary filename and deletes only the selected material", async () => {
    const call = open();
    const { courseId, fileId } = await courseWithNotes(call);
    const directory = path.join(dataDir, "materials", courseId);
    const otherName = "Other notes.txt";
    await call("POST", "materials/upload", {
      courseId,
      fileName: otherName,
      fileText: "其他资料。",
    });
    const dashboard = await call("GET", "data");
    expect(dashboard.body.activeCourse.materials[0].units[0].text).toBe(notes);
    expect(
      (await readFile(path.join(directory, fileName))).toString("utf8"),
    ).toBe(notes);

    const deleted = await call("POST", "materials/delete", {
      courseId,
      fileId,
    });
    expect(deleted.body.deletedFileName).toBe(fileName);
    await expect(
      readFile(path.join(directory, fileName)),
    ).rejects.toMatchObject({ code: "ENOENT" });
    expect(
      (await readFile(path.join(directory, otherName))).toString("utf8"),
    ).toBe("其他资料。");
  });
});

describe("study responses", () => {
  it("stops before a model request if the host cannot confirm tools are disabled", async () => {
    const model = mockModel({ content: "示例回复" });
    model.createSession.mockResolvedValueOnce({
      sessionId: "study-session",
      approvalMode: "unsupported",
    });
    const call = open(model);
    const { courseId } = await courseWithNotes(call);
    const reply = await call("POST", "tutor/chat", {
      courseId,
      message: "什么是光合作用？",
    });

    expect(reply.status).toBe(502);
    expect(model.run).not.toHaveBeenCalled();
  });

  it("builds a model-backed map with a citation to the actual page", async () => {
    const model = mockModel({
      chapters: [
        {
          title: "植物的营养",
          points: [{ name: "光合作用", source: 1, importance: "high" }],
        },
      ],
    });
    const call = open(model);
    const { courseId, fileId } = await courseWithNotes(call);
    const reply = await call("POST", "analyze-course", { courseId });

    expect(model.createSession).toHaveBeenCalledWith({
      approvalMode: "deny-all",
    });
    expect(model.run.mock.calls[0][1][0].text).toContain(notes);
    expect(reply.body.analysis.chapters[0].points[0]).toMatchObject({
      name: "光合作用",
      sourceRefs: [{ fileId, fileName, snippet: notes }],
    });
  });

  it("uses the selected page in the tutor and only cites supplied material", async () => {
    const model = mockModel({
      content: "叶绿体负责利用光能。",
      sources: [1, 999],
    });
    const call = open(model);
    const { courseId, fileId } = await courseWithNotes(call);
    await call("POST", "materials/upload", {
      courseId,
      fileName: "Other notes.txt",
      fileText: "其他课程内容。",
    });
    const reply = await call("POST", "tutor/chat", {
      courseId,
      message: "哪个结构利用光能？",
      referenceContext: { fileId },
    });

    expect(model.run.mock.calls[0][1][0].text).toContain(notes);
    expect(model.run.mock.calls[0][1][0].text).not.toContain("其他课程内容");
    expect(reply.body.assistantMessage).toMatchObject({
      content: "叶绿体负责利用光能。",
      sourceRefs: [{ fileName, snippet: notes }],
    });
    expect(reply.body.assistantMessage.sourceRefs).toHaveLength(1);
  });

  it("generates a question from the chosen material using the default model", async () => {
    const model = mockModel({
      questions: [
        {
          type: "choice",
          prompt: "哪种细胞结构负责利用光能？",
          options: ["细胞核", "叶绿体", "核糖体", "液泡"],
          correctOption: "B",
          referenceAnswer: "叶绿体",
          explanation: notes,
          knowledgePoint: "光合作用",
          source: 1,
        },
      ],
    });
    const call = open(model);
    const { courseId, fileId } = await courseWithNotes(call);
    await call("POST", "materials/upload", {
      courseId,
      fileName: "other.txt",
      fileText: "未勾选的资料中记录了其他植物的生长条件和实验过程。",
    });
    const reply = await call("POST", "practice/start", {
      courseId,
      materialIds: [fileId],
      questionCount: 1,
      practiceType: "generated",
    });

    expect(model.run.mock.calls[0][1][0].text).toContain(notes);
    expect(model.run.mock.calls[0][1][0].text).not.toContain("未勾选的资料");
    expect(reply.body.round.questions[0]).toMatchObject({
      prompt: "哪种细胞结构负责利用光能？",
      correctOption: "B",
      materialFileId: fileId,
      isAiGenerated: true,
    });
  });
});

describe("practice scope", () => {
  it("rejects stale, mixed and empty selections before preview or generation", async () => {
    const model = mockModel({});
    const call = open(model);
    const a = await courseWithNotes(call);
    const { courseId, fileId } = await courseWithNotes(call);
    await call("POST", "materials/upload", {
      courseId,
      fileName: "other.txt",
      fileText: notes,
    });
    for (const materialIds of [[a.fileId], [fileId, a.fileId], [], fileId]) {
      for (const route of ["practice/preview-range", "practice/start"]) {
        const reply = await call("POST", route, { courseId, materialIds });
        expect(reply.status).toBe(400);
        expect(reply.body.error).toContain("重新选择");
      }
    }
    expect(model.createSession).not.toHaveBeenCalled();
  });

  it("does not borrow an original question outside the selected material or resume a deleted selection", async () => {
    const model = mockModel({});
    const call = open(model);
    const { courseId, fileId } = await courseWithNotes(call);
    const {
      body: { material },
    } = await call("POST", "materials/upload", {
      courseId,
      fileName: "quiz.txt",
      fileText: choiceText,
      tag: "exercises",
    });
    const config = { courseId, practiceType: "original", questionCount: 1 };
    const preview = await call("POST", "practice/preview-range", {
      ...config,
      materialIds: [fileId],
    });
    expect(preview.body.materialsSummary).toBe(fileName);
    expect(preview.body.availableOriginalCount).toBe(0);
    const outside = await call("POST", "practice/start", {
      ...config,
      materialIds: [fileId],
    });
    expect(outside.status).toBe(400);
    const selected = { ...config, materialIds: [material.fileId] };
    const started = await call("POST", "practice/start", selected);
    expect(started.body.round.questions[0].materialFileId).toBe(
      material.fileId,
    );
    await call("POST", "materials/delete", {
      courseId,
      fileId: material.fileId,
    });
    for (const route of ["practice/preview-range", "practice/start"]) {
      expect((await call("POST", route, selected)).status).toBe(400);
    }
    expect(model.run).not.toHaveBeenCalled();
  });
});

const choiceText =
  "例题 1 哪个细胞结构能利用光能合成有机物？ A. DNA B. 叶绿体 C. 细胞核 D. 液泡 【答案】B";

describe("practice grading", () => {
  it("keeps short options and embedded letters, then grades by the imported key", async () => {
    const call = open();
    const { courseId } = await courseWithNotes(call);
    const {
      body: { material },
    } = await call("POST", "materials/upload", {
      courseId,
      fileName: "quiz.txt",
      fileText: choiceText,
      tag: "exercises",
    });
    const reply = await call("POST", "practice/start", {
      courseId,
      materialIds: [material.fileId],
      practiceType: "original",
      questionCount: 1,
    });
    const question = reply.body.round.questions[0];
    expect(question.options).toEqual([
      "A. DNA",
      "B. 叶绿体",
      "C. 细胞核",
      "D. 液泡",
    ]);
    expect(question.correctOption).toBe("B");
    for (const route of ["evaluate-answer", "submit-retest"]) {
      for (const [studentAnswer, verdict] of [
        ["B", "correct"],
        ["A", "wrong"],
      ]) {
        expect(
          (await call("POST", route, { courseId, question, studentAnswer }))
            .body.verdict,
        ).toBe(verdict);
      }
    }
  });

  it("does not invent a key for an unkeyed question", async () => {
    const call = open();
    const { courseId } = await courseWithNotes(call);
    const {
      body: { material },
    } = await call("POST", "materials/upload", {
      courseId,
      fileName: "quiz.txt",
      fileText: choiceText.split("【答案】")[0],
      tag: "exercises",
    });
    const scope = { courseId, materialIds: [material.fileId] };
    expect(
      (await call("POST", "practice/preview-range", scope)).body
        .availableOriginalCount,
    ).toBe(0);
    expect(
      (
        await call("POST", "practice/start", {
          ...scope,
          practiceType: "original",
        })
      ).status,
    ).toBe(400);
  });

  it.each(["evaluate-answer", "submit-retest"])(
    "requires content, not length, in %s",
    async (route) => {
      const call = open();
      const { courseId } = await courseWithNotes(call);
      const question = {
        type: "short",
        rubric: ["叶绿体", "光能"],
        referenceAnswer: "叶绿体利用光能",
      };
      const grade = async (studentAnswer: string, rubric = question.rubric) =>
        (
          await call("POST", route, {
            courseId,
            question: { ...question, rubric },
            studentAnswer,
          })
        ).body.verdict;
      expect(await grade("x".repeat(36))).toBe("wrong");
      expect(await grade("x".repeat(36), ["！"])).toBe("wrong");
      expect(await grade("叶绿体利用光能")).toBe("correct");
      if (route === "evaluate-answer")
        expect(await grade("叶绿体")).toBe("partial");
    },
  );
});

describe("course deletion", () => {
  it("removes uploaded files on disk without touching another course", async () => {
    const call = open();
    const first = await courseWithNotes(call);
    const second = await courseWithNotes(call);
    const upload = (id: string) =>
      path.join(dataDir, "materials", id, fileName);
    expect(await readFile(upload(first.courseId), "utf8")).toBe(notes);
    expect(
      (await call("DELETE", "courses/" + first.courseId)).body.success,
    ).toBe(true);
    await expect(readFile(upload(first.courseId))).rejects.toMatchObject({
      code: "ENOENT",
    });
    expect(await readFile(upload(second.courseId), "utf8")).toBe(notes);
  });
});

describe("a slide render", () => {
  it("is served from the data folder with its image type", async () => {
    await mkdir(path.join(dataDir, "rendered_slides", "deck"), {
      recursive: true,
    });
    await writeFile(
      path.join(dataDir, "rendered_slides", "deck", "slide_1.png"),
      Buffer.from([0x89, 0x50, 0x4e, 0x47]),
    );

    const reply = await open()("GET", "media/rendered_slides/deck/slide_1.png");

    expect(reply.status).toBeUndefined();
    expect(reply.headers?.["content-type"]).toBe("image/png");
    expect(Array.from(reply.bytes ?? [])).toEqual([0x89, 0x50, 0x4e, 0x47]);
  });

  it("answers 404 when the render is not there", async () => {
    const reply = await open()("GET", "media/rendered_slides/deck/slide_9.png");

    expect(reply.status).toBe(404);
  });

  it("is refused when the path leaves the data folder", async () => {
    const reply = await open()(
      "GET",
      "media/rendered_slides/../../recall-lab.json",
    );

    expect(reply.status).toBe(400);
  });
});
