import csv, io, os, sys
sys.stdout.reconfigure(encoding='utf-8')
d = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(io.open(os.path.join(d, '用例矩阵-设计级.csv'), encoding='utf-8-sig')))
from collections import Counter
c = Counter(r['优先级'] for r in rows)
print('设计级优先级分布:', dict(c))
p0 = [r for r in rows if r['优先级']=='P0']
for r in p0:
    print(f"P0: {r['ID']}|{r['维度']}|{r['标题']}|mission={r.get('mission','')}")
