import csv, io, os, sys
sys.stdout.reconfigure(encoding='utf-8')
d = os.path.dirname(os.path.abspath(__file__))
out = io.open(os.path.join(d, '_case_plan.txt'), 'w', encoding='utf-8')
for fname in ['用例矩阵-设计级.csv', '用例矩阵-展开级.csv', '使命-mission-001.csv']:
    rows = list(csv.DictReader(io.open(os.path.join(d, fname), encoding='utf-8-sig')))
    out.write('\n' + '=' * 30 + ' ' + fname + ' (%d rows)\n' % len(rows))
    for r in rows:
        cid = r.get('ID') or r.get('expandedCaseId') or ''
        pri = r.get('优先级', '')
        dim = r.get('维度', '')
        title = r.get('标题', '')
        pre = (r.get('前置条件', '') or '')[:120]
        steps = (r.get('操作步骤', '') or '')[:300]
        expect = (r.get('预期结果', '') or '')[:300]
        req = r.get('requiredEvidence', '')
        auto = r.get('自动化建议', '')
        os_col = r.get('OS', '')
        agent = r.get('agent', '')
        term = r.get('终端覆盖类型', '') or r.get('terminalType', '')
        st = r.get('执行状态', '')
        dep = r.get('依赖', '')
        mission = r.get('mission', '')
        if fname.startswith('用例矩阵-展开级'):
            out.write(f'\n[{cid}] P={pri} src={r.get("源用例","")} type={r.get("展开类型","")} obj={r.get("枚举对象","")} OS={os_col} agent={agent} term={term} st={st}\n')
            out.write(f'  要点: {r.get("执行要点","")}\n')
            out.write(f'  预期: {expect}\n')
        else:
            out.write(f'\n[{cid}] P={pri} dim={dim} term={term} OS={os_col} agent={agent} st={st} dep={dep} mission={mission}\n')
            out.write(f'  标题: {title}\n')
            out.write(f'  前置: {pre}\n')
            out.write(f'  步骤: {steps}\n')
            out.write(f'  预期: {expect}\n')
            out.write(f'  reqEv: {req} | auto: {auto}\n')
out.close()
print('written', os.path.getsize(os.path.join(d, '_case_plan.txt')))
