"""Bấm hết giao diện tử vi bằng kết quả có sẵn, không gọi AI. python test/web_tuvi.py <url/> <kết-quả-đủ.json> <thư-mục-ra> [chitay.ketqua.json]"""
import copy,json,os,re,sys
from playwright.sync_api import sync_playwright
U,F,R=sys.argv[1:4];DU=json.load(open(F));os.makedirs(R,exist_ok=True);KT=open(sys.argv[4]).read() if len(sys.argv)>4 else None
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.path.expanduser('~/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome'))
    for n,w,h in(('pc',1920,1080),('tab',820,1180),('dt',390,844),('dt360',360,740),('hep',320,640)):
        c=b.new_context(viewport={'width':w,'height':h});g=c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)))
        st={'b':0,'mo':False,'tay':False,'hoi':0,'gui':None}
        def xem():
            d=copy.deepcopy(DU);b_=st['b'];d['mo']=st['mo'];t={'chinh':'xong' if b_>1 else 'cho','cung':'xong' if b_>2 else 'cho','nam1':'xong' if b_>2 else 'cho'}
            for k in('chinh','cung','nam1'):
                if t[k]!='xong':d[k]=None
            if st['tay']:t['tay']='xong';(d['tay'].pop('diff') if not st['mo'] else 0)
            else:d.pop('tay',None)
            if st['mo']:
                t.update(them='xong',nam2='xong');d['hoithem']=d['hoithem'][:st['hoi']]
                for i in range(st['hoi']):t[f'hoi{i}']='xong'
            else:[d.pop(k,None) for k in('them','nam2','hoithem')]
            d['tt']=t;return d
        def may(r):
            q=r.request;u=q.url.split('/api/')[1];H={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'Content-Type'}
            if q.method=='OPTIONS':return r.fulfill(status=204,headers=H)
            if u=='laso':st['gui']=json.loads(q.post_data);o={'q':DU['q'],'laso':DU['laso']}
            elif u=='tuvi':o={'id':DU['id']}
            elif u.endswith('/mo'):st['mo']=True;o=xem()
            elif u.endswith('/tay'):st['tay']=json.loads(q.post_data);o=xem()
            elif u.endswith('/hoi'):st['hoi']=1;o=xem()
            elif u.endswith('/xoa'):o={'ok':True}
            else:st['b']+=1;o=xem()
            r.fulfill(status=200,headers=H,content_type='application/json',body=json.dumps(o))
        g.route('**/api/**',may)
        def chup(t):
            g.wait_for_timeout(250);o=g.evaluate('document.documentElement.scrollWidth-innerWidth');assert o<=0,(n,t,o)
            x=g.evaluate("[...document.querySelectorAll('main *')].filter(e=>!e.closest('.muc-luc,svg,.ban')&&e.getBoundingClientRect().width&&e.getBoundingClientRect().right>innerWidth+1).map(e=>e.tagName+e.className)");assert not x,(n,t,x)
            k=g.evaluate("[...document.querySelectorAll('.o')].filter(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1).map(e=>e.innerText.slice(0,20))")
            if k:print('  o bi cat',n,t,k)
            g.screenshot(path=f'{R}/{n}-{t}.png',full_page=True)
        g.goto(U);chup('1-chu');g.click('.home .btn');g.wait_for_selector('.form');chup('2-nhap');L=lambda:g.inner_text('.form .loi');B='.form .btn'
        g.click(B);assert 'Ngày sinh chưa đúng' in L();g.fill('#ngay','31');g.fill('#thang','2');g.fill('#nam','1970');g.click(B);assert 'Ngày sinh chưa đúng' in L();g.fill('#ngay','3');g.click(B);assert 'nơi sinh' in L()
        g.click('.chon span:has-text("Quảng Trị")');g.click(B);assert 'giờ sinh' in L();g.select_option('#gio','23');assert 'giờ Tý' in g.inner_text('#tengio');g.click(B);assert 'giới tính' in L();g.click('.chon span:text-is("Nam")')
        g.click('.chon span:has-text("Âm lịch")');assert g.is_visible('#nhuan');g.click('.chon span:has-text("Dương lịch")');assert not g.is_visible('#nhuan');g.check('#kg');assert g.is_visible('#bao') and g.is_disabled(B);chup('2-khonggio');g.uncheck('#kg')
        for m in('Công việc','Tiền bạc','Nhà cửa'):g.click(f'.chon span:text-is("{m}")')
        assert g.is_disabled('.muon[value=hoc_hanh]');g.fill('#hoi','<b>Thử</b> "câu" hỏi?');chup('2-nhap-du');g.click(B);g.wait_for_selector('h1:has-text("đã lập xong")');x=st['gui'];assert (x['ngay'],x['nam'],x['gio'],x['mien'],x['gt'],x['muon'])==(3,1970,23,'nam','nam',['cong_viec','tien_bac','nha_cua']),x
        chup('3-kiem');g.click('#dung');g.wait_for_selector('h1:has-text("Đang đọc")');chup('4-cho');g.wait_for_selector('.kqt',timeout=15000);g.click('[data-t=laso]');assert 'đang giải' in g.inner_text('.cung');g.wait_for_selector('.cung .ngan',timeout=9000)
        ten=g.eval_on_selector_all('[data-c]','a=>a.map(x=>x.dataset.c)');assert len(ten)==12
        for k in ten:g.click(f'[data-c="{k}"]');assert g.inner_text('.cung h3')==k
        chup('6-laso');g.click('[data-t=nam]');assert g.locator('.thang section').count()==6 and g.locator('.khoa').count()==1;chup('5-nam-khoa');g.click('[data-t=them]');assert g.locator('.khoa').count()==1
        g.click('[data-t=tay]');assert g.locator('a:has-text("Chụp hai bàn tay")').count()==1;chup('8-tay-chua')
        if KT:
            g.evaluate("d=>localStorage['chitay.ketqua']=d",KT);g.click('[data-t=hoi]');g.click('[data-t=tay]');chup('8-tay-ghep');g.click('#ghep');g.wait_for_selector('.khoa');assert st['tay']['trai']['nghia'] and st['tay']['phai']['net'];chup('8-tay-khoa')
        g.click('[data-t=hoi]');assert 'Khi nào:' not in g.inner_text('#noi');chup('5-hoi-khoa');g.click('.khoa .btn');g.wait_for_selector('#mo');chup('7-mo');g.click('#mo');g.wait_for_selector('.kqt');assert 'Khi nào:' in g.inner_text('#noi') and not g.locator('.khoa').count();chup('9-hoi')
        g.click('[data-t=nam]');assert g.locator('.thang section').count()==len(DU['laso']['nam']['months']);chup('9-nam')
        if KT:g.click('[data-t=tay]');chup('9-tay')
        g.click('[data-t=them]');g.fill('.gui input','Một câu hỏi');g.click('.gui .btn');g.wait_for_selector('.may-noi b');assert 'Còn 2' in g.inner_text('.chat');chup('9-them')
        g.goto(U+'#trang-chu');g.wait_for_selector('.home');assert g.locator('a:has-text("Lá số gần nhất")').count()==1
        if KT:
            g.goto('about:blank');g.goto(U+'#ket-qua');g.wait_for_url('**/chi-tay.html#ket-qua');g.wait_for_selector('.kq');assert g.locator('a:has-text("để ghép chỉ tay")').count()==1;chup('10-chitay')
        g.goto('about:blank');g.goto(U+'#xem-'+DU['id']);g.wait_for_selector('#xoa');g.click('#xoa');g.click('#xoa');g.wait_for_selector('.home');assert not g.locator('a:has-text("Lá số gần nhất")').count()
        print(n,'OK',er);c.close()
    b.close()
