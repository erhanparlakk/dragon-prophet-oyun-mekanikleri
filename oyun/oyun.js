import {THREE,V,ss} from './lib.js';
import {TIP,TUR,RENK,makeDragon,iste,hazir,melezi,merged} from './ejderha.js';
import {build,height,ground,bolge,dokular,HARITA,IN,YER,KALE,YAZIT,OCAK,BUZ,KUL} from './dunya.js';
import {ses,basla as sesBasla,sustur,duraklat,muzik,kipSec} from './ses.js';
import {KIM,BOLUM,GOREV,SON} from './hikaye.js';
const $=i=>document.getElementById(i),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),rnd=(a,b)=>a+Math.random()*(b-a),CZ=-90;
const ang=a=>{a=(a+Math.PI)%(2*Math.PI);return a<0?a+Math.PI:a-Math.PI};
await new Promise(r=>setTimeout(r,60)); // once giris yazisi gorunsun

// ---------- kayit ----------
let KEY='kanat-ve-kor-1';const DEMO='kanat-ve-kor-demo-2',YERSAY=14,yetiskin=e=>e.lv>=3,boyu=e=>(e.dog?Math.min(1,.42+.17*e.lv):1)*(TUR[e.tur].boy||1),OZ={cevik:'Çevik: +%12 hız',guclu:'Güçlü: +%15 hasar',dayanikli:'Dayanıklı: +%20 can',nefes:'Derin nefes: uçuş gücü hızlı dolar',toplayici:'Toplayıcı: +%50 malzeme'};
const YENI=()=>({v:2,g:0,n:0,yap:[],soz:-1,ej:[{id:1,tur:'alaz',lv:5,xp:0,oz:'nefes'}],bin:1,mal:{odun:0,cevher:0,et:0},no:2,ses:1,muz:1,ruh:2000,kit:['alaz'],san:[],git:[],den:0});
// ilk surumun kaydini yeni bolumlere tasi
function oku(k){try{const x=JSON.parse(localStorage.getItem(k));if(!x||!Array.isArray(x.ej)||!x.ej.length||!x.ej.every(e=>TUR[e.tur]))return null;if(x.v!==2){x.n=x.g===0?x.h||0:0;x.g=[0,2,3,4,6,7,8][x.g]??0;x.v=2;x.soz=-1;x.kit=[...new Set(x.ej.map(e=>e.tur))]}return{...YENI(),...x,g:cl(x.g|0,0,GOREV.length-1)}}catch(e){return null}}
let K=oku(KEY)||YENI();
const kaydet=()=>{try{localStorage.setItem(KEY,JSON.stringify(K))}catch(e){}};
const gv=()=>GOREV[K.g],acik=b=>K.acik||(b==='buz'?K.g>=8:K.g>=11);


// once gereken modeller, kalani oyun baslayinca arka planda
{const ilkT=[...new Set([...K.ej.map(e=>e.tur),K.g<2?'kuzgun':gv().tur||'yosun'])];let n=0;const T=ilkT.length+4,say=()=>{$('basla').textContent=`Ejderhalar geliyor %${Math.round(++n/T*100)}`};
 try{var DK;[DK]=await Promise.all([dokular(say),...ilkT.map(k=>iste(k).then(say))])}catch(e){$('basla').textContent='Yüklenemedi, sayfayı yenile';throw e}}
async function arkaplan(){for(const k of['kuzgun',...YB.map(w=>w.tur),'karakor',...Object.keys(TUR)])for(let i=0;i<3&&!hazir(k);i++)try{await iste(k)}catch(e){await new Promise(r=>setTimeout(r,2500))}}

// ---------- cizim ----------
const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});ren.toneMapping=THREE.ACESFilmicToneMapping;ren.shadowMap.enabled=true;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.3,1700);
let dpr=Math.min(devicePixelRatio||1,1.75);
const D=build(sc,ren,DK);
// tur resimleri ilk istendiginde cizilir
const resim={},BOS='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';let RS;
function yuz(k,rk=''){const a=k+rk;if(resim[a])return resim[a];if(!hazir(k))return BOS;if(!RS){const s=new THREE.Scene(),c=new THREE.PerspectiveCamera(32,1,.1,60);s.environment=sc.environment;s.background=new THREE.Color('#8fb6c8');const l=new THREE.DirectionalLight('#fff0d8',3);l.position.set(3,5,6);s.add(l,new THREE.HemisphereLight('#dff','#776',1.5));c.position.set(.9,4.7,12);c.lookAt(1.9,3.3,1.4);RS={s,c}}
 ren.setPixelRatio(1);ren.setSize(240,240,false);const m=makeDragon(k,rk);m.G.rotation.y=.75;RS.s.add(m.G);const e=sc.environmentIntensity;ren.render(RS.s,RS.c);resim[a]=$('c').toDataURL('image/jpeg',.82);RS.s.remove(m.G);m.sil();boyut();ren.render(sc,cam);return resim[a]}
function boyut(){ren.setPixelRatio(dpr);ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?68:52;cam.updateProjectionMatrix()}addEventListener('resize',boyut);boyut();


const binek=()=>K.ej.find(e=>e.id===K.bin)||K.ej[0];
const stat=e=>{const t=TUR[e.tur],k=1+.09*(e.lv-1);return{can:Math.round(t.can*k*(e.oz==='dayanikli'?1.2:1)),guc:t.guc*k*(e.oz==='guclu'?1.15:1),hiz:t.hiz*(e.oz==='cevik'?1.12:1)}};
const carpan=(a,b)=>TIP[a].yener.includes(b)?1.5:TIP[b].yener.includes(a)?.7:1;


// ---------- parcacik ve mermiler ----------
const PN=420,pp=new Float32Array(PN*3),pc=new Float32Array(PN*3),pv=[],tx=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'#fff');r.addColorStop(.35,'#fffa');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
for(let i=0;i<PN;i++){pv.push({v:V(0,0,0),t:0,m:1,c:new THREE.Color(),g:0});pp[i*3+1]=-999}
const pg=new THREE.BufferGeometry();pg.setAttribute('position',new THREE.BufferAttribute(pp,3));pg.setAttribute('color',new THREE.BufferAttribute(pc,3));
const PT=new THREE.Points(pg,new THREE.PointsMaterial({size:2.4,map:tx,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));PT.frustumCulled=false;sc.add(PT);let pi=0;
function sac(p,c,n,h,t=.6,g=0){for(let i=0;i<n;i++){const k=pi=(pi+1)%PN,o=pv[k];pp[k*3]=p.x;pp[k*3+1]=p.y;pp[k*3+2]=p.z;o.v.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).multiplyScalar(h);o.t=o.m=t*rnd(.6,1.2);o.c.set(c);o.g=g}}
function parcacik(dt){for(let i=0;i<PN;i++){const o=pv[i];if(o.t<=0)continue;o.t-=dt;o.v.y-=o.g*dt;pp[i*3]+=o.v.x*dt;pp[i*3+1]+=o.v.y*dt;pp[i*3+2]+=o.v.z*dt;const f=Math.max(0,o.t/o.m);pc[i*3]=o.c.r*f;pc[i*3+1]=o.c.g*f;pc[i*3+2]=o.c.b*f;if(o.t<=0)pp[i*3+1]=-999}pg.attributes.position.needsUpdate=pg.attributes.color.needsUpdate=true}
const mer=[];const topuz=c=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:tx,color:c,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));s.scale.setScalar(3.4);sc.add(s);return s};
function at(from,dir,hiz,hasar,tip,hedef,dost){mer.push({s:topuz(TIP[tip].renk),p:from.clone(),v:dir.clone().normalize().multiplyScalar(hiz),h:hasar,tip,hedef,dost,t:2.4})}


// ---------- oyuncu ve yabaniler ----------
const P={p:V(IN.x,0,IN.z+8),h:Math.PI,v:V(0,0,0),fly:false,can:100,guc:100,dash:0,dcd:0,ates:0,dok:0,m:null,roll:0,pitch:0,son:9};
let ben=null;function modelTak(tam=true){const e=binek();if(ben){sc.remove(ben.G);ben.sil()}ben=makeDragon(e.tur,e.rk);ben.G.scale.setScalar(boyu(e));ben.rider.visible=true;sc.add(ben.G);P.st=stat(e);if(tam)P.can=P.st.can;P.can=Math.min(P.can,P.st.can);$('yuz').src=yuz(e.tur,e.rk);$('ad').textContent=`${TUR[e.tur].ad} Sv. ${e.lv}`;$('bGuc').lastElementChild.textContent=TIP[TUR[e.tur].tip].guc;$('bGuc').style.setProperty('--r',TIP[TUR[e.tur].tip].renk);yumTak()}

const YB=[{tur:'yosun',lv:5,can:360,h:10,ara:2.1,gor:0},{tur:'mercan',lv:7,can:480,h:12,ara:2,gor:0,uc:11},{tur:'firtina',lv:8,can:560,h:14,ara:1.8,gor:0,uc:15},{tur:'kum',lv:9,can:640,h:15,ara:1.9,gor:0,uc:12},{tur:'gece',lv:11,can:800,h:18,ara:1.5,gor:46,uc:13},{tur:'kiragi',lv:14,can:1150,h:21,ara:1.5,gor:40,uc:14},{tur:'kaya',lv:17,can:2000,h:24,ara:2,gor:60,boss:1,boy:1.75}].map(o=>{const y=YER[o.tur];return{...o,m:null,ad:TUR[o.tur].ad,tip:TUR[o.tur].tip,r:4.6*(o.boy||1),ev:V(y.x,0,y.z),p:V(y.x,ground(y.x,y.z)+(o.uc||0),y.z),hd:0,max:o.can,kiz:false,at:2,sars:0,aci:rnd(0,6),yok:0,bas:0,don:0,hazir:0,dal:6}});
const KY=YB.find(w=>w.tur==='kaya');const zincirli=w=>w===KY&&!K.kit.includes('kaya')&&!w.kop;
// model indiyse yabaniye tak
function giy(w){if(w.m)return true;if(!hazir(w.tur))return false;w.m=makeDragon(w.tur);w.m.G.scale.setScalar(w.boy||TUR[w.tur].boy||1);sc.add(w.m.G);if(w===KY){const zm=new THREE.MeshStandardMaterial({color:'#5a4a42',emissive:'#ff5a1c',emissiveIntensity:1.1,roughness:.5,metalness:.6});w.zin=new THREE.Group();for(const[z,y,r]of[[-1.6,1.95,1.25],[-.3,2.05,1.35],[1.1,2.1,1.2],[2.35,3.1,.85]])for(let i=0;i<14;i++){const a=i/14*6.283,k=new THREE.Mesh(new THREE.TorusGeometry(.2,.06,5,8),zm);k.position.set(Math.cos(a)*r,y+Math.sin(a)*r,z);k.rotation.set(i%2?1.57:0,0,a);w.zin.add(k)}const g=merged(w.zin,zm);w.m.G.add(g);w.zin=g}return true}


// en genc yavru pesinden ucar
const yv={m:null,e:null,p:V(0,0,0),v:V(0,0,0),h:0};
function yavruTak(){const e=[...K.ej].reverse().find(e=>e.dog&&!yetiskin(e)&&e.id!==K.bin);if(yv.m){sc.remove(yv.m.G);yv.m.sil()}yv.m=null;yv.e=e;if(!e||!hazir(e.tur))return;yv.m=makeDragon(e.tur,e.rk);yv.m.G.scale.setScalar(boyu(e)*.62);sc.add(yv.m.G);yv.p.copy(P.p).add(V(Math.cos(P.h)*7,1,-Math.sin(P.h)*7));yv.h=P.h}
function yavru(dt,t){if(!yv.m)return;const yan=V(Math.cos(P.h)*7.5,P.fly?1.2:0,-Math.sin(P.h)*7.5).add(P.p);yan.x-=Math.sin(P.h)*1.5;yan.z-=Math.cos(P.h)*1.5;yan.y+=P.fly?Math.sin(t*1.7)*1.3:0;const d=yan.clone().sub(yv.p),l=d.length();if(l>140)yv.p.copy(yan);yv.v.lerp(d.multiplyScalar(Math.min(2.2,44/(l||1))),Math.min(1,dt*3));yv.p.addScaledVector(yv.v,dt);const g=ground(yv.p.x,yv.p.z);if(yv.p.y<g)yv.p.y=g;const uc=yv.p.y-g>1.3||l>16,sp=Math.hypot(yv.v.x,yv.v.z);if(!uc)yv.p.y+=(g-yv.p.y)*Math.min(1,dt*5);yv.h+=ang((sp>1.5?Math.atan2(yv.v.x,yv.v.z):P.h)-yv.h)*Math.min(1,dt*5);yv.m.G.position.copy(yv.p);yv.m.G.rotation.set(0,yv.h,0);if(Math.random()<dt*.12)yv.m.jaw=.6;yv.m.update(dt,{fly:uc,speed:sp,climb:uc?2:0})}

// halkalar
const HL=[[-15,30,40],[45,36,-5],[98,44,-60],[40,62,-150],[-60,52,-125]].map(a=>V(a[0],Math.max(a[1],height(a[0],a[2])+13),a[2]));
const hm=new THREE.MeshStandardMaterial({color:'#ffe08a',emissive:'#ffb52e',emissiveIntensity:1.5});const hms=HL.map((p,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(7.5,.5,10,44),hm);m.position.copy(p);const n=HL[i-1]||V(IN.x,20,IN.z+8);m.lookAt(n.x,p.y,n.z);sc.add(m);return m});
// hedef isini
const isin=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,160,16,1,true),new THREE.MeshBasicMaterial({color:'#ffd34d',transparent:true,opacity:.2,side:2,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));sc.add(isin);



// ---------- hikaye esyalari: dikit, yazit, ocak, sandik, yumurta ----------
const alevli=new THREE.MeshStandardMaterial({color:'#ff7a2c',emissive:'#ff4a10',emissiveIntensity:1.6,roughness:.4}),kapkara=new THREE.MeshStandardMaterial({color:'#2a2024',emissive:'#ff3a08',emissiveIntensity:.12,roughness:.35,flatShading:true});
function dikitYap(x,z){const G=new THREE.Group();for(const[a,b,s,e]of[[0,0,5.2,0],[1.8,.6,3.1,.35],[-1.5,1.,2.7,-.4],[.3,-1.8,2.9,.3],[-1.2,-1.2,2.2,.5]]){const m=new THREE.Mesh(D.kristal,kapkara);m.scale.set(s*.9,s*1.5,s*.9);m.position.set(a,s*1.5,b);m.rotation.set(e*.5,a*3,e);m.castShadow=true;G.add(m)}const h=[0,1].map(i=>{const m=new THREE.Mesh(new THREE.TorusGeometry(3.6+i,.16,6,40),alevli);m.position.y=6+i*3;m.rotation.x=1.3;G.add(m);return m});const y=ground(x,z);G.position.set(x,y-.6,z);sc.add(G);
 return{k:'dikit',ad:'Kül dikiti',tip:'alev',lv:0,can:260,max:260,h:9,p:V(x,y+3.5,z),r:6,G,h2:h,at:2,yok:0,kiz:true,don:0,sars:0}}
const yazM=(()=>{const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d');g.strokeStyle='#dff6ff';g.lineWidth=5;g.lineCap='round';for(let j=0;j<7;j++)for(let i=0;i<3;i++){const x=24+i*32,y=26+j*32;g.beginPath();g.moveTo(x,y);g.lineTo(x+(i*j*7%17),y+16);if((i+j)%2)g.lineTo(x+16,y+4);else{g.moveTo(x+10,y);g.lineTo(x+14,y+17)}g.stroke()}const t=new THREE.CanvasTexture(c);return new THREE.MeshStandardMaterial({color:'#a9d4ea',emissive:'#7fdcff',emissiveMap:t,emissiveIntensity:2.2,roughness:.12})})();
const yazG=YAZIT.map(p=>{const m=new THREE.Mesh(new THREE.BoxGeometry(3.4,7,1),yazM);m.position.set(p.x,ground(p.x,p.z)+3,p.z);m.rotation.set(-.08,p.x,.05);m.castShadow=true;sc.add(m);return m});
const ocakG=OCAK.map(p=>{const G=new THREE.Group(),kaya=new THREE.MeshStandardMaterial({color:'#4a3f3d',roughness:.9,flatShading:true});for(const[r,h,y,q]of[[2.6,1.2,.4,3.2],[1.5,2,1.8,2],[3.1,1.3,3.3,1.7]]){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,q,h,9),kaya);m.position.y=y;m.castShadow=true;G.add(m)}const a=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,.2,16),alevli);a.position.y=3.95;a.visible=false;G.add(a);G.position.set(p.x,ground(p.x,p.z),p.z);sc.add(G);G.ates=a;return G});
const SANDIK=[[-78,64],[28,-8],[60,-78],[-150,-20],[-60,-150],[-196,-262],[228,-104],[188,164],[-286,60],[92,-344],[-470,-740],[-640,-690],[-640,-930],[190,-840],[470,-880],[330,-770]];
const sanM=(()=>{const G=new THREE.Group(),m=c=>new THREE.MeshStandardMaterial({color:c}),ad=(g,c,x,y,z,r)=>{const q=new THREE.Mesh(g,m(c));q.position.set(x,y,z);if(r)q.rotation.z=r;G.add(q)};ad(new THREE.BoxGeometry(2,1.1,1.3),'#6b3f22',0,.55,0);ad(new THREE.CylinderGeometry(.65,.65,2,14,1,false,0,Math.PI),'#7d4b28',0,1.1,0,Math.PI/2);for(const x of[-.75,0,.75]){ad(new THREE.BoxGeometry(.16,1.16,1.36),'#d8a840',x,.56,0);ad(new THREE.CylinderGeometry(.69,.69,.16,14,1,false,0,Math.PI),'#d8a840',x,1.1,0,Math.PI/2)}ad(new THREE.BoxGeometry(.4,.4,.2),'#f3cf6a',0,.95,.68);return merged(G,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.15}))})();
const SN=SANDIK.map(([x,z],i)=>{const m=sanM.clone();m.scale.setScalar(1.5);m.position.set(x,Math.max(height(x,z),.2)-.1,z);m.rotation.y=i*1.7;const s=topuz('#ffcf5a');s.scale.setScalar(9);s.position.copy(m.position);s.position.y+=2;sc.add(m);return{m,s,p:m.position}});
const yumM=new THREE.Mesh(new THREE.SphereGeometry(.42,20,16),new THREE.MeshStandardMaterial({color:'#2a1512',emissive:'#ff4a10',emissiveIntensity:.7,roughness:.3}));yumM.scale.set(1,1.35,1);
function yumTak(){yumM.visible=K.g>=11&&K.g<=13;yumM.position.set(0,(ben?ben.sirt(-1.1):2.8)+.24,-1.1);ben?.G.add(yumM)}

// ---------- gorevler ----------
const kalan=(L)=>L.map((p,i)=>({p,i})).filter(q=>!K.yap.includes(q.i)),enyakin=L=>{let b=null,d=1e9;for(const q of L){const l=Math.hypot(q.p.x-P.p.x,q.p.z-P.p.z);if(l<d){d=l;b=q}}return b};
const yg=(p,h=4)=>V(p.x,ground(p.x,p.z)+h,p.z);
function hedefYer(){const g=gv();if(g.tip==='halka')return HL[Math.min(K.n,4)];if(g.tip==='avla'){const d=DU.find(d=>d.k==='kuzgun'&&d.yok<=0);return d?d.p:V(KALE.x,32,KALE.z)}if(g.tip==='yakala'||g.tip==='boss')return YB.find(w=>w.tur===g.tur).p;if(g.tip==='dikit'){const q=enyakin(kalan(g.yerler.map(([x,z])=>({x,z}))));return q&&yg(q.p)}if(g.tip==='yazit'||g.tip==='ocak'){const q=enyakin(kalan(g.tip==='ocak'?OCAK:YAZIT));return q&&yg(q.p)}if(g.tip==='karakor')return KB.p;return null}
function gorevYaz(){const g=gv();$('gtxt').textContent=g.t+(g.n?` (${K.n}/${g.n})`:'');hms.forEach((m,i)=>{m.visible=K.g===0&&i>=K.n&&i<K.n+2;m.scale.setScalar(i===K.n?1:.7)});ocakG.forEach((o,i)=>o.ates.visible=K.g>12||K.g===12&&K.yap.includes(i))}
function dikitKur(){for(const d of DU)if(d.k==='dikit')sc.remove(d.G);DU=DU.filter(d=>d.k!=='dikit');const g=gv();if(g.tip==='dikit')kalan(g.yerler.map(([x,z])=>({x,z}))).forEach(q=>{const d=dikitYap(q.p.x,q.p.z);d.i=q.i;d.max=d.can=K.g>8?340:220;d.h=K.g>8?13:8;DU.push(d)})}
function say(i){if(i!==undefined)K.yap.push(i);K.n++;kaydet();gorevYaz();if(K.n>=gv().n){gorevIleri();return true}}
function gorevIleri(){K.g=Math.min(K.g+1,GOREV.length-1);K.n=0;K.yap=[];tecrube(50);while(gv().tip==='yakala'&&K.kit.includes(gv().tur)){K.soz=K.g;K.g++}kaydet();gorevYaz();dikitKur();yumTak();ses.zafer();setTimeout(gorevBasla,1900)}
// bolum karti ve konusma, oyuncu mesgulse bosalmasini bekler
function gorevBasla(){if(K.soz>=K.g)return;if(mod!=='oyun')return void setTimeout(gorevBasla,600);const g=gv();K.soz=K.g;kaydet();if(g.tur)iste(g.tur).catch(()=>{});const son=()=>{if(g.tip==='son')finalYap();else yaz(g.t,4)},kon=()=>konus(g.once,son);g.bolum!==undefined?bolumKart(BOLUM[g.bolum],kon):kon()}
let sozL=[],sozS=null;function konus(L,bit){birakHep();mod='konus';sozL=[...L];sozS=bit;$('konus').hidden=false;$('hud').classList.add('sus');sozYaz()}
function sozYaz(){const q=sozL[0];if(!q){$('konus').hidden=true;$('hud').classList.remove('sus');mod='oyun';const f=sozS;sozS=null;f?.();return}const k=KIM[q.k];$('kad').textContent=k.ad;$('kad').style.color=k.renk;$('ksoz').textContent=q.s;$('kim').innerHTML=q.k==='karakor'?`<img src="${yuz('karakor')}" alt="">`:SIM[q.k];$('kim').style.setProperty('--r',k.renk);ses.soz();if(q.k==='karakor'){ses.kukre(.6)}}
const sv=p=>`<svg viewBox="0 0 48 48">${p}</svg>`,SIM={umay:sv('<path d="M24 42V20M24 30l-9-8M24 26l10-9M24 20l-6-9M24 20l5-10"/><circle cx="24" cy="21" r="17"/>'),baran:sv('<rect x="6" y="17" width="21" height="14" rx="7"/><rect x="21" y="17" width="21" height="14" rx="7"/>'),anlat:sv('<path d="M8 10c7-2 12 0 16 4 4-4 9-6 16-4v26c-7-2-12 0-16 4-4-4-9-6-16-4zM24 14v26"/>'),yazit:sv('<path d="M14 42V10l10-5 10 5v32zM19 17h10M19 24h6M19 31h10"/>')};
$('kdev').onclick=()=>{sozL.shift();sozYaz()};$('kgec').onclick=e=>{e.stopPropagation();sozL=[];sozYaz()};
function bolumKart(b,bit){birakHep();mod='konus';$('bolum').style.backgroundImage=`linear-gradient(#120a0e40,#120a0ee0),url(resim/${b.resim}.jpg)`;$('bad').textContent=b.ad;$('bbas').textContent=b.baslik;$('bsoz').textContent=b.s;$('bolum').hidden=false;ses.kukre(.7);$('bdev').onclick=()=>{$('bolum').hidden=true;ses.tik();bit()}}
function finalYap(){if(!K.ej.some(e=>e.tur==='karakor'))K.ej.push({id:K.no++,tur:'karakor',lv:1,xp:0,oz:'guclu',dog:1});if(!K.kit.includes('karakor'))K.kit.push('karakor');kaydet();yavruTak();sac(P.p.clone().add(V(0,4,0)),'#ff7a3c',90,14,1.5);$('sonT').textContent=SON+` Kitap: ${K.kit.length}/${Object.keys(TUR).length}, sandık: ${K.san.length}/${SANDIK.length}.`;ac('son')}
function tecrube(n){const e=binek();if(e.lv>=30)return;e.xp=(e.xp||0)+n;let y=false;while(e.xp>=40+e.lv*14&&e.lv<30){e.xp-=40+e.lv*14;e.lv++;y=true}if(y){const c=P.can;modelTak(false);P.can=Math.min(P.st.can,c+P.st.can*.35);ses.zafer();sac(P.p.clone().add(V(0,3,0)),'#ffe08a',50,10,1);setTimeout(()=>mod==='oyun'&&yaz(`${TUR[e.tur].ad} Sv. ${e.lv} oldu`,2.4),700)}}

let yt;function yaz(s,t=2.2){$('yaz').textContent=s;$('yaz').classList.add('g');clearTimeout(yt);yt=setTimeout(()=>$('yaz').classList.remove('g'),t*1000)}
const _p=V(0,0,0);function ekran(p){_p.copy(p).project(cam);return{x:(_p.x*.5+.5)*innerWidth,y:(-_p.y*.5+.5)*innerHeight,on:_p.z<1}}
function rakam(p,s,c){const e=ekran(p);if(!e.on)return;const x=document.createElement('span');x.textContent=s;x.style.cssText=`left:${e.x+rnd(-20,20)}px;top:${e.y-20}px;color:${c};transition:all .8s;`;$('bilgi').append(x);requestAnimationFrame(()=>requestAnimationFrame(()=>{x.style.top=e.y-80+'px';x.style.opacity=0}));setTimeout(()=>x.remove(),900)}

// ---------- girdi ----------
const T={},G={x:0,y:0,yuk:0,alc:0,alev:0};let kx=Math.PI,ky=.24,surTim=9,js=null,cd=null;
const cb=$('cubuk'),cn=cb.firstElementChild;
$('c').addEventListener('pointerdown',e=>{if(mod!=='oyun'&&mod!=='yakala')return;try{$('c').setPointerCapture(e.pointerId)}catch(_){}
 if(e.pointerType!=='mouse'&&!js&&e.clientX<innerWidth*.46&&e.clientY>innerHeight*.35&&mod==='oyun'){js={id:e.pointerId,x:e.clientX,y:e.clientY};const r=cb.offsetWidth/2;cb.style.cssText=`left:${cl(e.clientX-r,4,innerWidth)}px;top:${cl(e.clientY-r,4,innerHeight-2*r-4)}px;bottom:auto`}
 else if(!cd)cd={id:e.pointerId,x:e.clientX,y:e.clientY}});
$('c').addEventListener('pointermove',e=>{if(js&&e.pointerId===js.id){let x=(e.clientX-js.x)/46,y=(e.clientY-js.y)/46;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}G.x=x;G.y=-y;cn.style.transform=`translate(${x*36}px,${y*36}px)`}
 else if(cd&&e.pointerId===cd.id){kx-=(e.clientX-cd.x)*.0065;ky=cl(ky+(e.clientY-cd.y)*.005,-.35,1.2);cd.x=e.clientX;cd.y=e.clientY;surTim=0}});
const birak=e=>{if(js&&e.pointerId===js.id){js=null;G.x=G.y=0;cn.style.transform='';cb.style.cssText=''}if(cd&&e.pointerId===cd.id)cd=null};for(const t of['pointerup','pointercancel','lostpointercapture'])$('c').addEventListener(t,birak);
function bas(el,f){const s=v=>{el.classList.toggle('on',!!v);f(v)};el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}s(1)});for(const t of['pointerup','pointercancel','lostpointercapture'])el.addEventListener(t,()=>s(0))}
bas($('bAlev'),v=>G.alev=v);bas($('bYuk'),v=>G.yuk=v);bas($('bAlc'),v=>G.alc=v);bas($('bAtil'),v=>v&&atil());bas($('bGuc'),v=>v&&gucKullan());$('bIn').onclick=()=>ac('in');$('bYak').onclick=()=>yakalaBasla();$('ayar').onclick=()=>ac('dur');
const YN={u:0,d:0,l:0,r:0};document.querySelectorAll('#yon button').forEach(b=>bas(b,v=>YN[b.dataset.y]=v));
addEventListener('keydown',e=>{if(e.repeat)return;if(mod==='konus'&&(e.code==='Space'||e.code==='Enter')){e.preventDefault();return void($('bolum').hidden?$('kdev'):$('bdev')).click()}T[e.code]=1;if(e.code==='Space')e.preventDefault();if(mod==='oyun'){if(e.code==='KeyE')atil();if(e.code==='KeyQ')gucKullan();if(e.code==='KeyC')yakalaBasla();if(e.code==='KeyI')ac('in')}if(e.code==='Escape'){if(mod==='oyun')ac('dur');else if(mod==='menu')kapat()}});addEventListener('keyup',e=>T[e.code]=0);
const birakHep=()=>{for(const k in T)T[k]=0;Object.assign(G,{x:0,y:0,yuk:0,alc:0,alev:0});for(const k in YN)YN[k]=0;js=cd=null;cn.style.transform='';cb.style.cssText='';document.querySelectorAll('.on').forEach(x=>x.classList.remove('on'))};
addEventListener('contextmenu',e=>e.preventDefault());addEventListener('blur',birakHep);document.addEventListener('visibilitychange',()=>{birakHep();duraklat(document.hidden);if(document.hidden)kaydet()});
const tus=(...k)=>k.some(x=>T[x])?1:0;


// ---------- menuler ----------
let mod='giris';const EK=['in','dur','son'];
let cift=null;function ac(w){if(mod!=='oyun')return;cift=null;birakHep();mod='menu';ses.tik();for(const k of EK)$(k).hidden=k!==w;if(w==='in'){kitap=false;listele()}if(w==='dur')seyahatYaz();$('dSil').textContent='Baştan başla'}
function kapat(){for(const k of EK)$(k).hidden=true;mod='oyun';ses.tik()}
$('inKap').onclick=$('dDev').onclick=$('sDev').onclick=kapat;
$('dSes').onclick=()=>{K.ses=K.ses?0:1;sustur(!K.ses);$('dSes').textContent=K.ses?'Sesi kapat':'Sesi aç';kaydet()};
$('dMuz').onclick=()=>{K.muz=K.muz?0:1;muzik(K.muz);$('dMuz').textContent=K.muz?'Müziği kapat':'Müziği aç';kaydet()};
$('dSil').onclick=()=>{if($('dSil').textContent!=='Emin misin? Kayıt silinir')return $('dSil').textContent='Emin misin? Kayıt silinir';const s=K.ses,m=K.muz;K={...(KEY===DEMO?DEMOK():YENI()),ses:s,muz:m};kaydet();sifirla();kapat();gorevBasla()};
function sifirla(){for(const w of YB){w.can=w.max;w.yok=0;w.kiz=false;w.kop=false;w.p.set(w.ev.x,ground(w.ev.x,w.ev.z)+(w.uc||0),w.ev.z)}for(const d of DU)yokEt(d);DU=[];KB.can=KB.max;KB.faz=0;KB.uyan=false;SN.forEach((q,i)=>q.m.visible=q.s.visible=!K.san.includes(i));dikitKur();yuvayaDon('ana');modelTak();yavruTak();gorevYaz();sustur(!K.ses);muzik(K.muz);$('dSes').textContent=K.ses?'Sesi kapat':'Sesi aç';$('dMuz').textContent=K.muz?'Müziği kapat':'Müziği aç'}
// gidilmis bolgelere hizli yolculuk
const DUR={ana:{ad:'Ejderha ini',x:IN.x,z:IN.z+8,h:Math.PI},buz:{ad:'Buz Dişi',x:-498,z:-692,h:-2.4},kul:{ad:'Kül Adası',x:226,z:-748,h:2.8}};
function seyahatYaz(){$('git').innerHTML=Object.entries(DUR).filter(([k])=>k==='ana'||K.git.includes(k)).map(([k,d])=>`<button data-g="${k}">${d.ad}</button>`).join('')}
$('git').onclick=e=>{const b=e.target.closest('button');if(!b)return;yuvayaDon(b.dataset.g);yavruTak();kapat()};
const MAL={odun:'Odun',cevher:'Cevher',et:'Et'},SURE=60;let silId=0;
const bedel=e=>8+e.lv;
const YUM=()=>KEY===DEMO?20:60,ET=6;
function yumurtaYaz(){if(K.yum){const k=(K.yum.bit-Date.now())/1000;return`<div class="yum"><i class="yumurta${k<=0?' hazir':''}" style="--r:${TIP[TUR[K.yum.c.tur].tip].renk}"></i><div><b>${k>0?'Yumurta kuluçkada':'Yumurta çatlıyor'}</b><small>${K.yum.ad}</small><div class="bar"><i style="width:${cl(100-k/YUM()*100,0,100)}%"></i></div></div><button class="ana" data-y="kir" ${k>0?'disabled':''}>${k>0?Math.ceil(k)+' sn':'Kabuğu kır'}</button></div>`}
 if(cift)return`<div class="yum"><div><b>${cift.length?'Şimdi ikinci ejderhayı seç':'Birinci ejderhayı seç'}</b><small>Yavru türünü ve özelliğini anne ya da babasından alır. Tipler farklıysa rengi diğerine çeker.</small></div><button data-y="vaz">Vazgeç</button></div>`;
 const az=K.ej.filter(yetiskin).length<2,dolu=K.ej.length>=YERSAY;return`<div class="yum"><div><b>Çiftleştirme</b><small>${az?'İki yetişkin ejderha gerekir (en az Sv. 3).':dolu?'İn dolu. Yavruya yer aç.':K.mal.et<ET?`Kuluçka için ${ET} et gerekir. Bir ejderhayı et toplamaya gönder.`:`İki ejderha seç. ${ET} et ve ${YUM()} saniye sürer.`}</small></div><button class="ana" data-y="sec" ${az||dolu||K.mal.et<ET?'disabled':''}>Çiftleştir</button></div>`}
function ciftle(a,b){const m=Math.random()<.5,x=m?a:b,y=m?b:a,tx=TUR[x.tur].tip,ty=TUR[y.tur].tip;K.mal.et-=ET;
 // bazi ciftlerden ucte bir olasilikla yeni bir tur dogar, ucuncu denemede kesin
 const mel=melezi(a.tur,b.tur),yeni=mel&&(Math.random()<.34||K.den>=2);if(mel)K.den=yeni?0:K.den+1;const tur=yeni?mel:x.tur;
 const rk=Math.random()<.08?'altin':yeni?undefined:tx!==ty?ty:(Math.random()<.5?x.rk:y.rk);const oz=Math.random()<.1?Object.keys(OZ)[Math.random()*5|0]:Math.random()<.5?x.oz:y.oz;iste(tur).catch(()=>{});
 K.yum={bit:Date.now()+YUM()*1000,ad:`${TUR[a.tur].ad} ve ${TUR[b.tur].ad} yavrusu${yeni?'. Kabuğu görülmedik renkte':''}`,c:{tur,lv:1,xp:0,oz,rk,dog:1}};cift=null;document.querySelector('#in .kutu').scrollTop=0;ses.halka();kaydet()}
$('liste').addEventListener('click',ev=>{const b=ev.target.closest('button[data-y]');if(!b||b.disabled)return;ses.tik();const y=b.dataset.y;
 if(y==='sec')cift=[];if(y==='vaz')cift=null;if(y.startsWith('e')){const e=K.ej.find(x=>x.id==y.slice(1));if(cift&&e&&!cift.includes(e)){cift.push(e);if(cift.length===2)ciftle(...cift)}}
 if(y==='kir'&&K.yum&&K.yum.bit<=Date.now()&&K.ej.length<YERSAY){const c={id:K.no++,...K.yum.c},ilkMi=!K.kit.includes(c.tur);if(!hazir(c.tur))return yaz('Yumurta birazdan çatlayacak');if(ilkMi)K.kit.push(c.tur);K.ej.push(c);K.yum=null;ses.zafer();yavruTak();kaydet();kapat();sac(yv.p.clone().add(V(0,1.5,0)),TIP[TUR[c.tur].tip].renk,70,9,1.2);yaz(`${c.rk?RENK[c.rk].ad+' renkli ':''}${TUR[c.tur].ad} yavrusu doğdu!${ilkMi?' Kitaba yeni tür eklendi':''}`,4);if(gv().tip==='cift')gorevIleri();return}
 listele()});
let kitap=false;$('sek').onclick=()=>{kitap=!kitap;cift=null;ses.tik();document.querySelector('#in .kutu').scrollTop=0;listele()};
function kitapYaz(){const T=Object.entries(TUR),n=T.filter(([k])=>K.kit.includes(k)).length;return`<p class="tam">${n}/${T.length} tür bulundu. Sandıklar: ${K.san.length}/${SANDIK.length}.</p>`+T.map(([k,t])=>{const v=K.kit.includes(k);return`<div class="ej${v?'':' yokk'}"><img src="${yuz(k)}" alt=""><div><b>${v?t.ad:'Bilinmiyor'}</b><small style="color:${TIP[t.tip].renk}">${TIP[t.tip].ad}</small><small>${t.melez?`${TUR[t.melez[0]].ad} ile ${TUR[t.melez[1]].ad} çiftinden doğabilir`:t.yer}</small>${v?`<small>${TIP[t.tip].guc}: ${TIP[t.tip].ga}</small>`:''}</div></div>`}).join('')}
function listele(){$('sek').textContent=kitap?'Ejderhalarım':'Ejderha kitabı';$('inb').textContent=kitap?'Ejderha kitabı':'Ejderha ini';if(kitap){$('malz').textContent='';$('liste').innerHTML=kitapYaz();return}$('malz').textContent=Object.entries(MAL).map(([k,a])=>`${a} ${K.mal[k]}`).join(',  ');
 $('liste').innerHTML=yumurtaYaz()+K.ej.map(e=>{const t=TUR[e.tur],s=stat(e),b=e.id===K.bin,kal=e.is?(e.is.bit-Date.now())/1000:0,n=bedel(e),ye=e.lv<30&&Object.values(K.mal).every(v=>v>=n);
  return`<div class="ej${b?' bin':''}"><img src="${yuz(e.tur,e.rk)}" alt=""><div><b>${t.ad}</b> Sv. ${e.lv}${yetiskin(e)?'':', yavru'}<small style="color:${TIP[t.tip].renk}">${TIP[t.tip].ad}, ${TIP[t.tip].yener.map(q=>TIP[q].ad).join(' ve ')} tipine güçlü</small><small>Can ${s.can}, hasar ${s.guc.toFixed(0)}, hız ${s.hiz.toFixed(0)}</small><small>${OZ[e.oz]}${e.rk?`. Renk: ${RENK[e.rk].ad}`:''}</small></div><div class="bar xp" title="Tecrübe"><i style="width:${e.lv>=30?100:(e.xp||0)/(40+e.lv*14)*100}%"></i></div>`+(cift?`<div class="d"><button class="ana" data-y="e${e.id}" ${cift.includes(e)||!yetiskin(e)?'disabled':''}>${cift.includes(e)?'Seçildi':yetiskin(e)?'Seç':'Büyümesi gerek (Sv. 3)'}</button></div></div>`:(e.is?`<div class="bar"><i style="width:${cl(100-kal/SURE*100,0,100)}%"></i></div>`:'')+`<div class="d">`+(e.is?(kal>0?`<button disabled>${MAL[e.is.ne]} topluyor: ${Math.ceil(kal)} sn</button>`:`<button class="ana" data-a="al" data-i="${e.id}">${MAL[e.is.ne]} al</button>`):(b?`<button disabled>Üstündesin</button>`:`<button data-a="bin" data-i="${e.id}" ${yetiskin(e)?'':'disabled'}>${yetiskin(e)?'Bin':'Sv. 3 olunca binilir'}</button>`+Object.entries(MAL).map(([k,a])=>`<button data-a="is" data-n="${k}" data-i="${e.id}">${a}</button>`).join('')))+`<button data-a="guc" data-i="${e.id}" ${ye?'':'disabled'}>Güçlendir (${n}'er malzeme)</button>`+(!b&&!e.is&&K.ej.length>1?`<button data-a="sil" data-i="${e.id}">${silId===e.id?'Emin misin?':'Serbest bırak'}</button>`:'')+`</div></div>`)}).join('')+(K.ej.length<2?'<p>Yeni ejderha yakalayınca buradan malzeme toplamaya gönderebilirsin. Bindiğin ejderha göreve gidemez.</p>':'')}
$('liste').addEventListener('click',ev=>{const b=ev.target.closest('button[data-a]');if(!b)return;const e=K.ej.find(x=>x.id==b.dataset.i),a=b.dataset.a;if(!e)return;ses.tik();if(a==='bin'&&!hazir(e.tur))return;if(a!=='sil')silId=0;
 if(a==='bin'){K.bin=e.id;modelTak(false);yavruTak();P.can=P.st.can*Math.max(.3,P.can/P.st.can)}
 if(a==='is'){e.is={ne:b.dataset.n,bit:Date.now()+SURE*1000};if(gv().tip==='is'){gorevIleri()}}
 if(a==='al'){const n=Math.round((12+e.lv)*(e.oz==='toplayici'?1.5:1));K.mal[e.is.ne]+=n;delete e.is;ses.halka()}
 if(a==='guc'){const n=bedel(e);if(Object.values(K.mal).every(v=>v>=n)){for(const k in K.mal)K.mal[k]-=n;e.lv=Math.min(30,e.lv+1);ses.zafer();if(e.id===K.bin)modelTak();yavruTak()}}
 if(a==='sil'){if(silId===e.id){K.ej=K.ej.filter(x=>x!==e);silId=0;yavruTak()}else silId=e.id}
 kaydet();listele()});


// ---------- dovus ----------
Object.assign(P,{gcd:0,gmax:14,zirh:0,golge:0,savas:0});
let DU=[];const hedefler=function*(){for(const w of YB)if(w.yok<=0&&w.m)yield w;for(const d of DU)if(d.yok<=0)yield d;if(KB.uyan&&!Y)yield KB};
function atil(){if(mod!=='oyun'||P.dcd>0||P.guc<22)return;P.dash=.42;P.dcd=.8;P.guc-=22;ses.atil();if(!P.fly&&!G.x&&!G.y)P.v.y=6}
function hedefBul(){let b=null,bd=1e9;for(const w of hedefler()){const d=w.p.distanceTo(P.p)-(w.r||4)*.8;if(d>85)continue;const e=d+(w.kiz?0:45);if(e<bd){bd=e;b=w}}return b}
function vur(w,h,tip){const c=carpan(tip,w.tip),n=h*c*rnd(.9,1.1);w.sars=.25;w.kiz=true;w.hazir=8;P.savas=7;ses.isabet();rakam(w.p.clone().add(V(0,w.r||5,0)),Math.round(n)+(c>1?' Etkili!':c<1?' Zayıf':''),c>1?'#ffe14a':'#fff');K.ruh=Math.min(2000,K.ruh+25);
 if(w.k){w.can-=n;if(w.can<=0)dustu(w);return}w.can=Math.max(1,w.can-n);
 if(w.can/w.max<=.5&&!w.ip){w.ip=1;if(zincirli(w)){w.kop=true;ses.zincir();ses.kukre(.7);sac(w.p.clone().add(V(0,4,0)),'#ff8a3c',90,20,1.2);tecrube(80);yaz('Zincirler koptu! Yaklaş ve Yakala\'ya bas',4)}else yaz('Yorgun düştü. Yaklaş ve Yakala\'ya bas',3)}}
function dustu(d){sac(d.p,'#ff7a3c',46,13,1);ses.kaya();if(d.k==='karakor'){d.can=1;d.uyan=false;mer.forEach(m=>sc.remove(m.s));mer.length=0;yaz('Karakor yoruldu. Yumurtayı ona duyur',2.5);setTimeout(function f(){mod==='oyun'?tutun(KB):setTimeout(f,400)},1600);return}
 yokEt(d);if(d.k==='kuzgun'){for(const k in K.mal)K.mal[k]+=1;tecrube(18);if(gv().tip==='avla')say()}if(d.k==='dikit'){for(const k in K.mal)K.mal[k]+=8;tecrube(45);yaz('Kül dikiti yıkıldı',2.4);if(gv().tip==='dikit')say(d.i)}}
function yokEt(d){d.yok=1e9;if(d.G)sc.remove(d.G);if(d.m){d.m.G.visible=false;havuz.push(d.m);d.m=null}}
function hasarAl(h,tip){if(P.dash>0||P.dok>0||P.golge>0||mod!=='oyun')return;const n=h*carpan(tip,TUR[binek().tur].tip)*(P.zirh>0?.55:1);P.can-=n;P.son=0;P.dok=.35;P.savas=7;ses.hasar();rakam(P.p.clone().add(V(0,4,0)),'-'+Math.round(n),'#ff8a7a');if(P.can<=0){ses.dus();const b=D.bolge,y=b.kul>.4?'kul':b.buz>.4?'buz':'ana';yaz(y==='ana'?'Ejderhan yoruldu. İne döndün':'Ejderhan yoruldu. Kıyıda dinlendin',3);for(const w of YB){w.kiz=false;w.can=Math.max(w.can,w.max*(w.kop?.45:.7));w.ip=w.kop?1:0}if(KB.uyan){KB.uyan=false;KB.can=Math.max(KB.can,KB.max*[1,.66,.33][KB.faz])}for(const d of DU)if(d.k==='kuzgun')yokEt(d);DU=DU.filter(d=>d.yok<=0);yuvayaDon(y)}}
function yuvayaDon(y='ana'){const d=DUR[y];P.p.set(d.x,ground(d.x,d.z),d.z);P.v.set(0,0,0);P.fly=false;P.h=kx=d.h;P.can=P.st?.can||100;P.guc=100;P.savas=0;ilk=true;for(const m of mer)sc.remove(m.s);mer.length=0;for(const q of DL)q.m.visible=false;DL.length=0;for(const q of GT)sc.remove(q.m);GT.length=0;yavruTak()}
const v1=V(0,0,0),v2=V(0,0,0);
function mermiler(dt){for(let i=mer.length-1;i>=0;i--){const m=mer[i];if(!m)continue;m.t-=dt;if(m.dost&&m.hedef&&m.hedef.yok<=0){v1.copy(m.hedef.p);v1.y+=m.hedef.k==='dikit'?1:2.4;v1.sub(m.p).normalize().multiplyScalar(m.v.length());m.v.lerp(v1,Math.min(1,dt*7))}
  m.p.addScaledVector(m.v,dt);m.s.position.copy(m.p);if(Math.random()<dt*50)sac(m.p,TIP[m.tip].renk,1,1.5,.4);let bit=m.t<=0||m.p.y<ground(m.p.x,m.p.z);
  if(m.dost){for(const w of hedefler())if(v1.copy(w.p).add(V(0,w.k==='kuzgun'?.6:2.4,0)).distanceTo(m.p)<(w.r||4.6)){vur(w,m.h,m.tip);bit=true;break}}
  else if(v1.copy(P.p).add(V(0,2.4,0)).distanceTo(m.p)<2.9){hasarAl(m.h,m.tip);bit=true}
  if(bit){sac(m.p,TIP[m.tip].renk,14,9,.55);sc.remove(m.s);m.s.material.dispose();mer.splice(i,1)}}
 // yerdeki dalgalar
 for(let i=DL.length-1;i>=0;i--){const q=DL[i];if(!q)continue;q.r+=dt*24;q.m.scale.set(q.r,q.r,1+q.r*.05);q.m.material.opacity=cl(1.3-q.r/q.son,0,.9);const l=Math.hypot(P.p.x-q.p.x,P.p.z-q.p.z);if(!q.v&&Math.abs(l-q.r)<2.4&&P.p.y-q.p.y<5.5){q.v=1;hasarAl(q.h,'tas')}if(q.r>q.son){q.m.visible=false;DL.splice(i,1)}}
 // gokten dusen kayalar: once yerde isaret, sonra carpma
 for(let i=GT.length-1;i>=0;i--){const q=GT[i];if(!q)continue;q.t-=dt;const k=cl(1-q.t/q.s,0,1);q.m.children[0].scale.setScalar(k);q.m.children[1].position.y=Math.max(0,q.t)*46+1;if(Math.random()<dt*30)sac(v1.set(q.p.x,q.p.y+q.m.children[1].position.y,q.p.z),q.dost?'#d9ac6c':'#ff7a3c',1,2,.5);if(q.t<=0){sac(q.p,q.dost?'#d9ac6c':'#ff7a3c',36,15,.8);ses.kaya();if(q.dost){for(const w of hedefler())if(Math.hypot(w.p.x-q.p.x,w.p.z-q.p.z)<8+(w.r||4)*.5)vur(w,q.h,'tas')}else if(Math.hypot(P.p.x-q.p.x,P.p.z-q.p.z)<6.5&&P.p.y-q.p.y<14)hasarAl(q.h,'alev');sc.remove(q.m);GT.splice(i,1)}}
 for(let i=YL.length-1;i>=0;i--){YL[i].t-=dt;if(YL[i].t<=0){sc.remove(YL[i].m);YL[i].m.geometry.dispose();YL.splice(i,1)}}}
const DL=[],DP=[],GT=[],YL=[];
function dalga(p,h,son=46){let m=DP.find(m=>!m.visible);if(!m){m=new THREE.Mesh(new THREE.TorusGeometry(1,.035,6,72),new THREE.MeshBasicMaterial({color:'#ff9a4a',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.rotation.x=-Math.PI/2;sc.add(m);DP.push(m)}m.visible=true;const y=ground(p.x,p.z)+1.2;m.position.set(p.x,y,p.z);DL.push({m,p:V(p.x,y,p.z),r:2,h,son,v:0})}
function yelpaze(p,yon,n,ara,hiz,h,tip){for(let i=0;i<n;i++){const a=(i-(n-1)/2)*ara,c=Math.cos(a),s=Math.sin(a);at(p,V(yon.x*c+yon.z*s,yon.y,yon.z*c-yon.x*s),hiz,h,tip,null,false)}}
const isM=new THREE.MeshBasicMaterial({color:'#ff6a2a',transparent:true,opacity:.45,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,side:2}),dsM=isM.clone();dsM.color.set('#d9ac6c');
function dusur(x,z,s,h,dost){const G=new THREE.Group(),y=ground(x,z)+.5;const a=new THREE.Mesh(new THREE.CircleGeometry(6.5,30).rotateX(-Math.PI/2),dost?dsM:isM),b=new THREE.Mesh(D.kaya[0],dost?D.tasM:alevli);b.scale.setScalar(2.1);G.add(a,b);G.position.set(x,y,z);sc.add(G);GT.push({m:G,p:V(x,y,z),t:s,s,h,dost})}
D.tasM=new THREE.MeshStandardMaterial({color:'#8a7257',roughness:.9,flatShading:true});
function yildirim(a,b){const p=[];for(let i=0;i<=12;i++){const k=i/12,w=Math.sin(k*3.14)*2.2;p.push(a.x+(b.x-a.x)*k+rnd(-w,w),a.y+(b.y-a.y)*k+rnd(-w,w),a.z+(b.z-a.z)*k+rnd(-w,w))}const c=new THREE.CatmullRomCurve3(Array.from({length:13},(_,i)=>V(p[i*3],p[i*3+1],p[i*3+2])),false,'catmullrom',.05);const m=new THREE.Mesh(new THREE.TubeGeometry(c,36,.17,5),new THREE.MeshBasicMaterial({color:'#c9fbff',fog:false}));sc.add(m);YL.push({m,t:.22})}

// ture ozel guc
let sel=0,selT=0;
function gucKullan(){if(mod!=='oyun'||P.gcd>0)return;const e=binek(),tip=TUR[e.tur].tip,h=hedefBul(),g=P.st.guc;P.gmax=P.gcd=e.lv>=12?11:14;ben.jaw=1;P.savas=Math.max(P.savas,h?7:0);const agiz=()=>ben.mouth(V(0,0,0));yaz(TIP[tip].guc,1.2);
 if(tip==='alev'){sel=1.5;ses.kukre(1.2)}
 if(tip==='doga'){P.can=Math.min(P.st.can,P.can+P.st.can*.4);P.zirh=6;ses.sifa();sac(P.p.clone().add(V(0,3,0)),'#b8f06a',70,8,1.4)}
 if(tip==='firtina'){ses.yildirim();let a=agiz(),L=[...hedefler()].filter(w=>w.p.distanceTo(P.p)<80&&(w.kiz||w===h)).sort((x,y)=>x.p.distanceTo(P.p)-y.p.distanceTo(P.p)).slice(0,3);for(const w of L){const b=w.p.clone().add(V(0,2,0));yildirim(a,b);sac(b,'#9ff4ff',24,10,.5);a=b;vur(w,g*3.4,tip)}if(!L.length)yildirim(a,a.clone().add(V(Math.sin(P.h)*40,rnd(-4,8),Math.cos(P.h)*40)))}
 if(tip==='golge'){P.golge=4;ses.golge();sac(P.p.clone().add(V(0,3,0)),'#9a5cff',60,9,1)}
 if(tip==='buz'){ses.don();dalgaBuz();for(const w of hedefler())if(w.p.distanceTo(P.p)<48){w.don=w.k==='karakor'?1.2:3;vur(w,g*2.4,tip);sac(w.p.clone().add(V(0,2,0)),'#cfefff',40,8,.9)}}
 if(tip==='tas'){ses.kaya();const m=h?h.p:P.p.clone().add(V(Math.sin(P.h)*30,0,Math.cos(P.h)*30));for(let i=0;i<5;i++)dusur(m.x+(i?rnd(-6,6):0),m.z+(i?rnd(-6,6):0),.55+i*.16,g*1.7,true)}}
function dalgaBuz(){for(let i=0;i<60;i++){const a=i/60*6.283;sac(P.p.clone().add(V(Math.cos(a)*6,2,Math.sin(a)*6)),'#cfefff',1,14,.9)}}
function gucSur(dt){ben.saydam(P.golge>0?.38:1);if(sel<=0)return;sel-=dt;selT-=dt;if(selT>0)return;selT=.075;ben.jaw=.4;const h=hedefBul();ben.mouth(v1);if(h)v2.copy(h.p).add(V(0,2,0)).sub(v1).normalize();else v2.set(Math.sin(P.h),-.1,Math.cos(P.h));v2.x+=rnd(-.09,.09);v2.y+=rnd(-.07,.07);v2.z+=rnd(-.09,.09);at(v1,v2,70,P.st.guc*.42,TUR[binek().tur].tip,null,true);sac(v1,'#ff9a3c',3,7,.4);if(Math.random()<.4)ses.alev()}

// ---------- dusmanlar ----------
const havuz=[];
function kuzgunSal(x,y,z,lv,ev){if(!hazir('kuzgun'))return null;const m=havuz.pop()||makeDragon('kuzgun');m.G.scale.setScalar(.62);m.G.visible=true;sc.add(m.G);const can=26+lv*7,d={k:'kuzgun',ad:'Kül kuzgunu',tip:'alev',lv,can,max:can,h:4+lv*.75,p:V(x,y,z),v:V(0,0,0),hd:rnd(0,6),r:3.4,m,at:rnd(1.5,3.5),yok:0,kiz:true,don:0,sars:0,aci:rnd(0,6),yon:Math.random()<.5?1:-1,ev};DU.push(d);sac(d.p,'#ff6a2a',20,7,.7);return d}
let salT=2;
function dusmanlar(dt,t){gucSur(dt);const g=gv(),kz=DU.filter(d=>d.k==='kuzgun'&&d.yok<=0).length,lv=cl(binek().lv-1,3,18),b=D.bolge;salT-=dt;
 if(salT<0&&DU.length<40){salT=1.6;const sal=(x,z,h,ev)=>{const a=rnd(0,6.28);kuzgunSal(x+Math.cos(a)*24,ground(x,z)+h+rnd(-4,8),z+Math.sin(a)*24,lv,ev)};
  if(g.tip==='avla'&&kz<g.n-K.n&&P.p.distanceTo(V(KALE.x,20,KALE.z))<150)sal(KALE.x,KALE.z,30,KALE);
  else if(g.tip==='dikit'){const q=DU.find(d=>d.k==='dikit'&&d.yok<=0&&d.p.distanceTo(P.p)<90);if(q&&kz<2&&q.can<q.max*.75)sal(q.p.x,q.p.z,16,q.p)}
  else if(g.tip==='ocak'&&b.kul>.6&&kz<2&&Math.random()<.35)sal(P.p.x,P.p.z,16,P.p.clone());
  else if((g.tip==='son'||K.acik)&&b.kul>.6&&kz<2&&Math.random()<.08)sal(P.p.x,P.p.z,18,P.p.clone())}
 for(const d of DU){if(d.yok>0)continue;const l=d.p.distanceTo(P.p);d.sars=Math.max(0,d.sars-dt);if(d.don>0){d.don-=dt;if(d.m)d.m.flash('#2a6a9a');continue}
  if(d.k==='dikit'){d.h2.forEach((m,i)=>{m.rotation.z+=dt*(i?-1:1);m.position.y=6+i*3+Math.sin(t*2+i)*.4});d.G.position.x=d.p.x+(d.sars?Math.sin(t*90)*.15:0);if(l<72){P.savas=Math.max(P.savas,2);d.at-=dt;if(d.at<0){d.at=2.7;v1.copy(d.p);v1.y+=5;v2.copy(P.p).add(V(0,2,0)).addScaledVector(P.v,l/30*.4).sub(v1).normalize();yelpaze(v1.clone(),v2,3,.22,30,d.h,'alev');ses.alev()}}continue}
  // kuzgun: oyuncunun cevresinde doner, ara ara dalar
  if(l>170){yokEt(d);continue}P.savas=Math.max(P.savas,l<80?2:0);d.aci+=dt*.75*d.yon;const R=l<110?21:14,m=l<110?P.p:d.ev;const Yg=(m.y??ground(m.x,m.z)+20)+3+Math.sin(t*1.1+d.aci*2)*5;v1.set(m.x+Math.cos(d.aci)*R-d.p.x,Math.max(Yg,ground(d.p.x,d.p.z)+4)-d.p.y,m.z+Math.sin(d.aci)*R-d.p.z);const q=v1.length()||1;v1.multiplyScalar(Math.min(26,q*1.7)/q);d.v.lerp(v1,Math.min(1,dt*2.2));d.p.addScaledVector(d.v,dt);const gy=ground(d.p.x,d.p.z)+1.5;if(d.p.y<gy)d.p.y=gy;
  d.at-=dt;const ates=d.at<.5&&l<75;const bak=ates?Math.atan2(P.p.x-d.p.x,P.p.z-d.p.z):Math.atan2(d.v.x,d.v.z);d.hd+=ang(bak-d.hd)*Math.min(1,dt*5);if(d.at<0){d.at=rnd(2.4,3.8);if(l<75){d.m.jaw=.6;d.m.mouth(v1);v2.copy(P.p).add(V(0,2.2,0)).addScaledVector(P.v,l/34*.5).sub(v1);at(v1,v2,34,d.h,'alev',null,false);ses.alev()}}
  d.m.G.position.copy(d.p);d.m.G.rotation.set(cl(-d.v.y*.03,-.5,.5),d.hd,cl(ang(Math.atan2(d.v.x,d.v.z)-d.hd),-.6,.6));d.m.flash(d.sars>.12?'#a03a1a':'#1c0802');d.m.update(dt,{fly:true,speed:Math.hypot(d.v.x,d.v.z),climb:d.v.y})}
 if(DU.some(d=>d.yok>0))DU=DU.filter(d=>d.yok<=0);karakorSur(dt,t)}

// ---------- Karakor ----------
const KB={k:'karakor',kb:1,tur:'karakor',ad:'Karakor',tip:'alev',lv:22,can:3400,max:3400,h:23,p:V(YER.karakor.x,YER.karakor.y,YER.karakor.z),ev:V(YER.karakor.x,0,YER.karakor.z),r:10,hd:2.6,m:null,uyan:false,uyu:0,faz:0,at:3,dal:8,gt:5,yok:0,don:0,sars:0,aci:0,kiz:true,boy:3};
function karakorSur(dt,t){const w=KB,g=gv(),d=w.p.distanceTo(P.p);w.uyu=g.tip==='son'||K.acik?1:0;const var_=g.tip==='karakor'||w.uyu||g.tip==='ocak';if(!w.m){if(d>500||!hazir('karakor'))return;giy(w)}
 w.m.G.visible=var_&&d<420;if(!var_)return;const gy=ground(w.ev.x,w.ev.z);
 if(w.uyu||g.tip==='ocak'){w.p.set(w.ev.x,gy,w.ev.z);w.m.G.position.copy(w.p);w.m.G.rotation.set(0,w.hd,0);w.m.nod=-1.05;if(d<300)w.m.update(dt*.45,{fly:false,speed:0,climb:0});return}
 if(!w.uyan){w.p.x=w.ev.x;w.p.z=w.ev.z;w.p.y=gy;w.m.nod=0;if(d<95&&w.can>1){w.uyan=true;w.at=3;w.dal=6;w.gt=6;w.m.jaw=2;ses.kukre(.45);yaz(w.faz?'Karakor seni bekliyordu':'Karakor uyandı',3);sac(w.p.clone().add(V(0,8,0)),'#ff6a24',120,24,1.6)}}
 if(d>190&&w.uyan){w.uyan=false;w.can=Math.max(w.can,w.max*[1,.66,.33][w.faz])}
 const oran=w.can/w.max,f=oran>.66?0:oran>.33?1:2;if(f>w.faz&&w.uyan){w.faz=f;w.m.jaw=2;w.at=2.6;ses.kukre(.4);yaz(f===1?'Karakor yere indi, gökten ateş yağıyor':'Karakor çıldırdı',3);if(f===1)for(let i=0;i<3;i++)kuzgunSal(w.ev.x+rnd(-20,20),gy+24,w.ev.z+rnd(-20,20),14,w.ev)}
 if(w.don>0){w.don-=dt;w.m.flash('#2a6a9a');return}w.sars=Math.max(0,w.sars-dt);
 let hy=0,tx=w.ev.x,tz=w.ev.z;if(w.uyan&&w.faz!==1){w.aci+=dt*(w.faz===2?.5:.34);tx+=Math.cos(w.aci)*24;tz+=Math.sin(w.aci)*24;hy=w.faz===2?11:16}
 const k=Math.min(1,dt*1.1);w.p.x+=(tx-w.p.x)*k;w.p.z+=(tz-w.p.z)*k;w.p.y+=(gy+hy+(hy?Math.sin(t)*2:0)-w.p.y)*k;if(w.uyan)w.hd+=ang(Math.atan2(P.p.x-w.p.x,P.p.z-w.p.z)-w.hd)*Math.min(1,dt*2.2);
 if(w.uyan){P.savas=5;w.at-=dt;w.dal-=dt;w.gt-=dt;if(w.at<.6)w.m.jaw=Math.max(w.m.jaw,.5);
  if(w.at<0){w.m.mouth(v1);v2.copy(P.p).add(V(0,2.2,0)).addScaledVector(P.v,d/36*.45).sub(v1).normalize();if(w.faz===2){w.sel=(w.sel||0)+1;yelpaze(v1.clone(),v2,3,.24,38,w.h*.75,'alev');w.at=w.sel%4?.42:2.6}else{yelpaze(v1.clone(),v2,w.faz?3:5,.19,36,w.h,'alev');w.at=w.faz?2.6:2.2}ses.alev()}
  if(w.dal<0){w.dal=w.faz===1?5:8.5;dalga(w.ev,w.h*.9,44);ses.kaya()}
  if(w.gt<0&&w.faz>0){w.gt=w.faz===1?2.6:3.8;for(let i=0;i<3;i++)dusur(P.p.x+(i?rnd(-15,15):P.v.x*.6),P.p.z+(i?rnd(-15,15):P.v.z*.6),1.7+i*.25,w.h*1.1,false)}}
 w.m.G.position.copy(w.p);if(w.sars)w.m.G.position.x+=Math.sin(t*90)*.25;w.m.G.rotation.set(0,w.hd,0);w.m.flash(w.sars>.15?'#6a1a08':'#000');w.m.update(dt*.7,{fly:hy>0,speed:hy?10:0,climb:hy?2:0})}


function yabani(w,dt,t){if(w.yok>0){w.yok-=dt;if(w.m)w.m.G.visible=false;if(w.yok<=0){w.can=w.max;w.kiz=false;w.ip=0;w.p.set(w.ev.x,ground(w.ev.x,w.ev.z)+(w.uc||0),w.ev.z)}return}if(!giy(w))return;const zc=zincirli(w);if(w.zin)w.zin.visible=zc;if(w.don>0){w.don-=dt;w.m.flash('#2a6a9a');if(Math.random()<dt*20)sac(w.p.clone().add(V(rnd(-3,3),rnd(0,5),rnd(-3,3))),'#bfeaff',1,1,.6);return}
 const d=w.p.distanceTo(P.p),de=Math.hypot(P.p.x-w.ev.x,P.p.z-w.ev.z);if(!w.kiz&&w.gor&&d<w.gor){w.kiz=true;w.m.jaw=1;ses.kukre(w.boss?.7:1);w.hazir=8}if(w.kiz&&(de>130)){w.kiz=false}
 if(!w.kiz&&w.can<w.max){w.hazir-=dt;if(w.hazir<0){w.can=Math.min(w.max,w.can+w.max*.05*dt);if(w.can>w.max*.5)w.ip=0}}
 const zy=w.can/w.max<=.5,bit=w.can<=1.5;let tx,tz,hz,uc=w.uc?(bit?0:zy?6:w.uc):0;w.aci+=dt*(w.kiz?.33:.2);
 if(bit){tx=w.p.x;tz=w.p.z;hz=0}else{const R=w.kiz?(w.uc?17:12):(w.uc?20:9);tx=w.ev.x+Math.cos(w.aci)*R;tz=w.ev.z+Math.sin(w.aci)*R;hz=w.uc?(w.kiz?11:9):(w.kiz?6:2.6);if(zy)hz*=.55}
 const dx=tx-w.p.x,dz=tz-w.p.z,l=Math.hypot(dx,dz)||1;let sp=Math.min(hz,l*1.5);w.p.x+=dx/l*sp*dt;w.p.z+=dz/l*sp*dt;const gy=ground(w.p.x,w.p.z);w.p.y+=((gy+uc+(uc?Math.sin(t*1.3+w.aci)*1.1:0))-w.p.y)*Math.min(1,dt*1.6);if(w.p.y<gy)w.p.y=gy;
 const bak=w.kiz?Math.atan2(P.p.x-w.p.x,P.p.z-w.p.z):Math.atan2(dx,dz);if(hz||w.kiz)w.hd+=ang(bak-w.hd)*Math.min(1,dt*2.6);
 w.at-=dt;if(w.kiz&&!bit&&d<70){if(w.at<.45&&!w.bas){w.bas=1;w.m.jaw=1.1}if(w.at<=0){w.bas=0;w.at=w.ara*rnd(.8,1.3)*(zy?1.5:1);w.m.mouth(v1);v2.copy(P.p).add(V(0,2.2,0)).addScaledVector(P.v,d/38*.55).sub(v1);if(w.boss)yelpaze(v1,v2,zc?5:3,.17,36,w.h,w.tip);else at(v1,v2,38,w.h,w.tip,null,false);ses.alev()}}
 if(w.boss&&w.kiz&&!bit&&d<90){w.dal-=dt;if(w.dal<0){w.dal=zc?6.5:9;w.m.jaw=1;ses.kaya();dalga(w.p,w.h*.9)}}
 w.sars=Math.max(0,w.sars-dt);const g=w.m.G;g.visible=d<250;w.m.golge(d<45);g.position.copy(w.p);if(w.sars)g.position.x+=Math.sin(t*90)*.2;g.rotation.set(0,w.hd,0);w.m.flash(w.sars>.12?'#7a2a1a':'#000');w.m.nod=bit?-1.1:0;w.m.update(dt,{fly:w.p.y-gy>1.2,speed:sp,climb:0})}


// ---------- yakalama ----------
let Y=null;
const yakin=()=>{let b=null,bd=19;for(const w of YB){if(w.yok>0||!w.m||w.can/w.max>.5||zincirli(w))continue;const d=w.p.distanceTo(P.p);if(d<bd){bd=d;b=w}}return b};
function yakalaBasla(){if(mod!=='oyun')return;const w=yakin();if(!w)return;tutun(w)}
function tutun(w){if(!w.kb&&K.ej.length>=YERSAY)return yaz('İn dolu. Önce bir ejderhayı serbest bırak');if(w.kb)K.ruh=2000;if(K.ruh<500)return yaz('Ruh gücün az. Biraz bekle ya da dövüş');
 birakHep();mod='yakala';for(const m of mer)sc.remove(m.s);mer.length=0;{const a=Math.atan2(P.p.x-w.p.x,P.p.z-w.p.z)||0,g=w.kb?34:26;P.p.x=w.p.x+Math.sin(a)*g;P.p.z=w.p.z+Math.cos(a)*g;P.p.y=Math.max(P.p.y,ground(P.p.x,P.p.z)+3);P.fly=true;P.v.set(0,0,0)}Y={w,x:.3,y:-.2,vx:0,vy:0,ev:.12,t:0,yon:rnd(0,6),yt:0,zor:Math.min(1.12,.64+w.lv*.02+w.can/w.max*.6),by:w.p.y};w.m.rider.visible=true;ben.rider.visible=false;w.m.jaw=1.6;ses.kukre();$('hud').hidden=true;$('yk').hidden=false;$('yad').textContent=w.kb?'Karakor yumurtayı duyuyor':`${TUR[w.tur].ad} Sv. ${w.lv}`;$('yevad').textContent=w.kb?'Öfkesi diniyor':'Evcilleşme'}
function yakala(dt,t){const w=Y.w;Y.t+=dt;Y.yt-=dt;if(Y.yt<=0){Y.yt=rnd(.7,1.5);Y.yon=rnd(0,6.28);w.m.jaw=.5;if(Math.random()<.5)ses.kanat()}
 const ix=cl((YN.r||tus('KeyD','ArrowRight'))-(YN.l||tus('KeyA','ArrowLeft')),-1,1),iy=cl((YN.d||tus('KeyS','ArrowDown'))-(YN.u||tus('KeyW','ArrowUp')),-1,1);
 const f=1.15*Y.zor*Math.min(1,.45+Y.t*.18);Y.vx+=(Math.cos(Y.yon)*f+Y.x*.7+ix*2.9)*dt;Y.vy+=(Math.sin(Y.yon)*f+Y.y*.7+iy*2.9)*dt;const s=Math.exp(-2.1*dt);Y.vx*=s;Y.vy*=s;Y.x+=Y.vx*dt;Y.y+=Y.vy*dt;let r=Math.hypot(Y.x,Y.y);if(r>1){Y.x/=r;Y.y/=r;Y.vx*=.2;Y.vy*=.2;r=1}
 const ic=r<.36,or=r<.66;Y.ev+=dt*(ic?.105:or?.042:-.05);K.ruh-=dt*(ic?60:or?80:140);
 $('sim').setAttribute('transform',`translate(${105+Y.x*82},${105+Y.y*82})`);$('yes').setAttribute('fill-opacity',ic?.5:.2);$('yev').style.width=cl(Y.ev,0,1)*100+'%';$('yruh').style.width=K.ruh/20+'%';
 const gy=ground(w.p.x,w.p.z);w.p.y+=(gy+(w.kb?9:5)+Math.sin(t*2.6)*3.2+r*2-w.p.y)*Math.min(1,dt*3);w.hd+=(Y.x*2.2+.5)*dt;w.m.G.position.copy(w.p);w.m.G.rotation.set(Y.y*.55+Math.sin(t*3)*.12,w.hd,-Y.x*.75);w.m.look=-Y.x*1.4;w.m.flash('#000');w.m.update(dt,{fly:true,speed:4,climb:2});
 if(Y.ev>=1)yakBit(true);else if(Y.ev<=0||K.ruh<=0)yakBit(false)}
function yakBit(ok){const w=Y.w;w.m.rider.visible=false;ben.rider.visible=true;w.m.look=0;mod='oyun';birakHep();$('hud').hidden=false;$('yk').hidden=true;K.ruh=Math.max(0,K.ruh);
 if(w.kb){if(ok){w.uyu=1;w.uyan=false;sac(w.p.clone().add(V(0,8,0)),'#ffb35a',120,20,1.8);for(const d of DU)yokEt(d);K.ruh=2000;P.can=P.st.can;gorevIleri()}else{w.can=w.max*.12;w.at=3;ses.kukre(.5);yaz('Karakor silkindi. Yorulana kadar dayan',3);K.ruh=2000}Y=null;return}
 if(ok){const oz=Object.keys(OZ)[Math.random()*5|0];K.ej.push({id:K.no++,tur:w.tur,lv:w.lv,xp:0,oz});if(!K.kit.includes(w.tur))K.kit.push(w.tur);w.yok=90;w.kop=false;w.m.G.visible=false;sac(w.p.clone().add(V(0,3,0)),TIP[w.tip].renk,90,16,1.4);yaz(`${w.ad} artık senin!`,3);K.ruh=2000;P.can=P.st.can;tecrube(60);if(gv().tur===w.tur)gorevIleri();else ses.zafer();kaydet()}
 else{w.can=Math.min(w.max*.5,w.can+w.max*.18);w.kiz=true;w.at=2.5;ses.dus();yaz(K.ruh<=0?'Ruh gücün bitti, ejderha seni attı':'Ejderha seni sırtından attı',2.6)}Y=null}


// ---------- oyuncu ----------
let kanatT=0;
function oyuncu(dt,t){const st=P.st,gx=cl(G.x+tus('KeyD','ArrowRight')-tus('KeyA','ArrowLeft'),-1,1),gy=cl(G.y+tus('KeyW','ArrowUp')-tus('KeyS','ArrowDown'),-1,1),yuk=G.yuk||tus('Space'),alc=G.alc||tus('ShiftLeft','ShiftRight');
 P.dash-=dt;P.dcd-=dt;P.ates-=dt;P.dok-=dt;P.son+=dt;P.gcd=Math.max(0,P.gcd-dt);P.zirh=Math.max(0,P.zirh-dt);P.golge=Math.max(0,P.golge-dt);P.guc=Math.min(100,P.guc+dt*(binek().oz==='nefes'?20:14));K.ruh=Math.min(2000,K.ruh+dt*70);if(P.son>7)P.can=Math.min(st.can,P.can+st.can*.05*dt);
 const zem=ground(P.p.x,P.p.z);if(yuk&&!P.fly){P.fly=true;P.v.y=9;ses.kanat()}
 let l=Math.hypot(gx,gy);const fx=Math.sin(kx),fz=Math.cos(kx);let mx=fx*gy-fz*gx,mz=fz*gy+fx*gx;if(l>1){mx/=l;mz/=l;l=1}const at_=P.dash>0;
 if(at_&&l<.15){mx=Math.sin(P.h);mz=Math.cos(P.h);l=1}const hz=(P.fly?st.hiz:12)*(at_?2.5:1);const k=Math.min(1,dt*(at_?14:P.fly?2.6:7));P.v.x+=(mx*hz-P.v.x)*k;P.v.z+=(mz*hz-P.v.z)*k;
 if(P.fly)P.v.y+=(((yuk?1:0)-(alc?1:0))*15-P.v.y)*Math.min(1,dt*3.5);else P.v.y=0;
 // dik yamaca yuruyerek cikilmaz
 if(!P.fly&&l>.1){const y2=height(P.p.x+mx*2.5,P.p.z+mz*2.5);if(y2-zem>3.4||y2<-.5)P.v.x=P.v.z=0}
 P.p.addScaledVector(P.v,dt);sinir(t);P.p.y=Math.min(P.p.y,125);
 const z2=ground(P.p.x,P.p.z),deniz=height(P.p.x,P.p.z)<.25;if(P.fly){const a=deniz?1.6:0;if(P.p.y<=z2+a){P.p.y=z2+a;if(!deniz&&alc){P.fly=false;ses.isabet();sac(P.p,'#c8b48a',10,6,.6)}else P.v.y=Math.max(P.v.y,0)}}else P.p.y+=(z2-P.p.y)*Math.min(1,dt*16);
 const hed=hedefBul(),ates=G.alev||tus('KeyF');let don=0;if(l>.12){const a=ang(Math.atan2(mx,mz)-P.h);don=a;P.h+=a*Math.min(1,dt*(P.fly?3.4:7))}else if(ates&&hed){const a=ang(Math.atan2(hed.p.x-P.p.x,hed.p.z-P.p.z)-P.h);P.h+=a*Math.min(1,dt*5)}
 ben.look=hed&&hed.kiz?cl(ang(Math.atan2(hed.p.x-P.p.x,hed.p.z-P.p.z)-P.h),-1,1):cl(don,-.6,.6);
 if(ates&&P.ates<=0){P.ates=.48;ben.jaw=.35;ben.mouth(v1);if(hed)v2.copy(hed.p).add(V(0,2.4,0)).sub(v1);else v2.set(Math.sin(P.h),P.fly?-.12:.02,Math.cos(P.h));const tip=TUR[binek().tur].tip;at(v1,v2,78,st.guc*(P.golge>0?1.7:1),tip,hed,true);sac(v1,TIP[tip].renk,5,5,.3);ses.alev()}
 $('bAlev').classList.toggle('soguk',P.ates>0);
 if(P.fly){kanatT-=dt;if(kanatT<0&&(yuk||l<.5||at_)){kanatT=.75;ses.kanat()}}
 const sp=Math.hypot(P.v.x,P.v.z);P.roll+=((P.fly?-cl(don,-1,1)*.75:0)-P.roll)*Math.min(1,dt*4);P.pitch+=((P.fly?cl(-P.v.y*.022,-.4,.4):cl(-(height(P.p.x+Math.sin(P.h)*2,P.p.z+Math.cos(P.h)*2)-height(P.p.x-Math.sin(P.h)*2,P.p.z-Math.cos(P.h)*2))/4,-.45,.45))-P.pitch)*Math.min(1,dt*4);
 ben.G.position.copy(P.p);if(P.fly)ben.G.position.y+=Math.sin(t*2)*.18;ben.G.rotation.set(P.pitch,P.h,P.roll);ben.flash(P.dok>.15?'#8a1a10':'#000');ben.update(dt,{fly:P.fly,speed:sp,climb:P.v.y,dash:at_});
 // kamera sakin sakin arkaya gecer
 surTim+=dt;const sav=hed&&hed.kiz&&hed.p.distanceTo(P.p)<82;P.kd=cl((P.kd||0)+(sav?dt*1.6:-dt*.8),0,1);if(sav&&ates&&surTim>.9)kx+=ang(Math.atan2(hed.p.x-P.p.x,hed.p.z-P.p.z)-kx)*Math.min(1,dt*2);else if(surTim>1.4&&l>.2)kx+=ang(P.h-kx)*Math.min(1,dt*(hed&&hed.kiz?.35:.95));
 olaylar(dt,t)}
// bolge sinirlari: acilmamis adalara ruzgar birakmaz
const uyar=(t,s)=>{if(t-(P.uy??-9)>6){P.uy=t;yaz(s)}};
function sinir(t){const it=(x,z,r,ic)=>{const l=Math.hypot(P.p.x-x,P.p.z-z)||1;if(ic?l<r:l>r){P.p.x=x+(P.p.x-x)*r/l;P.p.z=z+(P.p.z-z)*r/l;return true}};
 if(!acik('buz')&&!acik('kul')){if(it(0,CZ,400))uyar(t,'Rüzgâr çok sert, geri dön')}else{if(it(-110,-470,930))uyar(t,'Bundan ötesi açık deniz');if(!acik('kul')&&it(KUL.x,KUL.z,330,true))uyar(t,'Kül fırtınası geçit vermiyor');if(!acik('buz')&&it(BUZ.x,BUZ.z,330,true))uyar(t,'Buz fırtınası geçit vermiyor')}}
function olaylar(dt,t){const g=gv(),b=D.bolge;for(const k of['buz','kul'])if(b[k]>.6&&!K.git.includes(k)){K.git.push(k);kaydet();yaz(DUR[k].ad,3)}
 kipSec(P.savas>0?'savas':b.kul>.5?'kul':b.buz>.5?'buz':'sakin');P.savas=Math.max(0,P.savas-dt);
 if(g.tip==='halka'&&P.p.clone().add(V(0,2.4,0)).distanceTo(HL[K.n])<8.2){ses.halka(K.n);sac(HL[K.n],'#ffd34d',36,14,.9);say()}
 if(g.tip==='yazit')for(const q of kalan(YAZIT))if(Math.hypot(q.p.x-P.p.x,q.p.z-P.p.z)<14&&P.p.y-ground(q.p.x,q.p.z)<16){const L=g.oku[K.n];sac(yg(q.p),'#a8e4ff',50,9,1.1);ses.don();K.yap.push(q.i);K.n++;kaydet();gorevYaz();konus(L,()=>{if(K.n>=g.n)gorevIleri()});return}
 if(g.tip==='ocak'&&(G.alev||tus('KeyF')))for(const q of kalan(OCAK))if(Math.hypot(q.p.x-P.p.x,q.p.z-P.p.z)<17&&P.p.y-ground(q.p.x,q.p.z)<20){sac(yg(q.p,5),'#ff7a3c',70,12,1.2);ses.alev();yaz(['Yumurta kıpırdadı','Yumurtanın içinden bir ses geldi','Yumurta parlıyor, Karakor kükredi'][K.n],3);say(q.i);return}
 SN.forEach((q,i)=>{if(!q.m.visible)return;q.s.material.opacity=.45+Math.sin(t*3+i)*.2;if(q.p.distanceToSquared(P.p)<72){q.m.visible=q.s.visible=false;K.san.push(i);const n=10+K.san.length;for(const k in K.mal)K.mal[k]+=n;ses.halka(2);sac(q.p.clone().add(V(0,1.5,0)),'#ffd86a',50,9,1);yaz(`Sandık açıldı: her malzemeden ${n}`,2.6);tecrube(25);kaydet()}});
 // havada kul, kar ve kivilcim
 if(b.buz>.4&&Math.random()<dt*34*b.buz)sac(P.p.clone().add(V(rnd(-26,26),rnd(4,18),rnd(-26,26))),'#8fb4c8',1,1.6,2.6,1.2);if(b.kul>.4&&Math.random()<dt*34*b.kul)sac(P.p.clone().add(V(rnd(-26,26),rnd(-4,14),rnd(-26,26))),Math.random()<.6?'#ff6a24':'#5a3a34',1,1.8,2.4,-.8)}


const kp=V(0,0,0),kh=V(0,0,0);let ilk=true;
function kamera(dt,t){let h,u,yy,yaw,pit;if(mod==='giris'){yaw=t*.09+2.4;pit=.12;u=19;h=v1.copy(P.p).add(V(0,4,0))}
 else if(Y){yaw=t*.25;pit=.16;u=(cam.aspect<1?21:17)*(Y.w.kb?1.9:1);h=v1.copy(Y.w.p);h.y+=cam.aspect<1?.2:2.2;if(cam.aspect>=1){h.x-=Math.cos(yaw)*4.2;h.z+=Math.sin(yaw)*4.2}}
 else if(mod==='konus'){yaw=kx+Math.sin(t*.12)*.25;pit=.16;u=13;h=v1.copy(P.p).add(V(0,3.4,0))}
 else{yaw=kx;pit=ky;const d=ss(0,1,P.kd||0),yn=cam.aspect<1?0:-6.2*d;u=(P.fly?17.5:15)+(P.dash>0?3:0)+d*5.5;h=v1.copy(P.p).add(V(Math.cos(yaw)*yn,(cam.aspect<1?3.2:4.2)+d*(cam.aspect<1?6.5:3.2),-Math.sin(yaw)*yn))}
 v2.set(h.x-Math.sin(yaw)*Math.cos(pit)*u,h.y+Math.sin(pit)*u,h.z-Math.cos(yaw)*Math.cos(pit)*u);const g=ground(v2.x,v2.z)+1.4;if(v2.y<g)v2.y=g;for(const f of[.35,.6,.85]){const n=ground(h.x+(v2.x-h.x)*f,h.z+(v2.z-h.z)*f)+1.6,q=h.y+(n-h.y)/f;if(q>v2.y)v2.y=Math.min(q,v2.y+16)}const k=ilk?1:Math.min(1,dt*8);ilk=false;kp.lerp(v2,k);kh.lerp(h,ilk?1:Math.min(1,dt*12));if(kp.y<ground(kp.x,kp.z)+1)kp.y=ground(kp.x,kp.z)+1;cam.position.copy(kp);cam.lookAt(kh)}


const hc=$('hc').getContext('2d');let hudT=0,listT=0;
function arayuz(dt,t){$('can').style.width=P.can/P.st.can*100+'%';$('guc').style.width=P.guc+'%';
 const w=hedefBul();const gs=w&&(w.kiz||w.p.distanceTo(P.p)<45);$('hedef').hidden=!gs;if(gs){const c=carpan(TUR[binek().tur].tip,w.tip);$('had').textContent=w.ad+(w.lv?` Sv. ${w.lv}`:'');$('hcan').style.width=w.can/w.max*100+'%';$('hcan').nextElementSibling.hidden=!!w.k;$('htip').textContent=zincirli(w)?'Zincirli: canını yarıya indir':`${TIP[w.tip].ad} tipi${c>1?', saldırın etkili':c<1?', saldırın zayıf':''}`;$('htip').style.color=TIP[w.tip].renk}
 $('bGuc').style.setProperty('--d',P.gcd/P.gmax*360+'deg');$('bGuc').classList.toggle('soguk',P.gcd>0);
 $('bYak').hidden=!yakin();
 const gp=hedefYer();isin.visible=!!gp;const ok=$('ok');if(gp){isin.position.set(gp.x,gp.y+70,gp.z);isin.visible=K.g>0&&P.p.distanceTo(gp)>40;const e=ekran(v2.copy(gp).add(V(0,K.g?6:0,0)));const W=innerWidth,H=innerHeight,m=46;if(e.on&&e.x>m&&e.x<W-m&&e.y>m&&e.y<H-m)ok.style.display='none';else{let dx=e.x-W/2,dy=e.y-H/2;if(!e.on){dx=-dx;dy=Math.abs(dy)}const s=Math.min((W/2-m)/Math.abs(dx||1),(H/2-m)/Math.abs(dy||1));ok.style.display='';ok.style.transform=`translate(${W/2+dx*s}px,${H/2+dy*s}px) rotate(${Math.atan2(dy,dx)+Math.PI/2}rad)`}}else ok.style.display='none';
 hudT-=dt;if(hudT<0){hudT=.12;$('gmes').textContent=(gp?`Uzaklık: ${Math.round(P.p.distanceTo(gp))} m. `:'')+(gv().ip||'');const S=184,q=.29*S/184;hc.save();hc.fillStyle='#186287';hc.fillRect(0,0,S,S);hc.translate(S/2,S/2);hc.rotate(kx+Math.PI);const sc_=.62;hc.scale(sc_,sc_);const b=HARITA.s;hc.drawImage(D.map,HARITA.x-P.p.x,HARITA.z-P.p.z,b,b);const nk=(x,z,c,r)=>{let X=x-P.p.x,Z=z-P.p.z;const l=Math.hypot(X,Z),mx=(S/2-12)/sc_;if(l>mx){X*=mx/l;Z*=mx/l}hc.beginPath();hc.arc(X,Z,r/sc_,0,7);hc.fillStyle=c;hc.fill();hc.lineWidth=2/sc_;hc.strokeStyle='#222';hc.stroke()};nk(IN.x,IN.z,'#fff',6);for(const y of YB)if(y.yok<=0&&Math.hypot(y.p.x-P.p.x,y.p.z-P.p.z)<320)nk(y.p.x,y.p.z,TIP[y.tip].renk,6);for(const d of DU)if(d.yok<=0)nk(d.p.x,d.p.z,'#ff4a2a',4);SN.forEach(q=>{if(q.m.visible&&q.p.distanceTo(P.p)<130)nk(q.p.x,q.p.z,'#ffe9a8',4)});if(gp)nk(gp.x,gp.z,'#ffd34d',8);hc.restore();hc.save();hc.translate(S/2,S/2);hc.rotate(-(P.h-kx));hc.beginPath();hc.moveTo(0,-13);hc.lineTo(9,10);hc.lineTo(0,5);hc.lineTo(-9,10);hc.closePath();hc.fillStyle='#fff';hc.fill();hc.strokeStyle='#222';hc.lineWidth=2;hc.stroke();hc.restore()}}


// ---------- dongu ----------
let t=0,son=0,kare=0,sure=0,kayT=5;
function adim(dt){t+=dt;
 if(mod==='oyun'){oyuncu(dt,t);yavru(dt,t)}
 else if(ben&&mod!=='menu'&&mod!=='yakala'||mod==='yakala'){ben.G.position.copy(P.p);ben.update(dt,{fly:P.fly,speed:0,climb:0})}
 if(mod==='yakala')yakala(dt,t);if(mod==='oyun'||mod==='giris'){for(const w of YB)yabani(w,dt,t);if(mod==='oyun')dusmanlar(dt,t);mermiler(dt)}
 if(mod!=='menu'){parcacik(dt);kamera(dt,t)}else{listT-=dt;if(listT<0&&!$('in').hidden){listT=1;if(K.ej.some(e=>e.is)||K.yum)listele()}}
 if(mod==='oyun')arayuz(dt,t);hms.forEach(m=>m.rotation.z+=dt*.3);kayT-=dt;if(kayT<0){kayT=8;if(mod==='oyun')kaydet()}
 D.tick(t,Y?Y.w.p:P.p)}
function dongu(n){requestAnimationFrame(dongu);const g=(n-son)/1000;son=n;if(document.hidden)return;adim(Math.min(g,.05));ren.render(sc,cam);
 // yavas telefonda cozunurlugu dusur
 if(g<.5){sure+=g;kare++}if(sure>2.5){const f=kare/sure;if(f<34&&dpr>.75&&mod!=='menu'){dpr=Math.max(.75,dpr*.84);boyut()}else if(f<22&&D.L.shadow.mapSize.x>512){D.L.shadow.mapSize.set(512,512);D.L.shadow.map?.dispose();D.L.shadow.map=null}sure=kare=0}}
const DEMOK=()=>({...YENI(),g:7,soz:7,acik:1,git:['buz','kul'],kit:Object.keys(TUR),ej:Object.keys(TUR).map((tur,i)=>({id:i+1,tur,lv:14,xp:0,oz:Object.keys(OZ)[i%5]})),no:20,mal:{odun:60,cevher:60,et:60}});
sifirla();P.p.y=ground(P.p.x,P.p.z);
$('basla').disabled=false;$('basla').textContent=K.g||K.n?'Devam et':'Oyna';
$('demo').disabled=false;$('demo').onclick=async()=>{KEY=DEMO;K=oku(DEMO)||DEMOK();$('demo').textContent='Ejderhalar geliyor';await Promise.all([...new Set(K.ej.map(e=>e.tur))].slice(0,3).concat(binek().tur).map(iste));sifirla();$('basla').onclick()};
$('basla').onclick=()=>{sesBasla();$('giris').hidden=true;$('hud').hidden=false;mod='oyun';ilk=true;ses.kanat();if(K.soz<K.g)gorevBasla();else yaz(gv().t,4);arkaplan()};
document.addEventListener('gesturestart',e=>e.preventDefault());
window.__oyun={get K(){return K},yv,get ben(){return ben},P,YB,get DU(){return DU},KB,HL,YN,G,SN,GOREV,OCAK,YAZIT,get Y(){return Y},get mod(){return mod},adim,ciz:()=>ren.render(sc,cam),kam:v=>kx=v,ren,sc,cam,D,hazir,hedefYer,yuz,TUR,kapatKonus(){while(mod==='konus'){if(!$('bolum').hidden)$('bdev').onclick();else $('kgec').onclick({stopPropagation(){}})}}};
requestAnimationFrame(n=>{son=n;dongu(n)});
