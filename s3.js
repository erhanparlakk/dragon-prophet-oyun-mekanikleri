export default L=>{const{THREE,V,R,seed,noise,fbm,mix,ss,loft,mesh,dragon,cloud,terrain,waterN,sc,cam,light,point,C,RED,GREEN,DARK}=L;seed(5);
 light({top:'#4b86c8',mid:'#9fd0ee',hor:'#fff0cf',sun:V(.1,.55,-1),sunC:'#ffe9c0',sunL:'#ffe6bd',si:3.6,lpos:V(.45,1,.55),hs:'#a8c8ff',hg:'#6a4a3a',hi:.75,fog:'#8fa9bf',fd:.011,env:.42,cirrus:.8,tgt:V(0,1,-2),box:15});
 const hf=(x,z)=>(fbm(x*.5,z*.5,5)-.5)*.5-ss(0,9,z)*.6;
 terrain(sc,[60,60],280,hf,(x,y,z)=>C('#6b584c').lerp(C('#a08466'),fbm(x*.6,z*.6,4)*1.2).multiplyScalar(.9),{uv:.22});
 // magara kabugu, arkada acik agiz
 const rk=new THREE.MeshStandardMaterial({color:'#8a6f60',roughness:.95,side:2,normalMap:waterN,normalScale:new THREE.Vector2(.8,.8)});
 const g=new THREE.SphereGeometry(20,420,260),p=g.attributes.position;const ix=[];for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const f=1-.3*fbm(x*.22+9,y*.3+z*.22,6)*(1-Math.abs(fbm(x*.35,z*.35+y*.35,5)*2-1));p.setXYZ(i,x*f*1.05,y*f*.72,z*f*.9)}
 const cl=[],uv=g.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);const o=Math.hypot((x-1.2)/7.2,(y-3)/5.6)+(fbm(x*.45+2,y*.45,4)-.5)*.55;const v=z>5?0:z>0?1:ss(.93,1.07,o);const k=.62+.5*fbm(x*.5,y*.9+z*.4,4);cl.push(k,k,k,v);uv.setXY(i,(x+z)*.13,y*.13)}
 g.setAttribute('color',new THREE.Float32BufferAttribute(cl,4));rk.vertexColors=true;rk.alphaTest=.5;g.computeVertexNormals();const cave=mesh(g,rk);cave.castShadow=false;sc.add(cave);
 // manzara
 const far=terrain(sc,[600,260],240,(x,z)=>-24+44*(1-Math.abs(fbm(x*.02+8,z*.02,6)*2-1))**3*ss(60,-40,z),(x,y,z,n)=>C('#6d9444').lerp(C('#8d7a6a'),ss(.88,.6,n)),{uv:.03});far.position.z=-190;sc.fog.density=.0045;
 for(let i=0;i<7;i++)cloud(sc,V((R()-.5)*150,-6+R()*22,-80-R()*60),20,4,.6);
 const rock=(x,z,r,h)=>{const g=new THREE.CylinderGeometry(r*.92,r*1.15,h,40,8),p=g.attributes.position;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i),f=.86+.3*fbm(a*1.1+x*3,b*1.4+c*1.1,5);p.setXYZ(i,a*f,b>h/2-.01?b+(fbm(a+x,c,3)-.5)*.12:b,c*f)}g.computeVertexNormals();const m=mesh(g,new THREE.MeshStandardMaterial({color:'#9a8271',roughness:.9,normalMap:waterN,normalScale:new THREE.Vector2(.6,.6)}));m.position.set(x,h/2-.2,z);sc.add(m)};
 rock(-4.6,-2.2,2.9,1.0);rock(5.0,-3.6,3.0,1.7);
 // kristal
 const cr=(x,y,z,c,n,s=1)=>{for(let i=0;i<n;i++){const h=(.5+R()*1.1)*s,m=mesh(new THREE.CylinderGeometry(.0,.13*s,h,6),new THREE.MeshPhysicalMaterial({color:c,emissive:c,emissiveIntensity:.9,roughness:.15}));const b=mesh(new THREE.CylinderGeometry(.13*s,.09*s,h*.8,6),m.material);b.position.y=-h*.9;m.add(b);m.position.set(x+(R()-.5)*.9*s,y+h*.8,z+(R()-.5)*.7*s);m.rotation.set((R()-.5)*.8,0,(R()-.5)*.8);sc.add(m)}point(V(x,y+1.2,z+.6),c,14*s,8)};
 cr(-8.2,0,-1.2,'#3fd0ff',9,1.3);cr(8.6,0,-1.0,'#b45cff',8,1.3);cr(1.7,0,-6.2,'#3fd0ff',6);
 point(V(-2,4,5),'#ffc890',50,16);point(V(4.5,4,3.5),'#ffc890',40,14);
 const fold=(y=0)=>({S:V(.5,2.35+y,.95),E:V(1.35,3.5+y,.1),W:V(1.35,3.6+y,1.5),T:[V(1.75,2.2+y,-3.6),V(1.55,1.9+y,-3.1),V(1.3,1.7+y,-2.6),V(1.05,1.6+y,-2.1)],B:V(.55,1.9+y,-1.9),billow:.06,arch:.13});
 const st=(o)=>dragon({spine:[V(3.4,.2,-2.6),V(3.2,.18,-4.2),V(2.0,.3,-5.3),V(.7,.8,-4.7),V(0,1.75,-2.6),V(0,2.05,-1.2),V(0,2.1,.4),V(0,2.5,1.5),V(o.nx*.5,3.4,2.1),V(o.nx,4.05,2.6),V(o.nx*1.15,4.2,3.15)],wingL:o.w||fold(),wingR:o.w||fold(),
  legs:[{p:[V(.5,1.8,-1.7),V(1.05,1.35,-1.0),V(.9,.6,-1.9),V(.9,.13,-1.45)],s:1.05},{p:[V(-.5,1.8,-1.7),V(-1.05,1.35,-1.0),V(-.9,.6,-1.9),V(-.9,.13,-1.45)],s:1.05},{p:[V(.5,1.9,.9),V(.9,1.15,.6),V(.75,.45,.95),V(.78,.13,1.2)],s:.9},{p:[V(-.5,1.9,.9),V(-.9,1.15,.6),V(-.75,.45,.95),V(-.78,.13,1.2)],s:.9}],...o});
 const a=st({pal:GREEN,horns:'ram',nx:.5,headDir:V(.35,-.28,1),jaw:.06,spike:.7,nSpike:34});a.position.set(-4.4,.75,-2.2);a.rotation.y=.5;a.scale.setScalar(.92);sc.add(a);
 const up={S:V(.5,2.35,.95),E:V(1.7,3.9,.3),W:V(2.6,5.0,.9),T:[V(5.2,5.6,-1.6),V(5.0,3.9,-2.4),V(4.0,2.7,-2.9),V(2.6,1.9,-2.8)],B:V(.55,1.9,-1.9),billow:.35,arch:.1};
 const b=st({pal:DARK,horns:'sweep',nx:-.3,headDir:V(-.3,-.25,1),jaw:.34,w:up,glow:.4});b.position.set(4.7,1.45,-3.6);b.rotation.y=-.42;b.scale.setScalar(.9);sc.add(b);
 // yavru
 const c=dragon({pal:RED,horns:'sweep',head:1.28,face:1.35,spine:[V(1.9,.15,-1.2),V(1.6,.15,-2.2),V(.9,.2,-2.6),V(.2,.4,-2.2),V(0,.95,-1.3),V(0,1.1,-.6),V(0,1.15,.2),V(0,1.4,.75),V(0,1.8,1.0),V(0,2.05,1.2),V(0,2.1,1.4)],rad:[[.03],[.08],[.14],[.24],[.42],[.5],[.55],[.45],[.36],[.34],[.34]],headDir:V(-.25,.02,1),jaw:.1,spike:.28,nSpike:26,
  wingL:{S:V(.35,1.35,.4),E:V(.9,2.0,.1),W:V(1.4,2.35,.3),T:[V(2.4,2.5,-.6),V(2.3,1.8,-.9),V(1.9,1.35,-1.1),V(1.2,1.1,-1.1)],B:V(.35,1.1,-.8),billow:.15},wingR:{S:V(.35,1.35,.4),E:V(.9,2.0,.1),W:V(1.4,2.35,.3),T:[V(2.4,2.5,-.6),V(2.3,1.8,-.9),V(1.9,1.35,-1.1),V(1.2,1.1,-1.1)],B:V(.35,1.1,-.8),billow:.15},
  legs:[[.35,-.9,-.6,-1.0,-.75],[-.35,-.9,-.6,-1.0,-.75],[.32,.5,.4,.5,.65],[-.32,.5,.4,.5,.65]].map(([x,z,k,an,f])=>({p:[V(x,.95,z),V(x*1.6,.65,k),V(x*1.5,.3,an),V(x*1.5,.09,f)],s:.62}))});c.position.set(.7,0,1.9);c.rotation.y=.62;c.scale.setScalar(.78);sc.add(c);
 cam.fov=44;cam.position.set(1.7,2.9,12.4);cam.lookAt(1.7,2.7,-2);cam.updateProjectionMatrix();return .3}
