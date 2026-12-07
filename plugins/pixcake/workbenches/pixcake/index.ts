import { existsSync } from "node:fs";
import {
  lstat,
  mkdir,
  readdir,
  readFile,
  unlink,
  writeFile,
} from "node:fs/promises";
import path from "node:path";
import type {
  WorkbenchPackage,
  WorkbenchResponse,
} from "@prismshadow/penguin-server/plugin";

export interface CustomPreset {
  id: string;
  name: string;
  detail: string;
  badge: string;
  values: Record<string, number | string>;
  createdAt: number;
}

export type ExportScaleOption = "original" | "2400" | "1600" | "preview";

export interface ExportHistoryEntry {
  fileName: string;
  title: string;
  width?: number;
  height?: number;
  byteLength?: number;
  createdAt: number;
}

export interface PixCakeStateDoc {
  currentSampleId?: string;
  activePresetId?: string | null;
  exportScale?: ExportScaleOption;
  params?: Record<string, number | string>;
  stateRev?: number;
  updatedAt?: number;
  customPresets?: CustomPreset[];
  exportHistory?: ExportHistoryEntry[];
}

const PARAM_RANGES: Record<string, [number, number]> = {
  blemishAuto: [0, 100],
  skinSmooth: [0, 100],
  skinTexture: [0, 100],
  darkCircle: [0, 100],
  nasolabial: [0, 100],
  skinWhiten: [0, 100],
  skinRosy: [0, 100],
  headSmall: [0, 100],
  faceSlim: [0, 100],
  chinSlim: [-50, 100],
  forehead: [-60, 60],
  eyeEnlarge: [0, 100],
  eyeDistance: [-60, 60],
  noseSlim: [0, 100],
  noseBridge: [0, 100],
  mouthSmile: [0, 100],
  lipPlump: [-40, 100],
  eyeBright: [0, 100],
  teethWhiten: [0, 100],
  lipTint: [0, 100],
  blush: [0, 100],
  contour: [0, 100],
  legLength: [0, 100],
  waistSlim: [0, 100],
  hipSlim: [0, 100],
  shoulderRefine: [0, 100],
  exposure: [-60, 60],
  contrast: [-60, 60],
  highlights: [-60, 60],
  shadows: [-60, 60],
  temp: [-60, 60],
  saturation: [-60, 60],
  clarity: [0, 100],
  vignette: [0, 100],
};

const ALLOWED_LUTS = new Set([
  "none",
  "cold_white",
  "creamy",
  "fuji_cc",
  "kamakura",
  "cinema_gold",
]);

const ALLOWED_SCALES = new Set<ExportScaleOption>([
  "original",
  "2400",
  "1600",
  "preview",
]);

function clampNum(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function sanitizeParams(
  raw: unknown,
):
  | { ok: true; value: Record<string, number | string> }
  | { ok: false; error: string } {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "params 必须为有效对象" };
  }
  const obj = raw as Record<string, unknown>;
  const cleaned: Record<string, number | string> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (k === "lutStyle") {
      if (typeof v !== "string" || !ALLOWED_LUTS.has(v)) {
        return { ok: false, error: `无效的滤镜类型: ${String(v)}` };
      }
      cleaned.lutStyle = v;
      continue;
    }
    const range = PARAM_RANGES[k];
    if (!range) continue;
    const num = typeof v === "number" ? v : Number(v);
    if (!Number.isFinite(num)) {
      return { ok: false, error: `参数 ${k} 必须为有限数值` };
    }
    cleaned[k] = Math.round(clampNum(num, range[0], range[1]));
  }
  return { ok: true, value: cleaned };
}

export function parseJpegDimensions(
  bytes: Uint8Array,
): { width: number; height: number } | null {
  if (bytes.byteLength < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) {
    return null;
  }
  let offset = 2;
  while (offset + 3 < bytes.byteLength) {
    if (bytes[offset] !== 0xff) {
      offset++;
      continue;
    }
    while (offset < bytes.byteLength && bytes[offset] === 0xff) {
      offset++;
    }
    if (offset >= bytes.byteLength) break;
    const marker = bytes[offset];
    offset++;

    if (
      marker === 0xd8 ||
      marker === 0xd9 ||
      (marker >= 0xd0 && marker <= 0xd7)
    ) {
      continue;
    }
    if (offset + 1 >= bytes.byteLength) break;
    const segLen = (bytes[offset] << 8) | bytes[offset + 1];
    if (segLen < 2 || offset + segLen > bytes.byteLength) break;

    // SOF0 (0xC0), SOF1 (0xC1), SOF2 (0xC2)
    if (marker === 0xc0 || marker === 0xc1 || marker === 0xc2) {
      if (segLen >= 7 && offset + 6 < bytes.byteLength) {
        const height = (bytes[offset + 3] << 8) | bytes[offset + 4];
        const width = (bytes[offset + 5] << 8) | bytes[offset + 6];
        if (width > 0 && height > 0) {
          return { width, height };
        }
      }
      break;
    }
    offset += segLen;
  }
  return null;
}

function normalizeState(raw: unknown): Required<PixCakeStateDoc> {
  const obj =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const scaleRaw = obj.exportScale;
  const exportScale: ExportScaleOption =
    typeof scaleRaw === "string" &&
    ALLOWED_SCALES.has(scaleRaw as ExportScaleOption)
      ? (scaleRaw as ExportScaleOption)
      : "original";

  let cleanedParams: Record<string, number | string> = {};
  if (
    obj.params &&
    typeof obj.params === "object" &&
    !Array.isArray(obj.params)
  ) {
    const res = sanitizeParams(obj.params);
    if (res.ok) cleanedParams = res.value;
  }

  const stateRev =
    typeof obj.stateRev === "number" &&
    Number.isFinite(obj.stateRev) &&
    obj.stateRev >= 0
      ? Math.floor(obj.stateRev)
      : 0;
  const updatedAt =
    typeof obj.updatedAt === "number" &&
    Number.isFinite(obj.updatedAt) &&
    obj.updatedAt >= 0
      ? Math.floor(obj.updatedAt)
      : 0;

  return {
    currentSampleId:
      typeof obj.currentSampleId === "string" && obj.currentSampleId.trim()
        ? obj.currentSampleId
        : "sample_1",
    activePresetId:
      obj.activePresetId === null
        ? null
        : typeof obj.activePresetId === "string"
          ? obj.activePresetId
          : "pixcake_pro",
    exportScale,
    params: cleanedParams,
    stateRev,
    updatedAt,
    customPresets: Array.isArray(obj.customPresets)
      ? (obj.customPresets as CustomPreset[])
      : [],
    exportHistory: Array.isArray(obj.exportHistory)
      ? (obj.exportHistory as ExportHistoryEntry[])
      : [],
  };
}

function isSameStatePayload(
  draft: Required<PixCakeStateDoc>,
  body: Record<string, unknown>,
  validatedParams: Record<string, number | string> | undefined,
  validatedChangedParams?: Record<string, number | string> | undefined,
): boolean {
  if (
    typeof body.currentSampleId === "string" &&
    body.currentSampleId.trim() &&
    body.currentSampleId.trim() !== draft.currentSampleId
  ) {
    return false;
  }
  if (
    (typeof body.activePresetId === "string" || body.activePresetId === null) &&
    body.activePresetId !== draft.activePresetId
  ) {
    return false;
  }
  if (
    typeof body.exportScale === "string" &&
    body.exportScale !== draft.exportScale
  ) {
    return false;
  }
  if (validatedChangedParams !== undefined) {
    for (const [k, v] of Object.entries(validatedChangedParams)) {
      if (draft.params[k] !== v) {
        return false;
      }
    }
  }
  if (validatedParams !== undefined) {
    const draftKeys = Object.keys(draft.params);
    const nextKeys = Object.keys(validatedParams);
    if (draftKeys.length !== nextKeys.length) {
      return false;
    }
    for (const k of nextKeys) {
      if (draft.params[k] !== validatedParams[k]) {
        return false;
      }
    }
  }
  return true;
}

export default {
  modules: {
    Workbench: {
      create({ use }) {
        const host = use.host;
        let writeChain: Promise<void> = Promise.resolve();
        let lastExportStamp = 0;
        const inFlightExports = new Set<string>();

        const runSerialized = async <T>(fn: () => Promise<T>): Promise<T> => {
          let result!: T;
          const run = writeChain.then(async () => {
            result = await fn();
          });
          writeChain = run.then(
            () => undefined,
            () => undefined,
          );
          await run;
          return result;
        };

        const updateState = async (
          mutator: (draft: Required<PixCakeStateDoc>) => boolean | void,
        ): Promise<Required<PixCakeStateDoc>> => {
          return runSerialized(async () => {
            const current = normalizeState(host.getState());
            const clone = JSON.parse(
              JSON.stringify(current),
            ) as Required<PixCakeStateDoc>;
            const shouldPersist = mutator(clone);
            if (shouldPersist !== false) {
              await host.setState(clone);
            }
            return clone;
          });
        };

        return {
          api: {
            main: {
              async handle(req): Promise<WorkbenchResponse> {
                if (req.path === "/state" && req.method === "GET") {
                  const doc = normalizeState(host.getState());
                  return { body: { ok: true, state: doc } };
                }

                if (
                  req.path === "/state" &&
                  (req.method === "POST" || req.method === "PUT")
                ) {
                  if (
                    !req.body ||
                    typeof req.body !== "object" ||
                    Array.isArray(req.body)
                  ) {
                    return {
                      status: 400,
                      body: { ok: false, error: "请求体必须为 JSON 对象" },
                    };
                  }
                  const body = req.body as Record<string, unknown>;

                  let validatedParams:
                    Record<string, number | string> | undefined;
                  if (body.params !== undefined) {
                    const pCheck = sanitizeParams(body.params);
                    if (!pCheck.ok) {
                      return {
                        status: 400,
                        body: { ok: false, error: pCheck.error },
                      };
                    }
                    validatedParams = pCheck.value;
                  }

                  let validatedChangedParams:
                    Record<string, number | string> | undefined;
                  if (body.changedParams !== undefined) {
                    const cCheck = sanitizeParams(body.changedParams);
                    if (!cCheck.ok) {
                      return {
                        status: 400,
                        body: { ok: false, error: cCheck.error },
                      };
                    }
                    validatedChangedParams = cCheck.value;
                  }

                  const rawChangedMeta =
                    body.changedMeta &&
                    typeof body.changedMeta === "object" &&
                    !Array.isArray(body.changedMeta)
                      ? (body.changedMeta as Record<string, unknown>)
                      : null;

                  if (
                    body.exportScale !== undefined &&
                    (typeof body.exportScale !== "string" ||
                      !ALLOWED_SCALES.has(
                        body.exportScale as ExportScaleOption,
                      ))
                  ) {
                    return {
                      status: 400,
                      body: { ok: false, error: "无效的导出尺寸选项" },
                    };
                  }
                  if (
                    rawChangedMeta &&
                    rawChangedMeta.exportScale !== undefined &&
                    (typeof rawChangedMeta.exportScale !== "string" ||
                      !ALLOWED_SCALES.has(
                        rawChangedMeta.exportScale as ExportScaleOption,
                      ))
                  ) {
                    return {
                      status: 400,
                      body: { ok: false, error: "无效的导出尺寸选项" },
                    };
                  }

                  let staleIgnored = false;
                  let duplicateIgnored = false;
                  const reqRev =
                    typeof body.stateRev === "number" &&
                    Number.isFinite(body.stateRev) &&
                    body.stateRev >= 0
                      ? Math.floor(body.stateRev)
                      : null;
                  const reqUpdatedAt =
                    typeof body.updatedAt === "number" &&
                    Number.isFinite(body.updatedAt) &&
                    body.updatedAt >= 0
                      ? Math.floor(body.updatedAt)
                      : null;

                  const updated = await updateState((draft) => {
                    if (reqRev !== null) {
                      if (reqRev < draft.stateRev) {
                        staleIgnored = true;
                        return false;
                      }
                      if (reqRev === draft.stateRev) {
                        if (
                          reqUpdatedAt === null ||
                          reqUpdatedAt < draft.updatedAt
                        ) {
                          staleIgnored = true;
                          return false;
                        }
                        if (reqUpdatedAt === draft.updatedAt) {
                          duplicateIgnored = isSameStatePayload(
                            draft,
                            body,
                            validatedParams,
                            validatedChangedParams,
                          );
                          staleIgnored = true;
                          return false;
                        }
                      }
                    }

                    const hasExistingServerState =
                      draft.stateRev > 0 ||
                      Object.keys(draft.params).length > 0;

                    if (rawChangedMeta && hasExistingServerState) {
                      if (
                        typeof rawChangedMeta.currentSampleId === "string" &&
                        rawChangedMeta.currentSampleId.trim()
                      ) {
                        draft.currentSampleId =
                          rawChangedMeta.currentSampleId.trim();
                      }
                      if (
                        "activePresetId" in rawChangedMeta &&
                        (typeof rawChangedMeta.activePresetId === "string" ||
                          rawChangedMeta.activePresetId === null)
                      ) {
                        draft.activePresetId = rawChangedMeta.activePresetId;
                      }
                      if (typeof rawChangedMeta.exportScale === "string") {
                        draft.exportScale =
                          rawChangedMeta.exportScale as ExportScaleOption;
                      }
                    } else {
                      if (
                        typeof body.currentSampleId === "string" &&
                        body.currentSampleId.trim()
                      ) {
                        draft.currentSampleId = body.currentSampleId.trim();
                      }
                      const isEmptyChangedParamsWithExistingBase =
                        validatedChangedParams !== undefined &&
                        Object.keys(validatedChangedParams).length === 0 &&
                        Object.keys(draft.params).length > 0;

                      if (
                        !isEmptyChangedParamsWithExistingBase &&
                        (typeof body.activePresetId === "string" ||
                          body.activePresetId === null)
                      ) {
                        draft.activePresetId = body.activePresetId;
                      }
                      if (typeof body.exportScale === "string") {
                        draft.exportScale =
                          body.exportScale as ExportScaleOption;
                      }
                    }
                    if (validatedChangedParams !== undefined) {
                      if (Object.keys(draft.params).length > 0) {
                        draft.params = {
                          ...draft.params,
                          ...validatedChangedParams,
                        };
                      } else if (validatedParams !== undefined) {
                        draft.params = {
                          ...validatedParams,
                          ...validatedChangedParams,
                        };
                      } else {
                        draft.params = { ...validatedChangedParams };
                      }
                    } else if (validatedParams !== undefined) {
                      draft.params = validatedParams;
                    }
                    draft.stateRev =
                      reqRev !== null ? reqRev : draft.stateRev + 1;
                    draft.updatedAt =
                      reqUpdatedAt !== null
                        ? reqUpdatedAt
                        : Math.max(Date.now(), draft.updatedAt + 1);
                    return true;
                  });
                  return {
                    body: {
                      ok: true,
                      staleIgnored,
                      duplicateIgnored,
                      state: updated,
                    },
                  };
                }

                if (req.path === "/presets" && req.method === "POST") {
                  const body =
                    req.body && typeof req.body === "object"
                      ? (req.body as Record<string, unknown>)
                      : {};
                  const rawName =
                    typeof body.name === "string" ? body.name.trim() : "";
                  if (!rawName) {
                    return {
                      status: 400,
                      body: { ok: false, error: "配方名称不能为空" },
                    };
                  }
                  let values: Record<string, number | string> = {};
                  if (body.values !== undefined) {
                    const pCheck = sanitizeParams(body.values);
                    if (!pCheck.ok) {
                      return {
                        status: 400,
                        body: { ok: false, error: pCheck.error },
                      };
                    }
                    values = pCheck.value;
                  }
                  const preset: CustomPreset = {
                    id: `custom_${Date.now()}`,
                    name: rawName.slice(0, 28),
                    detail:
                      typeof body.detail === "string" && body.detail.trim()
                        ? body.detail.trim().slice(0, 60)
                        : "个人自定义精修参数配方",
                    badge: "自定配方",
                    values,
                    createdAt: Date.now(),
                  };
                  const updated = await updateState((draft) => {
                    draft.customPresets.unshift(preset);
                    draft.activePresetId = preset.id;
                  });
                  return { body: { ok: true, preset, state: updated } };
                }

                if (
                  req.path.startsWith("/presets/") &&
                  req.method === "DELETE"
                ) {
                  const presetId = decodeURIComponent(
                    req.path.slice("/presets/".length),
                  );
                  const updated = await updateState((draft) => {
                    draft.customPresets = draft.customPresets.filter(
                      (p) => p.id !== presetId,
                    );
                    if (draft.activePresetId === presetId) {
                      draft.activePresetId = null;
                    }
                  });
                  return { body: { ok: true, state: updated } };
                }

                if (req.path === "/export" && req.method === "POST") {
                  let imgBytes: Uint8Array | null = null;
                  if (req.bytes && req.bytes.byteLength > 0) {
                    imgBytes = req.bytes;
                  } else if (req.body && typeof req.body === "object") {
                    const b = req.body as Record<string, unknown>;
                    if (typeof b.dataUrl === "string") {
                      const commaIdx = b.dataUrl.indexOf(",");
                      const b64 =
                        commaIdx >= 0
                          ? b.dataUrl.slice(commaIdx + 1)
                          : b.dataUrl;
                      imgBytes = new Uint8Array(Buffer.from(b64, "base64"));
                    }
                  }

                  if (!imgBytes || imgBytes.byteLength === 0) {
                    return {
                      status: 400,
                      body: { ok: false, error: "导出图像数据为空" },
                    };
                  }

                  const dims = parseJpegDimensions(imgBytes);
                  const { dataDir } = host.dataPaths();
                  const exportDir = path.join(dataDir, "exports");
                  await mkdir(exportDir, { recursive: true });
                  const stamp = Math.max(Date.now(), lastExportStamp + 1);
                  lastExportStamp = stamp;
                  const fileName = `PixCake-${stamp}.jpg`;
                  const filePath = path.join(exportDir, fileName);

                  // Claim ownership of fileName BEFORE writing to disk so no concurrent cleanup can treat it as an orphan
                  inFlightExports.add(fileName);
                  try {
                    await writeFile(filePath, imgBytes);

                    const barrierHook = (
                      host as unknown as {
                        __onAfterExportWrite?: (
                          name: string,
                        ) => Promise<void> | void;
                      }
                    ).__onAfterExportWrite;
                    if (typeof barrierHook === "function") {
                      await barrierHook(fileName);
                    }

                    const title =
                      typeof req.query.title === "string" && req.query.title
                        ? req.query.title
                        : "精修成片";
                    const payloadByteLength = imgBytes.byteLength;

                    // Atomically register history entry AND prune evicted/unowned files inside the serialized lock
                    await runSerialized(async () => {
                      const current = normalizeState(host.getState());
                      const draft = JSON.parse(
                        JSON.stringify(current),
                      ) as Required<PixCakeStateDoc>;
                      draft.exportHistory.unshift({
                        fileName,
                        title,
                        width: dims?.width,
                        height: dims?.height,
                        byteLength: payloadByteLength,
                        createdAt: stamp,
                      });
                      let evictedFileNames: string[] = [];
                      if (draft.exportHistory.length > 20) {
                        const evicted = draft.exportHistory.splice(20);
                        evictedFileNames = evicted.map((item) => item.fileName);
                      }
                      const retainedSet = new Set(
                        draft.exportHistory.map((item) => item.fileName),
                      );
                      await host.setState(draft);

                      for (const oldName of evictedFileNames) {
                        if (
                          /^PixCake-\d+\.jpg$/.test(oldName) &&
                          !retainedSet.has(oldName) &&
                          !inFlightExports.has(oldName)
                        ) {
                          await unlink(path.join(exportDir, oldName)).catch(
                            () => undefined,
                          );
                        }
                      }
                      try {
                        const entries = await readdir(exportDir, {
                          withFileTypes: true,
                        });
                        for (const entry of entries) {
                          if (
                            entry.isFile() &&
                            /^PixCake-\d+\.jpg$/.test(entry.name) &&
                            !retainedSet.has(entry.name) &&
                            !inFlightExports.has(entry.name)
                          ) {
                            await unlink(
                              path.join(exportDir, entry.name),
                            ).catch(() => undefined);
                          }
                        }
                      } catch {
                        // ignore directory cleanup error
                      }
                    });
                  } finally {
                    inFlightExports.delete(fileName);
                  }

                  return {
                    body: {
                      ok: true,
                      fileName,
                      width: dims?.width ?? null,
                      height: dims?.height ?? null,
                      byteLength: imgBytes.byteLength,
                      downloadUrl: `../api/export/${encodeURIComponent(fileName)}`,
                    },
                  };
                }

                if (
                  req.path.startsWith("/export/") &&
                  (req.method === "GET" || req.method === "HEAD")
                ) {
                  const rawName = decodeURIComponent(
                    req.path.slice("/export/".length),
                  );
                  if (!/^PixCake-\d+\.jpg$/.test(rawName)) {
                    return {
                      status: 400,
                      body: { ok: false, error: "非法导出文件名" },
                    };
                  }
                  const { dataDir } = host.dataPaths();
                  const exportDir = path.join(dataDir, "exports");
                  const filePath = path.join(exportDir, rawName);
                  if (!existsSync(filePath)) {
                    return {
                      status: 404,
                      body: { ok: false, error: "导出文件不存在" },
                    };
                  }
                  const st = await lstat(filePath);
                  if (!st.isFile()) {
                    return {
                      status: 400,
                      body: { ok: false, error: "非法文件类型" },
                    };
                  }
                  const data = await readFile(filePath);
                  return {
                    headers: {
                      "content-type": "image/jpeg",
                      "content-disposition": `attachment; filename="${rawName}"`,
                    },
                    bytes: new Uint8Array(data),
                  };
                }

                return { status: 404, body: { error: "no such route" } };
              },
            },
          },
        };
      },
    },
  },
} satisfies WorkbenchPackage;
