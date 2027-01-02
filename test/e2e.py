"""Luồng thật: camera giả (tay trái rồi tay phải) > AI thật > kết quả > lưu ảnh. Tốn một lượt xem.
python test/e2e.py <url> <thư-mục-ra> <cam.y4m> [tệp-trái tệp-phải]"""
import json,os,sys,time
from playwright.sync_api import sync_playwright
U,O,CAM=sys.argv[1:4];F=sys.argv[4:];os.makedirs(O,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.path.expanduser('~/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome'),args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+os.path.abspath(CAM)])
    c=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,permissions=['camera'],accept_downloads=True);g=c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
    g.goto(U+'/chi-tay.html#ma=linkcu');g.wait_for_selector('.home');assert 'linkcu' not in g.url
    g.click('text=Bắt đầu xem');[g.click(f'.chon label:has-text("{x}")') for x in('Tình duyên','Tiền bạc','Gia đình')];assert g.locator('form [type=checkbox]:disabled').count()==3;g.click('.chon label:has-text("Gia đình")');g.fill('#hoi','Tôi nên làm gì để vợ chồng bớt cãi nhau?');g.screenshot(path=O+'/1-form.png',full_page=True);g.click('text=Mở camera')
    t=time.time();tt=set()
    if F:
        for h in('trai','phai'):
            g.wait_for_url('**#chup-'+h);g.set_input_files('#tep',F[0 if h=='trai' else 1]);g.wait_for_url(lambda u:'chup-'+h not in u,timeout=60000)
    # tay nào lên hình trước thì web chụp tay đó trước
    cho=set()
    while 'xem-lai' not in g.url:
        try:
            s=(g.inner_text('h1',timeout=500),*g.locator('.kt b').all_inner_texts())
            if s not in tt: tt.add(s);print(round(time.time()-t,1),s,flush=True)
            if s[2] in('Tay trái','Tay phải') and s[2] not in cho: cho.add(s[2]);g.screenshot(path=O+f'/2-cam-{len(cho)}.png')
        except Exception:pass
        g.wait_for_timeout(150)
        assert time.time()-t<120
    g.wait_for_url('**#xem-lai');g.wait_for_timeout(500);g.screenshot(path=O+'/3-duyet.png',full_page=True);print('canh bao:',g.locator('.duyet em').all_inner_texts())
    t=time.time();g.click('#xem');g.wait_for_url('**#dang-xem',timeout=60000);g.wait_for_timeout(2500);g.screenshot(path=O+'/4-doi.png')
    g.reload();g.wait_for_url('**#ket-qua',timeout=400000);print('AI giay:',round(time.time()-t))
    g.wait_for_timeout(900);g.screenshot(path=O+'/5-kq-dt.png',full_page=True)
    d=g.evaluate("JSON.parse(localStorage['chitay.ketqua'])");json.dump(d,open(O+'/kq.json','w'),ensure_ascii=False);assert len(d['answers'])>=3,d['answers'];assert g.locator('.dap').count()==len(d['answers']);print([x['topic'] for x in d['answers']])
    for n in('tam_dao','tri_dao'):g.click(f'.ds [data-l={n}]')
    g.set_viewport_size({'width':1920,'height':1080})
    for h in('trai','phai'):g.click(f'.tab [data-t={h}]');g.wait_for_timeout(500);g.screenshot(path=O+f'/6-kq-{h}.png')
    with g.expect_download() as dl:g.click('#luu')
    dl.value.save_as(O+'/luu.jpg')
    for w in(390,820,1920):
        g.set_viewport_size({'width':w,'height':900})
        for r in('trang-chu','thong-tin','ket-qua'):
            g.goto(U+'/chi-tay.html#'+r);g.wait_for_timeout(200);x=g.evaluate('document.documentElement.scrollWidth-innerWidth');assert x<=0,(w,r,x)
    print('loi trang:',er);print('XONG');b.close()
