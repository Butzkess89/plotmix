import cv2,glob,numpy as np
F=[cv2.imread(f).astype(np.float32) for f in sorted(glob.glob('s*.png'))][6:15]
ref=F[4];out=np.zeros_like(ref);H,W=ref.shape[:2]
g=[f.mean(2) for f in F];acc=np.zeros((H,W,3,len(F)),np.float32)
for k,f in enumerate(F):
    for r in range(H):
        best=min(range(-4,5),key=lambda d:np.abs(np.roll(g[k][r],d)[90:760]-g[4][max(0,r-1):r+2].mean(0)[90:760]).mean())
        acc[r,:,:,k]=np.roll(f[r],best,0)
m=np.median(acc,3);cv2.imwrite('clean.png',m);
c=m[60:410,150:760];cv2.imwrite('/tmp/c.png',cv2.resize(c,None,fx=2.6,fy=2.6,interpolation=cv2.INTER_CUBIC))
