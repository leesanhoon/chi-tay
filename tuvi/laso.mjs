// Lập lá số: node laso.mjs '{"date":"1994-08-21","time":"07:30","gender":"female","year":2027}'
import {castZiWei,chartToText,yearlyLuck,decadeLuck,findPatterns} from '@nhatnguyet/tu-vi';
const ngay=t=>new Date(t).toISOString().slice(0,10);
// ngày dương bắt đầu và kết thúc của từng tháng âm trong năm xem
function thangAm(nam){const o=[];for(let t=Date.UTC(nam,0,10);t<Date.UTC(nam+1,2,10);t+=864e5){const l=castZiWei({date:ngay(t),time:'12:00',gender:'male',viewYear:nam,lang:'vi'}).lunar;if(l.year!==nam)continue;
  const c=o.at(-1);if(c&&c.thang===l.month&&c.nhuan===!!l.leap)c.den=ngay(t);else o.push({thang:l.month,nhuan:!!l.leap,tu:ngay(t),den:ngay(t)})}return o}
export function lap({date,time,gender,year,timeZone}){const c=castZiWei({date,time,gender,viewYear:year,lang:'vi',...(timeZone?{timeZone}:{})}),y=yearlyLuck(c);
  return {text:chartToText(c),am:c.lunar,gio:c.hour,canChi:c.yearPillar,cuc:c.bureau.name,napAm:c.naYin,menh:c.lifePalace,than:c.bodyPalace,
    cung:c.palaces.map(p=>({i:p.index,chi:p.branch,ten:p.name,tuan:p.tuan,triet:p.triet,sao:p.stars.map(s=>({ten:s.name,loai:s.kind,sang:s.brightness||'',hoa:s.transformation||''}))})),
    nam:{...y,months:thangAm(year).map(m=>({...m,cung:y.months.find(x=>x.month===m.thang).palace}))},daiVan:decadeLuck(c),cachCuc:findPatterns(c).map(x=>({ten:x.name,nghia:x.description}))}}
if(process.argv[1]?.endsWith('laso.mjs')&&process.argv[2])console.log(JSON.stringify(lap(JSON.parse(process.argv[2]))));
