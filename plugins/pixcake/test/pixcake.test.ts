/**
 * PixCake Studio workbench handler tests:
 *
 * - Returns normalized default state on initial GET /state and persists partial updates via POST /state.
 * - Validates and clamps retouching parameters, rejects malformed params or invalid exportScale/lutStyle with 400.
 * - Creates and activates custom retouching presets via POST /presets, rejects blank names, and deletes presets cleanly via DELETE /presets/:id.
 * - Saves exported JPEG images via POST /export, parses true JPEG SOF0 dimensions (e.g. 2400×1600 and 6000×4000), serves GET/HEAD /export/:fileName, and blocks path traversal.
 */
import { mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import vm from "node:vm";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import workbench, {
  parseJpegDimensions,
  sanitizeParams,
} from "../workbenches/pixcake/index.js";

function buildMinimalJpegWithDimensions(
  width: number,
  height: number,
): Uint8Array {
  // Minimal valid JPEG SOI + SOF0 segment with exact height & width + EOI
  return new Uint8Array([
    0xff,
    0xd8, // SOI
    0xff,
    0xc0, // SOF0
    0x00,
    0x11, // Length = 17
    0x08, // Precision = 8
    (height >> 8) & 0xff,
    height & 0xff,
    (width >> 8) & 0xff,
    width & 0xff,
    0x03, // Components = 3
    0x01,
    0x22,
    0x00,
    0x02,
    0x11,
    0x01,
    0x03,
    0x11,
    0x01,
    0xff,
    0xd9, // EOI
  ]);
}

describe("PixCake Studio workbench handler", () => {
  let tempDir: string;
  let storedState: unknown;

  beforeEach(async () => {
    tempDir = await mkdtemp(path.join(tmpdir(), "pixcake-test-"));
    storedState = null;
  });

  afterEach(async () => {
    await rm(tempDir, { recursive: true, force: true });
  });

  function createMain(
    onAfterExportWrite?: (fileName: string) => Promise<void> | void,
  ) {
    const host = {
      getState: () => storedState,
      setState: async (next: unknown) => {
        storedState = structuredClone(next);
      },
      dataPaths: () => ({
        dataDir: path.join(tempDir, "data"),
        cacheDir: path.join(tempDir, "cache"),
        stateDir: path.join(tempDir, "state"),
      }),
      __onAfterExportWrite: onAfterExportWrite,
    };
    return workbench.modules.Workbench.create({
      use: { host: host as never },
      effect: () => {},
    }).api.main;
  }

  it("normalizes initial state, persists slider params & exportScale, rejects stale stateRev, and validates malformed inputs", async () => {
    const main = createMain();
    const initial = await main.handle({
      method: "GET",
      path: "/state",
      query: {},
      body: undefined,
      headers: {},
    });
    expect(initial.body).toEqual({
      ok: true,
      state: {
        currentSampleId: "sample_1",
        activePresetId: "pixcake_pro",
        exportScale: "original",
        params: {},
        stateRev: 0,
        updatedAt: 0,
        customPresets: [],
        exportHistory: [],
      },
    });

    const updated = await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_3",
        activePresetId: null,
        exportScale: "2400",
        stateRev: 5,
        updatedAt: 1700000005000,
        params: {
          legLength: 68,
          waistSlim: 40,
          skinSmooth: 145, // clamped to 100
          exposure: -20,
          lutStyle: "kamakura",
        },
      },
      headers: {},
    });
    expect(updated.body).toMatchObject({
      ok: true,
      staleIgnored: false,
      state: {
        currentSampleId: "sample_3",
        activePresetId: null,
        exportScale: "2400",
        stateRev: 5,
        updatedAt: 1700000005000,
        params: {
          legLength: 68,
          waistSlim: 40,
          skinSmooth: 100,
          exposure: -20,
          lutStyle: "kamakura",
        },
      },
    });

    // Out-of-order stale POST (stateRev=3 with older exposure=-47) must not overwrite newer stateRev=5 (exposure=-20)
    const stalePost = await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_3",
        activePresetId: null,
        stateRev: 3,
        updatedAt: 1700000003000,
        params: {
          exposure: -47,
        },
      },
      headers: {},
    });
    expect(stalePost.body).toMatchObject({
      ok: true,
      staleIgnored: true,
      state: {
        stateRev: 5,
        params: {
          exposure: -20,
        },
      },
    });

    // Reject invalid params or exportScale
    const badScale = await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: { exportScale: "99999" },
      headers: {},
    });
    expect(badScale.status).toBe(400);

    const badLut = await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: { params: { lutStyle: "unknown_lut" } },
      headers: {},
    });
    expect(badLut.status).toBe(400);

    expect(sanitizeParams("invalid")).toEqual({
      ok: false,
      error: "params 必须为有效对象",
    });
  });

  it("resolves same-revision (stateRev) conflicts by updatedAt without field tearing and handles duplicate requests idempotently", async () => {
    const main = createMain();

    // Base revision 1 shared by both Page A and Page B
    await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_1",
        activePresetId: "pixcake_pro",
        exportScale: "original",
        stateRev: 1,
        updatedAt: 1000,
        params: { exposure: 0, skinWhiten: 42 },
      },
      headers: {},
    });

    // Page B edits later (updatedAt: 2000) from base stateRev=1 -> stateRev=2, and arrives at the server FIRST
    const pageBFirst = await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_2",
        activePresetId: "cold_white",
        exportScale: "2400",
        stateRev: 2,
        updatedAt: 2000,
        params: { exposure: 35, skinWhiten: 78 },
      },
      headers: {},
    });
    expect(pageBFirst.body).toMatchObject({
      ok: true,
      staleIgnored: false,
      duplicateIgnored: false,
      state: {
        currentSampleId: "sample_2",
        activePresetId: "cold_white",
        exportScale: "2400",
        stateRev: 2,
        updatedAt: 2000,
        params: { exposure: 35, skinWhiten: 78 },
      },
    });

    // Page A edited earlier (updatedAt: 1500) from the same base stateRev=1 -> stateRev=2, but arrives LATE
    const pageALate = await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_1",
        activePresetId: null,
        exportScale: "1600",
        stateRev: 2,
        updatedAt: 1500,
        params: { exposure: -40, skinWhiten: 10 },
      },
      headers: {},
    });
    expect(pageALate.body).toMatchObject({
      ok: true,
      staleIgnored: true,
      duplicateIgnored: false,
      state: {
        currentSampleId: "sample_2",
        activePresetId: "cold_white",
        exportScale: "2400",
        stateRev: 2,
        updatedAt: 2000,
        params: { exposure: 35, skinWhiten: 78 },
      },
    });

    // Same stateRev=2 without explicit updatedAt must also be rejected as stale
    const missingTimestampSameRev = await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        stateRev: 2,
        params: { exposure: -55 },
      },
      headers: {},
    });
    expect(missingTimestampSameRev.body).toMatchObject({
      ok: true,
      staleIgnored: true,
      duplicateIgnored: false,
      state: {
        stateRev: 2,
        updatedAt: 2000,
        params: { exposure: 35, skinWhiten: 78 },
      },
    });

    // Exact duplicate retry of Page B (same stateRev=2, updatedAt=2000, identical payload) is handled idempotently
    const duplicatePageB = await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_2",
        activePresetId: "cold_white",
        exportScale: "2400",
        stateRev: 2,
        updatedAt: 2000,
        params: { exposure: 35, skinWhiten: 78 },
      },
      headers: {},
    });
    expect(duplicatePageB.body).toMatchObject({
      ok: true,
      staleIgnored: true,
      duplicateIgnored: true,
      state: {
        stateRev: 2,
        updatedAt: 2000,
        params: { exposure: 35, skinWhiten: 78 },
      },
    });

    // Same-millisecond tie-break (same stateRev=2, updatedAt=2000, different payload) preserves first-committed state without tearing
    const sameMsConflict = await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_4",
        activePresetId: "male_texture",
        exportScale: "preview",
        stateRev: 2,
        updatedAt: 2000,
        params: { exposure: -25, skinWhiten: 0 },
      },
      headers: {},
    });
    expect(sameMsConflict.body).toMatchObject({
      ok: true,
      staleIgnored: true,
      duplicateIgnored: false,
      state: {
        currentSampleId: "sample_2",
        activePresetId: "cold_white",
        exportScale: "2400",
        stateRev: 2,
        updatedAt: 2000,
        params: { exposure: 35, skinWhiten: 78 },
      },
    });

    // Verify GET /state confirms newer parameters and metadata are completely intact
    const afterLateGet = await main.handle({
      method: "GET",
      path: "/state",
      query: {},
      body: undefined,
      headers: {},
    });
    expect(afterLateGet.body).toMatchObject({
      ok: true,
      state: {
        currentSampleId: "sample_2",
        activePresetId: "cold_white",
        exportScale: "2400",
        stateRev: 2,
        updatedAt: 2000,
        params: { exposure: 35, skinWhiten: 78 },
      },
    });

    // Same stateRev=2 with a strictly newer updatedAt (e.g. 2500) via PUT /state is accepted and updates atomically
    const newerSameRev = await main.handle({
      method: "PUT",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_3",
        activePresetId: "long_legs",
        exportScale: "original",
        stateRev: 2,
        updatedAt: 2500,
        params: { exposure: 18, legLength: 75 },
      },
      headers: {},
    });
    expect(newerSameRev.body).toMatchObject({
      ok: true,
      staleIgnored: false,
      duplicateIgnored: false,
      state: {
        currentSampleId: "sample_3",
        activePresetId: "long_legs",
        exportScale: "original",
        stateRev: 2,
        updatedAt: 2500,
        params: { exposure: 18, legLength: 75 },
      },
    });
  });

  it("manages custom presets and resets activePresetId when the active preset is deleted", async () => {
    const main = createMain();

    const bad = await main.handle({
      method: "POST",
      path: "/presets",
      query: {},
      body: { name: "   " },
      headers: {},
    });
    expect(bad.status).toBe(400);

    const created = await main.handle({
      method: "POST",
      path: "/presets",
      query: {},
      body: {
        name: "海岛日落冷白皮",
        detail: "磨皮70% + 瘦脸45%",
        values: { skinSmooth: 70, faceSlim: 45 },
      },
      headers: {},
    });
    const createdBody = created.body as {
      ok: boolean;
      preset: { id: string; name: string };
      state: { activePresetId: string; customPresets: Array<{ id: string }> };
    };
    expect(createdBody.ok).toBe(true);
    expect(createdBody.preset.name).toBe("海岛日落冷白皮");
    expect(createdBody.state.activePresetId).toBe(createdBody.preset.id);
    expect(createdBody.state.customPresets).toHaveLength(1);

    const deleted = await main.handle({
      method: "DELETE",
      path: `/presets/${encodeURIComponent(createdBody.preset.id)}`,
      query: {},
      body: undefined,
      headers: {},
    });
    const deletedBody = deleted.body as {
      ok: boolean;
      state: {
        activePresetId: string | null;
        customPresets: Array<{ id: string }>;
      };
    };
    expect(deletedBody.ok).toBe(true);
    expect(deletedBody.state.customPresets).toHaveLength(0);
    expect(deletedBody.state.activePresetId).toBeNull();
  });

  it("exports full-res JPEG files (2400x1600 & 6000x4000), parses true JPEG dimensions, serves GET/HEAD, and rejects traversal", async () => {
    const main = createMain();
    const jpeg2400 = buildMinimalJpegWithDimensions(2400, 1600);
    expect(parseJpegDimensions(jpeg2400)).toEqual({
      width: 2400,
      height: 1600,
    });

    const jpeg6000 = buildMinimalJpegWithDimensions(6000, 4000);
    expect(parseJpegDimensions(jpeg6000)).toEqual({
      width: 6000,
      height: 4000,
    });

    const dataUrl = `data:image/jpeg;base64,${Buffer.from(jpeg2400).toString("base64")}`;

    const exported = await main.handle({
      method: "POST",
      path: "/export",
      query: { title: "日落旅拍特写" },
      body: { dataUrl },
      headers: {},
    });
    const exportBody = exported.body as {
      ok: boolean;
      fileName: string;
      width: number;
      height: number;
      downloadUrl: string;
    };
    expect(exportBody.ok).toBe(true);
    expect(exportBody.fileName).toMatch(/^PixCake-\d+\.jpg$/);
    expect(exportBody.width).toBe(2400);
    expect(exportBody.height).toBe(1600);

    const downloaded = await main.handle({
      method: "GET",
      path: `/export/${exportBody.fileName}`,
      query: {},
      body: undefined,
      headers: {},
    });
    expect(downloaded.headers).toMatchObject({
      "content-type": "image/jpeg",
      "content-disposition": `attachment; filename="${exportBody.fileName}"`,
    });
    expect(Array.from(downloaded.bytes ?? [])).toEqual(Array.from(jpeg2400));

    const headResp = await main.handle({
      method: "HEAD",
      path: `/export/${exportBody.fileName}`,
      query: {},
      body: undefined,
      headers: {},
    });
    expect(headResp.headers?.["content-type"]).toBe("image/jpeg");

    const traversal = await main.handle({
      method: "GET",
      path: "/export/..%2Fpackage.json",
      query: {},
      body: undefined,
      headers: {},
    });
    expect(traversal.status).toBe(400);

    // Export 20 more times (total 21 exports) and verify both exportHistory and exports/ directory retain only 20 files
    const firstFileName = exportBody.fileName;
    for (let i = 0; i < 20; i++) {
      await main.handle({
        method: "POST",
        path: "/export",
        query: { title: `批量导出_${i + 2}` },
        body: { dataUrl },
        headers: {},
      });
    }

    const stateAfter21 = await main.handle({
      method: "GET",
      path: "/state",
      query: {},
      body: undefined,
      headers: {},
    });
    const historyAfter21 = (
      stateAfter21.body as {
        state: { exportHistory: Array<{ fileName: string }> };
      }
    ).state.exportHistory;
    expect(historyAfter21).toHaveLength(20);
    expect(historyAfter21.some((h) => h.fileName === firstFileName)).toBe(
      false,
    );

    const diskEntries = await readdir(path.join(tempDir, "data", "exports"), {
      withFileTypes: true,
    });
    const diskFiles = diskEntries.filter((e) => e.isFile()).map((e) => e.name);
    expect(diskFiles).toHaveLength(20);
    expect(diskFiles.includes(firstFileName)).toBe(false);
  });

  it("protects concurrent exports with a post-write pre-register barrier so neither export's cleanup deletes the other's file", async () => {
    let releaseFirstExport!: () => void;
    let signalFirstWritten!: () => void;
    const firstWrittenPromise = new Promise<void>((resolve) => {
      signalFirstWritten = resolve;
    });
    const barrierPromise = new Promise<void>((resolve) => {
      releaseFirstExport = resolve;
    });

    let hookCalls = 0;
    const main = createMain(async () => {
      hookCalls++;
      if (hookCalls === 1) {
        signalFirstWritten();
        await barrierPromise;
      }
    });

    const bytesA = buildMinimalJpegWithDimensions(2400, 1600);
    const bytesB = buildMinimalJpegWithDimensions(1600, 1067);
    const dataUrlA = `data:image/jpeg;base64,${Buffer.from(bytesA).toString("base64")}`;
    const dataUrlB = `data:image/jpeg;base64,${Buffer.from(bytesB).toString("base64")}`;

    const exportAPromise = main.handle({
      method: "POST",
      path: "/export",
      query: { title: "并发导出_A" },
      body: { dataUrl: dataUrlA },
      headers: {},
    });

    await firstWrittenPromise;

    const exportBRes = await main.handle({
      method: "POST",
      path: "/export",
      query: { title: "并发导出_B" },
      body: { dataUrl: dataUrlB },
      headers: {},
    });

    releaseFirstExport();
    const exportARes = await exportAPromise;

    const bodyA = exportARes.body as {
      ok: boolean;
      fileName: string;
      width: number;
      height: number;
    };
    const bodyB = exportBRes.body as {
      ok: boolean;
      fileName: string;
      width: number;
      height: number;
    };
    expect(bodyA.ok).toBe(true);
    expect(bodyB.ok).toBe(true);
    expect(bodyA.fileName).not.toBe(bodyB.fileName);

    const stateRes = await main.handle({
      method: "GET",
      path: "/state",
      query: {},
      body: undefined,
      headers: {},
    });
    const historyNames = (
      stateRes.body as {
        state: { exportHistory: Array<{ fileName: string }> };
      }
    ).state.exportHistory.map((h) => h.fileName);
    expect(historyNames).toContain(bodyA.fileName);
    expect(historyNames).toContain(bodyB.fileName);

    const getA = await main.handle({
      method: "GET",
      path: `/export/${bodyA.fileName}`,
      query: {},
      body: undefined,
      headers: {},
    });
    const getB = await main.handle({
      method: "GET",
      path: `/export/${bodyB.fileName}`,
      query: {},
      body: undefined,
      headers: {},
    });
    expect(getA.status ?? 200).toBe(200);
    expect(getB.status ?? 200).toBe(200);
    expect(Array.from(getA.bytes ?? [])).toEqual(Array.from(bytesA));
    expect(Array.from(getB.bytes ?? [])).toEqual(Array.from(bytesB));
  });

  it("captures an immutable export snapshot so mid-export exposure, preset, and A->B image changes do not tear output, and restores interactive lock on failure", async () => {
    const appJsPath = path.resolve(
      import.meta.dirname,
      "../workbenches/pixcake/ui/app.js",
    );
    const pix = Buffer.from(await readFile(appJsPath)).toString("utf8");
    const extract = (a: string, z: string): string =>
      pix.slice(pix.indexOf(a), pix.indexOf(z, pix.indexOf(a)));

    const defs =
      extract("function processPixelRows(", "function runPixelPipeline(") +
      extract("function applyRadialScale(", "function runMeshWarpStage(") +
      extract(
        "function getTargetExportDimensions(",
        "// ==========================================\n// Stage 3:",
      );
    const defaultCode = pix.slice(
      pix.indexOf("const DEFAULT_PARAMS ="),
      pix.indexOf("\n};", pix.indexOf("const DEFAULT_PARAMS =")) + 3,
    );

    let finalData: Uint8ClampedArray | null = null;
    const makeCanvas = () => {
      const c = {
        width: 0,
        height: 0,
        toDataURL: () => "data:image/jpeg;base64,/9j/4AAQSkZJRg==",
        getContext: () => ({
          drawImage() {},
          getImageData(_x: number, _y: number, w: number, h: number) {
            const a = new Uint8ClampedArray(w * h * 4);
            a.fill(128);
            return { data: a };
          },
          createImageData(w: number, h: number) {
            return { data: new Uint8ClampedArray(w * h * 4) };
          },
          putImageData(img: { data: Uint8ClampedArray }) {
            finalData = img.data;
          },
        }),
      };
      return c;
    };

    const lm = {
      headCenter: { x: 0.5, y: 0.34 },
      forehead: { x: 0.5, y: 0.21 },
      leftEye: { x: 0.4, y: 0.3 },
      rightEye: { x: 0.6, y: 0.3 },
      noseTip: { x: 0.5, y: 0.4 },
      noseWingL: { x: 0.46, y: 0.4 },
      noseWingR: { x: 0.54, y: 0.4 },
      mouthCenter: { x: 0.5, y: 0.5 },
      mouthLeft: { x: 0.44, y: 0.5 },
      mouthRight: { x: 0.56, y: 0.5 },
      leftCheek: { x: 0.32, y: 0.42 },
      rightCheek: { x: 0.68, y: 0.42 },
      chin: { x: 0.5, y: 0.6 },
      waistLeft: { x: 0.25, y: 0.8 },
      waistRight: { x: 0.75, y: 0.8 },
      hipY: { x: 0.5, y: 0.72 },
    };

    const pc: Record<string, unknown> = {
      state: {
        activeLoadPromise: Promise.resolve(),
        photoTitle: "样片A_初始快照",
        currentSampleId: "sample_1",
        origWidth: 2000,
        origHeight: 1100,
        exportScale: "original",
        sourceImage: { id: "imgA" },
        landmarks: structuredClone(lm),
        autoBlemishes: [],
        manualActions: [],
        faceStatus: "high_confidence",
        warpLocked: false,
        bodyVisible: false,
        isExporting: false,
      },
      PREVIEW_MAX_DIM: 960,
      MAX_IMAGE_AXIS: 8192,
      MAX_EXPORT_PIXELS: 36_000_000,
      rawCanvas: { width: 960, height: 528 },
      document: { createElement: makeCanvas },
      clamp: (v: number, min: number, max: number) =>
        Math.min(max, Math.max(min, v)),
      yieldToMain: async () => {},
      Uint8ClampedArray,
      Float32Array,
      Math,
      Number,
      String,
      Boolean,
      JSON,
    };

    vm.createContext(pc);
    vm.runInContext(
      `${defaultCode}\nstate.params = { ...DEFAULT_PARAMS };\n${defs}`,
      pc,
    );

    const stateObj = pc.state as {
      params: Record<string, number | string>;
      landmarks: typeof lm;
      photoTitle: string;
      currentSampleId: string;
      origWidth: number;
      origHeight: number;
    };

    let rowChunk = 0;
    const renderFn = vm.runInContext("renderExportCanvasAtResolution", pc) as (
      cb: (pct: number) => void,
    ) => Promise<{ width: number; height: number }>;

    const outCanvas = await renderFn((pct: number) => {
      if (pct > 30 && pct < 65 && ++rowChunk === 1) {
        // Simulate mid-export user mutations: exposure 0 -> 60, preset change, and switching A -> B
        stateObj.params.exposure = 60;
        stateObj.params.lutStyle = "cold_white";
        stateObj.params.faceSlim = 85;
        stateObj.photoTitle = "样片B_中途切换";
        stateObj.currentSampleId = "sample_2";
        stateObj.origWidth = 1200;
        stateObj.origHeight = 800;
      }
    });

    expect(outCanvas.width).toBe(2000);
    expect(outCanvas.height).toBe(1100);
    expect(finalData).not.toBeNull();
    const pixelAt = (y: number) => finalData![(y * 2000 + 100) * 4];
    expect(pixelAt(100)).toBe(128);
    expect(pixelAt(900)).toBe(128);
  }, 15_000);

  it("synchronizes Page A in-memory state and UI after a stale-save conflict so subsequent contrast edits preserve Page B's exposure=35 across reload", async () => {
    const main = createMain();
    const appJsPath = path.resolve(
      import.meta.dirname,
      "../workbenches/pixcake/ui/app.js",
    );
    const pix = Buffer.from(await readFile(appJsPath)).toString("utf8");
    const defaultCode = pix.slice(
      pix.indexOf("const DEFAULT_PARAMS ="),
      pix.indexOf("\n};", pix.indexOf("const DEFAULT_PARAMS =")) + 3,
    );
    const persistBlock = pix.slice(
      pix.indexOf("let saveStateTimer = null;"),
      pix.indexOf(
        "// ==========================================\n// Multi-Tone Skin",
      ),
    );
    const restoreBlock = pix.slice(
      pix.indexOf("async function restoreInitialWorkbenchSession()"),
      pix.indexOf("function flushPendingStateOnUnload()"),
    );

    function createClientPageVm(initialClockMs: number) {
      let nowMs = initialClockMs;
      const storage = new Map<string, string>();
      const sliderDomValues = new Map<string, number | string>();
      const exportScaleDom = { value: "original" };
      let renderSlidersCount = 0;

      const ctx: Record<string, unknown> = {
        state: {
          currentSampleId: "sample_1",
          activePresetId: "pixcake_pro",
          exportScale: "original",
          params: {},
          stateRev: 0,
          updatedAt: 0,
          syncedRev: 0,
          preserveParamsOnUpload: false,
          customPresets: [],
        },
        localStorage: {
          getItem: (k: string) => storage.get(k) ?? null,
          setItem: (k: string, v: string) => storage.set(k, v),
        },
        Date: {
          now: () => nowMs,
        },
        setClock: (ms: number) => {
          nowMs = ms;
        },
        getSliderDomValue: (k: string) => sliderDomValues.get(k),
        getExportScaleDomValue: () => exportScaleDom.value,
        getRenderSlidersCount: () => renderSlidersCount,
        document: {
          getElementById: (id: string) =>
            id === "exportScaleSelect" ? exportScaleDom : { value: "original" },
        },
        showToast: () => {},
        showDetectionNotice: () => {},
        renderSampleList: () => {},
        renderPresetList: () => {},
        renderSlidersPanel: () => {
          renderSlidersCount++;
          const st = ctx.state as { params: Record<string, number | string> };
          for (const [k, v] of Object.entries(st.params)) {
            sliderDomValues.set(k, v);
          }
        },
        scheduleFullRender: () => {},
        loadSamplePhoto: async (sampleId: string) => {
          const st = ctx.state as { currentSampleId: string };
          st.currentSampleId = sampleId;
          return true;
        },
        fetch: async (
          url: string,
          init?: { method?: string; body?: string },
        ) => {
          const method = init?.method ?? "GET";
          const parsedBody = init?.body ? JSON.parse(init.body) : undefined;
          const resp = await main.handle({
            method,
            path: url.replace("../api", ""),
            query: {},
            body: parsedBody,
            headers: {},
          });
          const status = resp.status ?? 200;
          return {
            ok: status >= 200 && status < 300,
            status,
            json: async () => structuredClone(resp.body),
          };
        },
        setTimeout,
        clearTimeout,
        Promise,
        Object,
        Array,
        Math,
        Number,
        String,
        Boolean,
        JSON,
      };

      vm.createContext(ctx);
      vm.runInContext(
        `${defaultCode}
state.params = { ...DEFAULT_PARAMS };
${persistBlock}
${restoreBlock}
function editParamOnPage(key, val, immediate = true) {
  state.params[key] = val;
  state.activePresetId = null;
  state.preserveParamsOnUpload = true;
  renderPresetList();
  renderSlidersPanel();
  scheduleFullRender();
  return scheduleSaveWorkbenchState(immediate);
}
function editExportScaleOnPage(scaleVal, immediate = true) {
  state.exportScale = scaleVal;
  return scheduleSaveWorkbenchState(immediate);
}`,
        ctx,
      );

      return {
        ctx,
        getState: () =>
          ctx.state as {
            currentSampleId: string;
            activePresetId: string | null;
            exportScale: string;
            params: Record<string, number | string>;
            stateRev: number;
            updatedAt: number;
            syncedRev: number;
          },
        setClock: (ms: number) => (ctx.setClock as (m: number) => void)(ms),
        getSliderDomValue: (k: string) =>
          (
            ctx.getSliderDomValue as (
              key: string,
            ) => number | string | undefined
          )(k),
        getExportScaleDomValue: () =>
          (ctx.getExportScaleDomValue as () => string)(),
        restore: () =>
          vm.runInContext(
            "restoreInitialWorkbenchSession()",
            ctx,
          ) as Promise<void>,
        editParam: (k: string, v: number | string, immediate = true) =>
          vm.runInContext(
            `editParamOnPage(${JSON.stringify(k)}, ${JSON.stringify(v)}, ${String(immediate)})`,
            ctx,
          ) as Promise<unknown>,
        editExportScale: (scaleVal: string, immediate = true) =>
          vm.runInContext(
            `editExportScaleOnPage(${JSON.stringify(scaleVal)}, ${String(immediate)})`,
            ctx,
          ) as Promise<unknown>,
        flushSave: () =>
          vm.runInContext("persistStateNow(false)", ctx) as Promise<unknown>,
      };
    }

    // 1. Seed base stateRev: 1 on server and restore both Page A and Page B from it
    await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_1",
        activePresetId: "pixcake_pro",
        exportScale: "original",
        stateRev: 1,
        updatedAt: 1000,
        params: { exposure: 8, contrast: 10, skinSmooth: 72 },
      },
      headers: {},
    });

    const pageA = createClientPageVm(1500);
    const pageB = createClientPageVm(2000);
    await pageA.restore();
    await pageB.restore();

    expect(pageA.getState().stateRev).toBe(1);
    expect(pageB.getState().stateRev).toBe(1);

    // 2. Page B edits exposure to 35 at t=2000 (stateRev=2) and saves FIRST
    pageB.setClock(2000);
    await pageB.editParam("exposure", 35, true);
    expect(pageB.getState().stateRev).toBe(2);
    expect(pageB.getState().params.exposure).toBe(35);

    // 3. Page A had edited exposure to -40 at t=1500 (stateRev=2) and its save arrives LATE -> rejected with staleIgnored: true
    pageA.setClock(1500);
    await pageA.editParam("exposure", -40, true);

    // Verify Page A immediately synchronized its in-memory params, UI slider, and revision to Server's accepted state (exposure: 35, stateRev: 2)
    expect(pageA.getState().params.exposure).toBe(35);
    expect(pageA.getSliderDomValue("exposure")).toBe(35);
    expect(pageA.getState().stateRev).toBe(2);
    expect(pageA.getState().updatedAt).toBe(2000);

    // 4. Now on Page A, the user ONLY adjusts contrast to 28 at t=2500 and saves
    pageA.setClock(2500);
    await pageA.editParam("contrast", 28, true);

    expect(pageA.getState().stateRev).toBe(3);
    expect(pageA.getState().params.exposure).toBe(35);
    expect(pageA.getState().params.contrast).toBe(28);

    // 5. Simulate page reload on Page A (and a fresh Page C) and verify both exposure=35 and contrast=28 are preserved
    await pageA.restore();
    expect(pageA.getState().params.exposure).toBe(35);
    expect(pageA.getState().params.contrast).toBe(28);
    expect(pageA.getSliderDomValue("exposure")).toBe(35);
    expect(pageA.getSliderDomValue("contrast")).toBe(28);

    const pageC = createClientPageVm(3000);
    await pageC.restore();
    expect(pageC.getState().stateRev).toBe(3);
    expect(pageC.getState().params.exposure).toBe(35);
    expect(pageC.getState().params.contrast).toBe(28);

    // 6. Also verify in-flight local edits during conflict:
    // Refresh Page B so both Page A and Page B start at stateRev=3 (exposure=35, contrast=28).
    await pageB.restore();
    expect(pageB.getState().stateRev).toBe(3);

    // Page B edits exposure to 42 at t=3500 (stateRev=4) first.
    pageB.setClock(3500);
    await pageB.editParam("exposure", 42, true);
    expect(pageB.getState().stateRev).toBe(4);

    // Page A (still at base stateRev=3) starts a stale exposure=-30 request at t=3100 (stateRev=4, updatedAt=3100 < 3500),
    // and BEFORE the response returns, the user on Page A also adjusts contrast to 45.
    pageA.setClock(3100);
    pageA.getState().stateRev = 4;
    pageA.getState().updatedAt = 3100;
    pageA.getState().params.exposure = -30;
    const stalePromise = pageA.flushSave();
    // Simulate user adjusting contrast on Page A while the stale request is in flight:
    pageA.getState().params.contrast = 45;
    await stalePromise;

    // After conflict reconciliation, Page A must adopt server's exposure=42 while keeping the new in-flight contrast=45!
    expect(pageA.getState().params.exposure).toBe(42);
    expect(pageA.getState().params.contrast).toBe(45);
    pageA.setClock(3600);
    pageA.getState().stateRev = 5;
    pageA.getState().updatedAt = 3600;
    await pageA.flushSave();
    await pageA.restore();
    expect(pageA.getState().params.exposure).toBe(42);
    expect(pageA.getState().params.contrast).toBe(45);

    // 7. Scenario: Page B changes exposure from -47 to 35 while Page A is still on old state (-47),
    // then Page A ONLY changes exportScale (empty changedParams: {}). Must preserve exposure=35!
    await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_1",
        activePresetId: "pixcake_pro",
        exportScale: "original",
        stateRev: 10,
        updatedAt: 5000,
        params: { exposure: -47, contrast: 10, skinSmooth: 72 },
      },
      headers: {},
    });
    const pageScaleA = createClientPageVm(5000);
    const pageScaleB = createClientPageVm(5000);
    await pageScaleA.restore();
    await pageScaleB.restore();
    expect(pageScaleA.getState().params.exposure).toBe(-47);
    expect(pageScaleB.getState().params.exposure).toBe(-47);

    // Page B changes exposure from -47 to 35 at t=6000 (stateRev=11)
    pageScaleB.setClock(6000);
    await pageScaleB.editParam("exposure", 35, true);
    expect(pageScaleB.getState().params.exposure).toBe(35);

    // Page A (still sitting on old state exposure=-47, stateRev=10) ONLY changes exportScale to "1600" at t=6500 (stateRev=11, updatedAt=6500, changedParams={})
    pageScaleA.setClock(6500);
    await pageScaleA.editExportScale("1600", true);
    expect(pageScaleA.getState().exportScale).toBe("1600");
    expect(pageScaleA.getState().params.exposure).toBe(35);
    expect(pageScaleA.getSliderDomValue("exposure")).toBe(35);

    await pageScaleA.restore();
    expect(pageScaleA.getState().exportScale).toBe("1600");
    expect(pageScaleA.getState().params.exposure).toBe(35);

    // Follow-up edit on pageScaleA after exportScale-only save also keeps exposure=35
    pageScaleA.setClock(6800);
    await pageScaleA.editParam("contrast", 24, true);
    await pageScaleA.restore();
    expect(pageScaleA.getState().exportScale).toBe("1600");
    expect(pageScaleA.getState().params.exposure).toBe(35);
    expect(pageScaleA.getState().params.contrast).toBe(24);

    // 8. Scenario: Page B changes exposure from -47 to 35 while Page A is still on old state (-47),
    // then Page A adjusts ONLY contrast TWICE in a row. Both times must preserve exposure=35!
    await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_1",
        activePresetId: "pixcake_pro",
        exportScale: "original",
        stateRev: 20,
        updatedAt: 8000,
        params: { exposure: -47, contrast: 5, skinSmooth: 72 },
      },
      headers: {},
    });
    const pageTwiceA = createClientPageVm(8000);
    const pageTwiceB = createClientPageVm(8000);
    await pageTwiceA.restore();
    await pageTwiceB.restore();

    // Page B sets exposure from -47 to 35 at t=9000 (stateRev=21)
    pageTwiceB.setClock(9000);
    await pageTwiceB.editParam("exposure", 35, true);

    // Page A (still on old state exposure=-47, stateRev=20) adjusts contrast 1st time to 18 at t=9500 (stateRev=21, updatedAt=9500 > 9000 -> accepted!)
    pageTwiceA.setClock(9500);
    await pageTwiceA.editParam("contrast", 18, true);
    // After 1st save succeeds, Page A must have aligned its in-memory exposure to 35!
    expect(pageTwiceA.getState().params.exposure).toBe(35);
    expect(pageTwiceA.getState().params.contrast).toBe(18);
    expect(pageTwiceA.getSliderDomValue("exposure")).toBe(35);

    // Page A adjusts contrast 2nd time to 32 at t=10000 (stateRev=22)
    pageTwiceA.setClock(10000);
    await pageTwiceA.editParam("contrast", 32, true);
    expect(pageTwiceA.getState().params.exposure).toBe(35);
    expect(pageTwiceA.getState().params.contrast).toBe(32);

    // Reload Page A and verify both exposure=35 and contrast=32 are preserved
    await pageTwiceA.restore();
    expect(pageTwiceA.getState().params.exposure).toBe(35);
    expect(pageTwiceA.getState().params.contrast).toBe(32);
    expect(pageTwiceA.getSliderDomValue("exposure")).toBe(35);
    expect(pageTwiceA.getSliderDomValue("contrast")).toBe(32);

    // 9. Scenario: Page A adjusts contrast a 2nd time WHILE the 1st contrast save is still in flight
    await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_1",
        activePresetId: "pixcake_pro",
        exportScale: "original",
        stateRev: 30,
        updatedAt: 12000,
        params: { exposure: -47, contrast: 5, skinSmooth: 72 },
      },
      headers: {},
    });
    const pageInFlightA = createClientPageVm(12000);
    const pageInFlightB = createClientPageVm(12000);
    await pageInFlightA.restore();
    await pageInFlightB.restore();

    pageInFlightB.setClock(13000);
    await pageInFlightB.editParam("exposure", 35, true);

    pageInFlightA.setClock(13500);
    const firstContrastPromise = pageInFlightA.editParam("contrast", 19, true);
    // User moves contrast again to 38 while 1st save is in flight
    pageInFlightA.getState().params.contrast = 38;
    await firstContrastPromise;
    expect(pageInFlightA.getState().params.exposure).toBe(35);
    expect(pageInFlightA.getState().params.contrast).toBe(38);

    pageInFlightA.setClock(14000);
    await pageInFlightA.editParam("contrast", 38, true);
    await pageInFlightA.restore();
    expect(pageInFlightA.getState().params.exposure).toBe(35);
    expect(pageInFlightA.getState().params.contrast).toBe(38);

    // 10. Scenario: Page B changes exportScale to "2400", while Page A (still on "original") ONLY adjusts contrast.
    // Saving on Page A must preserve exportScale="2400" (both when accepted and when rejected) and sync Page A's UI to "2400"!
    await main.handle({
      method: "POST",
      path: "/state",
      query: {},
      body: {
        currentSampleId: "sample_1",
        activePresetId: "pixcake_pro",
        exportScale: "original",
        stateRev: 40,
        updatedAt: 15000,
        params: { exposure: 12, contrast: 6, skinSmooth: 72 },
      },
      headers: {},
    });
    const pageMetaA = createClientPageVm(15000);
    const pageMetaB = createClientPageVm(15000);
    await pageMetaA.restore();
    await pageMetaB.restore();
    expect(pageMetaA.getState().exportScale).toBe("original");
    expect(pageMetaB.getState().exportScale).toBe("original");

    // Page B changes exportScale to "2400" at t=16000 (stateRev=41)
    pageMetaB.setClock(16000);
    await pageMetaB.editExportScale("2400", true);
    expect(pageMetaB.getState().exportScale).toBe("2400");

    // Page A (still sitting on exportScale="original", stateRev=40) ONLY adjusts contrast to 26 at t=16500 (stateRev=41, updatedAt=16500)
    pageMetaA.setClock(16500);
    await pageMetaA.editParam("contrast", 26, true);

    // Page A's save must NOT overwrite exportScale back to "original"; both server and Page A must now have exportScale="2400" and contrast=26!
    expect(pageMetaA.getState().exportScale).toBe("2400");
    expect(pageMetaA.getExportScaleDomValue()).toBe("2400");
    expect(pageMetaA.getState().params.contrast).toBe(26);
    expect(pageMetaA.getState().params.exposure).toBe(12);

    // Page A adjusts contrast a second time to 34 at t=17000 and reloads -> exportScale="2400" and contrast=34 remain intact
    pageMetaA.setClock(17000);
    await pageMetaA.editParam("contrast", 34, true);
    await pageMetaA.restore();
    expect(pageMetaA.getState().exportScale).toBe("2400");
    expect(pageMetaA.getExportScaleDomValue()).toBe("2400");
    expect(pageMetaA.getState().params.contrast).toBe(34);
    expect(pageMetaA.getState().params.exposure).toBe(12);
  });
});
