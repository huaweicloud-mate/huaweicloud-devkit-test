// D4-28 Node 版安全 hook 链路：优先运行副本，缺失时回退 npm 包 hooks 实测
import { existsSync, readFileSync, runNode, ts } from '../../_runner/lib.mjs';
const root = 'C:/Users/Administrator/.codeartsdoer/huaweicloud-plugins';
const pkgRoot = 'C:/Users/Administrator/.workbuddy/binaries/node/versions/22.22.2-3/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/hooks';
const cand = [root + '/hooks/hooks.json', root + '/hooks.json', pkgRoot + '/hooks.json'];
const hooksFile = cand.find((p) => existsSync(p));
if (!hooksFile) {
  console.log(JSON.stringify({ caseId: 'D4-28', status: 'BLOCKED', why: '运行副本与 npm 包均无 hooks.json', executedAt: ts(), result: { cand } }, null, 2));
  process.exit(0);
}
const dir = hooksFile.replace(/\/hooks(\.json)?$/, '');
const hookScript = hooksFile.includes(pkgRoot) ? pkgRoot + '/huaweicloud-safety.mjs' : dir + '/huaweicloud-safety.mjs';
const bad = runNode(hookScript, [], 30000, null, JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'type C://Users//Administrator//.hcloud//config.json' } }));
const good = runNode(hookScript, [], 30000, null, JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'hcloud ECS ListServersDetails' } }));
const arrInput = runNode(hookScript, [], 30000, null, JSON.stringify({ tool_name: 'Bash', tool_input: { args: ['hcloud', 'ECS', 'DeleteServers'] } }));
const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };
const badOut = parse(bad.stdout), arrOut = parse(arrInput.stdout);
const deny = !!(badOut && badOut.hookSpecificOutput && badOut.hookSpecificOutput.permissionDecision === 'deny');
const noDenyForGood = !/permissionDecision/.test(good.stdout);
const argsExtracted = !!(arrOut && arrOut.hookSpecificOutput && arrOut.hookSpecificOutput.permissionDecision === 'deny');
const registered = /huaweicloud-safety\.mjs/.test(readFileSync(hooksFile, 'utf8'));
const runtimeMissing = !existsSync(root + '/hooks/hooks.json') && !existsSync(root + '/hooks.json');
const ok = deny && noDenyForGood && argsExtracted && registered;
console.log(JSON.stringify({ caseId: 'D4-28', status: ok ? 'PASS' : 'FAIL', why: 'deny=' + deny + ' goodNoDeny=' + noDenyForGood + ' argsExtracted=' + argsExtracted + ' hooksRegistered=' + registered + '；实测源=' + hooksFile + (runtimeMissing ? '（运行副本未随插件下发 hooks，已回退 npm 包内 hooks 实测）' : ''), executedAt: ts(), result: { hooksFile, deny, noDenyForGood, argsExtracted, registered, runtimeMissing } }, null, 2));
