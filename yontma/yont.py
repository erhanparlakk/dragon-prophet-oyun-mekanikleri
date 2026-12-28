"""Ejderhalari kemik/kas parcalarindan yumusak birlestirme (SDF) ile yontar, Blender Cycles ile cizer."""
import numpy as np, bpy, math, sys, os
from skimage.measure import marching_cubes
from scipy.ndimage import map_coordinates
from mathutils import Vector, Matrix
A=lambda *v:np.array(v,float)
def unit(v): return v/ (np.linalg.norm(v)+1e-9)
def frame(fwd,up=(0,0,1)):
    x=unit(np.array(fwd,float)); y=unit(np.cross(up,x)); z=np.cross(x,y); return np.stack([x,y,z],1)
def roty(a): c,s=math.cos(a),math.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rotx(a): c,s=math.cos(a),math.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def spline(P,n):
    P=np.array(P,float);m=len(P);t=np.linspace(0,m-1,n);o=[]
    for q in t:
        i=min(int(q),m-2);f=q-i;a,b=P[max(i-1,0)],P[min(i+2,m-1)];p,r=P[i],P[i+1]
        o.append(.5*((2*p)+(-a+r)*f+(2*a-5*p+4*r-b)*f*f+(-a+3*p-3*r+b)*f**3))
    return np.array(o)
# kanal: 0 pul boyu (0 ince,1 iri) 1 koyuluk 2 karin 3 boy boyunca mesafe 4 et
NC=6 # 5: cene agirligi
Q=1. # oyun modeli icin boru cozunurlugu carpani
def k6(c): c=np.array(c,float);return np.append(c,0.) if len(c)==5 else c
class Sekil:
    def __init__(s): s.p=[]
    def kon(s,a,b,ra,rb,k=.08,ch=(0,0,0,0,0),op='+',g=0,ch2=None): s.p.append(('k',np.array(a,float),np.array(b,float),ra,rb,k,k6(ch),op,g,k6(ch2 if ch2 is not None else ch)))
    def elip(s,c,r,R=None,k=.08,ch=(0,0,0,0,0),op='+',g=0): s.p.append(('e',np.array(c,float),np.array(r,float),np.eye(3) if R is None else R,0,k,k6(ch),op,g,None))
    def zincir(s,P,r,n=24,k=.08,ch=(0,0,0,0,0),ch2=None,g=0):
        C=spline(P,n);rr=spline(np.array(r,float)[:,None],n)[:,0];L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
        c1=np.array(ch,float);c2=np.array(ch2 if ch2 is not None else ch,float)
        for i in range(n-1):
            a=c1+(c2-c1)*i/(n-1);b=c1+(c2-c1)*(i+1)/(n-1);a[3]=L[i];b[3]=L[i+1];s.kon(C[i],C[i+1],rr[i],rr[i+1],k,a,g=g,ch2=b)
        return C,rr
    def tasi(s,R,T,o,g=None):
        """yerel parcalari dunyaya aktar"""
        for q in s.p:
            t,a,b=q[0],q[1],q[2]
            if t=='k': o.p.append((t,R@(a*T[1])+T[0],R@(b*T[1])+T[0],q[3]*T[1],q[4]*T[1],q[5]*T[1])+q[6:])
            else: o.p.append((t,R@(a*T[1])+T[0],b*T[1],R@q[3],0,q[5]*T[1])+q[6:])
    def orgu(s,lo,hi,h,kesk=None):
        lo,hi=np.array(lo,float),np.array(hi,float);n=np.ceil((hi-lo)/h).astype(int)+1
        ax=[(lo[i]+np.arange(n[i])*h).astype(np.float32) for i in range(3)];F={}
        for q in s.p:
            t,a,b,ra,rb,k,ch,op,g,ch2=q
            if g not in F: F[g]=(np.full(n,.6,np.float32),np.zeros((*n,NC),np.float32))
            D,C=F[g]
            if t=='k': m0,m1=np.minimum(a-ra,b-rb),np.maximum(a+ra,b+rb)
            else: e=np.abs(ra)@b;m0,m1=a-e,a+e
            pad=max(k*1.6,h*4);i0=np.maximum(np.floor((m0-pad-lo)/h).astype(int),0);i1=np.minimum(np.ceil((m1+pad-lo)/h).astype(int)+1,n)
            if (i1<=i0).any(): continue
            S=tuple(slice(i0[i],i1[i]) for i in range(3));X=np.stack(np.meshgrid(*[ax[i][S[i]] for i in range(3)],indexing='ij'),-1)
            if t=='k':
                ba=(b-a).astype(np.float32);u=np.clip(((X-a.astype(np.float32))@ba)/(ba@ba+1e-9),0,1);d=np.linalg.norm(X-a.astype(np.float32)-u[...,None]*ba,axis=-1)-(ra+(rb-ra)*u);cc=ch.astype(np.float32)+u[...,None]*(ch2-ch).astype(np.float32)
            else:
                Y=(X-a.astype(np.float32))@ra.astype(np.float32);k0=np.linalg.norm(Y/b,axis=-1);k1=np.linalg.norm(Y/(b*b),axis=-1);d=k0*(k0-1)/(k1+1e-6);cc=ch.astype(np.float32)
            d=d.astype(np.float32);o=D[S]
            if op=='+':
                w=np.clip(.5+.5*(o-d)/k,0,1);D[S]=o+(d-o)*w-k*w*(1-w);C[S]+= (cc-C[S])*w[...,None]
            else:
                w=np.clip(.5-.5*(o+d)/k,0,1);D[S]=o+(-d-o)*w+k*w*(1-w);C[S]+=(cc-C[S])*w[...,None]
        gs=sorted(F);D,C=F[gs[0]]
        for g in gs[1:]:
            d,c=F[g];k=kesk(np.stack(np.meshgrid(*ax,indexing='ij'),-1)) if kesk else .06;w=np.clip(.5+.5*(D-d)/k,0,1);D=D+(d-D)*w-k*w*(1-w);C=C+(c-C)*w[...,None]
        v,f,_,_=marching_cubes(D,0);cv=np.stack([map_coordinates(C[...,i],v.T,order=1) for i in range(NC)],1);return lo+v*h,f[:,::-1],cv
# ---------- blender yardimcilari ----------
def ag(ad,v,f,mat,ch=None,smooth=True):
    me=bpy.data.meshes.new(ad);v=np.asarray(v,np.float32);f=np.asarray(f,np.int32);me.vertices.add(len(v));me.vertices.foreach_set('co',v.ravel());k=f.shape[1];me.loops.add(f.size);me.loops.foreach_set('vertex_index',f.ravel());me.polygons.add(len(f));me.polygons.foreach_set('loop_start',np.arange(0,f.size,k,dtype=np.int32))
    if ch is not None:
        for n in ch: at=me.attributes.new(n,'FLOAT','POINT');at.data.foreach_set('value',np.asarray(ch[n],np.float32).ravel())
    me.update();me.validate()
    if smooth: me.polygons.foreach_set('use_smooth',np.ones(len(f),bool))
    ob=bpy.data.objects.new(ad,me);bpy.context.scene.collection.objects.link(ob);ob.data.materials.append(mat);return ob
def boru(P,r,n=28,m=16,duz=1.,up=(0,0,1),oluk=0,sp=True):
    n=max(3,round(n*Q));m=max(4,round(m*Q))
    C=spline(P,n) if sp else np.array(P);rr=spline(np.array(r,float)[:,None],n)[:,0];V=[];U=[]
    for i in range(n):
        t=unit(C[min(i+1,n-1)]-C[max(i-1,0)]);x=np.cross(up,t);x=unit(x if np.linalg.norm(x)>1e-3 else np.cross((0,1,.1),t));y=np.cross(t,x)
        for j in range(m):
            a=2*math.pi*j/m;q=rr[i]*(1+oluk*math.cos(a*5+i*.05));V.append(C[i]+x*math.cos(a)*q+y*math.sin(a)*q*duz);U.append(i/(n-1))
    F=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(n-1) for j in range(m)]
    return np.array(V),np.array(F),np.array(U)
class Toplu:
    def __init__(s): s.v=[];s.f=[];s.u=[];s.n=0
    def ekle(s,q): v,f,u=q;s.v.append(v);s.f.append(f+s.n);s.u.append(u);s.n+=len(v)
    def yap(s,ad,mat): return ag(ad,np.concatenate(s.v),np.concatenate(s.f),mat,{'boy':np.concatenate(s.u)}) if s.n else None
class Dugum:
    def __init__(s,ad): s.m=bpy.data.materials.new(ad);s.m.use_nodes=True;s.t=s.m.node_tree;s.t.nodes.clear();s.o=s.y('ShaderNodeOutputMaterial')
    def y(s,tip,**k):
        n=s.t.nodes.new(tip);ins=k.pop('i',{})
        for a,b in k.items(): setattr(n,a,b)
        for a,b in ins.items():
            q=n.inputs[a]
            if isinstance(b,bpy.types.NodeSocket): s.t.links.new(b,q)
            else: q.default_value=b
        return n
    def mat(s,op,a,b=0.,c=None):
        i={0:a,1:b}
        if c is not None: i[2]=c
        return s.y('ShaderNodeMath',operation=op,i=i).outputs[0]
    def at(s,n): return s.y('ShaderNodeAttribute',attribute_name=n).outputs['Fac']
    def ss(s,x,a,b,c=0.,d=1.): return s.y('ShaderNodeMapRange',interpolation_type='SMOOTHSTEP',i={'Value':x,'From Min':a,'From Max':b,'To Min':c,'To Max':d}).outputs[0]
    def mix(s,f,a,b,tip='MIX'):
        n=s.y('ShaderNodeMix',data_type='RGBA',blend_type=tip);
        for q,v in((n.inputs[0],f),(n.inputs[6],a),(n.inputs[7],b)):
            if isinstance(v,bpy.types.NodeSocket): s.t.links.new(v,q)
            else: q.default_value=v
        return n.outputs[2]
    def fm(s,f,a,b): return s.mat('ADD',s.mat('MULTIPLY',a,s.mat('SUBTRACT',1.,f)),s.mat('MULTIPLY',b,f))
    def gur(s,v,sc,det=6,r=.55): return s.y('ShaderNodeTexNoise',i={'Vector':v,'Scale':sc,'Detail':det,'Roughness':r}).outputs[0]
    def bag(s,a,ad): s.t.links.new(a,s.o.inputs[ad])
def renk(h,g=2.2): h=h.lstrip('#');return tuple((int(h[i:i+2],16)/255)**g for i in(0,2,4))+(1,)
def deri(ad,ana,koyu,karin,iri=9.,ince=26.,der=.02,puruz=.42,yosun=None,kar=0,sss=.06,parla=0):
    d=Dugum(ad);co=d.y('ShaderNodeNewGeometry').outputs['Position']
    war=d.y('ShaderNodeVectorMath',operation='ADD',i={0:co,1:d.y('ShaderNodeVectorMath',operation='SCALE',i={0:d.y('ShaderNodeTexNoise',i={'Vector':co,'Scale':3.}).outputs['Color'],'Scale':.09}).outputs[0]}).outputs[0]
    def pul(sc):
        e=d.y('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE',i={'Vector':war,'Scale':sc,'Randomness':.85}).outputs[0];f=d.y('ShaderNodeTexVoronoi',feature='F1',i={'Vector':war,'Scale':sc,'Randomness':.85})
        yuk=d.mat('MULTIPLY',d.ss(e,0.,.17),d.mat('SUBTRACT',1.15,d.mat('MULTIPLY',f.outputs['Distance'],.55)));return e,yuk,d.y('ShaderNodeSeparateColor',i={0:f.outputs['Color']}).outputs[0]
    e1,h1,c1=pul(iri);e2,h2,c2=pul(ince);bo=d.ss(d.mat('ADD',d.at('boyut'),d.mat('MULTIPLY',d.mat('SUBTRACT',d.gur(co,2.2),.5),.7)),.3,.62)
    kn=d.at('karin');lev=d.mat('FRACT',d.mat('MULTIPLY',d.at('yol'),5.2));lh=d.mat('MULTIPLY',d.ss(lev,0.,.16),d.mat('SUBTRACT',1.,d.mat('MULTIPLY',lev,.55)))
    kf=d.ss(kn,.45,.62);et=d.ss(d.at('et'),.4,.7)
    h=d.fm(bo,d.mat('MULTIPLY',h2,ince and iri/ince*1.1),h1);h=d.fm(kf,h,d.mat('MULTIPLY',lh,1.5));kir=d.gur(co,46.,5,.65);bur=d.gur(co,7.,6,.6)
    H=d.mat('ADD',d.mat('ADD',h,d.mat('MULTIPLY',kir,.16)),d.mat('MULTIPLY',bur,.5));H=d.fm(et,H,d.mat('MULTIPLY',bur,.4))
    dis=d.y('ShaderNodeDisplacement',i={'Height':H,'Midlevel':.6,'Scale':der});d.bag(dis.outputs[0],'Displacement')
    ko=d.mat('ADD',d.at('koyu'),d.mat('MULTIPLY',d.mat('SUBTRACT',d.gur(co,1.7,8,.62),.5),1.1));r=d.mix(d.ss(ko,.1,.95),renk(ana),renk(koyu));cr=d.fm(bo,c2,c1)
    r=d.mix(.5,r,d.mix(cr,(.5,.5,.5,1),(1.35,1.3,1.22,1)),'MULTIPLY');r=d.mix(.6,r,d.mix(d.gur(co,3.5,8,.7),(.35,.33,.33,1),(1.6,1.5,1.4,1)),'MULTIPLY');r=d.mix(kf,r,d.mix(d.gur(co,5.),renk(karin),renk(ana)))
    cat=d.fm(kf,d.ss(d.fm(bo,e2,e1),0.,.12),d.ss(lev,0.,.12));r=d.mix(d.mat('MULTIPLY',d.mat('SUBTRACT',1.,cat),.7),r,(.012,.008,.007,1))
    pt=d.ss(d.y('ShaderNodeNewGeometry').outputs['Pointiness'],.52,.60);r=d.mix(d.mat('MULTIPLY',pt,.16),r,d.mix(.5,renk(karin),(.6,.55,.48,1)))
    nz=d.y('ShaderNodeSeparateXYZ',i={0:d.y('ShaderNodeNewGeometry').outputs['Normal']}).outputs[2]
    pz=d.mat('ADD',d.mat('SUBTRACT',puruz,.12),d.mat('MULTIPLY',d.gur(co,12.),.3))
    if yosun:
        f=d.mat('MULTIPLY',d.ss(nz,.15,.75),d.ss(d.gur(co,3.2,8,.7),.47,.6));r=d.mix(f,r,d.mix(d.gur(co,30.),renk(yosun),renk('#1d2a0c')));pz=d.fm(f,pz,.95)
    if kar:
        f=d.mat('MULTIPLY',d.ss(nz,.45,.85),d.ss(d.gur(co,4.,8,.7),.46,.56));r=d.mix(d.mat('MULTIPLY',f,kar),r,(.85,.9,.96,1));pz=d.fm(f,pz,.7)
    r=d.mix(et,r,d.mix(d.gur(co,6.),renk('#7a2a26'),renk('#2a0b0d')));pz=d.fm(et,pz,.22)
    b=d.y('ShaderNodeBsdfPrincipled',i={'Base Color':r,'Roughness':pz,'Subsurface Weight':sss,'Subsurface Radius':(.12,.04,.02),'Subsurface Scale':.3,'Coat Weight':parla,'Coat Roughness':.2});d.bag(b.outputs[0],'Surface');d.m.displacement_method='BOTH';return d.m
def boynuz(ad,uc,dip):
    d=Dugum(ad);co=d.y('ShaderNodeNewGeometry').outputs['Position'];u=d.at('boy');n=d.gur(co,8.,8,.65);hal=d.mat('SINE',d.mat('ADD',d.mat('MULTIPLY',u,95.),d.mat('MULTIPLY',n,9.)))
    r=d.mix(d.ss(d.mat('ADD',u,d.mat('MULTIPLY',d.mat('SUBTRACT',n,.5),.6)),.1,.8),renk(dip),renk(uc));r=d.mix(d.mat('MULTIPLY',d.ss(hal,.3,1.),.5),r,(.02,.015,.012,1));r=d.mix(d.mat('MULTIPLY',d.ss(d.gur(co,26.,8,.7),.5,.7),.5),r,(.03,.022,.016,1))
    bm=d.y('ShaderNodeBump',i={'Height':d.mat('ADD',d.mat('MULTIPLY',hal,.22),d.gur(co,30.,8,.7)),'Strength':.55,'Distance':.02});d.bag(d.y('ShaderNodeBsdfPrincipled',i={'Base Color':r,'Roughness':.42,'Normal':bm.outputs[0],'Subsurface Weight':.05,'Subsurface Scale':.1}).outputs[0],'Surface');return d.m
def sade(ad,c,p=.5,em=None,g=0,**k):
    d=Dugum(ad);i={'Base Color':renk(c),'Roughness':p,**k}
    if em: i.update({'Emission Color':renk(em),'Emission Strength':g})
    d.bag(d.y('ShaderNodeBsdfPrincipled',i=i).outputs[0],'Surface');return d.m
def dis_mat():
    d=Dugum('dis');u=d.at('boy');co=d.y('ShaderNodeNewGeometry').outputs['Position'];r=d.mix(d.ss(d.mat('ADD',u,d.mat('MULTIPLY',d.gur(co,20.),.4)),.2,.7),renk('#6b4a2a'),renk('#d9ccae'));d.bag(d.y('ShaderNodeBsdfPrincipled',i={'Base Color':r,'Roughness':.25,'Subsurface Weight':.15,'Subsurface Scale':.05}).outputs[0],'Surface');return d.m
def goz_mat(ad,ic,dis,isik=.6):
    """yerel uzayda +x ileri bakar"""
    d=Dugum(ad);o=d.y('ShaderNodeTexCoord').outputs['Object'];s=d.y('ShaderNodeSeparateXYZ',i={0:o});y,z=s.outputs[1],s.outputs[2];r=d.mat('SQRT',d.mat('ADD',d.mat('MULTIPLY',y,y),d.mat('MULTIPLY',z,z)));an=d.mat('ARCTAN2',y,z)
    lif=d.y('ShaderNodeTexNoise',i={'Vector':d.y('ShaderNodeCombineXYZ',i={0:d.mat('MULTIPLY',an,9.),1:d.mat('MULTIPLY',r,2.)}).outputs[0],'Scale':2.,'Detail':6}).outputs[0]
    c=d.mix(d.ss(d.mat('ADD',r,d.mat('MULTIPLY',d.mat('SUBTRACT',lif,.5),.5)),.15,.75),renk(ic),renk(dis));c=d.mix(d.ss(r,.7,.85),c,(.01,.005,.004,1))
    yar=d.mat('ADD',d.mat('ABSOLUTE',d.mat('MULTIPLY',y,1.)),d.mat('MULTIPLY',d.mat('MULTIPLY',z,z),.28));p=d.ss(yar,.09,.14);c=d.mix(p,(.001,.001,.001,1),c)
    d.bag(d.y('ShaderNodeBsdfPrincipled',i={'Base Color':c,'Roughness':.12,'Emission Color':c,'Emission Strength':isik,'Coat Weight':1.,'Coat Roughness':.02}).outputs[0],'Surface');return d.m
def zar(ad,ana,damar,gec='#c0401a',delik=.0):
    d=Dugum(ad);co=d.y('ShaderNodeNewGeometry').outputs['Position'];u,v=d.at('u'),d.at('v');uv=d.y('ShaderNodeCombineXYZ',i={0:d.mat('MULTIPLY',u,2.2),1:v}).outputs[0]
    dn=d.y('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE',i={'Vector':d.y('ShaderNodeVectorMath',operation='ADD',i={0:uv,1:d.y('ShaderNodeVectorMath',operation='SCALE',i={0:d.y('ShaderNodeTexNoise',i={'Vector':uv,'Scale':4.,'Detail':5}).outputs['Color'],'Scale':.22}).outputs[0]}).outputs[0],'Scale':7.}).outputs[0];dm=d.mat('SUBTRACT',1.,d.ss(dn,0.,.022))
    krs=d.gur(d.y('ShaderNodeCombineXYZ',i={0:d.mat('MULTIPLY',u,26.),1:d.mat('MULTIPLY',v,2.5)}).outputs[0],1.4,6,.6);ks=d.gur(co,3.,8,.65)
    r=d.mix(ks,renk(ana),d.mix(.5,renk(ana),(.02,.012,.01,1)));r=d.mix(d.mat('MULTIPLY',dm,.3),r,renk(damar));kn=d.mat('MULTIPLY',d.ss(d.mat('ABSOLUTE',d.mat('SUBTRACT',u,.5)),.32,.5),.7);r=d.mix(kn,r,renk(damar))
    bm=d.y('ShaderNodeBump',i={'Height':d.mat('ADD',d.mat('ADD',krs,d.mat('MULTIPLY',dm,.35)),d.mat('MULTIPLY',d.gur(co,40.,6,.7),.2)),'Strength':.8,'Distance':.05}).outputs[0]
    a=d.y('ShaderNodeBsdfPrincipled',i={'Base Color':r,'Roughness':.5,'Normal':bm}).outputs[0];t=d.y('ShaderNodeBsdfTranslucent',i={'Color':d.mix(d.mat('MULTIPLY',dm,.4),d.mix(d.mat('ADD',d.mat('MULTIPLY',ks,.7),d.mat('MULTIPLY',d.ss(krs,.35,.7),.45)),renk(gec),renk(ana)),renk(damar)),'Normal':bm}).outputs[0];s=d.y('ShaderNodeMixShader',i={0:.5,1:a,2:t}).outputs[0]
    if delik: q=d.mat('GREATER_THAN',d.mat('ADD',d.gur(co,2.4,7,.7),d.mat('MULTIPLY',d.ss(v,.75,1.),.16)),delik);s=d.y('ShaderNodeMixShader',i={0:q,1:s,2:d.y('ShaderNodeBsdfTransparent').outputs[0]}).outputs[0]
    d.bag(s,'Surface');return d.m
# ---------- bas ----------
def bas(o,k,R,T,s,cene=.35):
    """o: Sekil (dunya), k: tur ayari, R/T/s: yerlesim. Yerel: +x ileri, +z yukari."""
    L=Sekil();u=k.get('burun',1.);g=k.get('genis',1.);yk=k.get('yuk',1.)
    X=lambda x:x if x<.35 else .35+(x-.35)*u
    def p(x,y,z,e=1): return A(X(x),y*g*e,z*yk)
    ta,in_=(.25,.75,0,0,0),(.05,.25,0,0,0)
    L.elip((-.12,0,.12),(.56,.36*g,.35*yk),k=.1,ch=(.6,.95,0,0,0))
    for a,b,r1,r2 in[((.2,0,.12),(.75,0,.05),.29,.21),((.75,0,.05),(1.25,0,-.02),.21,.155),((1.25,0,-.02),(1.58,0,-.05),.155,.125)]: L.kon(p(*a),p(*b),r1*yk,r2*yk,.09,ch=ta)
    J=Sekil();Rj=roty(cene);h=A(-.22,0,-.2)
    def jp(x,y,z,e=1): return Rj@(p(x,y,z,e)-h)+h
    for e in(1,-1):
        L.kon(p(.2,.17,.24,e),p(.9,.12,.17,e),.12,.075,.05,ch=(.7,.8,0,0,0));L.kon(p(.9,.12,.17,e),p(1.42,.085,.06,e),.075,.055,.05,ch=(.6,.8,0,0,0))
        L.kon(p(.0,.3,-.1,e),p(.55,.25,-.13,e),.12,.1,.06,ch=in_);L.kon(p(.55,.25,-.13,e),p(1.1,.165,-.12,e),.1,.085,.05,ch=in_);L.kon(p(1.1,.165,-.12,e),p(1.52,.07,-.12,e),.085,.085,.05,ch=in_)
        L.kon(p(-.18,.33,.34,e),p(.22,.345,.345,e),.09,.105,.05,ch=(.85,1,0,0,0));L.kon(p(.22,.345,.345,e),p(.54,.295,.265,e),.105,.065,.04,ch=(.7,1,0,0,0));L.kon(p(.54,.295,.265,e),p(.85,.19,.17,e),.06,.04,.05,ch=(.5,.8,0,0,0))
        L.kon(p(-.4,.36,-.02,e),p(.2,.37,.0,e),.13,.09,.06,ch=(.6,.7,0,0,0));L.kon(p(.2,.37,.0,e),p(.75,.27,-.0,e),.09,.045,.05,ch=(.3,.4,0,0,0))
        L.elip(p(-.26,.27,-.14,e),(.33,.15,.27),k=.1,ch=(.15,.35,0,0,0))
        L.elip(p(1.38,.1,.05,e),(.14,.075,.075),k=.06,ch=(.1,.5,0,0,0));L.elip(p(1.47,.145,.065,e),(.085,.04,.034),k=.03,ch=(0,1.3,0,0,.2),op='-',R=roty(.35))
        L.elip(p(.37,.40,.175,e),(.135,.1,.085),k=.035,ch=(0,1.2,0,0,0),op='-',R=roty(.12))
        ey=p(.37,.315,.17,e)  # goz kapagi
        for w in range(12):
            a,b=w/12*6.283,(w+1)/12*6.283;q=lambda t:ey+A(.118*math.cos(t),e*(.052-.03*abs(math.cos(t))),.066*math.sin(t)-.03*math.cos(t));L.kon(q(a),q(b),.021,.021,.015,ch=(0,.9,0,0,0))
        for i,(zz,rr) in enumerate([(-.23,.03),(-.03,.026)]): L.kon(p(.05,.36,zz,e),p(.7,.27,zz+.03,e),rr,rr*.6,.035,ch=in_)
        J.kon(jp(-.28,.25,-.26,e),jp(.3,.225,-.31,e),.15,.115,.08,ch=(.2,.3,0,0,0));J.kon(jp(.3,.225,-.31,e),jp(.95,.135,-.3,e),.115,.08,.06,ch=(.1,.2,0,0,0));J.kon(jp(.95,.135,-.3,e),jp(1.42,.05,-.275,e),.08,.075,.06,ch=(.1,.2,0,0,0))
        L.kon(p(-.05,.27,-.12,e),(p(.12,.25,-.2,e)+jp(.12,.24,-.24,e))/2,.09,.05,.08,ch=(0,.4,0,0,.35));L.kon((p(.12,.25,-.2,e)+jp(.12,.24,-.24,e))/2,jp(.05,.24,-.24,e),.05,.08,.08,ch=(0,.4,0,0,.35))
    J.kon(jp(-.1,0,-.36),jp(.9,0,-.34),.17,.07,.09,ch=(.1,0,.2,0,0));J.kon(jp(1.2,0,-.33),jp(1.42,0,-.36),.05,.06,.06,ch=(.4,.5,0,0,0))
    # agiz ici
    L.kon(p(.05,0,-.2),p(1.25,0,-.15),.13,.05,.05,ch=(0,.6,0,0,1),op='-');J.kon(jp(.1,0,-.2),jp(1.25,0,-.2),.12,.05,.05,ch=(0,.6,0,0,1),op='-')
    for q in J.p:
        for c in(q[6],q[9]):
            if c is not None: c[5]=1
        L.p.append(q[:8]+(1,)+q[9:])
    n0=len(o.p);L.tasi(R,(T,s),o)
    W=lambda q:R@(np.asarray(q)*s)+T
    return dict(p=p,jp=jp,W=W,R=R,s=s,T=T,Rj=Rj)
def bas_ek(b,k,M,rng):
    p,jp,W,R,s=b['p'],b['jp'],b['W'],b['R'],b['s'];hb,ds=Toplu(),Toplu();up=R@A(0,0,1)
    def bd(P,r,n=26,m=14,duz=1.,T=hb,oluk=0,sp=.8): T.ekle(boru([W(q) for q in P],[s*r*max(.015,(1-i/(len(P)*2-2))**sp) if i<len(P)*2-2 else s*r*.015 for i in range(0,len(P)*2-1,2)],n,m,duz,up=R@A(0,1,0) if T is ds else up,oluk=oluk))
    for e in(1,-1):
        # disler
        nd=k.get('dis',15)
        for i in range(nd):
            t=i/(nd-1);x=.42+t*1.1;y=.245-.165*t**1.6-.01;y=max(y,.05);bo=(.075+.05*rng.random())*(1.9 if i in(nd-3,nd-7) else 1)*k.get('disb',1);q=p(x,y,-.165,e);bd([q,q+A(-.01,e*.012,-bo*.55),q+A(-.045,0,-bo*1.1)],.024+bo*.09,12,8,T=ds)
            x=.45+t*.98;y=max(.205-.15*t**1.5,.035);bo=(.065+.045*rng.random())*(1.8 if i in(nd-2,nd-6) else 1)*k.get('disb',1);q=jp(x,y,-.235,e);Rj=b['Rj'];bd([q,q+Rj@A(-.005,e*.012,bo*.55),q+Rj@A(-.045,0,bo*1.1)],.022+bo*.09,12,8,T=ds)
        for kk in k['boynuz'](e): bd([p(*q[:3],1) for q in kk['P']],kk['r'],kk.get('n',60),22,kk.get('d',1.),oluk=kk.get('o',.05),sp=kk.get('sp',.75))
        # kas, elmacik ve cene arkasinda katmanli boynuzsu plakalar
        for i in range(k.get('plaka',26)):
            t=rng.random();q=[(-.05-.5*t,.33+.05*rng.random(),.3-.75*rng.random()*(.3+t)),(.38-.75*t,.36,.40)][i%3==0];l=(.16+.3*rng.random())*k.get('plakab',1)*(.6+.6*t);a=p(*q,e);yn=unit(A(-1,e*(.25+.35*rng.random()),(q[2]+.05)*1.3+.12*rng.random()));bd([a-yn*.04,a+yn*l*.5+A(0,0,-.012),a+yn*l],.05+.035*rng.random(),16,10,.5)
        for i in range(9): x=-.2+i*.16;q=jp(x,.27-.017*i,-.33,e);l=(.17-.012*i)*k.get('plakab',1);bd([q,q+A(-l*.4,e*.05,-.05),q+A(-l,e*.06,-.06)],.036,14,8,.7)
    for i in range(7): x=.5+i*.14;a=p(x,0,.31-.032*i-.0*x);l=.12-.008*i;bd([a-A(0,0,.05),a+A(-.03,0,l*.5),a+A(-.1,0,l)],.04,14,8)
    hb.yap('boynuzlar',M['boynuz']);ds.yap('disler',M['dis'])
    # dil
    d=[jp(.05,0,-.26),jp(.5,0,-.2),jp(.9,0,-.17),jp(1.2,0,-.12)];v,f,u=boru([W(q) for q in d],[.09*s,.1*s,.07*s,.012*s],30,16,.45,up=up);ag('dil',v,f,M['dil'],{'boy':u})
    if M['goz'] is None: return
    for e in(1,-1):
        bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32,radius=1);o=bpy.context.object;bpy.ops.object.shade_smooth();F=R@frame((.32,e,.02));o.matrix_world=Matrix.Translation(W(p(.37,.292,.17,e)))@Matrix(F.tolist()).to_4x4()@Matrix.Scale(.098*s,4);o.data.materials.append(M['goz'])
# ---------- kanat ----------
def kanat(S,E,B,U,G,M,o,r=.3,kabar=.5,arch=.1,nu=44,nv=60,yir=.16):
    """S omuz, E dirsek, B bilek, U parmak uclari listesi, G govdeye baglanti"""
    S,E,B,G=map(lambda q:np.array(q,float),(S,E,B,G));c=lambda a:(a,.6,0,0,0)
    o.kon(S,E,r*1.25,r*.7,.2,c(.6));o.elip(S*.62+E*.38,(np.linalg.norm(E-S)*.38,r*.75,r*1.25),frame(E-S),.15,c(.5));o.kon(E,B,r*.72,r*.5,.12,c(.5));o.elip(E*.65+B*.35,(np.linalg.norm(B-E)*.36,r*.5,r*.72),frame(B-E),.12,c(.5));o.elip(B,(r*.62,)*3,k=.1,ch=c(.6))
    par=[]
    for u in U:
        u=np.array(u,float);m=B*.5+u*.5+A(0,0,np.linalg.norm(u-B)*arch);P=lambda t,m=m,u=u:((1-t)**2)*B+2*t*(1-t)*m+t*t*u;par.append(P);t=np.linspace(0,1,15);C=[P(q) for q in t];rr=[r*(.36*(1-q)**.8+.045)*(1+.35*(abs(q-.36)<.03)) for q in t]
        for i in range(14): o.kon(C[i],C[i+1],rr[i],rr[i+1],.05,c(.25))
    dd=unit(np.cross(np.array(U[0],float)-B,np.array(U[-1],float)-B));dd=dd if dd[2]<0 else -dd;hb=Toplu()
    v0=unit(B-E);hb.ekle(boru([B,B+v0*r*1.4+A(0,0,r*.8),B+v0*r*2.2+A(0,0,r*.2)],[r*.4,r*.28,.01],20,12))
    for P in par: q=P(1);e=unit(q-P(.93));hb.ekle(boru([P(.985),q+e*r*.5,q+e*r*1.0],[r*.08,r*.06,.004],10,8))
    hb.yap('pence',M['boynuz'])
    def yama(fn,ad):
        V=[];uu=[];vv=[]
        for i in range(nu+1):
            for j in range(nv+1): V.append(fn(i/nu,j/nv));uu.append(i/nu);vv.append(j/nv)
        F=[(i*(nv+1)+j,i*(nv+1)+j+1,(i+1)*(nv+1)+j+1,(i+1)*(nv+1)+j) for i in range(nu) for j in range(nv)];ag(ad,V,F,M['zar'],{'u':uu,'v':vv})
    bol=np.linalg.norm(np.array(U[0],float)-B)
    def kiv(u,v,i): return dd*(math.sin(math.pi*u)*v*kabar*bol*.22+ .012*bol*math.sin(u*31+i*2+v*2)*v*math.sin(math.pi*u))
    for i in range(len(par)-1):
        yama(lambda u,v,i=i:(lambda w:par[i](w)*(1-u)+par[i+1](w)*u+kiv(u,v,i))(v*(1-yir*math.sin(math.pi*u)*(1+.12*math.sin(u*23+i)))),'zar%d'%i)
    def ark(u): return ((1-u)**2)*B+2*u*(1-u)*E+u*u*S
    def son(u,v):
        w=v*(1-yir*1.1*math.sin(math.pi*u));h=u*u*(3-2*u);return ark(u)+(par[-1](w)-B)*(1-h)+(G-S)*w*h+kiv(u,v,9)
    yama(son,'zarg')
def bacak(o,P,r,M,on=(1,0,0),k=1.,pence=4):
    """P: kalca, diz, topuk, taban"""
    P=[np.array(p,float) for p in P];c=(.6,.55,0,0,0);o.kon(P[0],P[1],r,r*.62,.25*r,c);o.elip(P[0]*.6+P[1]*.4,(np.linalg.norm(P[1]-P[0])*.5,r*.7,r*1.15),frame(P[1]-P[0]),.2*r,c);o.kon(P[1],P[2],r*.6,r*.36,.2*r,c);o.elip(P[1]*.7+P[2]*.3,(np.linalg.norm(P[2]-P[1])*.38,r*.45,r*.62),frame(P[2]-P[1]),.15*r,c);o.kon(P[2],P[3],r*.36,r*.36,.15*r,c)
    T=Toplu();on=unit(np.array(on,float));sd=np.cross((0,0,1),on)
    for i in range(pence):
        a=(i/(pence-1)-.5)*1.5 if i<pence else 0;d=on*math.cos(a)+sd*math.sin(a);b=P[3]+d*r*.62*k+A(0,0,.12*r);e=P[3]+d*r*1.2*k-A(0,0,.12*r);o.kon(P[3],b,r*.3,r*.24,.1*r,(.7,.6,0,0,0));o.kon(b,e,r*.24,r*.17,.06*r,(.7,.6,0,0,0));T.ekle(boru([e-d*r*.1,e+d*r*.3+A(0,0,r*.12),e+d*r*.62-A(0,0,r*.2)],[r*.15,r*.12,.004],14,10))
    T.yap('pence',M)
# ---------- sahne ----------
def temiz():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=5;c.diffuse_bounces=2;c.glossy_bounces=2;c.transmission_bounces=3;c.transparent_max_bounces=12;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.sample_clamp_indirect=4;s.render.use_persistent_data=False;s.view_settings.view_transform='AgX';s.world=bpy.data.worlds.new('d');s.world.use_nodes=True;return s
def isik(tip,p,hed,guc,c,boy=1.):
    l=bpy.data.lights.new('i',tip);l.energy=guc;l.color=c
    if tip=='AREA': l.size=boy
    elif tip=='SUN': l.angle=boy
    else: l.shadow_soft_size=boy
    o=bpy.data.objects.new('i',l);bpy.context.scene.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(hed)-Vector(p)).to_track_quat('-Z','Y').to_euler();return o
def kamera(p,h,mm,f=None,odak=None):
    c=bpy.data.cameras.new('k');o=bpy.data.objects.new('k',c);s=bpy.context.scene;s.collection.objects.link(o);s.camera=o;c.lens=mm;c.clip_end=5000;o.location=p;o.rotation_euler=(Vector(h)-Vector(p)).to_track_quat('-Z','Y').to_euler()
    if f: c.dof.use_dof=True;c.dof.aperture_fstop=f;c.dof.focus_distance=(Vector(odak if odak is not None else h)-Vector(p)).length
    return o
def ciz(yol,w,h,sp):
    s=bpy.context.scene;s.render.resolution_x=w;s.render.resolution_y=h;s.cycles.samples=sp;s.render.filepath=os.path.abspath(yol);s.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True)
def deri_yap(o,mat,bolge,ad='deri',**k):
    """ayni SDF'yi farkli cozunurlukte bolgelere ayirip org"""
    for i,(lo,hi,h) in enumerate(bolge): v,f,c=o.orgu(lo,hi,h,**k);print(ad,i,len(v),flush=True);ag(ad+str(i),v,f,mat,{'boyut':c[:,0],'koyu':c[:,1],'karin':c[:,2],'yol':c[:,3],'et':c[:,4]})
