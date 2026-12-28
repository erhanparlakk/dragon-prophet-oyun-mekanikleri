// Ejderha turleri ve tek parcada cizilen, golgelendiricide hareket eden model
import {THREE,V,dragon,rider,setQ,scaleC,scaleN,waterN} from './lib.js';

export const TIP={alev:{ad:'Alev',renk:'#ff7a3c',yener:'doga'},doga:{ad:'Doğa',renk:'#a9c94a',yener:'firtina'},firtina:{ad:'Fırtına',renk:'#4fd0e0',yener:'golge'},golge:{ad:'Gölge',renk:'#b98bff',yener:'alev'}};
export const TUR={
 alaz:{ad:'Alaz',tip:'alev',can:110,guc:9,hiz:27,horns:'sweep',spike:.5,
  pal:{top:'#5a141a',side:'#a02a22',bot:'#e0b070',horn:'#cdb48a',mem:'#d8552a',memD:'#5a1518',eye:'#ffb300'}},
 yosun:{ad:'Yosunboynuz',tip:'doga',can:135,guc:9,hiz:24,horns:'ram',spike:.62,
  pal:{top:'#1c3018',side:'#557a2c',bot:'#d8cf92',horn:'#8a6846',mem:'#a3a83c',memD:'#33441a',eye:'#ffcf30'}},
 firtina:{ad:'Fırtına Taçlı',tip:'firtina',can:115,guc:11,hiz:31,horns:'crown',spike:.55,
  pal:{top:'#123f63',side:'#1f6f8f',bot:'#cfe6dc',horn:'#c7dbe4',mem:'#36a7b5',memD:'#0f3550',eye:'#8dff6a'}},
 gece:{ad:'Gecepençe',tip:'golge',can:125,guc:13,hiz:29,horns:'sweep',spike:.7,
  pal:{top:'#17142a',side:'#3b3560',bot:'#8d82a8',horn:'#ddd6ef',mem:'#7a3fae',memD:'#1a1230',eye:'#d86bff'}}
};

// ayni malzemeli parcalari tek geometride topla
function collect(root,sel){root.updateMatrixWorld(true);const o={pos:[],nor:[],uv:[],col:[],k:[],ix:[]};const c=new THREE.Color(),v=V(0,0,0),nm=new THREE.Matrix3();
 root.traverse(m=>{if(!m.isMesh||!sel(m))return;const g=m.geometry,p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,cl=g.attributes.color,base=o.pos.length/3;let q=m,k=0;while(q){if(q.userData.part!==undefined){k=q.userData.part;break}q=q.parent}
  nm.getNormalMatrix(m.matrixWorld);const tint=m.material.color;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(m.matrixWorld);o.pos.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();o.nor.push(v.x,v.y,v.z);o.uv.push(u?u.getX(i):0,u?u.getY(i):0);c.set('#fff');if(cl)c.setRGB(cl.getX(i),cl.getY(i),cl.getZ(i));c.multiply(tint);o.col.push(c.r,c.g,c.b);o.k.push(k)}
  const flip=m.matrixWorld.determinant()<0,I=g.index?g.index.array:[...Array(p.count).keys()];for(let i=0;i<I.length;i+=3)flip?o.ix.push(I[i]+base,I[i+2]+base,I[i+1]+base):o.ix.push(I[i]+base,I[i+1]+base,I[i+2]+base)});return o}
function geo(o,f){const g=new THREE.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new THREE.Float32BufferAttribute(a,s));A('position',o.pos,3);A('normal',o.nor,3);A('uv',o.uv,2);A('color',o.col,3);A('aK',o.k,1);if(f){A('aFold',f.pos,3);A('aFoldN',f.nor,3)}g.setIndex(o.ix);return g}
export function merged(root,mat){const m=new THREE.Mesh(geo(collect(root,()=>true)),mat);m.castShadow=m.receiveShadow=true;return m}

const OPEN={S:V(.5,2.35,1.0),E:V(2.0,3.1,1.35),W:V(3.8,3.3,2.0),T:[V(8.4,3.0,.6),V(7.4,2.5,-1.6),V(5.7,2.1,-2.9),V(3.6,1.95,-3.1)],B:V(.45,2.0,-2.0),billow:.45};
const FOLD={S:V(.5,2.35,1.0),E:V(1.35,3.5,.1),W:V(1.4,3.65,1.5),T:[V(1.8,2.3,-3.6),V(1.6,2.0,-3.1),V(1.35,1.8,-2.6),V(1.1,1.7,-2.1)],B:V(.55,1.9,-1.9),billow:.06,arch:.13};
const HIP=[V(.5,1.8,-1.7),V(-.5,1.8,-1.7),V(.5,1.9,.9),V(-.5,1.9,.9)];
const LEGS=[1,-1].map(e=>({p:[V(e*.5,1.8,-1.7),V(e*1.05,1.35,-1.0),V(e*.9,.6,-1.9),V(e*.9,.13,-1.45)],s:1.05})).concat([1,-1].map(e=>({p:[V(e*.5,1.9,.9),V(e*.9,1.15,.6),V(e*.75,.45,.95),V(e*.78,.13,1.2)],s:.9})));
export const SEAT=V(0,2.86,.5);

const cache={};
function parts(kind){if(cache[kind])return cache[kind];const t=TUR[kind];setQ(.42);
 const mk=w=>dragon({pal:t.pal,horns:t.horns,spike:t.spike,nSpike:36,saddle:[.6,.76],jaw:.04,headDir:V(0,-.12,1),wingL:w,wingR:w,legs:LEGS,
  spine:[V(0,1.0,-9.4),V(0,.95,-7.7),V(0,1.1,-6),V(0,1.5,-4.3),V(0,1.95,-2.6),V(0,2.05,-1.2),V(0,2.1,.4),V(0,2.45,1.5),V(0,3.1,2.35),V(0,3.75,3.0),V(0,3.95,3.6)]});
 const a=mk(OPEN),b=mk(FOLD);const skin=m=>m.material.map===scaleC,mem=m=>!skin(m)&&m.material.normalMap===waterN&&m.material.vertexColors,eye=m=>!!m.material.emissiveMap,hard=m=>!skin(m)&&!mem(m)&&!eye(m);
 let em;a.traverse(m=>{if(m.isMesh&&eye(m))em=m.material});
 const J=a.userData.J.getWorldPosition(V(0,0,0));
 const r={J,em};for(const[n,s]of Object.entries({skin,mem,eye,hard}))r[n]=geo(collect(a,s),collect(b,s));
 setQ(1);return cache[kind]=r}

const HEAD=`attribute float aK;attribute vec3 aFold,aFoldN;uniform float uT,uFlap,uFold,uFly,uJaw,uLook,uNod,uTail;uniform vec3 uJp;uniform vec3 uHip[4];uniform float uLeg[4];
void rot(inout vec2 a,float r){float c=cos(r),s=sin(r);a=vec2(a.x*c-a.y*s,a.x*s+a.y*c);}
void df(inout vec3 p,inout vec3 n){p=mix(p,aFold,uFold);n=normalize(mix(n,aFoldN,uFold)+1e-5);
 if(aK>.5&&aK<1.5){float e=sign(p.x),d=max(abs(p.x)-.5,0.);float a=e*(1.-uFold)*(uFlap*min(1.,d)+(cos(uT)*.055*uFly)*d);vec2 c=vec2(e*.5,2.35);p.xy-=c;rot(p.xy,a);p.xy+=c;rot(n.xy,a);}
 else if(aK>1.5&&aK<2.5){p-=uJp;rot(p.yz,-uJaw);p+=uJp;rot(n.yz,-uJaw);}
 else if(aK>2.5){int i=int(aK-2.5);vec3 h=uHip[i];float a=uLeg[i];p-=h;rot(p.yz,a);p+=h;rot(n.yz,a);}
 float b=max(-p.z-1.7,0.);p.x+=sin(uTail+p.z*.42)*b*b*.016;p.y+=sin(uTail*.8+p.z*.5)*b*b*.009;
 float f=max(p.z-1.4,0.);p.x+=uLook*f*f*.16;p.y+=uNod*f*f*.13;}`;
function patch(m,U){m.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+HEAD);
  if(m.isMeshDepthMaterial)s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position,dn=vec3(0.,1.,0.);df(transformed,dn);');
  else s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>','vec3 objectNormal=normal,dpos=position;df(dpos,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=dpos;')};m.customProgramCacheKey=()=>'ejder'+m.type;return m}

let riderGeo,riderMat;
export function makeDragon(kind){const g=parts(kind),t=TUR[kind],G=new THREE.Group();G.rotation.order='YXZ';
 const U={};for(const k of['uT','uFlap','uFold','uFly','uJaw','uLook','uNod','uTail'])U[k]={value:0};U.uFold.value=1;U.uJp={value:g.J};U.uHip={value:HIP};U.uLeg={value:[0,0,0,0]};
 const M=THREE.MeshStandardMaterial,D=2;
 const mats={skin:new M({vertexColors:true,map:scaleC,normalMap:scaleN,roughness:.48,metalness:.1,side:D}),hard:new M({vertexColors:true,roughness:.4,side:D}),mem:new M({vertexColors:true,side:D,roughness:.62,emissive:t.pal.mem,emissiveIntensity:.2}),eye:new M({map:g.em.map,emissiveMap:g.em.map,emissive:'#fff',emissiveIntensity:.8,roughness:.1})};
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
  mouth(v){v.set(U.uLook.value*1.6,3.75+U.uNod.value*1.6,5.4);return G.localToWorld(v)}}}
