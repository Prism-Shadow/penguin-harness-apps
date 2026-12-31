import type {
  DataAuditIssue,
  DataAuditReport,
  OhlcvBar,
  TradeFill,
} from "./types.js";

export const MAX_IMPORT_BYTES = 5 * 1024 * 1024;
export const MAX_OHLCV_ROWS = 20000;

const DATE_RE = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/;

function normalizeDate(raw: string): string | null {
  const trimmed = raw.trim().replace(/^["']|["']$/g, "");
  // Accept YYYYMMDD as well as YYYY-MM-DD / YYYY/MM/DD
  if (/^\d{8}$/.test(trimmed)) {
    const y = trimmed.slice(0, 4);
    const m = trimmed.slice(4, 6);
    const d = trimmed.slice(6, 8);
    return isValidCalendarDate(Number(y), Number(m), Number(d))
      ? `${y}-${m}-${d}`
      : null;
  }
  const m = DATE_RE.exec(trimmed);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  if (!isValidCalendarDate(year, month, day)) return null;
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function isValidCalendarDate(
  year: number,
  month: number,
  day: number,
): boolean {
  if (
    year < 1900 ||
    year > 2100 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return false;
  }
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

function parseCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (i + 1 < line.length && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cur += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      out.push(cur.trim());
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

const COLUMN_ALIASES: Record<keyof OhlcvBar, string[]> = {
  date: [
    "date",
    "datetime",
    "trade_date",
    "trading_date",
    "日期",
    "交易日期",
    "时间",
  ],
  open: ["open", "open_price", "开盘", "开盘价"],
  high: ["high", "high_price", "最高", "最高价"],
  low: ["low", "low_price", "最低", "最低价"],
  close: ["close", "close_price", "adj_close", "adj close", "收盘", "收盘价"],
  volume: ["volume", "vol", "成交量", "成交股数", "成交手数"],
};

function findColumnIndex(headers: string[], field: keyof OhlcvBar): number {
  const aliases = COLUMN_ALIASES[field];
  for (let i = 0; i < headers.length; i++) {
    const norm = headers[i]
      .replace(/^\uFEFF/, "")
      .trim()
      .toLowerCase();
    if (aliases.includes(norm)) return i;
  }
  return -1;
}

export interface ParsedCsvResult {
  bars: OhlcvBar[];
  audit: DataAuditReport;
}

export function parseOhlcvCsv(
  csvText: string,
  options?: { isIntraday?: boolean; cutoffDate?: string },
): ParsedCsvResult {
  if (csvText.length > MAX_IMPORT_BYTES) {
    throw new Error(
      `CSV payload too large (${csvText.length} bytes; limit is ${MAX_IMPORT_BYTES} bytes).`,
    );
  }
  const rawLines = csvText
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  if (rawLines.length < 2) {
    throw new Error(
      "CSV must include a header row and at least one OHLCV data row.",
    );
  }
  if (rawLines.length - 1 > MAX_OHLCV_ROWS) {
    throw new Error(
      `CSV has ${rawLines.length - 1} data rows; limit is ${MAX_OHLCV_ROWS} rows.`,
    );
  }

  const headers = parseCsvLine(rawLines[0]);
  const colIdx = {
    date: findColumnIndex(headers, "date"),
    open: findColumnIndex(headers, "open"),
    high: findColumnIndex(headers, "high"),
    low: findColumnIndex(headers, "low"),
    close: findColumnIndex(headers, "close"),
    volume: findColumnIndex(headers, "volume"),
  };

  const missingCols: string[] = [];
  for (const req of ["date", "open", "high", "low", "close"] as const) {
    if (colIdx[req] < 0) missingCols.push(req);
  }
  if (missingCols.length > 0) {
    throw new Error(
      `Missing required OHLCV columns: ${missingCols.join(", ")}. Found headers: ${headers.join(", ")}`,
    );
  }

  const issues: DataAuditIssue[] = [];
  const rawBars: Array<{ row: number; bar: OhlcvBar }> = [];

  for (let i = 1; i < rawLines.length; i++) {
    const rowNum = i + 1; // 1-based line number in CSV
    const cells = parseCsvLine(rawLines[i]);
    const dateRaw = cells[colIdx.date] ?? "";
    const date = normalizeDate(dateRaw);
    if (!date) {
      issues.push({
        severity: "error",
        code: "INVALID_DATE",
        row: rowNum,
        column: headers[colIdx.date] ?? "date",
        message: `Row ${rowNum} column '${headers[colIdx.date] ?? "date"}': invalid date '${dateRaw}'.`,
      });
      continue;
    }

    const parseNum = (
      idx: number,
      colName: string,
      optional = false,
    ): number | null => {
      if (idx < 0) return optional ? 0 : null;
      const raw = (cells[idx] ?? "").replace(/,/g, "").trim();
      const label = headers[idx] ?? colName;
      if (raw === "") {
        if (optional) return 0;
        issues.push({
          severity: "error",
          code: "MISSING_OR_NAN",
          row: rowNum,
          column: label,
          date,
          message: `Row ${rowNum} (${date}) column '${label}': missing value.`,
        });
        return null;
      }
      const num = Number(raw);
      if (!Number.isFinite(num)) {
        issues.push({
          severity: "error",
          code: "MISSING_OR_NAN",
          row: rowNum,
          column: label,
          date,
          message: `Row ${rowNum} (${date}) column '${label}': non-numeric value '${raw}'.`,
        });
        return null;
      }
      return num;
    };

    const open = parseNum(colIdx.open, "open");
    const high = parseNum(colIdx.high, "high");
    const low = parseNum(colIdx.low, "low");
    const close = parseNum(colIdx.close, "close");
    const volume = parseNum(colIdx.volume, "volume", true);

    if (
      open === null ||
      high === null ||
      low === null ||
      close === null ||
      volume === null
    ) {
      continue;
    }

    rawBars.push({
      row: rowNum,
      bar: { date, open, high, low, close, volume },
    });
  }

  return auditParsedBars(rawBars, rawLines.length - 1, issues, options);
}

export function auditOhlcvBars(
  bars: OhlcvBar[],
  options?: { isIntraday?: boolean; cutoffDate?: string },
): ParsedCsvResult {
  if (!Array.isArray(bars)) {
    throw new Error("bars must be an array of OHLCV records.");
  }
  if (bars.length > MAX_OHLCV_ROWS) {
    throw new Error(
      `Dataset has ${bars.length} rows; limit is ${MAX_OHLCV_ROWS} rows.`,
    );
  }
  const issues: DataAuditIssue[] = [];
  const rawBars: Array<{ row: number; bar: OhlcvBar }> = [];
  for (let idx = 0; idx < bars.length; idx++) {
    const rowNum = idx + 2;
    const item = bars[idx] as unknown;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      issues.push({
        severity: "error",
        code: "MISSING_OR_NAN",
        row: rowNum,
        column: "row",
        message: `Row ${rowNum}: bar entry must be a JSON object.`,
      });
      continue;
    }
    const rec = item as Record<string, unknown>;
    const rawDate =
      typeof rec.date === "string" ? rec.date : String(rec.date ?? "");
    const date = normalizeDate(rawDate);
    if (!date) {
      issues.push({
        severity: "error",
        code: "INVALID_DATE",
        row: rowNum,
        column: "date",
        message: `Row ${rowNum} column 'date': invalid date '${rawDate.slice(0, 32)}'.`,
      });
      continue;
    }
    const toFinite = (v: unknown, opt = false): number => {
      if ((v === undefined || v === null || v === "") && opt) return 0;
      if (v === undefined || v === null || v === "" || typeof v === "boolean") {
        return Number.NaN;
      }
      return Number(v);
    };
    rawBars.push({
      row: rowNum,
      bar: {
        date,
        open: toFinite(rec.open),
        high: toFinite(rec.high),
        low: toFinite(rec.low),
        close: toFinite(rec.close),
        volume: toFinite(rec.volume, true),
      },
    });
  }
  return auditParsedBars(rawBars, bars.length, issues, options);
}

function dayDiff(dateA: string, dateB: string): number {
  const a = Date.parse(`${dateA}T00:00:00Z`);
  const b = Date.parse(`${dateB}T00:00:00Z`);
  return Math.round((b - a) / 86400000);
}

function auditParsedBars(
  rawBars: Array<{ row: number; bar: OhlcvBar }>,
  totalDataRows: number,
  initialIssues: DataAuditIssue[],
  options?: { isIntraday?: boolean; cutoffDate?: string },
): ParsedCsvResult {
  const issues: DataAuditIssue[] = [...initialIssues];
  const seenDates = new Set<string>();
  const validEntries: Array<{ row: number; bar: OhlcvBar }> = [];

  let prevDate: string | null = null;
  let prevClose: number | null = null;
  let flatStreak = 1;
  let flatStartDate = "";

  for (const { row, bar } of rawBars) {
    let rowHasFatal = false;

    if (seenDates.has(bar.date)) {
      issues.push({
        severity: "error",
        code: "DUPLICATE_DATE",
        row,
        column: "date",
        date: bar.date,
        message: `Row ${row} (${bar.date}): duplicate trading date.`,
      });
      rowHasFatal = true;
    }
    seenDates.add(bar.date);

    if (prevDate && bar.date < prevDate) {
      issues.push({
        severity: "warning",
        code: "NON_MONOTONIC_DATE",
        row,
        column: "date",
        date: bar.date,
        message: `Row ${row} (${bar.date}): date is earlier than previous row (${prevDate}); dataset will be sorted chronologically.`,
      });
    }

    for (const [col, val] of [
      ["open", bar.open],
      ["high", bar.high],
      ["low", bar.low],
      ["close", bar.close],
    ] as const) {
      if (!Number.isFinite(val) || val <= 0) {
        issues.push({
          severity: "error",
          code: "NON_POSITIVE_PRICE",
          row,
          column: col,
          date: bar.date,
          message: `Row ${row} (${bar.date}) column '${col}': price must be positive (got ${val}).`,
        });
        rowHasFatal = true;
      }
    }

    if (!Number.isFinite(bar.volume) || bar.volume < 0) {
      issues.push({
        severity: "error",
        code: "NEGATIVE_VOLUME",
        row,
        column: "volume",
        date: bar.date,
        message: `Row ${row} (${bar.date}) column 'volume': volume cannot be negative (got ${bar.volume}).`,
      });
      rowHasFatal = true;
    }

    if (
      !rowHasFatal &&
      (bar.high < Math.max(bar.open, bar.close) - 1e-6 ||
        bar.low > Math.min(bar.open, bar.close) + 1e-6 ||
        bar.high < bar.low - 1e-6)
    ) {
      issues.push({
        severity: "error",
        code: "OHLC_INVERSION",
        row,
        column: "high/low",
        date: bar.date,
        message: `Row ${row} (${bar.date}): OHLC constraint violated (O=${bar.open}, H=${bar.high}, L=${bar.low}, C=${bar.close}).`,
      });
      rowHasFatal = true;
    }

    if (!rowHasFatal) {
      validEntries.push({ row, bar: { ...bar } });
    }
    prevDate = bar.date;
  }

  // Sort chronologically while preserving original 1-based CSV row numbers
  validEntries.sort((a, b) =>
    a.bar.date < b.bar.date ? -1 : a.bar.date > b.bar.date ? 1 : 0,
  );

  const declaredCutoff =
    options?.cutoffDate && /^\d{4}-\d{2}-\d{2}$/.test(options.cutoffDate)
      ? options.cutoffDate
      : null;

  for (let i = 0; i < validEntries.length; i++) {
    const { row, bar } = validEntries[i];
    if (declaredCutoff && bar.date > declaredCutoff) {
      issues.push({
        severity: "warning",
        code: "INTRADAY_CUTOFF_WARNING",
        row,
        column: "date",
        date: bar.date,
        message: `Row ${row} (${bar.date}): bar date is later than declared cutoffDate (${declaredCutoff}).`,
      });
    }
    if (i > 0) {
      const prevEntry = validEntries[i - 1];
      const prev = prevEntry.bar;
      const gap = dayDiff(prev.date, bar.date);
      if (gap > 16) {
        issues.push({
          severity: "warning",
          code: "LARGE_DATE_GAP",
          row,
          column: "date",
          date: bar.date,
          message: `Calendar gap of ${gap} days between ${prev.date} and ${bar.date}.`,
        });
      }
      if (prevClose !== null && prevClose > 0) {
        const ret = Math.abs(bar.close / prevClose - 1);
        if (ret > 0.22) {
          issues.push({
            severity: "warning",
            code: "EXTREME_DAILY_MOVE",
            row,
            column: "close",
            date: bar.date,
            message: `Large single-day close change of ${(ret * 100).toFixed(2)}% on ${bar.date} (${prevClose} -> ${bar.close}).`,
          });
        }
        if (Math.abs(bar.close - prevClose) < 1e-9) {
          if (flatStreak === 1) flatStartDate = prev.date;
          flatStreak++;
        } else {
          if (flatStreak >= 5) {
            issues.push({
              severity: "warning",
              code: "FLAT_CLOSE_STREAK",
              row: prevEntry.row,
              column: "close",
              date: prev.date,
              message: `Identical close (${prevClose}) repeated for ${flatStreak} consecutive bars (${flatStartDate} to ${prev.date}).`,
            });
          }
          flatStreak = 1;
        }
      }
    }
    prevClose = bar.close;
  }
  if (flatStreak >= 5 && validEntries.length > 0) {
    const lastEntry = validEntries[validEntries.length - 1];
    issues.push({
      severity: "warning",
      code: "FLAT_CLOSE_STREAK",
      row: lastEntry.row,
      column: "close",
      date: lastEntry.bar.date,
      message: `Identical close (${lastEntry.bar.close}) repeated for ${flatStreak} consecutive bars (${flatStartDate} to ${lastEntry.bar.date}).`,
    });
  }
  const validBars = validEntries.map((e) => e.bar);

  if (options?.isIntraday) {
    issues.push({
      severity: "warning",
      code: "INTRADAY_CUTOFF_WARNING",
      row: 0,
      column: "cutoffDate",
      message:
        "Dataset is flagged as containing an incomplete intraday bar. Per DSH Ch10 discipline, exclude unclosed intraday records before running formal daily signals or backtests.",
    });
  }

  const errorCount = issues.filter((x) => x.severity === "error").length;
  const warningCount = issues.filter((x) => x.severity === "warning").length;
  const dateStart = validBars.length > 0 ? validBars[0].date : null;
  const dateEnd =
    validBars.length > 0 ? validBars[validBars.length - 1].date : null;

  const summary =
    errorCount === 0 && warningCount === 0
      ? `Clean OHLCV dataset: ${validBars.length} bars (${dateStart ?? "-"} to ${dateEnd ?? "-"}), 0 errors, 0 warnings.`
      : `Audited ${totalDataRows} rows (${validBars.length} valid bars, ${dateStart ?? "-"} to ${dateEnd ?? "-"}): ${errorCount} error(s), ${warningCount} warning(s).`;

  return {
    bars: validBars,
    audit: {
      rowCount: totalDataRows,
      validRowCount: validBars.length,
      dateStart,
      dateEnd,
      errorCount,
      warningCount,
      passed: errorCount === 0 && validBars.length > 0,
      issues: issues.slice(0, 200),
      summary,
    },
  };
}

export function tradesToCsv(trades: TradeFill[]): string {
  const header = [
    "trade_id",
    "signal_id",
    "signal_date",
    "fill_date",
    "side",
    "fill_basis",
    "raw_price",
    "cost_bps",
    "net_price",
    "shares",
    "cost_amount",
    "equity_after",
    "lookahead_verified",
  ].join(",");
  const rows = trades.map((t) =>
    [
      t.id,
      t.signalId,
      t.signalDate,
      t.fillDate,
      t.side,
      `"${t.fillBasis}"`,
      t.rawPrice.toFixed(4),
      t.costBps.toFixed(2),
      t.netPrice.toFixed(4),
      t.shares.toFixed(6),
      t.costAmount.toFixed(2),
      t.equityAfter.toFixed(2),
      t.lookaheadVerified ? "true" : "false",
    ].join(","),
  );
  return `${header}\n${rows.join("\n")}\n`;
}
