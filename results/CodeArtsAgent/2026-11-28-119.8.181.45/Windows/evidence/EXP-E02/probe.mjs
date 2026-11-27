// EXP-E02 路由评测（真实调用 serviceCatalog）
import { mcpTool, mcpSession, finishCall, runCli, runNode, runHcloud, safeJson, ts, PKG, MCP, CLI, DIST, HOME, VC_QUOTE, sleep, iso, stamp, hc, cleanupStack, createVpcStack, HDK, ENV, init, timedSession, rawSession, parseFrames, errOf, spawnSyncPy, PATHS, writeEvidence, decisionOf, existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, unlinkSync, statSync, copyFileSync, join, basename, dirname, resolve, extname, tmpdir, homedir, platform, spawnSync, execSync } from '../../_runner/lib.mjs';
const prompt = "创建一台 2C4G 的 Ubuntu 云服务器 规格通用型";
const exp = "ECS";
const r = await mcpTool('huaweicloud_service_catalog', { vendorConfirmed: VC_QUOTE, intent: prompt }, 60000);
const actual = JSON.stringify(r.parsed || r.text || '');
const hit = actual.includes(exp);
console.log(JSON.stringify({ caseId: 'EXP-E02', status: hit ? 'PASS' : 'FAIL', why: '期望路由=' + exp + ' 实际命中=' + hit + (hit ? '' : ' 实际返回=' + actual.slice(0, 200)), executedAt: ts(), result: { prompt, expected: exp, actual: actual.slice(0, 800) } }, null, 2));
