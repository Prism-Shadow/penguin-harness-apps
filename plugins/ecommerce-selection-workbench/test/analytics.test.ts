import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  analysisToCsv,
  analyzeDataset,
  defaultPromotionConfig,
  normalizePromotionConfig,
} from "../workbenches/ecommerce-selection-workbench/analytics.js";
import {
  buildCommerceDataset,
  ingestProducts,
  ingestReviews,
} from "../workbenches/ecommerce-selection-workbench/ingest.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS_DIR = path.join(
  __dirname,
  "..",
  "workbenches",
  "ecommerce-selection-workbench",
  "assets",
);

describe("ingestProducts & ingestReviews validation", () => {
  it("loads the bundled 8-SKU & 48-review sample cleanly with expected warning flags", async () => {
    const [prodCsv, revCsv] = await Promise.all([
      readFile(path.join(ASSETS_DIR, "sample_products.csv"), "utf8"),
      readFile(path.join(ASSETS_DIR, "sample_reviews.csv"), "utf8"),
    ]);
    const built = buildCommerceDataset({
      name: "Sample",
      source: "Bundled",
      productsText: prodCsv,
      productsFormat: "csv",
      reviewsText: revCsv,
      reviewsFormat: "csv",
    });

    expect(built.audit.passed).toBe(true);
    expect(built.audit.errorCount).toBe(0);
    expect(built.audit.productRowCount).toBe(8);
    expect(built.audit.reviewRowCount).toBe(48);
    expect(built.audit.ownReviewCount).toBe(33);
    expect(built.audit.competitorReviewCount).toBe(15);
    expect(
      built.audit.issues.some(
        (i) =>
          i.row === 5 &&
          i.code === "HIGH_RETURN_RATE" &&
          i.severity === "warning",
      ),
    ).toBe(true);
    expect(
      built.audit.issues.some(
        (i) =>
          i.row === 5 &&
          i.code === "SEVERE_OVERSTOCK" &&
          i.severity === "warning",
      ),
    ).toBe(true);
  });

  it("pinpoints exact 1-based row and column for missing, negative, duplicate, unclosed-quote, and header-only inputs", () => {
    const badCsv = [
      "product_id,title,category,sale_price,unit_cost,sales_30d,inventory,return_rate,conversion_rate,rating_avg",
      'SKU-A,24" Monitor,Audio,¥100,40,500,300,5%,4%,4.6',
      ",Missing ID,Audio,100,40,100,50,2%,3%,4.5",
      "SKU-B,Bad Price,Audio,0.004,40,100,50,1.5,3%,6.0",
      "SKU-A,Duplicate ID,Audio,120,-5,abc,-10,2%,3%,4.0",
    ].join("\n");

    const res = ingestProducts(badCsv, "csv");
    expect(res.products).toHaveLength(1);
    expect(res.products[0].productId).toBe("SKU-A");
    expect(res.products[0].title).toBe('24" Monitor');
    expect(res.products[0].salePrice).toBe(100);
    expect(res.products[0].returnRate).toBeCloseTo(0.05, 6);

    const byKey = (row: number, col: string, code: string) =>
      res.issues.some(
        (i) =>
          i.row === row &&
          i.column === col &&
          i.code === code &&
          i.severity === "error",
      );

    expect(byKey(3, "product_id", "MISSING_REQUIRED_VALUE")).toBe(true);
    expect(byKey(4, "sale_price", "NON_POSITIVE_PRICE")).toBe(true);
    expect(byKey(4, "return_rate", "OUT_OF_RANGE_RATE")).toBe(true);
    expect(byKey(4, "rating_avg", "OUT_OF_RANGE_RATING")).toBe(true);
    expect(byKey(5, "product_id", "DUPLICATE_PRODUCT_ID")).toBe(true);
    expect(byKey(5, "unit_cost", "NEGATIVE_VALUE")).toBe(true);
    expect(byKey(5, "sales_30d", "INVALID_NUMBER")).toBe(true);
    expect(byKey(5, "inventory", "NEGATIVE_VALUE")).toBe(true);

    // Header-only CSV reports explicit NO_DATA_ROWS error
    const headerOnly = ingestProducts(
      "product_id,category,sale_price,unit_cost,sales_30d,inventory\n",
      "csv",
    );
    expect(headerOnly.issues.some((i) => i.code === "NO_DATA_ROWS")).toBe(true);

    // Unclosed double quote reports UNCLOSED_QUOTE
    const unclosed = ingestProducts(
      'product_id,category,sale_price,unit_cost,sales_30d,inventory\nSKU-1,"Audio,100,40,10,5',
      "csv",
    );
    expect(unclosed.issues.some((i) => i.code === "UNCLOSED_QUOTE")).toBe(true);
  });

  it("supports JSON imports, ISO timestamps, rejects non-scalar JSON arrays, and avoids review_id auto-collisions", () => {
    const prodJson = JSON.stringify([
      {
        product_id: "SKU-1",
        title: "Test Mug",
        category: "Kitchen",
        sale_price: 100,
        unit_cost: 35,
        sales_30d: 300,
        inventory: 200,
      },
      {
        product_id: "SKU-BAD",
        title: "Array Price",
        category: "Kitchen",
        sale_price: [100],
        unit_cost: 35,
        sales_30d: 10,
        inventory: 10,
      },
    ]);
    const revJson = JSON.stringify([
      {
        review_id: "R-002",
        product_id: "SKU-1",
        source_type: "own",
        rating: 5,
        review_date: "2026-11-01T08:30:00Z",
        content: "Great thermal retention.",
      },
      {
        review_id: "",
        product_id: "SKU-1",
        source_type: "own",
        rating: 4,
        review_date: "2026-11-02",
        content: "Blank ID should skip R-002 cleanly.",
      },
      {
        review_id: "R-03",
        product_id: "SKU-UNKNOWN",
        source_type: "competitor",
        rating: 2,
        review_date: "2026-02-30",
        content: "Lid leaked in backpack.",
      },
    ]);

    const pRes = ingestProducts(prodJson, "json");
    expect(pRes.products).toHaveLength(1);
    expect(
      pRes.issues.some(
        (i) =>
          i.row === 2 &&
          i.column === "sale_price" &&
          i.code === "INVALID_NUMBER",
      ),
    ).toBe(true);

    const rRes = ingestReviews(revJson, "json", new Set(["SKU-1"]));
    expect(rRes.reviews).toHaveLength(2);
    expect(rRes.reviews[0].reviewDate).toBe("2026-11-01");
    expect(rRes.reviews[1].reviewId).toBe("R-001");
    expect(rRes.issues.some((i) => i.code === "DUPLICATE_REVIEW_ID")).toBe(
      false,
    );
    expect(
      rRes.issues.some(
        (i) => i.row === 3 && i.code === "ORPHAN_PRODUCT_REFERENCE",
      ),
    ).toBe(true);
    expect(
      rRes.issues.some(
        (i) =>
          i.row === 3 &&
          i.column === "review_date" &&
          i.code === "INVALID_DATE",
      ),
    ).toBe(true);
  });
});

describe("unit economics, promotion break-even math & CSV export safety", () => {
  it("computes exact gross/net unit economics, 15%-off break-even lift, and safe numeric CSV export", async () => {
    const [prodCsv, revCsv] = await Promise.all([
      readFile(path.join(ASSETS_DIR, "sample_products.csv"), "utf8"),
      readFile(path.join(ASSETS_DIR, "sample_reviews.csv"), "utf8"),
    ]);
    const { dataset } = buildCommerceDataset({
      name: "Sample",
      source: "Bundled",
      productsText: prodCsv,
      productsFormat: "csv",
      reviewsText: revCsv,
      reviewsFormat: "csv",
    });
    expect(dataset).not.toBeNull();

    const snap = analyzeDataset(dataset!, defaultPromotionConfig());
    expect(snap.products).toHaveLength(8);
    expect(snap.portfolio.highestMarginSkuId).toBe("SKU-105");
    expect(snap.portfolio.highestRiskSkuId).toBe("SKU-104");
    expect(snap.portfolio.severeOverstockCount).toBe(1);

    const sku105 = snap.products.find((p) => p.productId === "SKU-105")!;
    expect(sku105.unitGrossProfit).toBe(81);
    expect(sku105.grossMarginRate).toBeCloseTo(81 / 119, 4);
    expect(sku105.inventoryPressure).toBe("healthy");
    expect(sku105.daysOfInventory).toBeCloseTo(42.32, 2);

    const sim105 = snap.promoSimulations.find(
      (s) => s.productId === "SKU-105",
    )!;
    expect(sim105.postSalePrice).toBe(101.15);
    expect(sim105.postUnitGrossProfit).toBe(63.15);
    expect(sim105.grossBreakEvenStatus).toBe("achievable");
    expect(sim105.grossBreakEvenLiftPct).toBeCloseTo(81 / 63.15 - 1, 4);
    expect(sim105.grossBreakEvenUnits30d).toBe(1437);
    expect(sim105.inventoryCoversGrossBreakEven).toBe(true);

    // 50% off clearance: negative numbers in CSV MUST stay numeric (no leading apostrophe),
    // while formula strings like " =CMD" MUST be neutralized.
    const clearanceSnap = analyzeDataset(dataset!, {
      mode: "discount_rate",
      discountRate: 0.5,
      extraPromoCostPerUnit: 0,
      skuOverrides: {},
    });
    const sim104 = clearanceSnap.promoSimulations.find(
      (s) => s.productId === "SKU-104",
    )!;
    expect(sim104.postSalePrice).toBe(39.5);
    expect(sim104.postUnitGrossProfit).toBe(-2.5);
    expect(sim104.grossBreakEvenStatus).toBe("post_unprofitable");
    expect(sim104.grossBreakEvenLiftPct).toBeNull();
    expect(sim104.netBreakEvenStatus).toBe("post_unprofitable");

    const csv = analysisToCsv(clearanceSnap);
    expect(csv).toContain(",-2.50,-6.33,post_unprofitable");
    expect(csv).not.toContain("'-2.50");
  });

  it("handles IEEE-754 exact-zero post-promo profit (199 * 0.8 - 159.20), zero-sales/zero-stock, and prototype keys safely", () => {
    const csv = [
      "product_id,title,category,sale_price,unit_cost,sales_30d,inventory",
      "SKU-EPS,Exact Zero Promo,Audio,199,159.20,100,500",
      "toString, =CMD|calc,Audio,100,40,0,0",
    ].join("\n");
    const built = buildCommerceDataset({
      name: "Edge",
      source: "Test",
      productsText: csv,
      productsFormat: "csv",
    });
    expect(built.dataset).not.toBeNull();

    const snap = analyzeDataset(built.dataset!, {
      mode: "discount_rate",
      discountRate: 0.2,
      extraPromoCostPerUnit: 0,
      skuOverrides: {},
    });

    // IEEE-754 epsilon fix: 199 * 0.8 - 159.20 = 2.84e-14 must be post_unprofitable, not +1.4e17%
    const epsSim = snap.promoSimulations.find(
      (s) => s.productId === "SKU-EPS",
    )!;
    expect(epsSim.grossBreakEvenStatus).toBe("post_unprofitable");
    expect(epsSim.grossBreakEvenLiftPct).toBeNull();

    // Prototype key SKU "toString" must not inherit Object.prototype.toString as override
    const protoProd = snap.products.find((p) => p.productId === "toString")!;
    expect(protoProd.inventoryPressure).toBe("stockout_risk");
    const protoSim = snap.promoSimulations.find(
      (s) => s.productId === "toString",
    )!;
    expect(protoSim.appliedMode).toBe("discount_rate");
    expect(protoSim.inventoryCoversGrossBreakEven).toBeNull();

    // Formula injection must be neutralized in CSV export (both trimmed and leading-space payloads)
    const exported = analysisToCsv(snap);
    expect(exported).toContain("'=CMD|calc");
    const spacedSnap = {
      ...snap,
      products: snap.products.map((p) =>
        p.productId === "toString" ? { ...p, title: " =SUM(1,1)" } : p,
      ),
    };
    expect(analysisToCsv(spacedSnap)).toContain("' =SUM(1,1)");
  });

  it("normalizes accidental 1..95 percentage discounts and ignores null/boolean/prototype keys", () => {
    const normalized = normalizePromotionConfig({
      discountRate: null as unknown as number,
      extraPromoCostPerUnit: true as unknown as number,
      skuOverrides: {
        __proto__: { mode: "discount_rate", discountRate: 0.5 },
        "SKU-101": {
          mode: "discount_rate",
          discountRate: 20, // accidental 20 instead of 0.20
          extraPromoCostPerUnit: 5,
        },
      },
    });
    expect(normalized.discountRate).toBe(0.15);
    expect(normalized.extraPromoCostPerUnit).toBe(0);
    expect(
      Object.prototype.hasOwnProperty.call(
        normalized.skuOverrides,
        "__proto__",
      ),
    ).toBe(false);
    expect(normalized.skuOverrides["SKU-101"]).toEqual({
      mode: "discount_rate",
      discountRate: 0.2,
      extraPromoCostPerUnit: 5,
    });
  });

  it("handles exact break-even divisibility without IEEE-754 +1 inflation while still ceiling genuine fractions", () => {
    // 1. Exact maintainer reproducer:
    //    salePrice=20, unitCost=9, shipping=0, platformFee=0, returnRate=0, sales30d=100, inventory=110.
    //    5% discount (95折) -> postPrice=19, preGP=11, postGP=10 -> exact break-even = 100 * 11 / 10 = 110.
    //    Previously 100 * (11 / 10) = 110.00000000000001 caused Math.ceil -> 111 and false insufficient stock.
    const exactCsv = [
      "product_id,title,category,sale_price,unit_cost,shipping_fee,platform_fee_rate,sales_30d,inventory,return_rate,conversion_rate,rating_avg",
      "SKU-EXACT-1,Exact 95-off Case,Home,20,9,0,0,100,110,0,0.05,4.8",
      "SKU-EXACT-2,Exact 90-off Case,Home,100,70,0,0,200,300,0,0.05,4.8",
      "SKU-CEIL-1,Needs Ceil Repeating,Home,20,9,0,0,100,122,0,0.05,4.8",
      "SKU-CEIL-2,Needs Ceil Small Frac,Home,20,9,0,0,101,111,0,0.05,4.8",
    ].join("\n");
    const built = buildCommerceDataset({
      name: "Break-Even Float Rounding",
      source: "Regression",
      productsText: exactCsv,
      productsFormat: "csv",
    });
    expect(built.dataset).not.toBeNull();

    // Group A: exact divisibility -> must NOT round up by +1
    const snap5Off = analyzeDataset(built.dataset!, {
      mode: "discount_rate",
      discountRate: 0.05,
      extraPromoCostPerUnit: 0,
      skuOverrides: {
        "SKU-EXACT-2": { mode: "discount_rate", discountRate: 0.1 },
      },
    });
    const exact1 = snap5Off.promoSimulations.find(
      (s) => s.productId === "SKU-EXACT-1",
    )!;
    expect(exact1.postSalePrice).toBe(19);
    expect(exact1.preUnitGrossProfit).toBe(11);
    expect(exact1.postUnitGrossProfit).toBe(10);
    expect(exact1.grossBreakEvenUnits30d).toBe(110);
    expect(exact1.netBreakEvenUnits30d).toBe(110);
    expect(exact1.inventoryCoversGrossBreakEven).toBe(true);

    const exact2 = snap5Off.promoSimulations.find(
      (s) => s.productId === "SKU-EXACT-2",
    )!;
    // 100 * 0.9 - 70 = 20, pre = 30 -> 200 * 30 / 20 = 300 exact
    expect(exact2.grossBreakEvenUnits30d).toBe(300);
    expect(exact2.netBreakEvenUnits30d).toBe(300);
    expect(exact2.inventoryCoversGrossBreakEven).toBe(true);

    // Group B: genuinely fractional break-even -> MUST still ceil upward
    // SKU-CEIL-2 at 5% off: 101 * 11 / 10 = 111.1 -> must ceil to 112 (inventory 111 is insufficient)
    const ceil2 = snap5Off.promoSimulations.find(
      (s) => s.productId === "SKU-CEIL-2",
    )!;
    expect(ceil2.grossBreakEvenUnits30d).toBe(112);
    expect(ceil2.netBreakEvenUnits30d).toBe(112);
    expect(ceil2.inventoryCoversGrossBreakEven).toBe(false);

    // SKU-CEIL-1 at 10% off: postPrice=18, pre=11, post=9 -> 100 * 11 / 9 = 122.222... -> must ceil to 123
    const snap10Off = analyzeDataset(built.dataset!, {
      mode: "discount_rate",
      discountRate: 0.1,
      extraPromoCostPerUnit: 0,
      skuOverrides: {},
    });
    const ceil1 = snap10Off.promoSimulations.find(
      (s) => s.productId === "SKU-CEIL-1",
    )!;
    expect(ceil1.grossBreakEvenUnits30d).toBe(123);
    expect(ceil1.netBreakEvenUnits30d).toBe(123);
    expect(ceil1.inventoryCoversGrossBreakEven).toBe(false);
  });
});
