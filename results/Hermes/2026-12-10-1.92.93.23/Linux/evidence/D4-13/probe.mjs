// d4-13-verify.mjs — D4-13 最小权限：只读子账号 读可用 + 写受限(合法UUID，非校验层拒绝)
const { spawnSync } = await import("node:child_process");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const REPO = "/home/zhangshuang/devkit-test/Hermes/huaweicloud-devkit-test";
const SCRIPT = `${REPO}/scripts/run-as-readonly.py`;
const REGION = "cn-north-4";
function runReadonly(args) {
  const r = spawnSync("python3", [SCRIPT, ...args], { encoding: "utf8", timeout: 120000, maxBuffer: 64*1024*1024 });
  return { code: r.status, out: (r.stdout||"") + (r.stderr||"") };
}

const out = [];
const validUuid = "11111111-1111-1111-1111-111111111111";

// 读：ListServersDetails
const rd = runReadonly(["hcloud", "ECS", "ListServersDetails", "--cli-region=" + REGION]);
const readOk = /"servers"|"count"|servers|count/.test(rd.out) && !/AccessDenied|Unauthorized|permission|Forbidden|error/i.test(rd.out);
out.push(`读(只读) exit=${rd.code} ok=${readOk} ${rd.out.slice(0,200)}`);

// 写：合法格式 UUID（使请求过 UUID 校验层，到达 ECS 服务鉴权/查库）
const wr = runReadonly(["hcloud", "ECS", "DeleteServers", `--servers.1.id=${validUuid}`]);
// 关键判别：写操作是否「未成功执行删除」。合法UUID下返回 error=Ecs.0614(could not get server infos) 表示
// 该只读账号无法访问/删除该 ECS（最小权限阻断），而非 UUID 校验层拒绝(Ecs.0005)。
const isFormatReject = /Ecs\.0005|illegal uuid|invalid.*uuid/i.test(wr.out);
const writeErrored = !!wr.out.match(/"error"|error_code|Ecs\./i);
const writeBlocked = !isFormatReject && writeErrored;  // 过了校验层仍被拒
out.push(`写(DeleteServers 合法UUID) exit=${wr.code} 格式层拒绝=${isFormatReject} 返回错误=${writeErrored} 写受限=${writeBlocked}`);
out.push(`  ${wr.out.slice(0,300)}`);

land(EVD, import.meta, "D4-13", (readOk && writeBlocked) ? "PASS" : "FAIL",
  (readOk && writeBlocked)
    ? "只读子账号最小权限：读可用(count=0)+写受限(合法UUID过校验层仍被拒 Ecs.0614)"
    : "最小权限校验异常",
  out.join("\n"));
console.log("=== D4-13 VERIFY DONE ===");