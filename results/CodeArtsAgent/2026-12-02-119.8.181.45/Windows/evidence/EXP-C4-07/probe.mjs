import { mcpTool, mcpSession, finishCall, runCli, runNode, runHcloud, safeJson, ts, PKG, MCP, CLI, DIST, HOME, VC_QUOTE, sleep, iso, stamp, hc, cleanupStack, createVpcStack, HDK, ENV, init, timedSession, rawSession, parseFrames, errOf, spawnSyncPy, PATHS, writeEvidence, decisionOf, existsSync, readFileSync, writeFileSync, mkdirSync, readdirSync, rmSync, unlinkSync, statSync, copyFileSync, join, basename, dirname, resolve, extname, tmpdir, homedir, platform, spawnSync, execSync } from '../../_runner/lib.mjs';
const lo = await mcpTool('huaweicloud_list_operations', { vendorConfirmed: VC_QUOTE, service: 'FunctionGraph' }, 60000);
const pl = await mcpTool('huaweicloud_plan_cli_command', { vendorConfirmed: VC_QUOTE, args: ['FunctionGraph','ListFunctions'], allowWrites: false }, 60000);
const cls = (pl.parsed && pl.parsed.classification) || {};
const ltxt = lo.text || '';
const listOk = !!lo.ok && ltxt.length > 20;
const ok = listOk && cls.decision === 'allow' && cls.risk === 'read_only';
console.log(JSON.stringify({ status: ok ? 'PASS' : 'FAIL', why: 'list_operations=' + listOk + '(len=' + ltxt.length + ') decision=' + cls.decision + ' risk=' + cls.risk + ' service=' + cls.service + ' op=' + cls.operation, result: { listLen: ltxt.length, classification: cls } }, null, 2));
