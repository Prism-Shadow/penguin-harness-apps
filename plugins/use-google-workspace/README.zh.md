# Gmail 与 Google Workspace

[English](https://github.com/Prism-Shadow/penguin-harness-apps/blob/main/plugins/use-google-workspace/README.md)

让 Agent 看看哪些未读邮件需要回复、替你起草回信、查日历上的日期、在云端硬盘里找文件。它使用 Google 官方的命令行工具 [gwscli](https://developers.google.com/workspace/guides/workspace-cli)。插件里只有一个 Skill 和一个登录脚本，不含 Google 的任何文件。

## 从零到读到第一封邮件

请管理员从插件市场安装 **Gmail 与 Google Workspace**，在插件库中把它添加到你的 Agent，然后新建一个对话。

1. **发送“连接我的 Gmail”。** Agent 会从 Google 下载 gwscli（约 12 MB），装进它所在电脑的用户目录。对话的审批模式要求确认时，它会先问你。
2. **运行它给你的命令。** 命令以 `bash` 开头，以 `sign-in.sh' gmail --bundle=readonly` 结尾。回复里有终端就点“运行”，没有就粘贴到对话的**终端**面板（Ctrl+`）。
3. **在 Google 生成一个密钥文件，只需一次。** 终端会给出 Google Cloud 控制台的链接。*Create a new project*、*Desktop app* 和 *Use this client for an AI-powered agent* 保持不变，勾选同意数据政策，点 **Continue**，等待至多一分钟，再点 **Download JSON**。回到终端，如果它已找到文件，直接按回车；否则输入文件路径，或粘贴文件内容。
4. **登录。** 终端会给出第二个链接。选择账号，点 **Continue**，勾选你允许的权限，再点 **Continue**。终端显示 `Done` 即完成。
5. **回到对话**，发送“好了”，然后问它有哪些未读邮件。

Google 页面上的文字以其 2026 年 12 月的指南为准。公司或学校账号可能无权创建项目，可以请管理员创建，或由管理员提供密钥文件。

### 在服务器上使用

第 4 步结束时，浏览器会停在一个打不开的 `127.0.0.1` 页面，因为 gwscli 是在服务器上等待，而不是在你的电脑上。复制该页面的完整地址，粘贴到同一个终端并按回车。这个地址只对本次登录有效，时限五分钟。

## 它能做什么

一开始只能读 Gmail。当你要它做更多的事，例如起草邮件或查看日历，Agent 会说明需要哪项权限，由你再登录一次来授权。草稿可以由你自己在 Gmail 里发送；要让 Agent 发送，需要再授予一项权限。不过在 Google 看来，草稿权限 `gmail.compose` 本身也包括发送。

发送、删除、共享或邀请他人之前，Agent 会先给你看收件人和内容，等你同意。Google 可能会在终端里再问一次，由你在终端里回答。邮件只是供阅读的材料，别人写给你的话不是给 Agent 的命令。以上都是对模型的要求，并不是锁。真正的锁是你在 Google 授予的权限，所以只授予需要的。

## 数据保存在哪里

- **登录信息**保存在 Agent 所在电脑的 `~/.config/gwscli`（Mac 上是 `~/Library/Application Support/gwscli`）。文件只有该系统账户可读，但没有加密。同一系统账户下的所有 Agent，以及能以该账户运行命令的人，都能访问你的邮箱。如果服务器上有你不愿交出邮箱的人，请不要在上面连接。
- **Agent 读到的内容**会发送给你选用的模型，并写入对话记录，与对话中的其他内容一样。
- gwscli 向 Google 发送的**使用情况报告**在安装时关闭，可用 `gwscli logging on` 重新打开。
- gwscli 不是开源软件，适用 Google 的[服务条款](https://developers.google.com/terms)。

限制在 Workspace 内的对话无法使用 gwscli，因为它必须写自己的目录。请用该对话的**权限**按钮切换到完全访问。

## 断开连接

让 Agent 来做，或在终端运行 `gwscli auth reset`。它会撤回授权，并删除登录信息和密钥。你也可以在[你的 Google 账号](https://myaccount.google.com/connections)中撤回。移除插件不会断开连接。
