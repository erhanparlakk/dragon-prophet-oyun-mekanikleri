// Hikayeyi bastan sona oynayan otomatik deneme: node test-oyun.js [cikti klasoru] [1|2 yari]
const {chromium}=require('playwright');const dir=process.argv[2]||'onizleme',yari=+process.argv[3]||0;
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let hata=0;
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true}),p=await c.newPage();p.on('console',m=>m.type()==='error'&&(hata++,console.log('KONSOL',m.text().slice(0,900))));p.on('pageerror',e=>{console.log('HATA',e.stack);process.exit(1)});
 await p.goto('http://localhost:8123/oyun/');
 // ikinci yari: ucuncu bolumun basindan, birinci yarinin kazandirdigi ejderhalarla
 if(yari===2){await p.evaluate(()=>localStorage.setItem('kanat-ve-kor-1',JSON.stringify({v:2,g:8,n:0,yap:[],soz:7,ej:[['alaz',8],['yosun',6],['firtina',9],['gece',12]].map(([tur,lv],i)=>({id:i+1,tur,lv,xp:0,oz:'nefes'})),bin:4,mal:{odun:20,cevher:20,et:20},no:9,ses:1,muz:1,ruh:2000,kit:['alaz','yosun','firtina','gece'],san:[],git:[],den:0})));await p.reload()}
 await p.waitForFunction('window.__oyun',null,{timeout:45000});const cek=n=>p.screenshot({path:`${dir}/${n}.png`,timeout:25000});
 if(yari<2)await cek('giris');await p.tap('#basla');await p.waitForTimeout(500);await cek('kart'+yari);
 // sayfadaki bot gercek girdilerle oynar, sadece zamani hizlandirir. Hasar alir, ucusla kacar, gucunu kullanir
 await p.evaluate(()=>{const o=__oyun,P=o.P;window.sayac={olum:0,sure:0};const D=1/30;
  window.ad1=()=>{const c=P.can;o.adim(D);sayac.sure+=D;if(c>0&&P.can>=P.st.can&&c<P.st.can*.35)sayac.olum++;if(o.mod==='konus')o.kapatKonus()};
  window.dur0=()=>Object.assign(o.G,{x:0,y:0,yuk:0,alc:0,alev:0});
  window.git=(q,dur,sn,ates)=>{let s=0;while(s<sn&&o.mod==='oyun'){const g=q();if(!g||P.p.distanceTo(g)<=dur)break;const y=g.y-2.4-P.p.y,h=Math.hypot(g.x-P.p.x,g.z-P.p.z);o.kam(Math.atan2(g.x-P.p.x,g.z-P.p.z));o.G.y=Math.min(1,h/14);o.G.yuk=y>1||!P.fly?1:0;o.G.alc=y<-1&&P.fly?1:0;o.G.alev=ates?1:0;ad1();s+=D}dur0();return s};
  // w canı 'alt' oranına inene kadar cevresinde donerek vur
  window.dov=(w,alt,sn)=>{let s=0;while(s<sn&&o.mod==='oyun'&&w.yok<=0&&w.can/w.max>alt()){const d=Math.hypot(w.p.x-P.p.x,w.p.z-P.p.z);if(d>62){git(()=>w.p.clone().add({x:0,y:12,z:0}),40,12,1);s+=1;continue}o.kam(Math.atan2(w.p.x-P.p.x,w.p.z-P.p.z));o.G.alev=1;o.G.x=Math.sin(s*.9)>0?1:-1;o.G.y=d>34?.5:d<20?-.5:0;const y=P.p.y-w.p.y;o.G.yuk=y<9?1:0;o.G.alc=y>20?1:0;if(P.gcd<=0)document.querySelector('#bGuc').dispatchEvent(new PointerEvent('pointerdown',{pointerId:9}));ad1();s+=D}dur0();return+s.toFixed(1)};
  window.denge=()=>{let s=0;while(o.mod==='yakala'&&s<60){const Y=o.Y;o.YN.r=Y.x+Y.vx*.35<-.08;o.YN.l=Y.x+Y.vx*.35>.08;o.YN.d=Y.y+Y.vy*.35<-.08;o.YN.u=Y.y+Y.vy*.35>.08;o.adim(D);s+=D}return+s.toFixed(1)};
  // modeller arka planda iner, zamanlayicilar gercek saatle calisir
  window.bekle=async(f,sn=20)=>{const t=Date.now();while(!f()&&Date.now()-t<sn*1000){if(o.mod==='konus')o.kapatKonus();await new Promise(r=>setTimeout(r,60))}return!!f()};
  window.binek=()=>o.K.ej.find(e=>e.id===o.K.bin);
  window.binSec=async tur=>{await bekle(()=>o.mod==='oyun'&&o.K.soz>=o.K.g);const e=o.K.ej.find(e=>e.tur===tur);if(!e||o.K.bin===e.id)return;delete e.is;document.querySelector('#bIn').click();document.querySelector(`[data-a=bin][data-i="${e.id}"]`).click();document.querySelector('#inKap').click()};
  window.gorev=async()=>{const K=o.K,g0=K.g,g=o.GOREV[g0],r={g:g0,tip:g.tip};sayac.olum=0;sayac.sure=0;await bekle(()=>K.soz>=g0&&o.mod==='oyun');
   if(g.tip==='halka')while(K.g===g0&&sayac.sure<200){const n=K.n;let q=0;while(K.n===n&&K.g===g0&&q<40)q+=git(()=>o.HL[n].clone(),.5,1)+.03}
   if(g.tip==='avla'){await bekle(()=>o.hazir('kuzgun'));while(K.g===g0&&sayac.sure<240){const d=o.DU.find(d=>d.k==='kuzgun'&&d.yok<=0);if(d)dov(d,()=>0,30);else git(()=>o.hedefYer(),45,20)+(ad1(),0)}}
   if(g.tip==='yakala'||g.tip==='boss'){const w=o.YB.find(w=>w.tur===g.tur);await bekle(()=>o.hazir(g.tur));r.dovus=0;for(let k=0;k<8&&K.g===g0;k++){git(()=>w.p.clone().add({x:0,y:14,z:0}),34,70);r.dovus+=dov(w,()=>.4,150);git(()=>w.p.clone().add({x:0,y:7,z:0}),13,25);if(o.mod==='oyun')o.adim(1/60);const y=document.querySelector('#bYak');if(!y.hidden){y.click();if(window.cekYak){window.cekYak=0;for(let i=0;i<60;i++)o.adim(1/30);r.foto=1;return r}r.denge=denge()}}}
   if(g.tip==='is'){document.querySelector('#bIn').click();document.querySelector('[data-a=is]').click();document.querySelector('#inKap').click()}
   if(g.tip==='dikit'){for(let k=0;k<30&&K.g===g0;k++){const d=o.DU.find(d=>d.k==='dikit'&&d.yok<=0);if(!d)break;git(()=>o.hedefYer(),46,60);const h=o.DU.filter(d=>d.k==='dikit'&&d.yok<=0).sort((a,b)=>a.p.distanceTo(P.p)-b.p.distanceTo(P.p))[0];dov(h,()=>0,40)}}
   if(g.tip==='cift'){K.mal.et=Math.max(K.mal.et,6);for(const e of K.ej)delete e.is;const q=s=>document.querySelector(s);q('#bIn').click();q('[data-y=sec]').click();for(let i=0;i<2;i++)q('[data-y^=e]:not([disabled])').click();K.yum.bit=Date.now()-1;q('#inKap').click();await bekle(()=>o.hazir(K.yum.c.tur));q('#bIn').click();q('[data-y=kir]').click()}
   if(g.tip==='yazit'||g.tip==='ocak')for(let k=0;k<90&&K.g===g0;k++)git(()=>o.hedefYer(),4,4,g.tip==='ocak');
   if(g.tip==='karakor'){await bekle(()=>o.hazir('karakor'));for(let k=0;k<14&&K.g===g0;k++){git(()=>o.KB.p.clone().add({x:0,y:16,z:0}),42,60);r.dovus=(r.dovus||0)+dov(o.KB,()=>0,200);r.kalan=+(o.KB.can/o.KB.max).toFixed(2);await bekle(()=>o.mod==='yakala',o.KB.can<=1?4:.1);if(o.mod==='yakala')r.denge=denge()}}
   r.bitti=K.g>g0;r.sure=+sayac.sure.toFixed(0);r.olum=sayac.olum;r.binek=binek().tur+' '+binek().lv;return r}});
 const bin={4:'yosun',6:'firtina',9:'gece'},son=yari===1?8:14;
 for(let n=0;n<40;n++){const g=await p.evaluate(()=>__oyun.K.g);if(g>=son)break;if(bin[g])await p.evaluate(t=>binSec(t),bin[g]);if(g===11||g===13)await p.evaluate(g=>{for(const e of __oyun.K.ej)e.id===__oyun.K.bin||0},g);
  if(g===4||g===9)await p.evaluate(()=>window.cekYak=window.cekYak===undefined?1:0);
  const r=await p.evaluate(()=>gorev());if(r.foto){await p.evaluate(()=>__oyun.ciz());await cek('yakala'+g);const y=await p.evaluate(()=>denge());console.log('denge',y);const s=await p.evaluate(g=>__oyun.K.g>g,g);console.log(s?'tamam':'yeniden',JSON.stringify(r));continue}
  console.log(r.bitti?'tamam':'BOZUK',JSON.stringify(r));if(!r.bitti){hata++;await p.evaluate(()=>__oyun.ciz());await cek('takildi');break}if([1,5,11,13].includes(g))await cek('g'+g)}
 if(yari!==1){await p.evaluate(()=>bekle(()=>__oyun.mod==='menu',12));const sn=await p.isVisible('#son'),k=await p.evaluate(()=>__oyun.K.ej.some(e=>e.tur==='karakor'));if(!sn||!k)hata++;console.log('son ekrani',sn,'yavru',k);await cek('son')}
 await b.close();console.log('hata sayisi',hata);process.exit(hata?1:0)})().catch(e=>{console.log('COKTU',e.message.slice(0,900));process.exit(1)});
