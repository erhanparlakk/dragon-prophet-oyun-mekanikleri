import {THREE,V,ss} from './lib.js';
import {TIP,TUR,RENK,makeDragon,yukle} from './ejderha.js';
import {build,height,ground,IN,YER,CZ} from './dunya.js';
import {ses,basla as sesBasla,sustur,duraklat} from './ses.js';
const $=i=>document.getElementById(i),cl=(x,a,b)=>Math.min(b,Math.max(a,x)),rnd=(a,b)=>a+Math.random()*(b-a);
const ang=a=>{a=(a+Math.PI)%(2*Math.PI);return a<0?a+Math.PI:a-Math.PI};
await new Promise(r=>setTimeout(r,60)); // once giris yazisi gorunsun

try{await yukle(p=>{$('basla').textContent=`Ejderhalar geliyor %${Math.round(p*100)}`})}catch(e){$('basla').textContent='Ejderhalar yüklenemedi, sayfayı yenile';throw e}
// ---------- cizim ----------
const ren=new THREE.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});ren.toneMapping=THREE.ACESFilmicToneMapping;ren.shadowMap.enabled=true;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,1,.3,1700);
let dpr=Math.min(devicePixelRatio||1,1.75);
const D=build(sc,ren);
// tur resimleri
const resim={};{ren.setPixelRatio(1);ren.setSize(240,240,false);const s2=new THREE.Scene();s2.environment=sc.environment;s2.background=new THREE.Color('#8fb6c8');const l=new THREE.DirectionalLight('#fff0d8',3);l.position.set(3,5,6);s2.add(l,new THREE.HemisphereLight('#dff','#776',1.5));const c2=new THREE.PerspectiveCamera(32,1,.1,60);
 const cek=(k,rk)=>{const m=makeDragon(k,rk);m.U.uFold.value=1;s2.add(m.G);m.G.rotation.y=.75;c2.position.set(.9,4.7,12);c2.lookAt(1.9,3.3,1.4);ren.render(s2,c2);const u=$('c').toDataURL('image/jpeg',.82);s2.remove(m.G);return u};for(const k in TUR)for(const rk of['',...Object.keys(RENK)])resim[k+rk]=cek(k,rk)}
function boyut(){ren.setPixelRatio(dpr);ren.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?68:52;cam.updateProjectionMatrix()}addEventListener('resize',boyut);boyut();

// ---------- kayit ----------
let KEY='kanat-ve-kor-1';const DEMO='kanat-ve-kor-demo-1',yetiskin=e=>e.lv>=3,boyu=e=>e.dog?Math.min(1,.42+.17*e.lv):1,OZ={cevik:'Çevik: +%12 hız',guclu:'Güçlü: +%15 hasar',dayanikli:'Dayanıklı: +%20 can',nefes:'Derin nefes: uçuş gücü hızlı dolar',toplayici:'Toplayıcı: +%50 malzeme'};
const YENI=()=>({g:0,h:0,ej:[{id:1,tur:'alaz',lv:5,oz:'nefes'}],bin:1,mal:{odun:0,cevher:0,et:0},no:2,ses:1,ruh:2000});
let K=YENI();try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&Array.isArray(s.ej)&&s.ej.length&&s.ej.every(e=>TUR[e.tur]))K={...K,...s}}catch(e){}
const kaydet=()=>{try{localStorage.setItem(KEY,JSON.stringify(K))}catch(e){}};
const binek=()=>K.ej.find(e=>e.id===K.bin)||K.ej[0];
const stat=e=>{const t=TUR[e.tur],k=1+.09*(e.lv-1);return{can:Math.round(t.can*k*(e.oz==='dayanikli'?1.2:1)),guc:t.guc*k*(e.oz==='guclu'?1.15:1),hiz:t.hiz*(e.oz==='cevik'?1.12:1)}};
const carpan=(a,b)=>TIP[a].yener===b?1.5:TIP[b].yener===a?.7:1;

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
let ben=null;function modelTak(tam=true){const e=binek();if(ben)sc.remove(ben.G);ben=makeDragon(e.tur,e.rk);ben.G.scale.setScalar(boyu(e));ben.rider.visible=true;sc.add(ben.G);P.st=stat(e);if(tam)P.can=P.st.can;P.can=Math.min(P.can,P.st.can);$('yuz').src=resim[e.tur+(e.rk||'')];$('ad').textContent=`${TUR[e.tur].ad} Sv. ${e.lv}`}
const YB=[{tur:'yosun',lv:5,can:230,h:10,ara:2.1,gor:0},{tur:'firtina',lv:8,can:350,h:14,ara:1.8,gor:0,uc:15},{tur:'gece',lv:11,can:480,h:18,ara:1.5,gor:46,uc:13}].map(o=>{const y=YER[o.tur],m=makeDragon(o.tur);sc.add(m.G);return{...o,m,ev:V(y.x,0,y.z),p:V(y.x,0,y.z),hd:0,max:o.can,kiz:false,at:2,sars:0,aci:rnd(0,6),yok:0,bas:0,roll:0,hazir:0}});
for(const w of YB)w.p.y=ground(w.p.x,w.p.z)+(w.uc||0);

// en genc yavru pesinden ucar
const yv={m:null,e:null,p:V(0,0,0),v:V(0,0,0),h:0};
function yavruTak(){const e=[...K.ej].reverse().find(e=>e.dog&&!yetiskin(e)&&e.id!==K.bin);if(yv.m)sc.remove(yv.m.G);yv.m=null;yv.e=e;if(!e)return;yv.m=makeDragon(e.tur,e.rk);yv.m.G.scale.setScalar(boyu(e)*.62);sc.add(yv.m.G);yv.p.copy(P.p).add(V(Math.cos(P.h)*7,1,-Math.sin(P.h)*7));yv.h=P.h}
function yavru(dt,t){if(!yv.m)return;const yan=V(Math.cos(P.h)*7.5,P.fly?1.2:0,-Math.sin(P.h)*7.5).add(P.p);yan.x-=Math.sin(P.h)*1.5;yan.z-=Math.cos(P.h)*1.5;yan.y+=P.fly?Math.sin(t*1.7)*1.3:0;const d=yan.clone().sub(yv.p),l=d.length();if(l>140)yv.p.copy(yan);yv.v.lerp(d.multiplyScalar(Math.min(2.2,44/(l||1))),Math.min(1,dt*3));yv.p.addScaledVector(yv.v,dt);const g=ground(yv.p.x,yv.p.z);if(yv.p.y<g)yv.p.y=g;const uc=yv.p.y-g>1.3||l>16,sp=Math.hypot(yv.v.x,yv.v.z);if(!uc)yv.p.y+=(g-yv.p.y)*Math.min(1,dt*5);yv.h+=ang((sp>1.5?Math.atan2(yv.v.x,yv.v.z):P.h)-yv.h)*Math.min(1,dt*5);yv.m.G.position.copy(yv.p);yv.m.G.rotation.set(0,yv.h,0);if(Math.random()<dt*.12)yv.m.jaw=.6;yv.m.update(dt,{fly:uc,speed:sp,climb:uc?2:0})}

// halkalar
const HL=[[-15,30,40],[45,36,-5],[98,44,-60],[40,62,-150],[-60,52,-125]].map(a=>V(a[0],Math.max(a[1],height(a[0],a[2])+13),a[2]));
const hm=new THREE.MeshStandardMaterial({color:'#ffe08a',emissive:'#ffb52e',emissiveIntensity:1.5});const hms=HL.map((p,i)=>{const m=new THREE.Mesh(new THREE.TorusGeometry(7.5,.5,10,44),hm);m.position.copy(p);const n=HL[i-1]||V(IN.x,20,IN.z+8);m.lookAt(n.x,p.y,n.z);sc.add(m);return m});
// hedef isini
const isin=new THREE.Mesh(new THREE.CylinderGeometry(1.6,1.6,160,16,1,true),new THREE.MeshBasicMaterial({color:'#ffd34d',transparent:true,opacity:.2,side:2,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));sc.add(isin);

const GOREV=[
 {t:()=>`Işık halkalarından geç (${K.h}/5)`,p:()=>HL[Math.min(K.h,4)],ip:'Yüksel düğmesini basılı tut, sol çubukla uç.'},
 {t:()=>'Çayırdaki Yosunboynuz\'u yakala',p:()=>YB[0].p,tur:'yosun',ip:'Canını yarıya indir, yaklaş ve Yakala\'ya bas.'},
 {t:()=>'İni aç, bir ejderhayı malzeme toplamaya gönder',p:()=>null,ip:'İn düğmesi sağ altta.'},
 {t:()=>'Kayalıktaki Fırtına Taçlı\'yı yakala',p:()=>YB[1].p,tur:'firtina',ip:'Doğa ejderhası Fırtına\'ya fazla hasar verir.'},
 {t:()=>'Karanlık adadaki Gecepençe\'yi yakala',p:()=>YB[2].p,tur:'gece',ip:'Seni görünce saldırır. Atıl düğmesiyle kaç.'},
 {t:()=>'İki ejderhanı çiftleştir',p:()=>null,ip:'İn düğmesine bas, Çiftleştir\'i seç, yumurtayı bekle.'},
 {t:()=>'Bölüm tamam. Adada serbestçe uç',p:()=>null}];
function gorevYaz(){const g=GOREV[K.g];$('gtxt').textContent=g.t();hms.forEach((m,i)=>m.visible=K.g===0&&i>=K.h&&i<K.h+2);hms.forEach((m,i)=>m.scale.setScalar(i===K.h?1:.7))}
function gorevIleri(){K.g++;kaydet();gorevYaz();ses.zafer();if(K.g===6){$('sonT').textContent=`${K.ej.length} ejderhan var. Yavrunu güçlendir, Sv. 3 olunca sırtına bin. Farklı türleri çiftleştirip yeni renkler de deneyebilirsin.`;const bekle=()=>mod==='oyun'?ac('son'):setTimeout(bekle,700);setTimeout(bekle,2600)}else{const g=GOREV[K.g];setTimeout(()=>yaz(g.t(),4),2300)}}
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
bas($('bAlev'),v=>G.alev=v);bas($('bYuk'),v=>G.yuk=v);bas($('bAlc'),v=>G.alc=v);bas($('bAtil'),v=>v&&atil());$('bIn').onclick=()=>ac('in');$('bYak').onclick=()=>yakalaBasla();$('ayar').onclick=()=>ac('dur');
const YN={u:0,d:0,l:0,r:0};document.querySelectorAll('#yon button').forEach(b=>bas(b,v=>YN[b.dataset.y]=v));
addEventListener('keydown',e=>{if(e.repeat)return;T[e.code]=1;if(e.code==='Space')e.preventDefault();if(mod==='oyun'){if(e.code==='KeyE')atil();if(e.code==='KeyC')yakalaBasla();if(e.code==='KeyI')ac('in')}if(e.code==='Escape'){if(mod==='oyun')ac('dur');else if(mod==='menu')kapat()}});addEventListener('keyup',e=>T[e.code]=0);
const birakHep=()=>{for(const k in T)T[k]=0;Object.assign(G,{x:0,y:0,yuk:0,alc:0,alev:0});for(const k in YN)YN[k]=0;js=cd=null;cn.style.transform='';cb.style.cssText='';document.querySelectorAll('.on').forEach(x=>x.classList.remove('on'))};
addEventListener('contextmenu',e=>e.preventDefault());addEventListener('blur',birakHep);document.addEventListener('visibilitychange',()=>{birakHep();duraklat(document.hidden);if(document.hidden)kaydet()});
const tus=(...k)=>k.some(x=>T[x])?1:0;

// ---------- menuler ----------
let mod='giris';const EK=['in','dur','son'];
let cift=null;function ac(w){if(mod!=='oyun')return;cift=null;birakHep();mod='menu';ses.tik();for(const k of EK)$(k).hidden=k!==w;if(w==='in')listele();$('dSil').textContent='Baştan başla'}
function kapat(){for(const k of EK)$(k).hidden=true;mod='oyun';ses.tik()}
$('inKap').onclick=$('dDev').onclick=$('sDev').onclick=kapat;
$('dSes').onclick=()=>{K.ses=K.ses?0:1;sustur(!K.ses);$('dSes').textContent=K.ses?'Sesi kapat':'Sesi aç';kaydet()};
$('dSil').onclick=()=>{if($('dSil').textContent!=='Emin misin? Kayıt silinir')return $('dSil').textContent='Emin misin? Kayıt silinir';const s=K.ses;K={...(KEY===DEMO?DEMOK():YENI()),ses:s};kaydet();yavruTak();for(const w of YB){w.can=w.max;w.yok=0;w.kiz=false;w.m.G.visible=true;w.p.set(w.ev.x,ground(w.ev.x,w.ev.z)+(w.uc||0),w.ev.z)}yuvayaDon();modelTak();gorevYaz();kapat()};
const MAL={odun:'Odun',cevher:'Cevher',et:'Et'},SURE=60;let silId=0;
const bedel=e=>8+e.lv;
const YUM=()=>KEY===DEMO?20:60,ET=6;
function yumurtaYaz(){if(K.yum){const k=(K.yum.bit-Date.now())/1000;return`<div class="yum"><i class="yumurta${k<=0?' hazir':''}" style="--r:${TIP[TUR[K.yum.c.tur].tip].renk}"></i><div><b>${k>0?'Yumurta kuluçkada':'Yumurta çatlıyor'}</b><small>${K.yum.ad}</small><div class="bar"><i style="width:${cl(100-k/YUM()*100,0,100)}%"></i></div></div><button class="ana" data-y="kir" ${k>0?'disabled':''}>${k>0?Math.ceil(k)+' sn':'Kabuğu kır'}</button></div>`}
 if(cift)return`<div class="yum"><div><b>${cift.length?'Şimdi ikinci ejderhayı seç':'Birinci ejderhayı seç'}</b><small>Yavru türünü ve özelliğini anne ya da babasından alır. Tipler farklıysa rengi diğerine çeker.</small></div><button data-y="vaz">Vazgeç</button></div>`;
 const az=K.ej.filter(yetiskin).length<2,dolu=K.ej.length>=6;return`<div class="yum"><div><b>Çiftleştirme</b><small>${az?'İki yetişkin ejderha gerekir (en az Sv. 3).':dolu?'İn dolu. Yavruya yer aç.':K.mal.et<ET?`Kuluçka için ${ET} et gerekir. Bir ejderhayı et toplamaya gönder.`:`İki ejderha seç. ${ET} et ve ${YUM()} saniye sürer.`}</small></div><button class="ana" data-y="sec" ${az||dolu||K.mal.et<ET?'disabled':''}>Çiftleştir</button></div>`}
function ciftle(a,b){const m=Math.random()<.5,x=m?a:b,y=m?b:a,tx=TUR[x.tur].tip,ty=TUR[y.tur].tip;K.mal.et-=ET;
 const rk=Math.random()<.08?'altin':tx!==ty?ty:(Math.random()<.5?x.rk:y.rk);const oz=Math.random()<.1?Object.keys(OZ)[Math.random()*5|0]:Math.random()<.5?x.oz:y.oz;
 K.yum={bit:Date.now()+YUM()*1000,ad:`${TUR[a.tur].ad} ve ${TUR[b.tur].ad} yavrusu`,c:{tur:x.tur,lv:1,oz,rk,dog:1}};cift=null;document.querySelector('#in .kutu').scrollTop=0;ses.halka();kaydet()}
$('liste').addEventListener('click',ev=>{const b=ev.target.closest('button[data-y]');if(!b||b.disabled)return;ses.tik();const y=b.dataset.y;
 if(y==='sec')cift=[];if(y==='vaz')cift=null;if(y.startsWith('e')){const e=K.ej.find(x=>x.id==y.slice(1));if(cift&&e&&!cift.includes(e)){cift.push(e);if(cift.length===2)ciftle(...cift)}}
 if(y==='kir'&&K.yum&&K.yum.bit<=Date.now()&&K.ej.length<6){const c={id:K.no++,...K.yum.c};K.ej.push(c);K.yum=null;ses.zafer();yavruTak();kaydet();kapat();sac(yv.p.clone().add(V(0,1.5,0)),TIP[TUR[c.tur].tip].renk,70,9,1.2);yaz(`${c.rk?RENK[c.rk].ad+' renkli ':''}${TUR[c.tur].ad} yavrusu doğdu!`,4);if(K.g===5)gorevIleri();return}
 listele()});
function listele(){$('malz').textContent=Object.entries(MAL).map(([k,a])=>`${a} ${K.mal[k]}`).join(',  ');
 $('liste').innerHTML=yumurtaYaz()+K.ej.map(e=>{const t=TUR[e.tur],s=stat(e),b=e.id===K.bin,kal=e.is?(e.is.bit-Date.now())/1000:0,n=bedel(e),ye=Object.values(K.mal).every(v=>v>=n);
  return`<div class="ej${b?' bin':''}"><img src="${resim[e.tur+(e.rk||'')]}" alt=""><div><b>${t.ad}</b> Sv. ${e.lv}${yetiskin(e)?'':', yavru'}<small style="color:${TIP[t.tip].renk}">${TIP[t.tip].ad}, ${TIP[TIP[t.tip].yener].ad} tipine güçlü</small><small>Can ${s.can}, hasar ${s.guc.toFixed(0)}, hız ${s.hiz.toFixed(0)}</small><small>${OZ[e.oz]}${e.rk?`. Renk: ${RENK[e.rk].ad}`:''}</small></div>`+(cift?`<div class="d"><button class="ana" data-y="e${e.id}" ${cift.includes(e)||!yetiskin(e)?'disabled':''}>${cift.includes(e)?'Seçildi':yetiskin(e)?'Seç':'Büyümesi gerek (Sv. 3)'}</button></div></div>`:(e.is?`<div class="bar"><i style="width:${cl(100-kal/SURE*100,0,100)}%"></i></div>`:'')+`<div class="d">`+(e.is?(kal>0?`<button disabled>${MAL[e.is.ne]} topluyor: ${Math.ceil(kal)} sn</button>`:`<button class="ana" data-a="al" data-i="${e.id}">${MAL[e.is.ne]} al</button>`):(b?`<button disabled>Üstündesin</button>`:`<button data-a="bin" data-i="${e.id}" ${yetiskin(e)?'':'disabled'}>${yetiskin(e)?'Bin':'Sv. 3 olunca binilir'}</button>`+Object.entries(MAL).map(([k,a])=>`<button data-a="is" data-n="${k}" data-i="${e.id}">${a}</button>`).join('')))+`<button data-a="guc" data-i="${e.id}" ${ye?'':'disabled'}>Güçlendir (${n}'er malzeme)</button>`+(!b&&!e.is&&K.ej.length>1?`<button data-a="sil" data-i="${e.id}">${silId===e.id?'Emin misin?':'Serbest bırak'}</button>`:'')+`</div></div>`)}).join('')+(K.ej.length<2?'<p>Yeni ejderha yakalayınca buradan malzeme toplamaya gönderebilirsin. Bindiğin ejderha göreve gidemez.</p>':'')}
$('liste').addEventListener('click',ev=>{const b=ev.target.closest('button[data-a]');if(!b)return;const e=K.ej.find(x=>x.id==b.dataset.i),a=b.dataset.a;if(!e)return;ses.tik();if(a!=='sil')silId=0;
 if(a==='bin'){K.bin=e.id;modelTak(false);yavruTak();P.can=P.st.can*Math.max(.3,P.can/P.st.can)}
 if(a==='is'){e.is={ne:b.dataset.n,bit:Date.now()+SURE*1000};if(K.g===2){gorevIleri()}}
 if(a==='al'){const n=Math.round((12+e.lv)*(e.oz==='toplayici'?1.5:1));K.mal[e.is.ne]+=n;delete e.is;ses.halka()}
 if(a==='guc'){const n=bedel(e);if(Object.values(K.mal).every(v=>v>=n)){for(const k in K.mal)K.mal[k]-=n;e.lv++;ses.zafer();if(e.id===K.bin)modelTak();yavruTak()}}
 if(a==='sil'){if(silId===e.id){K.ej=K.ej.filter(x=>x!==e);silId=0;yavruTak()}else silId=e.id}
 kaydet();listele()});

// ---------- dovus ----------
function atil(){if(mod!=='oyun'||P.dcd>0||P.guc<22)return;P.dash=.42;P.dcd=.8;P.guc-=22;ses.atil();if(!P.fly&&!G.x&&!G.y)P.v.y=6}
function hedefBul(){let b=null,bd=85;for(const w of YB){if(w.yok>0)continue;const d=w.p.distanceTo(P.p);if(d<bd){bd=d;b=w}}return b}
function vur(w,h,tip){const c=carpan(tip,TUR[w.tur].tip),n=h*c*rnd(.9,1.1);w.can=Math.max(1,w.can-n);w.kiz=true;w.sars=.25;w.hazir=8;ses.isabet();rakam(w.p.clone().add(V(0,5,0)),Math.round(n)+(c>1?' Etkili!':c<1?' Zayıf':''),c>1?'#ffe14a':'#fff');K.ruh=Math.min(2000,K.ruh+25);if(w.can/w.max<=.5&&!w.ip){w.ip=1;yaz('Yorgun düştü. Yaklaş ve Yakala\'ya bas',3)}}
function hasarAl(h,tip){if(P.dash>0||P.dok>0||mod!=='oyun')return;const n=h*carpan(tip,TUR[binek().tur].tip);P.can-=n;P.son=0;P.dok=.35;ses.hasar();rakam(P.p.clone().add(V(0,4,0)),'-'+Math.round(n),'#ff8a7a');if(P.can<=0){ses.dus();yaz('Ejderhan yoruldu. İne döndün',3);for(const w of YB){w.kiz=false;w.can=Math.max(w.can,w.max*.7);w.ip=0}yuvayaDon()}}
function yuvayaDon(){P.p.set(IN.x,ground(IN.x,IN.z+8),IN.z+8);P.v.set(0,0,0);P.fly=false;P.h=kx=Math.PI;P.can=P.st?.can||100;P.guc=100;for(const m of mer)sc.remove(m.s);mer.length=0}
const v1=V(0,0,0),v2=V(0,0,0);
function mermiler(dt){for(let i=mer.length-1;i>=0;i--){const m=mer[i];m.t-=dt;if(m.dost&&m.hedef&&m.hedef.yok<=0){v1.copy(m.hedef.p);v1.y+=2.4;v1.sub(m.p).normalize().multiplyScalar(m.v.length());m.v.lerp(v1,Math.min(1,dt*7))}
  m.p.addScaledVector(m.v,dt);m.s.position.copy(m.p);if(Math.random()<dt*50)sac(m.p,TIP[m.tip].renk,1,1.5,.4);let bit=m.t<=0||m.p.y<ground(m.p.x,m.p.z);
  if(m.dost){for(const w of YB)if(w.yok<=0&&v1.copy(w.p).add(V(0,2.4,0)).distanceTo(m.p)<4.6){vur(w,m.h,m.tip);bit=true;break}}
  else if(v1.copy(P.p).add(V(0,2.4,0)).distanceTo(m.p)<2.9){hasarAl(m.h,m.tip);bit=true}
  if(bit){sac(m.p,TIP[m.tip].renk,14,9,.55);sc.remove(m.s);m.s.material.dispose();mer.splice(i,1)}}}

function yabani(w,dt,t){if(w.yok>0){w.yok-=dt;if(w.yok<=0){w.can=w.max;w.kiz=false;w.ip=0;w.lv+=1;w.p.set(w.ev.x,ground(w.ev.x,w.ev.z)+(w.uc||0),w.ev.z);w.m.G.visible=true}return}
 const d=w.p.distanceTo(P.p),de=Math.hypot(P.p.x-w.ev.x,P.p.z-w.ev.z);if(!w.kiz&&w.gor&&d<w.gor){w.kiz=true;w.m.jaw=1;ses.kukre();w.hazir=8}if(w.kiz&&(de>130)){w.kiz=false}
 if(!w.kiz&&w.can<w.max){w.hazir-=dt;if(w.hazir<0){w.can=Math.min(w.max,w.can+w.max*.05*dt);if(w.can>w.max*.5)w.ip=0}}
 const zy=w.can/w.max<=.5,bit=w.can<=1.5;let tx,tz,hz,uc=w.uc?(bit?0:zy?6:w.uc):0;w.aci+=dt*(w.kiz?.33:.2);
 if(bit){tx=w.p.x;tz=w.p.z;hz=0}else{const R=w.kiz?(w.uc?17:12):(w.uc?20:9);tx=w.ev.x+Math.cos(w.aci)*R;tz=w.ev.z+Math.sin(w.aci)*R;hz=w.uc?(w.kiz?11:9):(w.kiz?6:2.6);if(zy)hz*=.55}
 const dx=tx-w.p.x,dz=tz-w.p.z,l=Math.hypot(dx,dz)||1;let sp=Math.min(hz,l*1.5);w.p.x+=dx/l*sp*dt;w.p.z+=dz/l*sp*dt;const gy=ground(w.p.x,w.p.z);w.p.y+=((gy+uc+(uc?Math.sin(t*1.3+w.aci)*1.1:0))-w.p.y)*Math.min(1,dt*1.6);if(w.p.y<gy)w.p.y=gy;
 const bak=w.kiz?Math.atan2(P.p.x-w.p.x,P.p.z-w.p.z):Math.atan2(dx,dz);if(hz||w.kiz)w.hd+=ang(bak-w.hd)*Math.min(1,dt*2.6);
 w.at-=dt;if(w.kiz&&!bit&&d<70){if(w.at<.45&&!w.bas){w.bas=1;w.m.jaw=1.1}if(w.at<=0){w.bas=0;w.at=w.ara*rnd(.8,1.3)*(zy?1.5:1);w.m.mouth(v1);v2.copy(P.p).add(V(0,2.2,0)).addScaledVector(P.v,d/38*.55).sub(v1);at(v1,v2,38,w.h,TUR[w.tur].tip,null,false);ses.alev()}}
 w.sars=Math.max(0,w.sars-dt);const g=w.m.G;g.visible=d<330;w.m.golge(d<45);g.position.copy(w.p);if(w.sars)g.position.x+=Math.sin(t*90)*.2;g.rotation.set(0,w.hd,0);w.m.flash(w.sars>.12?'#7a2a1a':'#000');w.m.nod=bit?-1.1:0;w.m.update(dt,{fly:w.p.y-gy>1.2,speed:sp,climb:0})}

// ---------- yakalama ----------
let Y=null;
const yakin=()=>{let b=null,bd=19;for(const w of YB){if(w.yok>0||w.can/w.max>.5)continue;const d=w.p.distanceTo(P.p);if(d<bd){bd=d;b=w}}return b};
function yakalaBasla(){if(mod!=='oyun')return;const w=yakin();if(!w)return;if(K.ej.length>=6)return yaz('İn dolu. Önce bir ejderhayı serbest bırak');if(K.ruh<500)return yaz('Ruh gücün az. Biraz bekle ya da dövüş');
 birakHep();mod='yakala';for(const m of mer)sc.remove(m.s);mer.length=0;{const a=Math.atan2(P.p.x-w.p.x,P.p.z-w.p.z)||0,g=26;P.p.x=w.p.x+Math.sin(a)*g;P.p.z=w.p.z+Math.cos(a)*g;P.p.y=Math.max(P.p.y,ground(P.p.x,P.p.z)+3);P.fly=true;P.v.set(0,0,0)}Y={w,x:.3,y:-.2,vx:0,vy:0,ev:.12,t:0,yon:rnd(0,6),yt:0,zor:.64+w.lv*.02+w.can/w.max*.7,by:w.p.y};w.m.rider.visible=true;ben.rider.visible=false;w.m.jaw=1.6;ses.kukre();$('hud').hidden=true;$('yk').hidden=false;$('yad').textContent=`${TUR[w.tur].ad} Sv. ${w.lv}`}
function yakala(dt,t){const w=Y.w;Y.t+=dt;Y.yt-=dt;if(Y.yt<=0){Y.yt=rnd(.7,1.5);Y.yon=rnd(0,6.28);w.m.jaw=.5;if(Math.random()<.5)ses.kanat()}
 const ix=cl((YN.r||tus('KeyD','ArrowRight'))-(YN.l||tus('KeyA','ArrowLeft')),-1,1),iy=cl((YN.d||tus('KeyS','ArrowDown'))-(YN.u||tus('KeyW','ArrowUp')),-1,1);
 const f=1.15*Y.zor*Math.min(1,.45+Y.t*.18);Y.vx+=(Math.cos(Y.yon)*f+Y.x*.7+ix*2.9)*dt;Y.vy+=(Math.sin(Y.yon)*f+Y.y*.7+iy*2.9)*dt;const s=Math.exp(-2.1*dt);Y.vx*=s;Y.vy*=s;Y.x+=Y.vx*dt;Y.y+=Y.vy*dt;let r=Math.hypot(Y.x,Y.y);if(r>1){Y.x/=r;Y.y/=r;Y.vx*=.2;Y.vy*=.2;r=1}
 const ic=r<.36,or=r<.66;Y.ev+=dt*(ic?.105:or?.042:-.05);K.ruh-=dt*(ic?60:or?80:140);
 $('sim').setAttribute('transform',`translate(${105+Y.x*82},${105+Y.y*82})`);$('yes').setAttribute('fill-opacity',ic?.5:.2);$('yev').style.width=cl(Y.ev,0,1)*100+'%';$('yruh').style.width=K.ruh/20+'%';
 const gy=ground(w.p.x,w.p.z);w.p.y+=(gy+5+Math.sin(t*2.6)*3.2+r*2-w.p.y)*Math.min(1,dt*3);w.hd+=(Y.x*2.2+.5)*dt;w.m.G.position.copy(w.p);w.m.G.rotation.set(Y.y*.55+Math.sin(t*3)*.12,w.hd,-Y.x*.75);w.m.look=-Y.x*1.4;w.m.flash('#000');w.m.update(dt,{fly:true,speed:4,climb:2});
 if(Y.ev>=1)yakBit(true);else if(Y.ev<=0||K.ruh<=0)yakBit(false)}
function yakBit(ok){const w=Y.w;w.m.rider.visible=false;ben.rider.visible=true;w.m.look=0;mod='oyun';birakHep();$('hud').hidden=false;$('yk').hidden=true;K.ruh=Math.max(0,K.ruh);
 if(ok){const oz=Object.keys(OZ)[Math.random()*5|0];K.ej.push({id:K.no++,tur:w.tur,lv:w.lv,oz});w.yok=90;w.m.G.visible=false;sac(w.p.clone().add(V(0,3,0)),TIP[TUR[w.tur].tip].renk,90,16,1.4);yaz(`${TUR[w.tur].ad} artık senin!`,3);K.ruh=2000;P.can=P.st.can;if(GOREV[K.g].tur===w.tur)gorevIleri();else ses.zafer();while(K.g===3&&K.ej.some(e=>e.tur==='firtina')||K.g===4&&K.ej.some(e=>e.tur==='gece'))gorevIleri();kaydet()}
 else{w.can=Math.min(w.max*.5,w.can+w.max*.18);w.kiz=true;w.at=2.5;ses.dus();yaz(K.ruh<=0?'Ruh gücün bitti, ejderha seni attı':'Ejderha seni sırtından attı',2.6)}Y=null}

// ---------- oyuncu ----------
let kanatT=0;
function oyuncu(dt,t){const st=P.st,gx=cl(G.x+tus('KeyD','ArrowRight')-tus('KeyA','ArrowLeft'),-1,1),gy=cl(G.y+tus('KeyW','ArrowUp')-tus('KeyS','ArrowDown'),-1,1),yuk=G.yuk||tus('Space'),alc=G.alc||tus('ShiftLeft','ShiftRight');
 P.dash-=dt;P.dcd-=dt;P.ates-=dt;P.dok-=dt;P.son+=dt;P.guc=Math.min(100,P.guc+dt*(binek().oz==='nefes'?20:14));K.ruh=Math.min(2000,K.ruh+dt*70);if(P.son>7)P.can=Math.min(st.can,P.can+st.can*.05*dt);
 const zem=ground(P.p.x,P.p.z);if(yuk&&!P.fly){P.fly=true;P.v.y=9;ses.kanat()}
 let l=Math.hypot(gx,gy);const fx=Math.sin(kx),fz=Math.cos(kx);let mx=fx*gy-fz*gx,mz=fz*gy+fx*gx;if(l>1){mx/=l;mz/=l;l=1}const at_=P.dash>0;
 if(at_&&l<.15){mx=Math.sin(P.h);mz=Math.cos(P.h);l=1}const hz=(P.fly?st.hiz:12)*(at_?2.5:1);const k=Math.min(1,dt*(at_?14:P.fly?2.6:7));P.v.x+=(mx*hz-P.v.x)*k;P.v.z+=(mz*hz-P.v.z)*k;
 if(P.fly)P.v.y+=(((yuk?1:0)-(alc?1:0))*15-P.v.y)*Math.min(1,dt*3.5);else P.v.y=0;
 // dik yamaca yuruyerek cikilmaz
 if(!P.fly&&l>.1){const y2=height(P.p.x+mx*2.5,P.p.z+mz*2.5);if(y2-zem>3.4||y2<-.5)P.v.x=P.v.z=0}
 P.p.addScaledVector(P.v,dt);const uz=Math.hypot(P.p.x,P.p.z-CZ);if(uz>400){P.p.x*=400/uz;P.p.z=CZ+(P.p.z-CZ)*400/uz;if(t-(P.uy||-9)>6){P.uy=t;yaz('Rüzgâr çok sert, geri dön')}}P.p.y=Math.min(P.p.y,125);
 const z2=ground(P.p.x,P.p.z),deniz=height(P.p.x,P.p.z)<.25;if(P.fly){const a=deniz?1.6:0;if(P.p.y<=z2+a){P.p.y=z2+a;if(!deniz&&alc){P.fly=false;ses.isabet();sac(P.p,'#c8b48a',10,6,.6)}else P.v.y=Math.max(P.v.y,0)}}else P.p.y+=(z2-P.p.y)*Math.min(1,dt*16);
 const hed=hedefBul(),ates=G.alev||tus('KeyF');let don=0;if(l>.12){const a=ang(Math.atan2(mx,mz)-P.h);don=a;P.h+=a*Math.min(1,dt*(P.fly?3.4:7))}else if(ates&&hed){const a=ang(Math.atan2(hed.p.x-P.p.x,hed.p.z-P.p.z)-P.h);P.h+=a*Math.min(1,dt*5)}
 ben.look=hed&&hed.kiz?cl(ang(Math.atan2(hed.p.x-P.p.x,hed.p.z-P.p.z)-P.h),-1,1):cl(don,-.6,.6);
 if(ates&&P.ates<=0){P.ates=.48;ben.jaw=.35;ben.mouth(v1);if(hed)v2.copy(hed.p).add(V(0,2.4,0)).sub(v1);else v2.set(Math.sin(P.h),P.fly?-.12:.02,Math.cos(P.h));const tip=TUR[binek().tur].tip;at(v1,v2,78,st.guc,tip,hed,true);sac(v1,TIP[tip].renk,5,5,.3);ses.alev()}
 $('bAlev').classList.toggle('soguk',P.ates>0);
 if(P.fly){kanatT-=dt;if(kanatT<0&&(yuk||l<.5||at_)){kanatT=.75;ses.kanat()}}
 const sp=Math.hypot(P.v.x,P.v.z);P.roll+=((P.fly?-cl(don,-1,1)*.75:0)-P.roll)*Math.min(1,dt*4);P.pitch+=((P.fly?cl(-P.v.y*.022,-.4,.4):cl(-(height(P.p.x+Math.sin(P.h)*2,P.p.z+Math.cos(P.h)*2)-height(P.p.x-Math.sin(P.h)*2,P.p.z-Math.cos(P.h)*2))/4,-.45,.45))-P.pitch)*Math.min(1,dt*4);
 ben.G.position.copy(P.p);if(P.fly)ben.G.position.y+=Math.sin(t*2)*.18;ben.G.rotation.set(P.pitch,P.h,P.roll);ben.flash(P.dok>.15?'#8a1a10':'#000');ben.update(dt,{fly:P.fly,speed:sp,climb:P.v.y,dash:at_});
 // kamera sakin sakin arkaya gecer
 surTim+=dt;if(surTim>1.4&&l>.2)kx+=ang(P.h-kx)*Math.min(1,dt*(hed&&hed.kiz?.35:.95));
 if(K.g===0&&P.p.clone().add(V(0,2.4,0)).distanceTo(HL[K.h])<8.2){ses.halka(K.h);sac(HL[K.h],'#ffd34d',36,14,.9);K.h++;kaydet();if(K.h>=5){yaz('Uçmayı öğrendin!');gorevIleri()}else gorevYaz()}}

const kp=V(0,0,0),kh=V(0,0,0);let ilk=true;
function kamera(dt,t){let h,u,yy,yaw,pit;if(mod==='giris'){yaw=t*.09+2.4;pit=.12;u=19;h=v1.copy(P.p).add(V(0,4,0))}
 else if(Y){yaw=t*.25;pit=.16;u=cam.aspect<1?21:17;h=v1.copy(Y.w.p);h.y+=cam.aspect<1?.2:2.2;if(cam.aspect>=1){h.x-=Math.cos(yaw)*4.2;h.z+=Math.sin(yaw)*4.2}}
 else{yaw=kx;pit=ky;u=(P.fly?17.5:15)+(P.dash>0?3:0);h=v1.copy(P.p).add(V(0,cam.aspect<1?3.2:4.2,0))}
 v2.set(h.x-Math.sin(yaw)*Math.cos(pit)*u,h.y+Math.sin(pit)*u,h.z-Math.cos(yaw)*Math.cos(pit)*u);const g=ground(v2.x,v2.z)+1.4;if(v2.y<g)v2.y=g;const k=ilk?1:Math.min(1,dt*8);ilk=false;kp.lerp(v2,k);kh.lerp(h,ilk?1:Math.min(1,dt*12));if(kp.y<ground(kp.x,kp.z)+1)kp.y=ground(kp.x,kp.z)+1;cam.position.copy(kp);cam.lookAt(kh)}

const hc=$('hc').getContext('2d');let hudT=0,listT=0;
function arayuz(dt,t){$('can').style.width=P.can/P.st.can*100+'%';$('guc').style.width=P.guc+'%';
 const w=hedefBul();const gs=w&&(w.kiz||w.p.distanceTo(P.p)<45);$('hedef').hidden=!gs;if(gs){const c=carpan(TUR[binek().tur].tip,TUR[w.tur].tip);$('had').textContent=`${TUR[w.tur].ad} Sv. ${w.lv}`;$('hcan').style.width=w.can/w.max*100+'%';$('htip').textContent=`${TIP[TUR[w.tur].tip].ad} tipi${c>1?', saldırın etkili':c<1?', saldırın zayıf':''}`;$('htip').style.color=TIP[TUR[w.tur].tip].renk}
 $('bYak').hidden=!yakin();
 const gp=GOREV[K.g].p();isin.visible=!!gp;const ok=$('ok');if(gp){isin.position.set(gp.x,gp.y+70,gp.z);isin.visible=K.g>0&&P.p.distanceTo(gp)>40;const e=ekran(v2.copy(gp).add(V(0,K.g?6:0,0)));const W=innerWidth,H=innerHeight,m=46;if(e.on&&e.x>m&&e.x<W-m&&e.y>m&&e.y<H-m)ok.style.display='none';else{let dx=e.x-W/2,dy=e.y-H/2;if(!e.on){dx=-dx;dy=Math.abs(dy)}const s=Math.min((W/2-m)/Math.abs(dx||1),(H/2-m)/Math.abs(dy||1));ok.style.display='';ok.style.transform=`translate(${W/2+dx*s}px,${H/2+dy*s}px) rotate(${Math.atan2(dy,dx)+Math.PI/2}rad)`}}else ok.style.display='none';
 hudT-=dt;if(hudT<0){hudT=.12;$('gmes').textContent=(gp?`Uzaklık: ${Math.round(P.p.distanceTo(gp))} m. `:'')+(GOREV[K.g].ip||'');const S=184,q=.29*S/184;hc.save();hc.fillStyle='#186287';hc.fillRect(0,0,S,S);hc.translate(S/2,S/2);hc.rotate(kx+Math.PI);const sc_=.62;hc.scale(sc_,sc_);const n=D.map.width,b=860;hc.drawImage(D.map,-P.p.x-b/2,-(P.p.z-CZ)-b/2,b,b);const nk=(x,z,c,r)=>{let X=x-P.p.x,Z=z-P.p.z;const l=Math.hypot(X,Z),mx=(S/2-12)/sc_;if(l>mx){X*=mx/l;Z*=mx/l}hc.beginPath();hc.arc(X,Z,r/sc_,0,7);hc.fillStyle=c;hc.fill();hc.lineWidth=2/sc_;hc.strokeStyle='#222';hc.stroke()};nk(IN.x,IN.z,'#fff',6);for(const y of YB)if(y.yok<=0)nk(y.p.x,y.p.z,TIP[TUR[y.tur].tip].renk,6);if(gp)nk(gp.x,gp.z,'#ffd34d',8);hc.restore();hc.save();hc.translate(S/2,S/2);hc.rotate(-(P.h-kx));hc.beginPath();hc.moveTo(0,-13);hc.lineTo(9,10);hc.lineTo(0,5);hc.lineTo(-9,10);hc.closePath();hc.fillStyle='#fff';hc.fill();hc.strokeStyle='#222';hc.lineWidth=2;hc.stroke();hc.restore()}}

// ---------- dongu ----------
let t=0,son=0,kare=0,sure=0,kayT=5;
function adim(dt){t+=dt;
 if(mod==='oyun'){oyuncu(dt,t);yavru(dt,t)}
 else if(ben&&mod!=='menu'){ben.G.position.copy(P.p);ben.update(dt,{fly:P.fly,speed:0,climb:0})}
 if(mod==='yakala')yakala(dt,t);if(mod==='oyun'||mod==='giris'){for(const w of YB)yabani(w,dt,t);mermiler(dt)}
 if(mod!=='menu'){parcacik(dt);kamera(dt,t)}else{listT-=dt;if(listT<0&&!$('in').hidden){listT=1;if(K.ej.some(e=>e.is)||K.yum)listele()}}
 if(mod==='oyun')arayuz(dt,t);hms.forEach(m=>m.rotation.z+=dt*.3);kayT-=dt;if(kayT<0){kayT=8;if(mod==='oyun')kaydet()}
 D.tick(t,Y?Y.w.p:P.p)}
function dongu(n){requestAnimationFrame(dongu);const g=(n-son)/1000;son=n;if(document.hidden)return;adim(Math.min(g,.05));ren.render(sc,cam);
 // yavas telefonda cozunurlugu dusur
 if(g<.5){sure+=g;kare++}if(sure>2.5){const f=kare/sure;if(f<34&&dpr>.75&&mod!=='menu'){dpr=Math.max(.75,dpr*.84);boyut()}else if(f<22&&D.L.shadow.mapSize.x>512){D.L.shadow.mapSize.set(512,512);D.L.shadow.map?.dispose();D.L.shadow.map=null}sure=kare=0}}
yuvayaDon();modelTak();yavruTak();gorevYaz();P.p.y=ground(P.p.x,P.p.z);sustur(!K.ses);$('dSes').textContent=K.ses?'Sesi kapat':'Sesi aç';
$('basla').disabled=false;$('basla').textContent=K.g||K.h?'Devam et':'Oyna';
const DEMOK=()=>({...YENI(),g:5,h:5,ej:['alaz','yosun','firtina','gece'].map((tur,i)=>({id:i+1,tur,lv:8,oz:['nefes','dayanikli','cevik','guclu'][i]})),no:5,mal:{odun:30,cevher:30,et:30}});
$('demo').disabled=false;$('demo').onclick=()=>{KEY=DEMO;K=DEMOK();try{const s=JSON.parse(localStorage.getItem(DEMO));if(s&&s.ej?.length&&s.ej.every(e=>TUR[e.tur]))K={...K,...s}}catch(e){}modelTak();yavruTak();gorevYaz();$('basla').onclick()};
$('basla').onclick=()=>{sesBasla();$('giris').hidden=true;$('hud').hidden=false;mod='oyun';ilk=true;yaz(GOREV[K.g].t(),4);ses.kanat()};
document.addEventListener('gesturestart',e=>e.preventDefault());
window.__oyun={get K(){return K},yv,get ben(){return ben},P,YB,HL,YN,G,get Y(){return Y},get mod(){return mod},adim,ciz:()=>ren.render(sc,cam),kam:v=>kx=v,ren};
requestAnimationFrame(n=>{son=n;dongu(n)});
