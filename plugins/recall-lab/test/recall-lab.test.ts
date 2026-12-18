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
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import workbench, { parsePageRange } from "../workbenches/recall-lab/index";

interface Reply {
  status?: number;
  body?: any;
  headers?: Record<string, string>;
  bytes?: Uint8Array;
}

let dataDir: string;

/** The handler over a fake host: only the data folder is real. */
function open() {
  const host = {
    dataPaths: () => ({ dataDir, cacheDir: dataDir, stateDir: dataDir }),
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
