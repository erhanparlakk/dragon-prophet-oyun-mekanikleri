// Kaybetme, acemi yakalama, dokunmatik cubuk, kayit ve cizim yuku denemesi
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let hata=0;const yari=+process.argv[2]||0;const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});const p=await c.newPage();p.on('pageerror',e=>{console.log('HATA',e.stack);process.exit(1)});
 const say=(n,ok,x)=>{if(!ok)hata++;console.log(ok?'tamam':'BOZUK',n,x??'')};const ac=async()=>{await p.waitForFunction('window.__oyun',null,{timeout:45000});await p.tap('#basla');await p.waitForTimeout(300);await p.evaluate(()=>__oyun.kapatKonus())};
 const inik=t=>p.waitForFunction(t=>t.every(k=>__oyun.hazir(k)),t,{timeout:45000});
 await p.goto('http://localhost:8123/oyun/');await ac();
 const cdp=await c.newCDPSession(p),dok=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y,id:1}]});
 await dok('touchStart',110,280);await dok('touchMove',110,230);const g=await p.evaluate(()=>{const o=__oyun,z=o.P.p.z;for(let i=0;i<30;i++)o.adim(1/30);return{y:o.G.y,yol:z-o.P.p.z}});await dok('touchEnd');say('dokunmatik cubuk',g.y>.9&&g.yol>5&&await p.evaluate(()=>__oyun.G.y===0),g);
 await inik(['yosun','firtina','gece','kiragi']);
 const kur=i=>p.evaluate(i=>{const o=__oyun,w=o.YB[i];o.P.p.copy(w.p);o.P.p.x+=8;o.P.p.y+=5;o.P.fly=true;w.can=w.max*.4;w.kiz=false;for(let k=0;k<2;k++)o.adim(1/60)},i);
 const oyna=m=>p.evaluate(m=>{const o=__oyun;let s=0,q=[];const n0=o.K.ej.length;while(o.mod==='yakala'&&s<90){const Y=o.Y;q.push([Y.x,Y.y]);const[x,y]=m==='bos'?[0,0]:q[Math.max(0,q.length-10)];o.YN.r=x<-.22;o.YN.l=x>.22;o.YN.d=y<-.22;o.YN.u=y>.22;o.adim(1/30);s+=1/30}return{s:+s.toFixed(1),yakaladi:o.K.ej.length>n0}},m);
 let r;if(yari<2){await kur(0);await p.tap('#bYak');r=await oyna('bos');say('hic dokunmayan yakalayamaz',!r.yakaladi,r)}
 for(const i of yari===1?[0,2]:yari===2?[4,5]:[0,2,4,5]){let n=0,s=[];for(let k=0;k<4;k++){await p.evaluate(()=>{__oyun.K.acik=1;__oyun.K.ruh=2000;__oyun.K.ej.length=1});await p.evaluate(i=>{const w=__oyun.YB[i];w.yok=0},i);await kur(i);await p.evaluate(()=>document.querySelector('#bYak').click());r=await oyna('acemi');n+=r.yakaladi;s.push(r.s)}say('0.33 sn gec tepki veren oyuncu, yabani '+i,n>1,n+'/4 '+s)}
 const o=await p.evaluate(()=>{const o=__oyun,w=o.YB[4];w.yok=0;w.can=w.max;w.ip=0;o.P.p.copy(w.p);o.P.p.x+=30;o.P.p.y+=6;o.P.fly=true;let s=0;const z0=w.ev.z;while(s<90&&o.P.p.distanceTo(w.p)<120){o.adim(1/30);s+=1/30}return{s:+s.toFixed(1),can:o.P.can}});say('hareketsiz oyuncu Gecepençe\'ye yenilir ve ine doner',o.s<60,o);
 const y=await p.evaluate(()=>{const o=__oyun;o.K.acik=0;o.K.g=5;o.K.soz=5;o.K.n=0;o.K.yap=[];o.K.ej=[{id:1,tur:'alaz',lv:5,oz:'nefes'},{id:9,tur:'yosun',lv:6,oz:'guclu',is:{ne:'et',bit:Date.now()-5}}];document.querySelector('#bIn').click();document.querySelector('[data-a=al]').click();return o.K.mal.et});say('biten gorev malzeme verir',y===18,y);
 await p.reload();await p.waitForFunction('window.__oyun',null,{timeout:45000});const k=await p.evaluate(()=>[__oyun.K.g,__oyun.K.ej.length,__oyun.K.mal.et]);say('kayit',k.join()==='5,2,18',k);
 const i=await p.evaluate(()=>{__oyun.ciz();const i=__oyun.ren.info.render;return{cizim:i.calls,ucgen:i.triangles}});say('cizim yuku',i.ucgen<360000,JSON.stringify(i));
 await b.close();console.log('bozuk:',hata);process.exit(hata?1:0)})().catch(e=>{console.log('COKTU',e.message);process.exit(1)});
