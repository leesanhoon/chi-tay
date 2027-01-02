"""Trọn lượt tử vi qua API, tốn AI thật. python test/api_tuvi.py <url-api> <ra.json>"""
import sys,json,time,urllib.request,urllib.error
U=sys.argv[1]
def g(p,d=None):
    r=urllib.request.Request(U+p,None if d is None else json.dumps(d).encode(),{'Content-Type':'application/json','User-Agent':'kiem-thu'})
    try:x=urllib.request.urlopen(r,timeout=40);return x.status,json.load(x)
    except urllib.error.HTTPError as e:return e.code,json.load(e)
def cho(i,ks,t=420):
    t0=time.time()
    while time.time()-t0<t:
        v=g('/api/tuvi/'+i)[1]
        if all(v['tt'].get(k) in('xong','loi') for k in ks):print('cho',ks,round(time.time()-t0),'s',v['tt']);assert all(v['tt'][k]=='xong' for k in ks);return v
        time.sleep(3)
    raise SystemExit('qua gio')
N=dict(lich='d',ngay=3,thang=11,nam=1988,gio=15,phut=20,gt='nam',mien='nam',canh=2,tinh=2,muon=['tien_bac','gia_dinh'],hoi='Năm 2027 tôi có nên vay tiền mở thêm cửa hàng không?')
assert g('/api/laso',{**N,'thang':13})[0]==400;assert g('/api/laso',{**N,'ngay':'x'})[0]==400
c,l=g('/api/laso',N);assert c==200 and 'text' not in l['laso'];print('la so',l['laso']['am'],l['laso']['canChi'],l['laso']['cuc'])
c,r=g('/api/tuvi',N);assert c==200,r;i=r['id'];assert g(f'/api/tuvi/{i}/mo',{})[0]==400;assert g(f'/api/tuvi/{i}/hoi',{'q':'a'})[0]==400
v=cho(i,('chinh','cung','nam1'));assert not v['mo'] and not {'them','nam2','hoithem'}&set(v);assert len(v['cung'])==12 and len(v['nam1']['months'])==6
n={'net':['Tâm đạo dài, dừng dưới ngón trỏ'],'nghia':['Kỳ vọng nhiều ở người thân','Nghĩ thực tế, tính toán kỹ']};g(f'/api/tuvi/{i}/tay',{'trai':n,'phai':n})
v=cho(i,('tay',));assert 'diff' not in v['tay']
assert g(f'/api/tuvi/{i}/mo',{})[0]==200;v=cho(i,('them','nam2'));assert len(v['them'])==len(v['chinh']['answers']) and v['nam2']['months'] and 'diff' in v['tay']
assert g(f'/api/tuvi/{i}/hoi',{'q':'Vợ tôi có nên cùng quản lý tiền không?'})[0]==200;v=cho(i,('hoi0',))
json.dump(v,open(sys.argv[2],'w'),ensure_ascii=False,indent=1);print('ID',i);print('DAT')
