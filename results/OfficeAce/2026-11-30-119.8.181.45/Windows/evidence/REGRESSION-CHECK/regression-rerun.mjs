// Regression re-test for previously FAIL/BLOCKED cases against current plugin build (2026-11-30)
// Real re-execution, not probe comments.
import fs from 'fs';
import { pathToFileURL } from 'url';

const CORE = 'C:/Users/Administrator/devkit-test/OfficeAce/hdk/plugins/huaweicloud-core';
const redact = await import(pathToFileURL(CORE + '/dist/safety/redact.js'));
const risk = await import(pathToFileURL(CORE + '/dist/safety/risk-merge.js'));
const redactSecrets = redact.redactSecrets;
const applyRawCommandRiskRules = risk.applyRawCommandRiskRules;

const results = {};
const out = [];

// --- D2-4: credential redaction ---
const samples = {
  lowercaseInline: 'config: ak=TESTAKXXXXXXXXXXXXXXXX sk=TESTSKYYYYYYYYYYYYYYYY',
  uppercaseInline: 'config: AK=TESTAKXXXXXXXXXXXXXXXX SK=TESTSKYYYYYYYYYYYYYYYY',
  snakeCase: 'config: access_key=TESTAKXXXXXXXXXXXXXXXX secret_key=TESTSKYYYYYYYYYYYYYYYY',
  jsonLowercase: '{"ak":"TESTAKXXXXXXXXXXXXXXXX","sk":"TESTSKYYYYYYYYYYYYYYYY"}',
  jsonUppercase: '{"AK":"TESTAKXXXXXXXXXXXXXXXX","SK":"TESTSKYYYYYYYYYYYYYYYY"}',
};
const d24 = {};
for (const [k, v] of Object.entries(samples)) {
  const r = redactSecrets(v);
  d24[k] = { changed: r !== v, leak: /TESTAKXXXXXXXXXXXXXXXX|TESTSKYYYYYYYYYYYYYYYY/.test(r) };
}
results['D2-4'] = d24;
out.push('D2-4 redaction: ' + JSON.stringify(d24));
const d24pass = Object.values(d24).every(x => x.changed && !x.leak);
out.push('D2-4 verdict: ' + (d24pass ? 'PASS(fixed)' : 'FAIL'));

// --- D4-3: KMS decrypt secret-read gate ---
function classify(command) {
  const base = { decision: 'allow', reasons: [], matchedRules: [] };
  try {
    return applyRawCommandRiskRules(base, command, {}) || base;
  } catch (e) {
    return { decision: 'error', reasons: [String((e && e.message) || e)], matchedRules: [] };
  }
}
const d43 = {};
const probes = [
  'hcloud kms decrypt-data --data-key-encryption-variant plaintext --cipher-text xyz',
  'hcloud kms DecryptData --cipher-text xyz',
  'hcloud csms show-secret --secret-name prod-db',
  'hcloud csms get-secret-value --secret-name prod-db',
];
for (const p of probes) {
  const r = classify(p);
  d43[p] = { decision: r.decision, rules: (r.matchedRules || []).map(x => x.id || x) };
}
results['D4-3'] = d43;
out.push('D4-3 classify: ' + JSON.stringify(d43, null, 1));
const d43pass = Object.values(d43).every(x => x.decision === 'deny');
out.push('D4-3 verdict: ' + (d43pass ? 'PASS(fixed)' : 'FAIL'));

// --- D1-67 / D3-* blocked-context sanity (unchanged env constraints) ---
results['context'] = {
  d1_67: 'DSH-client-specific env, still N/A for OfficeAce terminal',
  sandbox: 'requires DevStation upstream (real network), still blocked by env',
};

const baseDir = 'C:/Users/Administrator/devkit-test/OfficeAce/huaweicloud-devkit-test/results/OfficeAce/2026-11-30-119.8.181.45/Windows/evidence/REGRESSION-CHECK/';
fs.mkdirSync(baseDir, { recursive: true });
fs.writeFileSync(baseDir + 'real-rerun.json', JSON.stringify(results, null, 2));
fs.writeFileSync(baseDir + 'stdout.log', out.join('\n') + '\n');
console.log(out.join('\n'));
