# Usage: python3 tools/rebuild_lid.py   (reads the untouched originals in assets/)
# Rebuild the upper lash band that the sclera retouch painted over.
#  1) usher-eye-base.lid.png : base with the lash band restored across the gap
#  2) lid-<eye>.png          : the same band as a transparent overlay drawn ABOVE the moving iris
import numpy as np
from PIL import Image
import os
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')+'/'
O=np.array(Image.open(A+'usher-portrait.png')).astype(float)
E=np.array(Image.open(A+'usher-eye-base.png')).astype(float)
o=O[...,:3]; e=E[...,:3]
edited=np.abs(o-e).sum(2)>12
yel=lambda px:(px[...,0]+px[...,1])/2-px[...,2]          # yellow eyeshadow detector
H,W=edited.shape
newbase=E.copy()
BAND=11
for name,(xa,xb) in [('left',(400,520)),('right',(690,810))]:
    cols=[x for x in range(xa,xb) if edited[:,x].any()]
    x0,x1=min(cols),max(cols)
    Y=yel(e)
    def raw_edge(x):
        col=Y[640:705,max(0,x-2):x+3].mean(1)
        col=np.convolve(col,[1/3,1/3,1/3],'same')
        inside=False;run=0
        for i,v in enumerate(col):
            if v>40: run+=1
            else:
                if run>=3: return 640+i
                run=0
        return None
    xsF=[x for x in range(x0-14,x1+15) if raw_edge(x) is not None]
    ysF=np.array([raw_edge(x) for x in xsF],float); xsF=np.array(xsF,float)
    for _ in range(3):
        c=np.polyfit(xsF,ysF,2); r=np.abs(np.polyval(c,xsF)-ysF); k=r<2.5
        xsF,ysF=xsF[k],ysF[k]
    print(name,'lid fit residual',np.round(r[k].max(),2),'pts',len(xsF))
    edge=lambda x,img=None:int(round(np.polyval(c,x)))
    refL=[x0-k for k in range(3,9)]; refR=[x1+k for k in range(3,9)]
    def prof(xs):
        return np.mean([O[edge(x,o):edge(x,o)+BAND,x] for x in xs],0)
    PL,PR=prof(refL),prof(refR)
    ov=np.zeros((H,W,4))
    for x in range(x0-2,x1+3):
        t=edge(x,e)
        f=np.clip((x-(x0-2))/((x1+2)-(x0-2)),0,1)
        p=(1-f)*PL+f*PR
        endfade=min(1,(x-(x0-3))/4,((x1+3)-x)/4)
        for i in range(BAND):
            y=t+i
            w=(1.0 if i<6 else max(0,1-(i-5)/(BAND-5)))*endfade
            if not edited[y,x] and i>2: w*=0.0      # outside the retouch the original is intact
            newbase[y,x,:3]=w*p[i,:3]+(1-w)*E[y,x,:3]
            # overlay: darkness only, so the iris slides under the lash line
            dark=np.clip(1-(p[i,:3]@[.299,.587,.114])/215,0,1)
            ov[y,x,:3]=p[i,:3]; ov[y,x,3]=w*min(1,dark*1.35)*(1.0 if i<5 else max(0,1-(i-4)/4))
    # anything the retouch painted above the lid line goes back to the original lid
    for x in range(x0-2,x1+3):
        t=edge(x)
        for y in range(640,t):
            if edited[y,x]: newbase[y,x]=O[y,x]
    # new aperture mask: old mask, but never above the lid line (+1px), softly anti-aliased
    from PIL import ImageFilter
    m=np.array(Image.open(A+f'eye-mask-{name}.png').convert('L')).astype(float)
    yy=np.arange(H)[:,None]
    lidrow=np.array([np.polyval(c,x) for x in range(W)])[None,:]
    m=m*np.clip(yy-(lidrow+1.0),0,1)
    Image.fromarray(m.astype('uint8')).filter(ImageFilter.GaussianBlur(0.6)).save(A+f'eye-aperture-{name}.png',optimize=True)
    Image.fromarray(ov.astype('uint8') if False else np.dstack([ov[...,:3],ov[...,3:]*255]).astype('uint8'),'RGBA').save(A+f'eye-lid-{name}.png',optimize=True)
    print(name,x0,x1)
# same near-invisible haze cleanup as usher-portrait.clean.png
from PIL import ImageFilter
nb=newbase.astype('uint8'); al=nb[...,3]
near=np.array(Image.fromarray(((al>60)*255).astype('uint8')).filter(ImageFilter.MaxFilter(25)))>0
nb[(al<=4)|((al<=14)&~near)]=0
Image.fromarray(nb,'RGBA').save(A+'usher-eye-base.v2.png',optimize=True)
