# RSI 实验工作台

[English](README.md)

这是一个可独立打包的 PenguinHarness 应用。包名为 `@penguinharness/rsi-experiment-workbench`，工作台 ID 为 `rsi-experiment`。页面取自已提交的 [rsi-agent `33af93764`](https://github.com/lzh368/vps5-work/tree/33af9376a92585c27b8f912c84872661e03782c5/rsi-agent)。

候选 Skill 通过诊断门禁后自动进入测试分析。保留集验证通过后，操作者可以确认写回环境 A。

Apps 包内有页面、清单和服务端转发层。独立 RSI 服务负责题库、运行状态、评分、Trace 分析与 Skill 写回，并调用执行端的 Codex Adapter。Penguin 负责工作台入口和访问控制，服务端转发限定在所选 Agent 的工作台实例及本机 RSI 服务。

## 本机试用

1. 按上述仓库的指南配置并启动 `standalone_server.mjs`，设置端口 `RSI_WORKBENCH_PORT=17422` 和专用 `RSI_WORKBENCH_DATA`。接已部署的执行端时，在该进程设置 `RSI_ENV_A_URL` 和 `RSI_ENV_A_TOKEN`。教练和评委也配置在独立服务的进程环境。只跑仿真时设置 `RSI_ENABLE_DEMO=1`。
2. 在本仓库运行 `npm run pack:plugins -- --out /tmp/penguin-apps rsi-experiment-workbench`。在 Penguin 安装生成的包，再通过插件库把该工作台加入指定 Agent。
3. 在 Penguin 服务端设置 `PENGUIN_RSI_WORKBENCH_PORT=17422` 和 `PENGUIN_RSI_WORKBENCH_AGENT_DATA_DIR`。后者填写该工作台的 Agent 级数据目录绝对路径，新版目录结构为 `<agentDir>/app/data/rsi-experiment/`。重启 Penguin，从应用中心打开「RSI 实验工作台」。

Draft 先支持指定 Agent 和同机后端。现有工作台 API 可直接联调，独立 RSI 平台和 Codex Adapter 完成 PRFC-0028 对齐后，可在这道边界后切换实现。
