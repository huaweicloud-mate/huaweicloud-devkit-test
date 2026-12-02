import { spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const dir = dirname(fileURLToPath(import.meta.url));
const r = spawnSync(process.execPath, [join(dir,'fixture.mjs'), 'C:/Users/Administrator/.workbuddy/binaries/node/versions/22.22.2-3/node_modules/huaweicloud-devkit/plugins/huaweicloud-core/dist', '--evid', dir], { encoding: 'utf8', timeout: 240000 });
const out = (r.stdout || '') + (r.stderr || '');
writeFileSync(join(dir, 'raw.out'), out, 'utf8');
const NL = String.fromCharCode(10);
const lines = out.split(NL);
const line = lines.find((l) => /^RESULT:/.test(l)) || '';
const m = /RESULT: (PASS|FAIL)/.exec(line);
const status = m ? m[1] : (r.status === 0 ? 'PASS' : 'FAIL');
let fails = 0, passes = 0;
for (const l of lines) { if (/^FAIL /.test(l)) fails++; if (/^PASS /.test(l)) passes++; }
console.log(JSON.stringify({ status, why: 'fixture exit=' + r.status + ' pass=' + passes + ' fail=' + fails, result: { exit: r.status, pass: passes, fail: fails, tail: lines.slice(-5).join(NL) } }, null, 2));
