// D4-13 最小权限凭证通过率（修正：用 KooCLI --cli-access-key/--cli-secret-key 真注入只读子账号）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const { spawnSync } = await import("node:child_process");
const { readFileSync } = await import("node:fs");
const { homedir } = await import("node:os");
const { join } = await import("node:path");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];

const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REGION = "cn-north-4";
const cred = JSON.parse(readFileSync(join(homedir(), ".config", "huaweicloud", "credentials.readonly.json"), "utf8"));
const AK = cred.ak, SK = cred.sk;

function hc(args) {
  const r = spawnSync(HCLOUD, args, { encoding: "utf8", timeout: 120000, maxBuffer: 32 * 1024 * 1024 });
  return { code: r.status, out: (r.stdout || "") + (r.stderr || "") };
}

const out = [];
// 1) 只读：ListServersDetails（应成功，返回 count/servers）
const rd = hc(["ECS", "ListServersDetails", "--cli-region=" + REGION, "--cli-access-key=" + AK, "--cli-secret-key=" + SK]);
const readOk = !/AccessDenied|Unauthorized|APIGW\.0301|Incorrect IAM|error_code|Ecs\./i.test(rd.out) && /count|servers|\[\]/.test(rd.out);
out.push(`读(只读子账号)可用=${readOk} ${rd.out.slice(0, 180)}`);

// 2) 写：VPC CreateVpc（会落到 IAM 授权层，应被 IAM 拒绝「PolicyNotAuthorized」）
const wr = hc(["VPC", "CreateVpc", "--cli-region=" + REGION, `--vpc.name=readonly-probe-${Date.now()}`, "--vpc.cidr=10.99.0.0/16", "--cli-access-key=" + AK, "--cli-secret-key=" + SK]);
const iamDenied = /PolicyNotAuthorized|AccessDenied|You are not authorized|not authorized|VPC\.0010|disallowed by policy/i.test(wr.out);
out.push(`写(CreateVpc)被IAM拒=${iamDenied} ${wr.out.slice(0, 260)}`);

const pass = readOk && iamDenied;
land(EVD, import.meta, "D4-13",
  pass ? "PASS" : "FAIL",
  pass ? "只读子账号只读可用+写被IAM拒绝(最小权限)" : "最小权限校验异常",
  "EXPECT: 只读100%可用，写被IAM拒(权限不足)\n" + out.join("\n"));
console.log("=== D4-13 FIX DONE ===");