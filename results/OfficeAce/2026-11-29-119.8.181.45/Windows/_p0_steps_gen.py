import csv, sys
sys.stdout.reconfigure(encoding='utf-8')
base = r'C:\Users\Administrator\devkit-test\OfficeAce\huaweicloud-devkit-test\results\OfficeAce\2026-11-29-119.8.181.45\Windows'
with open(base + r'\用例矩阵-设计级.csv', encoding='utf-8-sig') as fp:
    rows = list(csv.DictReader(fp))
p0 = [r for r in rows if r['优先级'] == 'P0']
out = []
for r in p0:
    out.append('=' * 20 + ' ' + r['ID'] + ' ' + r['标题'])
    for k in ['前置条件', '测试数据', '操作步骤', '预期结果', '关联工具', '自动化建议', 'requiredEvidence', '依赖']:
        v = r.get(k, '')
        if v:
            out.append(f'  [{k}] {v}')
    out.append('')
with open(base + r'\_p0_steps.txt', 'w', encoding='utf-8') as fp:
    fp.write('\n'.join(out))
print('written', len(out), 'lines')
