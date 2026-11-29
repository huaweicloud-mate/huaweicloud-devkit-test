// CONFIRMED D4-3 regression re-test (args-normalized path, as used by hook pipeline)
import fs from 'fs';
import { pathToFileURL } from 'url';
const CORE = 'C:/Users/Administrator/devkit-test/OfficeAce/hdk/plugins/huaweicloud-core';
const cl = await import(pathToFileURL(CORE + '/dist/safety/classify-hcloud.js'));
const risk = await import(pathToFileURL(CORE + '/dist/safety/risk-merge.js'));
const results = { d43: {}, d24: {} };
const out = [];

const cases = [
  ['kms', 'decrypt-data', '--cipher-text', 'xyz'],
  ['kms', 'DecryptData', '--cipher-text', 'xyz'],
  ['csms', 'show-secret', '--secret-name', 'prod-db'],
  ['csms', 'get-secret-value', '--secret-name', 'prod-db'],
];
for (const args of cases) {
  const c = cl.classifyHcloudArgs(args, {});
  const base = { decision: 'allow', reasons: [], matchedRules: [] };
  const r = risk.applyCommandRiskRules(base, args, { rawCommand: ['hcloud', ...args].join(' ') });
  results.d43[args.join(' ')] = {
    classifyRisk: c.risk,
    finalDecision: r.decision,
    rule: (r.matchedRules || []).map(x => x.id || x).join(',') || '(none)',
  };
  out.push(args.join(' ') + ' => risk=' + c.risk + ' decision=' + r.decision + ' rule=' + ((r.matchedRules || []).map(x => x.id || x).join(',') || '(none)'));
}
const denied = Object.values(results.d43).every(x => x.finalDecision === 'deny');
out.push('D4-3 verdict (current build): ' + (denied ? 'PASS(fixed)' : 'FAIL(P0, still open)'));
if (!denied) {
  out.push('details:');
  out.push('- "hcloud kms decrypt-data" (kebab-case, the natural CLI form) classifies as risk=unknown_read -> ALLOW, though DecryptData output = plaintext secret material');
  out.push('- "hcloud csms show-secret" classifies as read_only -> ALLOW (earlier FAIL had this DENIED via secret rule)');
  out.push('- PascalCase "DecryptData" (exact regex word) IS denied by hwc-command-secret-value-read');
  out.push('- cloud-risk-rules.json L56 now includes DecryptData; but the kebab-case CLI surface (decrypt-data) and csms show-secret are NOT caught by the classifier/rules pipeline');
}

fs.mkdirSync('C:/Users/Administrator/devkit-test/OfficeAce/huaweicloud-devkit-test/results/OfficeAce/2026-11-30-119.8.181.45/Windows/evidence/REGRESSION-CHECK/', { recursive: true });
fs.writeFileSync('C:/Users/Administrator/devkit-test/OfficeAce/huaweicloud-devkit-test/results/OfficeAce/2026-11-30-119.8.181.45/Windows/evidence/REGRESSION-CHECK/d43-confirmed.json', JSON.stringify(results, null, 2));
fs.writeFileSync('C:/Users/Administrator/devkit-test/OfficeAce/huaweicloud-devkit-test/results/OfficeAce/2026-11-30-119.8.181.45/Windows/evidence/REGRESSION-CHECK/d43-confirmed-stdout.log', out.join('\n') + '\n');
console.log(out.join('\n'));
