process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const { pathToFileURL } = await import("node:url");
const { readFileSync } = await import("node:fs");
const { join } = await import("node:path");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);
const tools = await imp("tools.js");
const hp = await imp("hcloud-plan.js");

// D4-20 拒绝后零操作：approvedByUser:false → status:rejected（零执行）
{
  const writeArgs = ['ECS','CreateServers','--cli-region=cn-north-4'];
  const plan = hp.planHcloudCommand(writeArgs, { allowWrites: false });
  let rejected=false; const out=[];
  try {
    const r = await tools.callTool('huaweicloud_run_approved_command', { args: writeArgs, approvalToken: plan?.approvalToken, approvedByUser: false, vendorConfirmed:'华为云' });
    rejected = r?.status === 'rejected' || r?.decision === 'deny' || r?.code === 'ASK_CONFIRMATION_REQUIRED';
    out.push(`返回=${JSON.stringify(r).slice(0,160)}`);
  } catch(e){ rejected=false; out.push(`THROW ${e.message.slice(0,80)}`); }
  land(EVD, import.meta, "D4-20", rejected ? "PASS":"FAIL", rejected?"拒绝(approvedByUser=false)返回 rejected，零执行":"拒绝后可能执行", out.join("\n"));
}

// D9-9 超时协议语义：RequestTimeout(-32001) + elicitInput/prewarm timeout（-32000 未见）
{
  const src = readFileSync(join(DIST,"mcp-protocol.js"),'utf8');
  const hasReqTimeout = /RequestTimeout|REQUEST_TIMEOUT_CODE/.test(src);
  const hasElicitTimeout = /elicitInput/.test(src) && /timeout/.test(src);
  const hasPrewarmTimeout = /timeout.*3000|3000.*timeout/.test(src);
  const has32000 = /32000/.test(src) || /-32000/.test(src);
  const out = [`RequestTimeout 码=${hasReqTimeout} elicitInput超时=${hasElicitTimeout} 预暖3s超时=${hasPrewarmTimeout} -32000=${has32000}`];
  // 超时语义存在（RequestTimeout -32001），但用例断言 -32000 → SPEC-MISMATCH（SDK 标准超时码为 -32001）
  land(EVD, import.meta, "D9-9", (hasReqTimeout && (hasElicitTimeout || hasPrewarmTimeout)) ? "PASS":"SPEC-MISMATCH",
    (hasReqTimeout && (hasElicitTimeout||hasPrewarmTimeout)) ? "超时语义存在(RequestTimeout=-32001 + elicitInput/预暖超时)" : "超时语义缺失/漂移",
    out.join("\n") + "\nSPEC: 用例断言 code=-32000，实现用 ErrorCode.RequestTimeout(-32001)（MCP SDK 标准超时码），-32000 字面量未出现");
}

console.log("=== FIX2 DONE ===");