"""So các AI trên cùng một lá số: chi phí thật, căn cứ, từ khó. python tuvi/so_ai.py <ra.json> '<json người xem>'"""
import sys,os,json,re,subprocess,sqlite3,time
from concurrent.futures import ThreadPoolExecutor
H=os.path.dirname(os.path.abspath(__file__));RA=sys.argv[1]
src=open(H+'/thu_luan.py').read().split('def chay(p)')[0]
g={'__file__':H+'/thu_luan.py'};exec(compile(src,'thu_luan','exec'),g);s=g['s'];L=g['L']
# USD mỗi triệu token: vào, ra, ghi cache, đọc cache (platform.claude.com/docs/en/about-claude/pricing)
AI={'opus':('claude-opus-5-6','high',(4,20,5,.2)),'sonnet':('claude-sonnet-5-6','medium',(2,10,2.5,.1)),'haiku':('claude-haiku-5-5','high',(.1,.5,.125,.01))}
def sao_cung(L):
    C={x['ten']:{q['ten'] for q in x['sao']}|{q['hoa'] for q in x['sao'] if q['hoa']}|({'Tuần'} if x['tuan'] else set())|({'Triệt'} if x['triet'] else set()) for x in L['cung']}
    for h in L['nam']['transformations']:C[h['palace']].add(h['type'])
    return C
CU=sao_cung(L)
KHO=r'nội lực|hao sức|trung vận|hậu vận|tiền vận|gia đạo|quý nhân|cát tinh|hung tinh|chao đảo|định sẵn|đuối|—'
def hoi(v):
    ai,phan=v;m,e,gia=AI[ai];t=time.time();o={'ai':ai,'phan':phan}
    r=subprocess.run([s.HERMES,'chat','--oneshot','-Q','--ignore-rules','--source','tool','-t','todo','-m',m,'--provider','anthropic','--reasoning',e,'-q',g[phan]],capture_output=True,text=True,timeout=400)
    o['giay']=round(time.time()-t);i=re.search(r'session_id:\s*(\S+)',r.stdout+r.stderr)
    if i:
        c=sqlite3.connect('file:'+os.path.expanduser('~/.hermes/state.db')+'?mode=ro',uri=True);c.row_factory=sqlite3.Row
        d=dict(c.execute('select * from sessions where id=?',(i.group(1),)).fetchone());c.close()
        k=[d.get(x) or 0 for x in('input_tokens','output_tokens','cache_write_tokens','cache_read_tokens')]
        o.update(model=d.get('model'),token=k,usd=round(sum(a*b for a,b in zip(k,gia))/1e6,5));subprocess.run([s.HERMES,'sessions','delete',i.group(1),'--yes'],capture_output=True)
    try:o['kq']=json.loads(re.search(r'\{.*\}',r.stdout,re.S).group(0))
    except Exception as x:o['loi']=repr(x)+(r.stdout+r.stderr)[-400:];return o
    n=[0];sai=[]
    def do(q):
        if isinstance(q,dict):
            for z in q.get('can_cu') or []:
                for a in z.get('sao',[]):
                    n[0]+=1
                    if a not in CU.get(z.get('cung'),()):sai.append((z.get('cung'),a))
            [do(w) for k,w in q.items() if k!='can_cu']
        elif isinstance(q,list):[do(w) for w in q]
    do(o['kq']);chu=json.dumps({k:v for k,v in o['kq'].items()},ensure_ascii=False)
    o.update(can_cu=n[0],sai=sai,kho=re.findall(KHO,chu,re.I),dai=len(chu));return o
if __name__=='__main__':
    V=[(a,p) for a in AI for p in 'ABC']
    with ThreadPoolExecutor(3) as e:K=list(e.map(hoi,V))
    json.dump({'laso':L,'kq':K},open(RA,'w'),ensure_ascii=False,indent=1)
    for o in K:print({k:v for k,v in o.items() if k!='kq'})
