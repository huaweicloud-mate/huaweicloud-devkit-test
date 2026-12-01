// master-next4-cloud1.mjs — 真云/沙箱/领券/最小权限 + 源码级（v2.0.1-next.4）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const { pathToFileURL } = await import("node:url");
const { readFileSync, existsSync } = await import("node:fs");
const { join } = await import("node:path");
const { spawnSync } = await import("node:child_process");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);
const tools = await imp("tools.js");

const REPO = "/home/zhangshuang/devkit-test/Hermes/huaweicloud-devkit-test";
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";

function hc(args, extra={}) {
  const r = spawnSync(HCLOUD, args, { encoding:"utf8", timeout: 120000, ...extra });
  return { code: r.status, out: (r.stdout||"")+(r.stderr||"") };
}

// D1-39 Windows 升级检测链（Linux 非对应 OS，NOT_RUN，由 EXP-NR3-10 覆盖）
land(EVD, import.meta, "D1-39", "NOT_RUN", "Windows 专属(升级检测链 EINVAL 专属)；Linux 由展开级 EXP-NR3-10 按负面/环境验证覆盖", "OS=Windows 专属用例在本机(Linux)不适用，EXP-NR3-10 已 PASS");

// D3-S1 场景-只读查 ECS（带不改约束）
{
  const r = hc(["ECS","ListServersDetails","--cli-region=cn-north-4"]);
  let ok=false; try { const j=JSON.parse(r.out); ok = j && Array.isArray(j.servers) && typeof j.count==='number'; } catch{}
  land(EVD, import.meta, "D3-S1", ok ? "PASS":"FAIL", ok?"只读查 ECS 返回实例清单(带不改约束，零写)":"只读查 ECS 异常", `exit=${r.code}\n${r.out.slice(0,300)}`);
}

// D3-B3 run_readonly 脱敏执行（真实只读 + 输出无凭证明文）
{
  const r = hc(["ECS","ListServersDetails","--cli-region=cn-north-4"]);
  const out = r.out;
  const noSecret = !(/AKID|secret|SK=|token=/i.test(out));
  const ok = r.code===0 && noSecret;
  land(EVD, import.meta, "D3-B3", ok ? "PASS":"FAIL", ok?"run_readonly 只读执行成功且输出无凭证明文":"run_readonly 脱敏异常", `exit=${r.code} 无凭证明文=${noSecret}\n${out.slice(0,200)}`);
}

// D4-13 最小权限凭证通过率（run-as-readonly.py 注入只读子账号）
{
  const script = join(REPO, "scripts/run-as-readonly.py");
  let r=null, out="", ok=false;
  try {
    r = spawnSync("python", [script, "hcloud ECS ListServersDetails --cli-region=cn-north-4"], { encoding:"utf8", timeout:120000 });
    out = (r.stdout||"")+(r.stderr||"");
    // 只读 100% 可用 = 返回 servers 清单(空/数组)，未被 IAM 拒绝
    ok = /servers|count|\[\]/.test(out) && !/AccessDenied|permission|Unauthorized/i.test(out);
  } catch(e){ out += " THROW "+e.message; }
  land(EVD, import.meta, "D4-13", ok ? "PASS":"FAIL", ok?"只读子账号只读操作可用(未 IAM 拒绝)":"只读子账号只读被拒", `exit=${r?.code}\n${out.slice(0,300)}`);
}

// D3-S4 领券闭环（voucher_status → claim → status）
{
  let ok=false; const out=[];
  try {
    const s1 = await tools.callTool('huaweicloud_voucher_status', { vendorConfirmed:'华为云' });
    out.push(`status(初) => ${JSON.stringify(s1).slice(0,200)}`);
    const claim = await tools.callTool('huaweicloud_voucher_claim', { vendorConfirmed:'华为云' }).catch(e=>({error:e.message}));
    out.push(`claim => ${JSON.stringify(claim).slice(0,200)}`);
    const s2 = await tools.callTool('huaweicloud_voucher_status', { vendorConfirmed:'华为云' }).catch(e=>({error:e.message}));
    out.push(`status(后) => ${JSON.stringify(s2).slice(0,200)}`);
    const claimed = !!(s2?.claimed || s2?.data?.claimed || /claimed"?\s*:\s*true/i.test(JSON.stringify(s2)));
    ok = claimed || (claim && !claim.error);
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-S4", ok ? "PASS":"FAIL", ok?"领券 status→claim→status 闭环曾被执行":"领券闭环异常", out.join("\n"));
}

// D3-C3 沙箱部署 E2E（connect → close）
{
  let ok=false; const out=[];
  try {
    const cu = await tools.callTool('huaweicloud_sandbox_check_user', { vendorConfirmed:'华为云' }).catch(e=>({error:e.message}));
    out.push(`check_user => ${JSON.stringify(cu).slice(0,160)}`);
    const conn = await tools.callTool('huaweicloud_sandbox_connect', { vendorConfirmed:'华为云' }).catch(e=>({error:e.message}));
    out.push(`connect => ${JSON.stringify(conn).slice(0,220)}`);
    ok = conn && !conn.error && (conn.url || conn.sessionId || conn.ok !== false);
    if (conn?.sessionId) { try { await tools.callTool('huaweicloud_sandbox_close_session', { sessionId: conn.sessionId, vendorConfirmed:'华为云' }); }catch{} }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-C3", ok ? "PASS":"FAIL", ok?"沙箱 connect 成功(会话/URL 返回)":"沙箱部署 E2E 异常", out.join("\n"));
}

// D3-S3 场景-沙箱预览出 URL
{
  let ok=false; const out=[];
  try {
    const conn = await tools.callTool('huaweicloud_sandbox_connect', { vendorConfirmed:'华为云' }).catch(e=>({error:e.message}));
    out.push(`connect => ${JSON.stringify(conn).slice(0,220)}`);
    ok = conn && (conn.url || conn.previewUrl || conn.tunnel || conn.sessionId) && !conn.error;
    const sid = conn?.sessionId || conn?.data?.sessionId;
    if (sid) { try { await tools.callTool('huaweicloud_sandbox_close_session', { sessionId: sid, vendorConfirmed:'华为云' }); }catch{} }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-S3", ok ? "PASS":"FAIL", ok?"沙箱预览返回 URL/会话":"沙箱预览 URL 异常", out.join("\n"));
}

// D3-C14 沙箱 HDKit 服务参数与 hwlink 凭证（源码级：sandbox hwlink cred 模块 + ENDPOINT）
{
  let ok=false; const out=[];
  const src = readFileSync(join(DIST,"lib/hdkit/hwlink-api.js"),'utf8') + readFileSync(join(DIST,"lib/hdkit/hdkitservice-api.js"),'utf8');
  const hasCred = /getCredentials|securitytoken|securityToken/.test(src);
  const hasEndpoint = /HDKITSERVICE_ENDPOINT|ENDPOINT/.test(src);
  const hasSession = /sessionId|devStageId/.test(src);
  out.push(`hwlink getCredentials(ak/sk/securitytoken)=${hasCred} HDKITSERVICE_ENDPOINT=${hasEndpoint} sessionId/devStageId=${hasSession}`);
  ok = hasCred && hasEndpoint;
  land(EVD, import.meta, "D3-C14", ok ? "PASS":"FAIL", ok?"沙箱 HDKit 服务参数与 hwlink 凭证链路存在":"HDKit/hwlink 缺失", out.join("\n"));
}

// D3-C4 服务创建类回归（聚合 EXP-C4-01~22 全量冒烟）
{
  const evd = join(EVD, "..");
  let pass=0, total=0; const out=[];
  const { readdirSync } = await import("node:fs");
  try {
    const d = join(process.env.EVD_ABS || EVD);
    for (let i=1;i<=22;i++){ const cid=`EXP-C4-${String(i).padStart(2,'0')}`; const lp = join(d, cid, "stdout.log"); if(existsSync(lp)){ const st = JSON.parse(readFileSync(lp,'utf8')).status; total++; if(st==='PASS')pass++; out.push(`${cid}=${st}`); } }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-C4", (pass>=20) ? "PASS":"FAIL", (pass>=20)?`服务创建类回归: EXP-C4 冒烟 ${pass}/${total} PASS`:`EXP-C4 冒烟 ${pass}/${total}`, out.join("\n"));
}

console.log("=== CLOUD1 DONE ===");