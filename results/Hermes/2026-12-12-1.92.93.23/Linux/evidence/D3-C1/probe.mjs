// d3c1-retry2.mjs — D3-C1 ECS 生命周期 E2E（修复删除时序 race：ACTIVE 后稳定等待 + 删除 job 失败重试）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const { spawnSync } = await import("node:child_process");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REGION = "cn-north-4";
const hc = (args) => { const r = spawnSync(HCLOUD, args, { encoding: "utf8", timeout: 180000, maxBuffer: 64*1024*1024 }); return { code: r.status, out: (r.stdout||"")+(r.stderr||"") }; };
const jx = (s) => { const i=s.indexOf('{'); if(i<0) return null; let d=0,is=false,esc=false; for(let j=i;j<s.length;j++){const c=s[j]; if(is){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')is=false;continue;} if(c==='"'){is=true;continue;} if(c==='{')d++;else if(c==='}'){d--;if(d===0){try{return JSON.parse(s.slice(i,j+1));}catch{return null;}}} } try{return JSON.parse(s.slice(i));}catch{return null;} };
const ts = () => Date.now();

const out = []; let ok = false;
let serverId=null, vpcId=null, subnetId=null;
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
  const sgs = jx(hc(["VPC","ListSecurityGroups","--cli-region="+REGION]).out);
  const sg = (sgs?.security_groups||[])[0];
  const cv = hc(["VPC","CreateVpc","--cli-region="+REGION,`--vpc.name=${uniq}-vpc`,"--vpc.cidr=192.168.0.0/16"]);
  const cj = jx(cv.out); vpcId = cj?.vpc?.id || null;
  out.push(`CreateVpc exit=${cv.code} id=${vpcId}`);
  if (vpcId) {
    const cs = hc(["VPC","CreateSubnet","--cli-region="+REGION,`--subnet.name=${uniq}-subnet`,"--subnet.cidr=192.168.1.0/24","--subnet.gateway_ip=192.168.1.1",`--subnet.vpc_id=${vpcId}`]);
    const csj = jx(cs.out); subnetId = csj?.subnet?.id || null;
    out.push(`CreateSubnet exit=${cs.code} id=${subnetId}`);
  }
  if (flavor && image && vpcId && subnetId && sg) {
    const cr = hc(["ECS","CreatePostPaidServers","--cli-region="+REGION,
      `--server.name=${uniq}`, `--server.flavorRef=${flavor.id}`, `--server.imageRef=${image.id}`,
      "--server.root_volume.volumetype=SSD", `--server.vpcid=${vpcId}`, `--server.nics.1.subnet_id=${subnetId}`,
      `--server.security_groups.1.id=${sg.id}`]);
    out.push(`Create exit=${cr.code} ${cr.out.slice(0,200)}`);
    const cj2 = jx(cr.out);
    serverId = cj2?.serverIds?.[0] || null;
    if (serverId && cj2?.serverIds?.length) {
      let active=false, st="?";
      for (let i=0;i<30;i++){ const ld=jx(hc(["ECS","ListServersDetails","--cli-region="+REGION,"--server_id="+serverId]).out); const s=(ld?.servers||[])[0]; st=s?.status; if(['ACTIVE','ERROR','SHUTOFF'].includes(st)){active=st==='ACTIVE';break;} await new Promise(r=>setTimeout(r,10000)); }
      out.push(`ECS 状态=${st} ACTIVE=${active}`);
      // 修复：ACTIVE 后稳定等待 20s，避免后端创建任务未收尾导致删除 job 报 "is creating"
      if (active) { out.push(`ACTIVE 后稳定等待 20s（防删除时序 race）`); await new Promise(r=>setTimeout(r,20000)); }

      // 删除（job 失败重试，最多 4 次）——真机执行，只删本次创建
      let delOk=false; let delOut="";
      for (let attempt=1; attempt<=4 && !delOk; attempt++) {
        const del = hc(["ECS","DeleteServers","--cli-region="+REGION,`--servers.1.id=${serverId}`,"--delete_publicip=true","--delete_volume=true"]);
        delOut = del.out.slice(0,160);
        const dj = jx(del.out);
        if (del.code===0 && dj?.job_id && !/can't be deleted|is creating/i.test(del.out)) { delOk=true; out.push(`Delete(第${attempt}次) exit=${del.code} ${delOut}`); break; }
        out.push(`Delete(第${attempt}次) 未成功 exit=${del.code} ${delOut}`);
        await new Promise(r=>setTimeout(r,15000));
      }
      // 归零断言：删异步 status=DELETED 会留列表，用 --name 过滤本项目名，统计非 DELETED 实例 count=0
      let zero=false;
      for (let i=0;i<18;i++){
        const ld2=jx(hc(["ECS","ListServersDetails","--cli-region="+REGION,"--name="+uniq]).out);
        const srv2=(ld2?.servers||[]);
        const nonDeleted=srv2.filter(s=>(s.status||'').toUpperCase()!=='DELETED');
        zero = nonDeleted.length===0;
        if(srv2.length) out.push(`name过滤残留=${srv2.length} 非DELETED=${nonDeleted.length} statuses=${srv2.map(s=>s.status).join(',')}`);
        if(zero)break;
        await new Promise(r=>setTimeout(r,10000));
      }
      out.push(`ECS 归零(非DELETED=0)=${zero}`);
      ok = active && delOk && zero;
    } else { out.push("CREATE_FAIL: "+cr.out.slice(0,400)); }
  } else { out.push(`前置缺失 flavor=${!!flavor} image=${!!image} vpc=${!!vpcId} subnet=${!!subnetId} sg=${!!sg}`); }
} catch(e){ out.push("THROW "+e.message); }
finally {
  try { if (subnetId) { const d=hc(["VPC","DeleteSubnet","--cli-region="+REGION,`--vpc_id=${vpcId}`,`--subnet_id=${subnetId}`]); out.push(`删子网 exit=${d.code}`); } } catch {}
  try { if (vpcId) { await new Promise(r=>setTimeout(r,2000)); const d=hc(["VPC","DeleteVpc","--cli-region="+REGION,`--vpc_id=${vpcId}`]); out.push(`删VPC exit=${d.code}`); } } catch {}
}
land(EVD, import.meta, "D3-C1", ok?"PASS":"FAIL", ok?"ECS 最低配置 建→ACTIVE→删→归零":"ECS E2E 未闭环(见原因)", out.join("\n"));
console.log("=== D3-C1 RETRY2 DONE ===");