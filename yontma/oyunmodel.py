"""Oyun modeli uretir: python3 oyunmodel.py <tur> <cikti klasoru>
Yontulan ejderhayi sadelestirir, pul ve renk ayrintisini dokulara pisirir, kanat acik/kapali pozlarini yazar."""
import sys,os,json;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import yont;from yont import *
from scipy.spatial import cKDTree
tur,cik=sys.argv[1],sys.argv[2];TB=int(sys.argv[3]) if len(sys.argv)>3 else 1024;os.makedirs(cik,exist_ok=True)
s=temiz();rng=np.random.default_rng(7);yont.Q=.42
g2=lambda x,y,z:A(z,x,y)   # oyun (x sol, y yukari, z ileri) -> yontma
b2=lambda e,P:[(x,e*y,z) for x,y,z in P]
OMURGA=[(1.,-9.4),(.95,-7.7),(1.1,-6),(1.5,-4.3),(1.95,-2.6),(2.05,-1.2),(2.1,.4),(2.45,1.5),(3.1,2.35),(3.72,3.0),(3.98,3.62)]
AC=dict(S=(.5,2.45,.95),E=(2.0,3.15,1.35),W=(3.8,3.35,2.0),T=[(8.4,3.05,.6),(7.4,2.55,-1.6),(5.7,2.15,-2.9),(3.6,1.95,-3.1)],B=(.42,2.05,-2.2),arch=.09,kab=.5)
KA=dict(S=(.5,2.45,.95),E=(1.35,3.5,.1),W=(1.4,3.6,1.5),T=[(1.85,2.3,-3.6),(1.62,2.0,-3.1),(1.38,1.8,-2.6),(1.12,1.7,-2.1)],B=(.55,1.9,-1.9),arch=.13,kab=.05)
C_={
'alaz':dict(r=[.03,.09,.18,.32,.56,.68,.74,.6,.43,.36,.34],ka=.25,
  K=dict(plakab=1.05,burun=.98,genis=1.06,dis=11,plaka=20,boynuz=lambda e:[dict(P=b2(e,[(-.15,.2,.34),(-.6,.33,.58),(-1.2,.42,.66),(-1.75,.36,.98)]),r=.135),dict(P=b2(e,[(-.3,.33,.16),(-.75,.5,.2),(-1.2,.55,.45)]),r=.085),dict(P=b2(e,[(-.32,.38,-.08),(-.66,.54,-.12),(-1.,.62,.0)]),r=.06)]),
  d=('#8a2c1a','#1d1211','#b87a42'),dk=dict(iri=5.5,ince=12.),bz=('#8d7a5e','#17100e'),goz=('#ffcf3a','#b03c04'),zar=('#6a2318','#d8481c'),diken=.42,yat=.8),
'yosun':dict(r=[.05,.14,.27,.46,.74,.88,.92,.74,.55,.46,.42],
  K=dict(plakab=.75,burun=.86,genis=1.22,yuk=1.12,dis=9,disb=1.15,plaka=16,boynuz=lambda e:[dict(P=b2(e,[(-.2,.26,.34),(-.6,.55,.42),(-.95,.74,.2),(-.85,.86,-.2),(-.5,.88,-.35)]),r=.17,o=.09),dict(P=b2(e,[(-.34,.3,.3),(-.8,.36,.42),(-1.15,.42,.36)]),r=.09)]),
  d=('#646146','#2a2c22','#9c8e64'),dk=dict(iri=4.,ince=9.,yosun='#647826',puruz=.6),bz=('#8a8069','#26211b'),goz=('#e8b23a','#7a4a10'),zar=('#574a30','#c08434'),diken=.5,yat=.5,kal=.46,yirtik=1),
'gece':dict(r=[.02,.06,.13,.24,.44,.56,.64,.5,.36,.3,.28],bs=.86,
  K=dict(plakab=1.2,burun=1.08,genis=.92,yuk=.92,dis=12,plaka=22,boynuz=lambda e:[dict(P=b2(e,[(-.15,.18,.33),(-.7,.26,.45),(-1.4,.32,.42),(-2.05,.28,.6)]),r=.11),dict(P=b2(e,[(-.28,.3,.18),(-.8,.44,.2),(-1.4,.48,.3)]),r=.075),dict(P=b2(e,[(-.3,.36,-.05),(-.7,.52,-.06),(-1.15,.56,.02)]),r=.055)]),
  d=('#474b58','#15161c','#77706f'),dk=dict(iri=5.5,ince=13.,puruz=.38),bz=('#6a645c','#0f0d0e'),goz=('#c9a0ff','#5a1aa8'),zar=('#3a1418','#a32226'),diken=.34,yat=1.,sir=.6,ikibacak=1),
'firtina':dict(r=[.04,.12,.22,.33,.45,.52,.55,.48,.41,.36,.34],kanatsiz=1,
  K=dict(plakab=.55,burun=.95,genis=1.,dis=11,disb=.85,plaka=12,boynuz=lambda e:[dict(P=b2(e,[(-.2,.2,.35),(-.6,.38,.75),(-1.2,.5,.95),(-1.7,.45,1.45)]),r=.09),dict(P=b2(e,[(-.62,.39,.76),(-.6,.55,1.1),(-.85,.6,1.45)]),r=.055),dict(P=b2(e,[(-1.15,.49,.94),(-1.05,.68,1.3),(-1.3,.75,1.65)]),r=.045)]),
  d=('#3f8a92','#12384a','#dcd8bc'),dk=dict(iri=5.,ince=11.,puruz=.3),bz=('#d8cfb4','#4a3d2c'),goz=('#f3dc7a','#1c7f70'),zar=('#1d6a78','#46c0bc'),diken=0)}[tur]
D=C_
if D.get('kanatsiz'): OMURGA=[(1.,-13.5),(.8,-11.4),(.95,-9.2),(1.25,-7.),(1.6,-4.8),(1.95,-2.6),(2.05,-1.2),(2.15,.4),(2.5,1.5),(3.1,2.35),(3.72,3.0),(3.98,3.62)];D['r']=[.02]+D['r'][:1]+D['r'][1:];D['r'][1]=.1
if D.get('ikibacak'): KA=dict(S=(.5,2.45,.95),E=(1.55,1.75,.55),W=(1.3,.2,1.75),T=[(2.3,3.3,-2.6),(2.05,2.8,-2.7),(1.75,2.2,-2.6),(1.4,1.8,-2.3)],B=(.5,1.9,-1.9),arch=.06,kab=.05)
o=Sekil();P=[(z,0,y) for y,z in OMURGA][::-1];rl=D['r'][::-1];CS,rr=o.zincir(P,rl,64,.18,(.8,.72,0,0,0));kr=[r_*.8 for r_ in rl[:-4]];o.zincir([(p[0]+.0,0,p[2]-r_*.36) for p,r_ in zip(P,rl)][:-4],kr,46,.16,(.25,.12,1,0,0))
for e in(1,-1): o.elip((.95,e*rl[4]*.62,2.3),(.72,rl[4]*.5,rl[4]*.72),k=.25,ch=(.6,.6,0,0,0))
bs=D.get('bs',1.);b=bas(o,D['K'],frame((1,0,-.12)),A(3.92,0,3.98),bs,.14)
HM=None
# bacaklar
BC=[]
for i,(e,arka) in enumerate([(1,1),(-1,1),(1,0),(-1,0)]):
    if D.get('ikibacak') and not arka: BC.append(None);continue
    q=[(.5,1.85,-1.7),(1.05,1.35,-1.0),(.9,.62,-1.9),(.9,.17,-1.45)] if arka else [(.5,1.9,.9),(.95,1.2,.6),(.8,.5,.95),(.82,.17,1.2)]
    BC.append(([g2(x*e,y,z) for x,y,z in q],(.44 if arka else .37)*{'yosun':1.22,'gece':.9,'firtina':.72}.get(tur,1)))
NM=boynuz('b',*D['bz']);M=dict(boynuz=NM,dis=dis_mat(),dil=sade('dil','#6b1f22'),goz=None)
for q in BC:
    if q: bacak(o,q[0],q[1],NM)
DM=deri('d',*D['d'],der=.03,sss=0,**D['dk'])
h=.0215;lo=(OMURGA[0][1]-.3,-1.75,-.12);hi=(5.75,1.75,5.);kes=lambda X:.02+.14*np.clip((4.05-X[...,0])/.3,0,1)
v,f,c=o.orgu(lo,hi,h,kesk=kes);print('yuksek',len(v),flush=True)
AT=lambda c:{'boyut':c[:,0],'koyu':c[:,1],'karin':c[:,2],'yol':c[:,3],'et':c[:,4]}
yuk=[ag('govde',v,f,DM,AT(c))];parca=[dict(v=v,cene=c[:,5],kol=None)]
# kanat kollari
def kol(p,e,o=None,r=.27):
    S_,E,B=[g2(q[0]*e,q[1],q[2]) for q in(p['S'],p['E'],p['W'])];U=[g2(x*e,y,z) for x,y,z in p['T']];G_=g2(p['B'][0]*e,*p['B'][1:]);seg=[(S_,E,r*1.1,r*.65),(E,B,r*.65,r*.45)];par=[]
    for u in U:
        m=B*.5+u*.5+A(0,0,np.linalg.norm(u-B)*p['arch']);F=lambda t,m=m,u=u:((1-t)**2)*B+2*t*(1-t)*m+t*t*u;par.append(F);t=np.linspace(0,1,7);C=[F(q) for q in t];w=[r*(.36*(1-q)**.8+.06) for q in t];seg+=[(C[i],C[i+1],w[i],w[i+1]) for i in range(6)]
    if o:
        ch=(.4,.6,0,0,0);o.kon(*seg[0][:2],r*1.2,r*.65,.2,ch);o.elip(S_*.62+E*.38,(np.linalg.norm(E-S_)*.38,r*.75,r*1.2),frame(E-S_),.15,ch);o.kon(E,B,r*.68,r*.46,.12,ch);o.elip(E*.65+B*.35,(np.linalg.norm(B-E)*.36,r*.5,r*.7),frame(B-E),.12,ch);o.elip(B,(r*.6,)*3,k=.1,ch=ch)
        for q in seg[2:]: o.kon(*q,.05,ch)
    d=unit(np.cross(U[0]-B,U[-1]-B));d=d if d[2]<0 else -d;return dict(S=S_,E=E,B=B,U=U,G=G_,par=par,seg=seg,d=d,kab=p['kab'],bol=np.linalg.norm(U[0]-B))
def katla(v,a,k):
    v=np.asarray(v,float);Ds=[];Fs=[]
    for (p,q,r1,r2),(p2,q2,_,_) in zip(a['seg'],k['seg']):
        d=q-p;t=np.clip((v-p)@d/(d@d),0,1);w=v-p-t[:,None]*d;Ds.append(np.linalg.norm(w,axis=1)-(r1+(r2-r1)*t));Fs.append(p2+t[:,None]*(q2-p2)+(w@frame(d))@frame(q2-p2).T)
    Ds=np.array(Ds);W=np.exp(-(Ds-Ds.min(0))/.045);W/=W.sum(0);return np.einsum('sv,svc->vc',W,np.array(Fs))
KOL=[]
if not D.get('kanatsiz'):
    for e in(1,-1):
        f_=Sekil();a=kol(AC,e,f_);k=kol(KA,e);KOL.append((a,k));y=sorted((e*.2,e*8.7));vv,ff,cc=f_.orgu((-3.4,y[0],1.6),(2.5,y[1],4.1),.036);yuk.append(ag('kol',vv,ff,DM,AT(cc)));parca.append(dict(v=vv,cene=None,kol=(a,k)))
# sadelestir
def sec(l,a=None):
    bpy.ops.object.select_all(action='DESELECT')
    for q in l: q.select_set(True)
    bpy.context.view_layer.objects.active=a or l[0]
def oku(ob):
    me=ob.data;n=len(me.vertices);v=np.zeros(n*3,np.float32);me.vertices.foreach_get('co',v);return v.reshape(-1,3)
dus=[]
for i,ob in enumerate(yuk):
    sec([ob]);bpy.ops.object.duplicate();d=bpy.context.object;hedef=15000 if i==0 else 2100
    if i==0:   # basta daha cok ucgen kalsin: govdeyi once kendi basina incelt
        vg=d.vertex_groups.new(name='a');vo=oku(d);w=np.clip((3.6-vo[:,0])/.4,0,1);idx=np.nonzero(w>.5)[0];vg.add(idx.tolist(),1.,'REPLACE');m=d.modifiers.new('x','DECIMATE');m.vertex_group='a';n0=len(d.data.polygons);nb=int((w>.5).sum())*2;m.ratio=max(.01,1-(nb-9000)/n0);bpy.ops.object.modifier_apply(modifier='x');print('ara',len(d.data.polygons),(oku(d)[:,0]>3.6).sum(),flush=True)
        m=d.modifiers.new('x2','DECIMATE');m.ratio=hedef/len(d.data.polygons);bpy.ops.object.modifier_apply(modifier='x2')
    else: m=d.modifiers.new('x','DECIMATE');m.ratio=hedef/len(d.data.polygons);bpy.ops.object.modifier_apply(modifier='x')
    m=d.modifiers.new('t','TRIANGULATE');bpy.ops.object.modifier_apply(modifier='t');dus.append(d);print('sade',len(d.data.polygons),'bas noktasi',(oku(d)[:,0]>3.6).sum(),flush=True)
# doku yerlesimi
nl=[len(d.data.vertices) for d in dus];sec(dus,dus[0]);bpy.ops.object.join();L=bpy.context.object;sec([L]);bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.smart_project(angle_limit=math.radians(80),island_margin=.0);bpy.ops.object.mode_set(mode='OBJECT')
me=L.data;co=oku(L);uvl=me.uv_layers.active.data;U=np.zeros(len(uvl)*2,np.float32);uvl.foreach_get('uv',U);U=U.reshape(-1,2);li=np.zeros(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);x=co[li][:,0].reshape(-1,3).mean(1).repeat(3);yy=np.abs(co[li][:,1]).reshape(-1,3).mean(1).repeat(3);U*=np.where((x>3.3)&(yy<1.6),1.9,1.)[:,None];uvl.foreach_set('uv',U.ravel())
bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');bpy.ops.uv.select_all(action='SELECT');bpy.ops.uv.pack_islands(rotate=True,margin=.003);bpy.ops.object.mode_set(mode='OBJECT')
# pisirme
def pisir(ad,tip,sp,**k):
    im=bpy.data.images.new(ad,TB,TB,float_buffer=False);im.colorspace_settings.name='sRGB' if tip=='DIFFUSE' else 'Non-Color';m=bpy.data.materials.new('p');m.use_nodes=True;n=m.node_tree.nodes.new('ShaderNodeTexImage');n.image=im;m.node_tree.nodes.active=n;L.data.materials.clear();L.data.materials.append(m);s.cycles.samples=sp;sec(yuk+[L],L);bpy.ops.object.bake(type=tip,use_selected_to_active=True,cage_extrusion=.07,max_ray_distance=.16,margin=10,**k);return np.array(im.pixels[:],np.float32).reshape(TB,TB,4)[::-1,:,:3]
from PIL import Image
s.cycles.use_denoising=False;cr=pisir('renk','DIFFUSE',4,pass_filter={'COLOR'});no=pisir('normal','NORMAL',4);ao=pisir('ao','AO',12).mean(-1,keepdims=True)
cr=np.clip(cr*1.25*(.35+.65*np.clip(ao,0,1)),0,1)**(1/2.2);Image.fromarray((cr*255).astype(np.uint8)).save(f'{cik}/{tur}_r.jpg',quality=86);Image.fromarray((np.clip(no,0,1)*255).astype(np.uint8)).save(f'{cik}/{tur}_n.jpg',quality=88);print('pisti',flush=True)
# ---- yazma ----
def nor(v,f):
    n=np.zeros_like(v,dtype=float);q=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
    for i in range(3): np.add.at(n,f[:,i],q)
    return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def kapsul(v,P,r):
    d=np.full(len(v),9.)
    for i in range(len(P)-1): a,bb=np.array(P[i]),np.array(P[i+1]);q=bb-a;t=np.clip((v-a)@q/(q@q),0,1);d=np.minimum(d,np.linalg.norm(v-a-t[:,None]*q,axis=1)-(r[i]+(r[i+1]-r[i])*t))
    return d
def bacakK(v,K_,W_):
    dg=kapsul(v,CS,rr)
    for i,q in enumerate(BC):
        if q:
            d=kapsul(v,q[0],[q[1],q[1]*.62,q[1]*.36,q[1]*.6]);w=np.clip(.5+(dg-d)/.45,0,1)*np.clip((2.2-v[:,2])/.7,0,1);m=(w>.02)&(np.sign(v[:,1])==np.sign(q[0][1][1]))&(d<.35)&(w>W_*(K_>2));K_[m]=3+i;W_[m]=w[m]
            # ayak ve pencenin tamami bacakla doner
            y_=np.sign(q[0][1][1]);m=(v[:,2]<.95)&(v[:,1]*y_>.28)&((v[:,0]<-.2)==(i<2))&(v[:,0]>-3.6);K_[m]=3+i;W_[m]=1.
co=oku(L).astype(float);uvl=me=None;me=L.data;uvl=me.uv_layers.active.data;U=np.zeros(len(uvl)*2,np.float32);uvl.foreach_get('uv',U);U=U.reshape(-1,2);li=np.zeros(len(me.loops),np.int32);me.loops.foreach_get('vertex_index',li);F=li.reshape(-1,3)
Kk=np.zeros(len(co));Ww=np.zeros(len(co));fo=co.copy();i0=0
for n,p in zip(nl,parca):
    q=slice(i0,i0+n);i0+=n
    if p['kol']: Kk[q]=1;Ww[q]=1;fo[q]=katla(co[q],*p['kol'])
    else:
        d_,ix=cKDTree(p['v']).query(co[q]);cw=p['cene'][ix]*(co[q][:,0]>3.4);k_=np.where(cw>.03,2,0).astype(float);w_=np.where(k_==2,cw,0.);bacakK(co[q],k_,w_);Kk[q]=k_;Ww[q]=w_
        SK=(co[q].copy(),k_.copy(),w_.copy())
N0,N1=nor(co,F),nor(fo,F);key=np.concatenate([li[:,None],np.round(U*8192).astype(np.int64)],1);_,ilk,ters=np.unique(key,axis=0,return_index=True,return_inverse=True);vi=li[ilk]
CIK={'skin':dict(p=co[vi],n=N0[vi],fp=fo[vi],fn=N1[vi],uv=U[ilk],k=Kk[vi],w=Ww[vi],i=ters.reshape(-1,3))}
# sert parcalar
for ob in list(bpy.data.objects):
    if ob.name.startswith('pence'): pass
bas_ek(b,D['K'],M,rng);T=diken=None
SP=Toplu();nn=len(CS)
if D['diken']:
    ad=30
    for i in range(ad):
        t=(i+.5)/ad*.955+.04;q=t*(nn-1);j=min(int(q),nn-2);p=CS[j]*(1-q+j)+CS[j+1]*(q-j)
        if .1<p[0]<1.15: continue
        d=unit(CS[j+1]-CS[j]);u=unit(A(0,0,1)-d*d[2]);r_=rr[j];l=D['diken']*(.45+.75*math.sin(math.pi*min(1,t*1.15+.05)))*(.85+.3*rng.random())
        for sd in((0,) if not D.get('sir') else(-1,0,1)): kk=unit(u+np.cross(d,u)*sd*D.get('sir',0));w=p+kk*r_*.93;ll=l*(1 if sd==0 else .55);SP.ekle(boru([w-kk*ll*.25,w+kk*ll*.45+d*ll*D['yat']*.25,w+kk*ll*.8+d*ll*D['yat']],[ll*D.get('kal',.32),ll*D.get('kal',.32)*.6,ll*.01],10,10,.5,up=np.cross(d,kk)+1e-4))
    SP.yap('diken',NM)
if D.get('kanatsiz'):   # biyik
    for e in(1,-1):
        T=Toplu()
        for Q_,r_ in(([(1.35,.14,.0),(1.5,.45,.12),(1.05,.85,.05),(.5,1.1,-.4),(-.1,1.25,-.5),(-.7,1.2,-.25)],.035),): T.ekle(boru([b['W'](A(x,y*e,z)) for x,y,z in Q_],[r_*(1-.8*i/6) for i in range(6)],36,10))
        T.yap('biyik',NM)
for a,k in KOL:
    B=a['B'];v0=unit(B-a['E']);T=Toplu();T.ekle(boru([B,B+v0*.34+A(0,0,.2),B+v0*.55+A(0,0,.04)],[.11,.075,.004],16,12));T.yap('kpence',NM)
hc=dict(boynuz=(renk(D['bz'][1]),renk(D['bz'][0])),dis=(renk('#8a6a44'),renk('#e2d6ba')),dil=(renk('#4a1418'),renk('#8a2a2c')))
H=dict(p=[],n=[],fp=[],fn=[],c=[],k=[],w=[],i=[]);nh=0;ag_=cKDTree(SK[0]);ki=0
for ob in list(bpy.data.objects):
    t=ob.name.split('.')[0]
    if t not in('boynuzlar','disler','dil','diken','pence','biyik','kpence'): continue
    me=ob.data;v_=oku(ob).astype(float);F_=np.array([list(p.vertices) for p in me.polygons]);F_=np.concatenate([F_[:,[0,1,2]],F_[:,[0,2,3]]]);uu=np.zeros(len(v_),np.float32);me.attributes['boy'].data.foreach_get('value',uu);a_,b_=hc['dis' if t=='disler' else 'dil' if t=='dil' else 'boynuz'];c_=np.array(a_[:3])+(np.array(b_[:3])-np.array(a_[:3]))*np.clip(uu*1.25,0,1)[:,None];kk=np.zeros(len(v_));ww=np.zeros(len(v_));f_=v_.copy()
    if t in('boynuzlar','disler','pence'):   # parca parca, dibindeki deriye bagla
        bas_=np.nonzero((uu==0)&(np.r_[1,uu[:-1]]!=0))[0];sn=np.r_[bas_[1:],len(v_)]
        for x0,x1 in zip(bas_,sn):
            tp=v_[x0:x1][uu[x0:x1]==0].mean(0);_,q=ag_.query(tp,k=6);kk[x0:x1]=np.median(SK[1][q]);ww[x0:x1]=np.mean(SK[2][q])
            if kk[x0]==2: ww[x0:x1]=1. if ww[x0]>.5 else 0.
    if t=='dil': kk[:]=2;ww[:]=1
    if t=='kpence': kk[:]=1;ww[:]=1;f_=katla(v_,*KOL[ki]);ki+=1
    for q,z in zip('p n fp fn c k w i'.split(),(v_,nor(v_,F_),f_,nor(f_,F_),c_,kk,ww,F_+nh)): H[q].append(z)
    nh+=len(v_)
CIK['hard']={q:np.concatenate(z) for q,z in H.items()}
# zar
Z=dict(p=[],n=[],fp=[],fn=[],uv=[],c=[],k=[],w=[],i=[]);nz=0
def zek(V,Vf,uv,nu,nv,k,kol_):
    global nz
    V,Vf=np.array(V),np.array(Vf);F_=np.array([(i*(nv+1)+j,i*(nv+1)+j+1,(i+1)*(nv+1)+j+1,(i+1)*(nv+1)+j) for i in range(nu) for j in range(nv)]);F_=np.concatenate([F_[:,[0,1,2]],F_[:,[0,2,3]]]);uv=np.array(uv);kn=np.clip(np.abs(uv[:,0]*2-1)*1.1-.35,0,1)[:,None]*.6;a_,b_=np.array(renk(D['zar'][0])[:3]),np.array(renk(D['zar'][1])[:3]);c_=(b_*(1-uv[:,1:]*.35)*(1-kn)+a_*kn)
    for q,z in zip('p n fp fn uv c k w i'.split(),(V,nor(V,F_),Vf,nor(Vf,F_),uv,c_,np.full(len(V),k*1.),np.full(len(V),k*1.),F_+nz)): Z[q].append(z)
    nz+=len(V)
for a,k in KOL:
    def yuz(q,i,u,v,yir=.16):
        kv=lambda u,v,i:q['d']*(math.sin(math.pi*u)*v*q['kab']*q['bol']*.22)
        if i<3: w=v*(1-yir*math.sin(math.pi*u)*(1+.12*math.sin(u*23+i)));return q['par'][i](w)*(1-u)+q['par'][i+1](w)*u+kv(u,v,i)
        w=v*(1-yir*1.1*math.sin(math.pi*u));h_=u*u*(3-2*u);ark=((1-u)**2)*q['B']+2*u*(1-u)*q['E']+u*u*q['S'];return ark+(q['par'][-1](w)-q['B'])*(1-h_)+(q['G']-q['S'])*w*h_+kv(u,v,9)
    for i in range(4): nu,nv=8 if i<3 else 12,14;g_=[(x/nu,y/nv) for x in range(nu+1) for y in range(nv+1)];zek([yuz(a,i,*q) for q in g_],[yuz(k,i,*q) for q in g_],g_,nu,nv,1,1)
if D.get('kanatsiz'):
    n,w_=150,5;V=[];uv=[]
    for i in range(n+1):
        t=.05+.94*i/n;q=t*(nn-1);j=min(int(q),nn-2);p=CS[j]*(1-q+j)+CS[j+1]*(q-j);d=unit(CS[j+1]-CS[j]);u=unit(A(0,0,1)-d*d[2]);k=i/n*25;f_=k-math.floor(k);L_=.95*math.sin(math.pi*min(1,.1+i/n*.92))**.6*(.6+.4*(1-abs(2*f_-1))**.7)
        if -.1<p[0]<1.3: L_*=.25
        for z in range(w_+1): g_=z/w_;V.append(p+u*(rr[j]*.8+L_*g_)+d*L_*.7*g_*g_);uv.append((f_,g_*.9))
    zek(V,V,uv,n,w_,0,0)
    for e in(1,-1):
        kk=[A(-.3,e*.34,-.1) for i in range(6)];uc=[A(-.55-.5*math.sin(i/5*2.6+.3),e*(.75+.32*math.sin(i/5*3.)),.62-1.35*i/5) for i in range(6)]
        for i in range(5):
            ff=lambda i,h:(1-h)**2*kk[i]+2*h*(1-h)*((kk[i]+uc[i])/2+A(0,e*.08,.03))+h*h*uc[i];g_=[(x/4,y/6) for x in range(5) for y in range(7)];V=[b['W'](ff(i,y*(1-.2*math.sin(math.pi*x)))*(1-x)+ff(i+1,y*(1-.2*math.sin(math.pi*x)))*x) for x,y in g_];zek(V,V,g_,4,6,0,0)
CIK['mem']={q:np.concatenate(z) for q,z in Z.items()}
# goz
pg=b['W'](b['p'](.37,.292,.17));Gz=[];bas_h=dict(J=(b['W'](A(-.22,0,-.2)))[[1,2,0]].tolist(),goz=[],gozr=.1*bs,agiz=(b['W'](A(1.35,0,-.2)))[[1,2,0]].tolist())
for e in(1,-1): bas_h['goz'].append(dict(p=b['W'](b['p'](.37,.292,.17,e))[[1,2,0]].tolist(),d=(b['R']@unit(A(.32,e,.02)))[[1,2,0]].tolist()))
bas_h['gozc']=D['goz'];bas_h['bacak']=[1 if q else 0 for q in BC]
buf=b'';top=0
for ad,g_ in CIK.items():
    e_={}
    for q,a in g_.items():
        if q in('p','fp'): a=np.round(np.asarray(a)[:,[1,2,0]]/16*32767).astype('<i2')
        elif q in('n','fn'): a=np.round(np.asarray(a)[:,[1,2,0]]*127).astype('i1')
        elif q=='uv': a=np.round(np.clip(a,0,1)*65535).astype('<u2')
        elif q=='c': a=np.round(np.clip(a,0,1)**(1/2.2)*255).astype('u1')
        elif q=='k': a=a.astype('u1')
        elif q=='w': a=np.round(np.clip(a,0,1)*255).astype('u1')
        else: assert a.max()<65536;a=a.astype('<u2')
        while len(buf)%4: buf+=b'\0'
        e_[q]=[len(buf),int(a.size)];buf+=a.tobytes()
    bas_h[ad]=e_;print(ad,'ucgen',len(g_['i']),'nokta',len(g_['p']));top+=len(g_['i'])
j=json.dumps(bas_h,separators=(',',':')).encode();j+=b' '*((4-len(j)%4)%4);open(f'{cik}/{tur}.bin','wb').write(len(j).to_bytes(4,'little')+j+buf);print('toplam',top,'bayt',len(buf))
