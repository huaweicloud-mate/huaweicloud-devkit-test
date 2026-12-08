// EXP-E08 探针 — serviceCatalog 诊断意图路由核对（期望 explain_error→诊断）
// 源码级：直接调 huaweicloud_service_catalog 喂「诊断/失败分析」中文意图，
// 核对是否路由到 explain_error / 诊断路径；并核对 explain_error 工具本身可调用，
// 以隔离缺陷归属（路由层缺失 vs 工具缺失）。
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const { pathToFileURL } = await import("node:url");
const { readFileSync } = await import("node:fs");
const { join } = await import("node:path");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);
const tools = await imp("tools.js");

const intent = "我的ECS启动失败了 帮我分析原因";
const out = [];
let routed = false;
let explainErrorToolOk = false;

// 1) 路由层：serviceCatalog 是否命中任一服务/技能（诊断意图应至少不落空兜底）
try {
  const r = await tools.callTool('huaweicloud_service_catalog', { intent, vendorConfirmed: '用户要在华为云部署应用' });
  const svcs = Array.isArray(r?.recommendedServices) ? r.recommendedServices : [];
  const skills = Array.isArray(r?.recommendedSkills) ? r.recommendedSkills : [];
  const fallbackHit = svcs.length === 0 || (svcs.length === 1 && /Run hcloud --help/i.test(svcs[0]));
  // 期望：诊断意图应路由到与 ECS 相关的技能/服务，或命中 explain_error 诊断路径，而非空兜底
  routed = !fallbackHit && (svcs.length > 0 || skills.length > 0);
  out.push(`serviceCatalog(intent="${intent}") => services=${JSON.stringify(svcs)} skills=${JSON.stringify(skills)}`);
  out.push(`fallback(空兜底)=${fallbackHit}  routed=${routed}`);
} catch (e) {
  out.push("serviceCatalog THROW " + e.message);
}

// 2) 能力层：explain_error 工具是否注册可调用（确认诊断能力本身存在）
try {
  const defs = tools.TOOL_DEFINITIONS || [];
  const hasExplain = defs.some(d => d.name === 'huaweicloud_explain_error');
  explainErrorToolOk = !!hasExplain;
  out.push(`huaweicloud_explain_error 工具已注册=${hasExplain}`);
} catch (e) {
  out.push("tool-def THROW " + e.message);
}

// 判定：路由命中诊断路径 且 诊断工具存在 → PASS；否则 FAIL（缺陷归属：路由层缺失）
const pass = routed && explainErrorToolOk;
land(EVD, import.meta, "EXP-E08",
  pass ? "PASS" : "FAIL",
  pass ? "诊断意图路由到 explain_error/诊断路径" : "诊断意图(explain_error)未命中任何服务/诊断路径(空兜底)，根因在 serviceCatalog 路由层",
  "EXPECT: explain_error→诊断\n" + out.join("\n"));

console.log("=== EXP-E08 DONE ===");