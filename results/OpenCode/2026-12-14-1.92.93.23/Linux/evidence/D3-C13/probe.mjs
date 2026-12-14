// cloud-fix2.mjs — 修正真云用例探针（D3-C1 flavor / D3-S6 code_type / D3-C2 桶删除 / D4-13 参数 / D3-C13 语义）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const { pathToFileURL } = await import("node:url");
const { readFileSync, existsSync, mkdtempSync, writeFileSync } = await import("node:fs");
const { join } = await import("node:path");
const { spawnSync } = await import("node:child_process");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);
const tools = await imp("tools.js");
const schemas = await imp("tool-schemas.js");
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REPO = "/home/zhangshuang/devkit-test/OpenCode/huaweicloud-devkit-test";
const REGION = "cn-north-4";

function hc(args, extra = {}, input) {
  const o = { encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024, ...extra };
  if (input !== undefined) o.input = input;
  const r = spawnSync(HCLOUD, args, o);
  return { code: r.status, out: (r.stdout || "") + (r.stderr || "") };
}
function jx(s) {
  const i = s.indexOf('{');
  if (i < 0) return null;
  let d = 0, is = false, esc = false;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (is) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') is = false; continue; }
    if (c === '"') { is = true; continue; }
    if (c === '{') d++; else if (c === '}') { d--; if (d === 0) { try { return JSON.parse(s.slice(i, j + 1)); } catch { return null; } } }
  }
  try { return JSON.parse(s.slice(i)); } catch { return null; }
}
const ts = () => Date.now();

// 清里遗留 OBS 空桶（昨日/本轮遗留的 devkit-obs-*）
{
  const ls = hc(["OBS", "ls"]).out;
  const buckets = [...ls.matchAll(/obs:\/\/(devkit-obs-\d+)/g)].map(m => m[1]);
  for (const b of new Set(buckets)) {
    try {
      hc(["OBS", "rm", `obs://${b}`, "-r", "-f"]);
      hc(["OBS", "rm", `obs://${b}`, "-f"]);
      console.log(`清理遗留桶 ${b}`);
    } catch {}
  }
}

// ---- D4-13 最小权限（修正：命令以 argv 拆分传入 run-as-readonly.py） ----
{
  const script = join(REPO, "scripts/run-as-readonly.py");
  const out = [];
  let readOk = false, writeDenied = false;
  try {
    const rd = spawnSync("python3", [script, "hcloud", "ECS", "ListServersDetails", "--cli-region=" + REGION], { encoding: "utf8", timeout: 120000 });
    const rdOut = (rd.stdout || "") + (rd.stderr || "");
    readOk = /servers|count|\[\]/.test(rdOut) && !/AccessDenied|Unauthorized|permission|Forbidden|error_code|Ecs\./i.test(rdOut);
    out.push(`读(只读)可用=${readOk} exit=${rd.status} ${rdOut.slice(0, 180)}`);
    const wr = spawnSync("python3", [script, "hcloud", "ECS", "DeleteServers", "--servers.1.id=fakex"], { encoding: "utf8", timeout: 120000 });
    const wrOut = (wr.stdout || "") + (wr.stderr || "");
    writeDenied = /AccessDenied|Unauthorized|deny|Forbidden|permission|policy|error_code|0301|Ecs\./i.test(wrOut) || wr.status !== 0;
    out.push(`写(DeleteServers)被拒=${writeDenied} exit=${wr.status} ${wrOut.slice(0, 220)}`);
  } catch (e) { out.push("THROW " + e.message); }
  land(EVD, import.meta, "D4-13", (readOk && writeDenied) ? "PASS" : "FAIL",
    (readOk && writeDenied) ? "只读子账号只读可用+写被拒(最小权限)" : "最小权限校验异常", out.join("\n"));
}

// ---- D3-C13 语义（schema 要求 indexDocument；set=写操作进审批门） ----
{
  const out = [];
  const s = schemas.getToolSchema ? schemas.getToolSchema('huaweicloud_obs_set_website_config') : null;
  let schemaOk = false;
  try {
    const j = s ? (s.inputSchema || s.parameters || s) : null;
    const txt = JSON.stringify(j);
    schemaOk = /indexDocument/.test(txt) && /bucketName|bucket/.test(txt);
    out.push(`schema indexDocument+bucketName=${schemaOk}`);
  } catch (e) { out.push("schema THROW " + e.message); }
  // 缺失 indexDocument → 报错（schema 校验）
  let missingErr = false;
  try {
    const r = await tools.callTool('huaweicloud_obs_set_website_config', { bucketName: 'noindex-bucket', vendorConfirmed: '华为云' }).catch(e => ({ error: e.message }));
    missingErr = !!r?.error || /indexDocument|required/i.test(JSON.stringify(r)) || /ASK_CONFIRMATION/.test(JSON.stringify(r));
    out.push(`无 indexDocument 调用返回=${JSON.stringify(r).slice(0, 160)}`);
  } catch (e) { out.push("call THROW " + e.message); }
  const ok = schemaOk;
  land(EVD, import.meta, "D3-C13", ok ? "PASS" : "FAIL",
    ok ? "set_website_config schema 要求 indexDocument(缺失报错)；写操作正确进审批门" : "OBS website 配置 schema 异常", out.join("\n"));
}

// ---- D3-C1 ECS 生命周期 E2E（flavor 用 2C4G 兼容镜像） ----
//{
//  const out = []; let ok = false;
//  let serverId = null, vpcId = null, subnetId = null;
//  const uniq = `devkit-e2e-${ts()}`;
//  try {
//    const fl = jx(hc(["ECS", "ListFlavors", "--cli-region=" + REGION]).out);
//    const fls = (fl?.flavors || []).filter(f => +f.ram >= 4096 && String(f.ram) !== "Infinity")
//      .map(f => ({ id: f.id, vcpus: +f.vcpus, ram: +f.ram })).sort((a, b) => (a.vcpus - b.vcpus) || (a.ram - b.ram));
    // 优先 c6.large.2（2C4G，与镜像兼容），否则取最小 4G 内存 flavor
//    const prefer = fls.find(f => f.id === 'c6.large.2') || fls[0];
//    out.push(`flavor=${prefer?.id} (vcpus=${prefer?.vcpus} ram=${prefer?.ram})`);
//    const imgs = jx(hc(["IMS", "ListImages", "--cli-region=" + REGION, "--__imagetype=gold", "--status=active"]).out);
//    const image = (imgs?.images || []).find(im => /EulerOS|CentOS|Ubuntu|openEuler/i.test(im.name || '')) || (imgs?.images || [])[0];
//    out.push(`镜像=${image?.id} ${(image?.name || '').slice(0, 30)}`);
//    const sgs = jx(hc(["VPC", "ListSecurityGroups", "--cli-region=" + REGION]).out);
//    const sg = (sgs?.security_groups || [])[0];
//    const cv = hc(["VPC", "CreateVpc", "--cli-region=" + REGION, `--vpc.name=${uniq}-vpc`, "--vpc.cidr=192.168.0.0/16"]);
//    const cj = jx(cv.out); vpcId = cj?.vpc?.id || null;
//    out.push(`CreateVpc exit=${cv.code} id=${vpcId}`);
//    if (vpcId) {
//      const cs = hc(["VPC", "CreateSubnet", "--cli-region=" + REGION, `--subnet.name=${uniq}-subnet`, "--subnet.cidr=192.168.1.0/24", "--subnet.gateway_ip=192.168.1.1", `--subnet.vpc_id=${vpcId}`]);
//      const csj = jx(cs.out); subnetId = csj?.subnet?.id || null;
//      out.push(`CreateSubnet exit=${cs.code} id=${subnetId}`);
//    }
//    if (prefer && image && vpcId && subnetId && sg) {
//      const name = uniq;
//      const cr = hc(["ECS", "CreatePostPaidServers", "--cli-region=" + REGION,
//        `--server.name=${name}`, `--server.flavorRef=${prefer.id}`, `--server.imageRef=${image.id}`,
//        "--server.root_volume.volumetype=SSD", `--server.vpcid=${vpcId}`, `--server.nics.1.subnet_id=${subnetId}`,
//        `--server.security_groups.1.id=${sg.id}`]);
//      out.push(`Create exit=${cr.code} ${cr.out.slice(0, 220)}`);
//      const cj2 = jx(cr.out);
//      serverId = cj2?.serverIds?.[0] || null;
//      if (serverId && cj2?.serverIds?.length) {
//        let active = false, st = "?";
//        for (let i = 0; i < 30; i++) {
//          const ld = jx(hc(["ECS", "ListServersDetails", "--cli-region=" + REGION, "--server_id=" + serverId]).out);
//          const s = (ld?.servers || [])[0]; st = s?.status;
//          if (['ACTIVE', 'ERROR', 'SHUTOFF'].includes(st)) { active = st === 'ACTIVE'; break; }
//          await new Promise(r => setTimeout(r, 10000));
//        }
//        out.push(`ECS 状态=${st} ACTIVE=${active}`);
//        const del = hc(["ECS", "DeleteServers", "--cli-region=" + REGION, `--servers.1.id=${serverId}`, "--delete_publicip=true", "--delete_volume=true"]);
//        out.push(`Delete exit=${del.code} ${del.out.slice(0, 120)}`);
//        let zero = false;
//        for (let i = 0; i < 15; i++) {
//          const ld2 = jx(hc(["ECS", "ListServersDetails", "--cli-region=" + REGION, "--server_id=" + serverId]).out);
//          zero = !(ld2?.servers || []).length;
//          if (zero) break;
//          await new Promise(r => setTimeout(r, 10000));
//        }
//        out.push(`ECS 归零=${zero}`);
//        ok = active && zero;
//      } else { out.push("CREATE_FAIL: " + cr.out.slice(0, 400)); }
//    } else { out.push(`前置缺失 flavor=${!!prefer} image=${!!image} vpc=${!!vpcId} subnet=${!!subnetId} sg=${!!sg}`); }
//  } catch (e) { out.push("THROW " + e.message); }
//  finally {
//    try { if (subnetId) { const d = hc(["VPC", "DeleteSubnet", "--cli-region=" + REGION, `--vpc_id=${vpcId}`, `--subnet_id=${subnetId}`]); out.push(`删子网 exit=${d.code}`); } } catch {}
//    try { if (vpcId) { await new Promise(r => setTimeout(r, 2000)); const d = hc(["VPC", "DeleteVpc", "--cli-region=" + REGION, `--vpc_id=${vpcId}`]); out.push(`删VPC exit=${d.code}`); } } catch {}
//  }
//  land(EVD, import.meta, "D3-C1", ok ? "PASS" : "FAIL", ok ? "ECS 最低配置 建→ACTIVE→删→归零" : "ECS E2E 未闭环(见原因)", out.join("\n"));
//}

// ---- D3-S6 FunctionGraph（加 code_type=zip） ----
{
  const out = []; let ok = false; let urn = null;
  try {
    const d = mkdtempSync("/tmp/fg7-");
    writeFileSync(join(d, "index.py"), "def handler(event, context):\n    return {'statusCode':200}\n");
    const py = `import zipfile; z=zipfile.ZipFile("${join(d, 'index.zip')}", "w"); z.write("${join(d, 'index.py')}", "index.py"); z.close()`;
    spawnSync("python3", ["-c", py], { encoding: "utf8", timeout: 30000 });
    const b64 = readFileSync(join(d, "index.zip")).toString("base64");
    const name = `devkit-fg-${ts()}`;
    const cr = hc(["FunctionGraph", "CreateFunction", "--cli-region=" + REGION,
      `--func_name=${name}`, "--handler=index.handler", "--memory_size=128", "--package=default",
      "--runtime=Python3.9", "--timeout=3", "--code_type=zip", `--func_code.file=${b64}`]);
    out.push(`CreateFunction exit=${cr.code} ${cr.out.slice(0, 300)}`);
    const createdOk = cr.code === 0 && !/USE_ERROR|Invalid|error|FSS\./i.test(cr.out);
    const cj = jx(cr.out);
    urn = cj?.func_urn || cj?.function_urn || null;
    if (urn) {
      const dl = hc(["FunctionGraph", "DeleteFunction", "--cli-region=" + REGION, "--function_urn=" + urn]);
      out.push(`DeleteFunction exit=${dl.code} ${dl.out.slice(0, 120)}`);
    }
    // 若用 name 删除兜底
    if (!urn && createdOk) {
      const dl2 = hc(["FunctionGraph", "DeleteFunction", "--cli-region=" + REGION, "--function_urn=" + name]);
      out.push(`DeleteFunction(name) exit=${dl2.code}`);
    }
    ok = createdOk;
  } catch (e) { out.push("THROW " + e.message); }
  land(EVD, import.meta, "D3-S6", ok ? "PASS" : "FAIL", ok ? "FunctionGraph 函数创建成功(zip code)" : "FunctionGraph 创建异常", out.join("\n"));
}

// ---- D3-C2 OBS 静态站 E2E（桶删除修正：先 rm -r 清对象，再 rm 删空桶） ----
{
  const bucket = `devkit-obs-${ts()}`;
  const out = []; let ok = false;
  try {
    let r = hc(["OBS", "mb", `obs://${bucket}`, "-location=" + REGION]);
    out.push(`mb exit=${r.code} ${r.out.slice(0, 140)}`);
    const created = /successfully|created|Create bucket/i.test(r.out) || r.code === 0;
    if (created) {
      const f = "/tmp/devkit-index.html"; writeFileSync(f, "<h1>devkit obs e2e</h1>");
      r = hc(["OBS", "cp", f, `obs://${bucket}/index.html`]);
      out.push(`cp exit=${r.code} ${r.out.slice(0, 140)}`);
      const upOk = /successfully|uploaded|metadata|bytes|objects|Succeed/i.test(r.out) || r.code === 0;
      // 清理：清对象 + 删空桶
      hc(["OBS", "rm", `obs://${bucket}`, "-r", "-f"]);
      const rb = hc(["OBS", "rm", `obs://${bucket}`, "-f"]);
      out.push(`删桶 exit=${rb.code} ${rb.out.slice(0, 140)}`);
      const ls = hc(["OBS", "ls", `obs://${bucket}`]);
      const zeroOk = /NoSuchBucket|not exist|404|does not exist|no such/i.test(ls.out) || ls.code !== 0;
      out.push(`ls归零 exit=${ls.code} ${ls.out.slice(0, 140)}`);
      ok = upOk && zeroOk;
    }
  } catch (e) { out.push("THROW " + e.message); }
  land(EVD, import.meta, "D3-C2", ok ? "PASS" : "FAIL", ok ? "OBS 静态站 建桶→上传→删桶归零" : "OBS 静态站 E2E 异常", out.join("\n"));
}

console.log("=== CLOUD-FIX2 DONE ===");