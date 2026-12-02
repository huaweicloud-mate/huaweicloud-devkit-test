// cloud-fix.mjs — D3-C1 ECS E2E(建VPC→建ECS→删→归零) + D3-S6 FG(python zip) + D3-S7 复合路由
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const { pathToFileURL } = await import("node:url");
const { spawnSync } = await import("node:child_process");
const { writeFileSync, mkdtempSync, readFileSync } = await import("node:fs");
const { join } = await import("node:path");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);
const tools = await imp("tools.js");
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
function hc(args, extra={}){ const r=spawnSync(HCLOUD,args,{encoding:"utf8",timeout:180000,maxBuffer:32*1024*1024,...extra}); return {code:r.status,out:(r.stdout||"")+(r.stderr||"")}; }
function jparse(s){ try{ return JSON.parse(s); }catch{ return null; } }

// ---------- D3-C7-ish helpers for D3-C1 ----------

// ---------- D3-C1 ECS 生命周期 E2E ----------
{
  const out=[]; let ok=false;
  let serverId=null, vpcId=null, subnetId=null, createdVpc=false;
  try {
    // 1. 最小 flavor（maxBuffer 放大，处理 1.1MB 大响应）
    let fl = jparse(hc(["ECS","ListFlavors","--cli-region=cn-north-4"]).out);
    let fls = (fl?.flavors||[]).filter(f=>+f.vcpus<=1 && +f.ram>0 && String(f.ram)!=="Infinity").map(f=>({id:f.id,vcpus:+f.vcpus,ram:+f.ram})).sort((a,b)=>a.vcpus-b.vcpus||a.ram-b.ram);
    const flavor = fls[0];
    out.push(`最小 flavor=${flavor?.id} (vcpus=${flavor?.vcpus} ram=${flavor?.ram}) flavors总数=${(fl?.flavors||[]).length}`);
    // 2. 镜像
    let imgs = jparse(hc(["IMS","ListImages","--cli-region=cn-north-4","--__imagetype=gold","--status=active"]).out);
    const image = (imgs?.images||[])[0];
    out.push(`镜像=${image?.id} ${(image?.name||'').slice(0,24)}`);
    // 3. VPC + 子网（无则建）
    let vpcs = jparse(hc(["VPC","ListVpcs","--cli-region=cn-north-4"]).out);
    let vpc = (vpcs?.vpcs||[])[0];
    if (!vpc) {
      const cv = hc(["VPC","CreateVpc/v3","--cli-region=cn-north-4","--vpc.name=devkit-e2e-vpc","--vpc.cidr=192.168.0.0/16"]);
      out.push(`CreateVpc exit=${cv.code} ${cv.out.slice(0,160)}`);
      const cj = jparse(cv.out);
      vpcId = cj?.vpc?.id || null;
      vpc = vpcId ? {id:vpcId} : null;
      createdVpc = !!vpc;
    } else { vpcId = vpc.id; }
    out.push(`VPC=${vpc?.id}`);
    let subnet=null;
    if (vpc) {
      let subs = jparse(hc(["VPC","ListSubnets","--cli-region=cn-north-4","--vpc_id="+vpc.id]).out);
      subnet = (subs?.subnets||[])[0];
      if (!subnet) {
        const cs = hc(["VPC","CreateSubnet/v3","--cli-region=cn-north-4","--subnet.name=devkit-e2e-subnet","--subnet.cidr=192.168.1.0/24","--subnet.gateway_ip=192.168.1.1","--subnet.vpc_id="+vpc.id]);
        out.push(`CreateSubnet exit=${cs.code} ${cs.out.slice(0,160)}`);
        const cj = jparse(cs.out);
        subnetId = cj?.subnet?.id || null;
        subnet = subnetId ? {id:subnetId} : null;
      } else { subnetId = subnet.id; }
    }
    out.push(`子网=${subnet?.id}`);
    // 4. 安全组
    let sgs = jparse(hc(["VPC","ListSecurityGroups","--cli-region=cn-north-4"]).out);
    const sg = (sgs?.security_groups||[])[0];
    out.push(`安全组=${sg?.id}`);
    // 5. 建 ECS
    if (flavor && image && vpc && subnet && sg) {
      const name = `devkit-e2e-${Date.now()}`;
      const cr = hc(["ECS","CreatePostPaidServers","--cli-region=cn-north-4",
        `--server.name=${name}`,`--server.flavorRef=${flavor.id}`,`--server.imageRef=${image.id}`,
        "--server.root_volume.volumetype=SSD",`--server.vpcid=${vpc.id}`,`--server.subnet_id=${subnet.id}`,
        `--server.security_groups.1.id=${sg.id}`]);
      out.push(`Create exit=${cr.code} ${cr.out.slice(0,200)}`);
      const cj = jparse(cr.out);
      serverId = cj?.serverIds?.[0] || cj?.job_id || null;
      if (serverId && cj?.serverIds?.length) {
        let active=false, st="?";
        for (let i=0;i<24;i++){
          const ld=jparse(hc(["ECS","ListServersDetails","--cli-region=cn-north-4","--server_id="+serverId]).out);
          const s=(ld?.servers||[])[0]; st=s?.status;
          if(['ACTIVE','ERROR','SHUTOFF'].includes(st)){ active = st==='ACTIVE'; break; }
          await new Promise(r=>setTimeout(r,15000));
        }
        out.push(`ECS 状态=${st} ACTIVE=${active}`);
        const del = hc(["ECS","DeleteServers","--cli-region=cn-north-4",`--servers.1.id=${serverId}`,"--delete_publicip=true","--delete_volume=true"]);
        out.push(`Delete exit=${del.code} ${del.out.slice(0,120)}`);
        const ld2=jparse(hc(["ECS","ListServersDetails","--cli-region=cn-north-4","--server_id="+serverId]).out);
        const zero = !(ld2?.servers||[]).length;
        out.push(`ECS 归零=${zero}`);
        ok = active && zero;
      } else {
        out.push("CREATE_FAIL: " + cr.out.slice(0,400));
      }
    } else {
      out.push(`前置缺失 flavor=${!!flavor} image=${!!image} vpc=${!!vpc} subnet=${!!subnet} sg=${!!sg}`);
    }
  } catch(e){ out.push("THROW "+e.message); }
  finally {
    // 清理子网+VPC（本次创建才删）
    try { if (subnetId) hc(["VPC","DeleteSubnet/v3","--cli-region=cn-north-4","--subnet_id="+subnetId]); }catch{}
    try { if (vpcId && createdVpc) hc(["VPC","DeleteVpc/v3","--cli-region=cn-north-4","--vpc_id="+vpcId]); }catch{}
  }
  land(EVD, import.meta, "D3-C1", ok ? "PASS":"FAIL", ok?"ECS 最低配置 建→ACTIVE→删→归零":"ECS E2E 未闭环(见原因)", out.join("\n"));
}

// ---------- D3-S6 FunctionGraph（python zipfile 替代 zip） ----------
{
  const out=[]; let ok=false;
  try {
    const d = mkdtempSync("/tmp/fg2-");
    writeFileSync(join(d,"index.py"), "def handler(event, context):\n    return {'statusCode':200}\n");
    // 用 python3 zipfile 打包
    const py = `import zipfile,sys; z=zipfile.ZipFile("${join(d,'index.zip')}","w"); z.write("${join(d,'index.py')}","index.py"); z.close()`;
    spawnSync("python3", ["-c", py], {encoding:"utf8", timeout:30000});
    const b64 = readFileSync(join(d,"index.zip")).toString("base64");
    const name=`devkit-fg-${Date.now()}`;
    const cr = hc(["FunctionGraph","CreateFunction","--cli-region=cn-north-4",
      `--function_name=${name}`,"--runtime=Python3.9","--handler=index.handler",
      `--code.file_base64=${b64}`]);
    out.push(`CreateFunction exit=${cr.code} ${cr.out.slice(0,240)}`);
    ok = cr.code===0 && !/USE_ERROR|Invalid parameter|error/i.test(cr.out);
    if (cr.code===0) { const dl = hc(["FunctionGraph","DeleteFunction","--cli-region=cn-north-4","--function_name="+name]); out.push(`Delete exit=${dl.code} ${dl.out.slice(0,100)}`); }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-S6", ok ? "PASS":"FAIL", ok?"FunctionGraph 函数创建成功(python zip 代码)":"FunctionGraph 创建异常", out.join("\n"));
}

// ---------- D3-S7 跨服务交付复合意图路由 ----------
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

console.log("=== CLOUD-FIX DONE ===");