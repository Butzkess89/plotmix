import cv2,numpy as np
from PIL import Image,ImageFilter
m=cv2.imread('clean.png');K=2.6;ox,oy=150,60
P=lambda L:np.array([[(x/K+ox),(y/K+oy)] for x,y in L],np.float32)
REX=P([(330,108),(375,88),(432,80),(500,90),(540,112),(562,152),(552,190),(520,186),(478,180),(428,180),(422,207),(470,228),(520,258),(542,268),(537,292),(510,299),(470,290),(428,284),(414,300),(408,345),(420,383),(442,398),(480,385),(488,365),(515,360),(538,388),(516,397),(494,404),(460,438),(430,424),(403,408),(384,440),(384,490),(412,550),(432,590),(424,640),(412,695),(445,712),(480,738),(466,768),(420,768),(378,752),(338,738),(328,660),(330,600),(292,645),(256,655),(250,722),(300,756),(344,790),(330,822),(270,832),(215,818),(172,772),(163,712),(158,662),(110,692),(40,738),(-60,745),(-170,730),(-175,712),(-60,700),(20,680),(72,645),(74,590),(93,540),(95,480),(120,440),(140,390),(180,342),(230,305),(280,280),(294,220),(304,150)])
TRI=P([(855,495),(905,520),(950,552),(935,512),(985,520),(1000,520),(985,490),(1000,455),(1035,425),(1100,432),(1128,470),(1140,500),(1210,482),(1290,490),(1340,525),(1375,590),(1420,630),(1500,655),(1590,655),(1590,680),(1500,700),(1420,700),(1360,680),(1335,720),(1350,770),(1350,812),(1290,815),(1270,780),(1285,740),(1262,700),(1215,715),(1180,700),(1185,770),(1165,832),(1080,832),(1075,805),(1110,770),(1105,710),(1055,700),(1015,740),(1005,800),(962,800),(960,775),(985,745),(1000,700),(1010,680),(960,672),(910,680),(890,655),(878,620),(925,602),(940,575),(900,540)])
def cut(poly,name,ramp,flip=False):
    x0,y0=np.floor(poly.min(0)-6).astype(int);x1,y1=np.ceil(poly.max(0)+6).astype(int);x0=max(80,x0);x1=min(790,x1);c=m[y0:y1,x0:x1];S=4
    b=cv2.resize(c,None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4);h,w=b.shape[:2];q=((poly-[x0,y0])*S).astype(np.int32)
    core=np.zeros((h,w),np.uint8);cv2.fillPoly(core,[q],255);k=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
    g=np.full((h,w),cv2.GC_BGD,np.uint8);g[cv2.dilate(core,k(19))>0]=cv2.GC_PR_BGD;g[core>0]=cv2.GC_PR_FGD;g[cv2.erode(core,k(23))>0]=cv2.GC_FGD
    Y=cv2.cvtColor(b,cv2.COLOR_BGR2LAB);cv2.grabCut(Y,g,None,np.zeros((1,65)),np.zeros((1,65)),4,cv2.GC_INIT_WITH_MASK)
    a=np.where((g==1)|(g==3),255,0).astype(np.uint8);a=cv2.bitwise_and(a,cv2.dilate(core,k(9)));a=cv2.bitwise_or(a,cv2.erode(core,k(9)))
    a=cv2.morphologyEx(a,cv2.MORPH_OPEN,k(7));a=cv2.erode(cv2.medianBlur(a,13),k(5));a=cv2.GaussianBlur(a,(0,0),2)
    L=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY).astype(np.float32)/255;L=cv2.GaussianBlur(L,(0,0),1.6);L=L+1.1*(L-cv2.GaussianBlur(L,(0,0),7))+.35*(L-cv2.GaussianBlur(L,(0,0),30))
    v=L[a>200];lo,hi=np.percentile(v,[2,99]);L=np.clip((L-lo)/(hi-lo),0,1)
    r=np.array(ramp,float);xs=r[:,0];rgb=np.stack([np.interp(L,xs,r[:,i]) for i in(1,2,3)],-1)
    lab=cv2.cvtColor(b,cv2.COLOR_BGR2RGB).astype(float)/255;rgb=rgb*.86+lab*.14*L[...,None]*1.2
    if name=='rex': # red mouth
        mk=np.zeros((h,w),np.uint8);cv2.fillPoly(mk,[((P([(428,184),(470,186),(520,192),(530,262),(480,235),(424,206)])-[x0,y0])*S).astype(np.int32)],255);mk=cv2.GaussianBlur(mk,(0,0),5)/255.
        t=np.stack([np.interp(L,[0,.45,.75,1],c) for c in([.05,.5,.86,1],[.01,.07,.78,.96],[.01,.07,.6,.84])],-1);rgb=rgb*(1-mk[...,None])+t*mk[...,None]
    # shop light: neon pink from the left, teal from the right, dark below; hard gloss on the plastic
    A=a/255.;e=lambda d:np.clip(A-np.roll(cv2.GaussianBlur(A,(0,0),6),d,1),0,1);X=np.linspace(0,1,w)[None,:,None];Yy=np.linspace(0,1,h)[:,None,None]
    s=-1 if flip else 1
    rgb=rgb*(1.3-.42*Yy);rgb+=e(12)[...,None]*np.array([1,.12,.42])*.6+e(-12)[...,None]*np.array([.1,.78,.95])*.55
    sp=np.clip(L-.8,0,1)*2.2;rgb+=sp[...,None]*.35
    o=np.dstack([np.clip(rgb,0,1)*255,a]).astype(np.uint8);im=Image.fromarray(o,'RGBA');im=im.crop(im.getchannel('A').point(lambda p:255*(p>40)).getbbox());im.save(name+'.png');print(name,im.size);return im
G=[(0,.012,.03,.02),(.25,.045,.13,.05),(.5,.13,.33,.10),(.75,.36,.56,.22),(1,.86,.92,.66)]
O=[(0,.05,.02,.02),(.25,.22,.08,.045),(.5,.5,.22,.11),(.75,.78,.47,.27),(1,.98,.88,.7)]
r=cut(REX,'rex',G);t=cut(TRI,'tri',O)
bg=Image.open('/home/claude/pr16/public/combo/shop.webp').convert('RGB');bg=bg.resize((804,1920));i=Image.open('/home/claude/pr16/public/combo/idle-1.webp').convert('RGB').resize((804,660));bg.paste(i,(0,780))
d=r.copy();d.thumbnail((400,230));bg.paste(d,(560,1130-d.height),d);u=t.copy();u.thumbnail((210,210));bg.paste(u,(30,1300-u.height),u);d=r.copy();d.thumbnail((400,190));bg.paste(d,(120,268-d.height),d)
s=Image.new('RGB',(1700,1100),(70,70,80));a=r.copy();a.thumbnail((800,800));s.paste(a,(0,0),a);a=t.copy();a.thumbnail((560,560));s.paste(a,(0,760-140),a);s.paste(bg.crop((0,0,804,1500)).resize((590,1100)),(1050,0));s.save('/tmp/t.png')
