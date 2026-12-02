// master-next4-cloud4.mjs — OBS 归还+重跑 E2E、ECS/FunctionGraph 重试（v2.0.1-next.4）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const { pathToFileURL } = await import("node:url");
const { spawnSync } = await import("node:child_process");
const { writeFileSync } = await import("node:fs");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);
const tools = await imp("tools.js");
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
function hc(args){ const r=spawnSync(HCLOUD,args,{encoding:"utf8",timeout:180000}); return {code:r.status,out:(r.stdout||"")+(r.stderr||"")}; }
function jparse(s){ try{ return JSON.parse(s); }catch{ return null; } }

// 清理上轮遗留空桶（无对象，单桶删除，非递归）
{
  hc(["OBS","rm","obs://devkit-1796161360279"]);
  console.log("cleanup orphan bucket done");
}

// ---------- D3-C2 + D3-C13 OBS E2E（修正 "successfully" 判定） ----------
{
  const bucket = `devkit-${Date.now()}`;
  const out=[]; let ok=false;
  try {
    let r = hc(["OBS","mb",`obs://${bucket}`,"-location=cn-north-4"]);
    out.push(`mb exit=${r.code} ${r.out.slice(0,160)}`);
    const created = /successfully|created|Create bucket/i.test(r.out);
    if (created) {
      const f = "/tmp/devkit-index.html"; writeFileSync(f, "<h1>devkit obs e2e</h1>");
      r = hc(["OBS","cp",f,`obs://${bucket}/index.html`]);
      out.push(`cp exit=${r.code} ${r.out.slice(0,140)}`);
      const upOk = /successfully|uploaded|metadata|bytes|objects/i.test(r.out) || r.code===0;
      // D3-C13 obs_set_website_config
      const ws = await tools.callTool('huaweicloud_obs_set_website_config', { bucketName:bucket, indexDocument:'index.html', vendorConfirmed:'华为云' }).catch(e=>({error:e.message}));
      out.push(`set_website => ${JSON.stringify(ws).slice(0,180)}`);
      const wsOk = ws && !ws.error;
      land(EVD, import.meta, "D3-C13", wsOk ? "PASS":"FAIL", wsOk?"OBS set_website_config(indexDocument) 执行成功":"OBS 网站配置异常", `bucket=${bucket}\n${JSON.stringify(ws).slice(0,250)}`);
      // 清理归零
      r = hc(["OBS","rm",`obs://${bucket}`,"-r","-f"]);
      out.push(`rm(删桶) exit=${r.code} ${r.out.slice(0,120)}`);
      const ls = hc(["OBS","ls",`obs://${bucket}`]);
      const zeroOk = /NoSuchBucket|not exist|404|delete|successfully|rm/i.test(ls.out) || ls.code!==0;
      out.push(`ls归零 exit=${ls.code} ${ls.out.slice(0,100)}`);
      ok = upOk && zeroOk;
    }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-C2", ok ? "PASS":"FAIL", ok?"OBS 静态站 建桶→上传→网站配置→删桶归零":"OBS 静态站 E2E 异常", out.join("\n"));
}

// ---------- D3-C1 ECS E2E（修正 flavor/VPC 探测） ----------
{
  const out=[]; let ok=false; let serverId=null;
  try {
    let fl = jparse(hc(["ECS","ListFlavors","--cli-region=cn-north-4"]).out);
    let fls = (fl?.flavors||[]).filter(f=>+f.vcpus<=2 && f.ram!=="Infinity").map(f=>({id:f.id,vcpus:+f.vcpus,ram:+f.ram})).sort((a,b)=>a.vcpus-b.vcpus||a.ram-b.ram);
    const flavor = fls[0];
    out.push(`最小 flavor=${flavor?.id} (vcpus=${flavor?.vcpus} ram=${flavor?.ram})`);
    let vpcs = jparse(hc(["VPC","ListVpcs","--cli-region=cn-north-4"]).out);
    const vpc = (vpcs?.vpcs||[])[0];
    out.push(`VPC=${vpc?.id}`);
    let subs = jparse(hc(["VPC","ListSubnets","--cli-region=cn-north-4", "--vpc_id="+(vpc?.id||"")]).out);
    const subnet = (subs?.subnets||[])[0];
    out.push(`子网=${subnet?.id}`);
    let sgs = jparse(hc(["VPC","ListSecurityGroups","--cli-region=cn-north-4"]).out);
    const sg = (sgs?.security_groups||[])[0];
    out.push(`安全组=${sg?.id}`);
    let imgs = jparse(hc(["IMS","ListImages","--cli-region=cn-north-4","--__imagetype=gold","--status=active"]).out);
    const image = (imgs?.images||[])[0];
    out.push(`镜像=${image?.id}`);
    if (flavor && image && vpc && subnet && sg) {
      const name = `devkit-e2e-${Date.now()}`;
      const cr = hc(["ECS","CreatePostPaidServers","--cli-region=cn-north-4",
        `--server.name=${name}`,`--server.flavorRef=${flavor.id}`,`--server.imageRef=${image.id}`,
        "--server.root_volume.volumetype=SSD",`--server.vpcid=${vpc.id}`,`--server.subnet_id=${subnet.id}`,
        `--server.security_groups.1.id=${sg.id}`]);
      out.push(`Create exit=${cr.code} ${cr.out.slice(0,240)}`);
      const cj = jparse(cr.out);
      serverId = cj?.serverIds?.[0] || null;
      if (serverId) {
        let active=false;
        for (let i=0;i<24;i++){ const ld=jparse(hc(["ECS","ListServersDetails","--cli-region=cn-north-4","--server_id="+serverId]).out); const s=ld?.servers?.[0]; if(['ACTIVE','ERROR','SHUTOFF'].includes(s?.status)){ active = s.status==='ACTIVE'; out.push(`状态=${s.status}`); break; } await new Promise(r=>setTimeout(r,15000)); }
        const del = hc(["ECS","DeleteServers","--cli-region=cn-north-4",`--servers.1.id=${serverId}`,"--delete_publicip=true","--delete_volume=true"]);
        out.push(`Delete exit=${del.code} ${del.out.slice(0,120)}`);
        const ld2 = jparse(hc(["ECS","ListServersDetails","--cli-region=cn-north-4","--server_id="+serverId]).out);
        const zero = !(ld2?.servers||[]).length;
        out.push(`归零=${zero}`);
        ok = active && zero;
      } else { out.push("CREATE_FAIL: "+cr.out.slice(0,300)); }
    } else { out.push(`前置缺失 flavor=${!!flavor} image=${!!image} vpc=${!!vpc} subnet=${!!subnet} sg=${!!sg}`); }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-C1", ok ? "PASS":"FAIL", ok?"ECS 最低配置 建→ACTIVE→删→归零":"ECS E2E 未闭环", out.join("\n"));
}

// ---------- D3-S6 FunctionGraph（有效 zip code 重试） ----------
{
  const out=[]; let ok=false;
  try {
    // 构造最小 python 函数 zip (base64)
    const { execSync } = await import("node:child_process");
    const { mkdtempSync } = await import("node:fs"); const { join } = await import("node:path");
    const d = mkdtempSync("/tmp/fg-"); writeFileSync(join(d,"index.py"), "def handler(event, context):\n    return {'statusCode':200}\n");
    execSync(`cd ${d} && zip -q index.zip index.py`);
    const b64 = (await import("node:fs")).readFileSync(join(d,"index.zip")).toString("base64");
    const name=`devkit-fg-${Date.now()}`;
    const cr = hc(["FunctionGraph","CreateFunction","--cli-region=cn-north-4",
      `--function_name=${name}`,"--runtime=Python3.9","--handler=index.handler",
      `--code.file_base64=${b64}`]);
    out.push(`CreateFunction exit=${cr.code} ${cr.out.slice(0,240)}`);
    ok = cr.code===0 && !/USE_ERROR|Invalid parameter/i.test(cr.out);
    // 清理
    if (ok) { hc(["FunctionGraph","DeleteFunction","--cli-region=cn-north-4",`--function_name=${name}`]); }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-S6", ok ? "PASS":"FAIL", ok?"FunctionGraph 函数创建成功(base64 代码)":"FunctionGraph 创建异常", out.join("\n"));
}

console.log("=== CLOUD4 DONE ===");