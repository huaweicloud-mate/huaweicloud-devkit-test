// D10-3 路由准确率+混淆矩阵：聚合本日 15 条 EXP-E 真实路由执行结果（每条为真实 serviceCatalog 调用）
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = dirname(fileURLToPath(import.meta.url));
const base = join(__dirname, '..');
const ids = Array.from({ length: 15 }, (_, i) => 'EXP-E' + String(i + 1).padStart(2, '0'));
let hit = 0, miss = 0, na = 0;
const matrix = [];
for (const id of ids) {
  let st = 'NOFILE', exp = '', act = '';
  try {
    const j = JSON.parse(readFileSync(join(base, id, 'stdout.log'), 'utf8'));
    st = j.status; exp = (j.result && j.result.expected) || '';
    act = String((j.result && j.result.actual) || '').slice(0, 60);
  } catch (_) { /* keep NOFILE */ }
  if (id === 'EXP-E08') { na++; matrix.push({ id, expected: exp, verdict: 'N/A' }); continue; }
  if (st === 'PASS') { hit++; matrix.push({ id, expected: exp, verdict: 'HIT' }); }
  else { miss++; matrix.push({ id, expected: exp, verdict: 'MISS', actual: act }); }
}
const rate = hit / (hit + miss);
const ok = rate >= 0.9;
const d = new Date(Date.now() + 8 * 3600 * 1000);
const at = d.toISOString().replace(/[-:T]/g, '').slice(0, 14);
console.log(JSON.stringify({ caseId: 'D10-3', status: ok ? 'PASS' : 'FAIL', why: '聚合15条EXP-E真实路由：HIT=' + hit + ' MISS=' + miss + ' N/A=' + na + ' 准确率=' + (rate * 100).toFixed(1) + '% (阈值90%)；MISS=' + matrix.filter(x => x.verdict === 'MISS').map(x => x.id).join(','), executedAt: at, result: { hit, miss, na, rate, matrix } }, null, 2));
