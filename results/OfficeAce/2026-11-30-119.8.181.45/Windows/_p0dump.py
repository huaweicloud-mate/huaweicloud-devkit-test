# -*- coding: utf-8 -*-
import io, csv, sys
rows = list(csv.DictReader(io.open(r'C:\Users\Administrator\devkit-test\OfficeAce\huaweicloud-devkit-test\test-cases\daily\用例矩阵-设计级.csv', encoding='utf-8-sig')))
p0 = [r for r in rows if r['优先级'] == 'P0']
out = []
out.append('P0 count: %d' % len(p0))
for r in p0:
    out.append('%s | %s | %s | agent:%s | OS:%s | 专属:%s' % (r['ID'], r['维度'], r['标题'][:58], r.get('agent',''), r.get('OS',''), r.get('终端覆盖类型','')))
out.append('')
out.append('=== 按维度统计 ===')
from collections import Counter
c = Counter(r['维度'] for r in rows)
out.append(str(dict(c)))
io.open(r'C:\Users\Administrator\devkit-test\OfficeAce\huaweicloud-devkit-test\results\OfficeAce\2026-11-30-119.8.181.45\Windows\_p0list.txt','w',encoding='utf-8').write(chr(10).join(out))
print('written', len(p0))
