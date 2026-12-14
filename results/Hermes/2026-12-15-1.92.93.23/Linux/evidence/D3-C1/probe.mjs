// d3c1-selfsg.mjs — D3-C1 ECS 生命周期 E2E（修复：自建安全组，避免 Pick [0] 命中残留/幽灵安全组）
// 全链路：建 VPC → 子网 → 安全组 → ECS(ACTIVE) → 删 ECS → 删安全组 → 删子网 → 删 VPC → 归零验证
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const { spawnSync } = await import("node:child_process");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REGION = "cn-north-4";
const hc = (args) => { const r = spawnSync(HCLOUD, args, { encoding: "utf8", timeout: 180000, maxBuffer: 64*1024*1024 }); return { code: r.status, out: (r.stdout||"")+(r.stderr||"") }; };
const jx = (s) => { const i=s.indexOf('{'); if(i<0) return null; let d=0,is=false,esc=false; for(let j=i;j<s.length;j++){const c=s[j]; if(is){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')is=false;continue;} if(c==='"'){is=true;continue;} if(c==='{')d++;else if(c==='}'){d--;if(d===0){try{return JSON.parse(s.slice(i,j+1));}catch{return null;}}} } try{return JSON.parse(s.slice(i));}catch{return null;} };
const ts = () => Date.now();
const SLP = (ms) => new Promise(r=>setTimeout(r,ms));

const out = []; let ok = false;
let serverId=null, vpcId=null, subnetId=null, sgId=null;
const uniq = `devkit-e2e-${ts()}`;
try {
  const fl = jx(hc(["ECS","ListFlavors","--cli-region="+REGION]).out);
  const fls = (fl?.flavors||[]).filter(f=>/^s?c[36]/.test(f.id) && +f.ram>=4096 && +f.vcpus>=2).sort((a,b)=> (a.vcpus-b.vcpus)||(a.ram-b.ram));
  const flavor = fls.find(f=>f.id==='c6.large.2') || fls[0];
  out.push(`flavor=${flavor?.id} (vcpus=${flavor?.vcpus} ram=${flavor?.ram})`);
  const imgs = jx(hc(["IMS","ListImages","--cli-region="+REGION,"--__imagetype=gold","--status=active"]).out);
  const all = (imgs?.images||[]);
  const pick = (arr, re, exclude) => arr.find(i=>re.test(i.name||'') && !exclude.test(i.name||''));
  let image = pick(all, /EulerOS/i, /for E|Arm|Tesla|Quadro|FPGA|GPU|BMS|裸金属|sdi/i)
    || pick(all, /CentOS|Ubuntu|openEuler|Debian/i, /Arm|Tesla|Quadro|FPGA|GPU|BMS|裸金属|sdi/i)
    || all[0];
  out.push(`镜像=${image?.id} ${(image?.name||'').slice(0,40)}`);

  // 1) 建 VPC
  const cv = hc(["VPC","CreateVpc","--cli-region="+REGION,`--vpc.name=${uniq}-vpc`,"--vpc.cidr=192.168.0.0/16"]);
  const cj = jx(cv.out); vpcId = cj?.vpc?.id || null;
  out.push(`CreateVpc exit=${cv.code} id=${vpcId}`);
  if (vpcId) {
    // 2) 建子网
    const cs = hc(["VPC","CreateSubnet","--cli-region="+REGION,`--subnet.name=${uniq}-subnet`,"--subnet.cidr=192.168.1.0/24","--subnet.gateway_ip=192.168.1.1",`--subnet.vpc_id=${vpcId}`]);
    const csj = jx(cs.out); subnetId = csj?.subnet?.id || null;
    out.push(`CreateSubnet exit=${cs.code} id=${subnetId}`);
  }
  // 3) 建安全组（自建，devkit 前缀，归属本次 VPC）
  if (vpcId) {
    const csg = hc(["VPC","CreateSecurityGroup","--cli-region="+REGION,`--security_group.name=${uniq}-sg`,`--security_group.description=devkit-e2e-selfsg`]);
    const csgj = jx(csg.out); sgId = csgj?.security_group?.id || null;
    out.push(`CreateSecurityGroup exit=${csg.code} id=${sgId} ${csg.out.slice(0,150)}`);
  }
  if (flavor && image && vpcId && subnetId && sgId) {
    const cr = hc(["ECS","CreatePostPaidServers","--cli-region="+REGION,
      `--server.name=${uniq}`, `--server.flavorRef=${flavor.id}`, `--server.imageRef=${image.id}`,
      "--server.root_volume.volumetype=SSD", `--server.vpcid=${vpcId}`, `--server.nics.1.subnet_id=${subnetId}`,
      `--server.security_groups.1.id=${sgId}`]);
    out.push(`Create exit=${cr.code} ${cr.out.slice(0,200)}`);
    const cj2 = jx(cr.out);
    serverId = cj2?.serverIds?.[0] || null;
    if (serverId && cj2?.serverIds?.length) {
      let active=false, st="?";
      for (let i=0;i<30;i++){ const ld=jx(hc(["ECS","ListServersDetails","--cli-region="+REGION,"--server_id="+serverId]).out); const s=(ld?.servers||[])[0]; st=s?.status; if(['ACTIVE','ERROR','SHUTOFF'].includes(st)){active=st==='ACTIVE';break;} await SLP(10000); }
      out.push(`ECS 状态=${st} ACTIVE=${active}`);
      if (active) { out.push(`ACTIVE 后稳定等待 20s（防删除时序 race）`); await SLP(20000); }
      let delOk=false; let delOut="";
      for (let attempt=1; attempt<=4 && !delOk; attempt++) {
        const del = hc(["ECS","DeleteServers","--cli-region="+REGION,`--servers.1.id=${serverId}`,"--delete_publicip=true","--delete_volume=true"]);
        delOut = del.out.slice(0,160);
        const dj = jx(del.out);
        if (del.code===0 && dj?.job_id && !/can't be deleted|is creating/i.test(del.out)) { delOk=true; out.push(`Delete(第${attempt}次) exit=${del.code} ${delOut}`); break; }
        out.push(`Delete(第${attempt}次) 未成功 exit=${del.code} ${delOut}`);
        await SLP(15000);
      }
      let zero=false;
      for (let i=0;i<18;i++){
        const ld2=jx(hc(["ECS","ListServersDetails","--cli-region="+REGION,"--name="+uniq]).out);
        const srv2=(ld2?.servers||[]);
        const nonDeleted=srv2.filter(s=>(s.status||'').toUpperCase()!=='DELETED');
        zero = nonDeleted.length===0;
        if(srv2.length) out.push(`name过滤残留=${srv2.length} 非DELETED=${nonDeleted.length} statuses=${srv2.map(s=>s.status).join(',')}`);
        if(zero)break;
        await SLP(10000);
      }
      out.push(`ECS 归零(非DELETED=0)=${zero}`);
      ok = active && delOk && zero;
    } else { out.push("CREATE_FAIL: "+cr.out.slice(0,400)); }
  } else { out.push(`前置缺失 flavor=${!!flavor} image=${!!image} vpc=${!!vpcId} subnet=${!!subnetId} sg=${!!sgId}`); }
} catch(e){ out.push("THROW "+e.message); }
finally {
  try { if (sgId) { await SLP(2000); const d=hc(["VPC","DeleteSecurityGroup","--cli-region="+REGION,`--security_group_id=${sgId}`]); out.push(`删安全组 exit=${d.code} ${d.out.slice(0,120)}`); } } catch {}
  try { if (subnetId) { const d=hc(["VPC","DeleteSubnet","--cli-region="+REGION,`--vpc_id=${vpcId}`,`--subnet_id=${subnetId}`]); out.push(`删子网 exit=${d.code}`); } } catch {}
  try { if (vpcId) { await SLP(2000); const d=hc(["VPC","DeleteVpc","--cli-region="+REGION,`--vpc_id=${vpcId}`]); out.push(`删VPC exit=${d.code}`); } } catch {}
}
land(EVD, import.meta, "D3-C1", ok?"PASS":"FAIL", ok?"ECS 最低配置 建→ACTIVE→删→归零(自建安全组)":"ECS E2E 未闭环(见原因)", out.join("\n"));
console.log("=== D3-C1 SELFSG DONE ===");