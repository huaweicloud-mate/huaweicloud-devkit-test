// D4-3 classification debug: does applyRawCommandRiskRules work at all on these verbs?
import fs from 'fs';
import { pathToFileURL } from 'url';
const CORE = 'C:/Users/Administrator/devkit-test/OfficeAce/hdk/plugins/huaweicloud-core';
const risk = await import(pathToFileURL(CORE + '/dist/safety/risk-merge.js'));
const samples = [
  'hcloud kms decrypt-data --cipher-text xyz',
  'hcloud kms DecryptData --cipher-text xyz',
  'hcloud csms show-secret --secret-name prod-db',
  'hcloud kms decrypt-data',
  'hcloud kms decrypt-datakey',
  'plain text DecryptData',
  'plain text ShowSecret',
];
for (const s of samples) {
  const r = risk.applyRawCommandRiskRules({ decision: 'allow', reasons: [], matchedRules: [] }, s, {});
  console.log(JSON.stringify(s), '->', JSON.stringify(r));
}
