"""Điện thoại hai camera (giả): đổi sang camera trước rồi tự chụp đủ hai tay. Không gọi AI.
python test/camera_truoc.py <url> <tay-trái.png> <tay-phải.png> <thư-mục-ra>"""
import base64,json,os,sys
from playwright.sync_api import sync_playwright
U,A,B,O=sys.argv[1:5];os.makedirs(O,exist_ok=True)
D=[('data:image/png;base64,'+base64.b64encode(open(f,'rb').read()).decode()) for f in(A,B)]
GIA="""(()=>{const D=__D__,KIEU='__K__';const im=D.map(s=>{const i=new Image;i.src=s;return i});window.__gum=[];let ban=0;
const md=navigator.mediaDevices;md.enumerateDevices=async()=>KIEU==='mot'?[{kind:'videoinput'}]:[{kind:'videoinput'},{kind:'videoinput'}];
md.getUserMedia=async c=>{const f=c.video.facingMode,h=f.exact||f.ideal;__gum.push(JSON.stringify(f));
 if(KIEU==='ban'&&h==='user'&&!ban++)throw new DOMException('ban','NotReadableError');if(KIEU==='hong'&&h==='user')throw new DOMException('x','NotReadableError');
 await Promise.all(im.map(i=>i.decode()));const k=document.createElement('canvas');k.width=960;k.height=1280;const t=k.getContext('2d');
 const ve=()=>{const i=im[/phai/.test(location.hash)?1:0];t.save();if(KIEU==='lat'&&h==='user'){t.translate(960,0);t.scale(-1,1)}t.drawImage(i,0,0,960,1280);t.restore()};ve();setInterval(ve,60);
 const s=k.captureStream(15),q=s.getVideoTracks()[0];q.getSettings=()=>KIEU==='mot'?{}:{facingMode:h};return s}})()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.path.expanduser('~/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome'))
    for kieu in('thuong','mot','ban','lat','hong'):
        c=b.new_context(viewport={'width':360,'height':740},device_scale_factor=2,has_touch=True,is_mobile=True);g=c.new_page();er=[]
        g.on('pageerror',lambda e:er.append(str(e)));g.add_init_script(GIA.replace('__D__',json.dumps(D)).replace('__K__',kieu))
        g.goto(U+'/#chup-trai');g.click('#doi:not([disabled])');g.wait_for_timeout(1300)
        g.screenshot(path=f'{O}/{kieu}.png')
        if kieu=='hong':
            assert 'camera trước' in g.inner_text('.loi');g.click('#doi:not([disabled])');g.wait_for_timeout(500);assert g.inner_text('.loi')==''
        else: assert 'soi' in g.get_attribute('.may','class')
        g.wait_for_url('**#xem-lai',timeout=60000);g.wait_for_timeout(300);g.screenshot(path=f'{O}/{kieu}-duyet.png')
        print(kieu,'OK',g.evaluate('__gum'),g.locator('.duyet em').all_inner_texts(),er,flush=True);assert not er
        c.close()
    b.close()
