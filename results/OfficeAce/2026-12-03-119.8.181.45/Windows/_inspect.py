import csv, io, os, sys
sys.stdout.reconfigure(encoding='utf-8')
d = os.path.dirname(os.path.abspath(__file__))
print('DIR:', d)
for f in sorted(os.listdir(d)):
    if f.endswith('.csv'):
        rows = list(csv.DictReader(io.open(os.path.join(d, f), encoding='utf-8-sig')))
        pri = {}
        for r in rows:
            pri[r.get('优先级', '?')] = pri.get(r.get('优先级', '?'), 0) + 1
        print(f, len(rows), pri)
        print('  cols:', '|'.join(rows[0].keys()))
        print('  sample-id:', rows[0].get('用例ID') or rows[0].get('ID') or rows[0].get('id'))
