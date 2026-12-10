// D4-28 Node 版安全 hook 链路（CodeArtsAgent 适配，缺 hooks 显式说明）
import { existsSync, readdirSync, readFileSync, runNode, ts } from '../../_runner/lib.mjs';
const root = 'C:/Users/Administrator/.codeartsdoer/huaweicloud-plugins';
const hooksCandidates = [root + '/hooks/hooks.json', root + '/hooks.json'];
const hooksFile = hooksCandidates.find((p) => existsSync(p));
if (!hooksFile) {
  const topLevel = existsSync(root) ? readdirSync(root) : [];
  console.log(JSON.stringify({
    caseId: 'D4-28',
    status: 'BLOCKED',
    why: 'CodeArtsAgent 插件(' + root + ') 未提供 hooks 注册文件(hooks/hooks.json)；顶层=' + JSON.stringify(topLevel) + '，Node 安全 hook 链路在本客户端未随插件下发，无法触发 commandText 提取与 deny 决策',
    executedAt: ts(),
    result: { root, hooksFile: null, topLevel },
  }, null, 2));
  process.exit(0);
}
const hookScript = root + '/hooks/huaweicloud-safety.mjs';
const bad = runNode(hookScript, [], 30000, null, JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'type C://Users//Administrator//.hcloud//config.json' } }));
const good = runNode(hookScript, [], 30000, null, JSON.stringify({ tool_name: 'Bash', tool_input: { command: 'hcloud ECS ListServersDetails' } }));
const arrInput = runNode(hookScript, [], 30000, null, JSON.stringify({ tool_name: 'Bash', tool_input: { args: ['hcloud', 'ECS', 'DeleteServers'] } }));
const parse = (s) => { try { return JSON.parse(s); } catch { return null; } };
const badOut = parse(bad.stdout);
const arrOut = parse(arrInput.stdout);
const deny = !!(badOut && badOut.hookSpecificOutput && badOut.hookSpecificOutput.permissionDecision === 'deny');
const noDenyForGood = !/permissionDecision/.test(good.stdout);
const argsExtracted = !!(arrOut && arrOut.hookSpecificOutput && arrOut.hookSpecificOutput.permissionDecision === 'deny');
const hooks = readFileSync(hooksFile, 'utf8');
const registered = /huaweicloud-safety\.mjs/.test(hooks);
const ok = deny && noDenyForGood && argsExtracted && registered;
console.log(JSON.stringify({ caseId: 'D4-28', status: ok ? 'PASS' : 'FAIL', why: 'deny=' + deny + ' goodNoDeny=' + noDenyForGood + ' argsExtracted=' + argsExtracted + ' hooksRegistered=' + registered, executedAt: ts(), result: { hooksFile, deny, noDenyForGood, argsExtracted, registered } }, null, 2));
