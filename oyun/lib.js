import * as THREE from 'three';
export {THREE};
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);
let s=7; export const seed=n=>{s=n}; export const R=()=>{s=(s*16807)%2147483647;return s/2147483647};
const h2=(x,y)=>{const n=Math.sin(x*127.1+y*311.7)*43758.5453;return n-Math.floor(n)};
export function noise(x,y){const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);
 return (h2(a,b)*(1-u)+h2(a+1,b)*u)*(1-v)+(h2(a,b+1)*(1-u)+h2(a+1,b+1)*u)*v}
export function fbm(x,y,o=5){let r=0,a=.5;for(let i=0;i<o;i++){r+=a*noise(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return r}
// yukseklikten normal haritasi
function normalFrom(H,n,k){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),im=g.createImageData(n,n);
 const q=(x,y)=>H[((y+n)%n)*n+(x+n)%n];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const v=V((q(x-1,y)-q(x+1,y))*k,(q(x,y+1)-q(x,y-1))*k,1).normalize(),i=(y*n+x)*4;
 im.data[i]=v.x*127+128;im.data[i+1]=v.y*127+128;im.data[i+2]=v.z*127+128;im.data[i+3]=255}
 g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
function gray(H,n,f){const c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),im=g.createImageData(n,n);
 for(let i=0;i<n*n;i++){const v=f(H[i])*255;im.data.set([v,v,v,255],i*4)}g.putImageData(im,0,0);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t}
const N=512,SH=new Float32Array(N*N);
{const m=8,c=N/m;for(let y=0;y<N;y++)for(let x=0;x<N;x++){let best=0;
 for(let r=-1;r<=2;r++){const row=Math.floor(y/c)+r,off=(row&1)?c/2:0;const col=Math.round((x-off)/c);
  for(let k=-1;k<=1;k++){const dx=(x-(col+k)*c-off)/(c*.56),dy=(y-row*c)/(c*1.05);
   if(dy>1||dy<-.6)continue;const d=Math.abs(dx)**2+Math.abs(dy)**2.2;if(d<1){const h=.35+.65*(dy+.6)/1.6*(1-d*.35)+ (1-Math.abs(dx))*.12;if(h>best)best=h}}}
 SH[y*N+x]=best}}
export const scaleN=normalFrom(SH,N,5),scaleC=gray(SH,N,h=>.45+.55*Math.min(1,h*1.1));
const WH=new Float32Array(N*N);for(let y=0;y<N;y++)for(let x=0;x<N;x++){const w=(f)=>{const u=x/N,v=y/N;const a=(X,Y)=>fbm(X*f,Y*f,5);return a(u,v)*(1-u)*(1-v)+a(u-1,v)*u*(1-v)+a(u,v-1)*(1-u)*v+a(u-1,v-1)*u*v};WH[y*N+x]=w(9)}
export const waterN=normalFrom(WH,N,14);export const rockN=waterN;
const mix=(a,b,t)=>a+(b-a)*t, ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
export {mix,ss};
// oyunda daha az ucgen icin kalite carpani (sahnelerde 1)
let Q=1;export const setQ=q=>{Q=q};const qn=(n,lo)=>Q===1?n:Math.max(lo,Math.round(n*Q));
// kesitleri egri boyunca birlestir. P:[pos,rx,ryUst,ryAlt]
export function loft(P,o={}){let {n=60,m=28,up=V(0,1,0),top='#355',side=null,bot='#cba',tex=.55,sq=2,scute=0,pat=0}=o;n=qn(n,3);m=qn(m,5);
 const cv=new THREE.CatmullRomCurve3(P.map(p=>p[0]),false,'centripetal');
 const T=new THREE.Color(top),S=new THREE.Color(side||top),B=new THREE.Color(bot);
 const K=P.length-1,pos=[],col=[],uv=[],ix=[];let len=0,prev=null;
 for(let i=0;i<=n;i++){const t=i/n,f=t*K,j=Math.min(K-1,Math.floor(f)),w=ss(0,1,f-j);const c=cv.getPoint(t),d=cv.getTangent(t);
  const A=P[j],C=P[j+1],rx=mix(A[1],C[1],w),ru=mix(A[2]??A[1],C[2]??C[1],w),rd=mix(A[3]??A[2]??A[1],C[3]??C[2]??C[1],w);
  const X=V().crossVectors(up,d).normalize(),Y=V().crossVectors(d,X).normalize();if(prev)len+=prev.distanceTo(c);prev=c;
  for(let k=0;k<=m;k++){const a=k/m*Math.PI*2-Math.PI/2,ca=Math.cos(a),sa=Math.sin(a);const e=2/sq;
   let cx=Math.sign(ca)*Math.abs(ca)**e,sy=Math.sign(sa)*Math.abs(sa)**e;let g=1;
   const bel=ss(-.55,-.85,sa);if(scute&&bel>0){const z=(len/scute)%1;g+=bel*.09*(1-z)}
   const p=c.clone().addScaledVector(X,cx*rx*g).addScaledVector(Y,sy*(sa>0?ru:rd)*g);pos.push(p.x,p.y,p.z);
   const q=new THREE.Color().copy(S).lerp(T,ss(.0,.8,sa)).lerp(B,ss(-.35,-.8,sa));
   if(pat){const nn=fbm(len*1.6+40,a*1.3+9,3);q.lerp(T,ss(.48,.56,nn)*pat*ss(-.4,.1,sa))}
   if(scute&&bel>0){const z=(len/scute)%1;q.multiplyScalar(1-.45*bel*ss(.8,1,z))}
   col.push(q.r,q.g,q.b);const rep=Math.max(1,Math.round(2*Math.PI*Math.max(...P.map(p=>p[1]))/ (tex*2)));uv.push(k/m*rep,-len/(tex*2))}
 }
 for(let i=0;i<n;i++)for(let k=0;k<m;k++){const a=i*(m+1)+k,b=a+m+1;ix.push(a,a+1,b,b,a+1,b+1)}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 // dikis normallerini esitle
 const nr=g.attributes.normal;for(let i=0;i<=n;i++){const a=i*(m+1),b=a+m;const v=V(nr.getX(a)+nr.getX(b),nr.getY(a)+nr.getY(b),nr.getZ(a)+nr.getZ(b)).normalize();nr.setXYZ(a,v.x,v.y,v.z);nr.setXYZ(b,v.x,v.y,v.z)}
 g.userData={cv};return g}
const mesh=(g,m)=>{const x=new THREE.Mesh(g,m);x.castShadow=x.receiveShadow=true;return x};export {mesh};
export function horn(pts,r,mat,up){return mesh(loft(pts.map((p,i)=>[p,r*Math.max(.02,1-i/(pts.length-1))**.8]),{n:26,m:12,up:up||V(.3,1,.2),top:'#fff',bot:'#fff',tex:.15}),mat)}

export function dragon(o){
 const G=new THREE.Group(),P=o.pal;
 // parca numarasi: 0 govde, 1 kanat, 2 cene, 3-6 bacaklar (oyunda animasyon icin)
 let part=0;const add0=G.add.bind(G);G.add=(...x)=>{x.forEach(m=>m.userData.part=part);return add0(...x)};
 const skin=new THREE.MeshPhysicalMaterial({vertexColors:true,map:scaleC,normalMap:scaleN,normalScale:new THREE.Vector2(1.1,1.1),roughness:.46,metalness:.12,clearcoat:.25,clearcoatRoughness:.45,side:2});
 const hm=new THREE.MeshStandardMaterial({color:P.horn,roughness:.38,normalMap:waterN,normalScale:new THREE.Vector2(.25,.25)});
 const cl=new THREE.MeshStandardMaterial({color:P.claw||'#1d1a1c',roughness:.3});
 const mem=new THREE.MeshPhysicalMaterial({vertexColors:true,side:2,roughness:.6,normalMap:waterN,normalScale:new THREE.Vector2(.35,.35),emissive:P.mem,emissiveIntensity:o.glow??.16});
 const L={top:P.top,side:P.side,bot:P.bot};
 const sp=o.spine; // kuyruktan basa
 const rad=o.rad||[[.03],[.1],[.2],[.36],[.62,.66,.6],[.74,.78,.74],[.84,.86,1.02],[.66,.72,.86],[.44,.5,.52],[.35,.4,.38],[.34,.38,.36]];
 const body=loft(sp.map((p,i)=>[p,...rad[i]]),{...L,n:260,m:44,tex:.42,scute:.2,pat:P.pat??.8});G.add(mesh(body,skin));
 const cv=body.userData.cv;
 // sirt dikenleri
 const nS=o.nSpike||46;for(let i=1;i<nS;i++){const t=i/nS*.985,c=cv.getPoint(t),d=cv.getTangent(t);const f=t*(rad.length-1),j=Math.floor(f),r=mix(rad[j][1]??rad[j][0],(rad[j+1]||rad[j])[1]??(rad[j+1]||rad[j])[0],f-j);
  if(o.saddle&&t>o.saddle[0]&&t<o.saddle[1])continue;
  const X=V().crossVectors(V(0,1,0),d).normalize(),Y=V().crossVectors(d,X).normalize();const h=(o.spike||.5)*(.35+.65*Math.sin(Math.min(1,t*1.15)*Math.PI)**.6)*(i%2?1:.7);
  const b=c.clone().addScaledVector(Y,r*.88);const sgn=-1;
  const m=horn([b,b.clone().addScaledVector(Y,h*.55).addScaledVector(d,sgn*h*.2),b.clone().addScaledVector(Y,h*.9).addScaledVector(d,sgn*h*.75)],h*.24,hm,X);G.add(m)}
 // bas
 const H=new THREE.Group();H.position.copy(sp[sp.length-1]);const hd=o.headDir.clone().normalize();H.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(hd,V(0,0,0),V(0,1,0)));if(o.roll)H.rotateZ(o.roll);G.add(H);
 const hs=o.head||1;H.scale.setScalar(hs);
 const HL={...L,tex:.2};
 H.add(mesh(loft([[V(0,-.02,-.35),.3,.32,.3],[V(0,.05,0),.42,.4,.32],[V(0,.1,.35),.45,.36,.26],[V(0,.05,.7),.33,.27,.2],[V(0,-.03,1.05),.25,.19,.16],[V(0,-.06,1.4),.24,.18,.17],[V(0,-.09,1.62),.17,.14,.13],[V(0,-.12,1.72),.03,.03,.03]],{...HL,n:70,m:36,sq:2.35,bot:P.side}),skin));
 const J=new THREE.Group();J.position.set(0,-.17,.12);J.rotation.x=o.jaw??.15;J.userData.part=2;H.add(J);
 J.add(mesh(loft([[V(0,.02,-.25),.2,.16,.2],[V(0,-.05,.1),.34,.12,.2],[V(0,-.08,.5),.25,.08,.14],[V(0,-.07,.95),.19,.06,.11],[V(0,-.04,1.3),.16,.06,.1],[V(0,-.02,1.45),.03,.02,.03]],{...HL,n:50,m:28,top:'#6b2026',side:P.side}),skin));
 const tg=new THREE.MeshPhysicalMaterial({color:'#a8323c',roughness:.3,clearcoat:.8});
 J.add(mesh(loft([[V(0,.02,0),.12,.05],[V(0,.04,.5),.12,.045],[V(0,.1,.9),.09,.035],[V(0,.12,1.15),.01,.01]],{n:24,m:12,top:'#fff',bot:'#fff'}),tg));
 const tm=new THREE.MeshStandardMaterial({color:'#efe6cf',roughness:.25});
 const tooth=(par,x,y,z,h,dn)=>{const c=new THREE.Mesh(new THREE.ConeGeometry(h*.24,h,8),tm);c.position.set(x,y+(dn?-h*.4:h*.4),z);if(dn)c.rotation.x=Math.PI;c.rotation.z=(x>0?1:-1)*(dn?-.1:-.12);c.castShadow=true;par.add(c)};
 for(const e of[-1,1]){for(let i=o.face?6:0;i<11;i++){const z=.5+i*.1,w=mix(.29,.17,ss(0,1,i/10));tooth(H,e*w,-.13-.0*i,z,[.1,.13,.1,.17,.11,.1,.13,.1,.24,.16,.12][i],true)}
  for(let i=o.face?9:0;i<9;i++){const z=.45+i*.1;tooth(J,e*mix(.23,.13,i/8),-.02,z,[.09,.1,.13,.09,.1,.12,.09,.2,.13][i],false)}
  // goz
  const eye=new THREE.Group();eye.position.set(e*.375,.2,.5);eye.rotation.y=e*1.12;eye.rotation.x=-.12;
  const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const gr=g.createRadialGradient(64,64,6,64,64,60);gr.addColorStop(0,'#fff6b0');gr.addColorStop(.5,P.eye);gr.addColorStop(1,'#200');g.fillStyle=gr;g.fillRect(0,0,128,128);g.fillStyle='#050203';g.beginPath();g.ellipse(64,64,8,46,0,0,7);g.fill();
  const et=new THREE.CanvasTexture(c);et.colorSpace=THREE.SRGBColorSpace;
  if(o.face)eye.scale.setScalar(o.face);const disc=new THREE.SphereGeometry(.105,qn(32,12),qn(24,10),0,Math.PI,0,Math.PI);const em=new THREE.MeshPhysicalMaterial({map:et,emissiveMap:et,emissive:'#fff',emissiveIntensity:.75,roughness:.08,clearcoat:1});eye.add(new THREE.Mesh(disc,em));H.add(eye);
  // kas cikintisi, elmacik, burun
  H.add(mesh(loft([[V(e*.2,.36,.02),.09,.08],[V(e*.36,.38,.3),.11,.08],[V(e*.4,.315,.55),.085,.06],[V(e*.27,.2,.85),.03,.03]],{...HL,n:26,m:14,bot:P.top}),skin));
  H.add(mesh(loft([[V(e*.3,-.02,.02),.1,.12],[V(e*.41,.05,.3),.08,.09],[V(e*.36,.06,.62),.055,.06],[V(e*.25,.03,.95),.02,.02]],{...HL,n:26,m:14,bot:P.side}),skin));
  H.add(mesh(loft([[V(e*.1,.05,1.25),.03,.03],[V(e*.13,.09,1.42),.065,.055],[V(e*.13,.03,1.57),.05,.05],[V(e*.1,-.05,1.64),.01,.01]],{...HL,n:18,m:12,bot:P.top}),skin));
  const no=new THREE.Mesh(new THREE.SphereGeometry(.04,12,10),new THREE.MeshStandardMaterial({color:'#080405'}));no.scale.set(.55,.8,1.3);no.position.set(e*.175,.065,1.53);H.add(no);
  // boynuzlar
  const hv=o.face?'baby':o.horns||'sweep';if(hv==='baby')H.add(horn([V(e*.24,.3,-.05),V(e*.36,.5,-.25),V(e*.4,.6,-.5)],.1,hm));const E=(x,y,z)=>V(e*x,y,z);
  if(hv==='sweep'){H.add(horn([E(.24,.3,-.02),E(.4,.58,-.4),E(.52,.68,-.95),E(.5,.95,-1.5)],.145,hm));H.add(horn([E(.36,.1,-.1),E(.58,.14,-.45),E(.68,.3,-.85)],.085,hm))}
  if(hv==='ram'){H.add(horn([E(.28,.3,0),E(.55,.55,-.35),E(.85,.25,-.6),E(.92,-.2,-.3),E(.85,-.3,.15),E(.95,-.12,.45)],.19,hm,V(1,.2,.1)))}
  if(hv==='crown'){for(const[a,b,c2,r]of[[.14,.95,-.5,.09],[.34,.8,-.6,.09],[.58,.5,-.7,.08],[.7,.1,-.7,.07]])H.add(horn([E(a*.75,.3-(a>.5?.2:0),-.1),E(a*1.1,b*.7,c2*.5),E(a*1.3,b,c2*1.6)],r,hm))}
  for(let i=0;i<4;i++)H.add(horn([E(.33-.02*i,-.12-.03*i,-.1+.16*i),E(.44-.02*i,-.2-.04*i,-.25+.16*i),E(.48-.02*i,-.2-.05*i,-.42+.16*i)],.04,hm));
 }
 if(!o.face)for(let i=0;i<4;i++)H.add(horn([V(0,.24-.045*i,.8+.17*i),V(0,.36-.05*i,.76+.17*i),V(0,.42-.055*i,.66+.17*i)],.045,hm,V(1,0,0)));
 // kanatlar
 const wing=(e,w)=>{part=1;const S=w.S,E=w.E,W=w.W,T=w.T,B=w.B;const fx=p=>V(e*p.x,p.y,p.z);
  const arm=[[S,.3,.34],[S.clone().lerp(E,.5),.24,.27],[E,.16,.18],[E.clone().lerp(W,.5),.14,.15],[W,.12]];G.add(mesh(loft(arm.map(a=>[fx(a[0]),...a.slice(1)]),{...L,bot:P.side,n:40,m:20,tex:.3,up:V(0,1,.2)}),skin));
  const F=T.map((t,i)=>{const d=t.clone().sub(W);const k=W.clone().addScaledVector(d,.45).add(V(0,d.length()*(w.arch??.09),0));return new THREE.QuadraticBezierCurve3(W,k,t)});
  F.forEach((f,i)=>{const p=[0,.25,.5,.75,1].map((t,q)=>[fx(f.getPoint(t)),[.1,.075,.06,.045,.015][q]]);G.add(mesh(loft(p,{...L,bot:P.side,n:36,m:12,tex:.2,up:V(0,.3,1)}),skin))});
  G.add(horn([fx(W),fx(W.clone().add(V(.05,.3,.2))),fx(W.clone().add(V(-.05,.5,.5)))],.09,hm));
  const cm=new THREE.Color(P.mem),cd=new THREE.Color(P.memD);
  const patch=(fn)=>{const a=qn(30,6),b=qn(40,8),pos=[],col=[],uv=[],ix=[];for(let i=0;i<=a;i++)for(let j=0;j<=b;j++){const u=i/a,v=j/b,p=fx(fn(u,v));pos.push(p.x,p.y,p.z);const edge=Math.min(u,1-u)*2;const vein=Math.abs(fbm(u*5+v*2,v*9+u*3,4)-.47);const q=cd.clone().lerp(cm,ss(0,.7,edge)*.75+.25*v).multiplyScalar(.62+.38*ss(0,.05,vein));col.push(q.r,q.g,q.b);uv.push(u*1.5,v*2.5)}
   for(let i=0;i<a;i++)for(let j=0;j<b;j++){const k=i*(b+1)+j;ix.push(k,k+1,k+b+1,k+1,k+b+2,k+b+1)}
   const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();G.add(mesh(g,mem))};
  const bl=w.billow??.35;
  for(let i=0;i<F.length-1;i++)patch((u,v)=>{const vv=v*(1-.2*Math.sin(Math.PI*u));return F[i].getPoint(vv).lerp(F[i+1].getPoint(vv),u).add(V(0,-Math.sin(Math.PI*u)*v*bl,0))});
  const ac=new THREE.CatmullRomCurve3([W,E,S]);const l=F[F.length-1];
  patch((u,v)=>{const vv=v*(1-.22*Math.sin(Math.PI*u));const a=ac.getPoint(u);const d1=l.getPoint(vv).sub(W),d2=B.clone().sub(S).multiplyScalar(vv);return a.add(d1.lerp(d2,ss(0,1,u))).add(V(0,-Math.sin(Math.PI*u)*v*bl,0))});
 };
 if(o.wingL)wing(1,o.wingL);if(o.wingR)wing(-1,o.wingR);
 // bacaklar
 let li=0;for(const l of o.legs||[]){part=3+li++;const [h,k,a,f]=l.p;const z=l.s||1;const fr=l.fwd||V(0,0,1);
  G.add(mesh(loft([[h,.34*z,.5*z],[h.clone().lerp(k,.5),.29*z,.4*z],[k,.17*z,.2*z],[k.clone().lerp(a,.55),.13*z,.16*z],[a,.12*z,.13*z],[f,.15*z,.12*z]],{...L,bot:P.side,n:60,m:24,tex:.3,up:fr.clone().add(V(0,.02,0))}),skin));
  const sd=V().crossVectors(V(0,1,0),fr).normalize();
  for(const q of[-1,-.33,.33,1]){const d=fr.clone().addScaledVector(sd,q*.55).normalize();const curl=l.curl||0;const b=f.clone(),c1=b.clone().addScaledVector(d,.25*z).add(V(0,(.08-curl*.1)*z,0)),c2=b.clone().addScaledVector(d,.45*z).add(V(0,(-.04-curl*.3)*z,0));
   G.add(mesh(loft([[b,.1*z],[c1,.085*z],[c2,.06*z]],{...L,bot:P.side,n:16,m:12,tex:.16,up:V(.01,1,.01)}),skin));
   G.add(horn([c2.clone().addScaledVector(d,-.03*z),c2.clone().addScaledVector(d,.12*z).add(V(0,.02*z,0)),c2.clone().addScaledVector(d,.22*z).add(V(0,(-.1-curl*.1)*z,0))],.055*z,cl))}}
 G.userData={cv,H,J};return G}

export function rider(o={}){const g=new THREE.Group();const M=(c,r=.7,mt=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:mt});
 const cloth=M(o.cloth||'#7d2230'),lea=M('#4a3122',.6),met=M('#cfd3da',.3,.9),sk=M('#d9a27c',.6),hair=M(o.hair||'#2a1a14',.5);
 const lf=(p,m,x={})=>{const q=mesh(loft(p,{n:28,m:16,top:'#fff',bot:'#fff',up:V(0,.02,1),...x}),m);g.add(q)};
 lf([[V(0,0,0),.17,.13],[V(0,.2,.02),.14,.1],[V(0,.42,.06),.2,.14],[V(0,.56,.07),.17,.12],[V(0,.62,.08),.06,.06]],lea);
 lf([[V(0,.6,.08),.055],[V(0,.7,.1),.055]],sk);
 const hd=mesh(new THREE.SphereGeometry(.125,24,20),sk);hd.scale.set(.88,1.08,.98);hd.position.set(0,.81,.12);g.add(hd);
 const hr=mesh(new THREE.SphereGeometry(.142,24,20,0,7,0,1.75),hair);hr.position.set(0,.83,.1);hr.rotation.x=-.55;g.add(hr);
 lf([[V(0,.86,-.02),.09,.06],[V(.02,.78,-.15),.07],[V(.05,.72,-.32),.05],[V(.06,.7,-.45),.005]],hair,{up:V(0,1,.1)});
 for(const e of[-1,1]){const pa=mesh(new THREE.SphereGeometry(.1,20,14,0,7,0,1.7),met);pa.position.set(e*.21,.54,.07);pa.rotation.z=-e*.5;g.add(pa);
  lf([[V(e*.2,.53,.07),.06],[V(e*.27,.34,.16),.05],[V(e*.16,.24,.4),.042],[V(e*.1,.25,.47),.045]],cloth);
  lf([[V(e*.08,.02,.02),.11],[V(e*.36,-.06,.3),.085],[V(e*.42,-.38,.16),.065],[V(e*.42,-.52,.18),.06],[V(e*.43,-.55,.34),.045]],lea)}
 // pelerin
 const w=16,h=26,p=[],ix=[];for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){const u=i/w-.5,v=j/h;const ww=.34+v*.55;p.push(u*ww+Math.sin(v*4)*.06,.57-v*(o.capeDrop??.35)+Math.sin(v*7+u*3)*.05*v,-.06-v*(o.cape??1.15)+Math.cos(u*3)*.05+Math.sin(u*14)*.035*v)}
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){const k=j*(w+1)+i;ix.push(k,k+1,k+w+1,k+1,k+w+2,k+w+1)}
 const cg=new THREE.BufferGeometry();cg.setAttribute('position',new THREE.Float32BufferAttribute(p,3));cg.setIndex(ix);cg.computeVertexNormals();const cm=cloth.clone();cm.side=2;g.add(mesh(cg,cm));
 // sirttaki kilic
 lf([[V(-.2,.72,-.06),.02],[V(-.02,.42,-.1),.022]],met);return g}

// gokyuzu
export function sky(sc,o){const m=new THREE.ShaderMaterial({side:1,depthWrite:false,uniforms:{a:{value:new THREE.Color(o.top)},b:{value:new THREE.Color(o.mid)},c:{value:new THREE.Color(o.hor)},s:{value:o.sun.clone().normalize()},sc:{value:new THREE.Color(o.sunC)},cc:{value:new THREE.Color(o.cloud||'#fff')},ca:{value:o.cirrus??.6}},
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 a,b,c,s,sc,cc;uniform float ca;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float r=0.,k=.5;for(int i=0;i<6;i++){r+=k*n(p);p=p*2.03+7.;k*=.5;}return r;}
 void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 k=mix(c,b,smoothstep(0.,.22,y));k=mix(k,a,smoothstep(.15,.75,y));float q=max(dot(v,s),0.);k+=sc*(pow(q,900.)*6.+pow(q,60.)*.5+pow(q,8.)*.22);
 vec2 p=v.xz/(y+.12);float cl=smoothstep(.48,.8,fb(p*vec2(.9,2.2)+3.));k=mix(k,cc+sc*pow(q,6.)*.5,cl*ca*smoothstep(.02,.2,y));gl_FragColor=vec4(k,1.);}`});
 const q=new THREE.Mesh(new THREE.SphereGeometry(900,48,32),m);q.frustumCulled=false;sc.add(q);return q}
let CT;export function cloudTex(){if(CT)return CT;const n=256,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d'),im=g.createImageData(n,n);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n-.5,v=y/n-.5,r=Math.hypot(u,v*1.35)*2;const f=fbm(x/38,y/38,6);const a=ss(.0,.45,f*1.25-r*.72-.02);const l=ss(-.45,.4,-v+(f-.5)*.8);im.data.set([mix(168,255,l),mix(178,250,l),mix(205,244,l),a*255],(y*n+x)*4)}g.putImageData(im,0,0);CT=new THREE.CanvasTexture(c);CT.colorSpace=THREE.SRGBColorSpace;return CT}
export function cloud(sc,p,size,n,op=.8,tint='#fff'){for(let i=0;i<n;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cloudTex(),transparent:true,opacity:op*(.6+.4*R()),depthWrite:false,color:tint,rotation:(R()-.5)*.6}));const z=size*(.5+R()*.8);s.scale.set(z*1.7,z,1);s.position.set(p.x+(R()-.5)*size*2.6,p.y+(R()-.5)*size*.35,p.z+(R()-.5)*size);sc.add(s)}}
export function trees(sc,list,o={}){ // [x,y,z,s]
 const g=[];for(let k=0;k<3;k++){const c=new THREE.ConeGeometry(1-.24*k,1.5,o.az?7:9,o.az?1:3);c.translate(0,1.25+k*.8,0);g.push(c)}
 const fol=new THREE.MeshStandardMaterial({color:'#fff',roughness:.9,flatShading:true}),tr=new THREE.MeshStandardMaterial({color:'#5a4030',roughness:1});
 const q=new THREE.Object3D();
 g.forEach(c=>{const p=c.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const n=.8+.45*noise(x*5+20,z*5+y*4);p.setXYZ(i,x*n,y,z*n)}c.computeVertexNormals();const I=new THREE.InstancedMesh(c,fol,list.length);I.castShadow=I.receiveShadow=true;list.forEach((t,i)=>{q.position.set(t[0],t[1],t[2]);q.scale.setScalar(t[3]);q.rotation.y=i*2.4;q.updateMatrix();I.setMatrixAt(i,q.matrix);I.setColorAt(i,new THREE.Color(o.a||'#2f5a34').lerp(new THREE.Color(o.b||'#6f8f3a'),noise(t[0]*.7,t[2]*.7)*.9))});sc.add(I)});
 const I=new THREE.InstancedMesh(new THREE.CylinderGeometry(.12,.18,1.2,6),tr,list.length);list.forEach((t,i)=>{q.position.set(t[0],t[1]+.4*t[3],t[2]);q.scale.setScalar(t[3]);q.updateMatrix();I.setMatrixAt(i,q.matrix)});sc.add(I)}
export function terrain(sc,sz,seg,hf,colf,mat={}){const g=new THREE.PlaneGeometry(sz[0],sz[1],seg,seg);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,hf(p.getX(i),p.getZ(i)));g.computeVertexNormals();const n=g.attributes.normal,c=[];for(let i=0;i<p.count;i++){const q=colf(p.getX(i),p.getY(i),p.getZ(i),n.getY(i));c.push(q.r,q.g,q.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,p.getX(i)*(mat.uv||.12),p.getZ(i)*(mat.uv||.12)+p.getY(i)*(mat.uv||.12));
 const m=mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95,normalMap:rockN,normalScale:new THREE.Vector2(.7,.7)}));sc.add(m);return m}
