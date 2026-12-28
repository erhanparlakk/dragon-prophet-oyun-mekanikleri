"""Kanat zarinin doku ve yirtik haritasi: python3 zardoku.py <klasor>"""
import sys,numpy as np
from PIL import Image,ImageFilter
from scipy.ndimage import gaussian_filter as G
o=sys.argv[1];r=np.random.default_rng(3);n=512
def nz(a,b): q=G(r.random((n,n)),(a,b),mode='wrap');return (q-q.mean())/q.std()
t=.78+.07*nz(40,2)+.05*nz(16,1.2)+.04*nz(20,20)+.03*nz(1,1);d=np.zeros((n,n));Y,X=np.mgrid[0:n,0:n];wx,wy=nz(26,26)*9,nz(26,26)*9
for k in range(7): c=(k+.5)*n/7;d=np.maximum(d,np.exp(-((X+wx+(Y-256)*.12*(k-3)/3-c)/2.2)**2))
for k in range(9): c=(k+.5)*n/9;d=np.maximum(d,.7*np.exp(-((Y+wy*1.4+(X%73-36)*.5-c)/1.6)**2))
t*=1-.38*d;Image.fromarray((np.clip(t,0,1)*255).astype('u1')).save(o+'/zar.jpg',quality=85)
y=np.linspace(0,1,n)[:,None];h=nz(11,11)+np.clip(y-.45,0,1)*2.6;Image.fromarray(((h<2.75)*255).astype('u1')).filter(ImageFilter.GaussianBlur(1)).save(o+'/yirtik.jpg',quality=90)
