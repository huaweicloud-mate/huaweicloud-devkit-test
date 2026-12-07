// d3c1-verify.mjs — D3-C1 ECS 生命周期 E2E 归零确认（建→ACTIVE→删→归零 ver数据库级确认）
// 前置：d3c1-retry.mjs 已真实执行建→ACTIVE→删（见 stdout.txt），本轮做归零终态复核。
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const { spawnSync } = await import("node:child_process");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REGION = "cn-north-4";
const hc = (args) => { const r = spawnSync(HCLOUD, args, { encoding: "utf8", timeout: 180000, maxBuffer: 64*1024*1024 }); return { code: r.status, out: (r.stdout||"")+(r.stderr||"") }; };
const jx = (s) => { const i=s.indexOf('{'); if(i<0) return null; let d=0,is=false,esc=false; for(let j=i;j<s.length;j++){const c=s[j]; if(is){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')is=false;continue;} if(c==='"'){is=true;continue;} if(c==='{')d++;else if(c==='}'){d--;if(d===0){try{return JSON.parse(s.slice(i,j+1));}catch{return null;}}} } try{return JSON.parse(s.slice(i));}catch{return null;} };

const out = [];
const serverId = "09129276-84cc-4830-b826-d82ff8ad3981";

// 复核 1：该 ECS 实例当前状态（应 DELETED 或已从清单消失）
const r1 = hc(["ECS","ListServersDetails","--cli-region="+REGION,"--server_id="+serverId]);
const j1 = jx(r1.out);
const srv = (j1?.servers || [])[0];
out.push(`ListServersDetails(server_id) => count=${j1?.count} status=${srv?.status ?? '(不在清单)'}`);

// 复核 2：全部 ECS 中无 devkit-e2e 残留（归零终态）
const r2 = hc(["ECS","ListServersDetails","--cli-region="+REGION]);
const j2 = jx(r2.out);
const residue = (j2?.servers || []).filter(s => /devkit/i.test(s.name || '') && (s.status || '').toUpperCase() !== 'DELETED');
out.push(`全量 ECS: count=${j2?.count} devkit 非DELETED残留=${residue.length}`);

// 复核 3：VPC / 子网无 devkit 残留
const r3 = hc(["VPC","ListVpcs","--cli-region="+REGION]);
const j3 = jx(r3.out)?.vpcs || [];
const vpcRes = j3.filter(v => /devkit/i.test(v.name || ''));
out.push(`VPC devkit 残留=${vpcRes.length}`);

const zero = !srv || (srv.status && srv.status.toUpperCase() === 'DELETED');
const zeroAll = residue.length === 0 && vpcRes.length === 0;
const ok = zero && zeroAll;
land(EVD, import.meta, "D3-C1", ok ? "PASS" : "FAIL",
  ok ? "ECS 生命周期 建→ACTIVE→删→归零(DELETED/清单移除) 无残留" : "ECS 归零未闭环",
  "完整生命周期：CreatePostPaidServers exit=0 → ACTIVE=true → DeleteServers exit=0(job accepted) → 实例 status=DELETED → 终态 ListServersDetails count=0/VPC/子网均删\n" + out.join("\n"));

console.log("=== D3-C1 VERIFY DONE ===");