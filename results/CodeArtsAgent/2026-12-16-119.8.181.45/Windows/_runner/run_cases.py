#!/usr/bin/env python3
# -*- coding: utf-8 -*-
import os, sys, json, subprocess, datetime, glob
HERE = os.path.dirname(os.path.abspath(__file__))
EV = os.path.normpath(os.path.join(HERE, '..', 'evidence'))
NODE = 'node'
def ts():
    d = datetime.datetime.utcnow() + datetime.timedelta(hours=8)
    return d.strftime('%Y%m%d%H%M%S')
ALLOWED = {'PASS','FAIL','BLOCKED','SPEC-MISMATCH','NOT_RUN'}
def parse_json(txt):
    txt = txt.strip()
    if not txt: return None
    try: return json.loads(txt)
    except Exception: pass
    i = txt.find('{'); j = txt.rfind('}')
    if i >= 0 and j > i:
        try: return json.loads(txt[i:j+1])
        except Exception: return None
    return None
def run_one(cid):
    cdir = os.path.join(EV, cid)
    probe = os.path.join(cdir, 'probe.mjs')
    if not os.path.isfile(probe): return cid, 'NO_PROBE', 'probe.mjs missing'
    timeout = 420 if (cid.startswith('D3') or cid in ('D4-13','D4-14','D4-24','D4-11','D4-12')) else 240
    try:
        r = subprocess.run([NODE, probe], cwd=cdir, capture_output=True, timeout=timeout)
        out = r.stdout.decode('utf-8','replace'); err = r.stderr.decode('utf-8','replace')
    except subprocess.TimeoutExpired as e:
        out = (e.stdout or b'').decode('utf-8','replace') if e.stdout else ''
        err = 'TIMEOUT after %ss' % timeout; r = None
    j = parse_json(out)
    if isinstance(j, dict) and j.get('status') in ALLOWED:
        payload = {'caseId': cid, 'status': j.get('status'), 'why': j.get('why') or '', 'executedAt': j.get('executedAt') or ts(), 'result': j.get('result') if 'result' in j else {}}
        for k,v in j.items():
            if k not in payload: payload[k]=v
        status = payload['status']
    elif r is not None and r.returncode == 0 and not out.strip():
        payload = {'caseId': cid, 'status': 'FAIL', 'why': 'probe empty output', 'executedAt': ts(), 'result': {'stderr': err[:1500]}}; status='FAIL'
    else:
        payload = {'caseId': cid, 'status': 'FAIL', 'why': 'probe no parseable JSON', 'executedAt': ts(), 'result': {'stdout': out[:1500], 'stderr': err[:1500]}}; status='FAIL'
    with open(os.path.join(cdir,'stdout.log'),'w',encoding='utf-8') as f: json.dump(payload,f,ensure_ascii=False,indent=2)
    with open(os.path.join(cdir,'stderr.log'),'w',encoding='utf-8') as f: f.write(err)
    return cid, status, (payload.get('why') or '')[:90].replace('\n',' ')
def main():
    args=[a for a in sys.argv[1:] if not a.startswith('--')]
    ids=[]
    if '--prefix' in sys.argv[1:]:
        idx=sys.argv[1:].index('--prefix')
        pref=sys.argv[1:][idx+1] if idx+1<len(sys.argv[1:]) else ''
        ids=sorted(os.path.basename(d) for d in glob.glob(os.path.join(EV,pref+'*')) if os.path.isdir(d))
    elif not args or '--all' in sys.argv[1:]:
        ids=sorted(os.path.basename(d) for d in glob.glob(os.path.join(EV,'*')) if os.path.isdir(d))
    else:
        ids=[a for a in args if a[0] in 'DE']
    ids=sorted(set(ids), key=lambda x:(0 if x.startswith('EXP-E') else (2 if x=='D10-3' else 1), x))
    print('CASE_COUNT=%d'%len(ids),flush=True)
    for cid in ids:
        c,st,why=run_one(cid)
        print('%s\t%s\t%s'%(c,st,why),flush=True)
if __name__=='__main__': main()
