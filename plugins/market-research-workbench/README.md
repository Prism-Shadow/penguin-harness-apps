# AI Market Research & Strategy Backtesting Workbench (`@penguinharness/market-research-workbench`)

**Author:** [@Huster-LiShuangJia](https://github.com/Huster-LiShuangJia) ([Homepage](https://li2ga.github.io)) · **License:** Apache-2.0

A PenguinHarness App Center workbench for lookahead-free historical market backtesting, visual K-line & benchmark analysis, and ledger-traceable AI research review reports (modeled on DSH Chapter 10).

## Features

- **OHLCV Ingestion & Data Quality Audit**: Import historical CSV/JSON OHLCV datasets with explicit `symbol`, `source`, `cutoffDate`, and intraday flags. Automatically detects and pinpoints (exact row & column) duplicate dates, non-monotonic dates, missing/non-positive prices, OHLC inversions, extreme jumps, flat-close streaks, and unclosed intraday warnings.
- **Built-in DSH Chapter 10 Preset**: One-click loads the verified historical **CSI All Share (`000985.CSI`)** daily dataset (`2011-08-02` to `2026-08-19`, `3,655` closed bars, cross-verified across Eastmoney and Tencent Finance) and reproduces the 20/60-day SMA trend rule (`72` signals, `36` closed holding segments, `12` positive = `33.3%`).
- **Natural-Language & Interactive Strategy Configuration**: Configure dual moving averages (`SMA`/`EMA`), dual-MA with RSI filter, or Bollinger mean reversion, choose `T+1 Close` or `T+1 Open` execution, set date windows, initial capital, commission, and slippage — either via UI controls or natural-language prompts parsed by the PenguinHarness Agent.
- **Strictly Lookahead-Free Execution & Benchmark Comparison**: Every simulated fill is programmatically verified to execute strictly at `T+1` after signal confirmation (signals on the final bar remain unfilled as pending next session). Compares strategy NAV, CAGR, volatility, Sharpe, maximum drawdown (peak/trough/recovery), and holding-segment win ratio (including worst-3 and best-3 holding segments) against buy-and-hold on the identical window and capital.
- **Traceable AI Research Reports**: Invokes the host PenguinHarness Agent (with tool calls disabled) to synthesize structured research reviews grounded strictly in the backtest ledger, followed by an automated traceability audit that verifies every cited trade/segment/signal ID, ISO date, and core KPI. Supports `.md`, `.json`, and trade ledger `.csv` export.

## Data Boundaries & Disclaimer

- All indicator calculations, signals, fills, and audits execute 100% locally inside the workbench with zero external network calls or subprocesses. Only explicit user-triggered natural-language parsing or report generation invokes the host PenguinHarness Agent.
- Historical datasets, backtest results, and reports are stored strictly inside the workbench's own `dataDir`.
- **Research Example Only**: All backtests and generated reports are for research workflow demonstration and do not constitute investment advice.
