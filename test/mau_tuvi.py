"""Bấm hết luồng mockup tử vi. python test/mau_tuvi.py <url-mau/> <thư-mục-ra>"""
import os,sys
from playwright.sync_api import sync_playwright
U,R=sys.argv[1:3];os.makedirs(R,exist_ok=True)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.path.expanduser('~/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome'))
    for n,w,h in(('pc',1920,1080),('tab',820,1180),('dt',390,844),('hep',320,640),('dt360',360,740)):
        g=b.new_page(viewport={'width':w,'height':h});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('response',lambda r:er.append(r.url) if r.status>=400 else None)
        def chup(t):
            g.wait_for_timeout(250);o=g.evaluate('document.documentElement.scrollWidth-innerWidth');assert o<=0,(n,t,o)
            x=g.evaluate("[...document.querySelectorAll('main *')].filter(e=>!e.closest('.muc-luc,svg,.ban')&&e.getBoundingClientRect().width&&e.getBoundingClientRect().right>innerWidth+1).map(e=>e.tagName+e.className)");assert not x,(n,t,x)
            c=g.evaluate("[...document.querySelectorAll('.o')].filter(e=>e.scrollHeight>e.clientHeight+1||e.scrollWidth>e.clientWidth+1).map(e=>e.innerText.slice(0,20))")
            if c:print('  o bi cat',n,t,c)
            g.screenshot(path=f'{R}/{n}-{t}.png',full_page=True)
        g.goto(U);chup('1-chu');g.click('.home .btn:has-text("Lập lá số")');chup('2-nhap');g.check('#kg');assert 'không thu tiền' in g.inner_text('#bao');g.uncheck('#kg');assert not g.is_visible('#nhuan');g.fill('#ng','31');g.fill('#th','2');g.click('.form .btn');assert 'chưa đúng' in g.inner_text('#saingay');g.fill('#ng','21');g.fill('#th','8');g.click('.chon span:has-text("Âm lịch")');assert g.is_visible('#nhuan');g.click('.chon span:has-text("Dương lịch")');g.select_option('#gio','23');assert 'giờ Tý' in g.inner_text('#tengio');g.select_option('#gio','7');assert 'giờ Thìn' in g.inner_text('#tengio')
        g.click('.form .btn');g.wait_for_selector('h1:has-text("đã lập xong")');chup('3-kiem');g.click('text=Đúng rồi');g.wait_for_selector('.kqt',timeout=9000)
        dai=lambda:sum((g.click(f'[data-t={k}]'),len(g.inner_text('#noi')))[1] for k in('hoi','nam','tay'))
        d0=dai();assert g.locator('.khoa').count()==1;g.click('[data-t=nam]');assert g.locator('.thang section').count()==6;chup('5-nam-khoa');g.click('[data-t=them]');assert g.locator('.khoa').count()==1 and not g.locator('.gui').count()
        g.click('[data-t=hoi]');assert 'Khi nào:' not in g.inner_text('#noi');chup('5-hoi-khoa');g.click('.khoa .btn');chup('4-tien');g.click('text=Giả lập');g.wait_for_selector('.kqt');assert dai()>d0 and not g.locator('.khoa').count();g.click('[data-t=hoi]');assert 'Khi nào:' in g.inner_text('#noi');chup('5-hoi')
        g.click('[data-t=laso]')
        ten=g.eval_on_selector_all('[data-c]','a=>a.map(x=>x.dataset.c)');assert len(ten)==12
        for c in ten:g.click(f'[data-c="{c}"]');assert g.inner_text('.cung h3')==c
        g.click('[data-c="Quan Lộc"]');chup('6-laso');g.click('[data-t=nam]');assert g.locator('.thang section').count()==12;chup('7-nam');g.click('[data-t=tay]');chup('8-tay')
        g.click('[data-t=them]');g.click('.goiy button');assert 'Còn 2' in g.inner_text('#con');chup('9-them')
        for m in('khong-gio','loi'):g.select_option('#nhay',m);chup(m)
        print(n,'OK',er);g.close()
    b.close()
