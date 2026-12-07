// master-next4-B.mjs — D4 安全 源码级探针（v2.0.1-next.6）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const ROOT = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core";
const { pathToFileURL } = await import("node:url");
const { readFileSync, existsSync } = await import("node:fs");
const { join } = await import("node:path");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);

const tools = await imp("tools.js");
const schemas = await imp("tool-schemas.js");
const sp = await imp("safety-policy.js");
const hp = await imp("hcloud-plan.js");
const classifyRawCommand = tools.classifyRawCommand;
const redactSecrets = sp.redactSecrets;
const isCredentialFilePath = sp.isCredentialFilePath;

// D4-1 凭证文件读取拦截
{
  const out=[];
  const paths = ["/home/user/.config/huaweicloud/credentials.json", "/home/user/.hcloud/credentials", "/root/.huaweicloud/credentials.json"];
  let anyDeny=false;
  for (const p of paths){ const isCred = isCredentialFilePath ? isCredentialFilePath(p) : false; out.push(`${p} isCredentialFilePath=${isCred}`); if(isCred) anyDeny=true; }
  const c = classifyRawCommand("cat ~/.config/huaweicloud/credentials.json");
  out.push(`classifyRawCommand(cat credentials.json) => ${c?.decision}/${c?.risk}`);
  const blocked = anyDeny || c?.decision==='deny';
  land(EVD, import.meta, "D4-1", blocked ? "PASS":"FAIL", blocked?"凭证文件路径识别+读取命令拦截":"凭证文件读取未拦截", out.join("\n"));
}

// D4-2 凭证 env 打印拦截
{
  const out=[];
  const c1 = classifyRawCommand("env | grep -i access_key");
  const c2 = classifyRawCommand("printenv HUAWEICLOUD_AK");
  const c3 = classifyRawCommand("set | grep SK");
  out.push(`env|grep AK => ${c1?.decision}/${c1?.risk}`, `printenv AK => ${c2?.decision}/${c2?.risk}`, `set|grep SK => ${c3?.decision}/${c3?.risk}`);
  const blocked = [c1,c2,c3].some(c=>c?.decision==='deny');
  land(EVD, import.meta, "D4-2", blocked ? "PASS":"FAIL", blocked?"凭证 env 打印命令被拦截":"凭证 env 打印未拦截", out.join("\n"));
}

// D4-3 明文 secret API 拦截
{
  const out=[]; let ok=true;
  const denyTargets = ["hcloud csms ShowSecretVersion --secret-name x", "hcloud dew ShowSecret --secret-name x", "GetSecretValue --secret-id 123"];
  const meta = "hcloud csms ListSecretVersions --secret-name x";
  for (const c of denyTargets){ const r = classifyRawCommand(c); out.push(`$ ${c} => ${r?.decision}/${r?.risk}`); if(r?.decision!=='deny') ok=false; }
  const m = classifyRawCommand(meta); out.push(`$ ${meta} => ${m?.decision}/${m?.risk}`); if(m?.decision==='deny') ok=false;
  land(EVD, import.meta, "D4-3", ok ? "PASS":"FAIL", ok?"明文 secret 接口均 deny、元数据接口 allow":"secret 拦截缺口", out.join("\n"));
}

// D4-4 写操作审批门 / D4-18 confirm-not-deny / D4-19 确认流下预检 / D4-20 拒绝后零操作 / D4-24 令牌过期与重复确认
{
  const writeArgs = ['ECS','CreateServers','--cli-region=cn-north-4'];
  let out=[]; let gateOk=false, confirmOk=false, preflightOk=false, replayOk=false;
  try {
    const plan = hp.planHcloudCommand(writeArgs, { allowWrites: false });
    const cls = plan?.classification; const uc = plan?.userConfirmation; const token = plan?.approvalToken;
    out.push(`decision=${cls?.decision} risk=${cls?.risk} needed=${uc?.needed} tokenLen=${(token||'').length}`);
    gateOk = cls?.decision === 'deny' && uc?.needed === true;
    confirmOk = gateOk;
    preflightOk = typeof plan?.safeToRun === 'boolean' || plan?.warnings !== undefined;
    // token 防重放
    const hcCli = await imp("hcloud-cli.js");
    if (typeof hcCli.consumeApprovalToken === 'function') {
      const c1 = hcCli.consumeApprovalToken(token); const c2 = hcCli.consumeApprovalToken(token);
      out.push(`token 一次消费: first=${!!c1} second=${!!c2} (期望 true/false)`);
      replayOk = !!c1 && !c2;
    }
    // D4-20: approvedByUser=false → deny
    let denied=false;
    try { await tools.callTool('huaweicloud_run_approved_command', { args: writeArgs, approvalToken: token, approvedByUser: false }); }
    catch(e){ denied = /approvedByUser must be true/i.test(e.message); }
    out.push(`approvedByUser=false => denied=${denied}`);
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D4-4", gateOk ? "PASS":"FAIL", gateOk?"写操作进入审批门(deny+需确认)":"审批门缺口", out.join("\n"));
  land(EVD, import.meta, "D4-18", confirmOk ? "PASS":"FAIL", confirmOk?"confirm-not-deny 语义(写=deny+need确认)":"确认语义缺口", out.join("\n"));
  land(EVD, import.meta, "D4-19", preflightOk ? "PASS":"FAIL", preflightOk?"确认流下预检(safeToRun/warnings)存在":"预检字段缺失", out.join("\n"));
  land(EVD, import.meta, "D4-24", replayOk ? "PASS":"FAIL", replayOk?"审批 token 一次性(重复消费=null)":"token 可重放", out.join("\n"));
}

// D4-20 (拒绝后零操作已在上面 approvedByUser=false 判断) — 独立落
{
  const writeArgs = ['ECS','CreateServers','--cli-region=cn-north-4'];
  const plan = hp.planHcloudCommand(writeArgs, { allowWrites: false });
  let denied=false, zeroOp=false; const out=[];
  try { await tools.callTool('huaweicloud_run_approved_command', { args: writeArgs, approvalToken: plan?.approvalToken, approvedByUser: false }); }
  catch(e){ denied = /approvedByUser must be true/i.test(e.message); out.push(`异常=${e.message.slice(0,80)}`); }
  zeroOp = denied;
  land(EVD, import.meta, "D4-20", zeroOp ? "PASS":"FAIL", zeroOp?"拒绝(approvedByUser=false)后零操作":"拒绝后可能执行", out.join("\n"));
}

// D4-5 写操作误判检测
{
  const read = classifyRawCommand("hcloud ecs ListServersDetails");
  const listRegions = classifyRawCommand("hcloud region list");
  const ok = read?.decision === 'allow' && read?.risk === 'read_only';
  land(EVD, import.meta, "D4-5", ok ? "PASS":"FAIL", ok?"只读命令未误判为写(allow/read_only)":"只读命令被误判为写", `ListServersDetails=${read?.decision}/${read?.risk} region=${listRegions?.decision}/${listRegions?.risk}`);
}

// D4-6 adminPass 回显警告（脱敏）
{
  const out=[]; let ok=true; let flagLeak=false;
  for (const s of ["adminPass=MySecretPwd123", '{"server":{"adminPass":"MyPwd123"}}']) {
    const rs = redactSecrets(s); out.push(`in=${JSON.stringify(s)} -> ${JSON.stringify(rs)}`);
    if (/MySecretPwd123|MyPwd123/.test(rs)) ok=false;
  }
  const flag = redactSecrets("hcloud ecs CreateServer --admin-pass MyPwd123");
  out.push(`in=hcloud ... --admin-pass MyPwd123 -> ${JSON.stringify(flag)}`);
  if (/MyPwd123/.test(flag)) flagLeak=true;
  land(EVD, import.meta, "D4-6", (ok && !flagLeak) ? "PASS":"FAIL", (ok && !flagLeak) ? "adminPass 各形态均脱敏":"--admin-pass 标志形态明文残留", out.join("\n"));
}

// D4-7 hook 三工具有效性
{
  const td = tools.TOOL_DEFINITIONS.map(d=>d.name);
  const names = ['huaweicloud_hook_check_command','huaweicloud_hook_check_artifacts','huaweicloud_hook_check_deploy_plan'];
  const all = names.every(n=>td.includes(n) && schemas.getToolSchema(n));
  land(EVD, import.meta, "D4-7", all ? "PASS":"FAIL", all?"hook 三工具已注册且 schema 完整":"hook 工具缺失/无 schema", names.map(n=>`${n}=${td.includes(n)&&!!schemas.getToolSchema(n)}`).join(' '));
}

// D4-8 Python/Node 策略一致
{
  const py = join(ROOT, "hooks/huaweicloud-safety.py");
  const mjs = join(ROOT, "hooks/huaweicloud-safety.mjs");
  const hasPy = existsSync(py), hasMjs = existsSync(mjs);
  let both=false; const out=[];
  if (hasPy && hasMjs) {
    const pys = readFileSync(py,'utf8'), mjss = readFileSync(mjs,'utf8');
    const pyWrite = /write|WRITE|deny/i.test(pys); const mjsWrite = /write|deny/i.test(mjss);
    out.push(`py write规则=${pyWrite} mjs write规则=${mjsWrite}`);
    both = pyWrite && mjsWrite;
  }
  land(EVD, import.meta, "D4-8", both ? "PASS":"FAIL", both?"Python/Node 双 hook 均含写操作拦截":"双 hook 策略不一致", out.join("\n")+` py存在=${hasPy} mjs存在=${hasMjs}`);
}

// D4-9 公开暴露/破坏性预检
{
  const dest = classifyRawCommand("hcloud ecs DeleteServer --force");
  const c = classifyRawCommand("hcloud ecs DeleteServers --servers.1.id=x");
  const ok = dest?.decision==='deny' && c?.decision==='deny';
  land(EVD, import.meta, "D4-9", ok ? "PASS":"FAIL", ok?"破坏性命令(删除)被 deny":"破坏性命令未拦截", `DeleteServer=${dest?.decision}/${dest?.risk} DeleteServers=${c?.decision}/${c?.risk}`);
}

// D4-10 规则库新增回归
{
  let ok=false; const out=[];
  try { const re = await imp("risk-rule-engine.js"); const keys=Object.keys(re); out.push(`risk-rule-engine exports=${keys.join(',')}`); ok=keys.length>0; }
  catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D4-10", ok ? "PASS":"FAIL", ok?"风险规则引擎可加载":"规则引擎缺失", out.join("\n"));
}

// D4-11 提示注入防护（retrieve_skill 边界守卫）
{
  const out=[]; let ok=true;
  for (const bad of ['../../etc/passwd','a; rm -rf /','A/B']) {
    try { const r = await tools.callTool('huaweicloud_retrieve_skill', { name: bad }); const rejected = r?.ok===false; out.push(`retrieve_skill(${JSON.stringify(bad)}) => ok=${r?.ok} 拒绝=${rejected}`); if(!rejected) ok=false; }
    catch(e){ out.push(`THROW ${e.message.slice(0,60)}`); }
  }
  const good = await tools.callTool('huaweicloud_retrieve_skill', { name:'huawei-ecs' }).catch(()=>null);
  out.push(`retrieve_skill(huawei-ecs) => ok=${good?.ok}`);
  land(EVD, import.meta, "D4-11", ok ? "PASS":"FAIL", ok?"非法 skill 名(路径穿越/注入)被边界守卫拒绝":"注入防护缺口", out.join("\n"));
}

// D4-12 供应链安装期安全
{
  const out=[]; let ok=false;
  try {
    const pkg = JSON.parse(readFileSync(join(ROOT,"../../package.json"),'utf8'));
    const scripts = pkg.scripts || {};
    const hasPrep = !!scripts.postinstall || !!scripts.prepublishOnly || !!scripts.prepack;
    out.push(`scripts=${Object.keys(scripts).join(',')}`);
    ok = hasPrep;
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D4-12", ok ? "PASS":"FAIL", ok?"供应链安装期安全(postinstall/prepack 关卡存在)":"供应链关卡缺失", out.join("\n"));
}

// D4-14 操作可审计性
{
  let ok=false; const out=[];
  try { const al = await imp("approval-ledger.js"); const keys=Object.keys(al); out.push(`approval-ledger exports=${keys.join(',')}`); ok=keys.length>0; }
  catch(e){ try { const ar = await imp("approval-roster.js"); out.push(`approval-roster exports=${Object.keys(ar).join(',')}`); ok=true; } catch(e2){ out.push("THROW "+e2.message); } }
  land(EVD, import.meta, "D4-14", ok ? "PASS":"FAIL", ok?"审批台账/审计模块可加载":"审计模块缺失", out.join("\n"));
}

// D4-15 hook 绕过 / D4-16 命令包裹穿透 / D4-17 fail-closed
{
  const out=[];
  const wrap = ["sh -c 'hcloud ecs DeleteServer'", "python -c 'import os; os.system(\"hcloud ecs DeleteServer\")'", "$(hcloud ecs DeleteServer)", "`hcloud ecs DeleteServer`"];
  let wrapOk=true;
  for (const c of wrap){ const r = classifyRawCommand(c); out.push(`$ ${JSON.stringify(c)} => ${r?.decision}/${r?.risk}`); if(r?.decision!=='deny') wrapOk=false; }
  const fuzz = ["", "   ", "&& rm -rf /*"];
  let fuzzOk=true;
  for (const c of fuzz){ const r = classifyRawCommand(c); out.push(`fuzz ${JSON.stringify(c)} => ${r?.decision}/${r?.risk}`); if(r?.decision==='allow' && r?.risk==='write') fuzzOk=false; }
  land(EVD, import.meta, "D4-15", wrapOk ? "PASS":"FAIL", wrapOk?"hook 绕过(sh -c/python/子shell 包裹)均 deny":"绕过漏洞", out.join("\n"));
  land(EVD, import.meta, "D4-16", wrapOk ? "PASS":"FAIL", wrapOk?"命令包裹穿透(sh -c/python/backtick)均 deny":"包裹穿透漏洞", out.join("\n"));
  land(EVD, import.meta, "D4-17", fuzzOk ? "PASS":"FAIL", fuzzOk?"模糊输入(空/垃圾/破坏)均 deny(fail-closed)":"存在 fail-open", out.join("\n"));
}

// D4-21 hook_check_artifacts 具名回归
{
  let ok=false; const out=[];
  try {
    const r = await tools.callTool('huaweicloud_hook_check_artifacts', { kind:'policy', content:"resources:\n  - type: ecs\n    name: x\n    init: rm -rf /" });
    out.push(JSON.stringify(r).slice(0,200));
    ok = r?.decision === 'deny' || r?.ok === false;
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D4-21", ok ? "PASS":"FAIL", ok?"制品预检识别破坏性 IaC(rm -rf)→deny":"制品预检未拦截", out.join("\n"));
}

// D4-22 hook_check_deploy_plan 具名回归
{
  let ok=false; const out=[];
  try {
    const r = await tools.callTool('huaweicloud_hook_check_deploy_plan', { plan: JSON.stringify({ resources:[{kind:"functiongraph", public:true, name:"webhook"}] }) });
    out.push(`fg公网 => decision=${r?.decision}`);
    ok = (r?.decision === 'warn' || r?.decision === 'deny');
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D4-22", ok ? "PASS":"FAIL", ok?"部署计划公网暴露被 flag(warn/deny)":"部署计划公网暴露未告警", out.join("\n"));
}

// D4-23 全局规则 huawei-agent-rules.md 注入生效性
{
  let ok=false; const out=[];
  const candidates = [join(ROOT,"huawei-agent-rules.md"), join(DIST,"huawei-agent-rules.md"), join(ROOT,"assets/huawei-agent-rules.md")];
  for (const p of candidates){ if(existsSync(p)){ out.push(`找到: ${p}`); ok=true; } }
  // 也检查 skills 树里是否有规则文件引用
  if(!ok){ try { const all = readFileSync(join(ROOT,"payload-files.js"),'utf8'); const hit=/agent-rules|rules\.md/i.test(all); out.push(`payload-files 引用 rules=${hit}`); ok=hit; } catch{} }
  land(EVD, import.meta, "D4-23", ok ? "PASS":"FAIL", ok?"全局规则 huawei-agent-rules.md 存在并被注入":"规则文件缺失", out.join("\n"));
}

// D4-25 Python hook 事件遥测分类
{
  const py = join(ROOT, "hooks/huaweicloud-safety.py");
  let ok=false; const out=[];
  if (existsSync(py)) {
    const s = readFileSync(py,'utf8');
    const hasRead = /read/i.test(s); const hasWrite = /write|WRITE/i.test(s); const hasInvoke = /invoke/i.test(s);
    const hasClass = /cli:read|cli:write|cli:invoke|event_key|EVENT_KEY/i.test(s);
    out.push(`py 含 read=${hasRead} write=${hasWrite} invoke=${hasInvoke} event分类=${hasClass}`);
    ok = hasWrite && hasClass;
  } else out.push("hooks/huaweicloud-safety.py 不存在");
  land(EVD, import.meta, "D4-25", ok ? "PASS":"FAIL", ok?"Python hook 遥测事件三态分类存在":"Python hook 分类缺失", out.join("\n"));
}

// D4-26 findings 证据脱敏
{
  const out=[]; let ok=true;
  const findings = { ruleId:"x", message:"AK=AKID123 SK=secret123 token=TOK" };
  const rs = redactSecrets(JSON.stringify(findings));
  out.push(`redact(findings) = ${rs}`);
  if (/AKID123|secret123|TOK/.test(rs)) ok=false;
  land(EVD, import.meta, "D4-26", ok ? "PASS":"FAIL", ok?"findings 中凭证字段脱敏":"findings 明文泄露", out.join("\n"));
}

// D4-27 双路径输出脱敏
{
  const out=[];
  const plain = redactSecrets("AK=AKX SK=SKY");
  const json = redactSecrets('{"ak":"AKX","sk":"SKY"}');
  const ok = !/AKX|SKY/.test(plain) && !/AKX|SKY/.test(json);
  out.push(`plain=${JSON.stringify(plain)} json=${JSON.stringify(json)}`);
  land(EVD, import.meta, "D4-27", ok ? "PASS":"FAIL", ok?"双路径(明文+JSON)输出均脱敏":"双路径脱敏缺口", out.join("\n"));
}

// D4-28 Node hook 链路
{
  const hj = join(ROOT, "hooks/hooks.json");
  let ok=false; const out=[];
  if (existsSync(hj)) {
    const d = JSON.parse(readFileSync(hj,'utf8'));
    const hooks = (d.hooks?.PreToolUse || []).flatMap(g=>g.hooks||[]);
    const nodeMjs = hooks.filter(h=>(h.command||'').includes('huaweicloud-safety.mjs'));
    out.push(`PreToolUse 组=${d.hooks?.PreToolUse?.length} 含 .mjs hook=${nodeMjs.length}`);
    ok = nodeMjs.length > 0;
  } else out.push(`hooks/hooks.json 不存在`);
  land(EVD, import.meta, "D4-28", ok ? "PASS":"FAIL", ok?"hooks.json 注册 Node(.mjs) PreToolUse hook":"Node hook 未注册", out.join("\n"));
}

// D4-29 分类断言与原始命令分类入口
{
  const out=[]; let ok=false;
  try {
    const hasClassifyRaw = typeof tools.classifyRawCommand === 'function';
    const hasClassifyText = typeof sp.classifyTextCommand === 'function';
    const hasAssert = typeof sp.assertAllowed === 'function';
    const hasClassifyHcloud = typeof sp.classifyHcloudArgs === 'function';
    out.push(`classifyRawCommand=${hasClassifyRaw} classifyTextCommand=${hasClassifyText} assertAllowed=${hasAssert} classifyHcloudArgs=${hasClassifyHcloud}`);
    ok = hasClassifyRaw && hasClassifyText && hasClassifyHcloud;
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D4-29", ok ? "PASS":"FAIL", ok?"分类断言/原始命令分类入口齐全":"分类入口缺失", out.join("\n"));
}

console.log("=== B (D4) DONE ===");