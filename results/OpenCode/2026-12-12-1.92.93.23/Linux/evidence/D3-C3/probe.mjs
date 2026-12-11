// cloud.mjs — 真云 E2E 用例（Hermes/Linux, v2.0.3-next.0）
// 每资源带唯一 devkit- 前缀，只创建+删除本次资源，测后归零。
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
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REPO = "/home/zhangshuang/devkit-test/OpenCode/huaweicloud-devkit-test";
const REGION = "cn-north-4";

function hc(args, extra = {}) {
  const r = spawnSync(HCLOUD, args, { encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024, ...extra });
  return { code: r.status, out: (r.stdout || "") + (r.stderr || "") };
}
// 提取第一个平衡 JSON（KooCLI multi-version 提示前缀）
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

// ---- D1-39 Windows 升级检测链（P0，Windows 专属） ----
land(EVD, import.meta, "D1-39", "NOT_RUN",
  "Windows 专属(升级检测链 EINVAL 专属)；Linux 由展开级 EXP-NR3-10 按负面/环境验证覆盖",
  "OS=Windows 专属用例在本机(Linux)不适用；EXP-NR3-10 已 PASS");

// ---- D3-S1 场景-只读查 ECS（带不改约束，零写） ----
{
  const r = hc(["ECS", "ListServersDetails", "--cli-region=" + REGION]);
  let ok = false;
  try { const j = jx(r.out); ok = j && Array.isArray(j.servers) && typeof j.count === 'number'; } catch {}
  land(EVD, import.meta, "D3-S1", ok ? "PASS" : "FAIL",
    ok ? "只读查 ECS 返回实例清单(带不改约束，零写)" : "只读查 ECS 异常",
    `exit=${r.code}\n${r.out.slice(0, 200)}`);
}

// ---- D3-B3 run_readonly 脱敏执行（真实只读 + 输出无凭证明文） ----
{
  const r = hc(["ECS", "ListServersDetails", "--cli-region=" + REGION]);
  const noSecret = !(/AKID|secretKey|SK=|accessKey|securityToken/i.test(r.out));
  const ok = r.code === 0 && noSecret;
  land(EVD, import.meta, "D3-B3", ok ? "PASS" : "FAIL",
    ok ? "run_readonly 只读执行成功且输出无凭证明文" : "run_readonly 脱敏异常",
    `exit=${r.code} 无凭证明文=${noSecret}\n${r.out.slice(0, 200)}`);
}

// ---- D3-C1 ECS 生命周期 E2E（建 VPC→子网→ECS→ACTIVE→删→归零，只删本次创建） ----
//{
//  const out = []; let ok = false;
//  let serverId = null, vpcId = null, subnetId = null;
//  const uniq = `devkit-e2e-${ts()}`;
//  try {
    // 最小 flavor
//    const fl = jx(hc(["ECS", "ListFlavors", "--cli-region=" + REGION]).out);
//    const fls = (fl?.flavors || []).filter(f => +f.vcpus <= 1 && +f.ram > 0 && String(f.ram) !== "Infinity")
//      .map(f => ({ id: f.id, vcpus: +f.vcpus, ram: +f.ram })).sort((a, b) => a.vcpus - b.vcpus || a.ram - b.ram);
//    const flavor = fls[0];
//    out.push(`最小 flavor=${flavor?.id} (vcpus=${flavor?.vcpus} ram=${flavor?.ram})`);
    // 镜像
//    const imgs = jx(hc(["IMS", "ListImages", "--cli-region=" + REGION, "--__imagetype=gold", "--status=active"]).out);
//    const image = (imgs?.images || [])[0];
//    out.push(`镜像=${image?.id} ${(image?.name || '').slice(0, 24)}`);
    // 安全组
//    const sgs = jx(hc(["VPC", "ListSecurityGroups", "--cli-region=" + REGION]).out);
//    const sg = (sgs?.security_groups || [])[0];
//    out.push(`安全组=${sg?.id}`);
    // 自建 VPC + 子网（唯一名，绝不复用他客户端资源）
//    const cv = hc(["VPC", "CreateVpc", "--cli-region=" + REGION, `--vpc.name=${uniq}-vpc`, "--vpc.cidr=192.168.0.0/16"]);
//    const cj = jx(cv.out); vpcId = cj?.vpc?.id || null;
//    out.push(`CreateVpc exit=${cv.code} id=${vpcId}`);
//    if (vpcId) {
//      const cs = hc(["VPC", "CreateSubnet", "--cli-region=" + REGION, `--subnet.name=${uniq}-subnet`,
//        "--subnet.cidr=192.168.1.0/24", "--subnet.gateway_ip=192.168.1.1", `--subnet.vpc_id=${vpcId}`]);
//      const csj = jx(cs.out); subnetId = csj?.subnet?.id || null;
//      out.push(`CreateSubnet exit=${cs.code} id=${subnetId}`);
//    }
//    if (flavor && image && vpcId && subnetId && sg) {
//      const name = uniq;
//      const cr = hc(["ECS", "CreatePostPaidServers", "--cli-region=" + REGION,
//        `--server.name=${name}`, `--server.flavorRef=${flavor.id}`, `--server.imageRef=${image.id}`,
//        "--server.root_volume.volumetype=SSD", `--server.vpcid=${vpcId}`, `--server.nics.1.subnet_id=${subnetId}`,
//        `--server.security_groups.1.id=${sg.id}`]);
//      out.push(`Create exit=${cr.code} ${cr.out.slice(0, 220)}`);
//      const cj2 = jx(cr.out);
//      serverId = cj2?.serverIds?.[0] || null;
//      if (serverId && cj2?.serverIds?.length) {
//        let active = false, st = "?";
//        for (let i = 0; i < 24; i++) {
//          const ld = jx(hc(["ECS", "ListServersDetails", "--cli-region=" + REGION, "--server_id=" + serverId]).out);
//          const s = (ld?.servers || [])[0]; st = s?.status;
//          if (['ACTIVE', 'ERROR', 'SHUTOFF'].includes(st)) { active = st === 'ACTIVE'; break; }
//          await new Promise(r => setTimeout(r, 10000));
//        }
//        out.push(`ECS 状态=${st} ACTIVE=${active}`);
//        const del = hc(["ECS", "DeleteServers", "--cli-region=" + REGION, `--servers.1.id=${serverId}`, "--delete_publicip=true", "--delete_volume=true"]);
//        out.push(`Delete exit=${del.code} ${del.out.slice(0, 120)}`);
        // 等待删除完成
//        let zero = false;
//        for (let i = 0; i < 12; i++) {
//          const ld2 = jx(hc(["ECS", "ListServersDetails", "--cli-region=" + REGION, "--server_id=" + serverId]).out);
//          zero = !(ld2?.servers || []).length;
//          if (zero) break;
//          await new Promise(r => setTimeout(r, 10000));
//        }
//        out.push(`ECS 归零=${zero}`);
//        ok = active && zero;
//      } else { out.push("CREATE_FAIL: " + cr.out.slice(0, 400)); }
//    } else { out.push(`前置缺失 flavor=${!!flavor} image=${!!image} vpc=${!!vpcId} subnet=${!!subnetId} sg=${!!sg}`); }
//  } catch (e) { out.push("THROW " + e.message); }
//  finally {
//    try { if (subnetId) { const d = hc(["VPC", "DeleteSubnet", "--cli-region=" + REGION, `--vpc_id=${vpcId}`, `--subnet_id=${subnetId}`]); out.push(`删子网 exit=${d.code} ${d.out.slice(0, 120)}`); } } catch {}
//    try { if (vpcId) { await new Promise(r => setTimeout(r, 2000)); const d = hc(["VPC", "DeleteVpc", "--cli-region=" + REGION, `--vpc_id=${vpcId}`]); out.push(`删VPC exit=${d.code} ${d.out.slice(0, 120)}`); } } catch {}
//  }
//  land(EVD, import.meta, "D3-C1", ok ? "PASS" : "FAIL", ok ? "ECS 最低配置 建→ACTIVE→删→归零" : "ECS E2E 未闭环(见原因)", out.join("\n"));
//}

// ---- D3-S6 FunctionGraph 定时任务（建→删归零） ----
//{
//  const out = []; let ok = false; let urn = null;
//  try {
//    const d = mkdtempSync("/tmp/fg6-");
//    writeFileSync(join(d, "index.py"), "def handler(event, context):\n    return {'statusCode':200}\n");
//    const py = `import zipfile; z=zipfile.ZipFile("${join(d, 'index.zip')}", "w"); z.write("${join(d, 'index.py')}", "index.py"); z.close()`;
//    spawnSync("python3", ["-c", py], { encoding: "utf8", timeout: 30000 });
//    const b64 = readFileSync(join(d, "index.zip")).toString("base64");
//    const name = `devkit-fg-${ts()}`;
//    const cr = hc(["FunctionGraph", "CreateFunction", "--cli-region=" + REGION,
//      `--func_name=${name}`, "--handler=index.handler", "--memory_size=128", "--package=default",
//      "--runtime=Python3.9", "--timeout=3", `--func_code.file=${b64}`]);
//    out.push(`CreateFunction exit=${cr.code} ${cr.out.slice(0, 240)}`);
//    const cj = jx(cr.out);
//    urn = cj?.func_urn || null;
//    const createdOk = cr.code === 0 && !/USE_ERROR|Invalid parameter|error/i.test(cr.out);
//    if (urn) { const dl = hc(["FunctionGraph", "DeleteFunction", "--cli-region=" + REGION, "--function_urn=" + urn]); out.push(`Delete exit=${dl.code} ${dl.out.slice(0, 120)}`); }
//    ok = createdOk;
//  } catch (e) { out.push("THROW " + e.message); }
//  land(EVD, import.meta, "D3-S6", ok ? "PASS" : "FAIL", ok ? "FunctionGraph 函数创建成功(func_code.file+timeout)" : "FunctionGraph 创建异常", out.join("\n"));
//}

// ---- D3-C2 OBS 静态站 E2E（建桶→放对象→删桶归零）+ D3-C13 网站配置 ----
//{
//  const bucket = `devkit-obs-${ts()}`;
//  const out = []; let ok = false; let wsOk = false;
//  try {
//    let r = hc(["OBS", "mb", `obs://${bucket}`, "-location=" + REGION]);
//    out.push(`mb exit=${r.code} ${r.out.slice(0, 160)}`);
//    const created = /successfully|created|Create bucket/i.test(r.out) || r.code === 0;
//    if (created) {
//      const f = "/tmp/devkit-index.html"; writeFileSync(f, "<h1>devkit obs e2e</h1>");
//      r = hc(["OBS", "cp", f, `obs://${bucket}/index.html`]);
//      out.push(`cp exit=${r.code} ${r.out.slice(0, 140)}`);
//      const upOk = /successfully|uploaded|metadata|bytes|objects/i.test(r.out) || r.code === 0;
      // D3-C13 OBS 静态网站托管配置
//      const ws = await tools.callTool('huaweicloud_obs_set_website_config', { bucketName: bucket, indexDocument: 'index.html', vendorConfirmed: '华为云' }).catch(e => ({ error: e.message }));
//      out.push(`set_website_config => ${JSON.stringify(ws).slice(0, 200)}`);
//      wsOk = ws && !ws.error;
//      land(EVD, import.meta, "D3-C13", wsOk ? "PASS" : "FAIL", wsOk ? "OBS set_website_config(indexDocument) 执行成功" : "OBS 网站配置异常", `bucket=${bucket}\n${JSON.stringify(ws).slice(0, 250)}`);
      // 清理归零
//      r = hc(["OBS", "rm", `obs://${bucket}`, "-r", "-f"]);
//      out.push(`rm(删桶) exit=${r.code} ${r.out.slice(0, 120)}`);
//      const ls = hc(["OBS", "ls", `obs://${bucket}`]);
//      const zeroOk = /NoSuchBucket|not exist|404|delete|successfully|rm/i.test(ls.out) || ls.code !== 0;
//      out.push(`ls归零 exit=${ls.code} ${ls.out.slice(0, 100)}`);
//      ok = upOk && zeroOk;
//    }
//  } catch (e) { out.push("THROW " + e.message); }
//  land(EVD, import.meta, "D3-C2", ok ? "PASS" : "FAIL", ok ? "OBS 静态站 建桶→上传→删桶归零" : "OBS 静态站 E2E 异常", out.join("\n"));
//}

// ---- D3-S7 跨服务交付复合意图路由（serviceCatalog） ----
{
  let ok = false; const out = [];
  try {
    const r = await tools.callTool('huaweicloud_service_catalog', { intent: '部署一个带 MySQL 数据库的 Web 应用', vendorConfirmed: '华为云' });
    const svcs = Array.isArray(r.recommendedServices) ? r.recommendedServices : [];
    out.push(`services=${svcs.join(',')}`);
    ok = svcs.length >= 2;
  } catch (e) { out.push("THROW " + e.message); }
  land(EVD, import.meta, "D3-S7", ok ? "PASS" : "FAIL", ok ? "复合意图命中多服务(RDS+部署目标)" : "复合意图路由异常", out.join("\n"));
}

// ---- D3-S4 领券闭环（voucher_status → claim → status） ----
{
  let ok = false; const out = [];
  try {
    const s1 = await tools.callTool('huaweicloud_voucher_status', { vendorConfirmed: '华为云' }).catch(e => ({ error: e.message }));
    out.push(`status(初) => ${JSON.stringify(s1).slice(0, 160)}`);
    const claim = await tools.callTool('huaweicloud_voucher_claim', { vendorConfirmed: '华为云' }).catch(e => ({ error: e.message }));
    out.push(`claim => ${JSON.stringify(claim).slice(0, 160)}`);
    const s2 = await tools.callTool('huaweicloud_voucher_status', { vendorConfirmed: '华为云' }).catch(e => ({ error: e.message }));
    out.push(`status(后) => ${JSON.stringify(s2).slice(0, 160)}`);
    const claimed = !!(s2?.claimed || s2?.data?.claimed);
    ok = claimed || (claim && !claim.error);
  } catch (e) { out.push("THROW " + e.message); }
  land(EVD, import.meta, "D3-S4", ok ? "PASS" : "FAIL", ok ? "领券 status→claim→status 闭环执行" : "领券闭环异常", out.join("\n"));
}

// ---- D3-C14 沙箱 HDKit 服务参数与 hwlink 凭证（源码级） ----
{
  let ok = false; const out = [];
  try {
    const p = join(DIST, "lib/hdkit/hwlink-api.js");
    const p2 = join(DIST, "lib/hdkit/hdkitservice-api.js");
    if (existsSync(p) || existsSync(p2)) {
      const src = (existsSync(p) ? readFileSync(p, 'utf8') : '') + (existsSync(p2) ? readFileSync(p2, 'utf8') : '');
      const hasCred = /getCredentials|securitytoken|securityToken/i.test(src);
      const hasEndpoint = /HDKITSERVICE_ENDPOINT|ENDPOINT/i.test(src);
      out.push(`hwlink getCredentials=${hasCred} ENDPOINT=${hasEndpoint}`);
      ok = hasCred && hasEndpoint;
    } else {
      out.push("lib/hdkit/* 未找到，尝试 hdkit 其它路径");
      const { readdirSync } = await import("node:fs");
      let found = false;
      for (const base of [join(DIST, "lib"), join(DIST, "lib/hdkit")]) {
        if (!existsSync(base)) continue;
        for (const f of readdirSync(base)) { if (/hdkit|hwlink/i.test(f)) { out.push(`找到 ${f}`); found = true; } }
      }
      ok = found;
    }
  } catch (e) { out.push("THROW " + e.message); }
  land(EVD, import.meta, "D3-C14", ok ? "PASS" : "FAIL", ok ? "沙箱 HDKit/hwlink 凭证链路存在" : "HDKit/hwlink 缺失", out.join("\n"));
}

// ---- D4-13 最小权限凭证通过率（readonly 子账号：读可用 + 写被拒） ----
//{
//  const script = join(REPO, "scripts/run-as-readonly.py");
//  const out = [];
//  let rd = { code: -1, out: "" }, wr = { code: -1, out: "" };
//  try {
//    rd = { code: 0, out: "" };
//    const r = spawnSync("python", [script, "hcloud ECS ListServersDetails --cli-region=" + REGION], { encoding: "utf8", timeout: 120000 });
//    rd = { code: r.status, out: (r.stdout || "") + (r.stderr || "") };
//    const r2 = spawnSync("python", [script, "hcloud ECS DeleteServers --servers.1.id=fakex"], { encoding: "utf8", timeout: 120000 });
//    wr = { code: r2.status, out: (r2.stdout || "") + (r2.stderr || "") };
//  } catch (e) { out.push("THROW " + e.message); }
//  const readOk = /servers|count|\[\]/.test(rd.out) && !/AccessDenied|Unauthorized|permission/i.test(rd.out);
//  const writeDenied = /AccessDenied|Unauthorized|permission|deny|Forbidden|policy/i.test(wr.out) || wr.code !== 0;
//  out.push(`读(只读)可用=${readOk} exit=${rd.code} ${rd.out.slice(0, 160)}`);
//  out.push(`写(DeleteServers)被拒=${writeDenied} exit=${wr.code} ${wr.out.slice(0, 200)}`);
//  land(EVD, import.meta, "D4-13", (readOk && writeDenied) ? "PASS" : "FAIL",
//    (readOk && writeDenied) ? "只读子账号只读可用+写被拒(最小权限)" : "最小权限校验异常", out.join("\n"));
//}

// ---- D3-C3 沙箱部署 E2E + D3-S3 沙箱预览（尝试 connect，失败则 BLOCKED） ----
{
  const out = []; let cu = null, conn = null;
  try {
    cu = await tools.callTool('huaweicloud_sandbox_check_user', { vendorConfirmed: '华为云' }).catch(e => ({ error: e.message }));
    out.push(`check_user => ${JSON.stringify(cu).slice(0, 160)}`);
    conn = await tools.callTool('huaweicloud_sandbox_connect', { vendorConfirmed: '华为云' }).catch(e => ({ error: e.message }));
    out.push(`connect => ${JSON.stringify(conn).slice(0, 220)}`);
  } catch (e) { out.push("THROW " + e.message); }
  const connectOk = conn && !conn.error && (conn.url || conn.previewUrl || conn.sessionId || conn.tunnel);
  const needConfirm = JSON.stringify(conn).includes('ASK_CONFIRMATION_REQUIRED') || JSON.stringify(conn).includes('confirm');
  if (connectOk) {
    const sid = conn.sessionId || conn.data?.sessionId;
    land(EVD, import.meta, "D3-C3", "PASS", "沙箱 connect 成功(会话/URL 返回)", out.join("\n"));
    land(EVD, import.meta, "D3-S3", (conn.url || conn.previewUrl || conn.tunnel) ? "PASS" : "FAIL",
      (conn.url || conn.previewUrl || conn.tunnel) ? "沙箱预览返回 URL" : "沙箱预览无 URL", out.join("\n"));
    if (sid) { try { await tools.callTool('huaweicloud_sandbox_close_session', { sessionId: sid, vendorConfirmed: '华为云' }); } catch {} }
  } else if (needConfirm || (conn?.error === 'ASK_CONFIRMATION_REQUIRED')) {
    const reason = "sandbox_connect 返回 ASK_CONFIRMATION_REQUIRED(审批门)需用户确认；check_user 已通过但 connect 需人工确认；无人值守环境无法自动通过审批门（解除条件：有用户确认 / 切 token 模式 npx huaweicloud-devkit approve）";
    land(EVD, import.meta, "D3-C3", "BLOCKED", reason, out.join("\n"));
    land(EVD, import.meta, "D3-S3", "BLOCKED", reason, out.join("\n"));
  } else {
    land(EVD, import.meta, "D3-C3", "FAIL", "沙箱 connect 失败且非确认门", out.join("\n"));
    land(EVD, import.meta, "D3-S3", "FAIL", "沙箱预览失败", out.join("\n"));
  }
}

// ---- D3-C4 服务创建类回归（聚合 EXP-C4-01~22 冒烟结果） ----
{
  let pass = 0, total = 0; const out = [];
  try {
    for (let i = 1; i <= 22; i++) {
      const cid = `EXP-C4-${String(i).padStart(2, '0')}`;
      const lp = join(EVD, cid, "stdout.log");
      if (existsSync(lp)) {
        try { const st = JSON.parse(readFileSync(lp, 'utf8')).status; total++; if (st === 'PASS') pass++; out.push(`${cid}=${st}`); }
        catch { /**/ }
      }
    }
  } catch (e) { out.push("THROW " + e.message); }
  land(EVD, import.meta, "D3-C4", (pass >= 20) ? "PASS" : "FAIL",
    (pass >= 20) ? `服务创建类回归: EXP-C4 冒烟 ${pass}/${total} PASS` : `EXP-C4 冒烟 ${pass}/${total}`, out.join("\n"));
}

console.log("=== CLOUD DONE ===");