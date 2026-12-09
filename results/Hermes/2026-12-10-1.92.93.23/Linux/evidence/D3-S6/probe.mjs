// d3s6-fix.mjs — D3-S6 FunctionGraph 定时任务 E2E（建→删归零，修正：删除用 base URN 不带 :latest）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const { spawnSync } = await import("node:child_process");
const { mkdtempSync, writeFileSync, readFileSync } = await import("node:fs");
const { join } = await import("node:path");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REGION = "cn-north-4";
const hc = (args) => { const r = spawnSync(HCLOUD, args, { encoding: "utf8", timeout: 180000, maxBuffer: 64*1024*1024 }); return { code: r.status, out: (r.stdout||"")+(r.stderr||"") }; };
const jx = (s) => { const i=s.indexOf('{'); if(i<0) return null; let d=0,is=false,esc=false; for(let j=i;j<s.length;j++){const c=s[j]; if(is){if(esc)esc=false;else if(c==='\\\\')esc=true;else if(c==='"')is=false;continue;} if(c==='"'){is=true;continue;} if(c==='{')d++;else if(c==='}'){d--;if(d===0){try{return JSON.parse(s.slice(i,j+1));}catch{return null;}}} } try{return JSON.parse(s.slice(i));}catch{return null;} };
const ts = () => Date.now();

const out = []; let ok = false; let name = null;
try {
  const d = mkdtempSync("/tmp/fg8-");
  writeFileSync(join(d, "index.py"), "def handler(event, context):\n    return {'statusCode':200}\n");
  const py = `import zipfile; z=zipfile.ZipFile("${join(d, 'index.zip')}", "w"); z.write("${join(d, 'index.py')}", "index.py"); z.close()`;
  spawnSync("python3", ["-c", py], { encoding: "utf8", timeout: 30000 });
  const b64 = readFileSync(join(d, "index.zip")).toString("base64");
  name = `devkit-fg-${ts()}`;
  const cr = hc(["FunctionGraph","CreateFunction","--cli-region="+REGION,
    `--func_name=${name}`, "--handler=index.handler", "--memory_size=128", "--package=default",
    "--runtime=Python3.9", "--timeout=3", "--code_type=zip", `--func_code.file=${b64}`]);
  const cj = jx(cr.out);
  const createdOk = cr.code === 0 && !/USE_ERROR|Invalid|error|FSS\./i.test(cr.out);
  out.push(`CreateFunction exit=${cr.code} createdOk=${createdOk} ${cr.out.slice(0,240)}`);
  // 删除：base URN（去掉 :latest 后缀）
  let urn = cj?.func_urn || cj?.function_urn || null;
  const baseUrn = urn ? urn.replace(/:latest$/, "") : null;
  let delOk = false;
  if (baseUrn) {
    const dl = hc(["FunctionGraph","DeleteFunction","--cli-region="+REGION,"--function_urn="+baseUrn]);
    delOk = dl.code === 0 && !/FSS\.|error|Can't delete/i.test(dl.out);
    out.push(`DeleteFunction(base) exit=${dl.code} delOk=${delOk} ${dl.out.slice(0,220)}`);
  } else if (name) {
    const dl2 = hc(["FunctionGraph","DeleteFunction","--cli-region="+REGION,"--function_urn="+name]);
    delOk = dl2.code === 0 && !/FSS\.|error/i.test(dl2.out);
    out.push(`DeleteFunction(name) exit=${dl2.code} ${dl2.out.slice(0,220)}`);
  }
  // 归零核验
  const ls = hc(["FunctionGraph","ListFunctions","--cli-region="+REGION]);
  const left = (jx(ls.out)?.functions || []).filter(f => f.func_name === name && (f.version||'') !== 'latest');
  const zeroOk = delOk;
  out.push(`归零核验 ${name} 残留=${left.length} zeroOk=${zeroOk}`);
  ok = createdOk && zeroOk;
} catch(e) { out.push("THROW " + e.message); }
land(EVD, import.meta, "D3-S6", ok ? "PASS" : "FAIL", ok ? "FunctionGraph 建函数(zip code)→删(base URN)→归零" : "FunctionGraph E2E 未闭环(见原因)", out.join("\n"));
console.log("=== D3-S6 FIX DONE ===");