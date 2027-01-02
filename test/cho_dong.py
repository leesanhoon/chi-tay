"""Mọi chỗ chờ phải có chuyển động; không gọi AI. python test/cho_dong.py <url/> <kết-quả-tử-vi-đủ.json> <thư-mục-ra>"""
import copy,json,os,sys
from playwright.sync_api import sync_playwright
U,F,R=sys.argv[1:4];DU=json.load(open(F));os.makedirs(R,exist_ok=True);H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type'}
CHAY="()=>document.getAnimations().filter(a=>a.playState==='running'&&a.effect.getTiming().iterations===Infinity&&a.effect.target.getClientRects().length).length"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.path.expanduser('~/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome'))
    for n,w,h,it in(('pc',1920,1080,0),('dt',390,844,0),('hep',320,640,0),('it-dong',390,844,1)):
        c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce' if it else 'no-preference');g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));st={'muc':'mo','giu':None}
        def may(r):
            q=r.request;u=q.url.split('/api/')[1]
            if q.method=='OPTIONS':return r.fulfill(status=204,headers=H)
            if u.startswith('job/'):return r.fulfill(json={'state':'run','steps':{'trai':True,'phai':False,'so':False}},headers=H)
            if u=='laso':st['giu']=r;return
            d=copy.deepcopy(DU);m=st['muc'];d['tt']={'chinh':'xong','cung':'xong','nam1':'xong'};d['mo']=m=='tra'
            if m=='mo':return
            if m=='cho':d['tt'].update(chinh='cho',cung='cho');d['chinh']=d['cung']=None
            if m=='cung':d['tt'].update(cung='cho',nam1='cho',tay='cho');d['cung']=d['nam1']=None;d.pop('tay',None)
            if m=='tra':d['tt'].update(them='cho',nam2='cho',hoi0='cho');d['them']=d['nam2']=None;d['hoithem']=[{'q':'Một câu hỏi?'}]
            r.fulfill(json=d,headers=H)
        g.route('**/api/**',may)
        def xet(t,it_nhat=1):
            g.wait_for_timeout(500);k=g.evaluate(CHAY);assert it or k>=it_nhat,(n,t,k);assert not it or k==0,(n,t,k)
            o=g.evaluate('document.documentElement.scrollWidth-innerWidth');assert o<=0,(n,t,o);g.screenshot(path=f'{R}/{n}-{t}.png',full_page=True);return k
        def mo_(m):st['muc']=m;g.goto('about:blank');g.goto(U+'#xem-'+DU['id'])
        mo_('mo');kq=[xet('mo')];mo_('cho');g.wait_for_selector('.doc');kq.append(xet('cho',2))
        a=[g.evaluate("[document.querySelector('.sang').dataset.i,document.querySelector('.meo').textContent,document.querySelector('[data-tu]').textContent].join('|')") for _ in range(3) if g.wait_for_timeout(2500) is None];assert len(set(a))==3,a
        g.screenshot(path=f'{R}/{n}-cho2.png',full_page=True)
        mo_('cung');g.wait_for_selector('.kqt')
        for t in('laso','nam','tay'):g.click(f'[data-t={t}]');kq.append(xet(t,4))
        mo_('tra');g.wait_for_selector('.kqt');kq.append(xet('tra',4));g.click('[data-t=them]');kq.append(xet('chat',3))
        g.goto('about:blank');g.goto(U+'#nhap');g.fill('#ngay','3');g.fill('#thang','2');g.fill('#nam','1990');g.select_option('#gio','8');g.click('.chon span:text-is("Nam")');g.click('.form .btn');kq.append(xet('nut'));st['giu'].fulfill(status=500,json={},headers=H);g.wait_for_timeout(300);assert not g.locator('.btn.ron').count() and g.is_enabled('.form .btn')
        g.goto(U+'chi-tay.html');g.evaluate("localStorage['chitay.viec']=JSON.stringify({id:'x'.repeat(24),gioi:'nam',luc:Date.now()-61000})");g.reload();g.wait_for_selector('.chay');kq.append(xet('chitay',2));assert '1 phút' in g.inner_text('#dem') and g.inner_text('.meo')
        print(n,'OK',kq,a[0],'->',a[2],er);assert not er;c.close()
    b.close()
