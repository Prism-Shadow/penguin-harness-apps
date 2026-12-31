/// <reference path="./node-builtins.d.ts" />
import { randomUUID } from "node:crypto";
import type {
  CommerceDataset,
  DatasetAuditReport,
  ProductRow,
  ReviewRow,
  ReviewSourceType,
  ValidationIssue,
} from "./types.js";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
export const MAX_PRODUCT_ROWS = 5_000;
export const MAX_REVIEW_ROWS = 20_000;
export const MAX_META_TEXT_CHARS = 200;

const utf8Encoder = new TextEncoder();

export function utf8ByteLength(text: string): number {
  return utf8Encoder.encode(text).byteLength;
}

interface ParsedTable {
  headers: string[];
  rows: Array<{ rowNumber: number; cells: string[] }>;
  unclosedQuoteLine: number | null;
}

/**
 * RFC-4180 compliant CSV parser that preserves exact 1-based physical starting
 * row numbers across quoted multi-line cells, treats `"` as quote-opening only
 * at the start of a field (preserving unquoted dimensions like `24" Monitor`),
 * increments line counters on bare `\r` inside quotes, and reports unclosed quotes.
 */
export function parseCsvTable(text: string): ParsedTable {
  const clean = text.replace(/^\uFEFF/, "");
  const records: Array<{ rowNumber: number; cells: string[] }> = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  let atFieldStart = true;
  let lineNum = 1;
  let recordStartLine = 1;
  let quoteOpenLine = 1;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        if (ch === "\r") {
          lineNum++;
          if (clean[i + 1] === "\n") {
            field += "\r\n";
            i++;
          } else {
            field += "\r";
          }
        } else {
          if (ch === "\n") lineNum++;
          field += ch;
        }
      }
      continue;
    }

    if (ch === '"' && atFieldStart && field.trim() === "") {
      inQuotes = true;
      atFieldStart = false;
      field = "";
      quoteOpenLine = lineNum;
    } else if (ch === ",") {
      row.push(field.trim());
      field = "";
      atFieldStart = true;
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && clean[i + 1] === "\n") i++;
      row.push(field.trim());
      field = "";
      atFieldStart = true;
      if (row.some((c) => c.length > 0)) {
        records.push({ rowNumber: recordStartLine, cells: row });
      }
      row = [];
      lineNum++;
      recordStartLine = lineNum;
    } else {
      field += ch;
      if (ch !== " " && ch !== "\t") {
        atFieldStart = false;
      }
    }
  }

  const unclosedQuoteLine = inQuotes ? quoteOpenLine : null;

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c.length > 0)) {
      records.push({ rowNumber: recordStartLine, cells: row });
    }
  }

  if (records.length === 0) {
    return { headers: [], rows: [], unclosedQuoteLine };
  }
  const [headerRec, ...dataRows] = records;
  return {
    headers: headerRec.cells.map((h) => h.trim()),
    rows: dataRows,
    unclosedQuoteLine,
  };
}

function normalizeKey(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[\s\-()（）/%￥¥$]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "");
}

const PRODUCT_ALIASES: Record<string, string[]> = {
  product_id: [
    "product_id",
    "sku",
    "sku_id",
    "item_id",
    "id",
    "商品id",
    "商品标识",
    "商品编码",
    "货号",
  ],
  title: [
    "title",
    "product_name",
    "sku_name",
    "name",
    "商品名称",
    "标题",
    "品名",
  ],
  category: ["category", "cat", "品类", "类目", "分类"],
  sale_price: [
    "sale_price",
    "selling_price",
    "retail_price",
    "price",
    "售价",
    "销售价",
    "客单价",
    "单价",
  ],
  unit_cost: [
    "unit_cost",
    "purchase_cost",
    "cogs",
    "cost",
    "单位成本",
    "成本",
    "进货价",
    "采购成本",
  ],
  shipping_fee: [
    "shipping_fee",
    "fulfillment_cost",
    "logistics_cost",
    "shipping",
    "运费",
    "履约成本",
    "物流费",
  ],
  platform_fee_rate: [
    "platform_fee_rate",
    "commission_rate",
    "fee_rate",
    "平台佣金率",
    "佣金率",
    "扣点",
  ],
  sales_30d: [
    "sales_30d",
    "sales_volume",
    "monthly_sales",
    "sales",
    "volume",
    "销量",
    "月销量",
    "30日销量",
  ],
  inventory: [
    "inventory",
    "stock_qty",
    "on_hand",
    "stock",
    "库存",
    "库存量",
    "可用库存",
  ],
  return_rate: ["return_rate", "refund_rate", "退货率", "退款率"],
  conversion_rate: ["conversion_rate", "cvr", "转化率"],
  rating_avg: ["rating_avg", "rating", "score", "评分", "星级评分"],
  ad_spend_30d: [
    "ad_spend_30d",
    "ad_spend",
    "marketing_spend",
    "广告费",
    "推广费",
    "30日广告费",
  ],
};

const REVIEW_ALIASES: Record<string, string[]> = {
  review_id: ["review_id", "comment_id", "id", "评论id", "评价id", "编号"],
  product_id: [
    "product_id",
    "sku",
    "sku_id",
    "item_id",
    "商品id",
    "商品标识",
    "货号",
  ],
  source_type: [
    "source_type",
    "source",
    "type",
    "来源类型",
    "是否竞品",
    "评价来源",
  ],
  rating: ["rating", "stars", "score", "评分", "星级"],
  review_date: ["review_date", "date", "created_at", "日期", "评价日期"],
  channel: ["channel", "platform", "source_name", "渠道", "平台", "来源"],
  content: [
    "content",
    "review",
    "text",
    "comment",
    "body",
    "评论内容",
    "评价内容",
    "内容",
  ],
};

/**
 * Resolves canonical column names in alias priority order (canonical name first,
 * then more specific aliases before generic fallbacks like `id`).
 */
function resolveColumnMap(
  headers: string[],
  aliases: Record<string, string[]>,
): Record<string, { index: number; originalName: string }> {
  const normalizedHeaders = headers.map((h) => normalizeKey(h));
  const map: Record<string, { index: number; originalName: string }> = {};
  for (const [canonical, names] of Object.entries(aliases)) {
    for (const alias of names) {
      const normAlias = normalizeKey(alias);
      const idx = normalizedHeaders.indexOf(normAlias);
      if (idx !== -1) {
        map[canonical] = { index: idx, originalName: headers[idx] };
        break;
      }
    }
  }
  return map;
}

// Validate thousands grouping strictly (e.g. 1,437 or 1,234.56) before stripping commas so
// malformed inputs such as "1,,2" or "99,90" are rejected instead of silently becoming 12 or 9990.
const STRICT_NUMBER_RE =
  /^[+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+)(?:[eE][+-]?\d+)?$/;

function parseNumberStrict(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  // Support leading currency symbols before or after a sign (e.g. ¥119, -¥10, -$5, ￥1,299)
  const cleaned = trimmed
    .replace(/^([+-]?)\s*[￥¥$€£]\s*/, "$1")
    .replace(/^[￥¥$€£]\s*([+-]?)/, "$1");
  if (!STRICT_NUMBER_RE.test(cleaned)) return null;
  const num = Number(cleaned.replace(/,/g, ""));
  return Number.isFinite(num) ? num : null;
}

function parseRateStrict(raw: string): {
  value: number | null;
  isPercentLiteral: boolean;
} {
  const trimmed = raw.trim();
  if (!trimmed) return { value: null, isPercentLiteral: false };
  const hasPct = trimmed.endsWith("%");
  const core = hasPct ? trimmed.slice(0, -1).trim() : trimmed;
  if (!STRICT_NUMBER_RE.test(core)) {
    return { value: null, isPercentLiteral: hasPct };
  }
  const num = Number(core.replace(/,/g, ""));
  if (!Number.isFinite(num)) return { value: null, isPercentLiteral: hasPct };
  return {
    value: hasPct ? num / 100 : num,
    isPercentLiteral: hasPct,
  };
}

function normalizeIsoDate(raw: string): string | null {
  const s = raw.trim();
  if (!s) return "";
  // Accept YYYY-MM-DD, YYYY/M/D, YYYY.M.D, and ISO 8601 timestamps (YYYY-MM-DDTHH:mm:ssZ or space-separated)
  const m =
    /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/.exec(
      s,
    );
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== mo - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return `${String(y).padStart(4, "0")}-${String(mo).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function parseJsonRecords(
  rawText: string,
  expectedArrayKey: "products" | "reviews",
): Array<{ rowNumber: number; record: Record<string, string> }> {
  const parsed: unknown = JSON.parse(rawText);
  let arr: unknown;
  if (Array.isArray(parsed)) {
    arr = parsed;
  } else if (
    parsed &&
    typeof parsed === "object" &&
    Array.isArray((parsed as Record<string, unknown>)[expectedArrayKey])
  ) {
    arr = (parsed as Record<string, unknown>)[expectedArrayKey];
  } else {
    throw new Error(
      `JSON must be an array of row objects or an object containing "${expectedArrayKey}: [...]".`,
    );
  }
  const out: Array<{ rowNumber: number; record: Record<string, string> }> = [];
  for (let i = 0; i < (arr as unknown[]).length; i++) {
    const item = (arr as unknown[])[i];
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new Error(
        `Row ${i + 1} in ${expectedArrayKey} JSON must be a plain object.`,
      );
    }
    const rec: Record<string, string> = {};
    for (const [k, v] of Object.entries(item as Record<string, unknown>)) {
      if (v === null || v === undefined) {
        rec[k] = "";
      } else if (
        typeof v === "string" ||
        typeof v === "number" ||
        typeof v === "boolean"
      ) {
        rec[k] = String(v).trim();
      } else {
        // Reject nested objects/arrays rather than silently coercing `[100]` -> `"100"`
        rec[k] = "[invalid_non_scalar]";
      }
    }
    out.push({ rowNumber: i + 1, record: rec });
  }
  return out;
}

function getRecordCell(
  record: Record<string, string>,
  aliases: string[],
): { raw: string; columnName: string } {
  const entries = Object.entries(record);
  for (const alias of aliases) {
    const normAlias = normalizeKey(alias);
    for (const [k, v] of entries) {
      if (normalizeKey(k) === normAlias) {
        return { raw: v, columnName: k };
      }
    }
  }
  return { raw: "", columnName: aliases[0] };
}

export function ingestProducts(
  rawText: string,
  format: "csv" | "json",
): { products: ProductRow[]; issues: ValidationIssue[] } {
  if (utf8ByteLength(rawText) > MAX_UPLOAD_BYTES) {
    throw new Error(
      `Product payload exceeds maximum allowed size (${MAX_UPLOAD_BYTES} bytes).`,
    );
  }
  const issues: ValidationIssue[] = [];
  const products: ProductRow[] = [];
  const seenIds = new Map<string, number>();

  let rows: Array<{
    rowNumber: number;
    get: (canonical: string) => { raw: string; columnName: string };
  }> = [];

  if (format === "csv") {
    const table = parseCsvTable(rawText);
    if (table.unclosedQuoteLine !== null) {
      issues.push({
        dataset: "products",
        row: table.unclosedQuoteLine,
        column: "csv",
        severity: "error",
        code: "UNCLOSED_QUOTE",
        rawValue: '"',
        message: `Row ${table.unclosedQuoteLine}: unclosed double quote in product CSV.`,
      });
      return { products, issues };
    }
    if (table.headers.length === 0) {
      issues.push({
        dataset: "products",
        row: 1,
        column: "header",
        severity: "error",
        code: "EMPTY_TABLE",
        rawValue: "",
        message: "Product CSV is empty or missing a header row.",
      });
      return { products, issues };
    }
    if (table.rows.length > MAX_PRODUCT_ROWS) {
      issues.push({
        dataset: "products",
        row: 1,
        column: "rows",
        severity: "error",
        code: "ROW_LIMIT_EXCEEDED",
        rawValue: String(table.rows.length),
        message: `Product table has ${table.rows.length} rows, exceeding limit of ${MAX_PRODUCT_ROWS}.`,
      });
      return { products, issues };
    }
    const colMap = resolveColumnMap(table.headers, PRODUCT_ALIASES);
    const requiredCols = [
      "product_id",
      "category",
      "sale_price",
      "unit_cost",
      "sales_30d",
      "inventory",
    ];
    for (const reqCol of requiredCols) {
      if (!colMap[reqCol]) {
        issues.push({
          dataset: "products",
          row: 1,
          column: reqCol,
          severity: "error",
          code: "MISSING_REQUIRED_COLUMN",
          rawValue: "",
          message: `Missing required column "${reqCol}" (accepted aliases: ${PRODUCT_ALIASES[reqCol].slice(0, 4).join(", ")}).`,
        });
      }
    }
    if (issues.some((i) => i.code === "MISSING_REQUIRED_COLUMN")) {
      return { products, issues };
    }
    if (table.rows.length === 0) {
      issues.push({
        dataset: "products",
        row: 2,
        column: "rows",
        severity: "error",
        code: "NO_DATA_ROWS",
        rawValue: "",
        message:
          "Product CSV contains only a header row and zero product data rows.",
      });
      return { products, issues };
    }

    rows = table.rows.map((r) => ({
      rowNumber: r.rowNumber,
      get: (canonical: string) => {
        const entry = colMap[canonical];
        if (!entry) return { raw: "", columnName: canonical };
        return {
          raw: (r.cells[entry.index] ?? "").trim(),
          columnName: entry.originalName,
        };
      },
    }));
  } else {
    const jsonRecs = parseJsonRecords(rawText, "products");
    if (jsonRecs.length === 0) {
      issues.push({
        dataset: "products",
        row: 1,
        column: "products",
        severity: "error",
        code: "EMPTY_TABLE",
        rawValue: "",
        message: "Product JSON array is empty.",
      });
      return { products, issues };
    }
    if (jsonRecs.length > MAX_PRODUCT_ROWS) {
      issues.push({
        dataset: "products",
        row: 1,
        column: "products",
        severity: "error",
        code: "ROW_LIMIT_EXCEEDED",
        rawValue: String(jsonRecs.length),
        message: `Product JSON has ${jsonRecs.length} rows, exceeding limit of ${MAX_PRODUCT_ROWS}.`,
      });
      return { products, issues };
    }
    rows = jsonRecs.map((r) => ({
      rowNumber: r.rowNumber,
      get: (canonical: string) =>
        getRecordCell(r.record, PRODUCT_ALIASES[canonical] ?? [canonical]),
    }));
  }

  for (const r of rows) {
    let rowHasError = false;
    const idCell = r.get("product_id");
    const titleCell = r.get("title");
    const catCell = r.get("category");
    const priceCell = r.get("sale_price");
    const costCell = r.get("unit_cost");
    const shipCell = r.get("shipping_fee");
    const feeCell = r.get("platform_fee_rate");
    const salesCell = r.get("sales_30d");
    const invCell = r.get("inventory");
    const retCell = r.get("return_rate");
    const cvrCell = r.get("conversion_rate");
    const ratingCell = r.get("rating_avg");
    const adCell = r.get("ad_spend_30d");

    const productId = idCell.raw.trim();
    if (!productId || productId === "[invalid_non_scalar]") {
      rowHasError = true;
      issues.push({
        dataset: "products",
        row: r.rowNumber,
        column: idCell.columnName,
        severity: "error",
        code: "MISSING_REQUIRED_VALUE",
        rawValue: idCell.raw,
        message: `Row ${r.rowNumber}, column "${idCell.columnName}": product_id is required.`,
      });
    } else if (seenIds.has(productId)) {
      rowHasError = true;
      issues.push({
        dataset: "products",
        row: r.rowNumber,
        column: idCell.columnName,
        severity: "error",
        code: "DUPLICATE_PRODUCT_ID",
        rawValue: productId,
        message: `Row ${r.rowNumber}, column "${idCell.columnName}": duplicate product_id "${productId}" (first seen on row ${seenIds.get(productId)}).`,
      });
    } else {
      seenIds.set(productId, r.rowNumber);
    }

    const category = catCell.raw.trim();
    if (!category || category === "[invalid_non_scalar]") {
      rowHasError = true;
      issues.push({
        dataset: "products",
        row: r.rowNumber,
        column: catCell.columnName,
        severity: "error",
        code: "MISSING_REQUIRED_VALUE",
        rawValue: catCell.raw,
        message: `Row ${r.rowNumber}, column "${catCell.columnName}": category is required.`,
      });
    }

    const salePrice = parseNumberStrict(priceCell.raw);
    if (salePrice === null || salePrice < 0.01) {
      rowHasError = true;
      issues.push({
        dataset: "products",
        row: r.rowNumber,
        column: priceCell.columnName,
        severity: "error",
        code: salePrice === null ? "INVALID_NUMBER" : "NON_POSITIVE_PRICE",
        rawValue: priceCell.raw,
        message: `Row ${r.rowNumber}, column "${priceCell.columnName}": sale_price must be >= 0.01 (got "${priceCell.raw}").`,
      });
    }

    const unitCost = parseNumberStrict(costCell.raw);
    if (unitCost === null || unitCost < 0) {
      rowHasError = true;
      issues.push({
        dataset: "products",
        row: r.rowNumber,
        column: costCell.columnName,
        severity: "error",
        code: unitCost === null ? "INVALID_NUMBER" : "NEGATIVE_VALUE",
        rawValue: costCell.raw,
        message: `Row ${r.rowNumber}, column "${costCell.columnName}": unit_cost must be a non-negative number (got "${costCell.raw}").`,
      });
    }

    const sales30dRaw = parseNumberStrict(salesCell.raw);
    if (sales30dRaw === null || sales30dRaw < 0) {
      rowHasError = true;
      issues.push({
        dataset: "products",
        row: r.rowNumber,
        column: salesCell.columnName,
        severity: "error",
        code: sales30dRaw === null ? "INVALID_NUMBER" : "NEGATIVE_VALUE",
        rawValue: salesCell.raw,
        message: `Row ${r.rowNumber}, column "${salesCell.columnName}": sales_30d must be >= 0 (got "${salesCell.raw}").`,
      });
    }

    const inventoryRaw = parseNumberStrict(invCell.raw);
    if (inventoryRaw === null || inventoryRaw < 0) {
      rowHasError = true;
      issues.push({
        dataset: "products",
        row: r.rowNumber,
        column: invCell.columnName,
        severity: "error",
        code: inventoryRaw === null ? "INVALID_NUMBER" : "NEGATIVE_VALUE",
        rawValue: invCell.raw,
        message: `Row ${r.rowNumber}, column "${invCell.columnName}": inventory must be >= 0 (got "${invCell.raw}").`,
      });
    }

    let shippingFee = 0;
    if (shipCell.raw) {
      const parsed = parseNumberStrict(shipCell.raw);
      if (parsed === null || parsed < 0) {
        rowHasError = true;
        issues.push({
          dataset: "products",
          row: r.rowNumber,
          column: shipCell.columnName,
          severity: "error",
          code: "INVALID_NUMBER",
          rawValue: shipCell.raw,
          message: `Row ${r.rowNumber}, column "${shipCell.columnName}": shipping_fee must be >= 0 (got "${shipCell.raw}").`,
        });
      } else {
        shippingFee = parsed;
      }
    }

    let platformFeeRate = 0;
    if (feeCell.raw) {
      const parsed = parseRateStrict(feeCell.raw);
      if (parsed.value === null || parsed.value < 0 || parsed.value >= 1) {
        rowHasError = true;
        issues.push({
          dataset: "products",
          row: r.rowNumber,
          column: feeCell.columnName,
          severity: "error",
          code: "OUT_OF_RANGE_RATE",
          rawValue: feeCell.raw,
          message: `Row ${r.rowNumber}, column "${feeCell.columnName}": platform_fee_rate must be in [0, 1) (e.g. 0.05 or 5%, got "${feeCell.raw}").`,
        });
      } else {
        platformFeeRate = parsed.value;
      }
    }

    let returnRate = 0;
    if (retCell.raw) {
      const parsed = parseRateStrict(retCell.raw);
      if (parsed.value === null || parsed.value < 0 || parsed.value > 1) {
        rowHasError = true;
        issues.push({
          dataset: "products",
          row: r.rowNumber,
          column: retCell.columnName,
          severity: "error",
          code: "OUT_OF_RANGE_RATE",
          rawValue: retCell.raw,
          message: `Row ${r.rowNumber}, column "${retCell.columnName}": return_rate must be in [0, 1] (e.g. 0.042 or 4.2%, got "${retCell.raw}").`,
        });
      } else {
        returnRate = parsed.value;
      }
    }

    let conversionRate = 0;
    if (cvrCell.raw) {
      const parsed = parseRateStrict(cvrCell.raw);
      if (parsed.value === null || parsed.value < 0 || parsed.value > 1) {
        rowHasError = true;
        issues.push({
          dataset: "products",
          row: r.rowNumber,
          column: cvrCell.columnName,
          severity: "error",
          code: "OUT_OF_RANGE_RATE",
          rawValue: cvrCell.raw,
          message: `Row ${r.rowNumber}, column "${cvrCell.columnName}": conversion_rate must be in [0, 1] (got "${cvrCell.raw}").`,
        });
      } else {
        conversionRate = parsed.value;
      }
    }

    let ratingAvg: number | null = null;
    if (ratingCell.raw) {
      const parsed = parseNumberStrict(ratingCell.raw);
      if (parsed === null || parsed < 1 || parsed > 5) {
        rowHasError = true;
        issues.push({
          dataset: "products",
          row: r.rowNumber,
          column: ratingCell.columnName,
          severity: "error",
          code: "OUT_OF_RANGE_RATING",
          rawValue: ratingCell.raw,
          message: `Row ${r.rowNumber}, column "${ratingCell.columnName}": rating_avg must be in [1, 5] (got "${ratingCell.raw}").`,
        });
      } else {
        ratingAvg = parsed;
      }
    }

    let adSpend30d = 0;
    if (adCell.raw) {
      const parsed = parseNumberStrict(adCell.raw);
      if (parsed === null || parsed < 0) {
        rowHasError = true;
        issues.push({
          dataset: "products",
          row: r.rowNumber,
          column: adCell.columnName,
          severity: "error",
          code: "INVALID_NUMBER",
          rawValue: adCell.raw,
          message: `Row ${r.rowNumber}, column "${adCell.columnName}": ad_spend_30d must be >= 0 (got "${adCell.raw}").`,
        });
      } else {
        adSpend30d = parsed;
      }
    }

    if (
      !rowHasError &&
      salePrice !== null &&
      unitCost !== null &&
      sales30dRaw !== null &&
      inventoryRaw !== null
    ) {
      const sales30d = Math.round(sales30dRaw);
      const inventory = Math.round(inventoryRaw);

      if (unitCost >= salePrice) {
        issues.push({
          dataset: "products",
          row: r.rowNumber,
          column: costCell.columnName,
          severity: "warning",
          code: "NEGATIVE_OR_ZERO_GROSS_MARGIN",
          rawValue: `${unitCost} >= ${salePrice}`,
          message: `Row ${r.rowNumber} (${productId}): unit_cost (${unitCost}) >= sale_price (${salePrice}); baseline gross margin is non-positive.`,
        });
      }
      if (returnRate >= 0.12) {
        issues.push({
          dataset: "products",
          row: r.rowNumber,
          column: retCell.columnName,
          severity: "warning",
          code: "HIGH_RETURN_RATE",
          rawValue: `${(returnRate * 100).toFixed(1)}%`,
          message: `Row ${r.rowNumber} (${productId}): elevated return_rate (${(returnRate * 100).toFixed(1)}%) erodes net contribution.`,
        });
      }
      if (sales30d === 0 && inventory > 0) {
        issues.push({
          dataset: "products",
          row: r.rowNumber,
          column: invCell.columnName,
          severity: "warning",
          code: "SEVERE_OVERSTOCK",
          rawValue: `0 sales / ${inventory} stock`,
          message: `Row ${r.rowNumber} (${productId}): zero 30-day sales with ${inventory} units in stock indicates deadstock risk.`,
        });
      } else if (sales30d > 0) {
        const dos = Math.round((inventory / (sales30d / 30)) * 100) / 100;
        if (dos > 90) {
          issues.push({
            dataset: "products",
            row: r.rowNumber,
            column: invCell.columnName,
            severity: "warning",
            code: "SEVERE_OVERSTOCK",
            rawValue: `${dos.toFixed(1)}d`,
            message: `Row ${r.rowNumber} (${productId}): ${dos.toFixed(1)} days of inventory exceeds 90-day turnover guardrail.`,
          });
        }
      }

      products.push({
        rowNumber: r.rowNumber,
        productId,
        title:
          titleCell.raw && titleCell.raw !== "[invalid_non_scalar]"
            ? titleCell.raw.trim().slice(0, 240)
            : productId,
        category: category.slice(0, 120),
        salePrice,
        unitCost,
        shippingFee,
        platformFeeRate,
        sales30d,
        inventory,
        returnRate,
        conversionRate,
        ratingAvg,
        adSpend30d,
      });
    }
  }

  return { products, issues };
}

export function ingestReviews(
  rawText: string,
  format: "csv" | "json",
  validProductIds: Set<string>,
): { reviews: ReviewRow[]; issues: ValidationIssue[] } {
  if (!rawText.trim()) {
    return { reviews: [], issues: [] };
  }
  if (utf8ByteLength(rawText) > MAX_UPLOAD_BYTES) {
    throw new Error(
      `Review payload exceeds maximum allowed size (${MAX_UPLOAD_BYTES} bytes).`,
    );
  }

  const issues: ValidationIssue[] = [];
  const reviews: ReviewRow[] = [];
  const seenReviewIds = new Map<string, number>();

  let rows: Array<{
    rowNumber: number;
    get: (canonical: string) => { raw: string; columnName: string };
  }> = [];

  if (format === "csv") {
    const table = parseCsvTable(rawText);
    if (table.unclosedQuoteLine !== null) {
      issues.push({
        dataset: "reviews",
        row: table.unclosedQuoteLine,
        column: "csv",
        severity: "error",
        code: "UNCLOSED_QUOTE",
        rawValue: '"',
        message: `Row ${table.unclosedQuoteLine}: unclosed double quote in review CSV.`,
      });
      return { reviews, issues };
    }
    if (table.headers.length === 0) {
      return { reviews, issues };
    }
    if (table.rows.length > MAX_REVIEW_ROWS) {
      issues.push({
        dataset: "reviews",
        row: 1,
        column: "rows",
        severity: "error",
        code: "ROW_LIMIT_EXCEEDED",
        rawValue: String(table.rows.length),
        message: `Review table has ${table.rows.length} rows, exceeding limit of ${MAX_REVIEW_ROWS}.`,
      });
      return { reviews, issues };
    }
    const colMap = resolveColumnMap(table.headers, REVIEW_ALIASES);
    for (const reqCol of ["product_id", "content"]) {
      if (!colMap[reqCol]) {
        issues.push({
          dataset: "reviews",
          row: 1,
          column: reqCol,
          severity: "error",
          code: "MISSING_REQUIRED_COLUMN",
          rawValue: "",
          message: `Review table missing required column "${reqCol}".`,
        });
      }
    }
    if (issues.some((i) => i.code === "MISSING_REQUIRED_COLUMN")) {
      return { reviews, issues };
    }
    rows = table.rows.map((r) => ({
      rowNumber: r.rowNumber,
      get: (canonical: string) => {
        const entry = colMap[canonical];
        if (!entry) return { raw: "", columnName: canonical };
        return {
          raw: (r.cells[entry.index] ?? "").trim(),
          columnName: entry.originalName,
        };
      },
    }));
  } else {
    const jsonRecs = parseJsonRecords(rawText, "reviews");
    if (jsonRecs.length > MAX_REVIEW_ROWS) {
      issues.push({
        dataset: "reviews",
        row: 1,
        column: "reviews",
        severity: "error",
        code: "ROW_LIMIT_EXCEEDED",
        rawValue: String(jsonRecs.length),
        message: `Review JSON has ${jsonRecs.length} rows, exceeding limit of ${MAX_REVIEW_ROWS}.`,
      });
      return { reviews, issues };
    }
    rows = jsonRecs.map((r) => ({
      rowNumber: r.rowNumber,
      get: (canonical: string) =>
        getRecordCell(r.record, REVIEW_ALIASES[canonical] ?? [canonical]),
    }));
  }

  // Pre-collect explicit review IDs so auto-generated IDs never collide with explicit ones
  const explicitIds = new Set<string>();
  for (const r of rows) {
    const id = r.get("review_id").raw.trim();
    if (id && id !== "[invalid_non_scalar]") explicitIds.add(id);
  }

  let autoIdx = 1;
  const nextAutoReviewId = (): string => {
    while (true) {
      const candidate = `R-${String(autoIdx).padStart(3, "0")}`;
      autoIdx++;
      if (!explicitIds.has(candidate) && !seenReviewIds.has(candidate)) {
        return candidate;
      }
    }
  };

  for (const r of rows) {
    let rowHasError = false;
    const revIdCell = r.get("review_id");
    const prodIdCell = r.get("product_id");
    const srcCell = r.get("source_type");
    const ratingCell = r.get("rating");
    const dateCell = r.get("review_date");
    const channelCell = r.get("channel");
    const contentCell = r.get("content");

    const explicitId =
      revIdCell.raw && revIdCell.raw !== "[invalid_non_scalar]"
        ? revIdCell.raw.trim()
        : "";
    const reviewId = explicitId || nextAutoReviewId();
    if (seenReviewIds.has(reviewId)) {
      rowHasError = true;
      issues.push({
        dataset: "reviews",
        row: r.rowNumber,
        column: revIdCell.columnName,
        severity: "error",
        code: "DUPLICATE_REVIEW_ID",
        rawValue: reviewId,
        message: `Row ${r.rowNumber}, column "${revIdCell.columnName}": duplicate review_id "${reviewId}" (first seen on row ${seenReviewIds.get(reviewId)}).`,
      });
    } else {
      seenReviewIds.set(reviewId, r.rowNumber);
    }

    const productId = prodIdCell.raw.trim();
    if (!productId || productId === "[invalid_non_scalar]") {
      rowHasError = true;
      issues.push({
        dataset: "reviews",
        row: r.rowNumber,
        column: prodIdCell.columnName,
        severity: "error",
        code: "MISSING_REQUIRED_VALUE",
        rawValue: prodIdCell.raw,
        message: `Row ${r.rowNumber}, column "${prodIdCell.columnName}": review product_id is required.`,
      });
    } else if (validProductIds.size > 0 && !validProductIds.has(productId)) {
      issues.push({
        dataset: "reviews",
        row: r.rowNumber,
        column: prodIdCell.columnName,
        severity: "warning",
        code: "ORPHAN_PRODUCT_REFERENCE",
        rawValue: productId,
        message: `Row ${r.rowNumber}, column "${prodIdCell.columnName}": review "${reviewId}" references unknown product_id "${productId}".`,
      });
    }

    const content = contentCell.raw.trim();
    if (!content || content === "[invalid_non_scalar]") {
      rowHasError = true;
      issues.push({
        dataset: "reviews",
        row: r.rowNumber,
        column: contentCell.columnName,
        severity: "error",
        code: "MISSING_REQUIRED_VALUE",
        rawValue: contentCell.raw,
        message: `Row ${r.rowNumber}, column "${contentCell.columnName}": review content is empty.`,
      });
    }

    let rating = 3;
    if (ratingCell.raw) {
      const parsed = parseNumberStrict(ratingCell.raw);
      if (parsed === null || parsed < 1 || parsed > 5) {
        rowHasError = true;
        issues.push({
          dataset: "reviews",
          row: r.rowNumber,
          column: ratingCell.columnName,
          severity: "error",
          code: "OUT_OF_RANGE_RATING",
          rawValue: ratingCell.raw,
          message: `Row ${r.rowNumber}, column "${ratingCell.columnName}": review rating must be in [1, 5] (got "${ratingCell.raw}").`,
        });
      } else {
        rating = Math.round(parsed);
      }
    }

    let reviewDate = "";
    if (dateCell.raw) {
      const normalized = normalizeIsoDate(dateCell.raw);
      if (normalized === null) {
        rowHasError = true;
        issues.push({
          dataset: "reviews",
          row: r.rowNumber,
          column: dateCell.columnName,
          severity: "error",
          code: "INVALID_DATE",
          rawValue: dateCell.raw,
          message: `Row ${r.rowNumber}, column "${dateCell.columnName}": invalid date "${dateCell.raw}" (expected YYYY-MM-DD or ISO-8601 timestamp).`,
        });
      } else {
        reviewDate = normalized;
      }
    }

    const srcLower = srcCell.raw.trim().toLowerCase();
    let sourceType: ReviewSourceType = "own";
    if (
      srcLower === "competitor" ||
      srcLower === "comp" ||
      srcLower === "竞品" ||
      srcLower === "true" ||
      srcLower === "1"
    ) {
      sourceType = "competitor";
    } else if (
      srcLower &&
      srcLower !== "own" &&
      srcLower !== "self" &&
      srcLower !== "本店" &&
      srcLower !== "自有" &&
      srcLower !== "false" &&
      srcLower !== "0"
    ) {
      issues.push({
        dataset: "reviews",
        row: r.rowNumber,
        column: srcCell.columnName,
        severity: "warning",
        code: "UNKNOWN_SOURCE_TYPE",
        rawValue: srcCell.raw,
        message: `Row ${r.rowNumber}, column "${srcCell.columnName}": unrecognized source_type "${srcCell.raw}", defaulted to "own".`,
      });
    }

    if (!rowHasError) {
      reviews.push({
        rowNumber: r.rowNumber,
        reviewId,
        productId,
        sourceType,
        rating,
        reviewDate,
        channel:
          channelCell.raw && channelCell.raw !== "[invalid_non_scalar]"
            ? channelCell.raw.trim().slice(0, 64)
            : "Unknown",
        content: content.slice(0, 2000),
      });
    }
  }

  return { reviews, issues };
}

export function buildCommerceDataset(input: {
  name: string;
  source: string;
  currency?: string;
  isSample?: boolean;
  productsText: string;
  productsFormat: "csv" | "json";
  reviewsText?: string;
  reviewsFormat?: "csv" | "json";
}): { dataset: CommerceDataset | null; audit: DatasetAuditReport } {
  const prodRes = ingestProducts(input.productsText, input.productsFormat);
  const validIds = new Set(prodRes.products.map((p) => p.productId));
  const revRes = ingestReviews(
    input.reviewsText ?? "",
    input.reviewsFormat ?? "csv",
    validIds,
  );

  const issues = [...prodRes.issues, ...revRes.issues];
  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;
  const ownReviewCount = revRes.reviews.filter(
    (r) => r.sourceType === "own",
  ).length;
  const competitorReviewCount = revRes.reviews.filter(
    (r) => r.sourceType === "competitor",
  ).length;

  const audit: DatasetAuditReport = {
    productRowCount: prodRes.products.length,
    reviewRowCount: revRes.reviews.length,
    ownReviewCount,
    competitorReviewCount,
    errorCount,
    warningCount,
    passed: errorCount === 0 && prodRes.products.length > 0,
    issues,
  };

  if (!audit.passed) {
    return { dataset: null, audit };
  }

  const dataset: CommerceDataset = {
    id: randomUUID(),
    name:
      input.name.trim().slice(0, MAX_META_TEXT_CHARS) ||
      "Untitled Commerce Dataset",
    source: input.source.trim().slice(0, MAX_META_TEXT_CHARS) || "User Upload",
    currency:
      (input.currency ?? "CNY").trim().toUpperCase().slice(0, 8) || "CNY",
    createdAt: new Date().toISOString(),
    isSample: Boolean(input.isSample),
    products: prodRes.products,
    reviews: revRes.reviews,
    audit,
  };
  return { dataset, audit };
}
