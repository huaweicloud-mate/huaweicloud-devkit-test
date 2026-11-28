import csv, os, sys
sys.stdout.reconfigure(encoding='utf-8')
os.chdir(os.path.dirname(os.path.abspath(__file__)))
with open('用例矩阵-设计级.csv', encoding='utf-8-sig') as fp:
    rows = list(csv.DictReader(fp))
from collections import Counter
print('--- 设计级 优先级 ---')
print(Counter(r['优先级'] for r in rows))
print('--- 设计级 维度 ---')
print(Counter(r['维度'] for r in rows))
print('--- P0 用例 ---')
for r in rows:
    if r['优先级'] == 'P0':
        print(r['ID'], '|', r['维度'], '|', r['标题'][:60])
print('--- 展开级 ---')
with open('用例矩阵-展开级.csv', encoding='utf-8-sig') as fp:
    rows2 = list(csv.DictReader(fp))
print(Counter(r['优先级'] for r in rows2))
for r in rows2:
    print(r['ID'], '|', r['展开类型'], '|', r['优先级'], '|', (r['执行要点'] or r['预期结果'])[:50])
