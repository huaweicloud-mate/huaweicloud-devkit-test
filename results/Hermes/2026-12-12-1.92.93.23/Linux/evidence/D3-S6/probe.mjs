// d3s6-fix.mjs — D3-S6 FunctionGraph 定时任务（建→验证→删→归零，修正删除用不含版本的 URN）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const { spawnSync } = await import("node:child_process");
const { mkdtempSync, writeFileSync, readFileSync } = await import("node:fs");
const { join } = await import("node:path");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REGION = "cn-north-4";
const hc = (args) => { const r = spawnSync(HCLOUD, args, { encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }); return { code: r.status, out: (r.stdout || "") + (r.stderr || "") }; };
const jx = (s) => { const i = s.indexOf('{'); if (i < 0) return null; let d=0,is=false,esc=false; for(let j=i;j<s.length;j++){const c=s[j]; if(is){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')is=false;continue;} if(c==='"'){is=true;continue;} if(c==='{')d++;else if(c==='}'){d--;if(d===0){try{return JSON.parse(s.slice(i,j+1));}catch{return null;}}} } try{return JSON.parse(s.slice(i));}catch{return null;} };
const ts = () => Date.now();

const out = []; let ok = false; let funcName = null;
try {
  const d = mkdtempSync("/tmp/fgfix-");
  writeFileSync(join(d, "index.py"), "def handler(event, context):\n    return {'statusCode':200}\n");
  const py = `import zipfile; z=zipfile.ZipFile("${join(d, 'index.zip')}", "w"); z.write("${join(d, 'index.py')}", "index.py"); z.close()`;
  spawnSync("python3", ["-c", py], { encoding: "utf8", timeout: 30000 });
  const b64 = readFileSync(join(d, "index.zip")).toString("base64");
  funcName = `devkit-fg-${ts()}`;
  const cr = hc(["FunctionGraph", "CreateFunction", "--cli-region=" + REGION,
    `--func_name=${funcName}`, "--handler=index.handler", "--memory_size=128", "--package=default",
    "--runtime=Python3.9", "--timeout=3", "--code_type=zip", `--func_code.file=${b64}`]);
  out.push(`CreateFunction exit=${cr.code} ${cr.out.slice(0, 220)}`);
  const cj = jx(cr.out);
  const createdOk = cr.code === 0 && !/USE_ERROR|Invalid|error|FSS\./i.test(cr.out) && !!cj?.func_urn;

  // 验证函数确实存在
  let listed = false;
  if (createdOk) {
    const ls = jx(hc(["FunctionGraph", "ListFunctions", "--cli-region=" + REGION]).out);
    listed = (ls?.functions || []).some(f => f.func_name === funcName);
    out.push(`ListFunctions 命中=${listed} (total=${ls?.functions?.length ?? 0})`);

    // 删除：用不含版本/别名后缀的 URN（DeleteFunction 官方语义：含版本仅删该版本且禁删 latest）
    let baseUrn = cj?.func_urn || "";
    baseUrn = baseUrn.replace(/(:[^:]+)$/, ""); // 去掉末尾的 :latest 或 :<version>/:<alias>
    const dl = hc(["FunctionGraph", "DeleteFunction", "--cli-region=" + REGION, "--function_urn=" + baseUrn]);
    out.push(`DeleteFunction(baseUrn) exit=${dl.code} ${dl.out.slice(0, 160)}`);

    // 归零验证
    const ls2 = jx(hc(["FunctionGraph", "ListFunctions", "--cli-region=" + REGION]).out);
    const residue = (ls2?.functions || []).filter(f => f.func_name === funcName).length;
    out.push(`删除后残留=${residue} (total=${ls2?.functions?.length ?? 0})`);
    ok = createdOk && listed && dl.code === 0 && residue === 0;
  } else {
    out.push("CRE降 FAIL: " + cr.out.slice(0, 300));
  }
} catch (e) { out.push("THROW " + e.message); }
land(EVD, import.meta, "D3-S6", ok ? "PASS" : "FAIL",
  ok ? "FunctionGraph 函数 建→验证→删→归零(无版本后缀 URN)" : "FunctionGraph 定时任务 E2E 未闭环",
  out.join("\n"));
console.log("=== D3-S6 FIX DONE ===");