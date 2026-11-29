// D4-3 second-stage: hcloud CLI verb normalization — does kebab-case normalize to DecryptData?
import fs from 'fs';
import { pathToFileURL } from 'url';
const CORE = 'C:/Users/Administrator/devkit-test/OfficeAce/hdk/plugins/huaweicloud-core';
const cl = await import(pathToFileURL(CORE + '/dist/safety/classify-hcloud.js'));
const risk = await import(pathToFileURL(CORE + '/dist/safety/risk-merge.js'));
console.log('exports classify-hcloud:', Object.keys(cl));
console.log('exports risk-merge:', Object.keys(risk));
const cmd = 'hcloud kms decrypt-data --cipher-text xyz';
const c = cl.classifyHcloudArgs(['kms', 'decrypt-data', '--cipher-text', 'xyz'], {});
console.log('classifyHcloudArgs:', JSON.stringify(c).slice(0, 600));
const r = risk.applyCommandRiskRules({ decision: 'allow', reasons: [], matchedRules: [] }, c, {});
console.log('with applyCommandRiskRules:', JSON.stringify(r).slice(0, 600));
