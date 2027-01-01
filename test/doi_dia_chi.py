"""Link cũ chitay.* phải sang tuvi.* kèm kết quả đã lưu. Không gọi AI.
python test/doi_dia_chi.py <kq.json lưu từ localStorage chitay.ketqua>"""
import json,os,sys
from playwright.sync_api import sync_playwright
CU,MOI='https://chitay.tanninh.id.vn','https://tuvi.tanninh.id.vn';D=open(sys.argv[1]).read()
ANH='data:image/jpeg;base64,'+'A'*250000
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.path.expanduser('~/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome'))
    c=b.new_context();g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
    g.route(CU+'/__seed',lambda r:r.fulfill(body='<p>',content_type='text/html'));g.goto(CU+'/__seed')
    g.evaluate("([d,a])=>{localStorage['chitay.ketqua']=d;localStorage['chitay.anh']=JSON.stringify({trai:a,phai:a})}",[D,ANH])
    g.goto(CU+'/?x=1#ket-qua');g.wait_for_url(MOI+'/**',timeout=30000);g.wait_for_timeout(1500)
    print('co du lieu:',g.url[:80],'ketqua giong',g.evaluate("localStorage['chitay.ketqua']")==D,'anh',len(g.evaluate("localStorage['chitay.anh']||''")),'muc tra loi',g.locator('.dap').count(),er)
    g=b.new_context().new_page();g.goto(CU+'/');g.wait_for_url(MOI+'/**',timeout=30000);print('moi tinh:',g.url,g.title(),g.inner_text('h1'))
    print('goi may chu:',g.evaluate("fetch('https://chitay-api.tanninh.id.vn/api/ping').then(r=>r.status+' doc duoc').catch(e=>'LOI '+e)"))
    b.close()
