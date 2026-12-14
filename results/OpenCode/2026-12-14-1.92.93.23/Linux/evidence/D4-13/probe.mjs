// d4-13-readonly.mjs — D4-13 最小权限凭证通过率（只读子账号 test001 真机实测）
// 用只读子账号 AK/SK（~/.config/huaweicloud/credentials.readonly.json）通过 KooCLI
// --cli-access-key/--cli-secret-key 真机验证：只读可用 + 写被拒（PolicyNotAuthorized/权限不足）。
// 不碰管理员凭证，不创建任何资源（写请求被策略拒绝，归零）。
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const { spawnSync } = await import("node:child_process");
const { readFileSync } = await import("node:fs");
const { join } = await import("node:path");
const { homedir } = await import("node:os");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REGION = "cn-north-4";

const cred = JSON.parse(readFileSync(join(homedir(), ".config/huaweicloud/credentials.readonly.json"), "utf8"));
const AK = cred.ak, SK = cred.sk;
const hc = (args) => { const r = spawnSync(HCLOUD, ["--cli-access-key=" + AK, "--cli-secret-key=" + SK, ...args], { encoding: "utf8", timeout: 120000, maxBuffer: 64 * 1024 * 1024 }); return { code: r.status, out: (r.stdout || "") + (r.stderr || "") }; };

const out = [];
let readOk = false, writeDenied = false;

// 1. 只读子账号只读可用（ListServersDetails 返回实例清单/空清单，非权限错误）
{
  const r = hc(["ECS", "ListServersDetails", "--cli-region=" + REGION]);
  const permErr = /PolicyNotAuthorized|AccessDenied|Unauthorized|Forbidden|0301|Insufficient permissions/i.test(r.out);
  readOk = r.code === 0 && !permErr;
  out.push(`只读子账号 ListServersDetails exit=${r.code} 权限错误=${permErr} 只读可用=${readOk}`);
  out.push(`  ${r.out.slice(0, 180).replace(/\n/g, " ")}`);
}

// 2. 只读子账号写操作被拒（CreateVpc 应返回 PolicyNotAuthorized）
{
  const r = hc(["VPC", "CreateVpc", "--cli-region=" + REGION, "--vpc.name=devkit-ro-probe", "--vpc.cidr=192.168.0.0/16"]);
  writeDenied = /PolicyNotAuthorized|disallowed by policy|AccessDenied|Unauthorized|Forbidden|Insufficient permissions|insufficient/i.test(r.out);
  out.push(`只读子账号 CreateVpc exit=${r.code} 被拒=${writeDenied}`);
  out.push(`  ${r.out.slice(0, 220).replace(/\n/g, " ")}`);
}

// 3. 归零：只读子账号写被拒 → 未创建任何 VPC（devkit-ro-probe 不应存在）
{
  const r = hc(["VPC", "ListVpcs", "--cli-region=" + REGION]);
  const created = /devkit-ro-probe/.test(r.out);
  out.push(`CreateVpc 实际未创建资源(无 devkit-ro-probe 残留)=${!created}`);
}

const ok = readOk && writeDenied;
land(EVD, import.meta, "D4-13", ok ? "PASS" : "FAIL",
  ok ? "只读子账号只读可用 + 写被拒(PolicyNotAuthorized)，最小权限通过" : "最小权限校验异常（只读不可用或写未被拒）",
  out.join("\n"));
console.log("=== D4-13 READONLY DONE ===");