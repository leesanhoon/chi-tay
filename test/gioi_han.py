"""Giới hạn lượt theo thiết bị, không gọi AI. python test/gioi_han.py"""
import base64,json,os,sys,tempfile,threading,urllib.request,urllib.error
T=tempfile.mkdtemp();os.environ['TUVI_KHO']=T+'/kho';sys.dont_write_bytecode=True
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','server'))
import server as s,tuvi
def gia(*a,**k):raise RuntimeError('khong goi AI')
tuvi.ask=gia;s.chay=lambda job,*a:job.update(state='done');s.USAGE_F=T+'/u.json';s.CFG['per_device']=3;tuvi.khoi_dong()
h=s.ThreadingHTTPServer(('127.0.0.1',0),s.H);threading.Thread(target=h.serve_forever,daemon=True).start()
def g(p,d):
    try:return urllib.request.urlopen(urllib.request.Request(f'http://127.0.0.1:{h.server_port}{p}',json.dumps(d).encode()),timeout=30).status,''
    except urllib.error.HTTPError as e:return e.code,json.load(e)['error']
N=dict(lich='d',ngay=3,thang=11,nam=1988,gio=15,phut=20,gt='nam');J='data:image/jpeg;base64,'+base64.b64encode(b'\xff\xd8\xff00').decode();R=dict(trai=J,phai=J)
for p,d in(('/api/tuvi',N),('/api/read',R)):
    for m in('a'*32,'b'*32,None):
        r=[g(p,{**d,'may':m}) for _ in range(4)];print(p,(m or 'khong ma')[:8],r);assert [x[0] for x in r]==[200,200,200,429]
    assert all(g(p,{**d,'may':f'{i:032x}'})[0]==200 for i in range(35))
s.CFG['per_device']=0;assert g('/api/tuvi',{**N,'may':'a'*32})[0]==200;print('DAT',flush=True);os._exit(0)
