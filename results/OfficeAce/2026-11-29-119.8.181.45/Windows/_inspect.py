import csv, os, sys
sys.stdout.reconfigure(encoding='utf-8')
os.chdir(os.path.dirname(os.path.abspath(__file__)))
for f in os.listdir('.'):
    if not f.endswith('.csv'):
        continue
    print('FILE:', f)
    with open(f, encoding='utf-8-sig') as fp:
        rows = list(csv.DictReader(fp))
    print('  rows:', len(rows))
    if rows:
        print('  cols:', list(rows[0].keys()))
    print()
