import {castZiWei} from '@nhatnguyet/tu-vi';
import iz from 'iztro';
const A=iz.astro||iz,z='子丑寅卯辰巳午未申酉戌亥';
// âm lịch VN tự viết theo thuật toán Hồ Ngọc Đức (UTC+7), độc lập với thư viện
const PI=Math.PI,I=Math.floor;
const jd=(d,m,y)=>{const a=I((14-m)/12),Y=y+4800-a,M=m+12*a-3;return d+I((153*M+2)/5)+365*Y+I(Y/4)-I(Y/100)+I(Y/400)-32045};
const NM=(k,tz)=>{const T=k/1236.85,T2=T*T,T3=T2*T,r=PI/180;let J=2415020.75933+29.53058868*k+.0001178*T2-.000000155*T3+.00033*Math.sin((166.56+132.87*T-.009173*T2)*r);
 const M=359.2242+29.10535608*k-.0000333*T2-.00000347*T3,P=306.0253+385.81691806*k+.0107306*T2+.00001236*T3,F=21.2964+390.67050646*k-.0016528*T2-.00000239*T3;
 let C=(.1734-.000393*T)*Math.sin(M*r)+.0021*Math.sin(2*r*M)-.4068*Math.sin(P*r)+.0161*Math.sin(2*r*P)-.0004*Math.sin(3*r*P)+.0104*Math.sin(2*r*F)-.0051*Math.sin(r*(M+P))-.0074*Math.sin(r*(M-P))+.0004*Math.sin(r*(2*F+M))-.0004*Math.sin(r*(2*F-M))-.0006*Math.sin(r*(2*F+P))+.001*Math.sin(r*(2*F-P))+.0005*Math.sin(r*(2*P+M));
 const dt=T<-11?.001+.000839*T+.0002261*T2-.00000845*T3-.000000081*T*T3:-.000278+.000265*T+.000262*T2;return I(J+C-dt+.5+tz/24)};
const SL=(n,tz)=>{const T=(n-2451545.5-tz/24)/36525,T2=T*T,r=PI/180,M=357.5291+35999.0503*T-.0001559*T2-.00000048*T*T2,L0=280.46645+36000.76983*T+.0003032*T2;
 let L=(L0+(1.9146-.004817*T-.000014*T2)*Math.sin(r*M)+(.019993-.000101*T)*Math.sin(2*r*M)+.00029*Math.sin(3*r*M))*r;L-=PI*2*I(L/(PI*2));return I(L/PI*6)};
const M11=(y,tz)=>{const k=I((jd(31,12,y)-2415021)/29.530588853);let n=NM(k,tz);return SL(n,tz)>=9?NM(k-1,tz):n};
const LO=(a,tz)=>{const k=I((a-2415021.076998695)/29.530588853+.5);let i=1,l,c=SL(NM(k+i,tz),tz);do{l=c;i++;c=SL(NM(k+i,tz),tz)}while(c!==l&&i<14);return i-1};
const am=(d,m,y,tz=7)=>{const n=jd(d,m,y),k=I((n-2415021.076998695)/29.530588853);let s=NM(k+1,tz);if(s>n)s=NM(k,tz);let a=M11(y,tz),b=a,Y;if(a>=s){Y=y;a=M11(y-1,tz)}else{Y=y+1;b=M11(y+1,tz)}
 const day=n-s+1,df=I((s-a)/29);let leap=false,mo=df+11;if(b-a>365){const q=LO(a,tz);if(df>=q){mo=df+10;leap=df===q}}if(mo>12)mo-=12;if(mo>=11&&df<4)Y--;return{year:Y,month:mo,day,leap}};
let n=0,s=0,sai=[];for(let t=Date.UTC(1930,0,1);t<Date.UTC(2031,0,1);t+=864e5){const D=new Date(t),d=D.toISOString().slice(0,10);if(n%1&&0)continue;n++;
 const a=am(D.getUTCDate(),D.getUTCMonth()+1,D.getUTCFullYear()),b=castZiWei({date:d,time:'12:00',gender:'male',viewYear:2027,lang:'zh'}).lunar;
 if(a.year===b.year&&a.month===b.month&&a.day===b.day&&a.leap===!!b.leap)s++;else sai.push(d+' '+JSON.stringify(a)+JSON.stringify(b))}
console.log('am lich VN 1930-2030 khop',s,'/',n,sai.slice(0,8));
// so lại, cho iztro ăn ngày âm VN, hai cách tính tháng nhuận
const kq={};const ten={};let m=0;
for(const fix of [true,false]){let ok=0,khac=[],nh=0;m=0;for(let i=0;i<4000;i++){const d=new Date(Date.UTC(1940,0,1)+i*7.9*864e5).toISOString().slice(0,10),h=i%12,g=(i>>2)%2?'male':'female';
 const a=castZiWei({date:d,time:String(h*2).padStart(2,'0')+':00',gender:g,viewYear:2027,lang:'zh'}),l=a.lunar;let b;try{b=A.byLunar(`${l.year}-${l.month}-${l.day}`,h,g==='male'?'男':'女',!!l.leap,fix,'zh-CN')}catch(e){continue}
 const rl=b.rawDates.lunarDate;if(!!rl.isLeap!==!!l.leap||rl.lunarDay!==l.day||rl.lunarMonth!==l.month){nh++;continue}m++;
 const sb={};b.palaces.forEach(p=>p.majorStars.filter(x=>x.type==='major').forEach(x=>sb[x.name]=z.indexOf(p.earthlyBranch)));const sa={};a.palaces.forEach((p,j)=>p.stars.filter(x=>x.kind==='major').forEach(x=>sa[x.name]=j));
 const e=a.lifePalace===z.indexOf(b.palaces.find(p=>p.name==='命宫').earthlyBranch)&&Object.keys(sa).length===14&&Object.keys(sa).every(k=>sa[k]===sb[k]);
 if(e)ok++;else khac.push([d,l.month,l.day,l.leap])}
 console.log('fixLeap',fix,'so duoc',m,'bo qua (TQ khong co thang/ngay do)',nh,'khop',ok,'khac',khac.length,'trong do nhuan sau ngay 15:',khac.filter(x=>x[3]&&x[2]>15).length,khac.filter(x=>!(x[3]&&x[2]>15)).slice(0,6))}
for(const t of ['22:59','23:00','23:30','00:30'])console.log(t,JSON.stringify(castZiWei({date:'1990-09-19',time:t,gender:'male',viewYear:2027,lang:'vi'}).lunar));
