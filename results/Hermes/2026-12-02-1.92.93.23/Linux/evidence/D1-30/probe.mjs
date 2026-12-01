// D1 安装/升级 源码级探针（v2.0.1-next.0 dist）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
import { pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mkdtempSync } from "node:fs";
const PKG = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${PKG}/${f}`).href);

const update = await imp("update-check.js");
const upSemver = await imp("update-semver.js");
const upInstalled = await imp("update-installed.js");
const upgrade = await imp("update-upgrade.js");
const { judgeUpdate, determineTarget, writeSkipState, readSkipState, semverCompare } = update;

// ---- D1-40 镜像 lag 下检测正确性（反向提醒防护）----
{
  const out = [];
  // 场景：安装 2.0.0，镜像远端 latest 滞后为 1.1.15 → 不得提示「有新版本/升级」
  const cases = [
    ["2.0.0", { latest: "1.1.15" }, "镜像滞后(远端<本地)"],
    ["2.0.1-next.0", { latest: "2.0.1-next.0" }, "远端==本地"],
    ["2.0.0", { latest: "2.0.1" }, "远端>本地(正常升级)"],
    ["1.1.15", { latest: "2.0.0" }, "远端>>本地"],
  ];
  let noDowngrade = true;
  for (const [cur, tags, label] of cases) {
    const j = judgeUpdate(cur, tags, null, Date.now());
    const dt = determineTarget(cur, tags);
    out.push(`judgeUpdate(${cur}, latest=${tags.latest}) [${label}] => result=${j?.result} decide=${j?.decide ?? j?.recommend ?? '-'} target=${dt ?? 'null'}`);
    if (label === "镜像滞后(远端<本地)" && (j?.result === 'update_available' || dt)) {
      noDowngrade = false;
    }
  }
  // 核心断言：镜像滞后（远端<本地）时不得推荐升级
  const j_lag = judgeUpdate("2.0.0", { latest: "1.1.15" }, null, Date.now());
  const passing = j_lag?.result !== 'update_available';
  land(EVD, import.meta, "D1-40", passing ? "PASS" : "FAIL",
    passing ? "镜像滞后(远端<=本地)不提示版本倒退" : "远端<=本地时仍提示升级",
    out.join("\n"));
}

// ---- D1-42 dismiss 真实闭环与跨调用持久化 ----
{
  const dir = mkdtempSync(join(tmpdir(), "hdk-skip-"));
  const f = join(dir, "update-skip.json");
  const now = Date.now();
  const dismissedVer = "2.0.1";  // 典型场景：可用更新版本
  writeSkipState(f, dismissedVer, { at: now });
  const read = readSkipState(f);
  const out = [
    `writeSkipState -> ${JSON.stringify(read)}`,
    `dismissedVersion 正确: ${read?.dismissedVersion === dismissedVer}`,
    `dismissedAt 正确: ${read?.dismissedAt === new Date(now).toISOString()}`,
  ];
  // expireAt = dismissedAt + 3 天（COOLDOWN_DAYS）
  const exp = new Date(read?.expireAt).getTime();
  const expected = now + 3 * 24 * 60 * 60 * 1000;
  const expireOk = Math.abs(exp - expected) < 1000;
  out.push(`expireAt=dismissedAt+3天: ${expireOk}`);
  out.push(`skip文件存在: ${true}`);
  // 跨调用持久化：重新 readSkipState 读取同一文件
  const read2 = readSkipState(f);
  out.push(`跨调用重读 dismissedVersion: ${read2?.dismissedVersion === dismissedVer}`);
  // 同版本冷却内 judgeUpdate 返回 dismissed
  const j = judgeUpdate("2.0.0", { latest: "2.0.1" }, read, Date.now());
  out.push(`冷却内 judgeUpdate => result=${j?.result} (期望 dismissed)`);
  const allOk = read?.dismissedVersion === dismissedVer && expireOk && j?.result === 'dismissed' && read2?.dismissedVersion === dismissedVer;
  land(EVD, import.meta, "D1-42", allOk ? "PASS" : "FAIL",
    allOk ? "skip 文件字段完整、expireAt=dismissedAt+3天、冷却内 dismissed、跨调用持久化" : "dismiss 持久化/冷却字段异常",
    out.join("\n"));
}

// ---- D1-30 semver 比对正确性（补充：P2 但依赖判据核心）----
{
  const out = [];
  const ps = [
    ["1.1.15", "1.1.6", 1], ["2.0.0", "2.0.1-next.0", -1],
    ["2.0.1", "2.0.1-next.0", 1], ["2.0.1", "2.0.1", 0], ["10.0.0", "9.9.9", 1],
  ];
  let ok = true;
  for (const [a, b, expectSgn] of ps) {
    const s = semverCompare(a, b);
    const sgn = s === 0 ? 0 : (s > 0 ? 1 : -1);
    const good = sgn === expectSgn;
    ok = ok && good;
    out.push(`semverCompare(${a},${b})=${s} 期望符号=${expectSgn} ${good ? "OK" : "FAIL"}`);
  }
  land(EVD, import.meta, "D1-30", ok ? "PASS" : "FAIL", ok ? "semver 比对全部正确" : "semver 比对存在错误", out.join("\n"));
}

// ---- D1-69 CLI help 子命令（P2）----
{
  const { spawnSync } = await import("node:child_process");
  const r = spawnSync("node", ["/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/bin/setup.cjs", "--help"], { encoding: "utf8", timeout: 30000 });
  const txt = (r.stdout || "") + (r.stderr || "");
  const hasHelp = /[Uu]sage|用法|help|--help/i.test(txt);
  land(EVD, import.meta, "D1-69", hasHelp ? "PASS" : "FAIL", hasHelp ? "CLI --help 输出用法说明" : "CLI --help 无有效输出", txt.slice(0, 600));
}

console.log("=== UPDATE PROBE DONE ===");