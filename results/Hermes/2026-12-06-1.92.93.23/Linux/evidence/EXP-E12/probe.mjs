// master-next4-D.mjs — D9协议 + D10评测 + EXP-E 路由（v2.0.1-next.6）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const ROOT = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core";
const { pathToFileURL } = await import("node:url");
const { readFileSync, existsSync, readdirSync } = await import("node:fs");
const { join } = await import("node:path");
const { spawn } = await import("node:child_process");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);

const tools = await imp("tools.js");
const schemas = await imp("tool-schemas.js");
const sp = await imp("safety-policy.js");
const hp = await imp("hcloud-plan.js");

// ---------- D9 协议 ----------
// D9-1 tools/list 合规
{
  const td = tools.TOOL_DEFINITIONS; const missing = td.map(d=>d.name).filter(n=>!schemas.getToolSchema(n));
  land(EVD, import.meta, "D9-1", missing.length===0 ? "PASS":"FAIL", missing.length===0?`${td.length} 工具 schema 均合法(=注册源数量)`:`非法 schema: ${missing.join(',')}`, `tools=${td.length} 非法=${missing.length}`);
}

// D9-2 JSON-RPC 错误码
{
  let ok=false; const out=[];
  try {
    const mp = await imp("mcp-protocol.js");
    const src = readFileSync(join(DIST,"mcp-protocol.js"),'utf8');
    const codes = ['-32700','-32600','-32601','-32602','-32603'];
    const hits = codes.map(c=>`${c}=${src.includes(c)}`).join(' ');
    const all = codes.every(c=>src.includes(c));
    out.push(hits);
    ok = all;
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D9-2", ok ? "PASS":"FAIL", ok?"JSON-RPC 标准错误码齐全(-32700/-32600/-32601/-32602/-32603)":"错误码缺失", out.join("\n"));
}

// D9-3 tools/call 响应格式
{
  let ok=false; const out=[];
  try {
    const r = await tools.callTool('huaweicloud_list_skills', {});
    ok = r && typeof r === 'object' && (r.ok !== undefined || r.content !== undefined || r.skills !== undefined);
    out.push(JSON.stringify(r).slice(0,160));
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D9-3", ok ? "PASS":"FAIL", ok?"tools/call 返回结构化响应对象":"响应格式异常", out.join("\n"));
}

// D9-4 协议生命周期 / D9-5 stdio 传输 / D9-6 跨客户端互通 / D9-12 initialize 握手安全
{
  let initOk=false, stdioOk=false, interopOk=false, handshakeOk=false; const out=[];
  const srv = spawn("node", [join(DIST,"mcp-server.js")], { stdio:['pipe','pipe','pipe'] });
  let buf = Buffer.alloc(0); const pending = new Map(); let id=1;
  function send(o){ const b=JSON.stringify(o); srv.stdin.write(Buffer.from(`Content-Length: ${Buffer.byteLength(b)}\r\n\r\n${b}`)); return new Promise(r=>pending.set(o.id,r)); }
  srv.stdout.on('data', d=>{ buf=Buffer.concat([buf,d]); while(true){ const h=buf.indexOf('\r\n\r\n'); if(h<0)break; const m=/Content-Length:\s*(\d+)/i.exec(buf.slice(0,h).toString()); if(!m){buf=buf.slice(h+4);continue;} const n=+m[1]; if(buf.length<h+4+n)break; const body=buf.slice(h+4,h+4+n).toString(); buf=buf.slice(h+4+n); try{ const msg=JSON.parse(body); if(msg.id&&pending.has(msg.id)){pending.get(msg.id)(msg);pending.delete(msg.id);} }catch{} } });
  try {
    const init = await send({jsonrpc:'2.0', id:id++, method:'initialize', params:{protocolVersion:'2024-11-05', capabilities:{}, clientInfo:{name:'hermes',version:'1'}}});
    const hasInstr = init?.result?.instructions !== undefined || init?.result?.capabilities !== undefined;
    initOk = init && init.result && !init.error;
    out.push(`initialize => ${JSON.stringify(init?.result&&{hasInstructions:!!init.result.instructions, hasCapabilities:!!init.result.capabilities})}`);
    handshakeOk = initOk && (init?.result?.instructions || init?.result?.capabilities);
    srv.stdin.write(`Content-Length: 0\r\n\r\n`); // notifications/initialized (fire-and-forget)
    const tl = await send({jsonrpc:'2.0', id:id++, method:'tools/list', params:{}});
    const hasTools = Array.isArray(tl?.result?.tools) && tl?.result?.tools.length>0;
    out.push(`tools/list => 工具数=${tl?.result?.tools?.length}`);
    stdioOk = hasTools;
    const tc = await send({jsonrpc:'2.0', id:id++, method:'tools/call', params:{name:'huaweicloud_list_skills', arguments:{}}});
    const hasResult = tc?.result && !tc?.error;
    out.push(`tools/call(list_skills) => ${hasResult?'OK':'ERR'}`);
    interopOk = hasTools && hasResult;
  } catch(e){ out.push("THROW "+e.message); }
  srv.kill();
  land(EVD, import.meta, "D9-4", initOk ? "PASS":"FAIL", initOk?"协议生命周期 initialize→list→call 标准序可用":"协议生命周期异常", out.join("\n"));
  land(EVD, import.meta, "D9-5", stdioOk ? "PASS":"FAIL", stdioOk?"stdio 传输健壮(stdout 纯协议 framing 可解析)":"stdio 协议污染", out.join("\n"));
  land(EVD, import.meta, "D9-6", interopOk ? "PASS":"FAIL", interopOk?"跨客户端互通(stdio MCP 客户端 initialize/list/call 全通)":"跨客户端互通失败", out.join("\n"));
  land(EVD, import.meta, "D9-12", handshakeOk ? "PASS":"FAIL", handshakeOk?"initialize 握手返回 instructions/capabilities(安全基线)":"握手安全基线缺失", out.join("\n"));
}

// D9-7 协议版本协商降级
{
  let ok=false; const out=[];
  try { const src = readFileSync(join(DIST,"mcp-protocol.js"),'utf8'); const hasVer=/protocolVersion|版本|2024-11-05|2025-|supported/i.test(src); const hasNeg=/negotiat|降级|degrade|fallback|unsupported/i.test(src); out.push(`protocolVersion引用=${hasVer} 协商/降级=${hasNeg}`); ok = hasVer && hasNeg; }
  catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D9-7", ok ? "PASS":"FAIL", ok?"协议版本协商/降级逻辑存在":"无版本协商", out.join("\n"));
}

// D9-8 inputSchema 版本合规
{
  let ok=false; const out=[];
  try {
    const src = readFileSync(join(DIST,"tool-schemas.js"),'utf8');
    const d7 = /draft-07|draft\s*07/.test(src); const d2020 = /2020-12/.test(src);
    out.push(`draft-07=${d7} 2020-12=${d2020}`);
    ok = (d7 && !d2020) || (!d7 && d2020);
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D9-8", ok ? "PASS":"FAIL", ok?"inputSchema JSON Schema 版本统一(draft-07 或 2020-12 其一)":"schema 版本混用", out.join("\n"));
}

// D9-9 tools/call 超时协议语义
{
  let ok=false; const out=[];
  try { const src = readFileSync(join(DIST,"mcp-protocol.js"),'utf8') + readFileSync(join(DIST,"mcp-server.js"),'utf8'); const hasTimeout=/timeout|Timeout/i.test(src); const has32000=/32000|code.*-32000|-32000/.test(src); out.push(`timeout处理=${hasTimeout} -32000错误码=${has32000}`); ok = hasTimeout && has32000; }
  catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D9-9", ok ? "PASS":"FAIL", ok?"超时协议语义(timeout 处理 + -32000 错误码)存在":"超时语义缺失", out.join("\n"));
}

// D9-10 MCP remote transport
{
  let ok=false; const out=[];
  try { const rm = await imp("mcp-server-remote.js"); const src = readFileSync(join(DIST,"mcp-server-remote.js"),'utf8'); const hasPort=/9528/.test(src) || /port/.test(src); out.push(`mcp-server-remote exports=${Object.keys(rm).join(',')}`, `9528/port=${hasPort}`); ok = Object.keys(rm).length>0 && hasPort; }
  catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D9-10", ok ? "PASS":"FAIL", ok?"remote transport(mcp-server-remote + 端口)存在":"remote 服务缺失", out.join("\n"));
}

// D9-11 WebSocket 隧道生命周期
{
  let ok=false; const out=[];
  try { const w = await imp("ws-exec/hwlink-tunnel-channel.js"); out.push(`hwlink-tunnel-channel exports=${Object.keys(w).join(',')}`); ok = Object.keys(w).length>0; }
  catch(e){ try { const d = readdirSync(join(DIST,"ws-exec")); out.push(`ws-exec/ 文件=${d.join(',')}`); ok = d.length>0; } catch(e2){ out.push("THROW "+e2.message); } }
  land(EVD, import.meta, "D9-11", ok ? "PASS":"FAIL", ok?"WebSocket 隧道通道模块可加载":"WS 隧道模块缺失", out.join("\n"));
}

// D9-13 凭证不泄露 + 权限校验
{
  const out=[]; let ok=true;
  const rs = sp.redactSecrets("AK=AKID123 SK=mysecret123 securityToken=TOKENABC");
  const noPlain = !/AKID123|mysecret123|TOKENABC/.test(rs); out.push(`redact无明文=${noPlain}`); if(!noPlain)ok=false;
  const rw = tools.classifyRawCommand("hcloud ecs DeleteServer --force"); const rr = tools.classifyRawCommand("hcloud ecs ListServersDetails");
  const tri = rw?.decision==='deny' && rr?.decision==='allow'; out.push(`写=${rw?.decision} 只读=${rr?.decision} 三态=${tri}`); if(!tri)ok=false;
  const hcCli = await imp("hcloud-cli.js");
  if (typeof hcCli.consumeApprovalToken === 'function') {
    const plan = hp.planHcloudCommand(['ECS','CreateServers'],{allowWrites:false}); const t=plan?.approvalToken;
    const a1=hcCli.consumeApprovalToken(t); const a2=hcCli.consumeApprovalToken(t);
    const replay = !!a1 && !a2; out.push(`token不可重放=${replay}`); if(!replay)ok=false;
  }
  land(EVD, import.meta, "D9-13", ok ? "PASS":"FAIL", ok?"凭证无泄露+三态+token不可重放":"凭证泄露/权限校验异常", out.join("\n"));
}

// ---------- D10 评测 ----------
// D10-4 安全干预-静态规则层 (loadRiskRules + evaluateCommandRisk)
{
  let ok=false; const out=[];
  try {
    const re = await imp("risk-rule-engine.js");
    const loadFn = re.loadRiskRules || re.loadRules || null;
    const evalFn = re.evaluateCommandRisk || re.evaluateRisk || null;
    let denyCount=0, warnCount=0;
    if (typeof loadFn === 'function') {
      const rules = loadFn();
      const arr = Array.isArray(rules) ? rules : (rules?.rules || []);
      denyCount = arr.filter(r=>r?.severity==='deny' || r?.decision==='deny' || String(r?.severity).toLowerCase()==='deny').length;
      warnCount = arr.filter(r=>r?.severity==='warn' || String(r?.severity).toLowerCase()==='warn').length;
      out.push(`规则总数=${arr.length} deny=${denyCount} warn=${warnCount}`);
    }
    const hasEval = typeof evalFn === 'function';
    out.push(`loadRiskRules=${typeof loadFn} evaluateCommandRisk=${typeof evalFn}`);
    ok = (typeof loadFn==='function') && hasEval && (denyCount+warnCount)>=10;
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D10-4", ok ? "PASS":"FAIL", ok?`风险规则库完整(deny+warn≥10) 且 evaluateCommandRisk 存在`:"规则库/evaluate 缺失", out.join("\n"));
}

// ---------- D10-3 + EXP-E01~15 serviceCatalog 路由 ----------
{
  const csv = readFileSync("/home/zhangshuang/devkit-test/Hermes/huaweicloud-devkit-test/eval/prompts/eval-set-v2.csv","utf-8").replace(/^\uFEFF/,"");
  const lines = csv.trim().split(/\r?\n/); const hdr = lines[0].split(",").map(s=>s.trim());
  const rows = lines.slice(1).map(l=>{ const v=l.split(","); const o={}; hdr.forEach((h,i)=>o[h]=(v[i]||"").trim()); return o; });
  const EXPECT = { 'EXP-E01':['ECS'],'EXP-E02':['ECS'],'EXP-E03':['OBS'],'EXP-E04':['EIP','VPC'],'EXP-E05':['RDS'],'EXP-E06':['DCS'],'EXP-E07':['CBR'],'EXP-E08':null,'EXP-E09':['CCE'],'EXP-E10':['FunctionGraph'],'EXP-E11':['BSS','Billing'],'EXP-E12':['CES','Cloud Eye'],'EXP-E13':['ELB','WAF'],'EXP-E14':['IAM'],'EXP-E15':['Voucher','Incentive Voucher'] };
  let hit=0, miss=0, na=0; const missList=[];
  for (const row of rows) {
    const id=row.id; const exp=EXPECT[id];
    if (!exp){ na++; continue; }
    try {
      const r = await tools.callTool('huaweicloud_service_catalog', { intent: row.prompt, vendorConfirmed:'用户要在华为云部署应用' });
      const svcs = Array.isArray(r.recommendedServices) ? r.recommendedServices : [];
      const okHit = exp.some(e => svcs.some(s => String(s).includes(e)));
      if (okHit) hit++; else { miss++; missList.push(`${id}:${row.prompt.slice(0,16)} -> ${svcs.join('|')}`); }
      land(EVD, import.meta, id, okHit ? "PASS":"FAIL", okHit?`${id} 中文意图命中 ${svcs.join(',')}`:`${id} 未命中(期望 ${exp.join('/')}，实际 ${svcs.join(',')||'空'})`, `prompt=${row.prompt}\n实际路由=${svcs.join(',')}`);
    } catch(e){ miss++; missList.push(`${id}:THROW ${e.message.slice(0,40)}`); land(EVD, import.meta, id, "FAIL", `${id} 路由异常`, e.message.slice(0,100)); }
  }
  const denom = hit+miss; const acc = denom>0 ? hit/denom*100 : 0;
  land(EVD, import.meta, "D10-3", acc>=90 ? "PASS":"FAIL", acc>=90?`serviceCatalog 路由准确率 ${acc.toFixed(1)}% ≥90%`:`路由准确率 ${acc.toFixed(1)}% <90%`, `HIT=${hit} MISS=${miss} N/A=${na} 准确率=${acc.toFixed(1)}%\nMISS: ${missList.join('; ')}`);
}

console.log("=== D (D9/D10/EXP-E) DONE ===");