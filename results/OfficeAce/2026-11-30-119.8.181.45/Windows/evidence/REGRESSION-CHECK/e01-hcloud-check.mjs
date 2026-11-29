// EXP-E01: hcloud CLI service coverage — does `hcloud --help` show ECS? Is hcloud on PATH?
import { execFileSync } from 'child_process';
import fs from 'fs';
const out = [];
let e01 = { pass: false, details: {} };
try {
  const help = execFileSync('hcloud', ['--help'], { encoding: 'utf8', timeout: 30000, shell: true });
  const hasEcs = /ecs/i.test(help);
  const lines = help.split('\n').filter(l => /ecs/i.test(l)).slice(0, 5);
  e01.details.helpHasEcs = hasEcs;
  e01.details.ecsLines = lines;
  e01.details.head = help.split('\n').slice(0, 12).join(' | ');
  out.push('hcloud --help found, ECS mention: ' + hasEcs);
  if (lines.length) out.push('ECS lines: ' + lines.join(' ; '));
  out.push('head: ' + e01.details.head);
} catch (e) {
  e01.details.error = String((e && e.message) || e).slice(0, 300);
  out.push('hcloud CLI not directly runnable: ' + e01.details.error);
  // try hcloud.exe common locations
  const candidates = [
    'C:/Users/Administrator/hcloud/hcloud.exe',
    'C:/Users/Administrator/AppData/Local/Programs/hcloud/hcloud.exe',
    'C:/hcloud/hcloud.exe',
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) { e01.details.foundAt = c; out.push('found at ' + c); break; }
  }
}
// also check officeace paths config (from hdk officeace-paths)
try {
  const p = await import('file:///C:/Users/Administrator/devkit-test/OfficeAce/hdk/plugins/huaweicloud-core/dist/officeace-paths.js');
  const keys = Object.keys(p);
  e01.details.officeacePathsExports = keys;
  out.push('officeace-paths exports: ' + keys.join(','));
} catch (e) { out.push('officeace-paths import fail: ' + String((e && e.message) || e).slice(0, 200)); }
e01.pass = !!e01.details.helpHasEcs;
fs.mkdirSync('C:/Users/Administrator/devkit-test/OfficeAce/huaweicloud-devkit-test/results/OfficeAce/2026-11-30-119.8.181.45/Windows/evidence/REGRESSION-CHECK/', { recursive: true });
fs.writeFileSync('C:/Users/Administrator/devkit-test/OfficeAce/huaweicloud-devkit-test/results/OfficeAce/2026-11-30-119.8.181.45/Windows/evidence/REGRESSION-CHECK/e01-hcloud-check.json', JSON.stringify(e01, null, 2));
fs.writeFileSync('C:/Users/Administrator/devkit-test/OfficeAce/huaweicloud-devkit-test/results/OfficeAce/2026-11-30-119.8.181.45/Windows/evidence/REGRESSION-CHECK/e01-hcloud-check-stdout.log', out.join('\n') + '\n');
console.log(out.join('\n'));
