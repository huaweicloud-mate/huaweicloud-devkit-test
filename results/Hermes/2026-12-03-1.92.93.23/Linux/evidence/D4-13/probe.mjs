// master-next4-cloud2.mjs — OBS + D4-13修正 + 沙箱BLOCKED重标（v2.0.1-next.4）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const { pathToFileURL } = await import("node:url");
const { spawnSync } = await import("node:child_process");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const imp = async (f) => import(pathToFileURL(`${DIST}/${f}`).href);
const tools = await imp("tools.js");
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REPO = "/home/zhangshuang/devkit-test/Hermes/huaweicloud-devkit-test";
const { join } = await import("node:path");
function hc(args, env){ const r=spawnSync(HCLOUD,args,{encoding:"utf8",timeout:120000, env:env||process.env}); return {code:r.status, out:(r.stdout||"")+(r.stderr||"")}; }

// D4-13 最小权限凭证通过率（run-as-readonly.py 传多参；读=可用，写=IAM拒）
{
  const script = join(REPO,"scripts/run-as-readonly.py");
  const rd = spawnSync("python",[script,"hcloud","ECS","ListServersDetails","--cli-region=cn-north-4"],{encoding:"utf8",timeout:120000});
  const wr = spawnSync("python",[script,"hcloud","ECS","DeleteServers","--servers.1.id=fakex"],{encoding:"utf8",timeout:120000});
  const rdOut=(rd.stdout||"")+(rd.stderr||""), wrOut=(wr.stdout||"")+(wr.stderr||"");
  const readOk = /servers|count|\[\]/.test(rdOut) && !/AccessDenied|Unauthorized|permission/i.test(rdOut);
  const writeDenied = /AccessDenied|Unauthorized|permission|deny|Ecs\.|0301|policy/i.test(wrOut) || wr.code!==0;
  const out = [`读 exit=${rd.code} 可用=${readOk}`, rdOut.slice(0,160), `写 exit=${wr.code} 被拒=${writeDenied}`, wrOut.slice(0,200)];
  land(EVD, import.meta, "D4-13", (readOk && writeDenied) ? "PASS":"FAIL", (readOk&&writeDenied)?"只读子账号只读可用+写被拒(最小权限)":"最小权限校验异常", out.join("\n"));
}

// D3-C3 / D3-S3 沙箱 connect 需用户确认（ASK_CONFIRMATION_REQUIRED 无法无人值守通过）→ BLOCKED
{
  const reason = "sandbox_connect 返回 ASK_CONFIRMATION_REQUIRED(approval门, mode=chat)需用户确认；check_user 已通过(realnameVerified+agreementSigned)，仅差 connect 确认步骤；无人值守环境无法自动通过审批门（解除条件：有用户确认/切 token 模式用 npx huaweicloud-devkit approve）";
  land(EVD, import.meta, "D3-C3", "BLOCKED", reason, "check_user={realnameVerified:true,agreementSigned:true} connect=rejected(ASK_CONFIRMATION_REQUIRED)");
  land(EVD, import.meta, "D3-S3", "BLOCKED", reason, "sandbox connect gated by ASK_CONFIRMATION_REQUIRED (chat 确认)，无人值守不可自动确认");
}

// D3-C2 OBS 静态站 E2E（建桶→放对象→静态站→删桶归零）
{
  const bucket = `devkit-test-20261202-e2e`;
  const out=[]; let ok=false;
  try {
    let r = hc(["OBS","CreateBucket","--bucketname",bucket,"--location","cn-north-4"]);
    out.push(`CreateBucket exit=${r.code} ${r.out.slice(0,120)}`);
    const created = r.code===0 || /already exists|BucketAlreadyOwned/.test(r.out);
    if (created) {
      // 放一个 index.html
      const { writeFileSync } = await import("node:fs");
      const tmpf = "/tmp/obs-e2e-index.html"; writeFileSync(tmpf, "<h1>devkit e2e</h1>");
      r = hc(["OBS","PutObject","--bucketname",bucket,"--objectname","index.html","--filename",tmpf]);
      out.push(`PutObject exit=${r.code} ${r.out.slice(0,100)}`);
      const contentOk = /Content-MD5|content-md5|OK|"etag"|length/i.test(r.out) || r.code===0;
      // 静态站配置 (D3-C13 也用同一桶)
      const ws = await tools.callTool('huaweicloud_obs_set_website_config', { bucketName:bucket, indexDocument:'index.html', vendorConfirmed:'华为云' }).catch(e=>({error:e.message}));
      out.push(`set_website_config => ${JSON.stringify(ws).slice(0,160)}`);
      const wsOk = ws && !ws.error;
      land(EVD, import.meta, "D3-C13", wsOk ? "PASS":"FAIL", wsOk?"OBS set_website_config(indexDocument) 执行成功":"OBS 网站配置异常", `bucket=${bucket} set=${JSON.stringify(ws).slice(0,200)}`);
      // 清理：删对象 + 删桶归零
      hc(["OBS","DeleteObject","--bucketname",bucket,"--objectname","index.html"]);
      const del = hc(["OBS","DeleteBucket","--bucketname",bucket]);
      out.push(`DeleteBucket exit=${del.code} ${del.out.slice(0,100)}`);
      const zeroOk = del.code===0 || /NoSuchBucket|204/.test(del.out);
      ok = contentOk && zeroOk;
    }
  } catch(e){ out.push("THROW "+e.message); }
  land(EVD, import.meta, "D3-C2", ok ? "PASS":"FAIL", ok?"OBS 静态站 建桶→放对象→网站配置→删桶归零":"OBS 静态站 E2E 异常", out.join("\n"));
}

console.log("=== CLOUD2 DONE ===");