export default L=>{const{THREE,V,R,seed,noise,fbm,mix,ss,loft,mesh,dragon,rider,cloud,trees,terrain,waterN,sc,cam,light,C,RED}=L;seed(11);
 const sun=V(-.55,.3,-1);light({top:'#2f6fc0',mid:'#8fc4e8',hor:'#ffe2b8',sun,sunC:'#ffd9a0',sunL:'#ffe3bd',si:3.6,lpos:V(-.75,.75,-.1),hs:'#bfe0ff',hg:'#7a8a70',hi:1.1,fog:'#cfdfe8',fd:.0019,env:.75,cloud:'#ffffff',cirrus:.55,tgt:V(0,0,0),box:12});
 // deniz
 const wn=waterN.clone();wn.repeat.set(70,70);const w=new THREE.Mesh(new THREE.PlaneGeometry(1800,1800),new THREE.MeshPhysicalMaterial({color:'#1386a0',roughness:.16,metalness:.1,normalMap:wn,normalScale:new THREE.Vector2(.35,.35)}));w.rotation.x=-Math.PI/2;w.position.y=-40;sc.add(w);
 const isl=[[-75,-150,66,40],[85,-185,75,62],[5,-290,90,85],[-190,-290,80,60],[190,-330,90,75],[40,-75,30,14],[-40,-420,120,110]];
 const hf=(x,z)=>{let h=-16;for(const[a,b,rr,t]of isl){const d=Math.hypot(x-a,(z-b)*1.1)/rr+ (fbm(x*.03+a,z*.03,4)-.47)*1.1;const m=ss(1,.55,d);const pk=ss(.75,.0,d);h=Math.max(h,-16+m*(16+t*.25)+pk*t*(.35+.9*(1-Math.abs(fbm(x*.035,z*.035+a,5)*2-1))**2)*.9)}return h+(fbm(x*.12,z*.12,4)-.5)*3-40+2};
 const pal={s:C('#ead9a8'),g:C('#5d8f3a'),g2:C('#8bab4a'),r:C('#b08a68'),r2:C('#6e5548')};
 const T=terrain(sc,[640,520],420,(x,z)=>hf(x,z-250),(x,y,z,n)=>{const h=y+40;const c=pal.g.clone().lerp(pal.g2,noise(x*.09,z*.09));c.lerp(pal.r.clone().lerp(pal.r2,noise(y*.35,x*.02)),ss(.74,.56,n));c.lerp(pal.s,ss(3,1,h));c.lerp(C('#f4f6fa'),ss(62,74,h)*ss(.5,.7,n));return c},{uv:.05});T.position.z=-250;
 const tl=[];for(let i=0;i<9000;i++){const x=(R()-.5)*560,z=-20-R()*420,h=hf(x,z);if(h<-36||h>8)continue;const s=Math.hypot(hf(x+1,z)-h,hf(x,z+1)-h);if(s>.9||noise(x*.05,z*.05)<.4)continue;tl.push([x,h-.3,z,1.1+R()*1.3])}trees(sc,tl);
 // kale kuleleri
 const st=new THREE.MeshStandardMaterial({color:'#e8dcc6',roughness:.8}),rf=new THREE.MeshStandardMaterial({color:'#2d6f8e',roughness:.5});
 const tw=(x,z,r,h)=>{const y=hf(x,z)-3;const a=mesh(new THREE.CylinderGeometry(r*.9,r,h,16),st);a.position.set(x,y+h/2,z);const c=mesh(new THREE.CylinderGeometry(r*1.2,r,r*.7,16),st);c.position.set(x,y+h,z);const b=mesh(new THREE.ConeGeometry(r*1.3,r*3.2,16),rf);b.position.set(x,y+h+r*1.9,z);sc.add(a,b,c)};
 for(const[a,b,rr,h]of[[0,0,3.4,24],[7,3,2.4,16],[-7,2,2.4,18],[3,8,1.8,12],[-4,9,1.8,13],[12,8,1.6,10]])tw(-60+a,-134+b,rr,h);
 for(let i=0;i<13;i++)cloud(sc,V((R()-.5)*420,-14+R()*50,-170-R()*260),30+R()*22,5,.6);cloud(sc,V(-34,-16,-50),13,6,.45);cloud(sc,V(36,-15,-45),11,5,.4);
 const wing=u=>({S:V(.5,.45,1.0),E:V(2.0,1.25+u,1.35),W:V(3.7,1.35+u*1.6,2.0),T:[V(8.2,1.1+u*2.6,.7),V(7.2,.6+u*2,-1.5),V(5.6,.2+u*1.4,-2.8),V(3.6,.0+u*.8,-3.0)],B:V(.45,.1,-2.0),billow:.55});
 const D=dragon({pal:RED,spine:[V(1.6,.3,-9),V(.9,-.1,-7.4),V(.1,-.35,-5.8),V(-.2,-.25,-4),V(0,0,-2.2),V(0,.1,-.9),V(0,.15,.6),V(0,.3,1.9),V(.0,.8,3.1),V(-.1,1.35,4.0),V(-.3,1.7,4.7)],headDir:V(-.75,-.12,1),jaw:.2,wingL:wing(.55),wingR:wing(.7),saddle:[.6,.76],spike:.55,glow:.3,
  legs:[{p:[V(.5,-.2,-1.7),V(.85,-.75,-1.9),V(.7,-.75,-2.9),V(.7,-.85,-3.2)],fwd:V(0,-.35,-1),curl:.6,s:.95},{p:[V(-.5,-.2,-1.7),V(-.85,-.75,-1.9),V(-.7,-.75,-2.9),V(-.7,-.85,-3.2)],fwd:V(0,-.35,-1),curl:.6,s:.95},{p:[V(.5,-.3,1.1),V(.8,-.95,.7),V(.65,-1.15,1.2),V(.62,-1.3,1.35)],curl:.9,s:.75},{p:[V(-.5,-.3,1.1),V(-.8,-.95,.7),V(-.65,-1.15,1.2),V(-.62,-1.3,1.35)],curl:.9,s:.75}]});
 const ri=rider({cape:1.2,capeDrop:.12});ri.position.set(0,1.02,.95);ri.scale.setScalar(1.15);D.add(ri);
 const sd=mesh(loft([[V(0,.92,.35),.5,.16,.3],[V(0,.98,.7),.55,.1,.35],[V(0,1,1.2),.5,.1,.35],[V(0,1.05,1.5),.36,.22,.3]],{n:24,m:20,top:'#6b4025',bot:'#4a2a18',tex:.3}),new THREE.MeshStandardMaterial({vertexColors:true,roughness:.55}));D.add(sd);
 D.rotation.set(-.08,Math.PI-.95,.16,'YXZ');D.position.set(.6,.1,0);sc.add(D);
 cam.fov=46;cam.position.set(-.6,4.6,12.2);cam.lookAt(.6,.6,-6);cam.updateProjectionMatrix();return .22}
