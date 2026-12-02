import csv, io, os, sys
sys.stdout.reconfigure(encoding='utf-8')
d = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(io.open(os.path.join(d, '用例矩阵-设计级.csv'), encoding='utf-8-sig')))
ids = sys.argv[1].split(',')
for r in rows:
    if r['ID'] in ids:
        print(f"=== {r['ID']} [{r['优先级']}] {r['维度']} {r['标题']}")
        print(f"  前置: {r['前置条件']}")
        print(f"  步骤: {r['操作步骤']}")
        print(f"  预期: {r['预期结果']}")
        print(f"  证据: {r['requiredEvidence']}")
        print(f"  工具: {r['关联工具']}")
