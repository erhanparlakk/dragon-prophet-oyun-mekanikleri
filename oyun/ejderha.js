// Ejderha turleri. Modeller yontma/oyunmodel.py ile uretilir (model/<tur>.bin + dokular),
// canlandirma golgelendiricide yapilir: kanat, cene, bacak, kuyruk
import {THREE,V,rider,setQ} from './lib.js';

export const TIP={alev:{ad:'Alev',renk:'#ff7a3c',yener:'doga'},doga:{ad:'Doğa',renk:'#a9c94a',yener:'firtina'},firtina:{ad:'Fırtına',renk:'#4fd0e0',yener:'golge'},golge:{ad:'Gölge',renk:'#b98bff',yener:'alev'}};
export const TUR={
 alaz:{ad:'Alaz',tip:'alev',can:110,guc:9,hiz:27,ten:[1,.72,.6],zar:'#d8481c',puruz:.55},
 yosun:{ad:'Yosunboynuz',tip:'doga',can:135,guc:9,hiz:24,zar:'#a8742c',puruz:.8,yirtik:1},
 firtina:{ad:'Fırtına Taçlı',tip:'firtina',can:115,guc:11,hiz:31,zar:'#2fa3a0',puruz:.38,kiv:1},
 gece:{ad:'Gecepençe',tip:'golge',can:125,guc:13,hiz:29,ten:[.62,.62,.72],zar:'#8a1c22',puruz:.45}
};
// kalitsal renkler: derinin ve zarin rengini carpar. Tipin rengi melez yavruya gecer
export const RENK={alev:{ad:'Kor',c:[1.55,.85,.62]},doga:{ad:'Yosun',c:[.9,1.3,.62]},firtina:{ad:'Deniz',c:[.62,1.2,1.5]},golge:{ad:'Gece',c:[.72,.6,1.05]},altin:{ad:'Altın',c:[2.1,1.6,.6]}};

// ayni malzemeli parcalari tek geometride topla
function collect(root,sel){root.updateMatrixWorld(true);const o={pos:[],nor:[],uv:[],col:[],k:[],ix:[]};const c=new THREE.Color(),v=V(0,0,0),nm=new THREE.Matrix3();
 root.traverse(m=>{if(!m.isMesh||!sel(m))return;const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,cl=g.attributes.color,base=o.pos.length/3;let q=m,k=0;while(q){if(q.userData.part!==undefined){k=q.userData.part;break}q=q.parent}
  nm.getNormalMatrix(m.matrixWorld);const tint=m.material.color;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);o.pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();o.nor.push(v.x,v.y,v.z);o.uv.push(u?u.getX(i):0,u?u.getY(i):0);c.set('#fff');if(cl)c.setRGB(cl.getX(i),cl.getY(i),cl.getZ(i));c.multiply(tint);o.col.push(c.r,c.g,c.b);o.k.push(k)}
  const flip=m.matrixWorld.determinant()<0,I=g.index?g.index.array:[...Array(p.count).keys()];for(let i=0;i<I.length;i+=3)flip?o.ix.push(I[i]+base,I[i+2]+base,I[i+1]+base):o.ix.push(I[i]+base,I[i+1]+base,I[i+2]+base)});return o}
function geo(o,f){const g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));A('position',o.pos,3);A('normal',o.nor,3);A('uv',o.uv,2);A('color',o.col,3);A('aK',o.k,1);A('aW',o.k,1);if(f){A('aFold',f.pos,3);A('aFoldN',f.nor,3)}g.setIndex(o.ix);return g}
export function merged(root,mat){const m=new THREE.Mesh(geo(collect(root,()=>true)),mat);m.castShadow=m.receiveShadow=true;return m}

const HIP=[V(.5,1.8,-1.7),V(-.5,1.8,-1.7),V(.5,1.9,.9),V(-.5,1.9,.9)];
export const SEAT=V(0,2.86,.5);

const M_={};
// tek dosya: basta json, ardindan sikistirilmis tam sayi diziler
function coz(buf){const n=new DataView(buf).getUint32(0,true),j=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n))),b0=4+n,r={j};
 const T={p:[Int16Array,3,16/32767],fp:[Int16Array,3,16/32767],n:[Int8Array,3,1/127],fn:[Int8Array,3,1/127],uv:[Uint16Array,2,1/65535],c:[Uint8Array,3,0],k:[Uint8Array,1,1],w:[Uint8Array,1,1/255]},A={p:'position',fp:'aFold',n:'normal',fn:'aFoldN',uv:'uv',c:'color',k:'aK',w:'aW'};
 for(const ad of['skin','hard','mem']){const g=new THREE.BufferGeometry(),e=j[ad];for(const q in e){const[o,l]=e[q];if(q==='i'){g.setIndex(new THREE.BufferAttribute(new Uint16Array(buf.slice(b0+o,b0+o+l*2)),1));continue}
   const[C,s,k]=T[q],a=new C(buf.slice(b0+o,b0+o+l*C.BYTES_PER_ELEMENT)),f=new Float32Array(l);for(let i=0;i<l;i++)f[i]=q==='c'?Math.pow(a[i]/255,2.2):a[i]*k;g.setAttribute(A[q],new THREE.BufferAttribute(f,s))}
  r[ad]=g}
 return r}
function gozDoku([ic,dis]){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d'),q=g.createRadialGradient(64,64,6,64,64,60);q.addColorStop(0,ic);q.addColorStop(.55,ic);q.addColorStop(.85,dis);q.addColorStop(1,'#0a0504');g.fillStyle=q;g.fillRect(0,0,128,128);g.strokeStyle='#0004';for(let i=0;i<70;i++){const a=i*.0898;g.beginPath();g.moveTo(64+Math.cos(a)*16,64+Math.sin(a)*16);g.lineTo(64+Math.cos(a)*54,64+Math.sin(a)*54);g.stroke()}g.fillStyle='#000';g.beginPath();g.ellipse(64,64,8,50,0,0,7);g.fill();const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
function gozGeo(j){const o={pos:[],nor:[],uv:[],col:[],k:[],ix:[]};for(const e of j.goz){const g=new THREE.SphereGeometry(j.gozr,14,10),d=V(...e.d).normalize(),y=V(0,1,0).addScaledVector(d,-d.y).normalize(),x=V(0,0,0).crossVectors(y,d),p=g.attributes.position,b=o.pos.length/3,v=V(0,0,0);
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);o.uv.push(.5+v.dot(x)/j.gozr*.5,.5+v.dot(y)/j.gozr*.5);o.nor.push(v.x/j.gozr,v.y/j.gozr,v.z/j.gozr);v.addScaledVector(d,-j.gozr*.42);o.pos.push(v.x+e.p[0],v.y+e.p[1],v.z+e.p[2]);o.col.push(1,1,1);o.k.push(0)}for(const i of g.index.array)o.ix.push(i+b)}
 return geo(o,o)}
export async function yukle(ilerle=()=>{}){const L=new THREE.TextureLoader();let n=0;const T=4*3+2,say=x=>{ilerle(++n/T);return x},dk=(u,s,ters=false)=>L.loadAsync(u).then(t=>{t.flipY=ters;t.anisotropy=4;if(s)t.colorSpace=THREE.SRGBColorSpace;return say(t)});
 const[zar,yir]=await Promise.all([dk('model/zar.jpg',1),dk('model/yirtik.jpg')]);zar.wrapS=yir.wrapS=THREE.RepeatWrapping;
 await Promise.all(Object.keys(TUR).map(async k=>{const[b,r,nm]=await Promise.all([fetch(`model/${k}.bin`).then(x=>{if(!x.ok)throw Error(k+' modeli yok');return x.arrayBuffer()}).then(say),dk(`model/${k}_r.jpg`,1,true),dk(`model/${k}_n.jpg`,0,true)]);const g=coz(b);M_[k]={...g,eye:gozGeo(g.j),r,nm,zar,yir,gz:gozDoku(g.j.gozc)}}))}

const HEAD=`attribute float aK,aW;attribute vec3 aFold,aFoldN;uniform float uT,uFlap,uFold,uFly,uJaw,uLook,uNod,uTail,uKiv;uniform vec3 uJp;uniform vec3 uHip[4];uniform float uLeg[4];
void rot(inout vec2 a,float r){float c=cos(r),s=sin(r);a=vec2(a.x*c-a.y*s,a.x*s+a.y*c);}
void df(inout vec3 p,inout vec3 n){p=mix(p,aFold,uFold);n=normalize(mix(n,aFoldN,uFold)+1e-5);
 if(aK>.5&&aK<1.5){float e=sign(p.x),d=max(abs(p.x)-.5,0.);float a=e*(1.-uFold)*(uFlap*min(1.,d)+(cos(uT)*.055*uFly)*d);vec2 c=vec2(e*.5,2.35);p.xy-=c;rot(p.xy,a);p.xy+=c;rot(n.xy,a);}
 else if(aK>1.5&&aK<2.5){float a=uJaw*aW;p-=uJp;rot(p.yz,a);p+=uJp;rot(n.yz,a);}
 else if(aK>2.5){int i=int(aK-2.5);vec3 h=uHip[i];float a=uLeg[i]*aW;p-=h;rot(p.yz,a);p+=h;rot(n.yz,a);}
 float b=max(-p.z-1.7,0.),q=b*b*.016/(1.+uKiv*b*.09);p.x+=sin(uTail+p.z*.42)*q;p.y+=sin(uTail*.8+p.z*.5)*q*.56;
 float w=uKiv*uFly*smoothstep(.6,3.6,abs(p.z-.5));p.y+=sin(uTail*1.7+p.z*.62)*w*.55;
 float f=max(p.z-1.4,0.);p.x+=uLook*f*f*.16;p.y+=uNod*f*f*.13;}`;
function patch(m,U){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HEAD);
  if(m.isMeshDepthMaterial)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,dn=vec3(0.,1.,0.);df(transformed,dn);');
  else s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normal,dpos=position;df(dpos,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=dpos;')};m.customProgramCacheKey=()=>'ejder'+m.type;return m}

let riderGeo,riderMat;
export function makeDragon(kind,rk){const g=M_[kind],t=TUR[kind],G=new THREE.Group();G.rotation.order='YXZ';
 const U={};for(const k of['uT','uFlap','uFold','uFly','uJaw','uLook','uNod','uTail','uKiv'])U[k]={value:0};U.uFold.value=1;U.uKiv.value=t.kiv||0;U.uJp={value:V(...g.j.J)};U.uHip={value:HIP};U.uLeg={value:[0,0,0,0]};
 const M=THREE.MeshStandardMaterial,D=2,R_=RENK[rk]?.c||[1,1,1];
 const mats={skin:new M({map:g.r,normalMap:g.nm,normalScale:new THREE.Vector2(1.15,1.15),roughness:t.puruz,metalness:.05}),hard:new M({vertexColors:true,roughness:.38,side:D}),mem:new M({vertexColors:true,map:g.zar,bumpMap:g.zar,bumpScale:.9,side:D,roughness:.82,emissive:t.zar,emissiveMap:g.zar,emissiveIntensity:.22,...(t.yirtik?{alphaMap:g.yir,alphaTest:.5}:{})}),eye:new M({map:g.gz,emissiveMap:g.gz,emissive:'#fff',emissiveIntensity:.55,roughness:.1})};
 mats.skin.color.setRGB(...R_.map((v,i)=>v*(t.ten?.[i]??1)));mats.mem.color.setRGB(...R_);mats.mem.emissive.multiply(mats.mem.color);
 const dep=patch(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side:D}),U);
 for(const k in mats){const m=new THREE.Mesh(g[k],patch(mats[k],U));m.castShadow=k!=='eye';m.receiveShadow=k==='skin';m.customDepthMaterial=dep;m.frustumCulled=false;G.add(m)}
 if(!riderGeo){setQ(.55);riderMat=new M({vertexColors:true,roughness:.65,side:D});riderGeo=merged(rider({cape:.95,capeDrop:.3}),riderMat).geometry;setQ(1)}
 const R=new THREE.Mesh(riderGeo,riderMat);R.castShadow=true;R.scale.setScalar(1.15);R.position.copy(SEAT);R.visible=false;G.add(R);
 let ph=Math.random()*6,walk=0,tail=Math.random()*9;
 return{G,U,kind,rider:R,golge(v){for(const m of G.children)if(m!==R&&m.material!==mats.eye)m.castShadow=v},jaw:0,look:0,nod:0,flash(c){for(const k of['skin','hard'])mats[k].emissive.set(c||'#000')},
  // s: {fly 0-1, speed, climb, dash}
  update(dt,s){const L=(u,v,r)=>u.value+=(v-u.value)*Math.min(1,dt*r);L(U.uFold,s.fly?0:1,5);L(U.uFly,s.fly?1:0,5);
   const rate=s.dash?13:s.climb>1?9:s.speed>14?4.2:6.2;ph+=dt*rate;U.uT.value=ph;const amp=s.dash?.6:s.speed>14&&s.climb<=1?.24:.5;L(U.uFlap,.1+Math.sin(ph)*amp,14);
   tail+=dt*(1.2+s.speed*.06);U.uTail.value=tail;walk+=dt*Math.min(s.speed,14)*.85;const w=s.fly?0:Math.min(1,s.speed/4)*.5;const T=[0,Math.PI,Math.PI,0];
   U.uLeg.value=U.uLeg.value.map((o,i)=>{const v=s.fly?(i<2?.95:.7):Math.sin(walk+T[i])*w;return o+(v-o)*Math.min(1,dt*9)});
   this.jaw=Math.max(0,this.jaw-dt*1.6);L(U.uJaw,this.jaw>0?.5:0,16);L(U.uLook,this.look,6);L(U.uNod,this.nod+(s.fly?-.25:Math.sin(tail*.7)*.04),5)},
  mouth(v){const a=g.j.agiz,f=(a[2]-1.4)**2;v.set(U.uLook.value*f*.16,a[1]+U.uNod.value*f*.13,a[2]+.2);return G.localToWorld(v)}}}
