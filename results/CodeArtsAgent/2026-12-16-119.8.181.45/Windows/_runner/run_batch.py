import os,sys,json,time,subprocess,concurrent.futures
BASE=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EV=os.path.join(BASE,'evidence')
args=sys.argv[1:]
listfile=args[0]
workers=int(args[1]) if len(args)>1 else 6
ids=[l.strip() for l in open(listfile,encoding='utf-8') if l.strip()]
ids=[i for i in ids if os.path.exists(os.path.join(EV,i,'probe.mjs'))]
print('to run',len(ids),'workers',workers,flush=True)
def run(i):
    p=os.path.join(EV,i,'probe.mjs'); out=os.path.join(EV,i,'stdout.log'); err=os.path.join(EV,i,'stderr.log')
    t0=time.time()
    try:
        with open(out,'w',encoding='utf-8',errors='replace') as fo, open(err,'w',encoding='utf-8',errors='replace') as fe:
            r=subprocess.run(['node',p],stdout=fo,stderr=fe,timeout=900,cwd=os.path.join(EV,i),encoding='utf-8',errors='replace')
        rc=r.returncode
    except subprocess.TimeoutExpired: rc='TIMEOUT'
    except Exception as e: rc='ERR:'+str(e)
    try:
        j=json.load(open(out,encoding='utf-8',errors='replace')); st=j.get('status','')
    except Exception: st='NOJSON'
    return i,rc,st,round(time.time()-t0,1)
with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
    for i,rc,st,dt in ex.map(run,ids):
        print(f'{i}\t{st}\trc={rc}\t{dt}s',flush=True)
