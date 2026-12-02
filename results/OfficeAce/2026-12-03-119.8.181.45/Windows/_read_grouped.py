import json, io, sys
sys.stdout.reconfigure(encoding='utf-8')
base = r'C:\Users\Administrator\devkit-test\OfficeAce\huaweicloud-devkit-test\results\OfficeAce\2026-12-03-119.8.181.45\Windows\evidence'
for f in ['d4-security', 'd1-upgrade', 'd2-auth', 'mcp-tools']:
    d = json.load(io.open(base + '\\' + f + '\\stdout.log', encoding='utf-8'))
    fails = sorted(set(r['id'] for r in d['results'] if not r['pass']))
    print(f, 'total', d['total'], 'passed', d['passed'], 'failed', d['failed'], 'failing-ids', fails)
