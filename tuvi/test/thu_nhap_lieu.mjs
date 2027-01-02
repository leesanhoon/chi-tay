import assert from 'assert';import {nhap,amRaDuong,muiGio} from '../nhap.mjs';import {lap} from '../laso.mjs';
const Q={lich:'d',ngay:21,thang:8,nam:1994,gio:7,phut:30,gt:'nu',mien:'nam',xem:2027},bo=c=>JSON.stringify([c.am,c.gio,c.cung,c.daiVan]);
assert.equal(bo(nhap(Q)),bo(lap({date:'1994-08-21',time:'07:30',gender:'female',year:2027})));
assert.equal(bo(nhap({...Q,lich:'a',ngay:15,thang:7})),bo(nhap(Q)));
// âm -> dương -> âm, cả tháng nhuận
let n=0,nh=0,s=7;for(let i=0;i<400;i++){s=(s*48271)%2147483647;const d=new Date(Date.UTC(1930,1,1)+s%35000*864e5).toISOString().slice(0,10),l=lap({date:d,time:'12:00',gender:'male',year:2027}).am;if(l.year<1930)continue;assert.equal(amRaDuong(l.year,l.month,l.day,!!l.leap,7),d,d+JSON.stringify(l));n++;nh+=!!l.leap}
// Tết Mậu Thân: Bắc 29/01/1968, Nam 30/01/1968
const T={...Q,lich:'a',ngay:1,thang:1,nam:1968,gio:12,phut:0};assert.equal(nhap({...T,mien:'bac'}).duong,'1968-01-29');assert.equal(nhap(T).duong,'1968-01-30');
// miền Nam 1970 lùi một giờ, miền Bắc giữ nguyên
const S={...Q,nam:1970,gio:7,phut:30};assert.equal(nhap(S).tinhLuc,'1970-08-21 06:30');assert.equal(nhap(S).gio.name,'Mão');assert.equal(nhap({...S,mien:'bac'}).gio.name,'Thìn');
assert.equal(nhap({...S,gio:0,phut:20}).tinhLuc,'1970-08-20 23:20');assert.equal(muiGio('1975-06-13','nam'),7);assert.equal(muiGio('1975-06-12','nam'),8);
for(const[x,r]of[[{ngay:31,thang:2},/không có thật/],[{lich:'a',nhuan:true,thang:3},/nhuận/],[{lich:'a',ngay:30,thang:1,nam:1995},/./],[{nam:1900},/chưa đúng/]]){let e;try{nhap({...Q,...x})}catch(z){e=z}console.log(JSON.stringify(x),e?.message||'hop le');if(x.lich!=='a'||x.nhuan)assert(e?.nguoi&&r.test(e.message))}
assert.equal(nhap({...Q,lich:'a',nam:2023,thang:2,ngay:4,nhuan:true}).duong,'2023-03-25');
const c=nhap(Q);console.log('cach moc',c.cachMoc,c.mocTruoc,'| dat',n,'ngay, nhuan',nh);
