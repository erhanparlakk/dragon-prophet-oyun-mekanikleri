// Ada, deniz, gokyuzu ve yerlesimler
import {THREE,V,R,seed,noise,fbm,mix,ss,sky,cloud,trees,terrain,waterN,horn} from './lib.js';
import {merged} from './ejderha.js';
export const IN={x:-15,z:86},CZ=-90,SZ=860,SEG=220;
export const YER={yosun:{x:92,z:28},firtina:{x:-118,z:-62},gece:{x:70,z:-330}};
const C=x=>new THREE.Color(x);
function raw(x,z){const n=fbm(x*.014+3,z*.014+8,4)-.47;let d=Math.hypot(x,z*1.12)/175+n*.55;const land=ss(1.02,.8,d);let h=-15+land*20+ss(.9,.3,d)*(4+(fbm(x*.03,z*.03,4)-.3)*16);
 const md=Math.hypot(x-15,z+72)/82;const ridge=1-Math.abs(fbm(x*.022+4,z*.022,5)*2-1);h+=ss(1,.05,md)*(18+62*ridge*ridge)*land;
 const me=Math.hypot(x-YER.firtina.x,(z-YER.firtina.z))/32+(fbm(x*.07,z*.07,3)-.47)*.5;h=mix(h,34+(fbm(x*.06,z*.06,3)-.5)*3,ss(1.12,.85,me));
 for(const[a,b,r,t]of[[70,-330,62,16],[-210,-250,42,26],[235,-130,48,30],[-265,40,38,22],[190,150,30,12]]){const q=Math.hypot(x-a,z-b)/r+(fbm(x*.03+a,z*.03,4)-.47)*.9;if(q<1.2)h=Math.max(h,-15+ss(1.05,.72,q)*19+ss(.75,.1,q)*t*(1.4*(1-Math.abs(fbm(x*.045,z*.045,4)*2-1))-.35))}
 const flat=(p,r,y)=>{const q=Math.hypot(x-p.x,z-p.z)/r;h=mix(h,y+(noise(x*.2,z*.2)-.5)*.5,ss(1.25,.7,q))};flat(IN,30,7);flat(YER.yosun,30,8);flat(YER.gece,20,7);return h}
const N=SEG+1,H=new Float32Array(N*N);
export function height(x,z){const u=(x/SZ+.5)*SEG,v=((z-CZ)/SZ+.5)*SEG;if(u<0||v<0||u>=SEG||v>=SEG)return -15;const i=u|0,j=v|0,a=u-i,b=v-j,k=j*N+i;return (H[k]*(1-a)+H[k+1]*a)*(1-b)+(H[k+N]*(1-a)+H[k+N+1]*a)*b}
export const ground=(x,z)=>Math.max(height(x,z),.25);

export function build(sc,ren){seed(41);
 for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=raw((i/SEG-.5)*SZ,(j/SEG-.5)*SZ+CZ);
 const sun=V(-.62,.42,-.66).normalize();
 // gokyuzunu bir kez kup haritaya cizip oyle kullan
 const S=new THREE.Scene();sky(S,{top:'#2b6cc0',mid:'#86c0ea',hor:'#ffe6c2',sun,sunC:'#ffdcaa',cloud:'#fff',cirrus:.55});
 const rt=new THREE.WebGLCubeRenderTarget(768,{type:THREE.HalfFloatType,generateMipmaps:false});const cc=new THREE.CubeCamera(1,2000,rt);cc.update(ren,S);sc.background=rt.texture;
 const pm=new THREE.PMREMGenerator(ren);sc.environment=pm.fromScene(S,0,1,2000).texture;sc.environmentIntensity=.7;
 sc.fog=new THREE.FogExp2('#c9dfec',.0021);sc.add(new THREE.HemisphereLight('#cfe6ff','#8a8f68',1.15));
 const L=new THREE.DirectionalLight('#ffe6c4',3.3);L.castShadow=true;L.shadow.mapSize.set(1024,1024);Object.assign(L.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:1,far:170});L.shadow.bias=-.001;L.shadow.normalBias=.08;sc.add(L,L.target);
 const g1=C('#4f8a35'),g2=C('#93b34c'),r1=C('#ad8765'),r2=C('#6d5447'),sand=C('#ecdcaa'),snow=C('#f2f5fa'),dk=C('#4c4458');
 const T=terrain(sc,[SZ,SZ],SEG,(x,z)=>H[Math.round((z/SZ+.5)*SEG)*N+Math.round((x/SZ+.5)*SEG)],(x,y,z,n)=>{const wz=z+CZ;const c=g1.clone().lerp(g2,noise(x*.05,wz*.05));const night=ss(95,60,Math.hypot(x-70,wz+330));if(night)c.lerp(C('#4a5a52'),night*.8);c.lerp(r1.clone().lerp(r2,noise(y*.3,x*.03)).lerp(dk,night*.8),ss(.86,.7,n));c.lerp(sand,ss(4.2,1.4,y));c.lerp(snow,ss(58,68,y)*ss(.45,.65,n));const p=ss(17,7,Math.hypot(x-IN.x,wz-IN.z-6))*noise(x*.3,wz*.3+4);c.lerp(C('#a88a62'),p*.9);return c},{uv:.06});T.position.z=CZ;T.castShadow=false;
 // deniz
 const wg=new THREE.PlaneGeometry(2600,2600,130,130);wg.rotateX(-Math.PI/2);const wp=wg.attributes.position,wc=[];for(let i=0;i<wp.count;i++){const h=height(wp.getX(i),wp.getZ(i)+CZ);const c=C('#0b6c93').lerp(C('#22b0b8'),ss(-13,-5,h)).lerp(C('#a5ecdc'),ss(-4,1,h));wc.push(c.r,c.g,c.b)}wg.setAttribute('color',new THREE.Float32BufferAttribute(wc,3));
 const wn=waterN.clone();wn.repeat.set(110,110);const W=new THREE.Mesh(wg,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.18,metalness:.05,normalMap:wn,normalScale:new THREE.Vector2(.4,.4)}));W.position.z=CZ;W.receiveShadow=false;sc.add(W);
 // agaclar, kayalar, otlar
 const slope=(x,z)=>Math.hypot(height(x+2,z)-height(x-2,z),height(x,z+2)-height(x,z-2))/4;const near=(x,z,r)=>[IN,...Object.values(YER)].some(p=>Math.hypot(x-p.x,z-p.z)<r);
 const tl=[];for(let i=0;i<20000&&tl.length<1000;i++){const x=(R()-.5)*640,z=(R()-.5)*640+CZ,h=height(x,z);if(h<4||h>46||slope(x,z)>.6||noise(x*.035,z*.035)<.42||near(x,z,24)||Math.hypot(x-IN.x,z-IN.z+20)<19)continue;tl.push([x,h-.4,z,1.7+R()*1.9])}trees(sc,tl,{az:true});
 const q=new THREE.Object3D(),inst=(g,m,n,f)=>{const I=new THREE.InstancedMesh(g,m,n);let k=0;for(let i=0;i<n*12&&k<n;i++)if(f(q,I,k)){q.updateMatrix();I.setMatrixAt(k++,q.matrix)}I.count=k;I.receiveShadow=true;sc.add(I);return I};
 const rg=new THREE.IcosahedronGeometry(1,1),rp=rg.attributes.position;for(let i=0;i<rp.count;i++){const f=.7+.6*noise(rp.getX(i)*2+7,rp.getY(i)*2+rp.getZ(i)*3+9);rp.setXYZ(i,rp.getX(i)*f,rp.getY(i)*f*.75,rp.getZ(i)*f)}rg.computeVertexNormals();
 inst(rg,new THREE.MeshStandardMaterial({color:'#96836f',roughness:.95,flatShading:true}),260,(o,I,k)=>{const x=(R()-.5)*620,z=(R()-.5)*620+CZ,h=height(x,z);if(h<.5||near(x,z,13))return 0;o.position.set(x,h,z);o.rotation.set(R(),R()*6,R());o.scale.setScalar(.5+R()*R()*4);return 1});
 const gg=new THREE.BufferGeometry(),gp=[],gi=[],gc=[];for(let b=0;b<5;b++){const a=b*.9,x=Math.cos(a)*.35*(b%3)/2,z=Math.sin(a)*.35*(b%3)/2,l=.16+.2*(b%2),k=gp.length/3,h=.7+.35*(b%3);gp.push(x-.06,0,z,x+.06,0,z,x+Math.cos(a)*l,h,z+Math.sin(a)*l);gi.push(k,k+1,k+2);gc.push(.45,.5,.4,.45,.5,.4,1.1,1.1,1)}gg.setAttribute('position',new THREE.Float32BufferAttribute(gp,3));gg.setAttribute('normal',new THREE.Float32BufferAttribute(gp.map((_,i)=>i%3===1?1:0),3));gg.setAttribute('color',new THREE.Float32BufferAttribute(gc,3));gg.setIndex(gi);
 const G=inst(gg,new THREE.MeshStandardMaterial({vertexColors:true,side:2,roughness:.9}),9000,(o,I,k)=>{const hub=R()<.45?[IN,YER.yosun][R()*2|0]:null;const x=hub?hub.x+(R()-.5)*76:(R()-.5)*330,z=hub?hub.z+(R()-.5)*76:(R()-.5)*300,h=height(x,z);if(h<4||h>40||slope(x,z)>.45||Math.hypot(x-IN.x,z-IN.z-6)<8+R()*8)return 0;o.position.set(x,h-.05,z);o.rotation.set(0,R()*6,0);o.scale.setScalar(.8+R()*.9);I.setColorAt(k,C('#5f8f35').lerp(C('#cfc860'),R()*.8));return 1});
 // in: kaya kemeri, kristaller, ates
 const B=new THREE.Group(),mt=(c)=>new THREE.MeshStandardMaterial({color:c}),ad=(g,c,x,y,z,s)=>{const m=new THREE.Mesh(g,mt(c));m.position.set(x,y,z);if(s)m.scale.set(...s);B.add(m);return m};
 const hy=height(IN.x,IN.z-16);
 const dome=new THREE.SphereGeometry(13,48,30),dp=dome.attributes.position;for(let i=0;i<dp.count;i++){let x=dp.getX(i),y=dp.getY(i),z=dp.getZ(i);const f=.82+.42*fbm(x*.22+9,y*.22+z*.17+5,5);x*=f;y*=f*.95;z*=f;const o=Math.hypot(x/7.6,(y-1)/8.2);if(z>0&&o<1)z=mix(z,-4,ss(1,.8,o));dp.setXYZ(i,x,y,z)}dome.computeVertexNormals();
 ad(dome,'#937763',IN.x,hy-.5,IN.z-20);
 for(let i=0;i<9;i++){const a=i/8*Math.PI,m=ad(rg,'#7d6656',IN.x+Math.cos(a)*8.6,hy+Math.sin(a)*8.6,IN.z-9.5+(i%2)*.8,[2.1,2.3,1.9]);m.rotation.set(i,i*2,0)}
 // sahil kalesi
 const tw=(x,z,r,h)=>{const y=Math.max(height(x,z),0)-2;ad(new THREE.CylinderGeometry(r*.9,r,h,14),'#eadfca',x,y+h/2,z);ad(new THREE.CylinderGeometry(r*1.2,r,r*.7,14),'#d9ccb3',x,y+h,z);ad(new THREE.ConeGeometry(r*1.3,r*3.2,14),'#2f7396',x,y+h+r*1.9,z);for(let k=0;k<3;k++)ad(new THREE.BoxGeometry(.7,1.4,.3),'#4a4a5c',x+Math.sin(k*2.1)*r*.95,y+h*.55+k*2,z+Math.cos(k*2.1)*r*.95).rotation.y=k*2.1};
 for(const[a,b,r,h]of[[0,0,4.2,30],[9,4,3,20],[-8,3,3,22],[2,11,2.3,15],[-7,12,2.2,16]])tw(120+a,-40+b,r,h);
 const bm=merged(B,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88}));sc.add(bm);
 const cr=new THREE.MeshStandardMaterial({color:'#4fd8ff',emissive:'#2fb8ff',emissiveIntensity:1.3,roughness:.15});const cg=new THREE.OctahedronGeometry(1);cg.scale(.32,1.5,.32);
 inst(cg,cr,14,(o,I,k)=>{const e=k%2?1:-1;o.position.set(IN.x+e*(10.5+R()*2.4),hy+.8,IN.z-7+R()*3);o.rotation.set((R()-.5)*.8,R()*3,(R()-.5)*.9);o.scale.setScalar(.7+R()*.9);return 1});
 const cp=cr.clone();cp.color.set('#c48bff');cp.emissive.set('#8d3dff');const ch=height(YER.gece.x,YER.gece.z);inst(cg,cp,34,(o)=>{const a=R()*7,r=15+R()*12,x=YER.gece.x+Math.cos(a)*r,z=YER.gece.z+Math.sin(a)*r,h=height(x,z);if(h<1)return 0;o.position.set(x,h+.8,z);o.rotation.set((R()-.5)*.8,R()*3,(R()-.5)*.9);o.scale.setScalar(1+R()*1.7);return 1});
 for(let i=0;i<13;i++){const a=i/13*6.28;cloud(sc,V(Math.cos(a)*(260+R()*200),42+R()*50,CZ+Math.sin(a)*(260+R()*200)),44+R()*26,3,.62)}
 // kucuk harita resmi
 const mc=document.createElement('canvas');mc.width=mc.height=N;const mx=mc.getContext('2d'),im=mx.createImageData(N,N);for(let i=0;i<N*N;i++){const h=H[i];const c=h<0?[24,mix(98,165,ss(-14,0,h)),mix(135,175,ss(-14,0,h))]:h<3?[232,216,168]:h>55?[240,244,250]:h>30?[158,128,100]:[mix(92,140,h/30),mix(148,165,h/30),72];im.data.set([...c,255],i*4)}mx.putImageData(im,0,0);
 return{L,sun,map:mc,tick(t,p){wn.offset.set(t*.006,t*.004);L.target.position.copy(p);L.position.copy(p).addScaledVector(sun,80)}}}
