export default L=>{const{THREE,V,R,seed,noise,fbm,mix,ss,loft,mesh,dragon,rider,cloud,trees,terrain,sc,cam,light,point,C,BLUE}=L;seed(23);
 const sun=V(.55,.13,-1);light({top:'#2a2f6b',mid:'#b0628f',hor:'#ffb36b',sun,sunC:'#ffb060',sunL:'#ffd2a0',si:3.4,lpos:V(.75,.6,.75),hs:'#b7a6ff',hg:'#7a5a4a',hi:1.0,fog:'#d79a94',fd:.0055,env:.8,cloud:'#ffc3a8',cirrus:.8,tgt:V(0,2,0),box:13});
 const hf=(x,z)=>{const d=Math.hypot(x,z+1);return ss(9,30,d)*(-14)+(fbm(x*.16+5,z*.16,5)-.5)*1.5*ss(2,7,d)+(fbm(x*.9,z*.9,4)-.5)*.35};
 terrain(sc,[70,70],320,hf,(x,y,z,n)=>{const c=C('#5b6f38').lerp(C('#a3a052'),noise(x*.5,z*.5));c.lerp(C('#8a6d5c').lerp(C('#5b4650'),noise(x,z)),ss(.9,.74,n));c.lerp(C('#8c7355'),ss(5,2.5,Math.hypot(x,z))*.75*noise(x*2,z*2+3));return c},{uv:.2});
 const far=(x,z)=>{const f=1-Math.abs(fbm(x*.012+3,z*.012,6)*2-1);return -45+75*f**3*ss(20,150,Math.hypot(x,z))};
 const F=terrain(sc,[900,420],300,(x,z)=>far(x,z-250),(x,y,z,n)=>C('#43365c').lerp(C('#7d5a6c'),n),{uv:.03});F.position.z=-250;
 for(let i=0;i<14;i++)cloud(sc,V((R()-.5)*260,-22+R()*10,-60-R()*160),34,5,.55,'#ffc9b8');
 // cim
 const bl=new THREE.ConeGeometry(.022,.42,3);bl.translate(0,.2,0);const N=16000,gi=new THREE.InstancedMesh(bl,new THREE.MeshStandardMaterial({color:'#fff',roughness:.8}),N),q=new THREE.Object3D();for(let i=0;i<N;i++){const a=R()*7,r=1.5+R()*13,x=Math.cos(a)*r,z=Math.sin(a)*r;const k=ss(.35,.6,noise(x*.6+9,z*.6));q.position.set(x,hf(x,z)-.05,z);q.rotation.set((R()-.5)*.7,R()*6,.25+(R()-.5)*.6);q.scale.setScalar(k*(.6+R()*.9)+.001);q.updateMatrix();gi.setMatrixAt(i,q.matrix);gi.setColorAt(i,C('#5f7a30').lerp(C('#d3bb62'),R()))}gi.receiveShadow=true;sc.add(gi);
 const rk=new THREE.MeshStandardMaterial({color:'#86707a',roughness:.95,flatShading:true});for(let i=0;i<34;i++){const a=R()*7,r=6+R()*7,x=Math.cos(a)*r,z=Math.sin(a)*r;if(z>4&&Math.abs(x)<7)continue;const g=new THREE.IcosahedronGeometry(.3+R()*.8,2),p=g.attributes.position;for(let j=0;j<p.count;j++){const f=.7+.6*noise(p.getX(j)*2+i*3,p.getY(j)*2+p.getZ(j)*2+9);p.setXYZ(j,p.getX(j)*f,p.getY(j)*f*.8,p.getZ(j)*f)}g.computeVertexNormals();const m=mesh(g,rk);m.position.set(x,hf(x,z)+.1,z);sc.add(m)}
 const wing=(k)=>({S:V(.5,3.0,.35),E:V(1.9,4.6,-.3),W:V(3.1,6.1+k,.1),T:[V(6.9,7.4+k,-.9),V(7.0,5.0+k,-1.6),V(5.9,3.1+k*.5,-2.1),V(3.9,2.0,-2.4)],B:V(.5,1.9,-2.3),billow:.5,arch:.12});
 const D=dragon({pal:BLUE,horns:'crown',spine:[V(4.2,.35,-3.6),V(3.6,.22,-5),V(2.2,.3,-5.7),V(.8,.75,-4.9),V(.1,1.6,-3.0),V(0,2.0,-1.6),V(0,2.85,-.1),V(0,3.7,.7),V(-.05,4.6,1.3),V(-.2,5.25,2.0),V(-.4,5.45,2.6)],headDir:V(-.75,-.22,1),roll:.1,jaw:.52,head:1.12,wingL:wing(.2),wingR:wing(-.1),spike:.6,saddle:[.6,.78],glow:.25,
  legs:[{p:[V(.5,1.8,-1.6),V(1.05,1.35,-.7),V(.95,.6,-1.6),V(.95,.13,-1.1)],s:1.15},{p:[V(-.5,1.8,-1.6),V(-1.05,1.35,-.7),V(-.95,.6,-1.6),V(-.95,.13,-1.1)],s:1.15},{p:[V(.5,2.7,.5),V(1.1,2.2,.75),V(1.0,2.0,1.55),V(1.0,1.75,1.75)],curl:.8,s:.85,fwd:V(.2,-.2,1)},{p:[V(-.5,2.7,.5),V(-1.15,2.4,.8),V(-1.15,2.5,1.6),V(-1.15,2.35,1.85)],curl:.8,s:.85,fwd:V(-.2,-.1,1)}]});
 const ri=rider({cloth:'#c8492c',cape:.95,capeDrop:.35});ri.position.set(0,3.95,.0);ri.rotation.x=-.42;ri.scale.setScalar(1.1);D.add(ri);
 const rope=new THREE.MeshStandardMaterial({color:'#ffe9a8',emissive:'#ffb63a',emissiveIntensity:1.6});for(const e of[-1,1])D.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(V(e*.1,4.35,.5),V(e*.7,4.5,1.3),V(e*.36-.3,5.2,2.5)),40,.022,8),rope));
 D.rotation.y=1.02;D.position.set(-1.3,0,-.6);sc.add(D);
 // toz
 for(let i=0;i<9;i++)cloud(sc,V(-1.2+(R()-.5)*5,.15,-.5+(R()-.5)*3),.9,2,.22,'#e8c2a0');
 cam.fov=44;cam.position.set(1.6,2.1,11.6);cam.lookAt(.9,3.5,0);cam.updateProjectionMatrix();return .25}
