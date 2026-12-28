"""python3 sahneler.py <1-5> <cikti.png> [genislik] [ornek]"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from yont import *
from scipy.ndimage import gaussian_filter,zoom
no=int(sys.argv[1]);cik=sys.argv[2];W_=int(sys.argv[3]) if len(sys.argv)>3 else 800;SP=int(sys.argv[4]) if len(sys.argv)>4 else 24;H_=round(W_*9/16)
HK=1. if W_>1200 else 1.5   # on izlemede kaba orgu
rng=np.random.default_rng(no+4);s=temiz()
try: s.view_settings.look='AgX - Medium High Contrast'
except Exception as e: print(e)
def fbm(n,okt=7,r=.5,seed=0,b=3):
    q=np.random.default_rng(seed);o=np.zeros((n,n));a=1
    for i in range(okt):
        m=b*2**i+3
        if m>n: break
        g=zoom(q.random((m,m)),(n+n//m*2)/m+.02,order=3)[:n,:n];o+=a*(g-.5);a*=r
    return o
def gok(ust,alt,bulut_a,bulut_k,yog=(.45,.7),guc=1.,gunes=None,gr=(1,.6,.3,1),gg=6.,olc=1.6,exp=60.):
    t=s.world.node_tree;d=Dugum.__new__(Dugum);d.t=t;t.nodes.clear();out=t.nodes.new('ShaderNodeOutputWorld');v=d.y('ShaderNodeTexCoord').outputs['Generated'];p=d.y('ShaderNodeSeparateXYZ',i={0:v});z=d.mat('MAXIMUM',p.outputs[2],0.)
    r=d.mix(d.ss(z,0.,.55),renk(alt),renk(ust));q=d.mat('ADD',z,.16);uv=d.y('ShaderNodeCombineXYZ',i={0:d.mat('DIVIDE',p.outputs[0],q),1:d.mat('DIVIDE',p.outputs[1],q)}).outputs[0]
    n=d.gur(uv,olc,10,.6);n2=d.gur(uv,olc*2.7,8,.6);m=d.ss(n,*yog);r=d.mix(m,r,d.mix(d.ss(n2,.3,.7),renk(bulut_k),renk(bulut_a)))
    if gunes is not None:
        g=unit(A(*gunes));dt=d.y('ShaderNodeVectorMath',operation='DOT_PRODUCT',i={0:v,1:tuple(g)}).outputs['Value'];dt=d.mat('MAXIMUM',dt,0.);h=d.mat('MULTIPLY',d.mat('POWER',dt,exp),d.mat('SUBTRACT',1.,d.mat('MULTIPLY',m,.6)));h=d.mat('ADD',h,d.mat('MULTIPLY',d.mat('POWER',dt,5.),.12));r=d.mix(1.,r,d.mix(d.mat('MINIMUM',h,1.),(0,0,0,1),tuple(x*gg for x in gr[:3])+(1,)),'ADD')
    t.links.new(d.y('ShaderNodeBackground',i={0:r,1:guc}).outputs[0],out.inputs[0])
def kaya(ad,ana='#4b4640',koyu='#1c1a19',cim=None,kar=0,islak=.8,sc=1.):
    d=Dugum(ad);co=d.y('ShaderNodeNewGeometry').outputs['Position'];n=d.gur(co,1.2*sc,12,.68);nz=d.y('ShaderNodeSeparateXYZ',i={0:d.y('ShaderNodeNewGeometry').outputs['Normal']}).outputs[2];r=d.mix(d.ss(n,.35,.65),renk(koyu),renk(ana));cr=d.y('ShaderNodeTexVoronoi',feature='DISTANCE_TO_EDGE',i={'Vector':d.y('ShaderNodeVectorMath',operation='ADD',i={0:co,1:d.y('ShaderNodeTexNoise',i={'Vector':co,'Scale':2.*sc,'Detail':8}).outputs['Color']}).outputs[0],'Scale':1.1*sc}).outputs[0];ct=d.ss(cr,0.,.06);r=d.mix(d.mat('MULTIPLY',d.mat('SUBTRACT',1.,ct),.7),r,(.01,.01,.01,1));p=islak
    if cim: f=d.mat('MULTIPLY',d.ss(nz,.6,.85),d.ss(d.gur(co,2.*sc,8,.7),.4,.55));r=d.mix(f,r,d.mix(d.gur(co,25.*sc),renk(cim),renk('#20260f')))
    if kar: f=d.mat('MULTIPLY',d.ss(nz,.55,.75),d.ss(d.gur(co,.6*sc,8,.7),.35,.5));r=d.mix(d.mat('MULTIPLY',f,kar),r,(.75,.8,.86,1))
    bm=d.y('ShaderNodeBump',i={'Height':d.mat('ADD',d.gur(co,9.*sc,14,.72),d.mat('MULTIPLY',ct,.5)),'Strength':1.,'Distance':.12/sc}).outputs[0];d.bag(d.y('ShaderNodeBsdfPrincipled',i={'Base Color':r,'Roughness':p,'Normal':bm}).outputs[0],'Surface');return d.m
def arazi(ad,mat,x0,y0,boy,H,n):
    x=np.linspace(0,boy,n);X,Y=np.meshgrid(x+x0,x+y0,indexing='ij');Z=H(X,Y);i=np.arange(n*n).reshape(n,n);return ag(ad,np.stack([X,Y,Z],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4),mat)
def deniz(z,renk_,boy=400,n=700,gen=1.,x0=-60,y0=-200,sis=0):
    def H(X,Y):
        o=np.zeros_like(X);q=np.random.default_rng(5)
        for i in range(46):
            l=gen*14*.86**i+.25;a=q.normal(.6,.8);k=2*np.pi/l;f=k*(X*math.cos(a)+Y*math.sin(a))+q.random()*6.28;o+=l*.021*(2*(.5+.5*np.sin(f))**1.7-1)
        return o+z
    # yakin sik, uzak seyrek
    u=np.linspace(-1,1,n);w=np.sign(u)*(np.abs(u)**2.6)*boy;X,Y=np.meshgrid(w+x0,w+y0,indexing='ij');Z=H(X,Y);i=np.arange(n*n).reshape(n,n)
    d=Dugum('su');co=d.y('ShaderNodeNewGeometry').outputs['Position'];bm=d.y('ShaderNodeBump',i={'Height':d.mat('ADD',d.gur(co,2.2,10,.6),d.mat('MULTIPLY',d.gur(co,.5,5),1.5)),'Strength':.55,'Distance':.25}).outputs[0]
    zz=d.y('ShaderNodeSeparateXYZ',i={0:co}).outputs[2];kp=d.mat('MULTIPLY',d.ss(zz,z+.45*gen,z+1.2*gen),d.ss(d.gur(co,1.6,12,.75),.5,.62));r=d.mix(kp,renk(renk_),(.7,.76,.78,1));d.bag(d.y('ShaderNodeBsdfPrincipled',i={'Base Color':r,'Roughness':d.fm(kp,.07,.7),'IOR':1.333,'Normal':bm}).outputs[0],'Surface')
    ag('su',np.stack([X,Y,Z],-1).reshape(-1,3),np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4),d.m);return H
def diken(C,rr,M,a,b,adet,boy,kal=.32,ince=.5,yat=.8,up=(0,0,1),sir=0.):
    T=Toplu();n=len(C)
    for i in range(adet):
        t=a+(b-a)*(i+.5)/adet;q=t*(n-1);j=min(int(q),n-2);p=C[j]*(1-q+j)+C[j+1]*(q-j);d=unit(C[j+1]-C[j]);u=unit(np.array(up,float)-d*np.dot(up,d));sd=np.cross(d,u);r=rr[j];L=boy(t)*(.85+.3*rng.random())
        for e in((0,) if not sir else (-1,0,1)): 
            k=unit(u+sd*e*sir);l=L*(1 if e==0 else .55);w=p+k*r*.93;T.ekle(boru([w-k*l*.25,w+k*l*.45+d*l*yat*.25,w+k*l*.8+d*l*yat],[l*kal,l*kal*.6,l*.01],14,10,ince,up=np.cross(d,k)+1e-4))
    T.yap('diken',M)
def mats(ana,koyu,karin,bz,goz,isik=.4,**k): return dict(deri=deri('d',ana,koyu,karin,**k),boynuz=boynuz('b',*bz),dis=dis_mat(),dil=sade('dil','#6b1f22',.3),goz=goz_mat('g',*goz,isik))
boy2=lambda e,P:[(x,e*y,z) for x,y,z in P]
sis=None;par=None;ren=(1,1,1);poz=1.
if no in(1,5):   # Kor Hukumdari, 5: Karakor
    K=dict(plakab=1.05,burun=.98,genis=1.06,dis=16,boynuz=lambda e:[dict(P=boy2(e,[(-.15,.2,.34),(-.6,.33,.58),(-1.2,.42,.66),(-1.75,.36,.98)]),r=.135),dict(P=boy2(e,[(-.3,.33,.16),(-.75,.5,.2),(-1.2,.55,.45)]),r=.085),dict(P=boy2(e,[(-.32,.38,-.08),(-.66,.54,-.12),(-1.,.62,.0)]),r=.06)])
    M=mats('#7d2c1a','#17100f','#a8713f',('#7d6c55','#15100e'),('#ffcf3a','#b03c04'),.7,iri=10.,ince=30.,der=.018,parla=.12)
    if no==5: K.update(plakab=1.35,dis=18,disb=1.2);M=mats('#2b2224','#070506','#7a2410',('#2c2422','#060505'),('#ff8a1a','#c01c00'),1.6,iri=7.,ince=26.,der=.03,parla=.2)
    o=Sekil();R=frame((1,.18,-.06));b=bas(o,K,R,A(0,0,0),1.,.36)
    C,rr=o.zincir([(-.25,-.02,.0),(-.9,-.2,.05),(-1.9,-.7,-.35),(-3.0,-1.7,-1.0),(-4.1,-3.2,-1.3),(-5.6,-4.6,-2.4)],[.36,.36,.46,.62,.85,1.1],34,.1,(.8,.8,0,0,0));o.zincir([(-.3,-.02,-.25),(-.9,-.18,-.16),(-1.85,-.62,-.62),(-2.95,-1.6,-1.35),(-4.,-3.1,-1.8),(-5.5,-4.5,-3.)],[.27,.28,.37,.5,.7,.9],30,.12,(.3,.1,1,0,0))
    kes=lambda X:.02+.14*np.clip((.15-X[...,0])/.35,0,1);deri_yap(o,M['deri'],[((-1.6,-1.25,-1.6),(1.9,1.1,.9),.0082*HK),((-6.5,-5.8,-4.),(-1.55,.3,.8),.022*HK)],kesk=kes);bas_ek(b,K,M,rng);diken(C,rr,M['boynuz'],.09,1,26,lambda t:.28+.5*t,sir=.9)
    gok('#1a0d0a','#5a200c','#2b1410','#0c0807',(.35,.65),.35)
    sut=kaya('sut','#3a302a','#0d0b0a',sc=1.3)
    for i,(x,y,r) in enumerate([(-17,-7.5,1.3),(-20,-15,1.4),(-13,-17,1.3),(-24,-1,1.4),(-30,-11,1.6)]):
        h=[14,4.,14,14,14][i];V,F,U=boru([(x,y,-6+q*(h+6)/5) for q in range(6)],[r]*6,60,40,oluk=.05);V+=rng.normal(0,.012,V.shape);ag('sut',V,F,sut)
        V,F,U=boru([(x,y,h),(x,y,h+.5),(x,y,h+1)],[r*1.05,r*1.5,r*1.6],10,40);ag('bas',V,F,sut)
    isik('AREA',(-3,-3.4,3.),(-.5,0,0),620,(1,.38,.12),2.);isik('AREA',(1.,4.5,3.4),(0,0,0),300,(1,.80,.62),1.6);isik('AREA',(4,1.5,-2.4),(0,0,0),190,(1,.36,.1),2.);isik('AREA',(-2.5,4,1),(-1.5,0,0),90,(.45,.6,1),2.)
    isik('POINT',tuple(b['W'](A(.0,0,-.25))),(0,0,0),34,(1,.3,.05),.08);isik('POINT',tuple(b['W'](A(.55,0,-.2))),(0,0,0),9,(1,.36,.07),.06)
    kamera(*(((3.6,1.75,-.75),(-.35,-.2,.12),40) if no==5 else ((3.05,3.05,-.35),(-.32,-.28,.06),46)),3.2,b['W'](A(.4,.3,.1)));sis=(6.,60.,(.10,.022,.006),.6);par=('kor',120)
if no in(2,3):
    if no==2: # Kadim: agir, dort ayakli, yosunlu
        K=dict(plakab=.75,burun=.86,genis=1.22,yuk=1.12,dis=11,disb=1.15,boynuz=lambda e:[dict(P=boy2(e,[(-.2,.26,.34),(-.6,.55,.42),(-.95,.74,.2),(-.85,.86,-.2),(-.5,.88,-.35)]),r=.17,o=.09),dict(P=boy2(e,[(-.34,.3,.3),(-.8,.36,.42),(-1.15,.42,.36)]),r=.09)])
        M=mats('#5d5a40','#23241d','#8d8059',('#8a8069','#26211b'),('#e8b23a','#7a4a10'),.25,iri=5.,ince=15.,der=.045,puruz=.6,yosun='#5a6b22');M['zar']=zar('z','#4a4330','#1d1a12','#a8742c',.72)
        o=Sekil();Tt=[(-8.6,-3.4,.35),(-6.6,-2.4,.45),(-4.4,-.9,1.1),(-2.3,0,2.35),(-.6,0,2.75),(.9,0,2.85),(2.1,.05,3.5),(2.9,.3,4.45),(3.75,.6,4.75)];C,rr=o.zincir(Tt[::-1],[.42,.5,.66,1.02,1.12,.98,.6,.33,.1],60,.25,(.85,.7,0,0,0));B1=[(3.7,.62,4.45),(2.95,.32,4.1),(2.25,.08,3.1),(1.1,0,2.25),(-.5,0,2.05),(-2.2,0,1.85)];o.zincir(B1,[.33,.4,.5,.8,.92,.7],40,.25,(.3,.1,1,0,0))
        for q in range(5): p=np.array(B1[0])*(1-q/5)+np.array(B1[1])*q/5;o.kon(p,p-A(.05,0,.38+.08*math.sin(q*2)),.09,.03,.1,(0,.3,.6,q*.2,0))
        b=bas(o,K,frame((1,.42,-.22)),A(4.05,.72,4.72),1.02,.12)
        for e in(1,-1):
            bacak(o,[(1.0,e*.75,2.4),(.55,e*1.25,1.45),(1.15,e*1.2,.55),(1.25,e*1.2,.18)],.52,M['boynuz']);bacak(o,[(-2.1,e*.65,2.3),(-1.35,e*1.2,1.45),(-2.35,e*1.15,.7),(-2.,e*1.15,.18)],.62,M['boynuz'])
        for e in(1,-1):
            f=Sekil();kanat((.55,e*.75,3.35),(-.55,e*2.1,4.9),(.75,e*3.4,6.1),[(-.6,e*7.4,6.9),(-3.2,e*7.,5.7),(-4.9,e*5.6,4.4),(-5.2,e*3.5,3.4)],(-3.,e*.5,2.6),M,f,.34,.55,.1);deri_yap(f,M['deri'],[((-5.8,min(e*.2,e*8),2.2),(1.8,max(e*.2,e*8),7.9),.034*HK)],'kol')
        deri_yap(o,M['deri'],[((2.9,-.9,2.9),(6.2,2.9,6.3),.0125*HK),((-9.3,-4.3,-.2),(2.92,2.6,5.6),.03*HK)],kesk=lambda X:.02+.16*np.clip((4.25-X[...,0])/.3,0,1));bas_ek(b,K,M,rng);diken(C,rr,M['boynuz'],.06,1,44,lambda t:.18+.6*math.sin(math.pi*min(1,t*1.25))**1.0*(1-t*.55),kal=.42,sir=.0)
        gok('#4f6f8c','#d9b48a','#f0d9bd','#59606b',(.42,.62),.7,(-1.,-.75,.22),(1,.68,.36,1),9.,1.2,60.)
        a1=fbm(700,8,.55,2);ax=np.linspace(-30,40,700)
        from scipy.interpolate import RegularGridInterpolator as RG
        gi=RG((ax,ax),a1,bounds_error=False,fill_value=0);H=lambda X,Y:(lambda r,n:np.where(True,n*1.1*np.clip((r-2)/6,.12,1)-np.clip(r-7.5,0,99)**1.35*1.0*(.8+n)-.05,0))(np.hypot((X+1.)*.75,Y*1.25),gi(np.stack([X,Y],-1)))
        arazi('kaya',kaya('kaya','#6b665c','#24221f',cim='#4c5a22',sc=.8),-20,-20,44,H,700)
        a2=fbm(500,8,.5,9,4);bx=np.linspace(-420,60,500);dg=lambda X,Y:zoom(a2,1)*130*np.clip((-X-20)/90,0,1)-46+np.clip((-X-140)/160,0,1)*30;arazi('dag',kaya('dag','#5d625c','#2b302c',cim='#3f4c28',kar=.9,sc=.05),-420,-250,480,dg,500)
        # insan (olcek)
        mt=[sade('i%d'%i,c,.8) for i,c in enumerate(['#4a1c18','#2a211a','#b58863','#8b8f94'])];ix,iy=5.6,-1.9;iz=float(np.ravel(H(np.array([ix]),np.array([iy])))[0])
        def pr(P,r,m,duz=1.): v,f,u=boru([(ix+x*.62,iy+y*.62,iz+z*.62) for x,y,z in P],[q*.62 for q in r],20,14,duz,up=(1,0,.01));ag('ins',v,f,mt[m])
        pr([(0,-.1,0),(.03,-.1,.45),(0,-.08,.9)],[.06,.075,.1],1);pr([(.1,.12,0),(.1,.12,.45),(0,.08,.9)],[.06,.075,.1],1);pr([(0,0,.8),(0,0,1.15),(0,0,1.45),(0,0,1.56)],[.17,.17,.2,.07],1);pr([(0,0,1.55),(0,0,1.68),(0,0,1.84)],[.10,.135,.04],0);pr([(-.0,-.2,1.42),(-.12,-.3,1.15),(-.38,-.2,1.2)],[.07,.06,.04],1);pr([(0,.2,1.42),(.05,.3,1.1),(-.05,.3,.85)],[.07,.06,.04],1);pr([(.12,0,1.5),(.22,0,1.),(.36,.03,.15)],[.2,.27,.36],0,.45);pr([(-.02,.3,.0),(-.02,.3,1.),(-.02,.3,2.)],[.018]*3,3)
        isik('SUN',(1.5,-9,6.),(0,0,2),5.5,(1,.74,.46),.02);isik('AREA',(9,8,6),(2,0,3),1000,(.62,.78,1),6.)
        kamera((13.6,7.6,1.0),(.2,.1,3.55),29);sis=(16.,420.,(.50,.42,.32),.85);par=('toz',0)
    else: # Firtina: ince, iki bacakli, ucan
        K=dict(plakab=1.2,burun=1.08,genis=.92,yuk=.92,dis=17,boynuz=lambda e:[dict(P=boy2(e,[(-.15,.18,.33),(-.7,.26,.45),(-1.4,.32,.42),(-2.05,.28,.6)]),r=.11),dict(P=boy2(e,[(-.28,.3,.18),(-.8,.44,.2),(-1.4,.48,.3)]),r=.075),dict(P=boy2(e,[(-.3,.36,-.05),(-.7,.52,-.06),(-1.15,.56,.02)]),r=.055)])
        M=mats('#34383f','#0c0d10','#6d6a66',('#57534e','#0c0b0b'),('#8fd0ff','#1a5aa8'),.5,iri=8.,ince=24.,der=.026,puruz=.38,parla=.2);M['zar']=zar('z','#33201f','#0b0707','#a33a18',.0)
        o=Sekil();Tt=[(3.5,.35,.95),(2.75,.1,1.0),(1.9,0,.55),(.95,0,.2),(0,0,.1),(-1.2,0,-.05),(-2.5,.1,-.1),(-4.3,.5,.1),(-6.2,.8,.55),(-8.,.5,.9)];C,rr=o.zincir(Tt,[.27,.3,.4,.62,.66,.5,.32,.2,.11,.03],70,.2,(.85,.85,0,0,0));o.zincir([(3.4,.34,.78),(2.7,.1,.8),(1.9,0,.3),(1.0,0,-.12),(0,0,-.2),(-1.2,0,-.28),(-2.4,.1,-.24)],[.2,.23,.31,.52,.55,.4,.22],40,.2,(.3,.15,1,0,0))
        for e in(1,-1): o.elip((.75,e*.42,.12),(.75,.36,.45),k=.3,ch=(.5,.6,0,0,0));bacak(o,[(-1.1,e*.4,-.2),(-1.75,e*.72,-.75),(-2.7,e*.6,-.62),(-3.05,e*.6,-.85)],.33,M['boynuz'],(-.4,0,-1.),.9)
        b=bas(o,K,frame((1,.3,-.16)),A(3.78,.43,.93),.74,.5)
        T3=roty(-.12)
        for e in(1,-1):
            f=Sekil();y=.55 if e>0 else .1;kanat((.6,e*.5,.35),(.05,e*2.0,1.25+y*.4),(1.2,e*3.5,1.2+y),[(1.0,e*7.6,1.5+y*2.4),(-1.2,e*7.3,.8+y*2.),(-3.,e*5.8,.25+y*1.4),(-3.5,e*3.6,-.05+y*.6)],(-2.3,e*.24,-.05),M,f,.27,.75,.09);deri_yap(f,M['deri'],[((-4.2,min(e*.1,e*8.2),-1.),(2.2,max(e*.1,e*8.2),3.8),.032*HK)],'kol')
        deri_yap(o,M['deri'],[((2.4,-.9,-.5),(5.5,1.8,2.2),.0092*HK),((-8.3,-1.5,-1.8),(2.42,1.8,1.3),.022*HK)],kesk=lambda X:.02+.12*np.clip((3.9-X[...,0])/.25,0,1));bas_ek(b,K,M,rng);diken(C,rr,M['boynuz'],.04,.97,54,lambda t:.16+.32*math.sin(math.pi*t),kal=.3,ince=.4,sir=.6)
        gok('#1a2836','#c4622c','#b56a48','#10141a',(.4,.56),.8,(-1.,-.42,.13),(1,.42,.12,1),16.,1.5,130.)
        deniz(-15,'#04090c',900,900,1.7,0,0);isik('SUN',(-10,-4.2,2.),(0,0,0),6.5,(1,.52,.24),.03);isik('AREA',(9,8,5),(1,0,0),3600,(.5,.68,1),6.);isik('AREA',(5,-1,-7),(1,0,0),350,(1,.6,.4),6.)
        ks=kaya('ks','#2c2a2a','#0b0b0c',sc=.3)
        for i,(x,y,r,h) in enumerate([(-110,-92,12,30),(-190,-60,26,62),(-150,8,14,26),(-260,-10,40,90)]): 
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7,radius=1,location=(x,y,-15));a=bpy.context.object;a.scale=(r,r*.8,h);t=bpy.data.textures.new('t%d'%i,'CLOUDS');t.noise_scale=.32;t.noise_depth=8;m=a.modifiers.new('d','DISPLACE');m.texture=t;m.strength=1.1;a.data.materials.append(ks)
        kamera((9.8,5.4,-1.3),(-.35,.75,1.05),25);sis=(20.,620.,(.30,.13,.07),.8);par=('yagmur',420)
if no==4: # Derinlerin efendisi: kanatsiz, uzun su ejderhasi
    K=dict(plakab=.55,burun=.95,genis=1.,dis=14,disb=.85,boynuz=lambda e:[dict(P=boy2(e,[(-.2,.2,.35),(-.6,.38,.75),(-1.2,.5,.95),(-1.7,.45,1.45)]),r=.09),dict(P=boy2(e,[(-.62,.39,.76),(-.6,.55,1.1),(-.85,.6,1.45)]),r=.055),dict(P=boy2(e,[(-1.15,.49,.94),(-1.05,.68,1.3),(-1.3,.75,1.65)]),r=.045)])
    M=mats('#3f7d84','#0f2c3a','#d8d2b4',('#d8cfb4','#4a3d2c'),('#f3dc7a','#1c7f70'),.25,iri=8.,ince=20.,der=.024,puruz=.3,parla=.55,sss=.1);yz=zar('yz','#1d5f6c','#0a2832','#3aa7a6')
    o=Sekil();P1=[(1.6,.5,3.9),(.85,.25,4.35),(-.4,-.3,4.0),(-1.0,-.4,2.7),(-.4,-.4,1.2),(.3,-.7,-.3),(0,-1.3,-2.)];C,rr=o.zincir(P1,[.36,.4,.5,.62,.75,.85,.85],60,.15,(.85,.75,0,0,0));o.zincir([(1.55,.5,3.65),(.85,.12,4.02),(.0,-.25,3.7),(-.5,-.38,2.75),(.1,-.36,1.35),(.85,-.66,-.2),(.6,-1.3,-2)],[.26,.3,.36,.42,.52,.6,.6],50,.15,(.2,.05,1,0,0))
    b=bas(o,K,frame((1,-.55,-.2)),A(1.85,.4,3.86),1.12,.24);X2=[]
    for P,r in(([(-1.5,-2.,-2.5),(-2.5,-3.2,.2),(-3.8,-4.4,1.9),(-5.4,-5.,1.6),(-6.4,-5.,-.4),(-6.8,-5.,-2.5)],.85),([(-7.5,-2.6,-2.5),(-8.2,-1.6,-.1),(-9.4,-.4,1.1),(-11.,.8,.6),(-12,1.4,-2.)],.66),([(-5.5,3.6,-2.),(-5.9,4.3,.2),(-6.9,5.2,1.5),(-8.3,5.7,2.1),(-9.4,5.4,2.6)],.34)):
        f=Sekil();r2=[r]*len(P) if r>.4 else [r,r*.9,r*.65,r*.35,r*.08];c,q=f.zincir(P,r2,46,.1,(.85,.7,0,0,0));lo=np.min(P,0)-r-.3;hi=np.max(P,0)+r+.3;lo[2]=-1.3;deri_yap(f,M['deri'],[(lo,hi,.032*HK)],'halka');X2.append((c,q))
    deri_yap(o,M['deri'],[((.35,-1.,2.5),(4.0,2.4,5.4),.0095*HK),((-2.3,-2.4,-1.3),(.37,1.2,5.4),.022*HK),((.35,-2.4,-1.3),(2.,.6,2.55),.022*HK)],kesk=lambda X:.02+.14*np.clip((2.0-X[...,0])/.3,0,1));bas_ek(b,K,M,rng)
    def yele(C,rr,a,bb,boy,up,n=170,w=26):
        V=[];uu=[];vv=[];m=len(C)
        for i in range(n+1):
            t=a+(bb-a)*i/n;q=t*(m-1);j=min(int(q),m-2);p=C[j]*(1-q+j)+C[j+1]*(q-j);d=unit(C[j+1]-C[j]);u=unit(np.array(up,float)-d*np.dot(up,d)) if abs(np.dot(up,d))<.97 else unit(np.cross(d,(0,1,0)));sd=np.cross(d,u);k=i/n*22;f=k-math.floor(k);L=boy*math.sin(math.pi*min(1,.08+i/n*.95))**.6*(.62+.38*(1-abs(2*f-1))**.7)
            for z in range(w+1): g=z/w;V.append(p+u*(rr[j]*.85+L*g)+d*L*.7*g*g+sd*.10*L*math.sin(k*.9+g*2.5)*g);uu.append(f);vv.append(g*.9)
        ag('yele',V,[(i*(w+1)+z,i*(w+1)+z+1,(i+1)*(w+1)+z+1,(i+1)*(w+1)+z) for i in range(n) for z in range(w)],yz,{'u':uu,'v':vv})
    n_=len(C);ups=(-1,-.1,.55);yele(C,rr,.03,.98,1.05,ups)
    for c,q in X2: yele(c,q,.02,.98,q.max()*1.1,(0,0,1))
    # yanak yuzgecleri ve biyiklar
    Wf=b['W']
    for e in(1,-1):
        kk=[A(-.3,e*.34,-.1+.0*i) for i in range(6)];uc=[A(-.55-.5*math.sin(i/5*2.6+.3),e*(.75+.32*math.sin(i/5*3.)),.62-1.35*i/5) for i in range(6)];V=[];uu=[];vv=[]
        for i in range(6): v,f,u=boru([Wf(kk[i]),Wf((kk[i]+uc[i])/2+A(0,e*.08,.03)),Wf(uc[i])],[.04,.025,.004],16,8);ag('isin',v,f,M['boynuz'],{'boy':u})
        for i in range(5):
            V=[];uu=[];vv=[]
            for p in range(13):
                for z in range(17):
                    g=z/16;t=p/12;h=g*(1-.2*math.sin(math.pi*t));f=lambda i:(1-h)**2*kk[i]+2*h*(1-h)*((kk[i]+uc[i])/2+A(0,e*.08,.03))+h*h*uc[i];V.append(Wf(f(i)*(1-t)+f(i+1)*t));uu.append(t);vv.append(g*.9)
            ag('yz',V,[(p*17+z,p*17+z+1,(p+1)*17+z+1,(p+1)*17+z) for p in range(12) for z in range(16)],yz,{'u':uu,'v':vv})
        for P,r in(([(1.35,.14,.0),(1.5,.45,.12),(1.05,.85,.05),(.5,1.1,-.4),(-.1,1.25,-.5),(-.7,1.2,-.25)],.03),([(1.1,.12,-.5),(.95,.25,-.85),(.55,.35,-1.05),(.1,.5,-1.0)],.022)): v,f,u=boru([Wf((x,y*e,z)) for x,y,z in P],[r*(1-.8*i/len(P)) for i in range(len(P))],50,10);ag('biyik',v,f,M['boynuz'],{'boy':u*.3})
    deniz(0,'#04333a',700,1000,.5,0,0)
    kp=sade('kopuk','#dfeaea',.6);kv=[];kf=[]
    gok('#16344f','#e0a878','#e9b48e','#34485f',(.42,.64),.75,(-1.,.12,.16),(1,.6,.34,1),12.,1.3,90.);isik('SUN',(-10,1.6,3.),(0,0,0),4.8,(1,.66,.42),.03);isik('AREA',(7,7,7),(1,0,3),900,(.66,.82,1),5.);isik('AREA',(6,-4,1),(1,0,3),260,(.3,.8,.85),5.)
    ks=kaya('ks','#3a3f45','#12161a',sc=.2)
    for i,(x,y,r,h) in enumerate([(-75,-40,12,40),(-110,-10,16,30),(-95,38,12,46),(-150,60,22,60),(-60,60,8,20)]):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7,radius=1,location=(x,y,-2));a=bpy.context.object;a.scale=(r,r*.8,h);t=bpy.data.textures.new('t%d'%i,'CLOUDS');t.noise_scale=.33;t.noise_depth=8;m=a.modifiers.new('d','DISPLACE');m.texture=t;m.strength=1.1;a.data.materials.append(ks)
    kamera((9.6,4.8,1.6),(-.7,.1,3.1),28.5);sis=(14.,520.,(.42,.36,.36),.8);par=('serpinti',150)
print('orgu tamam',flush=True)
ham=cik.replace('.png','_h.png');ciz(ham,W_,H_,SP)
# uzaklik gecisi
d=Dugum('uzak');ld=d.y('ShaderNodeCameraData').outputs['View Distance'];e=d.y('ShaderNodeEmission',i={0:d.y('ShaderNodeCombineXYZ',i={0:d.mat('DIVIDE',ld,1000.),1:1.,2:0.}).outputs[0]});d.bag(e.outputs[0],'Surface')
s.view_layers[0].material_override=d.m;t=s.world.node_tree;t.nodes.clear();ow=t.nodes.new('ShaderNodeOutputWorld');bg=t.nodes.new('ShaderNodeBackground');bg.inputs[0].default_value=(0,0,0,1);t.links.new(bg.outputs[0],ow.inputs[0]);s.cycles.use_denoising=False;s.camera.data.dof.use_dof=False;s.view_settings.view_transform='Raw';s.cycles.max_bounces=0
uz=cik.replace('.png','_u.exr');s.render.resolution_x=W_;s.render.resolution_y=H_;s.cycles.samples=8;s.render.image_settings.file_format='OPEN_EXR';s.render.filepath=os.path.abspath(uz);bpy.ops.render.render(write_still=True)
im=bpy.data.images.load(os.path.abspath(uz));q=np.array(im.pixels[:],np.float32).reshape(H_,W_,4)[::-1];Mk=q[...,1];U=q[...,0]/np.maximum(Mk,1e-3)*1000
import json;np.savez_compressed(cik.replace('.png','.npz'),U=U,M=Mk);json.dump(dict(sis=sis,par=par,no=no),open(cik.replace('.png','.json'),'w'))
