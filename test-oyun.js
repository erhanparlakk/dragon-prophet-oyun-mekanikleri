// Oyunu bastan sona oynayan otomatik deneme: node test-oyun.js [cikti klasoru]
const {chromium}=require('playwright');const dir=process.argv[2]||'onizleme';
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let hata=0;
 const ac=async(w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:true,isMobile:true});const p=await c.newPage();p.on('console',m=>m.type()==='error'&&(hata++,console.log('KONSOL',m.text().slice(0,900))));p.on('pageerror',e=>{hata++;console.log('HATA',e.stack);process.exit(1)});await p.goto('http://localhost:8123/oyun/');await p.waitForFunction('window.__oyun',null,{timeout:45000});return p};
 const cek=(p,n)=>p.screenshot({path:`${dir}/${n}.png`,timeout:25000});
 const dik=(async()=>{const p=await ac(390,800);await p.tap('#basla');await p.waitForTimeout(1500);await cek(p,'dik')})();
 const p=await ac(844,390);await cek(p,'giris');await p.tap('#basla');await p.waitForTimeout(800);await cek(p,'baslangic');
 // sayfadaki bot gercek girdilerle oynar, sadece zamani hizlandirir
 await p.evaluate(()=>{const o=__oyun,A=a=>{a=(a+Math.PI)%(2*Math.PI);return a<0?a+Math.PI:a-Math.PI};
  window.git=(q,dur,sn,ates)=>{let s=0;const P=o.P;while(s<sn&&P.p.distanceTo(q())>dur&&o.mod==='oyun'){const g=q(),y=g.y-2.4-P.p.y;const on=(()=>{const h=Math.hypot(g.x-P.p.x,g.z-P.p.z);return h})();o.kam(Math.atan2(g.x-P.p.x,g.z-P.p.z));o.G.y=Math.min(1,on/14);o.G.yuk=y>1||!P.fly?1:0;o.G.alc=y<-1&&P.fly?1:0;o.G.alev=ates?1:0;o.adim(1/30);s+=1/30}o.G.y=o.G.yuk=o.G.alc=o.G.alev=0;return s}});
 const r=await p.evaluate(()=>{const o=__oyun;let s=0;for(let i=0;i<5;i++){const h=o.K.h;const q=()=>o.HL[h].clone();let g=0;while(o.K.h===h&&g<40){g+=git(q,.5,1);if(o.K.h!==h)break}s+=g}return{h:o.K.h,g:o.K.g,s}});console.log('halkalar',r);
 for(const i of[0,1,2]){
  const d=await p.evaluate(i=>{const o=__oyun,w=o.YB[i],P=o.P;const ust=()=>w.p.clone().add({x:0,y:14,z:0});const y=git(ust,30,60);let s=0,min=1e9;const c0=P.can;while(w.can/w.max>.3&&s<90&&o.mod==='oyun'){o.G.alev=1;o.G.x=Math.sin(s*1.3);o.adim(1/30);s+=1/30;min=Math.min(min,P.can);if(P.p.distanceTo(w.p)>60)git(ust,30,20,1)}o.G.alev=0;o.G.x=0;return{yol:y,dovus:s,can:P.can/c0,enAz:min/P.st.can,yab:w.can/w.max}},i);
  await p.evaluate(()=>{__oyun.adim(1/60);__oyun.ciz()});await cek(p,'dovus'+i);
  await p.evaluate(i=>{const w=__oyun.YB[i];git(()=>w.p.clone().add({x:0,y:7,z:0}),12,20);__oyun.adim(1/60)},i);
  if(await p.isHidden('#bYak')){console.log('Yakala gorunmedi',i,d);hata++;break}await p.tap('#bYak');
  const y=await p.evaluate(()=>{const o=__oyun;let s=0;while(o.mod==='yakala'&&s<4){const Y=o.Y;o.YN.r=Y.x+Y.vx*.35<-.08;o.YN.l=Y.x+Y.vx*.35>.08;o.YN.d=Y.y+Y.vy*.35<-.08;o.YN.u=Y.y+Y.vy*.35>.08;o.adim(1/30);s+=1/30}return s});if(i===1)await cek(p,'yakala');
  const e=await p.evaluate(()=>{const o=__oyun;let s=0;while(o.mod==='yakala'&&s<60){const Y=o.Y;o.YN.r=Y.x+Y.vx*.35<-.08;o.YN.l=Y.x+Y.vx*.35>.08;o.YN.d=Y.y+Y.vy*.35<-.08;o.YN.u=Y.y+Y.vy*.35>.08;o.adim(1/30);s+=1/30}return{s,ej:o.K.ej.length,g:o.K.g,ruh:o.K.ruh|0}});console.log('yabani',i,d,'yakalama',y+e.s,e);
  if(i===0){await p.tap('#bIn');await p.tap('[data-a=is]');await cek(p,'in');console.log('gorev sonrasi',await p.evaluate(()=>__oyun.K.g));await p.tap('#inKap')}
  if(i<2){await p.tap('#bIn');const id=await p.evaluate(i=>{const e=__oyun.K.ej[i+1];delete e.is;return e.id},i);await p.evaluate(()=>document.querySelector('#inKap').click());await p.tap('#bIn');await p.tap(`[data-a=bin][data-i="${id}"]`);await p.tap('#inKap')}
 }
 // yumurta ekranlari test-ciftlesme.js'de; burada gorevi ayni kurallarla bitir
 await p.evaluate(()=>{const o=__oyun,q=s=>document.querySelector(s);o.K.mal.et=20;for(const e of o.K.ej)delete e.is;q('#bIn').click();q('[data-y=sec]').click();for(let i=0;i<2;i++)q('[data-y^=e]:not([disabled])').click();o.K.yum.bit=Date.now()-1;q('#inKap').click();q('#bIn').click();q('[data-y=kir]').click()});console.log('gorev',await p.evaluate(()=>__oyun.K.g));
 await p.waitForTimeout(3000);const sn=await p.isVisible('#son');if(!sn)hata++;console.log('son ekrani',sn);await cek(p,'son');
 await dik;await b.close();console.log('hata sayisi',hata)})().catch(e=>{console.log('COKTU',e.message);process.exit(1)});
