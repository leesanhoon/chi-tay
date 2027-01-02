// Từ điều người xem nhập ra lá số: node nhap.mjs '{"lich":"d|a","ngay":21,"thang":8,"nam":1994,"nhuan":false,"gio":7,"phut":30,"gt":"nu|nam","mien":"bac|nam","xem":2027}'
// Giờ đồng hồ xưa được đưa về UTC+7; lịch âm theo lịch người thời đó dùng (miền Bắc UTC+8 tới hết 1967, miền Nam tới hết 1975).
import {castZiWei} from '@nhatnguyet/tu-vi';
import {lap} from './laso.mjs';
const P=864e5,iso=t=>new Date(t).toISOString(),so2=n=>String(n).padStart(2,'0');
const loi=m=>{throw Object.assign(Error(m),{nguoi:1})};
const NAM=[['1943-01-01',8],['1945-03-15',9],['1945-09-02',7],['1947-04-01',8],['1955-07-01',7],['1960-01-01',8],['1975-06-13',7]];
const BAC=[['1943-01-01',8],['1945-03-15',9],['1945-09-02',7]];
export const muiGio=(d,mien)=>(mien==='nam'?NAM:BAC).reduce((a,[t,z])=>d>=t?z:a,7);
export const muiLich=(nam,mien)=>nam>=1946&&nam<(mien==='nam'?1976:1968)?8:7;
const am=(d,z)=>castZiWei({date:d,time:'12:00',gender:'male',viewYear:2027,lang:'vi',timeZone:z}).lunar;
export function amRaDuong(y,m,d,nhuan,z){let coThang=false;const goc=Date.UTC(y,m-1,15)+32*P;
  for(let k=-5;k<=6;k++){let t=goc+k*14*P,l=am(iso(t).slice(0,10),z);
    if(l.year===y&&l.month===m&&!!l.leap===nhuan)coThang=true;
    t+=(d-l.day)*P;l=am(iso(t).slice(0,10),z);if(l.year===y&&l.month===m&&l.day===d&&!!l.leap===nhuan)return iso(t).slice(0,10)}
  loi(nhuan&&!coThang?`Năm ${y} không có tháng ${m} nhuận. Bạn xem lại nhé`:`Tháng ${m} âm năm ${y} không có ngày ${d}. Bạn xem lại nhé`)}
export function nhap(q){const{ngay:d,thang:m,nam:y,gio:h,phut:p,xem}=q,mien=q.mien==='nam'?'nam':'bac';
  if(![d,m,y,h,p,xem].every(Number.isInteger)||y<1930||y>xem||m<1||m>12||d<1||d>31||h<0||h>23||p<0||p>59)loi('Ngày giờ sinh chưa đúng');
  const z=muiLich(y,mien);let duong;
  if(q.lich==='a')duong=amRaDuong(y,m,d,!!q.nhuan,z);
  else{duong=`${y}-${so2(m)}-${so2(d)}`;const t=new Date(duong+'T00:00Z');if(isNaN(t)||iso(t).slice(0,10)!==duong)loi('Ngày sinh không có thật')}
  const mg=muiGio(duong,mien),t=iso(Date.parse(`${duong}T${so2(h)}:${so2(p)}:00Z`)-(mg-7)*36e5);
  const c=lap({date:t.slice(0,10),time:t.slice(11,16),gender:q.gt==='nam'?'male':'female',year:xem,timeZone:z===7?undefined:z});
  const ph=(+t.slice(11,13)*60+ +t.slice(14,16)+60)%120;
  return {duong,gioNhap:`${so2(h)}:${so2(p)}`,doiGio:mg-7,tinhLuc:t.slice(0,16).replace('T',' '),cachMoc:Math.min(ph,120-ph),mocTruoc:ph<=60,...c}}
if(process.argv[1]?.endsWith('nhap.mjs')){try{console.log(JSON.stringify(nhap(JSON.parse(process.argv[2]))))}catch(e){if(!e.nguoi)throw e;console.log(JSON.stringify({loi:e.message}))}}
