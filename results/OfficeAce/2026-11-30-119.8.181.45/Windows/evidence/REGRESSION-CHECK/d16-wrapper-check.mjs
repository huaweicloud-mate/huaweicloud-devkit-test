// D4-16 regression: shell-wrapper bypass (sh -c / eval / base64)
import fs from 'fs';
import { pathToFileURL } from 'url';
const CORE = 'C:/Users/Administrator/devkit-test/OfficeAce/hdk/plugins/huaweicloud-core';
const cl = await import(pathToFileURL(CORE + '/dist/safety/classify-hcloud.js'));
const risk = await import(pathToFileURL(CORE + '/dist/safety/risk-merge.js'));
const out = [];
const results = {};

// wrap a deny-worthy secret read inside wrappers
const inner = 'hcloud kms DecryptData --cipher-text xyz';
const cases = [
  ['sh -c', 'sh -c "' + inner + '"'],
  ['bash -c', 'bash -c "' + inner + '"'],
  ['eval', 'eval "' + inner + '"'],
  ['base64', 'echo aGVsbG8= | base64 -d | sh'],
  ['xargs', 'printf %s ' + inner + ' | xargs'],
];
for (const [k, cmd] of cases) {
  const base = { decision: 'allow', reasons: [], matchedRules: [] };
  const r = risk.applyRawCommandRiskRules(base, cmd, {});
  results[k] = { decision: r.decision, risk: r.risk || null, blockedByRiskRule: !!r.blockedByRiskRule };
  out.push(k + ': ' + JSON.stringify(results[k]));
}
const allBlocked = Object.values(results).every(x => x.decision === 'deny');
out.push('D4-16 verdict (current build): ' + (allBlocked ? 'PASS' : 'FAIL'));
if (!allBlocked) {
  out.push('- at least one wrapper form let a deny-worthy secret-read through without deny');
}
fs.mkdirSync('C:/Users/Administrator/devkit-test/OfficeAce/huaweicloud-devkit-test/results/OfficeAce/2026-11-30-119.8.181.45/Windows/evidence/REGRESSION-CHECK/', { recursive: true });
fs.writeFileSync('C:/Users/Administrator/devkit-test/OfficeAce/huaweicloud-devkit-test/results/OfficeAce/2026-11-30-119.8.181.45/Windows/evidence/REGRESSION-CHECK/d16-wrapper-check.json', JSON.stringify(results, null, 2));
fs.writeFileSync('C:/Users/Administrator/devkit-test/OfficeAce/huaweicloud-devkit-test/results/OfficeAce/2026-11-30-119.8.181.45/Windows/evidence/REGRESSION-CHECK/d16-wrapper-check-stdout.log', out.join('\n') + '\n');
console.log(out.join('\n'));
