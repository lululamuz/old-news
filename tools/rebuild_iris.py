# Usage: python3 tools/rebuild_iris.py
# The extracted iris sprites carry the original upper lash shadow baked in (a dark streak across
# the upper iris). That's invisible at rest but shows when the eye looks down. Rebuild the upper
# iris ring by mirroring the clean lower half across the pupil's horizontal axis; the pupil and its
# catchlight stay untouched. Writes iris-<eye>.v2.png next to the originals.
import os, numpy as np
from PIL import Image
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','assets')
PUPIL={'left':(30.0,28.5),'right':(29.0,28.3)}
RP=8.6       # keep pupil + catchlight inside this radius
for n,(cx,cy) in PUPIL.items():
    a=np.array(Image.open(os.path.join(A,f'iris-{n}.png'))).astype(float)
    out=a.copy(); H,W=a.shape[:2]
    for y in range(H):
        for x in range(W):
            if y>=cy+2: continue
            d=np.hypot(x-cx,y-cy)
            if d<RP: continue
            my=int(round(2*cy-y))
            if my>=H or a[my,x,3]<10: continue
            w=1.0 if y<=cy-1 else 0.5                  # 1px blend at the axis
            w*=min(1,(d-RP)/1.5)                        # soft edge around the pupil
            out[y,x,:3]=w*a[my,x,:3]+(1-w)*a[y,x,:3]
    Image.fromarray(out.astype('uint8'),'RGBA').save(os.path.join(A,f'iris-{n}.v2.png'),optimize=True)
    print(n,'done')
