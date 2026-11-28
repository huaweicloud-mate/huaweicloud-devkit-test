import csv, os, sys, json
sys.stdout.reconfigure(encoding='utf-8')
os.chdir(os.path.dirname(os.path.abspath(__file__)))
with open('用例矩阵-设计级.csv', encoding='utf-8-sig') as fp:
    rows = list(csv.DictReader(fp))
# Print full details for all P0 cases
p0 = [r for r in rows if r['优先级'] == 'P0']
print(json.dumps(p0, ensure_ascii=False, indent=1))
