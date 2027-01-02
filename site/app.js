import {HandLandmarker} from './vendor/vision_bundle.mjs';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],app=$('#app');
const MAY=['127.0.0.1','localhost'].includes(location.hostname),API=MAY?'http://127.0.0.1:8110':'https://chitay-api.tanninh.id.vn';
const L={sinh_dao:['Sinh đạo','#ff7a59'],tri_dao:['Trí đạo','#63d2c2'],tam_dao:['Tâm đạo','#ff9fb5'],dinh_menh:['Định mệnh','#f0c455'],hon_nhan:['Hôn nhân','#f3eadb'],thai_duong:['Thái dương','#a9c7f5']};
const O=Object.keys(L),HANH={kim:'Kim',moc:'Mộc',thuy:'Thuỷ',hoa:'Hoả',tho:'Thổ'};
const KH={tinh_cach:'Tính cách',cong_viec:'Công việc',tien_bac:'Tiền bạc',tinh_duyen:'Tình duyên',gia_dao:'Gia đình',quy_nhan:'Bạn bè, người giúp đỡ',suc_khoe:'Nếp sống, nghỉ ngơi',van_trinh:'Từng giai đoạn'},NGHIA={sinh_dao:'sức sống',tri_dao:'cách suy nghĩ',tam_dao:'tình cảm',dinh_menh:'công việc',hon_nhan:'gắn bó lứa đôi',thai_duong:'được người khác biết đến'},MUC={thuan:'Thuận',binh:'Bình thường',luu_y:'Cần lưu ý'};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const ten=t=>t==='trai'?'trái':'phải',kia=t=>t==='trai'?'phai':'trai';
const kho={get(k){try{return JSON.parse(localStorage.getItem('chitay.'+k))}catch{return null}},set(k,v){try{localStorage.setItem('chitay.'+k,JSON.stringify(v))}catch{}},del(k){localStorage.removeItem('chitay.'+k)}};
let st=Object.assign({gioi:'nam',thuan:'phai'},kho.get('nguoi'));
let muon=[],hoi='';
let anh={},canh={},tay='trai',chon='sinh_dao',bao='',dung=[];
let kq=kho.get('ketqua');
const chinh=(g=st.gioi)=>g==='nam'?'trai':'phai';
const don=f=>dung.push(f),sau=(f,t)=>{const i=setTimeout(f,t);don(()=>clearTimeout(i))};
const di=h=>{location.hash==='#'+h?mo():location.hash=h};

/* ---------- vẽ bàn tay và đường chỉ ---------- */
function path(p){const q=p.map(([x,y])=>[x*900,y*1200]);let d=`M${q[0]}`;for(let i=0;i<q.length-1;i++){const a=q[i-1]||q[i],b=q[i],c=q[i+1],e=q[i+2]||c;d+=`C${b[0]+(c[0]-a[0])/6} ${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6} ${c[1]-(e[1]-b[1])/6} ${c[0]} ${c[1]}`}return d}
function datSo(f){const da=[],kx=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),out={};
 for(const l of f){const q=l.points.map(([x,y])=>[x*900,y*1200]),n=q.length,keo=(a,b)=>{const k=kx(a,b)||1;return [a[0]+(a[0]-b[0])/k*46,a[1]+(a[1]-b[1])/k*46]};
  const khac=f.filter(o=>o!==l).flatMap(o=>o.points.map(([x,y])=>[x*900,y*1200]));
  let tot=null,diem=-1;for(const c of [keo(q[n-1],q[n-2]),keo(q[0],q[1]),q[n>>1]]){const p=[Math.min(856,Math.max(44,c[0])),Math.min(1156,Math.max(44,c[1]))];const s=Math.min(150,...khac.map(k=>kx(k,p)),...da.map(k=>kx(k,p)*.8));if(s>diem+12){diem=s;tot=p}}
  da.push(tot);out[l.id]=tot}return out}
function hand(src,alt,lines,o={}){const f=(lines||[]).filter(l=>l.found),vt=o.diem?datSo(f):{};
 const ve=f.map((l,i)=>{const d=path(l.points),m=o.chon&&o.chon!==l.id?.4:1,a=`style="animation-delay:${i*.3}s;opacity:`;return `<path class="ln vien" pathLength="1" d="${d}" ${a}${m*.45}"/><path class="ln" pathLength="1" d="${d}" stroke="${L[l.id][1]}" ${a}${m}${o.chon===l.id?';stroke-width:11':''}"/>`}).join('');
 const so=o.diem?f.map(l=>{const[x,y]=vt[l.id];return `<g class="diem" data-l="${l.id}"><circle cx="${x}" cy="${y}" r="${o.chon===l.id?33:27}" fill="${L[l.id][1]}"/><text x="${x}" y="${y}">${O.indexOf(l.id)+1}</text></g>`}).join(''):'';
 return `<div class="hand ${o.cls||''}"><img src="${src}" alt="${alt}"><svg viewBox="0 0 900 1200" aria-hidden="true">${ve}${so}</svg></div>`}

/* ---------- nhận bàn tay ---------- */
let may=null;
function napMay(){return may||=(async()=>{const g=f=>new URL('vendor/'+f,location.href).href;return HandLandmarker.createFromOptions({wasmLoaderPath:g('vision_wasm_internal.js'),wasmBinaryPath:g('vision_wasm_internal.wasm')},{baseOptions:{modelAssetPath:g('hand_landmarker.task'),delegate:'CPU'},runningMode:'IMAGE',numHands:1,minHandDetectionConfidence:.5})})().catch(e=>{console.warn('nhan tay',e);may=null;return null})}
function timTay(m,c){const r=m.detect(c);if(!r.landmarks.length)return null;const p=r.landmarks[0].map(a=>[a.x*c.width,a.y*c.height]);
 const[a,b,e]=[p[0],p[5],p[17]],hinh=(b[0]-a[0])*(e[1]-a[1])-(b[1]-a[1])*(e[0]-a[0])>0?'trai':'phai',h=r.handedness[0][0];
 return {p,tay:hinh,mu:h.score>.9&&(/left/i.test(h.categoryName)?'trai':'phai')!==hinh}}
const kc=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const xoe=p=>[[8,6],[12,10],[16,14],[20,18]].every(([t,g])=>kc(p[t],p[0])>kc(p[g],p[0])*1.03);
const XUONG=[[0,1,2,3,4],[0,5,6,7,8],[5,9,10,11,12],[9,13,14,15,16],[13,17,18,19,20],[0,17]];
let camSan=null;const tatCam=()=>{camSan?.s.getTracks().forEach(x=>x.stop());camSan=null};
/* xoay thẳng, cắt vừa bàn tay, ra ảnh 3:4 */
function catTay(c,p){const g=Math.atan2(p[9][0]-p[0][0],-(p[9][1]-p[0][1])),cs=Math.cos(-g),sn=Math.sin(-g),q=p.map(([x,y])=>[x*cs-y*sn,x*sn+y*cs]),d=kc(p[0],p[9]);
 const xs=q.map(a=>a[0]),ys=q.map(a=>a[1]);let x0=Math.min(...xs)-d*.3,x1=Math.max(...xs)+d*.3,y0=Math.min(...ys)-d*.2,y1=Math.max(...ys)+d*.22,w=x1-x0,h=y1-y0;
 if(w/h<.75){const k=h*.75;x0-=(k-w)/2;w=k}else{const k=w/.75;y0-=(k-h)/2;h=k}
 const o=tao(1200,1600),s=1200/w,t=o.getContext('2d');t.fillStyle='#1c1917';t.fillRect(0,0,1200,1600);t.imageSmoothingQuality='high';t.scale(s,s);t.translate(-x0,-y0);t.rotate(-g);t.drawImage(c,0,0);return o}
function catGiua(c,vua){const o=tao(1200,1600),s=(vua?Math.min:Math.max)(1200/c.width,1600/c.height),t=o.getContext('2d');t.fillStyle='#1c1917';t.fillRect(0,0,1200,1600);t.drawImage(c,(1200-c.width*s)/2,(1600-c.height*s)/2,c.width*s,c.height*s);return o}
function tao(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function luoi(url){return new Promise((ok,loi)=>{const i=new Image;i.onerror=loi;i.onload=()=>{const c=tao(1200,1600),t=c.getContext('2d');t.drawImage(i,0,0,1200,1600);t.strokeStyle='rgba(0,235,255,.42)';t.lineWidth=1.5;t.font='22px sans-serif';
 for(let k=1;k<10;k++){t.beginPath();t.moveTo(k*120,0);t.lineTo(k*120,1600);t.moveTo(0,k*160);t.lineTo(1200,k*160);t.stroke();t.fillStyle='rgba(0,0,0,.6)';t.fillRect(k*120-19,0,38,26);t.fillRect(0,k*160-13,38,26);t.fillStyle='#7ff4ff';t.fillText('.'+k,k*120-11,21);t.fillText('.'+k,8,k*160+8)}ok(c.toDataURL('image/jpeg',.88))};i.src=url})}
const nho=url=>new Promise((ok,loi)=>{const i=new Image;i.onerror=loi;i.onload=()=>{const c=tao(900,1200);c.getContext('2d').drawImage(i,0,0,900,1200);ok(c.toDataURL('image/jpeg',.82))};i.src=url});
function doNet(c,p){const d=kc(p[0],p[9]),cx=(p[0][0]+p[9][0])/2,cy=(p[0][1]+p[9][1])/2,a=tao(160,160),t=a.getContext('2d',{willReadFrequently:true});t.drawImage(c,cx-d*.45,cy-d*.45,d*.9,d*.9,0,0,160,160);const q=t.getImageData(0,0,160,160).data,g=new Float32Array(25600);let s=0,net=0;for(let i=0;i<25600;i++){g[i]=.3*q[i*4]+.59*q[i*4+1]+.11*q[i*4+2];s+=g[i]}for(let y=1;y<159;y++)for(let x=1;x<159;x++){const i=y*160+x;net+=Math.abs(4*g[i]-g[i-1]-g[i+1]-g[i-160]-g[i+160])}return {sang:s/25600,net:net/24964}}

/* ---------- gọi máy chủ ---------- */
const demGio=(tu,lau)=>{const s=Math.max(0,Math.floor((Date.now()-tu)/1000));return `Đã chờ ${s<60?s+' giây':Math.floor(s/60)+' phút '+s%60+' giây'}${s>lau?'. Hơi lâu hơn thường lệ, máy chủ vẫn đang làm':''}.`},doiChu=(e,t)=>{if(e&&e.textContent!==t){e.textContent=t;if(e.classList.contains('meo'))e.animate?.([{opacity:0},{opacity:1}],350)}};
const maMay=()=>{let m;try{m=localStorage.getItem('tuvi.may')}catch{}if(!/^[0-9a-f]{32}$/.test(m||'')){m=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,'0')).join('');try{localStorage.setItem('tuvi.may',m)}catch{}}return m};
async function goi(duong,o={}){let r;try{r=await fetch(API+duong,{...o,signal:AbortSignal.timeout?.(o.body?90000:12000),headers:o.body?{'Content-Type':'application/json'}:{}})}catch{throw Object.assign(Error('Chưa nối được máy chủ. Kiểm tra mạng rồi thử lại nhé'),{mang:1})}
 const d=await r.json().catch(()=>({}));if(!r.ok)throw Object.assign(Error(d.error||'Máy chủ gặp lỗi, thử lại nhé'),{ma:r.status});return d}

function doiThuong(k){if(!k.aspects)return `<h2>Chuyện đời thường</h2><div class="viec">${[['Công việc',k.work],['Tình duyên',k.love],['Tiền bạc',k.money]].map(([a,b])=>`<div><h3>${a}</h3><p>${esc(b)}</p></div>`).join('')}</div><p class="ket">${esc(k.advice)}</p>`;
 return `<h2>Các chuyện khác</h2><div class="khia">${k.aspects.map(a=>`<section><h3>${KH[a.id]}<span class="muc ${a.level}">${MUC[a.level]}</span></h3><p>${esc(a.good)}</p>${a.watch?`<p><b class="xau">Cần để ý:</b> ${esc(a.watch)}</p>`:''}</section>`).join('')}</div><h2>Nên làm gì</h2><ol class="nen">${k.advice.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`}

/* ---------- các màn hình ---------- */
const man={
'trang-chu'(){const f=READING.lines;app.innerHTML=`<section class="home"><div><h1><span>Đưa hai bàn tay,</span> <span>nghe dân gian kể</span></h1><p>Chụp tay trái và tay phải. Từng đường chỉ sẽ được vẽ lại ngay trên ảnh của bạn, kèm lời giải theo lối xem chỉ tay xưa.</p><div class="row"><a class="btn" href="#thong-tin">Bắt đầu xem</a>${kq?'<a class="btn phu" href="#ket-qua">Kết quả gần nhất</a>':''}</div><p class="note">Xem cho vui và để hiểu nếp xưa, không dùng để quyết định chuyện lớn.</p><p class="note">Ảnh mẫu: <a href="https://commons.wikimedia.org/wiki/File:Right_Hand_Palm.png">Eyefive45, Wikimedia Commons</a>, CC BY-SA 4.0, đã tách nền.</p></div>${hand('img/tay-phai.webp','Lòng bàn tay phải mẫu với các đường chỉ được tô màu',f,{cls:'ve'})}</section>`},
'thong-tin'(){napMay();const r=(n,v,t)=>`<label><input type="radio" name="${n}" value="${v}" ${st[n]===v?'checked':''}><span>${t}</span></label>`;
 app.innerHTML=`<form class="form"><h1>Trước khi chụp</h1><p>Người xưa xem theo lối “nam tả, nữ hữu”: nam lấy tay trái làm chính, nữ lấy tay phải.</p><fieldset><legend>Bạn là</legend><div class="chon">${r('gioi','nam','Nam')}${r('gioi','nu','Nữ')}</div></fieldset><fieldset><legend>Tay thuận</legend><div class="chon">${r('thuan','trai','Tay trái')}${r('thuan','phai','Tay phải')}</div></fieldset><fieldset><legend>Bạn muốn biết điều gì nhất?</legend><p class="note chonmay">Chọn tối đa 3 điều. Không chọn thì web nói chuyện nổi bật nhất trên tay bạn.</p><div class="chon">${['tinh_duyen','cong_viec','tien_bac','gia_dao','tinh_cach','quy_nhan'].map(k=>`<label><input type="checkbox" value="${k}" ${muon.includes(k)?'checked':''}><span>${KH[k]}</span></label>`).join('')}</div></fieldset><div class="hoi"><label for="hoi">Câu hỏi riêng (không bắt buộc)</label><textarea id="hoi" rows="2" maxlength="200" placeholder="Ví dụ: Tôi có hợp tự kinh doanh không?">${esc(hoi)}</textarea></div><p class="loi" role="alert">${esc(bao)}</p><button class="btn">Mở camera</button><p class="note">Ảnh được gửi tới máy chủ và AI Claude để đọc chỉ tay. Máy chủ xoá ảnh ngay khi đọc xong. Ảnh và kết quả gần nhất chỉ còn lưu trên máy của bạn.</p></form>`;
 bao='';$('#hoi').oninput=e=>hoi=e.target.value;const gh=()=>$$('form [type=checkbox]').forEach(x=>x.disabled=!x.checked&&muon.length>=3);gh();$('form').onchange=e=>{if(e.target.type==='checkbox'){muon=$$('form [type=checkbox]:checked').map(x=>x.value);gh()}else if(e.target.name){st[e.target.name]=e.target.value;kho.set('nguoi',st)}};
 $('form').onsubmit=e=>{e.preventDefault();kho.set('nguoi',st);anh={};canh={};di('chup-trai')}},
chup(t){const loi=bao;bao='';const coKia=!!anh[kia(t)],lai=!!loi||!!anh[t];
 app.innerHTML=`<section class="cam"><div class="hand may"><div class="guong"><video playsinline muted autoplay></video><svg viewBox="0 0 900 1200" aria-hidden="true"><path class="guide" ${t==='trai'?'transform="translate(900 0) scale(-1 1)"':''} d="${OUTLINE}"/><g class="xuong"></g></svg></div><div class="dem" aria-live="polite"></div><p class="nhac" role="status"></p><button class="doicam" id="doi" hidden>Đổi camera</button></div><div><h1>${lai?'Chụp lại tay '+ten(t):coKia?'Giờ đến tay '+ten(t):'Đưa một bàn tay lên'}</h1><p class="huong">${loi?esc(loi)+'. Ra chỗ sáng hơn và giữ tay yên một chút.':coKia?(lai?'':'Đã chụp xong tay '+ten(kia(t))+'. ')+'Đưa tay '+ten(t)+' lên, web tự chụp.':'Tay nào trước cũng được. Xoè lòng bàn tay trước camera, web tự nhận ra và tự chụp.'}</p><ul class="kt"><li>Đủ sáng<b>Đang mở</b></li><li>Nhận bàn tay<b>Đang mở</b></li><li>Giữ yên<b>Đang mở</b></li></ul><div class="row"><button class="btn" id="chup" disabled>Chụp ngay</button><button class="btn phu" id="tai">Chọn ảnh</button></div><input type="file" id="tep" accept="image/*" hidden><p class="loi" role="alert"></p></div></section>`;
 const v=$('video'),li=$$('.kt li'),khung=$('.may'),dem=$('.dem');let song=true,luong=null,m=null,cu=null,yen=0,bat=0,tot=null,xongRoi=false;
 don(()=>{song=false;if(!/^#chup-/.test(location.hash))tatCam()});
 const nhac=s=>{const n=$('.nhac');if(n&&n.textContent!==s)n.textContent=s};const ghi=(i,ok,s)=>{li[i].className=ok?'ok':'';li[i].querySelector('b').textContent=s};
 const nhan=(c,w,la)=>{if(xongRoi)return;xongRoi=true;let h=t;if(la&&la!==t){if(coKia)w=w||'sai';else h=la}anh[h]=c.toDataURL('image/jpeg',.9);canh[h]=w||'';navigator.vibrate?.(70);di(anh[kia(h)]?'xem-lai':'chup-'+kia(h))};
 const chupHinh=()=>{const c=tao(v.videoWidth,v.videoHeight);c.getContext('2d').drawImage(v,0,0);return c};
 const cham=matchMedia('(pointer:coarse)').matches,ngu=ms=>new Promise(k=>setTimeout(k,ms));let truoc=false,huong=kho.get('huong')||'environment',lanMo=0;
 const xin=async h=>{const k={width:{ideal:1920},height:{ideal:1440}};let loi;for(const f of [{exact:h},{exact:h},{ideal:h}]){try{return await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:f,...k}})}catch(e){loi=e;if(e.name==='NotAllowedError')throw e;if(e.name!=='OverconstrainedError')await ngu(350)}}throw loi};
 const moCam=async h=>{const lan=++lanMo;$('#doi').disabled=true;$('#chup').disabled=true;const san=camSan?.h===h&&camSan.s.getVideoTracks()[0].readyState==='live'?camSan.s:null;if(!san)tatCam();luong=null;v.srcObject=null;bo();cu=null;
  try{if(!navigator.mediaDevices)throw Error('khong co camera');const s=san||await xin(h);if(!song||lan!==lanMo){if(s!==camSan?.s)s.getTracks().forEach(x=>x.stop());return}camSan={s,h};luong=s;v.srcObject=s;await v.play().catch(()=>{});if(!song)return;
   const f=s.getVideoTracks()[0].getSettings().facingMode;truoc=f?f==='user':cham?h==='user':true;khung.classList.toggle('soi',truoc);khung.classList.remove('tat');$('.kt').hidden=false;$('.loi').textContent='';$('#chup').disabled=false;huong=h;kho.set('huong',h);
   const n=(await navigator.mediaDevices.enumerateDevices().catch(()=>[])).filter(d=>d.kind==='videoinput').length;if(song)$('#doi').hidden=!cham&&n<2}
  catch(e){console.warn('camera',e?.name,e?.message);if(!song)return;$('.kt').hidden=true;khung.classList.add('tat');$('#doi').hidden=!cham;$('.loi').textContent=e?.name==='NotAllowedError'?'Trình duyệt đang chặn camera. Bạn cho phép camera rồi tải lại trang, hoặc bấm “Chọn ảnh”.':`Không mở được camera ${h==='user'?'trước':'sau'}${e?.name?' ('+e.name+')':''}. Bạn bấm “Đổi camera” hoặc “Chọn ảnh” nhé.`;huong=h}
  finally{if(song)$('#doi').disabled=false}};
 $('#doi').onclick=()=>moCam(huong==='user'?'environment':'user');
 $('#chup').onclick=()=>{if(!v.videoWidth)return;const c=chupHinh(),r=m&&timTay(m,c);if(r)return nhan(catTay(c,r.p),r.mu?'mu':'',r.tay);nhan(catGiua(c),m?'khong':'')};
 $('#tai').onclick=()=>$('#tep').click();
 $('#tep').onchange=async e=>{const f=e.target.files[0];if(!f)return;const u=URL.createObjectURL(f),i=new Image;$('.loi').textContent='Đang xử lý ảnh';i.onerror=()=>{$('.loi').textContent='Không mở được ảnh này, bạn chọn ảnh khác nhé.'};i.onload=async()=>{const s=Math.min(1,2400/Math.max(i.naturalWidth,i.naturalHeight)),c=tao(Math.round(i.naturalWidth*s),Math.round(i.naturalHeight*s));c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);const k=await napMay();if(!song)return;const r=k&&timTay(k,c);nhan(r?catTay(c,r.p):catGiua(c,1),r?(r.mu?'mu':''):k?'khong':'',r?.tay)};i.src=u};
 ghi(1,false,'Đang tải bộ nhận tay');const nap=n=>napMay().then(k=>{if(!song)return;m=k;if(k)return ghi(1,false,'Chưa thấy tay');if(n)return setTimeout(()=>song&&nap(n-1),1500);li.forEach((_,i)=>ghi(i,false,'Chưa tự dò được'));$('.loi').textContent='Máy này chưa tự nhận được bàn tay. Bạn bấm “Chụp ngay” nhé.'});nap(2);
 const nhip=()=>{if(!song||xongRoi)return;if(m&&luong&&v.videoWidth)try{xet()}catch(e){console.warn(e)}setTimeout(nhip,110)};
 const nhoC=tao(8,8),xuong=$('.xuong');const xet=()=>{const ti=Math.min(1,800/Math.max(v.videoWidth,v.videoHeight)),c=nhoC,nw=Math.round(v.videoWidth*ti),nh=Math.round(v.videoHeight*ti);if(c.width!==nw||c.height!==nh){c.width=nw;c.height=nh}c.getContext('2d').drawImage(v,0,0,nw,nh);const r=timTay(m,c);if(!r){ghi(0,false,'Đang dò');ghi(1,false,'Chưa thấy tay');ghi(2,false,'Đang dò');nhac('Đưa '+(coKia?'tay '+ten(t):'một bàn tay')+' vào khung');xuong.innerHTML='';khung.classList.remove('thay');cu=null;return bo()}
  const W=c.width,H=c.height,rong=Math.min(W,H*.75),cao=Math.min(H,W/.75),x0=(W-rong)/2,y0=(H-cao)/2,d=kc(r.p[0],r.p[9]);
  const q=doNet(c,r.p),sang=q.sang>62&&q.sang<242;ghi(0,sang,sang?'Được':q.sang<=62?'Hơi tối':'Quá chói');
  const V=([x,y])=>`${((x-x0)/rong*900).toFixed(0)} ${((y-y0)/cao*1200).toFixed(0)}`;khung.classList.add('thay');xuong.innerHTML=`<path d="${XUONG.map(b=>'M'+b.map(k=>V(r.p[k])).join('L')).join('')}"/>`+r.p.map(a=>{const[x,y]=V(a).split(' ');return `<circle cx="${x}" cy="${y}" r="9"/>`}).join('');
  const lx=rong*.06,ly=cao*.05,trong=r.p.every(([x,y])=>x>Math.max(0,x0-lx)&&x<Math.min(W,x0+rong+lx)&&y>Math.max(0,y0-ly)&&y<Math.min(H,y0+cao+ly)),nho=d<cao*(truoc?.16:.19);
  const loi=r.mu?'Lật lòng bàn tay lại':coKia&&r.tay!==t?'Đây là tay '+ten(r.tay)+', đổi tay nhé':!trong?'Tay ra ngoài khung':nho?'Đưa tay gần hơn':!xoe(r.p)?'Xoè các ngón':'';ghi(1,!loi,loi||'Tay '+ten(r.tay));
  const di_=cu?r.p.reduce((s,a,i)=>s+kc(a,cu[i]),0)/21/d:1;cu=r.p;yen=di_<(truoc?.075:.06)?yen+1:0;const ok=yen>=2;ghi(2,ok,ok?'Được':'Giữ yên nhé');khung.classList.toggle('khop',sang&&!loi);nhac(loi||(!sang?(q.sang<=62?'Hơi tối, ra chỗ sáng hơn':'Quá chói, đổi chỗ khác'):'Tay '+ten(r.tay)+', giữ yên'));
  if(!sang||loi||di_>.14||(tot&&tot.tay!==r.tay))return bo();if(!bat){if(ok){bat=performance.now();tot=null}else return}
  const con=1800-(performance.now()-bat);if(con<1200&&(!tot||q.net>tot.net)){const to=tot?.c||tao(v.videoWidth,v.videoHeight);to.getContext('2d').drawImage(v,0,0,to.width,to.height);tot={net:q.net,c:to,p:r.p.map(([x,y])=>[x/ti,y/ti]),tay:r.tay}};dem.textContent=con>0?Math.ceil(con/600):'';if(con<=0&&tot)nhan(catTay(tot.c,tot.p),'',tot.tay)};
 const bo=()=>{bat=0;tot=null;dem.textContent='';if(!cu||yen===0)khung.classList.remove('khop')};
 moCam(huong);nhip()},
'chup-trai'(){man.chup('trai')},'chup-phai'(){man.chup('phai')},
'xem-lai'(){if(!anh.trai||!anh.phai)return di('thong-tin');const w={sai:t=>`Có vẻ đây là tay ${ten(kia(t))}`,khong:()=>'Không nhận ra bàn tay trong ảnh',mu:()=>'Có vẻ đây là mu bàn tay'};
 app.innerHTML=`<section class="duyet"><h1>Hai ảnh đã rõ nét chưa?</h1><div class="doi">${['trai','phai'].map(t=>`<figure>${hand(anh[t],'Ảnh tay '+ten(t))}<figcaption><span>Tay ${ten(t)}${chinh()===t?' (tay chính)':''}${canh[t]?`<em>${w[canh[t]](t)}</em>`:''}</span><button class="link" data-t="${t}">Chụp lại</button></figcaption></figure>`).join('')}</div><p class="loi" role="alert">${esc(bao)}</p><div class="row"><button class="btn" id="xem">Xem chỉ tay</button><button class="btn phu" id="trao">Đổi trái và phải</button></div></section>`;bao='';
 $$('.link').forEach(b=>b.onclick=()=>di('chup-'+b.dataset.t));
 $('#trao').onclick=()=>{[anh.trai,anh.phai]=[anh.phai,anh.trai];[canh.trai,canh.phai]=[canh.phai,canh.trai].map(x=>x==='sai'?'':x);mo()};
 $('#xem').onclick=async()=>{const b=$('#xem');b.disabled=true;b.classList.add('ron');b.textContent='Đang gửi ảnh';try{const[a,c]=await Promise.all([luoi(anh.trai),luoi(anh.phai)]);const r=await goi('/api/read',{method:'POST',body:JSON.stringify({...st,may:maMay(),muon,hoi:hoi.trim(),trai:a,phai:c})});kho.set('viec',{id:r.id,gioi:st.gioi,luc:Date.now()});kho.set('anh',{trai:await nho(anh.trai),phai:await nho(anh.phai)});di('dang-xem')}catch(x){if($('#xem')===b){b.disabled=false;b.classList.remove('ron');b.textContent='Xem chỉ tay';$('.loi').textContent=x.message}}}},
'dang-xem'(){const v=kho.get('viec');if(!v)return di('trang-chu');const a=anh.trai?anh:(anh=kho.get('anh')||{}),be=kho.get('anh')||a,B=[['trai','Đọc tay trái'],['phai','Đọc tay phải'],['so','So hai bàn tay và viết lời giải']];
 app.innerHTML=`<section class="cho">${hand(a[chinh(v.gioi)]||'img/tay-phai.webp','Ảnh tay đang được đọc',null,{cls:'quet'})}<div role="status"><h1>Đang đọc chỉ tay</h1><p>Thường mất một đến hai phút. Cứ để trang mở, kết quả sẽ tự hiện ra.</p><ul class="kt">${B.map(x=>`<li>${x[1]}<b>Chờ</b></li>`).join('')}</ul><p class="meo" aria-hidden="true"></p><p class="note" id="dem" aria-hidden="true"></p><p class="loi"></p></div></section>`;
 const li=$$('.kt li');let song=true;
 const MEO=['Sinh đạo là đường ôm quanh gốc ngón cái.','Trí đạo là đường chạy ngang giữa lòng bàn tay.','Tâm đạo là đường nằm trên cùng, ngay dưới các ngón tay.','Web đọc riêng từng bàn tay rồi mới so hai tay với nhau.'],nhip=()=>{doiChu($('.meo'),MEO[Math.floor(Date.now()/5000)%MEO.length]);doiChu($('#dem'),demGio(v.luc,150))},gio=setInterval(nhip,300);nhip();don(()=>{song=false;clearInterval(gio)});
 const hoiMay=async()=>{if(!song)return;try{const r=await goi('/api/job/'+v.id);if(!song)return;$('.loi').textContent='';const s=r.steps;B.forEach(([k],i)=>{const x=s[k],dang=k!=='so'||(s.trai&&s.phai);li[i].className=x?'ok':dang?'chay':'';li[i].querySelector('b').textContent=x?'Xong':dang?'Đang đọc':'Chờ'});
   if(r.state==='done'){kq={...r.result,gioi:v.gioi,anh:{trai:be.trai,phai:be.phai},luc:Date.now()};kho.set('ketqua',kq);kho.del('viec');kho.del('anh');muon=[];hoi='';chon='sinh_dao';return di('ket-qua')}
   if(r.state==='fail'){kho.del('viec');bao=r.error;return di(r.tay?'chup-'+r.tay:a.trai?'xem-lai':'thong-tin')}}
  catch(x){if(!song)return;if(x.ma===404){kho.del('viec');bao='Lượt xem bị gián đoạn, bạn bấm xem lại nhé';return di(a.trai?'xem-lai':'thong-tin')}$('.loi').textContent=x.message}setTimeout(hoiMay,1800)};hoiMay()},
'ket-qua'(){if(!kq)return di('trang-chu');const T=kq.tay[tay],c=chon,ch=chinh(kq.gioi),hanh=HANH[kq.tay[ch].shape];
 app.innerHTML=`<section class="kq"><div class="trai"><div class="tab">${['trai','phai'].map(t=>`<button data-t="${t}" aria-pressed="${tay===t}">Tay ${ten(t)}</button>`).join('')}</div>${hand(kq.anh[tay],'Tay '+ten(tay)+' với các đường chỉ được tô màu',T.lines,{diem:1,chon:c})}</div><div><h1>${esc(kq.title)}</h1><p class="tong">${esc(kq.summary)}</p>${hanh?`<p class="note dang">Dáng tay hành ${hanh}. Tay chính là tay ${ten(ch)}, theo lối “nam tả, nữ hữu”.</p>`:''}
${kq.answers?.length?`<h2>Điều bạn muốn biết</h2>${kq.answers.map(a=>`<section class="dap"><h3>${esc(a.topic)}</h3><p class="thang">${esc(a.answer)}</p><p>${esc(a.detail)}</p><p><b class="tot">Nên làm:</b> ${esc(a.do)}</p><p class="note">Dựa vào: ${esc(a.why)}</p></section>`).join('')}`:''}
<h2>Các đường trên tay ${ten(tay)}</h2><ul class="ds">${O.map((id,i)=>{const l=T.lines.find(x=>x.id===id);return `<li><button data-l="${id}" aria-expanded="${c===id}"><span class="so" style="background:${L[id][1]}">${i+1}</span><span class="ten">${L[id][0]}<small>${NGHIA[id]}</small></span><span class="ro">${!l.found?'Không thấy rõ':l.conf>=.65?'Nét rõ':'Nét mờ'}</span></button>${c===id?`<div class="noi"><p>${esc(l.meaning)}</p>${l.good?`<p><b class="tot">Điều hay:</b> ${esc(l.good)}</p>`:''}${l.watch?`<p><b class="xau">Cần để ý:</b> ${esc(l.watch)}</p>`:''}<p class="note">Nhìn thấy trên ảnh: ${esc(l.seen)}</p></div>`:''}</li>`}).join('')}</ul>
${kq.strong?`<div class="manhyeu"><div><h2 class="tot">Điểm mạnh</h2><ul>${kq.strong.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div><div><h2 class="xau">Điểm yếu</h2><ul>${kq.weak.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div></div>`:''}
<h2>So hai bàn tay</h2><p>${esc(kq.compare)}</p>
${doiThuong(kq)}
${(()=>{try{const x=JSON.parse(localStorage.getItem("tuvi.ds"))?.[0];return x?`<p class="cuoi"><a class="lk" href="./#xem-${esc(x.id)}">Về lá số ${esc(x.ten)} để ghép chỉ tay</a></p>`:""}catch{return ""}})()}<div class="row cuoi"><button class="btn" id="luu">Lưu thành ảnh</button><a class="btn phu" href="#thong-tin">Xem cho người khác</a></div><p class="note cuoi">Lời giải do AI viết theo quan niệm dân gian, xem cho vui. <button class="link" id="xoa">Xoá ảnh và kết quả khỏi máy này</button></p></div></section>`;
 const lai=f=>{const y=scrollY;f();dung=[];man['ket-qua']();scrollTo(0,y)};
 $$('[data-l]').forEach(b=>b.onclick=()=>lai(()=>chon=b.dataset.l));$$('.tab button').forEach(b=>b.onclick=()=>lai(()=>tay=b.dataset.t));
 $('#xoa').onclick=()=>{kq=null;anh={};['ketqua','anh','viec'].forEach(kho.del);di('trang-chu')};
 $('#luu').onclick=async e=>{const b=e.target;b.disabled=true;try{await luuAnh()}catch(x){if(x.name!=='AbortError')b.textContent='Chưa lưu được, bấm lại nhé'}b.disabled=false}}};

/* ---------- lưu kết quả thành một ảnh ---------- */
async function luuAnh(){await Promise.all(['700 60px "Noto Serif Display"','400 30px "Be Vietnam Pro"','600 30px "Be Vietnam Pro"'].map(f=>document.fonts.load(f,'Đường chỉ tay ệ')));
 const hinh=await Promise.all(['trai','phai'].map(t=>new Promise((ok,loi)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=loi;i.src=kq.anh[t]})));
 const ve=(t,that)=>{let y=70;const viet=(s,f,mau,cach,x=60,w=960)=>{t.font=f;t.fillStyle=mau;let d='';for(const k of String(s||'').split(/\s+/)){const n=d?d+' '+k:k;if(t.measureText(n).width>w&&d){if(that)t.fillText(d,x,y);y+=cach;d=k}else d=n}if(d){if(that)t.fillText(d,x,y);y+=cach}};
  t.textBaseline='top';viet(kq.title,'700 60px "Noto Serif Display"','#f3eadb',74);y+=22;
  ['trai','phai'].forEach((h,i)=>{if(!that)return;const x=60+i*490;t.drawImage(hinh[i],x,y,470,627);t.save();t.translate(x,y);t.scale(470/900,627/1200);t.lineCap='round';t.lineJoin='round';for(const l of kq.tay[h].lines.filter(l=>l.found)){const p=new Path2D(path(l.points));t.strokeStyle='rgba(23,17,14,.45)';t.lineWidth=15;t.stroke(p);t.strokeStyle=L[l.id][1];t.lineWidth=8;t.stroke(p)}t.restore()});y+=641;
  if(that){t.font='400 26px "Be Vietnam Pro"';t.fillStyle='#bfae9b';t.fillText('Tay trái',60,y);t.fillText('Tay phải',550,y)}y+=52;
  if(that){t.font='600 23px "Be Vietnam Pro"';let x=60;for(const id of O){t.fillStyle=L[id][1];t.beginPath();t.arc(x+10,y+16,10,0,7);t.fill();t.fillStyle='#f3eadb';t.fillText(L[id][0],x+28,y);x+=t.measureText(L[id][0]).width+47}}y+=66;
  const doan=(h,s)=>{viet(h,'700 36px "Noto Serif Display"','#e0b45c',50);viet(s,'400 29px "Be Vietnam Pro"','#f3eadb',44);y+=20};
  viet(kq.summary,'400 29px "Be Vietnam Pro"','#f3eadb',44);y+=20;if(kq.aspects){for(const a of kq.answers||[])doan(a.topic,[a.answer,a.detail,a.do&&'Nên làm: '+a.do].filter(Boolean).join(' '));doan('Điểm mạnh',kq.strong.join(' '));doan('Điểm yếu',kq.weak.join(' '));doan('So hai bàn tay',kq.compare);for(const a of kq.aspects)doan(`${KH[a.id]}: ${MUC[a.level].toLowerCase()}`,a.good+' '+a.watch);doan('Nên làm gì',kq.advice.join(' '))}else{doan('So hai bàn tay',kq.compare);doan('Công việc',kq.work);doan('Tình duyên',kq.love);doan('Tiền bạc',kq.money);viet(kq.advice,'600 29px "Be Vietnam Pro"','#f3eadb',44)}y+=14;viet('Theo quan niệm dân gian, xem cho vui. tuvi.tanninh.id.vn','400 23px "Be Vietnam Pro"','#bfae9b',34);return y+40};
 const h=ve(tao(1080,10).getContext('2d'),false),c=tao(1080,Math.ceil(h)),t=c.getContext('2d');t.fillStyle='#17110e';t.fillRect(0,0,1080,h);ve(t,true);
 const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.9)),f=new File([b],'xem-chi-tay.jpg',{type:'image/jpeg'});
 if(matchMedia('(pointer:coarse)').matches&&navigator.canShare?.({files:[f]}))return navigator.share({files:[f]});
 const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9000)}

function mo(){dung.forEach(f=>f());dung=[];const h=location.hash.slice(1),m=/^ma=([\w-]+)$/.exec(h);if(m){history.replaceState(null,'','#trang-chu')}
 const k=man[h]&&h!=='chup'?h:'trang-chu';if(k==='ket-qua'&&kq)tay=chinh(kq.gioi);man[k]();scrollTo(0,0)}
kho.del('ma');addEventListener('hashchange',mo);
if(kho.get('viec')&&!/^#(ma=|dang)/.test(location.hash))history.replaceState(null,'','#dang-xem');mo();
