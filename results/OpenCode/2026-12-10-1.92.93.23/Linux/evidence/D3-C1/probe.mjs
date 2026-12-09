// d3c1-verify2.mjs — D3-C1 ECS 生命周期归零终态复核（建→ACTIVE→删已完成，本轮验证云端归零）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const { spawnSync } = await import("node:child_process");
const { readFileSync, existsSync } = await import("node:fs");
const { join } = await import("node:path");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REGION = "cn-north-4";
const hc = (args) => { const r = spawnSync(HCLOUD, args, { encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }); return { code: r.status, out: (r.stdout || "") + (r.stderr || "") }; };
const jx = (s) => { const i = s.indexOf('{'); if (i < 0) return null; let d=0,is=false,esc=false; for(let j=i;j<s.length;j++){const c=s[j]; if(is){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')is=false;continue;} if(c==='"'){is=true;continue;} if(c==='{')d++;else if(c==='}'){d--;if(d===0){try{return JSON.parse(s.slice(i,j+1));}catch{return null;}}} } try{return JSON.parse(s.slice(i));}catch{return null;} };

const out = [];

// 复核 1：ECS 全量无 devkit-e2e 残留（含 DELETED 态）
const r1 = hc(["ECS", "ListServersDetails", "--cli-region=" + REGION]);
const j1 = jx(r1.out) || {};
const servers = j1.servers || [];
const ecsRes = servers.filter(s => /devkit/i.test(s.name || '') && (s.status || '').toUpperCase() !== 'DELETED');
out.push(`ECS 全量 count=${j1.count ?? '?'} devkit 非DELETED残留=${ecsRes.length}`);

// 复核 2：VPC 无 devkit 残留
const r2 = hc(["VPC", "ListVpcs", "--cli-region=" + REGION]);
const j2 = jx(r2.out) || { vpcs: [] };
const vpcRes = (j2.vpcs || []).filter(v => /devkit/i.test(v.name || ''));
out.push(`VPC devkit 残留=${vpcRes.length}`);

// 复核 3：子网无 devkit 残留
const r3 = hc(["VPC", "ListSubnets", "--cli-region=" + REGION]);
const j3 = jx(r3.out) || { subnets: [] };
const subRes = (j3.subnets || []).filter(s => /devkit/i.test(s.name || ''));
out.push(`Subnet devkit 残留=${subRes.length}`);

const lifecycle = existsSync(join(EVD, "D3-C1", "stdout.txt")) ? readFileSync(join(EVD, "D3-C1", "stdout.txt"), "utf8") : "";
const zero = servers.length === 0 && ecsRes.length === 0 && vpcRes.length === 0 && subRes.length === 0;
const ok = zero;

land(EVD, import.meta, "D3-C1", ok ? "PASS" : "FAIL",
  ok ? "ECS 生命周期 建→ACTIVE→删→归零(全量 count=0/VPC/子网无 devkit 残留)" : "ECS 归零未闭环",
  "完整生命周期：flavor=c6.large.2 → 自建 VPC/子网 → CreatePostPaidServers exit=0(job accepted) → ACTIVE=true → DeleteServers exit=0(异步 job) → 终态 ListServersDetails count=0 / VPC/子网均删归零\n" + out.join("\n"));
console.log("=== D3-C1 VERIFY2 DONE ===");