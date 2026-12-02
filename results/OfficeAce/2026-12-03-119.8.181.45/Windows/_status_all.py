import csv, io, os, sys, collections, glob
sys.stdout.reconfigure(encoding='utf-8')
d = r'C:\Users\Administrator\devkit-test\OfficeAce\huaweicloud-devkit-test\results\OfficeAce\2026-12-03-119.8.181.45\Windows'
for f in ['用例矩阵-设计级.csv','用例矩阵-展开级.csv','需求-设计-证据追踪表.csv','使命-mission-001.csv']:
    p = os.path.join(d,f)
    if not os.path.exists(p):
        print(f, 'MISSING'); continue
    rows = list(csv.DictReader(io.open(p, encoding='utf-8-sig')))
    st = collections.Counter(r.get('执行状态','') for r in rows)
    print(f, len(rows), dict(st))
