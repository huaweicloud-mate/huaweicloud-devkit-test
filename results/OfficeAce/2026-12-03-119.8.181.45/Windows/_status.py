import csv, io, os, sys, collections
sys.stdout.reconfigure(encoding='utf-8')
d = r'C:\Users\Administrator\devkit-test\OfficeAce\huaweicloud-devkit-test\results\OfficeAce\2026-12-03-119.8.181.45\Windows'
rows = list(csv.DictReader(io.open(os.path.join(d, '用例矩阵-设计级.csv'), encoding='utf-8-sig')))
st = collections.Counter(r['执行状态'] for r in rows)
print('设计级执行状态:', dict(st))
np = [r for r in rows if r['执行状态'] not in ('PASS','NOT_RUN')]
for r in np[:60]:
    print(f"{r['ID']}|{r['优先级']}|{r['执行状态']}|{r['blockedReason'][:50]}")
print('---NOT_RUN数:', sum(1 for r in rows if r['执行状态']=='NOT_RUN'))
p0nr = [r['ID'] for r in rows if r['优先级']=='P0' and r['执行状态'] not in ('PASS','FAIL','BLOCKED','SPEC-MISMATCH')]
print('P0非PASS/FAIL/BLOCKED:', p0nr)
