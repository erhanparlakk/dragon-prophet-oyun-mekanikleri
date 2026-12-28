"""sis, parilti, kivilcim ve film rengi: python3 bitir.py <cikti.png>"""
import sys,json,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter as G
c=sys.argv[1];j=json.load(open(c.replace('.png','.json')));U=np.load(c.replace('.png','.npz'))['U'];M=np.load(c.replace('.png','.npz'))['M'];I=np.asarray(Image.open(c.replace('.png','_h.png')).convert('RGB'),np.float32)/255;H,W,_=I.shape;L=I**2.2;k=W/1600;r=np.random.default_rng(j['no'])
if j['sis']:
    a,b,rk,mx=j['sis'];y=np.linspace(0,1,H)[:,None];n=sum(G(r.random((H,W)),s*k)/ (G(r.random((H,W)),s*k).std()*6) for s in(140,60));n=np.clip((n-n.mean())+1,.4,1.6);f=np.clip(1-np.exp(-np.clip(U-a,0,None)/b*2*n),0,mx);gk=mx*np.exp(-np.clip(j.get('ufuk',.62)-y,0,1)*7)*.5*np.clip(n,.7,1.3);f=np.clip(f*M+gk*(1-M),0,1);f=G(f.astype(np.float32),.8*k)[...,None];L=L*(1-f)+np.array(rk)*f
if j['no'] in(1,5):
    def nz(sx,sy): q=G(r.random((H,W)).astype(np.float32),(sy*k,sx*k));return (q-q.mean())/q.std()
    y=np.linspace(0,1,H)[:,None];al=np.clip(.5+.32*nz(38,95)+.16*nz(14,34)+(y-.62)*2.3,0,1.6)**2.2;al=G(al,7*k)[...,None]*np.array([1.5,.36,.05])+np.clip(G(al,5*k)-.95,0,1)[...,None]*np.array([.9,.6,.16])
    ar=G(1-M*(U<9),1.2*k)[...,None];on=G(1-M*(U<60),1.2*k)[...,None];L+=al*(ar*.3+on*.7)*.75
def ser(n,ciz):
    q=Image.new('RGB',(W,H));d=ImageDraw.Draw(q);ciz(d,n);return np.asarray(q,np.float32)/255
t,n=j['par']
if t=='kor':
    def f(d,n):
        for i in range(n):
            x,y=r.random()*W,H*(r.random()**.8);s=(.6+2.2*r.random()**4)*k;a=r.normal(-1.2,.5);l=s*(2+5*r.random());p=r.random();d.line([x,y,x+np.cos(a)*l,y+np.sin(a)*l],fill=(255,int(95+75*p),int(18+20*p)),width=max(1,round(s*1.6)))
    for bl,m,g in((0,n,1.),(4,46,2.2),(11,16,5.)): q=ser(m,f)**2.2;q=G(q,(bl*k,bl*k,0)) if bl else G(q,(.6*k,.6*k,0));L+=q*g*1.6;L+=G(q,(9*k,9*k,0))*g*3
if t=='yagmur':
    def f(d,n):
        for i in range(n): x,y=r.random()*W*1.2-W*.1,r.random()*H;l=(14+40*r.random())*k;v=int(40+90*r.random());d.line([x,y,x-l*.28,y+l],fill=(v,v,v),width=1)
    L+=G(ser(n,f)**2.2,(.6*k,.6*k,0))*.35
if t in('toz','serpinti'):
    def f(d,n):
        for i in range(n): x=r.random()*W;y=H*(r.random() if t=='toz' else 1-.55*r.random()**1.6);s=(.5+1.6*r.random()**5)*k;v=int(120+130*r.random());d.ellipse([x-s,y-s,x+s,y+s],fill=(v,v,v))
    L+=G(ser(n,f)**2.2,(1.4*k,1.4*k,0))*.8
p=np.clip(L-.62,0,None);L+=G(p,(14*k,14*k,0))*.35+G(p,(60*k,60*k,0))*.3
X,Y=np.meshgrid(np.linspace(-1,1,W),np.linspace(-1,1,H));L*=(1-.38*np.clip(X*X*.7+Y*Y*.55,0,1.2)**1.2)[...,None]
o=np.clip(L,0,None)**(1/2.2);o=np.where(o>.8,.8+.2*np.tanh((o-.8)/.2),o);l=o.mean(-1,keepdims=True);o=o+(np.array([.012,.0,-.012])*np.clip(l-.4,-.4,.6)*2);o=.5+(o-.5)*1.14;o+=G(r.normal(0,1,(H,W)),.6)[...,None]*.012
Image.fromarray((np.clip(o,0,1)*255).astype(np.uint8)).save(c)
