# AI E-Commerce Product Selection & Strategy Workbench

**Package:** `@penguinharness/ecommerce-selection-workbench`  
**App Center Title:** AI E-Commerce Selection & Strategy (`AI 电商选品与策略分析`)  
**Author:** [@Huster-LiShuangJia](https://github.com/Huster-LiShuangJia) ([Homepage](https://li2ga.github.io)) · **License:** Apache-2.0

Import product operations and review datasets with row/column validation, compare unit economics and promotion break-even thresholds, and generate ledger-traceable AI pain-point clustering, SKU selection, and selling-point copy.

## Features

1. **Product Operations & Review Ingestion with Row/Column Validation**
   - Supports CSV and JSON uploads for both structured product tables (`product_id`, `title`, `category`, `sale_price`, `unit_cost`, `shipping_fee`, `platform_fee_rate`, `sales_30d`, `inventory`, `return_rate`, `conversion_rate`, `rating_avg`, `ad_spend_30d`) and customer/competitor review corpora (`review_id`, `product_id`, `source_type`, `rating`, `review_date`, `channel`, `content`).
   - Validates required columns, numeric bounds, percentage literals, ISO dates, duplicate IDs, and orphan product references, pinpointing the exact 1-based `row` and `column` for every error or warning.
2. **Multi-SKU Unit Economics & Promotion Margin Simulator**
   - Compares candidate SKUs across 30-day velocity, inventory pressure (`DOS = inventory / (sales_30d / 30)`), gross profit/margin, and net contribution after return rate, platform fee, and outbound shipping.
   - Simulates global discounts, target promotional prices, per-unit coupon/gift costs, and per-SKU overrides—computing pre/post unit gross profit, gross margin, net contribution, and exact gross/net break-even sales volume lift (`(preProfit / postProfit) - 1`, flagging `UNPROFITABLE` when post-promo unit profit ≤ 0).
3. **Traceable AI Pain-Point Clustering, SKU Ranking & Marketing Copy**
   - Invokes the host PenguinHarness Agent in a strictly verified `approvalMode: "deny-all"` session (failing closed with HTTP `409` if the host does not confirm `deny-all`) with XML-delimited untrusted-data framing.
   - Automatically audits generated reports (`auditReportTraceability`) against the active SKU ledger, review corpus, and core KPIs to verify every cited `SKU-xxx` and `R-xxx` identifier.
   - Supports natural-language promotion scenario parsing (`POST /api/agent/parse-promo`) and one-click `.md`, `.json`, and `.csv` exports.

## Built-in Verification Sample (8 SKUs / 48 Reviews)

Bundled assets:
- `workbenches/ecommerce-selection-workbench/assets/sample_products.csv` (`8` SKUs across Audio, Home Appliances, Kitchen & Drinkware)
- `workbenches/ecommerce-selection-workbench/assets/sample_reviews.csv` (`48` reviews: `33` own-product + `15` competitor reviews, `R-001`..`R-048`)

Expected baseline unit economics & `15% off` (`85折`, `0` extra promo cost) simulation results (`Portfolio 30d GMV = 1,565,950.00`, `Weighted Gross Margin = 58.89%`, `30d Net Profit = 498,121.13`):

| Rank | SKU (Row) | Price | Cost | Unit GP | Gross % | Net/Unit | 30d Sales | DOS (Inv) | Return % | Score | Tier | 15%-Off Post GP (GM%) | Gross BE Lift (30d Units) | Net BE Lift |
|---:|---|---:|---:|---:|---:|---:|---:|---|---:|---:|---|---:|---:|---:|
| 1 | `SKU-105` (#6) | 119.00 | 38.00 | 81.00 | 68.07% | 63.11 | 1,120 | 42.3d (1,580) | 2.6% | 88.20 | `hero_push` | 63.15 (62.43%) | `+28.27%` (1,437) | `+35.45%` |
| 2 | `SKU-103` (#4) | 159.00 | 64.00 | 95.00 | 59.75% | 67.31 | 1,850 | 14.9d (920) | 3.8% | 86.05 | `hero_push` | 71.15 (52.65%) | `+33.52%` (2,471) | `+47.89%` |
| 3 | `SKU-101` (#2) | 299.00 | 108.00 | 191.00 | 63.88% | 149.26 | 1,420 | 14.4d (680) | 4.2% | 84.16 | `hero_push` | 146.15 (57.51%) | `+30.69%` (1,856) | `+37.10%` |
| 4 | `SKU-108` (#9) | 169.00 | 72.00 | 97.00 | 57.40% | 71.36 | 1,290 | 25.6d (1,100) | 5.1% | 81.85 | `hero_push` | 71.65 (49.88%) | `+35.38%` (1,747) | `+47.11%` |
| 5 | `SKU-107` (#8) | 129.00 | 56.00 | 73.00 | 56.59% | 48.71 | 780 | 75.0d (1,950) | 6.4% | 64.92 | `promo_growth` | 53.65 (48.93%) | `+36.07%` (1,062) | `+54.62%` |
| 6 | `SKU-102` (#3) | 189.00 | 92.00 | 97.00 | 51.32% | 58.78 | 960 | 75.0d (2,400) | 9.5% | 58.83 | `promo_growth` | 68.65 (42.73%) | `+41.30%` (1,357) | `+69.57%` |
| 7 | `SKU-106` (#7) | 349.00 | 168.00 | 181.00 | 51.86% | 107.32 | 520 | 84.2d (1,460) | 11.2% | 48.48 | `watch_fix` | 128.65 (43.37%) | `+40.69%` (732) | `+68.69%` |
| 8 | `SKU-104` (#5) | 79.00 | 42.00 | 37.00 | 46.84% | 10.94 | 410 | 234.2d (3,200) | 14.8% | 28.68 | `clearance_avoid` | 25.15 (37.45%) | `+47.12%` (604) | `+709.84%` |

Under a `50% off` clearance test, `SKU-104` drops to `39.50` (`-2.50` unit gross profit, `-6.33%` gross margin) and is flagged `post_unprofitable` under both gross and net bases.

## Local Verification

```bash
npm ci --ignore-scripts
npx vitest run plugins/ecommerce-selection-workbench/test/
npm run typecheck
npm run format:check
```
