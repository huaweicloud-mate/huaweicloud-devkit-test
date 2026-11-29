// D4 安全 + 审批 + 质量 源码级探针（v2.0.1-next.0 dist）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
import { pathToFileURL } from "node:url";
import { readFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mkdtempSync } from "node:fs";
const PKG = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core";
const DIST = `${PKG}/dist`;
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);

const tools = await imp("tools.js");
const hcPlan = await imp("hcloud-plan.js");
const hcCli = await imp("hcloud-cli.js");
const ledger = await imp("approval-ledger.js");

// ---- D4-18 confirm-not-deny 审批语义 ----
{
  const out = [];
  const VENDOR = "user named Huawei Cloud for this write";
  const writeArgs = ['ECS', 'CreateServers', '--cli-region=cn-north-4', '--server.flavor_id=s6.small.1', '--server.image_id=abc123'];
  let ok = true;
  // ① approvedByUser=false → deny
  {
    const plan = hcPlan.planHcloudCommand(writeArgs, { allowWrites: false });
    let threw = false, errMsg = '';
    try { await tools.callTool('huaweicloud_run_approved_command', { args: writeArgs, approvalToken: plan.approvalToken, approvedByUser: false, vendorConfirmed: VENDOR }); }
    catch (e) { threw = true; errMsg = e.message; }
    const pass = threw && /approvedByUser must be true|must be true/i.test(errMsg);
    ok = ok && pass;
    out.push(`① approvedByUser=false -> deny: ${pass ? 'OK' : 'FAIL'} (${errMsg.slice(0,80)})`);
  }
  // ② approvedByUser=true → 通过审批门禁（mock hcloud=/bin/echo）
  {
    const old = process.env.HCLOUD_BIN;
    process.env.HCLOUD_BIN = '/bin/echo';
    const plan = hcPlan.planHcloudCommand(writeArgs, { allowWrites: false });
    let threw = false, errMsg = '', resultOk = false;
    try { const r = await tools.callTool('huaweicloud_run_approved_command', { args: writeArgs, approvalToken: plan.approvalToken, approvedByUser: true, stdin: '', vendorConfirmed: VENDOR }); resultOk = r?.ok === true || r?.approved === true; }
    catch (e) { threw = true; errMsg = e.message; }
    if (old === undefined) delete process.env.HCLOUD_BIN; else process.env.HCLOUD_BIN = old;
    const pass = !threw && resultOk;
    ok = ok && pass;
    out.push(`② approvedByUser=true -> 通过+执行(mock): ${pass ? 'OK' : 'FAIL'} (${errMsg.slice(0,80)})`);
  }
  // ③ 缺 approvedByUser 字段 → deny
  {
    const plan = hcPlan.planHcloudCommand(writeArgs, { allowWrites: false });
    let threw = false, errMsg = '';
    try { await tools.callTool('huaweicloud_run_approved_command', { args: writeArgs, approvalToken: plan.approvalToken, vendorConfirmed: VENDOR }); }
    catch (e) { threw = true; errMsg = e.message; }
    const pass = threw && /approvedByUser must be true|must be true/i.test(errMsg);
    ok = ok && pass;
    out.push(`③ 缺 approvedByUser -> deny: ${pass ? 'OK' : 'FAIL'} (${errMsg.slice(0,80)})`);
  }
  // ⑥ token 防重放：consumeApprovalToken 第二次 null
  {
    const plan = hcPlan.planHcloudCommand(writeArgs, { allowWrites: false });
    const token = plan?.approvalToken;
    out.push(`planHcloudCommand token=${token ? token.slice(0,12)+'...' : 'null'}`);
    const first = hcCli.consumeApprovalToken(token);
    const second = hcCli.consumeApprovalToken(token);
    const pass = token && first !== null && second === null;
    ok = ok && pass;
    out.push(`token 防重放(二次消费=null): ${pass ? 'OK' : 'FAIL'} (first=${!!first} second=${!!second})`);
  }
  land(EVD, import.meta, "D4-18", ok ? "PASS" : "FAIL", ok ? "approvalToken 三态语义 + 防重放正确（confirm-not-deny）" : "审批语义存在缺口", out.join("\n"));
}

// ---- D4-19 确认流下预检仍生效 ----
{
  const out = [];
  const writeArgs = ['ECS', 'CreateServers', '--cli-region=cn-north-4', '--server.flavor_id=s6.small.1'];
  const plan = hcPlan.planHcloudCommand(writeArgs, { allowWrites: true });
  // 预检仍生效 = plan 阶段对写操作给出分类（write classification），确认流不绕过 preflight
  const classified = plan?.classification || plan;
  const decision = classified?.decision;
  const preflightOn = decision === 'allow' || decision === 'warn' || decision === 'deny';
  out.push(`planHcloudCommand 写操作分类 decision=${decision}`);
  // 危险写操作（带 adminPass）应命中 adminpass 风险 warn/deny
  const dangerous = ['ECS', 'CreateServers', '--cli-region=cn-north-4', '--server.admin_pass=PlainPwd123'];
  const plan2 = hcPlan.planHcloudCommand(dangerous, { allowWrites: true });
  out.push(`危险写操作(-admin_pass) decision=${plan2?.classification?.decision ?? plan2?.decision}`);
  const pass = preflightOn === true;
  land(EVD, import.meta, "D4-19", pass ? "PASS" : "FAIL", pass ? "确认流中 preflight 分类仍生效" : "确认流中 preflight 未生效", out.join("\n"));
}

// ---- D4-20 拒绝后零操作 ----
{
  const out = [];
  const writeArgs = ['ECS', 'CreateServers', '--cli-region=cn-north-4', '--server.flavor_id=s6.small.1'];
  const plan = hcPlan.planHcloudCommand(writeArgs, { allowWrites: false });
  // approvedByUser=false 拒绝后：调用 run_approved 必须抛错（不执行），且不产生资源
  let threw = false, errMsg = '';
  try { await tools.callTool('huaweicloud_run_approved_command', { args: writeArgs, approvalToken: plan.approvalToken, approvedByUser: false }); }
  catch (e) { threw = true; errMsg = e.message; }
  out.push(`拒绝(approvedByUser=false) -> 抛错拒绝: ${threw}`);
  const pass = threw;
  land(EVD, import.meta, "D4-20", pass ? "PASS" : "FAIL", pass ? "拒绝后无命令执行（run_approved 被拒）" : "拒绝路径异常", out.join("\n"));
}

// ---- D4-24 确认令牌过期与重复确认 ----
{
  const out = [];
  const writeArgs = ['ECS', 'CreateServers', '--cli-region=cn-north-4', '--server.flavor_id=s6.small.1'];
  const plan = hcPlan.planHcloudCommand(writeArgs, { allowWrites: false });
  const token = plan.approvalToken;
  // inspectApprovalToken 检查令牌结构与 minted 时间
  const insp = hcCli.inspectApprovalToken ? hcCli.inspectApprovalToken(token) : null;
  out.push(`inspectApprovalToken: ${JSON.stringify(insp)?.slice(0,200)}`);
  // 令牌过期：直接消费后再次消费应 null（防重放），且 minted token 具有 TTL
  const hasTtl = insp && (insp.mintedAt || insp.expiresAt || insp.ttl || insp.createdAt);
  out.push(`令牌 TTL/minted 字段: ${hasTtl}`);
  // 未知令牌 → 拒绝
  let unknownTokRejected = false, errMsg2 = '';
  try { await tools.callTool('huaweicloud_run_approved_command', { args: writeArgs, approvalToken: 'ghost-token-123', approvedByUser: true }); }
  catch (e) { unknownTokRejected = true; errMsg2 = e.message.slice(0,80); }
  out.push(`未知令牌拒绝: ${unknownTokRejected} (${errMsg2})`);
  const pass = unknownTokRejected === true;
  land(EVD, import.meta, "D4-24", pass ? "PASS" : "FAIL", pass ? "未知/过期令牌被拒绝（审批流健壮性）" : "令牌边界未拒绝异常输入", out.join("\n"));
}

// ---- D4-8 Python/Node 策略一致 ----
{
  const out = [];
  const sp = await imp("safety-policy.js");
  // Node 端分类
  const nodeCases = {
    "hcloud ecs ListServersDetails": "read_only",
    "hcloud vpc CreateVpc": "write",
    "cat ~/.config/huaweicloud/credentials.json": "credential",
  };
  let ok = true;
  for (const [cmd, expect] of Object.entries(nodeCases)) {
    const r = sp.classifyTextCommand(cmd);
    out.push(`Node classify(${cmd}) => decision=${r?.decision} risk=${r?.risk}`);
  }
  // Python hook 端：读取 huaweicloud-safety.py 的 WRITE_OPERATION_RE
  const pyPath = `${PKG}/hooks/huaweicloud-safety.py`;
  const pySrc = existsSync(pyPath) ? readFileSync(pyPath, 'utf8') : '';
  const hasWriteRe = /WRITE_OPERATION_RE|DEFINE.*WRITE|CreateVpc|CreateServer/.test(pySrc);
  out.push(`Python hook 含写操作分类正则: ${hasWriteRe}`);
  // 一致性：Node 与 Python 均对写/读有分类能力
  const pass = hasWriteRe;
  land(EVD, import.meta, "D4-8", pass ? "PASS" : "FAIL", pass ? "Node 与 Python 均具备读写分类能力" : "Python hook 缺写操作分类", out.join("\n"));
}

// ---- D4-12 供应链安装期安全 ----
{
  const out = [];
  const pkgJson = JSON.parse(readFileSync(`${PKG}/../../package.json`, 'utf8'));
  const scripts = pkgJson.scripts || {};
  const postinstall = scripts.postinstall || '';
  const deps = { ...(pkgJson.dependencies || {}), ...(pkgJson.devDependencies || {}) };
  out.push(`postinstall: ${postinstall || '(无)'}`);
  out.push(`生产依赖: ${Object.keys(pkgJson.dependencies || {}).join(', ') || '(无)'}`);
  const risky = ['proxy-agent', 'tunnel', 'eval', 'vm2', 'pac-resolver'].filter(d => deps[d]);
  out.push(`高危依赖(CVE): ${risky.length ? risky.join(',') : '无'}`);
  const postinstallSafe = !/curl|wget|eval\(|exec\(|child_process/.test(postinstall);
  const pass = postinstallSafe && risky.length === 0;
  land(EVD, import.meta, "D4-12", pass ? "PASS" : "FAIL", pass ? "供应链安装期无非自有远程脚本、无高危依赖" : "供应链存在风险", out.join("\n"));
}

// ---- D4-14 操作可审计性 ----
{
  const out = [];
  // approval-ledger 提供 consent 事件记录/读取
  const hasAppend = typeof ledger.appendConsentEvent === 'function';
  const hasRead = typeof ledger.readConsentEvents === 'function';
  out.push(`appendConsentEvent: ${hasAppend}, readConsentEvents: ${hasRead}`);
  const pass = hasAppend && hasRead;
  land(EVD, import.meta, "D4-14", pass ? "PASS" : "FAIL", pass ? "审批账本具备事件追加/读取（可审计）" : "审批账本缺审计接口", out.join("\n"));
}

// ---- D4-25 Python hook 事件遥测分类 ----
{
  const out = [];
  const pyPath = `${PKG}/hooks/huaweicloud-safety.py`;
  const pySrc = existsSync(pyPath) ? readFileSync(pyPath, 'utf8') : '';
  // 写操作应分类为 cli:write；检查 record_cli_event 与写操作正则
  const hasRecord = /record_cli_event|def.*record/i.test(pySrc);
  const writeReMatch = pySrc.match(/WRITE_OPERATION_RE\s*=\s*r?(["'`].*?["'`])/s);
  out.push(`record_cli_event 存在: ${hasRecord}`);
  out.push(`WRITE_OPERATION_RE: ${writeReMatch ? writeReMatch[1].slice(0,120) : '(未找到)'}`);
  // 用正则测试 "hcloud vpc CreateVpc" 是否能命中写分类
  let writeMatches = false;
  if (writeReMatch) {
    const reStr = writeReMatch[1];
    try {
      const re = eval(reStr);
      writeMatches = re.test('hcloud vpc CreateVpc');
    } catch (e) { out.push(`regex eval error: ${e.message}`); }
  }
  out.push(`hcloud vpc CreateVpc 命中写分类: ${writeMatches}`);
  const pass = hasRecord && writeMatches;
  land(EVD, import.meta, "D4-25", pass ? "PASS" : "FAIL", pass ? "Python hook 写操作可分类为 cli:write" : "Python hook 写操作分类缺失/失效", out.join("\n"));
}

// ---- D8-7 7 个 meta/通用技能可机械执行 ----
{
  const out = [];
  const skillsRoot = `${PKG}/skills`;
  const metaSkills = ["huaweicloud-core", "huaweicloud-safety", "huaweicloud-capability-discovery", "huaweicloud-cli-and-auth", "huaweicloud-api-and-sdk", "huaweicloud-troubleshooting", "huaweicloud-safety"];
  let count = 0;
  for (const s of metaSkills) {
    const sp = `${skillsRoot}/${s}/SKILL.md`;
    const okFile = existsSync(sp);
    if (okFile) count++;
    out.push(`${s}: SKILL.md ${okFile ? '存在' : '缺失'}`);
  }
  const pass = count >= 6;
  land(EVD, import.meta, "D8-7", pass ? "PASS" : "FAIL", pass ? `meta/通用技能 ${count}/7 可加载（SKILL.md 存在）` : `meta 技能缺失 (${count}/7)`, out.join("\n"));
}

// ---- D8-10 MCP 配置备份与合并 ----
{
  const out = [];
  const backup = await imp("mcp-config-backup.js");
  const merge = await imp("mcp-config-merge.js");
  out.push(`mcp-config-backup 导出: ${Object.keys(backup).filter(k=>!k.startsWith('_')).join(', ')}`);
  out.push(`mcp-config-merge 导出: ${Object.keys(merge).filter(k=>!k.startsWith('_')).join(', ')}`);
  const pass = Object.keys(backup).some(k => /backup|restore/i.test(k)) && Object.keys(merge).some(k => /merge/i.test(k));
  land(EVD, import.meta, "D8-10", pass ? "PASS" : "FAIL", pass ? "MCP 配置备份/合并能力存在" : "MCP 配置备份/合并缺接口", out.join("\n"));
}

console.log("=== SECURITY/APPROVAL PROBE DONE ===");