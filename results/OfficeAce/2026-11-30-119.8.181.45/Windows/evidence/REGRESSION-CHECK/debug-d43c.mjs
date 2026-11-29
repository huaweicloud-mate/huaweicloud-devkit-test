// D4-3 second-stage fixed: pass args array to applyCommandRiskRules
import fs from 'fs';
import { pathToFileURL } from 'url';
const CORE = 'C:/Users/Administrator/devkit-test/OfficeAce/hdk/plugins/huaweicloud-core';
const cl = await import(pathToFileURL(CORE + '/dist/safety/classify-hcloud.js'));
const risk = await import(pathToFileURL(CORE + '/dist/safety/risk-merge.js'));
const cases = [
  ['kms', 'decrypt-data', '--cipher-text', 'xyz'],
  ['kms', 'decrypt-data'],
  ['csms', 'show-secret', '--secret-name', 'prod-db'],
  ['csms', 'get-secret-value', '--secret-name', 'prod-db'],
  ['kms', 'DecryptData', '--cipher-text', 'xyz'],
];
for (const args of cases) {
  const c = cl.classifyHcloudArgs(args, {});
  const base = { decision: 'allow', reasons: [], matchedRules: [] };
  const r = risk.applyCommandRiskRules(base, args, { rawCommand: ['hcloud', ...args].join(' ') });
  console.log(args.join(' '), '=> classify:', c.operation, '/', c.risk, '| final:', r.decision, '| rule:', (r.matchedRules || []).map(x => x.id || x).join(','));
}
