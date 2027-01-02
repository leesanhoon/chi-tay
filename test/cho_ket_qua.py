"""Màn hình chờ: kết quả giả, không gọi AI. Kiểm cả lúc một lần hỏi bị treo và lúc mất mạng.
python test/cho_ket_qua.py <url> <kq.json: trả lời của máy chủ, hoặc chỉ phần result>"""
import json,os,sys,time
from playwright.sync_api import sync_playwright
U,F=sys.argv[1:3];J=json.load(open(F));J=J if 'state' in J else {'state':'done','result':J};J.setdefault('steps',{'trai':True,'phai':True,'so':True});CH={'Access-Control-Allow-Origin':'*'}
PX='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.path.expanduser('~/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome'))
    for kieu in('thuong','treo','mat-mang'):
        g=b.new_page(viewport={'width':390,'height':844});er=[];n=[0];g.on('pageerror',lambda e:er.append(str(e)))
        def tra(r):
            n[0]+=1
            if n[0]==1:return r.fulfill(json={'state':'run','steps':{'trai':True,'phai':False,'so':False}},headers=CH)
            if n[0]==2 and kieu=='treo':return
            if n[0] in(2,3) and kieu=='mat-mang':return r.abort()
            r.fulfill(json=J,headers=CH)
        g.route('**/api/job/**',tra);g.goto(U)
        g.evaluate("a=>{localStorage['chitay.viec']=JSON.stringify({id:'x'.repeat(24),gioi:'nam',luc:Date.now()});localStorage['chitay.anh']=JSON.stringify({trai:a,phai:a})}",PX)
        t=time.time();g.reload()
        try:g.wait_for_url('**#ket-qua',timeout=45000);g.wait_for_selector('.dap');print(kieu,'OK',round(time.time()-t,1),'s, hoi',n[0],'lan',er)
        except Exception as e:print(kieu,'HONG, hoi',n[0],'lan',er,g.url,str(e)[:90])
        g.close()
    b.close()
