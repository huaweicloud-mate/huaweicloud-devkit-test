import csv, io, os, sys
sys.stdout.reconfigure(encoding='utf-8')
d = os.path.dirname(os.path.abspath(__file__))
rows = list(csv.DictReader(io.open(os.path.join(d, '用例矩阵-设计级.csv'), encoding='utf-8-sig')))
print(list(rows[0].keys()))
