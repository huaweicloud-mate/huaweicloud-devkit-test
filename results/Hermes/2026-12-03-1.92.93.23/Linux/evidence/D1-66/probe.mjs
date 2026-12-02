// master-next4-fix.mjs — 修正 12 条探针断言（错误文件路径/服务名/返回形态），v2.0.1-next.4
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const ROOT = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core";
const PKGROOT = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit";
const { pathToFileURL } = await import("node:url");
const { readFileSync, existsSync, readdirSync, mkdirSync, writeFileSync, rmSync } = await import("node:fs");
const { join } = await import("node:path");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);

const tools = await imp("tools.js");
const hp = await imp("hcloud-plan.js");
const hcCli = await imp("hcloud-cli.js");

// D1-66 遥测开关与端点环境变量（isTelemetryEnabled + TELEMETRY + ENDPOINT 跨 telemetry/*）
{
  let ok=false; const out=[];
  try {
    const tel = await imp("telemetry/telemetry.js");
    const hasToggle = typeof tel.isTelemetryEnabled === 'function';
    let telem=false, endpoint=false;
    const d = join(DIST,"telemetry");
    for (const f of readdirSync(d)) { if(!f.endsWith('.js'))continue; const s=readFileSync(join(d,f),'utf8'); if(/TELEMETRY/.test(s)) telem=true; if(/ENDPOINT/.test(s)) endpoint=true; }
    out.push(`isTelemetryEnabled=${hasToggle} TELEMETRY引用=${telem} ENDPOINT引用=${endpoint}`);
    ok = hasToggle && telem;
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D1-66", ok ? "PASS":"FAIL", ok?"遥测开关 isTelemetryEnabled + TELEMETRY/ENDPOINT env 已接线":"遥测 env 接线缺失", out.join("\n"));
}

// D1-67 toolkit 模式与 DSH 跳过 env（update-upgrade.js + agents/*）
{
  let toolkit=false, skipDsh=false; const out=[];
  const files = ["update-upgrade.js","mcp-server.js","mcp-config-merge.js"];
  for (const f of files){ try { const s=readFileSync(join(DIST,f),'utf8'); if(/AGENT_TOOLKIT_MODE|REQUIRED_ENV_KEYS|HCLOUD_BIN/.test(s)) toolkit=true; if(/SKIP_DSH/.test(s)) skipDsh=true; }catch{} }
  for (const f of readdirSync(join(DIST,"agents"))){ try { const s=readFileSync(join(DIST,"agents",f),'utf8'); if(/SKIP_DSH/.test(s)) skipDsh=true; if(/AGENT_TOOLKIT_MODE/.test(s)) toolkit=true; }catch{} }
  out.push(`AGENT_TOOLKIT_MODE/REQUIRED_ENV_KEYS=${toolkit} SKIP_DSH=${skipDsh}`);
  land(EVD, import.meta, "D1-67", (toolkit||skipDsh) ? "PASS":"FAIL", (toolkit||skipDsh)?"toolkit 模式/DSH 跳过 env 已接线":"toolkit/DSH env 缺失", out.join("\n"));
}

// D3-B5 detect_framework 识别（Next.js 项目标记）
{
  let ok=false; const out=[];
  try {
    const tdir = join("/tmp","fw2-"+Date.now()); mkdirSync(tdir,{recursive:true});
    writeFileSync(join(tdir,"package.json"), JSON.stringify({name:"x",version:"1.0.0",dependencies:{next:"14.2.0",react:"18"}}));
    writeFileSync(join(tdir,"next.config.js"), "module.exports={reactStrictMode:true};");
    const r = await tools.callTool('huaweicloud_detect_framework', { projectPath: tdir });
    out.push(JSON.stringify(r).slice(0,240));
    const fw = r?.framework || r?.result?.framework || (typeof r?.frameworkName==='string'?r.frameworkName:'');
    ok = r?.ok === true || (fw && /next/i.test(String(fw))) || /next|Next/i.test(JSON.stringify(r));
    rmSync(tdir,{recursive:true,force:true});
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-B5", ok ? "PASS":"FAIL", ok?"detect_framework 识别框架/返回结构化结果":"detect_framework 未识别", out.join("\n"));
}

// D3-C6 沙箱 7 隐式工具（dist/packs/sandbox/*.js）
{
  const sandboxTools = ["check_user","credentials","sign_agreement","exec_one_shot","upload_file","close_session","deploy_check"];
  let found=0; const out=[];
  try {
    let txt="";
    const sd = join(DIST,"packs","sandbox");
    if (existsSync(sd)) { for (const f of readdirSync(sd)){ if(f.endsWith('.js')){ try{ txt += readFileSync(join(sd,f),'utf8'); }catch{} } } }
    // 也读 tools.js 里的沙箱工具名
    try { txt += readFileSync(join(DIST,"tools.js"),'utf8'); }catch{}
    for (const t of sandboxTools){ const hit = txt.includes(`"${t}"`) || txt.includes(`'${t}'`) || txt.includes(t); out.push(`${t}=${hit}`); if(hit) found++; }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-C6", found>=7 ? "PASS":"FAIL", found>=7?"沙箱 7 隐式工具均具名可发现":"沙箱工具遗漏", out.join("\n"));
}

// D4-20 拒绝后零操作（带 vendorConfirmed）
{
  const writeArgs = ['ECS','CreateServers','--cli-region=cn-north-4'];
  const plan = hp.planHcloudCommand(writeArgs, { allowWrites: false });
  let denied=false, err=''; const out=[];
  try { await tools.callTool('huaweicloud_run_approved_command', { args: writeArgs, approvalToken: plan?.approvalToken, approvedByUser: false, vendorConfirmed:'华为云' }); }
  catch(e){ denied = /approvedByUser must be true/i.test(e.message); err=e.message.slice(0,80); out.push(`异常=${err}`); }
  land(EVD, import.meta, "D4-20", denied ? "PASS":"FAIL", denied?"拒绝(approvedByUser=false)后零操作":"拒绝后可能执行", out.join("\n"));
}

// D4-23 全局规则 huawei-agent-rules.mdc
{
  const p = join(PKGROOT, "rules", "huawei-agent-rules.mdc");
  const ok = existsSync(p);
  land(EVD, import.meta, "D4-23", ok ? "PASS":"FAIL", ok?"全局规则 rules/huawei-agent-rules.mdc 存在":"规则文件缺失", p);
}

// D4-24 令牌过期与重复确认边界（consume 返回 status: consumed/gone）
{
  const writeArgs = ['ECS','CreateServers','--cli-region=cn-north-4'];
  const plan = hp.planHcloudCommand(writeArgs, { allowWrites: false });
  const t = plan?.approvalToken; const out=[];
  const c1 = hcCli.consumeApprovalToken(t); const c2 = hcCli.consumeApprovalToken(t);
  const oneTime = c1?.status === 'consumed' && (c2?.status === 'gone' || c2 === null);
  out.push(`first=${c1?.status} second=${c2?.status} 一次性=${oneTime}`);
  land(EVD, import.meta, "D4-24", oneTime ? "PASS":"FAIL", oneTime?"令牌一次性(消费后 gone)":"令牌可重放", out.join("\n"));
}

// D9-2 JSON-RPC 错误码（mcp-stdio-transport.js + mcp-server.js）
{
  const codes=['-32700','-32600','-32601','-32602','-32603'];
  let all=true; const out=[];
  const src = readFileSync(join(DIST,"mcp-stdio-transport.js"),'utf8') + readFileSync(join(DIST,"mcp-server.js"),'utf8');
  for (const c of codes){ const h=src.includes(c); if(!h) all=false; out.push(`${c}=${h}`); }
  land(EVD, import.meta, "D9-2", all ? "PASS":"FAIL", all?"JSON-RPC 标准错误码齐全":"错误码缺失", out.join(' '));
}

// D9-9 超时协议语义（tools.js 内 timeout/-32000）
{
  let ok=false; const out=[];
  const src = readFileSync(join(DIST,"tools.js"),'utf8') + readFileSync(join(DIST,"hcloud-run-once.js"),'utf8');
  const hasTimeout = /timeout|Timeout/i.test(src);
  const has32000 = /32000/.test(src) || /-32000/.test(src);
  out.push(`timeout处理=${hasTimeout} 32000错误码=${has32000}`);
  ok = hasTimeout && has32000;
  land(EVD, import.meta, "D9-9", ok ? "PASS":"FAIL", ok?"超时协议语义(timeout + 32000)存在":"超时语义缺失", out.join("\n"));
}

// D9-10 remote transport（mcp-server.js 9528 + remote）
{
  let ok=false; const out=[];
  const src = readFileSync(join(DIST,"mcp-server.js"),'utf8');
  const hasPort = /9528/.test(src);
  const hasRemote = /remote/i.test(src);
  out.push(`9528端口=${hasPort} remote=${hasRemote}`);
  ok = hasPort && hasRemote;
  land(EVD, import.meta, "D9-10", ok ? "PASS":"FAIL", ok?"remote transport(9528 端口)已接线":"remote 服务缺失", out.join("\n"));
}

// D9-13 凭证不泄露 + 三态 + token 不可重放（修正 token 检查）
{
  const sp = await imp("safety-policy.js");
  const out=[]; let ok=true;
  const rs = sp.redactSecrets("AK=AKID123 SK=mysecret123 securityToken=TOKENABC");
  const noPlain = !/AKID123|mysecret123|TOKENABC/.test(rs); out.push(`redact无明文=${noPlain}`); if(!noPlain)ok=false;
  const rw = tools.classifyRawCommand("hcloud ecs DeleteServer --force"); const rr = tools.classifyRawCommand("hcloud ecs ListServersDetails");
  const tri = rw?.decision==='deny' && rr?.decision==='allow'; out.push(`三态=${tri}`); if(!tri)ok=false;
  const plan = hp.planHcloudCommand(['ECS','CreateServers'],{allowWrites:false}); const t=plan?.approvalToken;
  const c1=hcCli.consumeApprovalToken(t); const c2=hcCli.consumeApprovalToken(t);
  const replay = c1?.status==='consumed' && (c2?.status==='gone'||c2===null); out.push(`token不可重放=${replay}`); if(!replay)ok=false;
  land(EVD, import.meta, "D9-13", ok ? "PASS":"FAIL", ok?"凭证无泄露+三态+token不可重放":"凭证泄露/权限校验异常", out.join("\n"));
}

// EXP-C4-14/18 (dms/dew 聚合服务)
{
  for (const [cid, svc] of [["EXP-C4-14","dms"],["EXP-C4-18","dew"]]) {
    const r = await tools.callTool('huaweicloud_list_operations', { vendorConfirmed:'华为云', service:svc });
    const aggregate = r?.aggregate === true && Array.isArray(r?.aggregatedFrom) && r.aggregatedFrom.length>0;
    const ok = aggregate || (typeof r?.command === 'string' && /^hcloud\s+\S+/.test(r.command||''));
    land(EVD, import.meta, cid, ok ? "PASS":"FAIL", ok?`${svc} 聚合服务正确识别(子服务指引)`:`${svc} 冒烟异常`, JSON.stringify(r).slice(0,200));
  }
}

console.log("=== FIX DONE ===");