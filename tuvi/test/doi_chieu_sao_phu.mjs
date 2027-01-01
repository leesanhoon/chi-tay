import {castZiWei} from '@nhatnguyet/tu-vi';
import iz from 'iztro';
const A=iz.astro||iz,z='子丑寅卯辰巳午未申酉戌亥',T={},cuc={ok:0,n:0},than={ok:0},hoa={};let n=0;
for(let i=0;i<4000;i++){const d=new Date(Date.UTC(1940,0,1)+i*7.9*864e5).toISOString().slice(0,10),h=i%12,g=(i>>2)%2?'male':'female';
 const a=castZiWei({date:d,time:String(h*2).padStart(2,'0')+':00',gender:g,viewYear:2027,lang:'zh'}),l=a.lunar;let b;try{b=A.byLunar(`${l.year}-${l.month}-${l.day}`,h,g==='male'?'男':'女',!!l.leap,false,'zh-CN')}catch{continue}
 const r=b.rawDates.lunarDate;if(!!r.isLeap!==!!l.leap||r.lunarDay!==l.day||r.lunarMonth!==l.month)continue;n++;
 if(b.fiveElementsClass===a.bureau.name)cuc.ok++;else cuc.vd=[b.fiveElementsClass,a.bureau.name];
 if(z[a.bodyPalace]===b.palaces.find(p=>p.isBodyPalace).earthlyBranch)than.ok++;
 const sa={},sb={},ha={},hb={};a.palaces.forEach((p,j)=>p.stars.forEach(s=>{sa[s.name]=j;if(s.transformation)ha[s.name]=s.transformation}));
 b.palaces.forEach(p=>[...p.majorStars,...p.minorStars,...p.adjectiveStars].forEach(s=>{sb[s.name]=z.indexOf(p.earthlyBranch);if(s.mutagen)hb[s.name]='化'+s.mutagen}));
 for(const k in sb)if(k in sa){T[k]??=[0,0];T[k][1]++;if(sa[k]===sb[k])T[k][0]++}
 const c=a.raw?.canChiNam?.split(' ')[0]||a.yearPillar||'?';hoa[c]??=[0,0];hoa[c][1]++;if(JSON.stringify(Object.entries(ha).sort())===JSON.stringify(Object.entries(hb).sort()))hoa[c][0]++}
console.log('so',n,'cuc',cuc,'than',than.ok);const e=Object.entries(T);console.log('sao khop 100%:',e.filter(x=>x[1][0]===x[1][1]).map(x=>x[0]).join(' '));console.log('sao lech:',JSON.stringify(e.filter(x=>x[1][0]!==x[1][1])));console.log('tu hoa theo can nam',JSON.stringify(hoa));
const c=castZiWei({date:'1994-08-21',time:'07:30',gender:'female',viewYear:2027,lang:'vi'});console.log(Object.keys(c),Object.keys(c.palaces[0]));
