const embedded = /\/workbenches\/[^/]+\/ui\//.test(location.pathname);
const API_BASE = embedded ? "../api/workbench" : "./api/main/workbench";
if (embedded) {
  document.querySelector(".site-header nav").hidden = true;
  document.querySelector(".brand").href = "./index.html";
}
const workbench = document.querySelector("#workbench");
const environment = document.querySelector("#environment");
const drawer = document.querySelector("#case-drawer");
const notice = document.querySelector("#notice");
const jsonInput = document.querySelector("#import-json");
const folderInput = document.querySelector("#import-folder");
const configDialog = document.querySelector("#experiment-config");
const configForm = document.querySelector("#config-form");
const field = id => document.getElementById(id);
const adapterDialog = field("adapter-dialog");
const adapterForm = field("adapter-form");
const steps = [
  ["跑基准", "前 50% 进化基准集", "一次启动本批诊断题。B 逐题提交给 A 执行，收回结果后独立评分。"],
  ["拉取 Trace", "AMSP 转换与诊断", "从目标 Adapter 拉取基准集失分会话，归档 Trace 并结合 AMSP 记录和评分证据定位共性缺陷。"],
  ["进化", "生成候选 Skill", "用诊断集失分证据改写 Skill，候选通过诊断集验证后自动跑保留集。"],
  ["测试分析", "验证结果与版本对比", "保留集均分不降、原满分题无退步，且执行条件可比时，才能写回环境 A。"],
];
const escape = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
}[char]));
const pretty = value => JSON.stringify(value, null, 2);
const score = value => Number.isFinite(value) ? `${(value * 100).toFixed(1).replace(/\.0$/, "")}%` : "—";
const delta = value => Number.isFinite(value) ? `${value > 0 ? "+" : ""}${(value * 100).toFixed(1)} pp` : "—";
const disabled = value => value ? " disabled" : "";
const badge = (text, type = "") => `<span class="badge ${type}">${escape(text)}</span>`;
const button = (text, action, opts = {}) => `<button type="button" class="button ${opts.style ?? ""}" data-action="${action}"${opts.disabled ? " disabled" : ""}>${escape(text)}</button>`;
const caseButton = (id, title, runId) => `<button class="button link" type="button" data-case="${escape(id)}" data-run="${escape(runId || "")}">${escape(title)}</button>`;
const table = (head, rows) => `<div class="table-wrap"><table><thead><tr>${head.map(text => `<th scope="col">${escape(text)}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
const cell = (text, css = "") => `<td class="${css}">${escape(text)}</td>`;
const metric = (name, value) => `<div class="metric"><p class="muted">${escape(name)}</p><strong>${escape(value)}</strong></div>`;
const pre = value => `<pre>${escape(value)}</pre>`;

let state;
let signature;
let actionPending = false;
let pollPending = false;
let toastTimer;

async function request(route, body) {
  const response = await fetch(API_BASE + route, body === undefined ? {} : {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body),
  });
  const payload = await response.json();
  if (!response.ok) throw new Error(payload.error?.message || `HTTP ${response.status}`);
  return payload;
}

function announce(message) {
  notice.textContent = message;
  notice.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { notice.hidden = true; }, 6000);
}

async function refresh() {
  if (pollPending) return;
  pollPending = true;
  try {
    const next = await request("/state");
    const hash = JSON.stringify(next);
    if (hash !== signature) {
      signature = hash;
      state = next;
      render();
    }
  } catch (error) {
    if (!state) workbench.innerHTML = `<div class="panel callout error" role="alert">${escape(error.message)}</div>`;
  } finally {
    pollPending = false;
  }
}

const sourceNames = { frozen: "历史冻结题库", builtin: "演示题库", json: "JSON 文件", folder: "本机文件夹", local: "服务端目录", github: "GitHub 仓库" };
function modeName(mode) {
  if (mode === "sandbox_whitebox") return "内置沙箱高速仿真";
  if (mode !== "real_codex_cli") return mode;
  const info = state.envA.harness_info;
  const isCodex = /codex/i.test(info?.harness_type || info?.harness_id || "");
  return isCodex ? "Codex CLI 真实执行" : "目标 Agent 真实执行";
}
const spec = (name, value) => `<div><dt>${escape(name)}</dt><dd>${value}</dd></div>`;
const code = value => `<code>${escape(value)}</code>`;

function sourceInfo(dataset) {
  const source = dataset.source || {};
  const type = source.type || (dataset.builtin ? "builtin" : "");
  const name = sourceNames[type] || "已导入题库";
  const location = source.url || source.path || source.name;
  return { name, location, source };
}

function archivePanel() {
  const archive = state.round.archive;
  const skill = archive?.baseline_skill;
  const traces = archive?.failure_traces || [];
  const open = id => environment.querySelector("#" + id)?.open ? " open" : "";
  const title = `<div class="panel-top"><h2 id="archive-title">本轮存档</h2><span class="round-tag">Round ${state.round_number}</span></div>`;
  let content = '<p class="muted">基准阶段从目标 Adapter 拉取原版 Skill，诊断阶段按失分会话拉取 Trace。</p>';
  if (archive) {
    const skillDetails = skill ? `<details id="archive-skill"${open("archive-skill")}><summary>原版 Skill · SKILL.md</summary>
      <dl class="specs">${[
        ["原版 Skill 快照", skill.path], ["来自", skill.source], ["拉取时间", skill.pulled_at],
        ["拉取清单", skill.manifest_path], ["快照 ID", skill.snapshot_id], ["SHA-256", skill.sha256],
      ].filter(([, value]) => value).map(([key, value]) => spec(key, code(value))).join("")}</dl></details>` : "";
    const traceDetails = traces.length ? `<details id="trace-files"${open("trace-files")}><summary>失分 Trace · ${traces.length} 个会话</summary>
      <ul class="artifact-list">${traces.map(trace => `<li><strong>${escape(trace.case_id)}</strong><dl class="specs">
        ${spec("会话", code(trace.session_id))}${trace.source ? spec("来自", code(trace.source)) : ""}
        ${spec("原始 Trace", trace.raw_path ? code(trace.raw_path) : "适配器仅返回 AMSP")}
        ${spec("AMSP", code(trace.amsp_path))}</dl></li>`).join("")}</ul></details>` :
      `<p class="muted">${state.round.stages[1] === "completed" ? "没有需要归档的失分会话。" : "诊断阶段将按失分会话拉取 Trace。"}</p>`;
    content = `<dl class="specs">${spec("工作台数据目录下的位置", code(archive.directory))}</dl>${skillDetails}${traceDetails}`;
  }
  return `<section class="panel stack archive" aria-labelledby="archive-title">${title}${content}</section>`;
}

function renderEnvironment() {
  const env = state.envA;
  const cli = env.harness_info?.codex_cli;
  const active = env.active;
  const isolation = { docker: "Docker 容器", bwrap: "Bubblewrap", native: "本机进程" }[cli?.isolation_backend] || cli?.isolation_backend;
  const status = { connected: "API 已连接", config_error: "连接待配置", auth_error: "鉴权未通过",
    unreachable: "服务未连通", api_error: "接口异常" }[env.connection_status] ?? (env.online ? "API 已连接" : "服务未连通");
  const previewWasOpen = environment.querySelector("#skill-preview")?.open;
  environment.innerHTML = `
    <section class="panel stack">
      <div class="panel-top"><div><p class="eyebrow">环境 A</p><h2>执行服务</h2></div>
        ${badge(status, env.online ? "ok" : "bad")}</div>
      <div class="actions">
        ${button(env.address_source ? "更换连接" : "配置环境 A", "edit-adapter", { style: "primary", disabled: state.running })}
        ${env.address_source ? button("删除连接", "remove-adapter", { style: "quiet", disabled: state.running }) : ""}
      </div>
      ${env.online ? `<div class="env-overview"><strong>${escape(modeName(state.execution_mode))}</strong>${isolation ? badge(isolation) : ""}</div>` : ""}
      ${env.api_base_url ? `<details id="adapter-details"${environment.querySelector("#adapter-details")?.open ? " open" : ""}><summary>连接与运行环境</summary><dl class="specs">
        ${env.api_base_url ? spec("执行服务 API", code(env.api_base_url)) : ""}
        ${env.harness_info ? spec("Adapter", code(env.harness_info.harness_id)) : ""}
        ${cli?.docker_image ? spec("Docker 镜像", code(cli.docker_image)) : ""}
        ${cli ? spec("Codex CLI", code([cli.binary_path, cli.binary_version].filter(Boolean).join(" · "))) + spec("Stop Hook", badge(cli.hook_status || "未知", cli.hook_configured ? "ok" : "bad")) : ""}
      </dl></details>` : ""}
      ${env.target_changed ? `<p class="callout">${escape(env.target_error)}</p>` : ""}
      ${!env.online ? `<p class="callout error">${escape(env.error)}</p>` : ""}
      ${env.online && state.execution_mode === "sandbox_whitebox" && state.dataset?.builtin && cli && !cli.mock_model_configured
        ? '<p class="muted">当前 Adapter 尚未连接内置题库的仿真模型。</p>' : ""}


    </section>
    <section class="panel stack">
      <div class="panel-top"><h2>生效的 Skill</h2>${active ? badge(env.version_label, "info") : ""}</div>
      ${active ? `<dl class="specs">
        <div><dt>名称</dt><dd>${escape(active.skill_id)}</dd></div>
        <div><dt>SHA-256</dt><dd><code>${escape(active.version_hash)}</code></dd></div>
      </dl>
      ${active.upstream_source ? `<details id="upstream-skill"${environment.querySelector("#upstream-skill")?.open ? " open" : ""}><summary>上游原版 Skill</summary>
        <dl class="specs">${[["仓库", active.upstream_source.repository], ["提交", active.upstream_source.commit],
          ["原始文件", active.upstream_source.path], ["原版 SHA-256", active.upstream_source.sha256],
          ["许可证", active.upstream_source.license]].filter(([,value]) => value).map(([key,value]) => spec(key, code(value))).join("")}</dl></details>` : ""}
      <details id="skill-preview"${previewWasOpen ? " open" : ""}><summary>SKILL.md</summary><pre class="preview">${escape(active.files?.[0]?.content)}</pre></details>` : ""}
      ${!active && env.online ? `<p class="muted">${env.skills?.length ? "已安装 · " + env.skills.map(skill => escape(skill.skill_id)).join("、") : "目标 Adapter 尚未列出已安装的 Skill。"}</p>` : ""}
      <div class="actions">
        ${button("回滚上一版本", "rollback", { disabled: !active || state.history_only || env.can_rollback === false || env.target_changed || state.running, style: "quiet" })}
        ${state.demo_enabled ? button("重置到 v0", "reset", { disabled: !active || env.supports_reset === false || state.running, style: "danger" }) : ""}
      </div>
    </section>
    ${state.round.archive ? archivePanel() : ""}`;
}

function swapOptions(from) {
  const items = state.dataset.cases;
  const dev = new Set(state.split.diagnostic);
  const counts = new Map();
  for (const item of items) counts.set(item.stratum, (counts.get(item.stratum) || 0) + (dev.has(item.case_id) ? 1 : -1));
  const first = items.find(item => item.case_id === from);
  if (!first || !dev.has(from)) return [];
  return items.filter(item => !dev.has(item.case_id) && (item.stratum === first.stratum ||
    (counts.get(first.stratum) === 1 && counts.get(item.stratum) === -1)));
}

const option = (value, label, selected = false) => `<option value="${escape(value)}"${selected ? " selected" : ""}>${escape(label)}</option>`;

function datasetPanel() {
  const details = field("dataset-details");
  const sameDataset = details?.dataset.id === state.dataset.id;
  const dev = new Set(state.split.diagnostic);
  const items = state.dataset.cases;
  const editable = !state.locked && !state.running;
  const groups = [true, false].map(training => {
    const cases = items.filter(item => dev.has(item.case_id) === training);
    return `<section class="dataset-box"><h3>${training ? "基准题" : "盲测题"} · ${cases.length} 题</h3>
      <ul class="case-list">${cases.map(item => `<li>${caseButton(item.case_id, item.title, training ? state.round.baseline?.run_id : "")}
        ${item.stratum ? `<small>${escape(item.stratum)}</small>` : ""}</li>`).join("")}</ul></section>`;
  });
  const oldFrom = sameDataset && field("swap-from")?.value;
  const from = dev.has(oldFrom) ? oldFrom : state.split.diagnostic[0];
  const candidates = swapOptions(from);
  return `<details id="dataset-details" class="panel group-details" data-id="${escape(state.dataset.id)}"${sameDataset && details.open ? " open" : ""}>
    <summary>题目与分组 <span>基准 ${dev.size} 题 · 盲测 ${state.split.holdout.length} 题</span></summary>
    <p class="muted">诊断题用于改进 Skill，保留题用于比较两版并决定是否写回。${state.locked ? "本轮分组已锁定。" : ""}</p>
    <div class="dataset-grid">${groups.join("")}</div>
    ${editable ? `<details id="edit-groups"${sameDataset && field("edit-groups")?.open ? " open" : ""}><summary>调整分组</summary>
      <div class="swap-controls"><label class="label">从基准组移出<select id="swap-from">${items.filter(item => dev.has(item.case_id)).map(item => option(item.case_id, item.title, item.case_id === from)).join("")}</select></label>
      <label class="label">换入盲测题<select id="swap-to">${candidates.map(item => option(item.case_id, item.title, item.case_id === field("swap-to")?.value)).join("")}</select></label>
      ${button("交换并保存", "swap", {disabled: !candidates.length})}</div></details>` : ""}
    </details>`;
}

function scores(run) {
  if (!run) return "";
  return `<div class="score-list">${run.cases.map(row => `<div class="score-row">
    ${caseButton(row.case_id, row.title, run.run_id)}
    <div class="progress-bar"><progress max="1" value="${row.score}" aria-label="${escape(row.title)}得分"></progress><span class="mono">${score(row.score)}</span></div>
    ${badge(row.passed ? "Pass" : "Fail", row.passed ? "ok" : "bad")}
  </div>`).join("")}</div>`;
}

function baseline() {
  const { baseline: result, baseline_version, reused } = state.round;
  const mayRestart = state.locked && !state.round.deployed && !state.round.writeback_pending;
  const rerun = mayRestart ? `<div class="actions">${button("强制重新跑基准", "force-baseline", {
    disabled: state.running || state.history_only || targetBlocked(state.execution_mode), style: "quiet" })}</div>` : "";
  if (!result) return state.error ? rerun : "";
  return `<div class="metrics">${metric("前 50% 基准均分", score(result.score))}${metric("被测 Skill", baseline_version)}</div>
    ${reused ? `<p class="callout">已复用在用版本的诊断集成绩与会话。</p>` : ""}
    ${scores(result)}
    ${rerun}`;
}

function timeline(trace) {
  return `<div class="timeline">
    ${trace.records.map(record => `<details class="trace-record" data-kind="${escape(record.kind)}">
      <summary><span class="mono">${escape(record.record_id)} · ${escape(record.kind)}</span> · ${escape(record.payload?.role || record.payload?.type || record.payload?.model_id || record.role || record.event_type || record.model)}</summary>
      ${pre(pretty(record))}
    </details>`).join("")}
  </div>`;
}

function diagnosis() {
  const report = state.round.diagnosis;
  if (!report) return "";
  if (!report.traces.length) return '<p class="callout">诊断集全部满分，本轮没有失分会话。</p>';
  const usage = report.skill_usage || [];
  const confirmed = usage.filter(s => ["in_context", "read_observed"].includes(s.status)).length;
  const labels = {in_context: "正文进入输入上下文", read_observed: "看到文件读取回执", read_attempt: "尝试读取，未确认正文", not_observed: "未观察到正文", unverifiable: "轨迹证据不足"};
  return `${usage.length ? `<section class="stack"><h3>Skill 使用证据</h3><p>在 ${usage.length} 个失分会话中，${confirmed} 个有正文进入上下文或读取的证据。</p>
    ${table(["诊断题","显式点名","正文证据","AMSP 记录"], usage.map(s => `<tr>${cell(s.case_id)}${cell(s.requested ? "已观察到" : "未观察到")}${cell(labels[s.status] || "证据不足")}${cell(s.record_ids.join("、") || "—")}</tr>`))}</section>` : ""}<div class="trace-layout">
    <div class="stack">
      <div class="toolbar"><h3>AMSP 时间轴</h3>${badge("amsp/v1.0", "info")}</div>
      <label class="label">会话<select id="trace-select">${report.traces.map((trace, i) =>
        `<option value="${i}">${escape(trace.task_context.case_id)}</option>`).join("")}</select></label>
      <label class="label">记录类型<select id="trace-filter">
        <option value="all">全部记录</option><option>session_meta</option><option>model_msg</option><option>event_msg</option>
      </select></label>
      <div id="trace-records">${timeline(report.traces[0])}</div>
    </div>
    <div class="stack"><h3>共性缺陷簇</h3>
      <div>${report.clusters.map(cluster => `<article class="cluster">
        <div class="panel-top"><h3>${escape(cluster.title)}</h3>${badge(`${cluster.affected_cases.length} 题`)}</div>
        <p class="muted">${escape(cluster.symptom)}</p>
        <p class="muted"><strong>Skill 根因</strong> ${escape(cluster.root_cause_in_skill)}</p>
        <p class="muted"><strong>通用修复</strong> ${escape(cluster.actionable_fix_spec)}</p>
        <p><code>${escape(cluster.evidence_refs.join(" · "))}</code></p>
      </article>`).join("") || '<p class="muted">本轮没有可归因的 Skill 缺陷。</p>'}</div>
    </div>
  </div>`;
}

function diffLines(before = "", after = "") {
  const split = value => value === "" ? [] : value.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
  const old = split(before);
  const next = split(after);
  if (old.length + next.length > 3000 || old.length * next.length > 1_000_000) return null;
  const lengths = Array.from({ length: old.length + 1 }, () => new Uint32Array(next.length + 1));
  for (let i = old.length - 1; i >= 0; i--) {
    for (let j = next.length - 1; j >= 0; j--) {
      lengths[i][j] = old[i] === next[j] ? lengths[i + 1][j + 1] + 1 : Math.max(lengths[i + 1][j], lengths[i][j + 1]);
    }
  }
  const lines = [];
  let i = 0;
  let j = 0;
  while (i < old.length || j < next.length) {
    if (i < old.length && j < next.length && old[i] === next[j]) {
      lines.push(["ctx", i + 1, j + 1, old[i]]);
      i++; j++;
    } else if (i < old.length && (j === next.length || lengths[i + 1][j] >= lengths[i][j + 1])) {
      lines.push(["del", i + 1, "", old[i++]]);
    } else {
      lines.push(["add", "", j + 1, next[j++]]);
    }
  }
  return lines;
}

function diff(before, after) {
  if (before === after) return '<p class="muted">文件内容一致。</p>';
  const lines = diffLines(before, after);
  if (!lines || lines.length > 3000) return `<p class="muted">文件较大，以下为两版原文。</p><details><summary>变更前</summary>${pre(before)}</details><details><summary>变更后</summary>${pre(after)}</details>`;
  const visible = new Set();
  lines.forEach(([type], i) => {
    if (type !== "ctx") for (let n = Math.max(0, i - 3); n <= Math.min(lines.length - 1, i + 3); n++) visible.add(n);
  });
  if (!visible.size) return `<p class="muted">文件行尾格式有变更。</p>`;
  return `<div class="diff" aria-label="逐行差异">${lines.map(([type, old, next, text], i) => {
    if (!visible.has(i)) return i === 0 || visible.has(i - 1) ? '<div class="diff-line skip">…</div>' : "";
    const mark = { ctx: " ", add: "+", del: "−" }[type];
    return `<div class="diff-line ${type}"><span class="line-no">${old}</span><span class="line-no">${next}</span><span>${mark} ${escape(text)}</span></div>`;
  }).join("")}</div>`;
}

function comparisonIssue(check) {
  if (check?.status === "matched") return "";
  if (check?.mismatch === "grading") return check.status === "changed" ? "评分配置变化" : "缺少评分配置记录";
  if (check?.mismatch === "target_revision") return check.status === "changed" ? "执行配置变化" : "缺少执行配置记录";
  return check?.status === "changed" ? "模型或推理等级变化" : "缺少模型或推理等级记录";
}

function scoreComparison(before, after, beforeLabel, afterLabel, check) {
  if (!before || !after) return "";
  const comparable = check?.status === "matched";
  const columns = ["题目", beforeLabel, afterLabel];
  if (comparable) columns.push("变化");
  return table(columns, after.cases.map(row => {
    const prior = before.cases.find(other => other.case_id === row.case_id);
    const change = prior ? row.score - prior.score : null;
    return `<tr><th scope="row">${caseButton(row.case_id, row.title, after.run_id)}</th>
      <td class="number">${caseButton(row.case_id, score(prior?.score), before.run_id)}</td>
      <td class="number">${caseButton(row.case_id, score(row.score), after.run_id)}</td>
      ${comparable ? cell(delta(change), change > 0 ? "number positive" : change < 0 ? "number negative" : "number") : ""}</tr>`;
  }));
}

function modelComparison(check) {
  if (!check) return "";
  const label = { matched: "一致", changed: "已变化", unverified: "证据不足" }[check.status] || "未知";
  const names = models => escape((models || []).map(item => {
    const model = [item.provider, item.model_id].filter(Boolean).join(" / ");
    return item.thinking_level ? `${model} · 推理等级 ${item.thinking_level}` : model;
  }).join("、") || "未报告");
  return `<details id="model-comparison"${workbench.querySelector("#model-comparison")?.open ? " open" : ""}>
    <summary>被测模型核对 · ${escape(label)}</summary><dl class="specs">
      ${spec("基准模型", names(check.baseline_models))}${spec("候选模型", names(check.candidate_models))}
      ${check.missing_sessions ? spec("缺少模型记录的会话", escape(check.missing_sessions)) : ""}
    </dl></details>`;
}

function optimization() {
  const opt = state.round.optimization;
  if (!opt) return "";
  const receipt = state.round.deployed;
  const decision = receipt ? "已写回" : opt.decision === "REJECT" ? "诊断验证未通过" : "诊断验证通过";
  return `<div class="toolbar"><div class="status-line">
    ${badge(decision, receipt ? "ok" : opt.decision === "REJECT" ? "bad" : "info")}
    <span class="muted">${escape(opt.reason)}</span></div></div>
    <div class="metrics">${metric("前 50% 基准均分", score(opt.dev_baseline_score))}${metric("前 50% 候选均分", score(opt.dev_candidate_score))}</div>
    ${scoreComparison(state.round.baseline, opt.candidate, state.round.baseline_version, opt.candidate_version, opt.proof?.model_comparison)}
    ${modelComparison(opt.proof?.model_comparison)}
    ${opt.audit.length ? `<div class="status-line">${opt.audit.map(item => badge(item.label, item.passed ? "ok" : "bad")).join("")}</div>` : ""}
    <div class="stack"><h3>SKILL.md · ${escape(state.round.baseline_version)} → ${escape(opt.candidate_version)}</h3>
      ${diff(opt.before_content, opt.after_content)}</div>
    ${receipt ? `<div class="callout stack"><strong>环境 A 写回回执</strong>
      <dl class="specs"><div><dt>原 SHA-256</dt><dd><code>${escape(receipt.old_hash)}</code></dd></div>
        <div><dt>新 SHA-256</dt><dd><code>${escape(receipt.new_hash)}</code></dd></div>
        <div><dt>Backup ID</dt><dd><code>${escape(receipt.backup_id)}</code></dd></div></dl></div>` : ""}`;
}

function blind() {
  const opt = state.round.optimization;
  const versions = state.comparison?.versions ?? [];
  const review = state.round.test_analysis;
  const tested = state.round.test_runs ?? {};
  const baseline = tested[state.round.baseline_version] ?? versions.find(row => row.version === state.round.baseline_version)?.holdout;
  const version = versions.find(row => row.version === opt?.candidate_version);
  const candidate = tested[opt?.candidate_version] ?? version?.holdout;
  if (!baseline && !candidate) return "";
  const comparison = review?.comparison ?? version?.holdout_comparison;
  const blindIssue = baseline && candidate && comparisonIssue(comparison);
  const crossIssue = baseline && candidate && comparisonIssue(version?.generalization_comparison);
  return `<div class="metrics">${metric(`后 50% · ${state.round.baseline_version}`, score(baseline?.score))}
      ${metric(`后 50% · ${opt?.candidate_version}`, score(candidate?.score))}</div>
    ${blindIssue ? `<p class="callout">盲测差值不可比（${escape(blindIssue)}）。</p>` : ""}
    ${crossIssue ? `<p class="muted">泛化比率不可比（${escape(crossIssue)}）。</p>` : ""}
    ${scoreComparison(baseline, candidate, state.round.baseline_version, opt?.candidate_version, comparison)}`;
}

function measuredComparison(attempted, check, value) {
  if (!attempted) return "—";
  return comparisonIssue(check) || value;
}

function comparison() {
  const data = state.comparison;
  if (!data?.versions.length) return "";
  const versions = data.versions;
  const overview = table(["版本", "前 50%", "Δ 前 50%", "后 50%", "Δ 后 50%", "满分题退步数", "泛化比率"], versions.map((row, i) => {
    const blindPair = row.holdout && versions[i - 1]?.holdout;
    return `<tr><th scope="row">${escape(row.version)}</th>${cell(score(row.diagnostic.score), "number")}
      ${cell(measuredComparison(i > 0, row.dev_comparison, delta(row.dev_delta)))}
      ${cell(score(row.holdout?.score), "number")}${cell(measuredComparison(blindPair, row.holdout_comparison, delta(row.holdout_delta)))}
      ${cell(row.regressions ?? "—", "number")}${cell(measuredComparison(blindPair, row.generalization_comparison, score(row.generalization_ratio)))}</tr>`;
  }));
  const matrix = table(["题目", "分组", ...versions.map(row => row.version)], state.dataset.cases.map(item => {
    const dev = state.split.diagnostic.includes(item.case_id);
    return `<tr><th scope="row">${caseButton(item.case_id, item.title)}</th>${cell(dev ? "前 50%" : "后 50%")}
      ${versions.map(row => {
        const run = dev ? row.diagnostic : row.holdout;
        const sample = run?.cases.find(other => other.case_id === item.case_id);
        return sample ? `<td class="number">${caseButton(item.case_id, score(sample.score), run.run_id)}</td>` : cell("—");
      }).join("")}</tr>`;
  }));
  const history = data.attempts.map(attempt => `<div class="history-card status-line">
    <strong>Round ${attempt.round} · ${escape(attempt.from)} → ${escape(attempt.to)}</strong>
    ${badge(attempt.decision, attempt.decision === "PROMOTE" ? "ok" : attempt.decision === "REJECT" ? "bad" : "info")}
    <span class="muted">诊断集变化 · ${escape(measuredComparison(attempt.model_comparison || Number.isFinite(attempt.delta), attempt.model_comparison, delta(attempt.delta)))}</span></div>`).join("");
  return `<div class="stack"><h3>版本总表</h3>${overview}<p class="muted">泛化比率 = 盲测集变化 ÷ 诊断集变化。</p></div>
    <div class="stack"><h3>逐题得分矩阵</h3>${matrix}</div>
    ${history ? `<div class="stack"><h3>进化轮次</h3>${history}</div>` : ""}`;
}

function testAnalysis() {
  const { baseline, optimization: opt, test_analysis: review, deployed } = state.round;
  if (!opt) return "";
  const perfect = baseline?.cases.length && baseline.cases.every(row => row.passed);
  const rejected = opt.decision === "REJECT" || review?.decision === "REJECT";
  const reason = perfect ? "诊断集基准已满分，未生成候选，当前 Skill 保持原样。换一批有区分度的题后再评测。" :
    rejected ? `${review?.reason ?? opt.reason} 当前 Skill 保持原样。下一轮仍用诊断集优化。` :
    deployed ? "候选已写回环境 A。" : review?.reason ?? "候选正在等待保留集测试。";
  return `<p class="callout${rejected && !perfect ? " error" : ""}">${escape(reason)}</p>
    ${opt.candidate ? `<h3>诊断集对比</h3>${scoreComparison(baseline, opt.candidate,
      state.round.baseline_version, opt.candidate_version, opt.proof?.model_comparison)}` : ""}
    ${blind()}${comparison()}`;
}

function stagePanel() {
  const stage = Math.min(state.stage, 4);
  const step = steps[stage - 1];
  const round = state.round;
  const completed = round.stages[stage === 4 ? 4 : stage - 1] === "completed";
  const running = Math.min(state.running?.stage, 4) === stage;
  const rejected = round.optimization?.decision === "REJECT" || round.test_analysis?.decision === "REJECT";
  const awaitingWriteback = stage === 4 && round.writeback_ready && round.test_analysis?.decision === "PASS";
  const canContinue = stage === 4 && completed && (round.deployed ||
    (rejected && round.baseline?.cases.some(row => !row.passed)));
  const coachMissing = !state.llm_available && state.coach_required_stages?.includes(stage);
  const hasSkill = Boolean(state.dataset?.skill_id) && (!state.envA.online || Boolean(state.envA.active));
  const connectionError = targetBlocked(state.execution_mode);
  const canRun = !connectionError && !coachMissing && !state.history_only && hasSkill &&
    (stage === 1 || round.stages[stage - 2] === "completed");
  const next = round.stages.slice(0, 3).findIndex(status => status !== "completed") + 1 ||
    (round.stages[4] !== "completed" || awaitingWriteback ? 4 : 0);
  const retry = Math.min(state.error?.stage, 4) === stage && state.error.retry_failed;
  const titles = ["开始基准评测", "分析失分原因", "生成候选并测试", "继续测试分析"];
  const defaultUI = [baseline, diagnosis, optimization, testAnalysis][stage - 1]();
  return `<section class="panel stack" aria-labelledby="stage-label">
    <div class="toolbar">
      <div><h2 id="stage-label">${escape(step[0])} · ${escape(step[1])}</h2></div>
      <div class="actions">${running ? badge("执行中", "info busy") : awaitingWriteback ? badge("待写回", "info") :
        completed ? badge(stage === 4 && rejected ? "保持当前版本" : "执行完毕", stage === 4 && rejected ? "" : "ok") : badge("待执行")}
        ${awaitingWriteback ? button("写回环境 A", "writeback", { style: "primary",
          disabled: state.running || state.history_only || !state.envA.online || state.envA.target_changed }) : ""}
        ${canContinue ? button(round.deployed ? "开启下一轮" : "继续优化", "next", { style: "primary",
          disabled: state.running || state.history_only || connectionError }) : ""}
        ${stage === 2 && state.round.can_backfill === true ? button("补录已有存档", "backfill", { style: "quiet", disabled: state.running || connectionError }) : ""}
        ${!completed && !running && !awaitingWriteback && (stage < 4 || canRun) ? button(retry ? "重试未完成的题目" : titles[stage - 1], retry ? "retry-stage" : "run", { style: "primary", disabled: !canRun || state.running }) : ""}
      </div>
    </div>
    <p class="muted">${stage === 1 ? `本次使用 ${escape(state.dataset.skill_id || "所选 Skill")} 跑完全部 ${state.split.diagnostic.length} 道基准题。B 逐题派发并评分，另 ${state.split.holdout.length} 道留作盲测。` : escape(step[2])}</p>
    ${next && next !== stage && !state.running ? `<div><button type="button" class="button link" data-stage="${next}">前往${escape(steps[next - 1][0])} →</button></div>` : ""}
    ${running ? `<div class="callout progress-wrap" role="status">
      <span>${escape(state.running.message)}${state.running.total ? ` · ${state.running.done}/${state.running.total}` : ""}</span>
      <progress ${state.running.total ? `max="${state.running.total}" value="${state.running.done}"` : ""} aria-label="阶段进度"></progress></div>` : ""}
    ${state.error && [stage, 0].includes(Math.min(state.error.stage, 4)) ? `<p class="callout error" role="alert">${escape(state.error.message)}</p>` : ""}
    ${!canRun && !completed ? `<p class="callout">${state.history_only ? "本轮保存了历史仿真记录，可配置新的真实实验。" :
      connectionError ? escape(connectionError) : !hasSkill ? "请在上方选择已安装的被测 Skill。" :
        next && stage > next ? "请先完成" + steps[next - 1][0] + "。" : coachMissing ? "请先配置工作台 B 的教练模型。" : "请先完成前置阶段。"}</p>` : ""}
    ${defaultUI}
  </section>`;
}

function workflow() {
  return `<nav class="flow" aria-label="四阶段流程">${steps.map(([title], i) => {
    const n = i + 1;
    const selected = Math.min(state.stage, 4) === n;
    const waiting = n === 4 && state.round.writeback_ready && state.round.test_analysis?.decision === "PASS";
    const complete = state.round.stages[n === 4 ? 4 : i] === "completed" && !waiting;
    const status = Math.min(state.running?.stage, 4) === n ? "执行中" : waiting ? "待写回" : complete ? "已完成" : "待执行";
    return `<button type="button" class="step${selected ? " active" : ""}${complete ? " complete" : ""}" data-stage="${n}"
      ${selected ? 'aria-current="step"' : ""} aria-label="${n}. ${escape(title)} · ${status}" title="${status}"><span class="step-number">${complete ? "✓" : n}</span><span>${escape(title)}${status === "待执行" ? "" : `<small>${status}</small>`}</span></button>`;
  }).join("")}</nav>`;
}

function datasetPicker() {
  return `<label class="label">当前题库<select id="dataset"${disabled(state.running || !state.datasets.length)}>
    ${!state.dataset ? '<option value="">选择已导入的题库</option>' : ""}
    ${state.dataset && !state.datasets.some(d => d.id === state.dataset.id) ? option(state.dataset.id, state.dataset.id, true) : ""}
    ${state.datasets.map(d => option(d.id, d.id, d.id === state.dataset?.id)).join("")}</select></label>`;
}

function skillPicker() {
  const id = state.dataset.skill_id;
  const skills = state.envA.skills || [];
  return `<label class="label">被测 Skill<select id="target-skill"${disabled(state.running || !skills.length)}>
    ${!id ? '<option value="">请选择已安装的 Skill</option>' : ""}
    ${id && !skills.some(s => s.skill_id === id) ? option(id, state.envA.online ? id + "（未安装）" : id, true) : ""}
    ${skills.map(s => option(s.skill_id, s.skill_id, s.skill_id === id)).join("")}</select></label>`;
}

function modelSettings() {
  const coach = state.coach_model;
  if (state.execution_mode !== "real_codex_cli" || !coach) return "";
  const hosted = coach?.source === "penguin_project";
  const modelLink = '<a href="/models" target="_blank" rel="noopener">打开 Penguin 模型设置</a>';
  return `<details id="model-settings"${field("model-settings")?.open ? " open" : ""}><summary>教练模型 · ${escape(coach.configured ? coach.model_id : "待配置")}</summary>
    ${[["教练", coach], ["语义评委", state.judge_model]].filter(([, model]) => model).map(([label, model]) =>
      `<p><strong>${label}</strong> · ${escape(model.provider || (model.source === "project_provider" ? "项目提供方" : "Chat Completions"))} · ${escape(model.model_id || "待配置")}${model.thinking_level ? ` · ${escape(model.thinking_level)}` : ""}<br>${escape(model.detail)}</p>`).join("")}
    ${hosted && coach.configured ? modelLink : ""}</details>
    ${hosted && !coach.configured ? modelLink : ""}`;
}

function experimentPanel() {
  const { name, location, source } = sourceInfo(state.dataset);
  const ready = state.round.writeback_ready && state.round.test_analysis?.decision === "PASS";
  const done = state.round.stages[4] === "completed";
  const progress = state.running ? (state.running.stage ? `${steps[Math.min(state.running.stage, 4) - 1][0]}中` : "配置中") :
    state.error ? "执行出错" : ready ? "待写回" : done ? "本轮完成" : state.round.baseline ? "进行中" : "待启动";
  const sourceOpen = workbench.querySelector("#source-details")?.open;
  return `<section class="panel experiment">
    <div class="toolbar">
      <div><p class="eyebrow">Round ${state.round_number} · ${escape(progress)}</p><h1>RSI 自进化工作台</h1></div>
      ${button("导入题库", "configure", { disabled: state.running })}
    </div>
    <div class="experiment-fields">${datasetPicker()}${skillPicker()}
      ${state.demo_enabled ? `<label class="label">执行模式<select id="exec-mode"${disabled(state.running)}>${["real_codex_cli","sandbox_whitebox"].map(mode => option(mode, modeName(mode), mode === state.execution_mode)).join("")}</select></label>` : ""}
    </div>
    <details id="experiment-details"${field("experiment-details")?.open ? " open" : ""}><summary>实验详情</summary>
    ${location || source.commit || source.sha256 || state.experiment_id ? `<details id="source-details" class="source-details"${sourceOpen ? " open" : ""}><summary>实验 ID 与题库来源</summary>
      <dl class="specs">
        ${[["实验 ID", state.experiment_id], [name, location || state.dataset.id], ["Ref", source.ref], ["子目录", source.subdir],
          ["Git 提交", source.commit], ["导入内容 SHA-256", source.sha256], ["清单声明的上游仓库", state.dataset.upstream?.url],
          ["上游提交", state.dataset.upstream?.commit], ["上游归档 SHA-256", state.dataset.upstream?.data_sha256],
          ["数据许可证", state.dataset.upstream?.license]].filter(([,value]) => value).map(([key,value]) => spec(key, code(value))).join("")}
      </dl></details>` : ""}
    </details>
    ${modelSettings()}
    ${state.envA.target_changed ? `<div class="actions">${button("用当前环境开始新实验", "new-adapter-experiment", { disabled: state.running })}</div>` : ""}
    ${workflow()}
    ${!done ? `<div class="auto-action">${button("自动评测到测试分析", "auto", {style: "link", disabled: state.running || state.history_only || !state.envA.active || (!state.llm_available && state.coach_required_stages?.length) || targetBlocked(state.execution_mode)})}</div>` : ""}
  </section>`;
}

function render() {
  const savedTrace = workbench.querySelector("#trace-select")?.value;
  const savedFilter = workbench.querySelector("#trace-filter")?.value;
  renderEnvironment();
  if (!state.dataset) {
    workbench.innerHTML = `<section class="panel stack"><div><p class="eyebrow">系统 B</p><h1>RSI 自进化工作台</h1></div>
      <p>导入题库后，工作台会自动对半分组。</p>${state.datasets.length ? datasetPicker() : ""}
      <div class="actions">${button("导入题库", "configure", { style: "primary" })}</div>
      ${modelSettings()}</section>`;
    return;
  }
  workbench.innerHTML = experimentPanel() + stagePanel() + datasetPanel();
  if (savedTrace !== undefined && workbench.querySelector("#trace-select")) {
    workbench.querySelector("#trace-select").value = savedTrace;
    workbench.querySelector("#trace-filter").value = savedFilter;
    updateTrace();
  }
}

function updateTrace() {
  const index = Number(document.querySelector("#trace-select")?.value || 0);
  const filter = document.querySelector("#trace-filter")?.value;
  const report = state.round.diagnosis;
  const output = document.querySelector("#trace-records");
  if (!report?.traces[index] || !output) return;
  output.innerHTML = timeline(report.traces[index]);
  for (const record of output.querySelectorAll(".trace-record")) {
    record.hidden = filter !== "all" && filter !== record.dataset.kind;
  }
}

function fileList(files, group) {
  return files.map((file, index) => {
    const bytes = file.encoding === "base64" ? Math.floor(file.content.replace(/=+$/, "").length * 3 / 4) : null;
    const body = bytes === null ? pre(file.content) : `<p>${bytes.toLocaleString()} 字节 ·
      <button type="button" data-download-group="${group}" data-download-index="${index}">下载文件</button></p>`;
    return `<details class="file-card"><summary><code>${escape(file.rel_path)}</code></summary>${body}</details>`;
  }).join("") ||
    '<p class="muted">工作区为空。</p>';
}

async function showCase(id, run) {
  const title = document.querySelector("#drawer-title");
  const content = document.querySelector("#drawer-content");
  title.textContent = "加载中…";
  content.innerHTML = "";
  if (!drawer.open) drawer.showModal();
  try {
    const item = await request(`/cases/${encodeURIComponent(id)}${run ? `?run_id=${encodeURIComponent(run)}` : ""}`);
    title.textContent = item.title;
    const result = item.result;
    const oldFiles = new Map(item.workspace_files.map(file => [file.rel_path, file]));
    const newFiles = new Map(result?.output_files.map(file => [file.rel_path, file]));
    content.innerHTML = `<div class="status-line">${badge(item.split === "diagnostic" ? "前 50% 进化基准集" : "后 50% 保留测试集", item.split === "diagnostic" ? "info" : "test")}
        <code>${escape(item.case_id)}</code>${result ? badge(score(result.score), result.passed ? "ok" : "bad") : ""}</div>
      <details class="file-card" open><summary>题干 · prompt.md</summary>${pre(item.prompt)}</details>
      <section class="stack"><h3>初始工作区</h3>${fileList(item.workspace_files, "input")}</section>
      <details class="file-card"><summary>评分标准 · rubric.json</summary>${pre(pretty(item.rubric))}</details>
      ${result ? `<section class="stack"><h3>逐项评分</h3>${table(["评分项", "得分", "实际值", "预期值"], result.items.map(row =>
        `<tr><th scope="row">${escape(row.item_id)}<p class="muted">${escape(row.description)}</p></th>
          <td>${badge(`${row.passed ? "Pass" : "Fail"} · ${score(row.score)}`, row.passed ? "ok" : "bad")}</td>
          ${cell(typeof row.evidence.actual === "string" ? row.evidence.actual : pretty(row.evidence.actual))}
          ${cell(typeof row.evidence.expected === "string" ? row.evidence.expected : pretty(row.evidence.expected))}</tr>`))}</section>
        <section class="stack"><h3>文件改动 Diff</h3>${result.changed_paths.map(path =>
          `<details class="file-card"><summary><code>${escape(path)}</code></summary>${
            [oldFiles.get(path), newFiles.get(path)].some(file => file?.encoding === "base64") ? '<p class="muted">二进制产物发生变更。</p>' :
              diff(oldFiles.get(path)?.content, newFiles.get(path)?.content)}</details>`).join("") || '<p class="muted">没有文件变更。</p>'}</section>
        <details class="file-card"><summary>实际产出 · 工作区快照</summary><div class="stack">${fileList(result.output_files, "output")}</div></details>` :
          '<p class="muted">选择评测结果中的用例可查看该版本的实际产出和评分。</p>'}`;
    for (const button of content.querySelectorAll("[data-download-group]")) {
      button.addEventListener("click", () => {
        const files = button.dataset.downloadGroup === "input" ? item.workspace_files : result.output_files;
        const file = files[Number(button.dataset.downloadIndex)];
        const bytes = Uint8Array.from(atob(file.content), c => c.charCodeAt(0));
        const url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = file.rel_path.split("/").pop();
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    }
  } catch (error) {
    title.textContent = "题目详情";
    content.innerHTML = `<p class="callout error" role="alert">${escape(error.message)}</p>`;
  }
}

async function mutate(route, body) {
  if (actionPending) return;
  actionPending = true;
  try {
    await request(route, body);
    await refresh();
  } catch (error) {
    announce(error.message);
    await refresh();
  } finally {
    actionPending = false;
  }
}

function targetBlocked(mode) {
  if (state.envA.target_changed) return state.envA.target_error;
  if (!state.envA.online) return state.envA.error || "环境 A 执行服务未连通。";
  if (mode !== "real_codex_cli") return "";
  if (state.envA.harness_info?.codex_cli?.model_provider_configured === false)
    return state.envA.address_source === "local_default" ? "开始评测前，请在服务器的 .rsi/provider/ 配置 Codex 模型并重启执行服务。" :
      "目标 Codex 执行服务尚未配置模型。配置提供方后即可开始基准评测。";
  return state.envA.live_run_blocker || "";
}

function openAdapter() {
  if (actionPending) return;
  adapterForm.reset();
  field("adapter-title").textContent = state.envA.address_source ? "更换环境 A 连接" : "配置环境 A";
  field("adapter-address").value = state.envA.adapter_url || "";
  field("adapter-token").required = !state.envA.has_saved_token;
  field("adapter-help").textContent = state.envA.has_saved_token
    ? "地址不变时可留空沿用原令牌。换地址时请填写新目标的令牌。"
    : "在 A 所在主机获取 Adapter 令牌。地址以 Penguin 服务所在主机为准。";
  field("adapter-error").hidden = true;
  adapterDialog.showModal();
}

adapterDialog.addEventListener("close", () => { field("adapter-token").value = ""; });
adapterDialog.addEventListener("cancel", event => {
  if (field("adapter-fields").disabled) event.preventDefault();
});
adapterForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (actionPending) return;
  actionPending = true;
  field("adapter-fields").disabled = field("close-adapter").disabled = true;
  field("adapter-error").hidden = true;
  field("adapter-status").textContent = "正在验证连接…";
  try {
    await request("/adapter/save", { address: field("adapter-address").value.trim(), token: field("adapter-token").value });
    adapterDialog.close();
  } catch (error) {
    field("adapter-error").textContent = error.message;
    field("adapter-error").hidden = false;
  } finally {
    field("adapter-status").textContent = "";
    field("adapter-fields").disabled = field("close-adapter").disabled = false;
    actionPending = false;
    await refresh();
  }
});

function syncImport() {
  const github = configForm.elements.source.value === "github";
  field("source-files").hidden = github;
  field("source-github").hidden = !github;
  field("config-url").disabled = !github;
  field("config-url").required = github;
  const folder = folderInput.files[0]?.webkitRelativePath.split("/")[0];
  field("file-name").textContent = folder || jsonInput.files[0]?.name || "文件夹中应包含各题的题干、工作区和评分规则。";
  field("use-dataset").disabled = github ? !field("config-url").value.trim() : !(folder || jsonInput.files.length);
}

function openConfig() {
  if (actionPending) return;
  configForm.reset();
  field("config-fields").disabled = false;
  folderInput.value = jsonInput.value = "";
  field("rename-import").hidden = true;
  field("config-id").disabled = true;
  field("config-error").hidden = true;
  field("config-status").textContent = "";
  field("source-github").querySelector("details").open = false;
  syncImport();
  configDialog.showModal();
}

async function importPayload() {
  let payload = {};
  let source;
  if (configForm.elements.source.value === "github") {
    const ref = field("config-ref").value.trim();
    const subdir = field("config-subdir").value.trim();
    payload.skill_id = null;
    source = {type: "github", url: field("config-url").value.trim(), ...(ref && {ref}), ...(subdir && {subdir})};
  } else if (folderInput.files.length) {
    const files = [...folderInput.files];
    payload = await folderDataset(files);
    source = {type: "folder", name: files[0].webkitRelativePath.split("/")[0]};
  } else {
    const file = jsonInput.files[0];
    if (!file) throw new Error("请选择题库文件夹或 JSON 文件。");
    payload = JSON.parse(await file.text());
    if (!Array.isArray(payload?.cases)) throw new Error("JSON 题库需要包含 cases 数组。");
    source = {type: "json", name: file.name};
  }
  const id = field("config-id").value.trim();
  // Bind the declared Skill first. A standalone upload may omit it when the
  // operator has only one installed Skill; otherwise the homepage asks.
  if (!payload.skill_id && source.type !== "github" && state.envA.skills?.length === 1) payload.skill_id = state.envA.skills[0].skill_id;
  return {...payload, ...(id && {id}), source, execution_mode: state.history_only ? "real_codex_cli" : state.execution_mode};
}

configForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (actionPending || state.running || field("use-dataset").disabled) return;
  if (state.locked && !confirm("导入后将切换到新实验。继续导入？")) return;
  actionPending = true;
  field("config-fields").disabled = true;
  field("config-error").hidden = true;
  field("config-status").textContent = "正在导入题库…";
  try {
    await request("/benchmarks/import", await importPayload());
    let next = await request("/state");
    while (next.running?.stage === 0) {
      await new Promise(resolve => setTimeout(resolve, 200));
      next = await request("/state");
    }
    if (next.error) throw new Error(next.error.message);
    configDialog.close();
    announce(`已导入 ${next.dataset.cases.length} 题。基准 ${next.split.diagnostic.length} 题，盲测 ${next.split.holdout.length} 题。`);
  } catch (error) {
    const duplicate = /Dataset already exists/i.test(error.message);
    const badId = /unique dataset ID|dataset identifier|dataset ID/i.test(error.message);
    if (duplicate || badId) {
      field("rename-import").hidden = false;
      field("config-id").disabled = false;
    }
    field("config-error").textContent = duplicate ? "同名题库已导入。可在主页选择原题库，或填一个新 ID 保存另一版。" : error.message;
    field("config-error").hidden = false;
  } finally {
    field("config-status").textContent = "";
    field("config-fields").disabled = false;
    actionPending = false;
    syncImport();
    await refresh();
  }
});

function changeSelection(input) {
  if (!input.value || state.running || actionPending) { render(); return; }
  if (state.locked && !confirm("更换题库、Skill 或执行模式将开始新实验。继续更换？")) { render(); return; }
  const body = input.id === "dataset" ? {dataset_id: input.value} :
    input.id === "target-skill" ? {skill_id: input.value} : {execution_mode: input.value};
  input.disabled = true;
  void mutate("/config/update", {...body, ...(state.locked && {new_experiment: true})}).finally(render);
}

document.addEventListener("click", event => {
  const action = event.target.closest("button");
  if (!action || action.disabled || !state) return;
  if (action.dataset.case) {
    void showCase(action.dataset.case, action.dataset.run);
    return;
  }
  if (action.dataset.stage) {
    void mutate("/stage/select", { stage: Number(action.dataset.stage) });
    return;
  }
  switch (action.dataset.action) {
    case "configure": openConfig(); break;
    case "edit-adapter": openAdapter(); break;
    case "remove-adapter":
      if (confirm("删除环境 A 连接？之后可重新配置，评测记录仍保留。")) void mutate("/adapter/remove", {});
      break;
    case "new-adapter-experiment":
      if (confirm("用当前环境 A 和题库开始新实验？旧实验结果保留在原目录。")) {
        void mutate("/config/update", { new_experiment: true });
      }
      break;
    case "retry-stage":
      void mutate("/stage/run", { stage: Math.min(state.error.stage, 4), retry_failed: true, review_before_writeback: true });
      break;
    case "run":
      void mutate("/stage/run", { stage: Math.min(state.stage, 4), review_before_writeback: true });
      break;
    case "writeback": {
      const { experiment_id, round_number, round } = state;
      if (confirm(`将候选 ${round.optimization.candidate_version} 写回环境 A？A 会备份当前生效的 Skill。`)) {
        void mutate("/round/deploy", { experiment_id, round_number, candidate_hash: round.optimization.candidate_hash });
      }
      break;
    }
    case "backfill": void mutate("/archive/backfill", {}); break;
    case "force-baseline":
      if (confirm("重新执行全部诊断题，并重新生成本轮的诊断与候选？")) void mutate("/stage/run", { stage: 1, force: true });
      break;
    case "auto": void mutate("/round/auto", { review_before_writeback: true }); break;
    case "next": void mutate("/round/next", {}); break;
    case "reset":
      if (confirm("将当前题库的 Skill 重置到 v0，并开始新的实验？")) void mutate("/env/reset", {});
      break;
    case "rollback":
      if (confirm("将当前 Skill 回滚到上一份备份，并开始新的实验？")) void mutate("/env/rollback", {});
      break;
    case "swap": {
      const from = field("swap-from").value;
      const to = field("swap-to").value;
      if (swapOptions(from).some(item => item.case_id === to)) {
        void mutate("/config/update", {diagnostic: state.split.diagnostic.map(id => id === from ? to : id)});
      }
      break;
    }
    case "import-json": jsonInput.click(); break;
    case "import-folder": folderInput.click(); break;
  }
});

document.addEventListener("change", event => {
  const node = event.target;
  if (!state) return;
  if (node.id === "swap-from") {
    field("swap-to").innerHTML = swapOptions(node.value).map(item => option(item.case_id, item.title)).join("");
  } else if (["dataset", "target-skill", "exec-mode"].includes(node.id)) changeSelection(node);
  else if (node.id === "trace-select" || node.id === "trace-filter") updateTrace();
});

configForm.addEventListener("input", () => {
  field("config-error").hidden = true;
  syncImport();
});
for (const [input, other] of [[jsonInput, folderInput], [folderInput, jsonInput]]) {
  input.addEventListener("change", () => {
    if (input.files.length) other.value = "";
    field("config-error").hidden = true;
    syncImport();
  });
}

async function folderDataset(files) {
  const dataset = files[0].webkitRelativePath.split("/")[0];
  const entries = new Map(files.map(file => [file.webkitRelativePath.split("/").slice(1).join("/"), file]));
  const manifest = entries.get("benchmark.json");
  const meta = manifest ? JSON.parse(await manifest.text()) : {};
  const caseFiles = [...entries.keys()].filter(key => /^[^/]+\/case\.json$/.test(key)).sort();
  const cases = await Promise.all(caseFiles.map(async key => {
    const folder = key.split("/")[0];
    const summary = JSON.parse(await entries.get(key).text());
    const read = async relative => {
      const file = entries.get(`${folder}/${relative}`);
      if (!file) throw new Error(`缺少 ${folder}/${relative}`);
      return file.text();
    };
    const prefix = `${folder}/workspace/`;
    const workspace_files = await Promise.all([...entries].filter(([path]) => path.startsWith(prefix)).map(async ([path, file]) => {
      const bytes = new Uint8Array(await file.arrayBuffer());
      try {
        if (bytes.includes(0)) throw new Error("binary");
        return { rel_path: path.slice(prefix.length), encoding: "utf8", content: new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes) };
      } catch {
        const segments = [];
        for (let i = 0; i < bytes.length; i += 8192) segments.push(String.fromCharCode(...bytes.subarray(i, i + 8192)));
        return { rel_path: path.slice(prefix.length), encoding: "base64", content: btoa(segments.join("")) };
      }
    }));
    return { case_id: summary.case_id, title: summary.title, stratum: summary.stratum, timeout_s: summary.timeout_s ?? summary.timeout_sec,
      prompt: await read("prompt.md"), workspace_files, rubric: JSON.parse(await read("eval/rubric.json")),
      evaluator: await read("eval/run_eval.mjs") };
  }));
  return { id: meta.id || dataset, upstream: meta.upstream, skill_id: meta.skill_id, cases };
}

void refresh();
setInterval(refresh, 700);
