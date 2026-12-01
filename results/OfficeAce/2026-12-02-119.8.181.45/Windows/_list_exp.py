import csv, io, os
base = os.path.dirname(os.path.abspath(__file__))
exp = os.path.join(base, '用例矩阵-展开级.csv')
rows = list(csv.DictReader(io.open(exp, encoding='utf-8-sig')))
rows.sort(key=lambda r: r['优先级'])
out = []
for i, r in enumerate(rows):
    out.append(f"{i+1}. [{r['优先级']}] {r['ID']} | src={r.get('源用例','')} | {r['执行要点'][:90]} | tool={r.get('terminal','')}|{r.get('mcpTransport','')}")
io.open(os.path.join(base, '_exp_list.txt'), 'w', encoding='utf-8').write('\n'.join(out))
print('exp rows:', len(rows))
