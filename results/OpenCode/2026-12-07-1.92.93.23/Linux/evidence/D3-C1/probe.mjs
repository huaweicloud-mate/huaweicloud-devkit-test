// D3-C1 ECS 生命周期 E2E（修正：选 KVM 虚机镜像排除 BareMetal/ARM）
process.env.HUAWEICLOUD_VENDOR_CHALLENGE = 'off';
const DIST = "/home/zhangshuang/nodejs/lib/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist";
const { pathToFileURL } = await import("node:url");
const { land } = await import("/tmp/dailytest/lib-evd.mjs");
const { spawnSync } = await import("node:child_process");
const EVD = process.argv[2];

const HCLOUD = "/home/zhangshuang/.local/bin/hcloud";
const REGION = "cn-north-4";
function hc(args) {
  const r = spawnSync(HCLOUD, args, { encoding: "utf8", timeout: 180000, maxBuffer: 64 * 1024 * 1024 });
  return { code: r.status, out: (r.stdout || "") + (r.stderr || "") };
}
function jx(s) {
  const i = s.indexOf('{'); if (i < 0) return null;
  let d = 0, is = false, esc = false;
  for (let j = i; j < s.length; j++) {
    const c = s[j];
    if (is) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') is = false; continue; }
    if (c === '"') { is = true; continue; }
    if (c === '{') d++; else if (c === '}') { d--; if (d === 0) { try { return JSON.parse(s.slice(i, j + 1)); } catch { return null; } } }
  }
  try { return JSON.parse(s.slice(i)); } catch { return null; }
}

const out = []; let ok = false;
let serverId = null, vpcId = null, subnetId = null;
const uniq = `devkit-e2e-${Date.now()}`;
try {
  // 选 KVM 虚机镜像（排除 BareMetal/ARM）
  const imgs = jx(hc(["IMS", "ListImages", "--cli-region=" + REGION, "--__imagetype=gold", "--status=active"]).out);
  const images = (imgs?.images || []);
  const image = images.find(im => !/baremetal/i.test(im.name || '') && !/arm/i.test(im.name || '') && String(im.__support_kvm ?? 'true') !== 'false' && +im.min_disk <= 40);
  out.push(`镜像=${image?.id} ${(image?.name || '').slice(0, 40)}`);
  // 选 x86 通用型 2C4G flavor
  const fl = jx(hc(["ECS", "ListFlavors", "--cli-region=" + REGION]).out);
  const flavor = ((fl?.flavors || []).filter(f => f.id === 'c6.large.2')[0]) || ((fl?.flavors || []).filter(f => +f.vcpus === 2 && +f.ram === 4096)[0]);
  out.push(`flavor=${flavor?.id}`);
  const sgs = jx(hc(["VPC", "ListSecurityGroups", "--cli-region=" + REGION]).out);
  const sg = (sgs?.security_groups || [])[0];
  const cv = hc(["VPC", "CreateVpc", "--cli-region=" + REGION, `--vpc.name=${uniq}-vpc`, "--vpc.cidr=192.168.0.0/16"]);
  const cj = jx(cv.out); vpcId = cj?.vpc?.id || null;
  out.push(`CreateVpc exit=${cv.code} id=${vpcId}`);
  if (vpcId) {
    const cs = hc(["VPC", "CreateSubnet", "--cli-region=" + REGION, `--subnet.name=${uniq}-subnet`, "--subnet.cidr=192.168.1.0/24", "--subnet.gateway_ip=192.168.1.1", `--subnet.vpc_id=${vpcId}`]);
    const csj = jx(cs.out); subnetId = csj?.subnet?.id || null;
    out.push(`CreateSubnet exit=${cs.code} id=${subnetId}`);
  }
  if (flavor && image && vpcId && subnetId && sg) {
    const cr = hc(["ECS", "CreatePostPaidServers", "--cli-region=" + REGION,
      `--server.name=${uniq}`, `--server.flavorRef=${flavor.id}`, `--server.imageRef=${image.id}`,
      "--server.root_volume.volumetype=SSD", `--server.vpcid=${vpcId}`, `--server.nics.1.subnet_id=${subnetId}`,
      `--server.security_groups.1.id=${sg.id}`]);
    out.push(`Create exit=${cr.code} ${cr.out.slice(0, 260)}`);
    const cj2 = jx(cr.out);
    serverId = cj2?.serverIds?.[0] || null;
    if (serverId) {
      let active = false, st = "?";
      for (let i = 0; i < 36; i++) {
        const ld = jx(hc(["ECS", "ListServersDetails", "--cli-region=" + REGION, "--server_id=" + serverId]).out);
        const s = (ld?.servers || [])[0]; st = s?.status;
        if (['ACTIVE', 'ERROR', 'SHUTOFF'].includes(st)) { active = st === 'ACTIVE'; break; }
        await new Promise(r => setTimeout(r, 10000));
      }
      out.push(`ECS 状态=${st} ACTIVE=${active}`);
      const del = hc(["ECS", "DeleteServers", "--cli-region=" + REGION, `--servers.1.id=${serverId}`, "--delete_publicip=true", "--delete_volume=true"]);
      out.push(`Delete exit=${del.code} ${del.out.slice(0, 140)}`);
      let zero = false;
      for (let i = 0; i < 18; i++) {
        const ld2 = jx(hc(["ECS", "ListServersDetails", "--cli-region=" + REGION, "--server_id=" + serverId]).out);
        zero = !(ld2?.servers || []).length;
        if (zero) break;
        await new Promise(r => setTimeout(r, 10000));
      }
      out.push(`ECS 归零=${zero}`);
      ok = active && zero;
    } else { out.push("CREATE_FAIL: " + cr.out.slice(0, 400)); }
  } else { out.push(`前置缺失 flavor=${!!flavor} image=${!!image} vpc=${!!vpcId} subnet=${!!subnetId} sg=${!!sg}`); }
} catch (e) { out.push("THROW " + e.message); }
finally {
  try { if (subnetId) { const d = hc(["VPC", "DeleteSubnet", "--cli-region=" + REGION, `--vpc_id=${vpcId}`, `--subnet_id=${subnetId}`]); out.push(`删子网 exit=${d.code}`); } } catch {}
  try { if (vpcId) { await new Promise(r => setTimeout(r, 2000)); const d = hc(["VPC", "DeleteVpc", "--cli-region=" + REGION, `--vpc_id=${vpcId}`]); out.push(`删VPC exit=${d.code}`); } } catch {}
}
land(EVD, import.meta, "D3-C1", ok ? "PASS" : "FAIL", ok ? "ECS 最低配置 建→ACTIVE→删→归零" : "ECS E2E 未闭环(见原因)", out.join("\n"));
console.log("=== D3-C1 FIX DONE ===");