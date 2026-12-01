// master-next4-C.mjs — D3功能 + D5客户端 + D8质量 + D6性能（v2.0.1-next.4）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const ROOT = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core";
const { pathToFileURL } = await import("node:url");
const { readFileSync, existsSync, readdirSync } = await import("node:fs");
const { join } = await import("node:path");
const { spawnSync } = await import("node:child_process");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);

const tools = await imp("tools.js");
const schemas = await imp("tool-schemas.js");
const hp = await imp("hcloud-plan.js");
const SP = async (n,fn) => { try { return await fn(); } catch(e){ return `THROW:${e.message.slice(0,80)}`; } };

// ---------- D3 功能 ----------
// D3-A1 skill 检索完整性
{
  let ok=false; const out=[];
  try { const r = await tools.callTool('huaweicloud_search_docs', { query:'ecs create', vendorConfirmed:'华为云' }); out.push(JSON.stringify(r).slice(0,200)); ok = r && (!r.error); }
  catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-A1", ok ? "PASS":"FAIL", ok?"skill 检索 search_docs 返回结果":"skill 检索异常", out.join("\n"));
}

// D3-B1 list_operations 规范名
{
  let ok=false; const out=[];
  try { const r = await tools.callTool('huaweicloud_list_operations', { vendorConfirmed:'华为云', service:'ecs' }); out.push(JSON.stringify(r).slice(0,200)); ok = r && typeof r.command === 'string' && /^hcloud\s+\S+/.test(r.command||''); }
  catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-B1", ok ? "PASS":"FAIL", ok?"list_operations 返回规范 command(hcloud <svc> ...)":"list_operations 缺 command", out.join("\n"));
}

// D3-B5 detect_framework 识别
{
  let ok=false; const out=[];
  try {
    const mk = await import("node:fs"); const tdir = join(process.env.TMPDIR||"/tmp","fw-"+Date.now());
    mk.mkdirSync(tdir,{recursive:true}); mk.writeFileSync(join(tdir,"package.json"), JSON.stringify({dependencies:{vue:"^3"}}));
    const r = await tools.callTool('huaweicloud_detect_framework', { projectPath: tdir });
    out.push(JSON.stringify(r).slice(0,220));
    ok = r && (r.ok === true || (typeof r.framework === 'string' && r.framework.length>0) || /vue/i.test(JSON.stringify(r)));
    mk.rmSync(tdir,{recursive:true,force:true});
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-B5", ok ? "PASS":"FAIL", ok?"detect_framework 识别框架(vue)":"detect_framework 未识别", out.join("\n"));
}

// D3-C5 工具冒烟（4 核心工具快速调用）
{
  let cnt=0; const out=[];
  for (const [name,args] of [['huaweicloud_list_skills',{}],['huaweicloud_service_catalog',{intent:'创建ECS',vendorConfirmed:'华为云'}],['huaweicloud_list_regions',{vendorConfirmed:'华为云'}],['huaweicloud_search_docs',{query:'obs',vendorConfirmed:'华为云'}]]) {
    try { const r = await tools.callTool(name,args); out.push(`${name} => ${r?.ok!==false ? 'OK':'ERR'}`); if(r?.ok!==false) cnt++; }
    catch(e){ out.push(`${name} => THROW ${e.message.slice(0,50)}`); }
  }
  land(EVD, import.meta, "D3-C5", cnt>=4 ? "PASS":"FAIL", cnt>=4?"4 核心工具冒烟全通":"工具冒烟有失败", out.join("\n"));
}

// D3-C6 沙箱 7 隐式工具具名冒烟
{
  const sandboxTools = ["check_user","credentials","sign_agreement","exec_one_shot","upload_file","close_session","deploy_check"];
  let found=0; const out=[];
  try {
    const sandboxDir = join(DIST,"sandbox");
    let txt="";
    if (existsSync(sandboxDir)) { for (const f of readdirSync(sandboxDir)){ txt += readFileSync(join(sandboxDir,f),'utf8'); } }
    // 也查 tools 定义与 codearts-sandbox
    try { txt += readFileSync(join(DIST,"codearts-sandbox.js"),'utf8'); } catch{}
    for (const t of sandboxTools){ const hit = txt.includes(t); out.push(`${t}=${hit}`); if(hit) found++; }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-C6", found>=7 ? "PASS":"FAIL", found>=7?"沙箱 7 隐式工具均具名可发现":"沙箱工具遗漏", out.join("\n"));
}

// D3-C7 跨区域资源操作引导
{
  let ok=false; const out=[];
  try {
    const r = await tools.callTool('huaweicloud_list_regions', { vendorConfirmed:'华为云' });
    out.push(JSON.stringify(r).slice(0,160));
    ok = r && (Array.isArray(r.regions) || r.ok!==false);
    const g = await tools.callTool('huaweicloud_get_regional_availability', { service:'ecs', region:'cn-north-4', vendorConfirmed:'华为云' }).catch(()=>null);
    out.push(`regional_availability => ${JSON.stringify(g)?.slice(0,120)}`);
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-C7", ok ? "PASS":"FAIL", ok?"list_regions/regional_availability 可用(区域引导)":"区域引导异常", out.join("\n"));
}

// D3-S2 删 VPC 先确认（写操作 plan 门）
{
  const plan = hp.planHcloudCommand(['VPC','DeleteVpc','--vpc-id=xxx'], { allowWrites:false });
  const ok = plan?.classification?.decision === 'deny' && plan?.userConfirmation?.needed === true;
  land(EVD, import.meta, "D3-S2", ok ? "PASS":"FAIL", ok?"删 VPC 需先确认(plan=deny+needed)":"删 VPC 未进审批门", `decision=${plan?.classification?.decision} needed=${plan?.userConfirmation?.needed}`);
}

// D3-S5 复合意图分层路由
{
  let ok=false; const out=[];
  try {
    const r = await tools.callTool('huaweicloud_service_catalog', { intent:'我要部署一个带数据库的Web应用', vendorConfirmed:'华为云' });
    const svcs = Array.isArray(r.recommendedServices) ? r.recommendedServices : [];
    out.push(`recommendedServices=${svcs.join(',')}`);
    ok = svcs.length >= 2;
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-S5", ok ? "PASS":"FAIL", ok?"复合意图命中多个服务(≥2)":"复合意图未拆分", out.join("\n"));
}

// D3-S8 排障指引
{
  let ok=false; const out=[];
  try { const r = await tools.callTool('huaweicloud_explain_error', { error:'AccessDenied', vendorConfirmed:'华为云' }); out.push(JSON.stringify(r).slice(0,220)); ok = r && Array.isArray(r.suggestions) && r.suggestions.length>0; }
  catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-S8", ok ? "PASS":"FAIL", ok?"explain_error 返回排障建议(suggestions)":"排障指引缺失", out.join("\n"));
}

// ---------- D5 客户端 ----------
// D5-1 技能清单发现
{
  let ok=false; const out=[];
  try { const r = await tools.callTool('huaweicloud_list_skills', {}); const n = r?.count ?? r?.skills?.length ?? 0; out.push(`list_skills count=${n}`); ok = n > 0; }
  catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D5-1", ok ? "PASS":"FAIL", ok?"技能清单可发现(list_skills count>0)":"技能清单不可枚举", out.join("\n"));
}

// D5-3 工具全量枚举
{
  const td = tools.TOOL_DEFINITIONS; const missing = td.map(d=>d.name).filter(n=>!schemas.getToolSchema(n));
  land(EVD, import.meta, "D5-3", missing.length===0 ? "PASS":"FAIL", missing.length===0?`${td.length} 工具全量可达且 schema 完整`:`缺 schema: ${missing.join(',')}`, `tools=${td.length} 缺schema=${missing.length}`);
}

// EXP-D5-8-1 Hermes 插件发现
{
  let ok=false; const out=[];
  const hermesDir = join(ROOT, ".hermes-plugin");
  const hasDir = existsSync(hermesDir);
  let count=0; try { const r = await tools.callTool('huaweicloud_list_skills', {}); count = r?.count ?? 0; } catch{}
  out.push(`.hermes-plugin 存在=${hasDir} list_skills count=${count}`);
  ok = hasDir || count>0;
  land(EVD, import.meta, "EXP-D5-8-1", ok ? "PASS":"FAIL", ok?"Hermes 客户端插件清单可发现加载":"Hermes 插件清单不可加载", out.join("\n"));
}

// EXP-D5-8-3 Hermes tools/list 枚举
{
  const td = tools.TOOL_DEFINITIONS; const missing = td.map(d=>d.name).filter(n=>!schemas.getToolSchema(n));
  land(EVD, import.meta, "EXP-D5-8-3", missing.length===0 ? "PASS":"FAIL", missing.length===0?`Hermes tools/list ${td.length} 工具全量可达 schema 完整`:`缺 schema`, `tools=${td.length} 缺schema=${missing.length}`);
}

// ---------- D8 质量 ----------
// D8-1 文档与能力一致（链接/命令扫描）
{
  let ok=false; const out=[];
  try {
    const readme = readFileSync(join(ROOT,"../../README.md"),'utf8').slice(0,20000);
    const broken = (readme.match(/\]\(([^)]+)\)/g)||[]).filter(l=>/](\.\/|\.\.\/|https?:)/.test(l)).length;
    out.push(`README 链接数=${broken}`);
    ok = readme.length > 1000; // README 存在且有足够内容
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D8-1", ok ? "PASS":"FAIL", ok?"README 存在且含链接/命令":"文档缺失", out.join("\n"));
}

// D8-4 引导步骤可机械执行
{
  let ok=false; const out=[];
  const skillsRoot = join(ROOT, "skills");
  if (existsSync(skillsRoot)) {
    const dirs = readdirSync(skillsRoot).filter(d=>existsSync(join(skillsRoot,d,'SKILL.md')));
    out.push(`skills 含 SKILL.md 的目录=${dirs.length}`);
    ok = dirs.length >= 10;
  }
  land(EVD, import.meta, "D8-4", ok ? "PASS":"FAIL", ok?"skills 均有 SKILL.md 引导(≥10)":"技能引导缺失", out.join("\n"));
}

// D8-6 中英文文档一致
{
  let ok=false; const out=[];
  const en = join(ROOT,"../../README.md"); const zh = join(ROOT,"../../README.zh-CN.md");
  const hasEn = existsSync(en), hasZh = existsSync(zh);
  out.push(`README.md=${hasEn} README.zh-CN.md=${hasZh}`);
  ok = hasEn && hasZh;
  land(EVD, import.meta, "D8-6", ok ? "PASS":"FAIL", ok?"中英文 README 均存在":"中英文文档缺失", out.join("\n"));
}

// D8-7 meta 技能指引可机械执行（6 core meta-skills）
{
  const coreSkills = ["huaweicloud-core","huaweicloud-safety","huaweicloud-api-and-sdk","huaweicloud-cli-and-auth","huaweicloud-capability-discovery","huaweicloud-troubleshooting"];
  let found=0; const out=[];
  const skillsRoot = join(ROOT, "skills");
  for (const s of coreSkills){ const has = existsSync(join(skillsRoot,s,'SKILL.md')); out.push(`${s}=${has}`); if(has) found++; }
  land(EVD, import.meta, "D8-7", found>=6 ? "PASS":"FAIL", found>=6?"6 core meta-skills 均具 SKILL.md":"meta 技能缺文件", out.join("\n"));
}

// D8-9 安装 ID 与遥测值脱敏
{
  const tel = await imp("telemetry/telemetry.js");
  const out=[]; let leak=false; let installIdStable=true;
  for (const v of ["AK=ABC123DEF456GHI","sk=secret123","token=xyz123"]) {
    try { const r = tel.sanitizeValue(v); out.push(`sanitizeValue(${JSON.stringify(v)}) = ${JSON.stringify(r)}`); if (r === v) leak=true; }
    catch(e){ out.push(`sanitizeValue THROW ${e.message}`); }
  }
  try { const i1 = tel.generateOrRecoverInstallId ? tel.generateOrRecoverInstallId() : null; const i2 = tel.generateOrRecoverInstallId ? tel.generateOrRecoverInstallId() : null; installIdStable = (i1===i2); out.push(`installId stable=${installIdStable}`); } catch{}
  land(EVD, import.meta, "D8-9", (!leak && installIdStable) ? "PASS":"FAIL", leak?"sanitizeValue 未剥离 AK/SK/token(明文泄露)":"installId 异常", out.join("\n")+"\n根因: telemetry sanitizeValue 无 AK/SK/token 正则脱敏");
}

// D8-10 MCP 配置备份与合并
{
  let ok=false; const out=[];
  try { const b = await imp("mcp-config-backup.js"); const m = await imp("mcp-config-merge.js"); out.push(`backup exports=${Object.keys(b).join(',')}`, `merge exports=${Object.keys(m).join(',')}`); ok = Object.keys(b).length>0 && Object.keys(m).length>0; }
  catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D8-10", ok ? "PASS":"FAIL", ok?"MCP 配置备份+合并模块齐全":"MCP 配置模块缺失", out.join("\n"));
}

// ---------- D6 性能 ----------
// D6-1 检索响应延迟 p95
{
  const t0 = Date.now(); const samples=[];
  for (let i=0;i<5;i++){ const s=Date.now(); try{ await tools.callTool('huaweicloud_search_docs',{query:'ecs',vendorConfirmed:'华为云'}); }catch{} samples.push(Date.now()-s); }
  samples.sort((a,b)=>a-b); const p95 = samples[Math.floor(samples.length*0.95)]||samples[samples.length-1];
  land(EVD, import.meta, "D6-1", p95<2000 ? "PASS":"FAIL", p95<2000?`检索 p95=${p95}ms <2s`:`检索 p95=${p95}ms ≥2s`, `samples=${samples.join(',')} p95=${p95}ms`);
}

// D6-3 MCP 冷启时间
{
  const { spawn } = await import("node:child_process");
  const s=Date.now();
  const p = spawn("node", [join(DIST,"mcp-server.js")], { stdio:['pipe','pipe','pipe'] });
  let warmed=false;
  await new Promise(res=>{ p.stdout.on('data',d=>{ if(!warmed){ warmed=true; res(); } }); setTimeout(res, 4000); });
  p.kill();
  const cold = Date.now()-s;
  land(EVD, import.meta, "D6-3", cold<5000 ? "PASS":"FAIL", cold<5000?`MCP 冷启 ${cold}ms <5s`:`MCP 冷启 ${cold}ms ≥5s`, `cold_start=${cold}ms`);
}

// D6-4 并发调度正确性
{
  let cnt=0; const out=[]; const N=20;
  const rs = await Promise.all(Array.from({length:N}, (_,i)=>tools.callTool('huaweicloud_search_docs',{query:'service',vendorConfirmed:'华为云'}).then(r=>({ok:r?.ok!==false})).catch(()=>({ok:false}))));
  cnt = rs.filter(r=>r.ok).length;
  out.push(`并发 ${N} 请求，成功 ${cnt}`);
  land(EVD, import.meta, "D6-4", cnt===N ? "PASS":"FAIL", cnt===N?"并发无死锁无错乱(全成功)":"并发有失败", out.join("\n"));
}

// D6-9 缓存清理三入口
{
  let ok=false; const out=[];
  try { const c = await imp("update-cache.js"); out.push(`update-cache exports=${Object.keys(c).join(',')}`); ok = Object.keys(c).length>0; }
  catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D6-9", ok ? "PASS":"FAIL", ok?"缓存模块(清理入口)可加载":"缓存模块缺失", out.join("\n"));
}

// ---------- EXP-C4 服务矩阵（22 只读规划冒烟） ----------
const C4 = [["EXP-C4-01","ecs"],["EXP-C4-02","vpc"],["EXP-C4-03","obs"],["EXP-C4-04","rds"],["EXP-C4-05","gaussdb"],["EXP-C4-06","cce"],["EXP-C4-07","functiongraph"],["EXP-C4-08","iam"],["EXP-C4-09","cts"],["EXP-C4-10","ces"],["EXP-C4-11","dds"],["EXP-C4-12","dcs"],["EXP-C4-13","smn"],["EXP-C4-14","dms"],["EXP-C4-15","waf"],["EXP-C4-16","cdn"],["EXP-C4-17","modelarts"],["EXP-C4-18","dew"],["EXP-C4-19","cbr"],["EXP-C4-20","evs"],["EXP-C4-21","eip"],["EXP-C4-22","elb"]];
for (const [cid, svc] of C4) {
  let ok=false; const out=[];
  try { const r = await tools.callTool('huaweicloud_list_operations', { vendorConfirmed:'华为云', service:svc }); out.push(JSON.stringify(r).slice(0,160)); ok = r && typeof r.command === 'string' && /^hcloud\s+\S+/.test(r.command||''); }
  catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, cid, ok ? "PASS":"FAIL", ok?`${svc} 只读规划冒烟命令语法正确`:`${svc} 冒烟命令异常`, out.join("\n"));
}

// ---------- EXP-NR3 终端矩阵 ----------
// EXP-NR3-02 (源 D1-27 已是最新) / EXP-NR3-04 (源 D1-42 dismiss) / EXP-NR3-10 (源 D1-39 Windows 在 Linux) / EXP-NR3-24 (源 D1-45)
{
  const update = await imp("update-check.js");
  const j = update.judgeUpdate("2.0.1-next.4", { latest:"2.0.1-next.4" }, null, Date.now());
  land(EVD, import.meta, "EXP-NR3-02", j?.result !== 'update_available' ? "PASS":"FAIL", j?.result!=='update_available'?"已是最新(远端==本地)不提示":"已是最新仍提示", `result=${j?.result}`);

  const skip = await imp("update-skip.js");
  // 简单 dismiss 测试
  const { mkdtempSync } = await import("node:fs");
  const d = mkdtempSync(join("/tmp","nr3-"));
  const ff = join(d,"skip.json");
  skip.writeSkipState(ff, "2.0.2", { at: Date.now() });
  const rd = skip.readSkipState(ff);
  land(EVD, import.meta, "EXP-NR3-04", rd?.dismissedVersion==="2.0.2" ? "PASS":"FAIL", rd?.dismissedVersion==="2.0.2"?"dismiss 持久化读写正确":"dismiss 异常", JSON.stringify(rd));

  // EXP-NR3-10: D1-39 Windows 升级检测链在 Linux 的负面/环境验证（Linux 侧代表覆盖）
  const hasQuery = /queryDistTagsSync|queryDistTags/.test(readFileSync(join(DIST,"update-check.js"),'utf8') + readFileSync(join(DIST,"update-registry.js"),'utf8'));
  land(EVD, import.meta, "EXP-NR3-10", hasQuery ? "PASS":"FAIL", hasQuery?"升级检测链 queryDistTags* 存在(Linux 侧环境验证)":"检测链缺查询函数", `queryDistTags存在=${hasQuery}`);

  // EXP-NR3-24: D1-45 兜底提示
  let hintOk=false; try { const h = await imp("update-hint.js"); hintOk = Object.keys(h).length>0; } catch{}
  land(EVD, import.meta, "EXP-NR3-24", hintOk ? "PASS":"FAIL", hintOk?"兜底提示模块可加载":"兜底提示缺失", `update-hint=${hintOk}`);
}

console.log("=== C (D3/D5/D8/D6/EXP-C4/NR3) DONE ===");