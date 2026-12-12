// d3c1-full.mjs — D3-C1 ECS 生命周期 E2E（真机建删，测后归零）v2.0.3-next.0
// 最低配置创建 → 验证 ACTIVE → 删除(含磁盘/EIP) → 删 VPC/子网 → 归零校验
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const { spawnSync } = await import("node:child_process");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const EVD = process.argv[2];
const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REGION = "cn-north-4";
const hc = (args) => { const r = spawnSync(HCLOUD, args, { encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 }); return { code: r.status, out: (r.stdout || "") + (r.stderr || "") }; };
const jx = (s) => { const i = s.indexOf('{'); if (i < 0) return null; let d = 0, is = false, esc = false; for (let j = i; j < s.length; j++) { const c = s[j]; if (is) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') is = false; continue; } if (c === '"') { is = true; continue; } if (c === '{') d++; else if (c === '}') { d--; if (d === 0) { try { return JSON.parse(s.slice(i, j + 1)); } catch { return null; } } } } try { return JSON.parse(s.slice(i)); } catch { return null; } };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
const ts = () => Date.now();

const out = [];
let ok = false;
let serverId = null, vpcId = null, subnetId = null;
const uniq = `devkit-e2e-${ts()}`;

try {
  // 1. flavor：优先 c6.large.2 (2C4G)，否则取最小 4G 内存
  const fl = jx(hc(["ECS", "ListFlavors", "--cli-region=" + REGION]).out);
  const fls = (fl?.flavors || []).filter(f => +f.ram >= 4096 && String(f.ram) !== "Infinity")
    .map(f => ({ id: f.id, vcpus: +f.vcpus, ram: +f.ram })).sort((a, b) => (a.vcpus - b.vcpus) || (a.ram - b.ram));
  const prefer = fls.find(f => f.id === 'c6.large.2') || fls[0];
  out.push(`flavor=${prefer?.id} (vcpus=${prefer?.vcpus} ram=${prefer?.ram})`);

  // 2. image：普通 ECS 公共镜像（min_disk<=40，非 BareMetal/ARM/GPU 特型）
  const imgs = jx(hc(["IMS", "ListImages", "--cli-region=" + REGION, "--__imagetype=gold", "--status=active"]).out);
  const normal = (imgs?.images || []).filter(im => {
    const n = (im.name || '').toLowerCase();
    const md = im.min_disk ?? 0;
    if (md > 40) return false;
    if (/arm|baremetal|tesla|cuda|grid|quadro|quada|pi1|driver|cann|hdk/i.test(n)) return false;
    return /centos|ubuntu|euleros|openeuler/i.test(n);
  });
  const image = normal.find(im => /centos 7\.9|centos7\.9/i.test(im.name || ''))
    || normal.find(im => /ubuntu/i.test(im.name || ''))
    || normal[0];
  out.push(`镜像=${image?.id} ${(image?.name || '').slice(0, 40)} min_disk=${image?.min_disk}`);

  // 3. 安全组：复用默认安全组（不建控，只读）
  const sgs = jx(hc(["VPC", "ListSecurityGroups", "--cli-region=" + REGION]).out);
  const sg = (sgs?.security_groups || [])[0];
  out.push(`安全组=${sg?.id} ${(sg?.name || '').slice(0, 20)}`);

  // 4. 自建 VPC + 子网（唯一名，绝不复用他客户端资源）
  const cv = hc(["VPC", "CreateVpc", "--cli-region=" + REGION, `--vpc.name=${uniq}-vpc`, "--vpc.cidr=192.168.0.0/16"]);
  const cj = jx(cv.out); vpcId = cj?.vpc?.id || null;
  out.push(`CreateVpc exit=${cv.code} id=${vpcId} ${cv.out.slice(0, 120)}`);
  if (vpcId) {
    const cs = hc(["VPC", "CreateSubnet", "--cli-region=" + REGION, `--subnet.name=${uniq}-subnet`, "--subnet.cidr=192.168.1.0/24", "--subnet.gateway_ip=192.168.1.1", `--subnet.vpc_id=${vpcId}`]);
    const csj = jx(cs.out); subnetId = csj?.subnet?.id || null;
    out.push(`CreateSubnet exit=${cs.code} id=${subnetId} ${cs.out.slice(0, 120)}`);
  }

  // 5. 创建 ECS（按需付费，最低配置）
  if (prefer && image && vpcId && subnetId && sg) {
    const name = uniq;
    const cr = hc(["ECS", "CreatePostPaidServers", "--cli-region=" + REGION,
      `--server.name=${name}`, `--server.flavorRef=${prefer.id}`, `--server.imageRef=${image.id}`,
      "--server.root_volume.volumetype=SSD", `--server.vpcid=${vpcId}`, `--server.nics.1.subnet_id=${subnetId}`,
      `--server.security_groups.1.id=${sg.id}`]);
    out.push(`Create exit=${cr.code} ${cr.out.slice(0, 240)}`);
    const cj2 = jx(cr.out);
    serverId = cj2?.serverIds?.[0] || null;
    if (serverId) {
      // 6. 轮询 ACTIVE
      let active = false, st = "?";
      for (let i = 0; i < 30; i++) {
        const ld = jx(hc(["ECS", "ListServersDetails", "--cli-region=" + REGION, "--server_id=" + serverId]).out);
        const s = (ld?.servers || [])[0]; st = s?.status;
        if (['ACTIVE', 'ERROR', 'SHUTOFF'].includes(st)) { active = st === 'ACTIVE'; break; }
        await sleep(10000);
      }
      out.push(`ECS 状态=${st} ACTIVE=${active}`);

      // 7. 删除（含 EIP + 磁盘）
      const del = hc(["ECS", "DeleteServers", "--cli-region=" + REGION, `--servers.1.id=${serverId}`, "--delete_publicip=true", "--delete_volume=true"]);
      out.push(`Delete exit=${del.code} ${del.out.slice(0, 160)}`);

      // 8. 轮询归零（DELETED 态亦视为已删除）
      let zero = false;
      for (let i = 0; i < 20; i++) {
        const ld2 = jx(hc(["ECS", "ListServersDetails", "--cli-region=" + REGION, "--server_id=" + serverId]).out);
        const ss = ld2?.servers || [];
        zero = ss.length === 0 || ss.every(s => (s.status || '').toUpperCase() === 'DELETED');
        if (zero) break;
        await sleep(10000);
      }
      out.push(`ECS 归零=${zero}`);
      ok = active && zero;
    } else {
      out.push("CREATE_FAIL(no serverIds): " + cr.out.slice(0, 500));
    }
  } else {
    out.push(`前置缺失 flavor=${!!prefer} image=${!!image} vpc=${!!vpcId} subnet=${!!subnetId} sg=${!!sg}`);
  }
} catch (e) { out.push("THROW " + e.message); }
finally {
  // 9. 删子网 + VPC 归零
  try { if (subnetId) { const d = hc(["VPC", "DeleteSubnet", "--cli-region=" + REGION, `--vpc_id=${vpcId}`, `--subnet_id=${subnetId}`]); out.push(`删子网 exit=${d.code} ${d.out.slice(0, 120)}`); } } catch {}
  try { if (vpcId) { await sleep(2000); const d = hc(["VPC", "DeleteVpc", "--cli-region=" + REGION, `--vpc_id=${vpcId}`]); out.push(`删VPC exit=${d.code} ${d.out.slice(0, 120)}`); } } catch {}
}

// 10. 终态归零复核
try {
  const rv = jx(hc(["VPC", "ListVpcs", "--cli-region=" + REGION]).out);
  const vpcRes = (rv?.vpcs || []).filter(v => /devkit-e2e/.test(v.name || ''));
  const rsn = jx(hc(["VPC", "ListSubnets", "--cli-region=" + REGION]).out);
  const subRes = (rsn?.subnets || []).filter(s => /devkit-e2e/.test(s.name || ''));
  const recs = jx(hc(["ECS", "ListServersDetails", "--cli-region=" + REGION]).out);
  const ecsRes = (recs?.servers || []).filter(s => /devkit-e2e/.test(s.name || '') && (s.status || '').toUpperCase() !== 'DELETED');
  out.push(`终态归零: ECS devkit残留=${ecsRes.length} VPC残留=${vpcRes.length} 子网残留=${subRes.length}`);
  if (ok) ok = ecsRes.length === 0 && vpcRes.length === 0 && subRes.length === 0;
} catch (e) { out.push("归零复核 THROW " + e.message); }

land(EVD, import.meta, "D3-C1", ok ? "PASS" : "FAIL",
  ok ? "ECS 生命周期 建→ACTIVE→删(含磁盘)→VPC/子网归零" : "ECS E2E 未闭环(见原因)", out.join("\n"));
console.log("=== D3-C1 FULL DONE ===");