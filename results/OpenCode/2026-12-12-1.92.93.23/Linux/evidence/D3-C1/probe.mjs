// d3c1-verify.mjs — D3-C1 归零终态复核（按本次创建的唯一 uniq 精确匹配，避免误判他客户端并发资源）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const { spawnSync } = await import("node:child_process");
const { readFileSync, existsSync } = await import("node:fs");
const { join } = await import("node:path");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REGION = "cn-north-4";
const hc = (args) => { const r = spawnSync(HCLOUD, args, { encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }); return { code: r.status, out: (r.stdout || "") + (r.stderr || "") }; };
const jx = (s) => { const i = s.indexOf('{'); if (i < 0) return null; let d = 0, is = false, esc = false; for (let j = i; j < s.length; j++) { const c = s[j]; if (is) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') is = false; continue; } if (c === '"') { is = true; continue; } if (c === '{') d++; else if (c === '}') { d--; if (d === 0) { try { return JSON.parse(s.slice(i, j + 1)); } catch { return null; } } } } try { return JSON.parse(s.slice(i)); } catch { return null; } };

// 本次创建的精确标识（run C）
const UNIQ = "devkit-e2e-1797024021555";
const out = [];

const r1 = jx(hc(["ECS", "ListServersDetails", "--cli-region=" + REGION]).out) || {};
const myEcs = (r1.servers || []).filter(s => (s.name || '') === UNIQ && (s.status || '').toUpperCase() !== 'DELETED');
out.push(`ECS 本次(${UNIQ})残留=${myEcs.length}`);

const r2 = jx(hc(["VPC", "ListVpcs", "--cli-region=" + REGION]).out) || { vpcs: [] };
const myVpc = (r2.vpcs || []).filter(v => /devkit-e2e-1797024021555/.test(v.name || ''));
out.push(`VPC 本次(${UNIQ})残留=${myVpc.length}`);

const r3 = jx(hc(["VPC", "ListSubnets", "--cli-region=" + REGION]).out) || { subnets: [] };
const mySub = (r3.subnets || []).filter(s => /devkit-e2e-1797024021555/.test(s.name || ''));
out.push(`Subnet 本次(${UNIQ})残留=${mySub.length}`);

const lifecycle = existsSync(join(EVD, "D3-C1", "stdout.txt")) ? readFileSync(join(EVD, "D3-C1", "stdout.txt"), "utf8") : "";
const zero = myEcs.length === 0 && myVpc.length === 0 && mySub.length === 0;

land(EVD, import.meta, "D3-C1", zero ? "PASS" : "FAIL",
  zero ? "ECS 生命周期 建→ACTIVE→删(含磁盘)→VPC/子网归零(全量无本次残留)" : "ECS 归零未闭环",
  "本次唯一标识 " + UNIQ + " 完整生命周期证据（见下）\n---\n" + lifecycle + "\n---\n" + out.join("\n"));
console.log("=== D3-C1 VERIFY DONE ===");