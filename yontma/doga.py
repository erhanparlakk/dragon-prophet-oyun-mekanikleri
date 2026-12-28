"""Agac, dal, cimen ve zemin dokulari: python3 doga.py <cikti klasoru>
agac.webp 3x2 kutu: [cam, yaprakli agac, kuru agac] / [cam dali, yaprak kumesi, kuru dal]; cimen.webp; zemin.jpg (R cimen, G kaya, B kum/kar)"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import bpy,numpy as np,math
from PIL import Image
cik=sys.argv[1];os.makedirs(cik,exist_ok=True);rng=np.random.default_rng(5);A=lambda *a:np.array(a,float);un=lambda v:v/(np.linalg.norm(v)+1e-9)
def temiz():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=False;s.render.film_transparent=True;s.view_settings.view_transform='Standard';w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.8,.9,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.75;l=bpy.data.lights.new('g','SUN');l.energy=2.4;l.angle=.5;o=bpy.data.objects.new('g',l);o.rotation_euler=(.75,.0,-.6);s.collection.objects.link(o);return s
class Ag:
    def __init__(s): s.v=[];s.f=[];s.c=[];s.n=0
    def ekle(s,v,f,c):
        v=np.asarray(v,float);s.v.append(v);s.f+= [tuple(i+s.n for i in q) for q in f];s.c.append(np.broadcast_to(c,(len(v),3)));s.n+=len(v)
    def boru(s,P,R,c,m=7):
        P=[np.asarray(p,float) for p in P];V=[]
        for i,p in enumerate(P):
            d=un(P[min(i+1,len(P)-1)]-P[max(i-1,0)]);x=un(np.cross(d,A(.3,.9,.2)));y=np.cross(d,x);V+=[p+(x*math.cos(a)+y*math.sin(a))*R[i] for a in np.arange(m)/m*6.283]
        s.ekle(V,[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(len(P)-1) for j in range(m)],c)
    def yap(s):
        me=bpy.data.meshes.new('m');me.from_pydata(np.concatenate(s.v).tolist(),[],s.f);a=me.color_attributes.new('c','FLOAT_COLOR','POINT');c=np.concatenate(s.c);a.data.foreach_set('color',np.c_[c,np.ones(len(c))].astype(np.float32).ravel());m=bpy.data.materials.new('m');m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];q=t.nodes.new('ShaderNodeAttribute');q.attribute_name='c';t.links.new(q.outputs['Color'],b.inputs['Base Color']);b.inputs['Roughness'].default_value=.8;me.materials.append(m);o=bpy.data.objects.new('o',me);bpy.context.scene.collection.objects.link(o)
def cek(s,merkez,boy,yon,n=512):
    c=bpy.data.cameras.new('k');c.type='ORTHO';c.ortho_scale=boy;o=bpy.data.objects.new('k',c);s.collection.objects.link(o);s.camera=o
    from mathutils import Vector
    o.location=Vector(merkez)+Vector(yon)*30;o.rotation_euler=(-Vector(yon)).to_track_quat('-Z','Y').to_euler();s.render.resolution_x=s.render.resolution_y=n;p=os.path.join(cik,'_t.png');s.render.filepath=p;bpy.ops.render.render(write_still=True);im=np.array(Image.open(p).convert('RGBA'),float)/255;os.remove(p);return im
IG=[A(.055,.115,.035),A(.09,.17,.05),A(.13,.21,.07)];KB=A(.16,.1,.065);YP=[A(.10,.2,.035),A(.17,.29,.05),A(.26,.36,.08)]
def camdal(a,p,d,L,yuk=A(0,0,1),sik=1.,ara=.085,en=.011):   # bir cam dali: ana sap, yan surgunler, igneler
    d=un(d);y=un(np.cross(yuk,d));a.boru([p,p+d*L*.5-yuk*L*.03,p+d*L],[.02*L+.008,.012*L+.005,.003],KB,5)
    for t in np.arange(.08,1,ara/max(L,.7)):
        for e in(-1,1):
            l=L*(.42*(1-t)+.09)*rng.uniform(.8,1.15);q=p+d*L*t-yuk*L*.03*math.sin(t*3.1);u=un(d*.75+y*e+yuk*rng.uniform(-.16,.12));n=int(l*38*sik)+5
            for k in range(n):
                w=q+u*l*k/n;z=un(u*.55+np.cross(u,yuk)*rng.normal(0,.8)+yuk*rng.uniform(-.25,.7));g=.085*rng.uniform(.7,1.2);b=un(np.cross(z,u))*en;a.ekle([w-b,w+b,w+z*g],[(0,1,2)],IG[rng.integers(3)]*rng.uniform(.75,1.25)*(1+.5*k/n))
def yaprakkume(a,p,r,n,lb=1.):
    for _ in range(n):
        q=rng.normal(size=3);q=un(q)*r*rng.uniform(.45,1.)**.6;q[2]*=.8;w=p+q;z=un(q/r+rng.normal(size=3)*.7+A(0,0,.3));x=un(np.cross(z,rng.normal(size=3)));l=rng.uniform(.035,.062)*lb;y=np.cross(z,x);a.ekle([w-x*l,w+y*l*.5,w+x*l,w-y*l*.5],[(0,1,2,3)],YP[rng.integers(3)]*rng.uniform(.6,1.2)*(.55+.45*min(1,np.linalg.norm(q)/r)))
def kurudal(a,p,d,L,r,s=0):
    P=[p];u=un(d)
    for i in range(5): u=un(u+rng.normal(size=3)*.16+A(0,0,.05));P.append(P[-1]+u*L/5)
    a.boru(P,[r*(1-i/5.5) for i in range(6)],A(.075,.06,.055)*rng.uniform(.7,1.3),6)
    if s<3:
        for i in range(1,6):
            for _ in range(2 if s else 1): kurudal(a,P[i],un(u+rng.normal(size=3)*.75),L*.5*rng.uniform(.7,1.1),r*.45,s+1)
K=[]
s=temiz();a=Ag();a.boru([A(0,0,0),A(.03,0,2),A(0,0,4)],[.13,.08,.01],KB)   # cam, boy 4
for h in np.arange(.45,3.97,.115):
    R=1.25*(1-h/4.05)**.8+.06;n=10
    for k in range(n): q=k/n*6.283+h*5+rng.uniform(-.2,.2);camdal(a,A(0,0,h+rng.uniform(-.07,.07)),A(math.cos(q),math.sin(q),-.38+.45*h/4+rng.uniform(-.12,.12)),R*rng.uniform(.68,1.18),sik=.7)
a.yap();K.append(cek(s,(0,0,2),4.05,(0,-1,.0)));print('cam',a.n,flush=True)
s=temiz();a=Ag();a.boru([A(0,0,0),A(.06,.02,1),A(-.03,0,2.2)],[.17,.12,.07],KB)
for i in range(34):
    q=i*2.4+rng.uniform(-.3,.3);z_=rng.uniform(-1,1);R=1.12*math.sqrt(max(.05,1-z_*z_*.85))*rng.uniform(.55,1.08);p=A(math.cos(q)*R,math.sin(q)*R,2.55+z_*1.02);a.boru([A(0,0,1.5),(p+A(0,0,1.7))*.5,p],[.06,.04,.015],KB,5);yaprakkume(a,p,rng.uniform(.26,.42),1500)
a.yap();K.append(cek(s,(0,0,2),4.05,(0,-1,0)));print('yaprak',a.n,flush=True)
s=temiz();a=Ag();a.boru([A(0,0,0),A(.08,0,.8),A(-.05,0,1.7),A(.05,0,2.6)],[.2,.14,.1,.05],A(.08,.065,.06))
for i in range(11): q=i*2.4;kurudal(a,A(0,0,1.0+i*.15),A(math.cos(q),math.sin(q),.55+i*.06),1.35-i*.045,.05,1)
a.yap();K.append(cek(s,(0,0,2),4.05,(0,-1,0)))
s=temiz();a=Ag();camdal(a,A(-1,0,0),A(1,0,0),1.98,sik=2.2,ara=.055,en=.0125);a.yap();K.append(cek(s,(0,0,0),2.02,(0,0,1)))
s=temiz();a=Ag();[yaprakkume(a,un(rng.normal(size=3)*A(1,1,.4))*rng.uniform(.1,.62),rng.uniform(.2,.36),420,1.45) for _ in range(26)];a.yap();K.append(cek(s,(0,0,0),2.02,(0,-.3,.95)))
s=temiz();a=Ag();kurudal(a,A(-1,0,0),A(1,0,0),1.7,.05,0);a.yap();K.append(cek(s,(0,0,0),2.02,(0,0,1)))
def tasir(im):   # saydam yerlere komsu rengi yay, kenarda koyu halka olmasin
    c=im[...,:3]*(im[...,3:]>.35);w=(im[...,3]>.35).astype(float)
    for k in(1,2,4,8,16,32,64):
        C=np.stack([np.roll(c,(i,j),(0,1)) for i,j in((k,0),(-k,0),(0,k),(0,-k))]).sum(0);W=np.stack([np.roll(w,(i,j),(0,1)) for i,j in((k,0),(-k,0),(0,k),(0,-k))]).sum(0);m=(w==0)&(W>0);c[m]=C[m]/W[m][:,None];w[m]=1
    o=im.copy();b=im[...,3:]>.9;o[...,:3]=np.where(b,im[...,:3],c);return o
K=[tasir(k) for k in K];T=np.concatenate([np.concatenate(K[:3],1),np.concatenate(K[3:],1)]);Image.fromarray((np.clip(T,0,1)*255).astype(np.uint8)).save(f'{cik}/agac.webp',quality=84,exact=True)
# cimen oegi
s=temiz();a=Ag()
for _ in range(70):
    x=rng.normal(0,.32);h=rng.uniform(.5,1.35)*(1-abs(x)*.55);e=rng.normal(0,.3)+x*.5;w=rng.uniform(.018,.034);c=A(.11,.2,.035)*rng.uniform(.7,1.4)+A(.09,.05,0)*rng.random();P=[A(x+e*t*t,rng.uniform(-.05,.05),h*t*(1-.12*t)) for t in np.linspace(0,1,6)]
    a.ekle(sum([[p-A(w*(1-t),0,0),p+A(w*(1-t),0,0)] for p,t in zip(P,np.linspace(0,1,6))],[]),[(2*i,2*i+1,2*i+3,2*i+2) for i in range(5)],np.repeat(c*np.linspace(.35,1.35,6)[:,None],2,0))
a.yap();Image.fromarray((np.clip(tasir(cek(s,(0,0,.68),1.4,(0,-1,0),256)),0,1)*255).astype(np.uint8)).save(f'{cik}/cimen.webp',quality=86,exact=True)
# zemin: dosenebilir gurultu
N=512;fx=np.fft.fftfreq(N)*N;F=np.hypot(*np.meshgrid(fx,fx))
def gur(b,lo=1,hi=256): 
    q=np.fft.ifft2(np.fft.fft2(rng.normal(size=(N,N)))*np.where((F>=lo)&(F<=hi),1/np.maximum(F,1)**b,0)).real;return(q-q.mean())/q.std()
nm=lambda q,k=.17:np.clip(.5+q*k,0,1)
ci=np.zeros((N,N));yy,xx=np.mgrid[0:N,0:N]
im=Image.new('L',(N,N),90);from PIL import ImageDraw;dr=ImageDraw.Draw(im)
for i in range(15000):
    x,y=rng.uniform(0,N,2);q=rng.uniform(0,6.28);l=rng.uniform(5,15);v=int(np.clip(70+i/15000*95+rng.normal(0,28),20,235))
    for ox in(-N,0,N):
        for oy in(-N,0,N):
            if -20<x+ox<N+20 and -20<y+oy<N+20: dr.line([x+ox,y+oy,x+ox+math.cos(q)*l,y+oy+math.sin(q)*l],fill=v,width=1 if i%3 else 2)
ci=np.array(im,float)/255;ci=(ci-ci.mean())/ci.std()+gur(1.6,1,20)*.45
r1=gur(1.7);kat=np.sin((yy/N*2*math.pi*9)+gur(1.9,1,40)*1.5);cat=-np.exp(-np.abs(gur(1.45,2,60))*9)-.8*np.exp(-np.abs(gur(1.5,3,90))*10);ka=r1*.55+kat*.4+cat*1.5+gur(.8,30)*.3;ka=(ka-ka.mean())/ka.std()
ku=np.sin(yy/N*2*math.pi*22+gur(1.8,1,30)*1.9)*.55+gur(.4,40)*.5+gur(1.6,1,20)*.5
Image.fromarray((np.stack([nm(ci),nm(ka,.19),nm(ku,.13)],-1)*255).astype(np.uint8)).save(f'{cik}/zemin.jpg',quality=88)
z=np.array(Image.open(f'{cik}/zemin.jpg'),float)/255
def egim(h,k):
    ro=np.roll;h=(h*4+ro(h,1,0)+ro(h,-1,0)+ro(h,1,1)+ro(h,-1,1))/8;return(ro(h,1,1)-ro(h,-1,1))*k+.5,(ro(h,1,0)-ro(h,-1,0))*k+.5
Image.fromarray((np.clip(np.stack([*egim(z[...,1],1.5),egim(z[...,0],1.)[0]],-1),0,1)*255).astype(np.uint8)).save(f'{cik}/zemin_n.jpg',quality=88);print('bitti')
