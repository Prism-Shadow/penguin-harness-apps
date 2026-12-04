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
});
