import csv, io, os, sys
sys.stdout.reconfigure(encoding='utf-8')
d = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(io.open(os.path.join(d, '用例矩阵-展开级.csv'), encoding='utf-8-sig')))
for r in rows:
    print(f"{r['ID']}|P{r['优先级']}|src={r['源用例']}|obj={r['枚举对象']}|agent={r['agent']}")
