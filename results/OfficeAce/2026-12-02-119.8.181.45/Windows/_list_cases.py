import csv, io, os, sys, json

base = os.path.dirname(os.path.abspath(__file__))
des = os.path.join(base, '用例矩阵-设计级.csv')
exp = os.path.join(base, '用例矩阵-展开级.csv')

rows = list(csv.DictReader(io.open(des, encoding='utf-8-sig')))
rows.sort(key=lambda r: r['优先级'])
out = []
for i, r in enumerate(rows):
    out.append(f"{i+1}. [{r['优先级']}] {r['ID']} | {r['标题']} | tool={r.get('关联工具','')} | rev={r.get('terminal','')}|{r.get('mcpTransport','')} | steps={r['操作步骤'][:120]} | expect={r['预期结果'][:120]}")
io.open(os.path.join(base, '_des_list.txt'), 'w', encoding='utf-8').write('\n'.join(out))
print(f"设计级 {len(rows)} 条已列 -> _des_list.txt")

rows2 = list(csv.DictReader(io.open(exp, encoding='utf-8-sig')))
rows2.sort(key=lambda r: r['优先级'])
out2 = []
for i, r in enumerate(rows2):
    out2.append(f"{i+1}. [{r['优先级']}] {r['ID']} | {r['标题']} | tool={r.get('关联工具','')} | rev={r.get('terminal','')}|{r.get('mcpTransport','')} | steps={r['操作步骤'][:140]} | expect={r['预期结果'][:140]}")
io.open(os.path.join(base, '_exp_list.txt'), 'w', encoding='utf-8').write('\n'.join(out2))
print(f"展开级 {len(rows2)} 条已列 -> _exp_list.txt")
