# RSI Experiment Workbench

[中文](README.zh.md)

This optional App Center workbench uses the RSI experiment UI from [rsi-agent at `33af93764`](https://github.com/lzh368/vps5-work/tree/33af9376a92585c27b8f912c84872661e03782c5/rsi-agent). Its package ID is `@penguinharness/rsi-experiment-workbench` and the workbench ID is `rsi-experiment`.

Candidate Skills that pass the diagnostic gate are tested automatically on the holdout set. Once the test passes, the operator can confirm writeback to Environment A.

The package includes the UI, manifest and a server-side bridge. The independent RSI backend owns benchmark imports, run state, scoring, Trace analysis and Skill updates. The bridge forwards only the UI's workbench routes to a loopback listener. The browser uses Penguin's workbench access rules, and the bridge binds one Agent installation to the backend. The Codex Adapter stays on the execution side of the existing A/B split.

## Run a local evaluation instance

1. Follow the linked source's setup and start its independent `standalone_server.mjs` with `RSI_WORKBENCH_PORT=17422`. Use a dedicated `RSI_WORKBENCH_DATA` directory. Set `RSI_ENV_A_URL` and `RSI_ENV_A_TOKEN` there to connect an existing execution adapter. Configure the optimizer/judge on the same process. For a fixture-only evaluation use `RSI_ENABLE_DEMO=1`.
2. Pack the app from this repository with `npm run pack:plugins -- --out /tmp/penguin-apps rsi-experiment-workbench`. Install the resulting tarball in Penguin and add `rsi-experiment` to the intended Agent through the plugin library.
3. In the Penguin server process, set `PENGUIN_RSI_WORKBENCH_PORT=17422` and `PENGUIN_RSI_WORKBENCH_AGENT_DATA_DIR` to the absolute agent-level `dataDir` for this installation. On the project layout this is `<agentDir>/app/data/rsi-experiment/`. Restart Penguin and open **RSI Experiment Workbench** in App Center.

This draft targets one designated Agent and a same-host RSI backend for review. The backend still uses the existing workbench API. PRFC-0028 integration can be made behind that boundary as the platform service and Codex Adapter converge.
