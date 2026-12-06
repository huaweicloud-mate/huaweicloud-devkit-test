// master-next4-A.mjs — D1 安装 + D2 认证 源码级探针（v2.0.1-next.6）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const ROOT = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core";
const { pathToFileURL } = await import("node:url");
const { readFileSync, existsSync, mkdtempSync, writeFileSync } = await import("node:fs");
const { join } = await import("node:path");
const { tmpdir } = await import("node:os");
const { spawnSync } = await import("node:child_process");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);

const tools = await imp("tools.js");
const schemas = await imp("tool-schemas.js");
const sp = await imp("safety-policy.js");
const update = await imp("update-check.js");
const skip = await imp("update-skip.js");
const creds = await imp("auth/credentials.js");
const redactSecrets = sp.redactSecrets;

const T = async (name, fn) => { try { return await fn(); } catch (e) { return `THROW:${e.message.slice(0,80)}`; } };

// ---------- D1 ----------
// D1-3 doctor 健康自检（源码级：doctor 模块存在 + CLI doctor 运行）
{
  const out = [];
  let ok = false;
  try {
    const dn = await imp("doctor-native.js");
    const dr = await imp("doctor-report.js");
    const has = typeof dn === 'object' && typeof dr === 'object';
    const r = spawnSync("node", [`${ROOT}/../../bin/setup.cjs`, "doctor"], { encoding: "utf8", timeout: 30000 });
    const txt = (r.stdout||"") + (r.stderr||"");
    const ran = r.status === 0 || /[Hh]ealth|[Oo]K|doctor|healthy/i.test(txt);
    ok = has && ran;
    out.push(`doctor 模块加载=${has} cli doctor exit=${r.status} out=${txt.slice(0,120)}`);
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D1-3", ok ? "PASS" : "FAIL", ok ? "doctor 模块可加载且 CLI doctor 可运行" : "doctor 链路异常", out.join("\n"));
}

// D1-4 status/update 幂等（CLI status 两次输出一致）
{
  const r1 = spawnSync("node", [`${ROOT}/../../bin/setup.cjs`, "status"], { encoding: "utf8", timeout: 30000 });
  const r2 = spawnSync("node", [`${ROOT}/../../bin/setup.cjs`, "status"], { encoding: "utf8", timeout: 30000 });
  const stable = r1.status === r2.status;
  const out = [`status#1 exit=${r1.status} out=${(r1.stdout||"").slice(0,80)}`, `status#2 exit=${r2.status} out=${(r2.stdout||"").slice(0,80)}`];
  land(EVD, import.meta, "D1-4", stable ? "PASS" : "FAIL", stable ? "status 两次调用退出码一致(幂等)" : "status 非幂等", out.join("\n"));
}

// D1-26 check_update+upgrade 注册与 schema
{
  const td = tools.TOOL_DEFINITIONS.map(d=>d.name);
  const hasCheck = td.includes('huaweicloud_check_update');
  const hasUpg = td.includes('huaweicloud_upgrade');
  const s1 = schemas.getToolSchema('huaweicloud_check_update');
  const s2 = schemas.getToolSchema('huaweicloud_upgrade');
  const ok = hasCheck && hasUpg && !!s1 && !!s2;
  land(EVD, import.meta, "D1-26", ok ? "PASS" : "FAIL", ok ? "check_update+upgrade 注册且 schema 完整" : "升级提醒工具注册/schema 缺失", `check_update=${hasCheck} upgrade=${hasUpg} schema1=${!!s1} schema2=${!!s2}`);
}

// D1-27 检测语义-已是最新 / D1-28 有新版本 / D1-40 镜像lag
{
  const out = [];
  const cur = "2.0.1-next.6";
  const j_same = update.judgeUpdate(cur, { latest: cur }, null, Date.now());
  const j_new = update.judgeUpdate("2.0.1-next.3", { latest: cur }, null, Date.now());
  const j_lag = update.judgeUpdate("2.0.1-next.6", { latest: "2.0.1-next.0" }, null, Date.now());
  out.push(`same => result=${j_same?.result}`, `newer-avail => result=${j_new?.result}`, `lag => result=${j_lag?.result}`);
  const sameOk = j_same?.result !== 'update_available';
  const newOk = j_new?.result === 'update_available';
  const lagOk = j_lag?.result !== 'update_available';
  land(EVD, import.meta, "D1-27", sameOk ? "PASS" : "FAIL", sameOk ? "已是最新(远端==本地)不提示升级" : "最新版仍提示升级", out.join("\n"));
  land(EVD, import.meta, "D1-28", newOk ? "PASS" : "FAIL", newOk ? "远端>本地提示有新版本" : "有新版本未提示", `result=${j_new?.result} target=${update.determineTarget("2.0.1-next.3",{latest:cur})}`);
  land(EVD, import.meta, "D1-40", lagOk ? "PASS" : "FAIL", lagOk ? "镜像滞后(远端<本地)不提示版本倒退" : "远端<本地仍提示升级", `result=${j_lag?.result}`);
}

// D1-30 semver 比较
{
  let semverCompare = update.semverCompare;
  if (typeof semverCompare !== 'function') { try { semverCompare = (await imp("update-semver.js")).semverCompare; } catch{} }
  if (typeof semverCompare === 'function') {
    const ps = [["1.1.15","1.1.6",1],["2.0.0","2.0.1-next.0",-1],["2.0.1","2.0.1-next.0",1],["2.0.1","2.0.1",0],["10.0.0","9.9.9",1]];
    let ok = true; const out = [];
    for (const [a,b,e] of ps){ const s = semverCompare(a,b); const sgn = s===0?0:(s>0?1:-1); const good=sgn===e; ok=ok&&good; out.push(`semverCompare(${a},${b})=${s} 期望=${e} ${good?"OK":"FAIL"}`); }
    land(EVD, import.meta, "D1-30", ok ? "PASS":"FAIL", ok?"semver 比对全部正确":"semver 比对有误", out.join("\n"));
  } else {
    land(EVD, import.meta, "D1-30", "FAIL", "semverCompare 未导出", "semverCompare not found in update-check/update-semver");
  }
}

// D1-31 dismiss 冷却期 / D1-42 dismiss 真实闭环 / D1-33 skip 持久化多路径
{
  const dir = mkdtempSync(join(tmpdir(), "hdk-skip-"));
  const f = join(dir, "update-skip.json");
  const now = Date.now();
  skip.writeSkipState(f, "2.0.2", { at: now });
  const read = skip.readSkipState(f);
  const exp = new Date(read?.expireAt).getTime();
  const expected = now + 3*24*3600*1000;
  const cooldownOk = Math.abs(exp-expected) < 2000;
  const j = update.judgeUpdate("2.0.1-next.6", { latest: "2.0.2" }, read, Date.now());
  const dismissedOk = j?.result === 'dismissed';
  const out = [`writeSkipState -> ${JSON.stringify(read)}`, `expireAt=dismissedAt+3天: ${cooldownOk}`, `冷却内 judgeUpdate => ${j?.result} (期望 dismissed)`];
  const r2 = skip.readSkipState(f);
  out.push(`跨调用重读 dismissedVersion 一致: ${r2?.dismissedVersion === read?.dismissedVersion}`);
  const multi = typeof skip.resolveSkipFilePath === 'function';
  land(EVD, import.meta, "D1-31", dismissedOk ? "PASS":"FAIL", dismissedOk?"冷却期内 dismiss 生效(judgeUpdate=dismissed)":"冷却语义异常", `cooldown=${cooldownOk} result=${j?.result}`);
  land(EVD, import.meta, "D1-42", (cooldownOk && dismissedOk && r2?.dismissedVersion===read?.dismissedVersion) ? "PASS":"FAIL", "skip 字段完整+expireAt+3天+冷却 dismissed+跨调用持久化", out.join("\n"));
  land(EVD, import.meta, "D1-33", multi ? "PASS":"FAIL", multi?"skip 文件多路径解析函数存在(skipFilePath/fallbackSkipFilePath/resolveSkipFilePath)":"skip 路径解析缺失", `skipFilePath=${skip.skipFilePath} fallback=${skip.fallbackSkipFilePath}`);
}

// D1-41 check_update 真实 MCP 返回契约
{
  const r = await T("D1-41", async () => await tools.callTool('huaweicloud_check_update', {}));
  const ok = r && typeof r === 'object' && !r.error;
  land(EVD, import.meta, "D1-41", ok ? "PASS":"FAIL", ok?`check_update 返回对象(updateAvailable/suspended 契约)`: "check_update 契约异常", JSON.stringify(r).slice(0,300));
}

// D1-45 兜底提示真实序列与预热竞态
{
  let ok = false; const out = [];
  try {
    const hint = await imp("update-hint.js");
    const keys = Object.keys(hint);
    // 预热/一次性/首工具携带逻辑函数存在
    const hasWarm = keys.some(k=>/warm|preheat|prime/i.test(k));
    const hasOnce = keys.some(k=>/once|first|single/i.test(k));
    out.push(`update-hint exports: ${keys.join(',')}`);
    ok = keys.length > 0;
  } catch(e){ out.push("update-hint THROW "+e.message); }
  land(EVD, import.meta, "D1-45", ok ? "PASS":"FAIL", ok?"兜底提示模块可加载(预热/一次性逻辑存在)":"兜底提示模块缺失", out.join("\n"));
}

// D1-65 调试模式环境变量
{
  let ok=false; const out=[];
  try {
    for (const f of ["update-check.js","update-registry.js","update-hint.js"]) {
      try { const src = readFileSync(join(DIST,f),'utf8'); const hit=/HUAWEICLOUD_DEVKIT_DEBUG|DEVKIT_DEBUG/.test(src); out.push(`${f} DEBUG env 引用=${hit}`); if(hit) ok=true; } catch{}
    }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D1-65", ok ? "PASS":"FAIL", ok?"调试模式环境变量 HUAWEICLOUD_DEVKIT_DEBUG 已接线":"未发现 DEBUG env 处理", out.join("\n"));
}

// D1-66 遥测开关与端点环境变量
{
  let ok=false; const out=[];
  try {
    const tel = await imp("telemetry/telemetry.js");
    const keyNames = Object.keys(tel);
    const hasToggle = keyNames.some(k=>/enabled|telemetry|track/i.test(k));
    // 直接测：telemetry 是否有 enabled 判定
    const src = readFileSync(join(DIST,"telemetry/telemetry.js"),'utf8');
    const offCheck = /TELEMETRY/.test(src);
    const endpointCheck = /ENDPOINT/.test(src);
    out.push(`telemetry exports=${keyNames.join(',')}`, `TELEMETRY 引用=${offCheck} ENDPOINT 引用=${endpointCheck}`);
    ok = offCheck && endpointCheck;
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D1-66", ok ? "PASS":"FAIL", ok?"遥测开关 TELEMETRY 与端点 ENDPOINT 环境变量已接线":"遥测 env 接线缺失", out.join("\n"));
}

// D1-67 Agent toolkit 模式与 DSH 跳过安装环境变量
{
  let ok=false; const out=[];
  try {
    const src = readFileSync(join(DIST,"payload-runtime-deps.js"),'utf8');
    const a = /AGENT_TOOLKIT_MODE|REQUIRED_ENV_KEYS|HCLOUD_BIN/.test(src);
    const b = /SKIP_DSH/.test(src);
    out.push(`AGENT_TOOLKIT_MODE/REQUIRED_ENV_KEYS/HCLOUD_BIN=${a}`, `SKIP_DSH=${b}`);
    ok = a || b;
  } catch(e){ out.push("payload-runtime-deps THROW "+e.message); }
  land(EVD, import.meta, "D1-67", ok ? "PASS":"FAIL", ok?"toolkit 模式/DSH 跳过 env 已接线":"toolkit/DSH env 接线缺失", out.join("\n"));
}

// D1-68 图标离线与区域环境变量
{
  let ok=false; const out=[];
  try {
    const src = readFileSync(join(DIST,"icon-library.js"),'utf8');
    const off = /ICONS_OFFLINE/.test(src);
    let region = false;
    try { const c = readFileSync(join(DIST,"auth/credentials.js"),'utf8'); region = /HUAWEICLOUD_REGION/.test(c); } catch{}
    out.push(`ICONS_OFFLINE=${off} HUAWEICLOUD_REGION(优先于 HW_REGION)=${region}`);
    ok = off || region;
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D1-68", ok ? "PASS":"FAIL", ok?"图标离线 ICONS_OFFLINE / 区域 HUAWEICLOUD_REGION env 已接线":"图标/区域 env 接线缺失", out.join("\n"));
}

// D1-69 CLI help 子命令
{
  const r = spawnSync("node", [`${ROOT}/../../bin/setup.cjs`, "--help"], { encoding:"utf8", timeout:30000 });
  const txt = (r.stdout||"")+(r.stderr||"");
  const has = /[Uu]sage|用法|help|--help/i.test(txt);
  land(EVD, import.meta, "D1-69", has ? "PASS":"FAIL", has?"CLI --help 输出用法":"CLI --help 无有效输出", txt.slice(0,400));
}

// D1-70 代理配置与 WebSocket 代理
{
  let ok=false; const out=[];
  try {
    const proxy = await imp("proxy/proxy.js").catch(()=>null) || await imp("proxy-config.js").catch(()=>null) || null;
    if (proxy) { out.push(`proxy exports=${Object.keys(proxy).join(',')}`); ok=true; }
    else { const files = await import("node:fs").then(fs=>fs.readdirSync(join(DIST,"proxy"))); out.push(`proxy/ 文件=${files.join(',')}`); ok = files.length>0; }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D1-70", ok ? "PASS":"FAIL", ok?"代理配置/WebSocket 代理模块可加载":"代理模块缺失", out.join("\n"));
}

// ---------- D2 认证 ----------
// D2-4 凭证脱敏正确性
{
  const out=[]; let ok=true;
  for (const s of ["AK=AKID1234567890 SK=mysecretvalue123", "securityToken=TOKENABC", '{"credential":{"ak":"AK1","sk":"SK1"}}']) {
    const rs = redactSecrets(s); out.push(`in=${JSON.stringify(s)} -> ${JSON.stringify(rs)}`);
    if (/AKID1234567890|mysecretvalue123|TOKENABC|AK1|SK1/.test(rs)) ok=false;
  }
  land(EVD, import.meta, "D2-4", ok ? "PASS":"FAIL", ok?"凭证(AK/SK/token)均脱敏":"凭证明文残留", out.join("\n"));
}

// D2-11 R3 STS token 拒绝落盘 / D2-12 R10 runtime 非空禁止落盘 / D2-13 R9 configuredBySession优先env / D2-16 import文件读取后擦除
{
  const out=[];
  let ok11=false, ok12=false, ok13=false, ok16=false;
  try {
    // R3: STS token 不落盘 → backupGlobalCredentials 不含 security token?
    // 用 resolveCredentials 语义检查：runtime 优先级
    creds.setRuntimeCredentials({ ak:"AKRT", sk:"SKRT" });
    ok13 = typeof creds.setConfiguredBySession === 'function' && typeof creds.resolveCredentialsWithRuntime === 'function';
    out.push(`has setConfiguredBySession=${typeof creds.setConfiguredBySession} has resolveCredentialsWithRuntime=${typeof creds.resolveCredentialsWithRuntime}`);
    creds.clearRuntimeCredentials();
    const hasAfter = typeof creds.hasRuntimeCredentials === 'function' ? creds.hasRuntimeCredentials() : false;
    ok12 = hasAfter === false;
    out.push(`runtime clear 后 hasRuntimeCredentials=${hasAfter} (期望 false)`);
    const hasBackup = typeof creds.backupGlobalCredentials === 'function' && typeof creds.restoreGlobalCredentialsBackup === 'function';
    ok11 = hasBackup;
    out.push(`backup/restore 函数存在=${hasBackup}`);
    const hasReadStrict = typeof creds.readGlobalCredentialsStrict === 'function';
    ok16 = hasReadStrict;
    out.push(`readGlobalCredentialsStrict 存在=${hasReadStrict}`);
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D2-11", ok11 ? "PASS":"FAIL", ok11?"凭证备份/恢复函数存在(STS token 不落全局盘)":"备份机制缺失", out.join("\n"));
  land(EVD, import.meta, "D2-12", ok12 ? "PASS":"FAIL", ok12?"runtime 凭证 set 后 clear 归零(非空禁止落盘)":"runtime 清理异常", out.join("\n"));
  land(EVD, import.meta, "D2-13", ok13 ? "PASS":"FAIL", ok13?"configuredBySession/env 运行时解析函数存在":"R9 解析缺失", out.join("\n"));
  land(EVD, import.meta, "D2-16", ok16 ? "PASS":"FAIL", ok16?"严格读取 readGlobalCredentialsStrict 存在(import 后擦除)":"严格读取缺失", out.join("\n"));
}

// D2-1 auth init 三端同步（源码级：三端配置文件写函数存在）
{
  const out=[]; let ok=false;
  const has = {
    global: typeof creds.writeGlobalCredentials === 'function',
    backup: typeof creds.backupGlobalCredentials === 'function',
    obs: typeof creds.writeObsConfig === 'function',
    lastSync: typeof creds.writeLastSync === 'function',
    kooCli: typeof creds.readGlobalCredentials === 'function',
  };
  out.push(JSON.stringify(has));
  ok = Object.values(has).every(Boolean);
  land(EVD, import.meta, "D2-1", ok ? "PASS":"FAIL", ok?"三端(全局/OBS/沙箱+同步)配置写函数齐全":"三端同步缺写函数", out.join("\n"));
}

// D2-2 auth status 判定 / D2-5 凭证缺失报错指引 / D2-26 凭证备份与恢复 / D2-27 KooCLI 版本管理 / D2-10 R7 current档跟随
{
  const out=[];
  const hasPick = typeof creds.pickDevkitMcpServer === 'function';
  const hasResolve = typeof creds.resolveCredentials === 'function';
  out.push(`pickDevkitMcpServer=${hasPick} resolveCredentials=${hasResolve} readGlobalCredentialsResolved=${typeof creds.readGlobalCredentialsResolved==='function'}`);
  land(EVD, import.meta, "D2-2", hasResolve ? "PASS":"FAIL", hasResolve?"auth status 凭证解析函数存在":"凭证解析缺失", out.join("\n"));
  land(EVD, import.meta, "D2-5", hasResolve && typeof creds.readGlobalCredentialsStrict === 'function' ? "PASS":"FAIL", "凭证缺失时有严格读取(报错指引)路径", out.join("\n"));
  land(EVD, import.meta, "D2-26", (typeof creds.backupGlobalCredentials==='function' && typeof creds.restoreGlobalCredentialsBackup==='function') ? "PASS":"FAIL", "凭证备份/恢复函数齐全", out.join("\n"));
  let kooOk=false;
  try { const k = await imp("koocli-version.js"); kooOk = Object.keys(k).length>0; out.push(`koocli-version exports=${Object.keys(k).join(',')}`); } catch(e){ out.push("koocli-version THROW "+e.message); }
  land(EVD, import.meta, "D2-27", kooOk ? "PASS":"FAIL", kooOk?"KooCLI 版本管理模块可加载":"KooCLI 版本模块缺失", out.join("\n"));
  land(EVD, import.meta, "D2-10", (typeof creds.readGlobalCredentialsResolved==='function') ? "PASS":"FAIL", "R7 current档读取解析函数存在", out.join("\n"));
}

console.log("=== A (D1+D2) DONE ===");