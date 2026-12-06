# GitHub 应用中心

在 PenguinHarness 的 Agent 工作台中浏览、筛选、查看并操作 GitHub Issue 与 Pull Request。

## 使用准备

1. 在运行 PenguinHarness 服务端的机器上安装 [GitHub CLI (`gh`)](https://cli.github.com/)，并执行 `gh auth login` 完成登录。
2. 安装本插件并在 **插件** 页面将其添加到目标 Agent，随后即可从 **应用中心** 或会话顶部的 **GitHub** 标签页打开工作台。

## 主要功能

- **Issue 与 PR 统一收件箱**：支持按类型（全部 / Issue / PR）、参与范围（我参与的 / 我创建的 / 指派给我 / 待我评审）、状态（开放 / 已关闭 / 全部）、仓库（`owner/repo`）及关键词搜索过滤。
- **详情与 CI 状态检视**：查看 Markdown 正文、标签、指派人、评审状态、CI Checks 汇总、提交记录、变更文件列表与评论时间线。
- **直接操作**：在工作台内直接发表评论、关闭或重新打开 Issue / PR（支持附带评论及选择关闭原因），以及创建新 Issue。
- **双层缓存与偏好持久化**：通过 `host.setState()` 保存筛选偏好，并在内存及工作台 `cacheDir`（`host.dataPaths().cacheDir`）中缓存列表与详情数据，支持自动淘汰过期缓存。

## 许可证

Apache-2.0
