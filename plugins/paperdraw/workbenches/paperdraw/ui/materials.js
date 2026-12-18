import { readFigure } from "./svg.js";

const types = ["pdf", "txt", "md", "markdown", "tex", "csv", "tsv", "svg"];
export const accept = types.map((type) => "." + type).join(",");
const maxText = 60000;
const messages = {
  en: {
    type: "Choose a text PDF, UTF-8 text, Markdown, TeX, CSV, TSV or static SVG file.",
    long: "Use a shorter excerpt. The limit is 60,000 characters.",
    large:
      "Extract the relevant pages into a PDF of up to 20 MiB and 200 pages.",
    pdf: "Could not read this PDF. Upload an unlocked PDF or paste the relevant passages.",
    scan: "This PDF has no selectable text. Run OCR or paste the relevant passages.",
    page: (n) => `[Page ${n}]`,
    svg: "Keep the SVG to 120,000 characters or fewer.",
    empty: "The file contains no text.",
    text: "Save the source as UTF-8 text and attach it again.",
  },
  zh: {
    type: "请选择可提取文字的 PDF、UTF-8 文本、Markdown、TeX、CSV、TSV 或静态 SVG 文件。",
    long: "请截取相关段落，文字上限为 60,000 个字符。",
    large: "请将相关页面另存为不超过 20 MiB、200 页的 PDF。",
    pdf: "无法读取这份 PDF。请上传未加密的文件或粘贴相关段落。",
    scan: "这份 PDF 没有可选中的文字。请先用 OCR 提取文字，或直接粘贴相关段落。",
    page: (n) => `[第 ${n} 页]`,
    svg: "SVG 长度不能超过 120,000 个字符。",
    empty: "文件中没有文字。",
    text: "请将文件另存为 UTF-8 文本后重新添加。",
  },
};

class ManuscriptError extends Error {}

async function manuscript(file, words) {
  if (file.size > 20 * 1024 * 1024) throw new ManuscriptError(words.large);
  let task;
  try {
    const { getDocument, GlobalWorkerOptions } =
      await import("./vendor/pdf.min.mjs");
    GlobalWorkerOptions.workerSrc = new URL(
      "./vendor/pdf.worker.min.mjs",
      import.meta.url,
    ).href;
    task = getDocument({
      data: await file.arrayBuffer(),
      disableFontFace: true,
      useWorkerFetch: false,
      isEvalSupported: false,
    });
    const pdf = await task.promise;
    if (pdf.numPages > 200) throw new ManuscriptError(words.large);
    let text = "";
    for (let n = 1; n <= pdf.numPages; n++) {
      const page = await pdf.getPage(n);
      let passage = "";
      // A word can span multiple font runs. Only PDF line endings add whitespace.
      for await (const { items } of page.streamTextContent()) {
        for (const item of items) {
          passage += (item.str ?? "") + (item.hasEOL ? "\n" : "");
          if (text.length + passage.length > maxText)
            throw new ManuscriptError(words.long);
        }
      }
      page.cleanup();
      if (!passage.trim()) continue;
      if (text) text += "\n\n";
      text += words.page(n) + "\n" + passage.trim();
      if (text.length > maxText) throw new ManuscriptError(words.long);
    }
    if (!text) throw new ManuscriptError(words.scan);
    return text;
  } catch (error) {
    if (error instanceof ManuscriptError) throw error;
    throw new Error(words.pdf);
  } finally {
    await task?.destroy().catch(() => {});
  }
}

export async function readMaterial(file, lang = "en") {
  const words = messages[lang] ?? messages.en;
  const name = file.name;
  const type = name.toLowerCase().match(/\.([a-z]+)$/)?.[1];
  if (!types.includes(type)) throw new Error(words.type);
  if (type === "pdf") return { name, text: await manuscript(file, words) };

  const svg = type === "svg";
  if (file.size > 1024 * 1024) throw new Error(svg ? words.svg : words.long);
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(
      await file.arrayBuffer(),
    );
  } catch {
    throw new Error(words.text);
  }
  if (!text.trim()) throw new Error(words.empty);
  if (text.includes("\0")) throw new Error(words.text);
  if (svg) return { name, figure: readFigure(text, lang) };
  if (text.length > maxText) throw new ManuscriptError(words.long);
  // Preserve empty first/last fields, tabs and quoted newlines in measurement data.
  return { name, text };
}
