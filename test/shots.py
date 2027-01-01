
import sys,os
from playwright.sync_api import sync_playwright
B=sys.argv[1];O=sys.argv[2];os.makedirs(O,exist_ok=True)
R=['trang-chu','thong-tin','chup-trai','anh-mo','chup-phai','xem-lai','dang-xem','ket-qua']
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.path.expanduser('~/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome'))
    for n,w,h in(('pc',1920,1080),('dt',390,844),('tab',820,1180)):
        g=b.new_page(viewport={'width':w,'height':h});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:er.append(m.text) if m.type=='error' else None)
        for r in R:
            g.goto(f'{B}/?dung&{r}#{r}');g.wait_for_timeout(3600);g.screenshot(path=f'{O}/{n}-{r}.png',full_page=n=='dt')
            x=g.evaluate('document.documentElement.scrollWidth-innerWidth')
            if x>0:print('TRAN',n,r,x)
        print(n,'loi:',er)
    g=b.new_page(viewport={'width':390,'height':844});g.goto(B+'/?flow');g.click('text=Bắt đầu xem');g.click('text=Nữ >> nth=-1');g.click('text=Mở camera')
    g.wait_for_url('**#xem-lai',timeout=20000);assert 'Tay phải (tay chính)' in g.inner_text('#app');g.click('#xem');g.wait_for_url('**#ket-qua',timeout=15000)
    assert g.get_attribute('.tab [data-t=phai]','aria-pressed')=='true'
    g.click('.ds [data-l=tam_dao]');assert 'tâm đạo cong lên' in g.inner_text('.noi');g.click('.diem[data-l=tri_dao]');assert 'Trí đạo hơi dốc' in g.inner_text('.noi');g.click('.tab [data-t=trai]')
    print('luong chinh OK');b.close()
