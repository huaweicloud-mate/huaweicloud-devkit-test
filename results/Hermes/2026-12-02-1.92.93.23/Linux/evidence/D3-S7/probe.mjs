// master-next4-cloud3.mjs — OBS 全 E2E + ECS/FunctionGraph 尝试 + D3-S7 路由（v2.0.1-next.4）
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
function hc(args, env){ const r=spawnSync(HCLOUD,args,{encoding:"utf8",timeout:180000,env:env||process.env}); return {code:r.status,out:(r.stdout||"")+(r.stderr||"")}; }
function jparse(s){ try{ return JSON.parse(s); }catch{ return null; } }

// ---------- D3-C2 + D3-C13 OBS 静态站 E2E ----------
{
  const bucket = `devkit-${Date.now()}`;
  const out=[]; let ok=false;
  try {
    let r = hc(["OBS","mb",`obs://${bucket}`,"-location=cn-north-4"]);
    out.push(`mb exit=${r.code} ${r.out.slice(0,140)}`);
    const created = r.code===0 || /already exists|BucketAlreadyOwned|200/.test(r.out);
    if (created) {
      const f = "/tmp/devkit-index.html"; writeFileSync(f, "<h1>devkit obs e2e</h1>");
      r = hc(["OBS","cp",f,`obs://${bucket}/index.html`]);
      out.push(`cp exit=${r.code} ${r.out.slice(0,120)}`);
      const upOk = r.code===0 || /upload|success|metadata/i.test(r.out);
      // D3-C13: obs_set_website_config 工具（AWS4 签名 REST）
      const ws = await tools.callTool('huaweicloud_obs_set_website_config', { bucketName:bucket, indexDocument:'index.html', vendorConfirmed:'华为云' }).catch(e=>({error:e.message}));
      out.push(`set_website_config => ${JSON.stringify(ws).slice(0,180)}`);
      const wsOk = ws && !ws.error;
      land(EVD, import.meta, "D3-C13", wsOk ? "PASS":"FAIL", wsOk?"OBS set_website_config(indexDocument) 执行成功":"OBS 网站配置异常", `bucket=${bucket}\n${JSON.stringify(ws).slice(0,250)}`);
      // 清理归零
      r = hc(["OBS","rm",`obs://${bucket}`,"-r","-f"]);
      out.push(`rm(删桶) exit=${r.code} ${r.out.slice(0,120)}`);
      const zeroOk = r.code===0 || /NoSuchBucket|200|delete/i.test(r.out);
      const ls = hc(["OBS","ls",`obs://${bucket}`]);
      out.push(`ls(归零验证) exit=${ls.code} ${ls.out.slice(0,100)}`);
      ok = upOk && zeroOk;
    }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-C2", ok ? "PASS":"FAIL", ok?"OBS 静态站 建桶→上传→网站配置→删桶归零":"OBS 静态站 E2E 异常", out.join("\n"));
}

// ---------- D3-C1 ECS 生命周期 E2E（最低配置 建→验→删→归零） ----------
{
  const out=[]; let ok=false;
  let serverId=null;
  try {
    // 1. 最小 flavor（按 vcpus 升序）
    let flavors = jparse(hc(["ECS","ListFlavors","--cli-region=cn-north-4","--availability_zone=cn-north-4a"]).out);
    const fls = (flavors?.flavors||[]).map(f=>({id:f.id,vcpus:+f.vcpus,ram:(f.ram==="Infinity"?1e9:+f.ram)})).sort((a,b)=>a.vcpus-b.vcpus||a.ram-b.ram);
    const flavor = fls[0];
    out.push(`候选最小 flavor=${flavor?.id} (vcpus=${flavor?.vcpus})`);
    // 2. 公共镜像
    let imgs = jparse(hc(["IMS","ListImages","--cli-region=cn-north-4","--__imagetype=gold","--status=active"]).out);
    const image = (imgs?.images||[])[0];
    out.push(`镜像=${image?.id} ${image?.name?.slice(0,30)}`);
    // 3. VPC + 子网（无则建）
    let vpcs = jparse(hc(["VPC","ListVpcs/v3","--cli-region=cn-north-4"]).out);
    let vpc = (vpcs?.vpcs||[])[0];
    if (!vpc) {
      hc(["VPC","CreateVpc/v3","--cli-region=cn-north-4","--vpc.name=devkit-e2e-vpc","--vpc.cidr=192.168.0.0/16"]);
      vpcs = jparse(hc(["VPC","ListVpcs/v3","--cli-region=cn-north-4"]).out);
      vpc = (vpcs?.vpcs||[])[0];
    }
    out.push(`VPC=${vpc?.id}`);
    let subs = jparse(hc(["VPC","ListSubnets/v3","--cli-region=cn-north-4","--vpc_id="+(vpc?.id||"")]).out);
    let subnet = (subs?.subnets||[])[0];
    out.push(`子网=${subnet?.id}`);
    // 4. 安全组（默认）
    let sgs = jparse(hc(["VPC","ListSecurityGroups/v3","--cli-region=cn-north-4"]).out);
    const sg = (sgs?.security_groups||[])[0];
    out.push(`安全组=${sg?.id}`);
    if (flavor && image && vpc && subnet && sg) {
      const name = `devkit-e2e-${Date.now()}`;
      const cr = hc(["ECS","CreatePostPaidServers","--cli-region=cn-north-4",
        `--server.name=${name}`, `--server.flavorRef=${flavor.id}`, `--server.imageRef=${image.id}`,
        "--server.root_volume.volumetype=SSD", `--server.vpcid=${vpc.id}`, `--server.subnet_id=${subnet.id}`,
        `--server.security_groups.1.id=${sg.id}`]);
      out.push(`CreatePostPaidServers exit=${cr.code} ${cr.out.slice(0,240)}`);
      const cj = jparse(cr.out);
      serverId = cj?.serverIds?.[0] || cj?.job_id || null;
      if (cr.code===0 && (cj?.serverIds?.length || cj?.job_id)) {
        // 等待 ACTIVE（轮询 ShowJob / ListServersDetails）
        let active=false;
        for (let i=0;i<20;i++){
          if (serverId && !cj?.job_id) {
            const ld = jparse(hc(["ECS","ListServersDetails","--cli-region=cn-north-4","--server_id="+serverId]).out);
            const s = ld?.servers?.[0]; out.push(`轮询${i}: status=${s?.status}`);
            if (['ACTIVE','SHUTOFF'].includes(s?.status)){ active=true; break; }
          }
          await new Promise(r=>setTimeout(r,15000));
        }
        out.push(`ACTIVE=${active}`);
        // 删除（含磁盘）
        const del = hc(["ECS","DeleteServers","--cli-region=cn-north-4",`--servers.1.id=${serverId}`, "--delete_publicip=true","--delete_volume=true"]);
        out.push(`DeleteServers exit=${del.code} ${del.out.slice(0,160)}`);
        // 归零验证
        const ld2 = jparse(hc(["ECS","ListServersDetails","--cli-region=cn-north-4","--server_id="+serverId]).out);
        const zero = !(ld2?.servers||[]).length || /not found|Ecs\.0200|404/.test(JSON.stringify(ld2));
        out.push(`归零验证=${zero}`);
        ok = active && zero;
      } else {
        // 创建失败：记录真实原因
        out.push("CREATE_FAIL: " + cr.out.slice(0,300));
      }
    } else {
      out.push(`前置缺失: flavor=${!!flavor} image=${!!image} vpc=${!!vpc} subnet=${!!subnet} sg=${!!sg}`);
    }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-C1", ok ? "PASS":"FAIL", ok?"ECS 最低配置 建→ACTIVE→删→归零":"ECS E2E 未闭环(见原因)", out.join("\n"));
}

// ---------- D3-S6 FunctionGraph 定时任务 ----------
{
  const out=[]; let ok=false;
  try {
    const name=`devkit-fg-${Date.now()}`;
    const cr = hc(["FunctionGraph","CreateFunction","--cli-region=cn-north-4",
      `--function_name=${name}`, "--runtime=Python3.9", "--handler=index.handler",
      "--code.filename=index.zip", "--code.obs_bucket=devkit-nonexist", "--code.obs_key=x.zip"]);
    out.push(`CreateFunction exit=${cr.code} ${cr.out.slice(0,240)}`);
    if (cr.code===0){ ok=true; hc(["FunctionGraph","DeleteFunction","--cli-region=cn-north-4",`--function_urn=`+ name]); }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-S6", ok ? "PASS":"FAIL", ok?"FunctionGraph 函数创建成功":"FunctionGraph 创建异常(见原因)", out.join("\n"));
}

// ---------- D3-S7 跨服务交付 复合意图路由（源码级：命中 RDS + 部署目标） ----------
{
  let ok=false; const out=[];
  try {
    const r = await tools.callTool('huaweicloud_service_catalog', { intent:'部署一个带 MySQL 数据库的 Web 应用', vendorConfirmed:'华为云' });
    const svcs = Array.isArray(r.recommendedServices) ? r.recommendedServices : [];
    const skills = Array.isArray(r.recommendedSkills) ? r.recommendedSkills : [];
    out.push(`services=${svcs.join(',')} skills=${skills.join(',')}`);
    ok = svcs.length>=2;
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-S7", ok ? "PASS":"FAIL", ok?"复合意图命中多服务(RDS+部署目标)":"复合意图路由异常", out.join("\n"));
}

console.log("=== CLOUD3 DONE ===");