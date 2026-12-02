import csv, io, os, sys
sys.stdout.reconfigure(encoding='utf-8')
d = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(io.open(os.path.join(d, '用例矩阵-设计级.csv'), encoding='utf-8-sig')))
for r in rows:
    print(f"{r['ID']}|{r['优先级']}|{r['维度']}|{r['标题']}|auto={r['自动化建议']}|mission={r.get('mission','')}|OS={r.get('OS','')}|agent={r.get('agent','')[:40]}")
