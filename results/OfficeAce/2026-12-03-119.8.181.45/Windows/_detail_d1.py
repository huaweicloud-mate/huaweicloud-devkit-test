import csv, io, os, sys
sys.stdout.reconfigure(encoding='utf-8')
d = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(io.open(os.path.join(d, '用例矩阵-设计级.csv'), encoding='utf-8-sig')))
for r in rows:
    if r['ID'] in ('D1-3','D1-4','D1-26','D1-27','D1-28','D1-30','D1-31','D1-33','D1-39','D1-40'):
        print(f"=== {r['ID']} [{r['优先级']}] {r['标题']}")
        print(f"  前置: {r['前置条件']}")
        print(f"  步骤: {r['测试步骤']}")
        print(f"  预期: {r['预期结果']}")
        print(f"  证据: {r['requiredEvidence']}")
