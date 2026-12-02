import csv, sys, io, os
sys.stdout.reconfigure(encoding='utf-8')
base = r'C:\Users\Administrator\devkit-test\OfficeAce\huaweicloud-devkit-test\results\OfficeAce\2026-12-03-119.8.181.45\Windows'
rows = list(csv.DictReader(io.open(os.path.join(base, '用例矩阵-设计级.csv'), encoding='utf-8-sig')))
ids = [r['ID'] for r in rows]
print('design count:', len(ids))
runner = set('D1-3 D1-4 D1-26 D1-27 D1-28 D1-30 D1-31 D1-33 D1-39 D1-40 D1-41 D1-42 D1-45 D1-65 D1-66 D1-67 D1-68 D1-69 D1-70 D2-1 D2-2 D2-4 D2-5 D2-10 D2-11 D2-12 D2-13 D2-16 D2-26 D2-27 D3-A1 D3-B1 D3-B3 D3-B5 D3-C1 D3-C2 D3-C3 D3-C4 D3-C5 D3-C6 D3-C7 D3-C13 D3-C14 D4-1 D4-2 D4-3 D4-4 D4-5 D4-6 D4-7 D4-8 D4-9 D4-10 D4-11 D4-12 D4-13 D4-14 D4-15 D4-16 D4-17 D4-18 D4-19 D4-20 D4-21 D4-22 D4-23 D4-24 D4-25 D4-26 D4-27 D4-28 D4-29 D5-1 D5-3 D6-1 D6-3 D6-4 D6-9 D8-1 D8-4 D8-6 D8-7 D8-9 D8-10 D9-1 D9-2 D9-9 D9-10 D9-11 D9-12 D9-13 D10-3 D10-4'.split())
missing = [i for i in ids if i not in runner]
print('design missing from runner:', missing)
exp = list(csv.DictReader(io.open(os.path.join(base, '用例矩阵-展开级.csv'), encoding='utf-8-sig')))
print('exp count:', len(exp))
print('exp ids:', [r['ID'] for r in exp])
