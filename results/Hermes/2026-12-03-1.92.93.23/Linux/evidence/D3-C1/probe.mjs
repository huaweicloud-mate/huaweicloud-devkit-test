// cloud-fix3.mjs — D3-C1 最终版(健壮JSON解析 jx + 完整归零) + D3-S6(timeout参数)
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const { spawnSync } = await import("node:child_process");
const { writeFileSync, mkdtempSync, readFileSync } = await import("node:fs");
const { join } = await import("node:path");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
function hc(args, extra={}){ const r=spawnSync(HCLOUD,args,{encoding:"utf8",timeout:180000,maxBuffer:32*1024*1024,...extra}); return {code:r.status,out:(r.stdout||"")+(r.stderr||"")}; }
// 提取第一个平衡 JSON（KooCLI multi-version 提示在 stdout 前缀）
function jx(s){ const i=s.indexOf('{'); if(i<0) return null; let d=0,is=false,esc=false; for(let j=i;j<s.length;j++){const c=s[j]; if(is){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')is=false;continue;} if(c==='"'){is=true;continue;} if(c==='{')d++; else if(c==='}'){d--; if(d===0){try{return JSON.parse(s.slice(i,j+1));}catch{return null;}}} } try{return JSON.parse(s.slice(i));}catch{return null;} }

// ---------- D3-C1 ----------
{
  const out=[]; let ok=false;
  let serverId=null, vpcId=null, subnetId=null, createdVpc=false;
  try {
    let fl = jx(hc(["ECS","ListFlavors","--cli-region=cn-north-4"]).out);
    let fls = (fl?.flavors||[]).filter(f=>+f.vcpus<=1 && +f.ram>0).map(f=>({id:f.id,vcpus:+f.vcpus,ram:+f.ram})).sort((a,b)=>a.vcpus-b.vcpus||a.ram-b.ram);
    const flavor = fls[0];
    out.push(`最小 flavor=${flavor?.id} (vcpus=${flavor?.vcpus} ram=${flavor?.ram})`);
    let imgs = jx(hc(["IMS","ListImages","--cli-region=cn-north-4","--__imagetype=gold","--status=active"]).out);
    const image = (imgs?.images||[])[0];
    out.push(`镜像=${image?.id} ${(image?.name||'').slice(0,24)}`);
    let vpcs = jx(hc(["VPC","ListVpcs","--cli-region=cn-north-4"]).out);
    let vpc = (vpcs?.vpcs||[])[0];
    if (!vpc) {
      const cv = hc(["VPC","CreateVpc","--cli-region=cn-north-4","--vpc.name=devkit-e2e-vpc","--vpc.cidr=192.168.0.0/16"]);
      const cj = jx(cv.out); vpcId = cj?.vpc?.id || null; vpc = vpcId?{id:vpcId}:null; createdVpc = !!vpc;
      out.push(`CreateVpc exit=${cv.code} id=${vpcId}`);
    } else { vpcId=vpc.id; }
    out.push(`VPC=${vpc?.id}`);
    let subnet=null;
    if (vpc) {
      let subs = jx(hc(["VPC","ListSubnets","--cli-region=cn-north-4","--vpc_id="+vpc.id]).out);
      subnet = (subs?.subnets||[])[0];
      if (!subnet) {
        const cs = hc(["VPC","CreateSubnet","--cli-region=cn-north-4","--subnet.name=devkit-e2e-subnet","--subnet.cidr=192.168.1.0/24","--subnet.gateway_ip=192.168.1.1","--subnet.vpc_id="+vpc.id]);
        const cj = jx(cs.out); subnetId = cj?.subnet?.id || null; subnet = subnetId?{id:subnetId}:null;
        out.push(`CreateSubnet exit=${cs.code} id=${subnetId}`);
      } else { subnetId=subnet.id; }
    }
    out.push(`子网=${subnet?.id}`);
    let sgs = jx(hc(["VPC","ListSecurityGroups","--cli-region=cn-north-4"]).out);
    const sg = (sgs?.security_groups||[])[0];
    out.push(`安全组=${sg?.id}`);
    if (flavor && image && vpc && subnet && sg) {
      const name = `devkit-e2e-${Date.now()}`;
      const cr = hc(["ECS","CreatePostPaidServers","--cli-region=cn-north-4",
        `--server.name=${name}`,`--server.flavorRef=${flavor.id}`,`--server.imageRef=${image.id}`,
        "--server.root_volume.volumetype=SSD",`--server.vpcid=${vpc.id}`,`--server.subnet_id=${subnet.id}`,
        `--server.security_groups.1.id=${sg.id}`]);
      out.push(`Create exit=${cr.code} ${cr.out.slice(0,220)}`);
      const cj = jx(cr.out);
      serverId = cj?.serverIds?.[0] || null;
      if (serverId && cj?.serverIds?.length) {
        let active=false, st="?";
        for (let i=0;i<24;i++){
          const ld=jx(hc(["ECS","ListServersDetails","--cli-region=cn-north-4","--server_id="+serverId]).out);
          const s=(ld?.servers||[])[0]; st=s?.status;
          if(['ACTIVE','ERROR','SHUTOFF'].includes(st)){ active = st==='ACTIVE'; break; }
          await new Promise(r=>setTimeout(r,15000));
        }
        out.push(`ECS 状态=${st} ACTIVE=${active}`);
        const del = hc(["ECS","DeleteServers","--cli-region=cn-north-4",`--servers.1.id=${serverId}`,"--delete_publicip=true","--delete_volume=true"]);
        out.push(`Delete exit=${del.code} ${del.out.slice(0,120)}`);
        const ld2=jx(hc(["ECS","ListServersDetails","--cli-region=cn-north-4","--server_id="+serverId]).out);
        const zero = !(ld2?.servers||[]).length;
        out.push(`ECS 归零=${zero}`);
        ok = active && zero;
      } else { out.push("CREATE_FAIL: "+cr.out.slice(0,400)); }
    } else { out.push(`前置缺失 flavor=${!!flavor} image=${!!image} vpc=${!!vpc} subnet=${!!subnet} sg=${!!sg}`); }
  } catch(e){ out.push("THROW "+e.message); }
  finally {
    try { if (subnetId) { const d=hc(["VPC","DeleteSubnet","--cli-region=cn-north-4","--vpc_id="+(vpcId||""),"--subnet_id="+subnetId]); out.push(`删子网 exit=${d.code} ${d.out.slice(0,100)}`);} }catch{}
    try { if (vpcId && createdVpc) { await new Promise(r=>setTimeout(r,3000)); const d=hc(["VPC","DeleteVpc","--cli-region=cn-north-4","--vpc_id="+vpcId]); out.push(`删VPC exit=${d.code} ${d.out.slice(0,100)}`);} }catch{}
  }
  land(EVD, import.meta, "D3-C1", ok?"PASS":"FAIL", ok?"ECS 最低配置 建→ACTIVE→删→归零":"ECS E2E 未闭环(见原因)", out.join("\n"));
}

// ---------- D3-S6 FunctionGraph（--timeout 必填） ----------
{
  const out=[]; let ok=false; let urn=null;
  try {
    const d = mkdtempSync("/tmp/fg4-");
    writeFileSync(join(d,"index.py"), "def handler(event, context):\n    return {'statusCode':200}\n");
    const py = `import zipfile; z=zipfile.ZipFile("${join(d,'index.zip')}","w"); z.write("${join(d,'index.py')}","index.py"); z.close()`;
    spawnSync("python3", ["-c", py], {encoding:"utf8", timeout:30000});
    const b64 = readFileSync(join(d,"index.zip")).toString("base64");
    const name=`devkit-fg-${Date.now()}`;
    const cr = hc(["FunctionGraph","CreateFunction","--cli-region=cn-north-4",
      `--func_name=${name}`,"--handler=index.handler","--memory_size=128","--package=default",
      "--runtime=Python3.9","--timeout=3",`--func_code.file=${b64}`]);
    out.push(`CreateFunction exit=${cr.code} ${cr.out.slice(0,240)}`);
    const cj = jx(cr.out);
    urn = cj?.func_urn || null;
    ok = cr.code===0 && !/USE_ERROR|Invalid parameter|error/i.test(cr.out);
    if (urn) { const dl = hc(["FunctionGraph","DeleteFunction","--cli-region=cn-north-4","--function_urn="+urn]); out.push(`Delete exit=${dl.code} ${dl.out.slice(0,120)}`); }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-S6", ok?"PASS":"FAIL", ok?"FunctionGraph 函数创建成功(func_code.file+timeout)":"FunctionGraph 创建异常", out.join("\n"));
}

console.log("=== CLOUD-FIX3 DONE ===");