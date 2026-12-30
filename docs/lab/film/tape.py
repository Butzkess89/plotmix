# Puts any footage through a worn VHS tape: NTSC colour bleed, line jitter, dropouts, head-switching noise.
import numpy as np,subprocess,sys,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
W,H=480,360;FPS=20;D='/home/claude/film/clips/';OUT='/home/claude/pr16/public/tv/';os.makedirs(OUT,exist_ok=True)
FB=lambda s,n='LiberationSans-Bold':ImageFont.truetype(f'/usr/share/fonts/truetype/liberation/{n}.ttf',s)
Y=np.array([[.299,.587,.114],[.596,-.274,-.322],[.211,-.523,.312]]);RI=np.linalg.inv(Y)
def blur(a,k):
    k=np.asarray(k,float);k/=k.sum();r=len(k)//2;p=np.pad(a,((0,0),(r,r)),'edge');return sum(p[:,i:i+a.shape[1]]*k[i] for i in range(len(k)))
def tape(im,n,wear=1.,rng=None):
    g=rng or np.random.default_rng(n*7+1);a=np.asarray(im.convert('RGB').resize((W,H),Image.LANCZOS),float)/255;q=a@Y.T;y,i,qq=q[...,0],q[...,1],q[...,2]
    y=blur(y,[1,2,3,2,1]);y=y+.55*(y-blur(y,[1]*9))                       # soft, then over-sharpened by the set
    c=np.exp(-np.linspace(0,3,19));k=np.r_[np.zeros(6),c][:25]
    i=blur(i,k[::-1] if False else k);qq=blur(qq,k);i=np.roll(i,4,1);qq=np.roll(qq,5,1);i=(i+np.roll(i,1,0))/2;qq=(qq+np.roll(qq,1,0))/2
    s=blur(g.normal(0,1,(H,W)),[1,2,2,1])*.03*wear;y=y+s;i=i+blur(g.normal(0,1,(H,W)),[1]*21)*.075*wear;qq=qq+blur(g.normal(0,1,(H,W)),[1]*21)*.075*wear
    o=np.stack([y,i*1.12,qq*1.12],-1)@RI.T
    # per-line wobble, slow weave, bottom head-switch tear
    sh=g.normal(0,.55*wear,H)+1.6*np.sin(np.arange(H)/47+n*.35)*wear*.6;b=H-9;sh[b:]+=np.linspace(6,46,H-b)+g.normal(0,5,H-b)
    x=np.arange(W);
    for r in range(H):
        d=int(round(sh[r]))
        if d:o[r]=o[r][np.clip(x-d,0,W-1)]
    o[b:]=o[b:]*.55+g.random((H-b,W,1))*.45
    for _ in range(g.poisson(1.5*wear)):
        r=g.integers(0,H-12);x0=g.integers(0,W-50);L=g.integers(12,90);o[r:r+g.integers(1,3),x0:x0+L]=np.clip(o[r:r+1,x0:x0+L]+.75*np.linspace(1,0,len(o[r,x0:x0+L]))[None,:,None],0,1)
    o*=1-.06*(np.sin((np.arange(H)+n*13)/H*2*np.pi)>.8)[:,None,None];o=o*.94+.035
    return Image.fromarray((np.clip(o,0,1)*255).astype('uint8'))
def sync(im,n,amt): # tracking tear rolling through
    a=np.asarray(im).copy();g=np.random.default_rng(n);y0=int((n*37)%(H+80))-40
    for r in range(max(0,y0),min(H,y0+34)):
        a[r]=np.roll(a[r],int(amt*np.sin((r-y0)/34*np.pi)*(1+g.random()*.4)),0)
        if g.random()<.45:x=g.integers(0,W-60);a[r,x:x+g.integers(20,60)]=235
    return Image.fromarray(a)
def save(name,frames,crf=29):
    p=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(FPS),'-i','-','-c:v','libx264','-profile:v','main','-pix_fmt','yuv420p','-crf',str(crf),'-preset','veryslow','-an','-movflags','+faststart',f'{OUT}{name}.mp4'],stdin=subprocess.PIPE)
    fs=list(frames)
    for f in fs:p.stdin.write(f.tobytes())
    p.stdin.close();p.wait();fs[len(fs)*2//3].save(f'{D}prev_{name}.png');print(name,len(fs)/FPS,'s',os.path.getsize(f'{OUT}{name}.mp4')//1024,'KB')
def chy(d,xy,t,f,c=(255,255,255),anchor='mm',sh=3): # broadcast titling with its hard drop shadow
    for k in range(1,sh+1):d.text((xy[0]+k,xy[1]+k),t,font=f,fill=(0,0,0),anchor=anchor)
    d.text(xy,t,font=f,fill=c,anchor=anchor)
def snow(n):
    g=np.random.default_rng(n+900);a=(g.random((H//2,W//2))**1.3*225).astype('uint8');return Image.fromarray(np.repeat(np.repeat(a,2,0),2,1)).convert('RGB')
def withcut(fs):return [snow(i) for i in range(3)]+fs
def bars():
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im);c=[(192,192,192),(192,192,0),(0,192,192),(0,192,0),(192,0,192),(192,0,0),(0,0,192)]
    for i,k in enumerate(c):d.rectangle([i*W/7,0,(i+1)*W/7,H*.67],fill=k)
    for i,k in enumerate([(0,0,192),(19,19,19),(192,0,192),(19,19,19),(0,192,192),(19,19,19),(192,192,192)]):d.rectangle([i*W/7,H*.67,(i+1)*W/7,H*.75],fill=k)
    for i,k in enumerate([(0,33,76),(255,255,255),(50,0,106),(19,19,19),(8,8,8),(19,19,19)]):d.rectangle([i*W/6,H*.75,(i+1)*W/6,H],fill=k)
    d.rectangle([92,104,388,190],fill=(6,6,6));f=FB(33);d.text((240,130),"SORRY. WE'LL BE",font=f,fill='white',anchor='mm');d.text((240,166),'RIGHT BACK.',font=f,fill='white',anchor='mm');return im
def card_():
    S=2;im=Image.new('L',(W*S,H*S),188);d=ImageDraw.Draw(im);k=20;cx,cy=W*S/2,H*S/2
    for x in range(0,W*S,48):d.line([(x,0),(x,H*S)],fill=60,width=2)
    for y in range(24,H*S,48):d.line([(0,y),(W*S,y)],fill=60,width=2)
    d.ellipse([cx-330,cy-330,cx+330,cy+330],fill=196,outline=k,width=8)
    def wedge(x,y,L,w,a):
        import math
        for j in range(-4,5):
            for s in(1,-1):
                p=[];
                for t,ww in((.18,.25),(1,1)):
                    u=t*L*s;v=j*w*ww/4;p.append((x+u*math.cos(a)-v*math.sin(a),y+u*math.sin(a)+v*math.cos(a)))
                d.line(p,fill=k,width=5)
    import math
    for a in(0,math.pi/2):wedge(cx,cy,300,44,a)
    for x,y in((96,96),(W*S-96,96),(96,H*S-96),(W*S-96,H*S-96)):
        d.ellipse([x-82,y-82,x+82,y+82],fill=196,outline=k,width=6)
        for a in(0,math.pi/2):wedge(x,y,76,18,a)
    d.ellipse([cx-120,cy-120,cx+120,cy+120],fill=196,outline=k,width=6)
    for r in(96,72,48,24):d.ellipse([cx-r,cy-r,cx+r,cy+r],outline=k,width=5)
    for i in range(10):d.rectangle([cx-150+i*30,cy+186,cx-120+i*30,cy+216],fill=int(20+i*23))
    im=im.resize((W,H),Image.LANCZOS).convert('RGB');d=ImageDraw.Draw(im);d.rectangle([0,150,W,210],fill=(14,14,14));d.text((W/2,180),'PLEASE STAND BY',font=FB(44),fill=(240,240,236),anchor='mm');return im
def leader(n,u,seed):
    import math
    S=2;g=np.random.default_rng(seed);im=Image.new('L',(W*S,H*S),176);d=ImageDraw.Draw(im);cx,cy=W,H;R=900;d.pieslice([cx-R,cy-R,cx+R,cy+R],-90,-90+360*u,fill=112)
    d.line([(0,cy),(W*S,cy)],fill=24,width=4);d.line([(cx,0),(cx,H*S)],fill=24,width=4);a=math.radians(-90+360*u);d.line([(cx,cy),(cx+R*math.cos(a),cy+R*math.sin(a))],fill=24,width=5)
    for r in(300,258):d.ellipse([cx-r,cy-r,cx+r,cy+r],outline=242,width=9)
    d.text((cx,cy+6),str(n),font=FB(400),fill=22,anchor='mm')
    for _ in range(g.integers(3,9)):
        x,y=g.integers(0,W*S),g.integers(0,H*S);r=g.integers(2,9);d.ellipse([x,y,x+r,y+r*g.uniform(.5,2)],fill=int(g.choice([15,245])))
    for x in(212+seed//5%3*9,701):d.line([(x+g.integers(-3,4),0),(x+g.integers(-3,4),H*S)],fill=228,width=2)
    if g.random()<.4:x=g.integers(0,W*S);y=g.integers(0,H*S);d.arc([x,y,x+90,y+60],0,200,fill=18,width=3)
    v=np.asarray(im.resize((W,H),Image.LANCZOS),float);yy,xx=np.mgrid[0:H,0:W];v*=1-.5*(((xx-W/2)/(W*.62))**2+((yy-H/2)/(H*.62))**2)**1.6*.6;v*=g.uniform(.9,1.04);v+=g.normal(0,9,v.shape)
    v=np.roll(v,(int(g.integers(-2,3)),int(g.integers(-1,2))),(0,1));v=np.clip(v,0,255);return Image.fromarray(np.stack([v,v*.975,v*.9],-1).astype('uint8'))
def weather(n):
    im=Image.new('RGB',(W,H),(18,44,120));d=ImageDraw.Draw(im)
    for y in range(H):d.line([(0,y),(W,y)],fill=(14+y//22,36+y//9,104+y//6))
    land=[(70,96),(128,70),(196,82),(246,64),(318,78),(372,66),(420,104),(404,150),(426,196),(388,236),(330,232),(296,262),(238,250),(180,268),(128,240),(92,248),(60,200),(78,150)]
    d.polygon([(x+7,y+8) for x,y in land],fill=(4,10,40));d.polygon(land,fill=(38,128,58),outline=(200,220,120));
    for a,b in(((196,82),(212,258)),((318,78),(300,262)),((78,150),(212,166)),((212,166),(404,150))):d.line([a,b],fill=(20,84,38),width=2)
    def sun(x,y):
        import math
        for k in range(12):
            a=k*math.pi/6+n*.02;d.polygon([(x+27*math.cos(a),y+27*math.sin(a)),(x+16*math.cos(a+.22),y+16*math.sin(a+.22)),(x+16*math.cos(a-.22),y+16*math.sin(a-.22))],fill=(255,190,20))
        d.ellipse([x-16,y-16,x+16,y+16],fill=(255,226,60),outline=(180,110,0))
    def cloud(x,y,c=(225,230,240)):
        for o,r in((3,(70,80,110)),(0,c)):
            for dx,dy,q in((-16,4,12),(0,-4,17),(17,3,13)):d.ellipse([x+dx-q+o,y+dy-q*.8+o,x+dx+q+o,y+dy+q*.8+o],fill=r)
    sun(128,118);cloud(258,112);cloud(362,108,(150,158,178))
    for k in range(4):d.line([(346+k*10,126+(n*3+k*5)%10),(342+k*10,138+(n*3+k*5)%10)],fill=(150,200,255),width=3)
    for x,y,t in((140,170,'71'),(262,162,'64'),(362,170,'58'),(172,222,'?'),(300,212,'66')):chy(d,(x,y),t,FB(34),(255,240,90))
    d.rectangle([0,292,W,344],fill=(150,14,26));d.rectangle([0,292,W,296],fill=(255,210,60));chy(d,(24,319),'TOMORROW: MORE WEATHER',FB(28,'LiberationSans-BoldItalic'),anchor='lm');chy(d,(24,30),'LATE NIGHT WEATHER',FB(26,'LiberationSans-BoldItalic'),anchor='lm');return im
def shop(n):
    im=Image.open(f'{D}shop_{min(43,n):03d}.png').convert('RGB');d=ImageDraw.Draw(im)
    for k,(x,y) in enumerate(((196,150),(286,196),(238,238))): # star filter
        a=max(0,np.sin((n+k*9)/4.2))**6*46
        if a>4:
            for dx,dy in((1,0),(0,1),(.6,.6),(.6,-.6)):d.line([(x-dx*a,y-dy*a),(x+dx*a,y+dy*a)],fill=(255,250,220),width=2)
    d.rectangle([0,262,W,346],fill=(16,22,120));d.rectangle([0,262,W,266],fill=(240,200,70));I='LiberationSans-BoldItalic'
    chy(d,(20,287),'GENUINE IMITATION GOLD',FB(27,I),(255,232,110),'lm');
    if n%16<11:chy(d,(20,322),'ORDER NOW!',FB(28,I),anchor='lm')
    chy(d,(462,322),'$19.95',FB(40),(255,255,255),'rm');chy(d,(462,287),'3 LEFT',FB(20),(255,120,110),'rm');return im
def adframes(a,b,step=1,rev=False,fps=FPS):
    V='/mnt/user-data/uploads/4812a8a4-gemini_generated_video_ntsc.mp4';r=subprocess.run(['ffmpeg','-loglevel','error','-ss',str(a),'-t',str(b-a),'-i',V,'-vf',f'fps={fps},crop=626:470:116:0,scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    n=len(r)//(W*H*3);f=[Image.frombytes('RGB',(W,H),r[i*W*H*3:(i+1)*W*H*3]) for i in range(n)];return f[::-1][::step] if rev else f[::step]
def rewind():
    fs=adframes(0,7.6,5,True)[:26];o=[]
    for n,f in enumerate(fs):
        a=np.asarray(f).copy();g=np.random.default_rng(n)
        for c in(.16,.5,.83):
            y0=int(H*c+((n*23)%40)-20)
            for r in range(max(0,y0),min(H,y0+26)):
                a[r]=np.roll(a[r],int(g.integers(-90,90)),0)
                if g.random()<.75:x=g.integers(0,W-150);a[r,x:x+g.integers(40,150)]=g.integers(190,255)
        im=tape(Image.fromarray(a),n,1.5);d=ImageDraw.Draw(im);f_=ImageFont.truetype('/home/claude/film/vt.ttf',46)
        d.text((36,30),'REW',font=f_,fill='white',stroke_width=2,stroke_fill='black')
        for x in(116,140):d.polygon([(x+22,38),(x+22,66),(x,52)],fill='white',outline='black')
        o.append(im)
    return o
def fired(n):
    # 1991 corporate training tape: a blue ramp, a flying wedge, and a very cheerful title.
    import math
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
    for y in range(H):d.line([(0,y),(W,y)],fill=(int(8+y*.07),int(26+y*.24),int(110+y*.27)))
    for k in range(9):d.line([(0,40+k*40+int(6*math.sin(n/9+k))),(W,10+k*40+int(6*math.sin(n/9+k)))],fill=(30,86,190),width=2)
    e=min(1,n/11);e=1-(1-e)**3
    d.polygon([(W-560*e,250),(W+40,206),(W+40,292),(W-560*e,300)],fill=(4,10,40));d.polygon([(W-566*e,244),(W+34,200),(W+34,286),(W-566*e,294)],fill=(232,60,112));d.polygon([(W-566*e,238),(W+34,194),(W+34,206),(W-566*e,250)],fill=(255,204,60))
    I=lambda s:FB(s,'LiberationSans-BoldItalic')
    if n>5:chy(d,(34,52),'STAFF TRAINING VIDEO No. 9',FB(20),(255,226,120),'lm',2)
    x=-420*(1-min(1,max(0,(n-6)/8)))**2
    chy(d,(34+x,112),'SO YOU\'VE',I(56),anchor='lm',sh=5);chy(d,(34+x,176),'BEEN FIRED!',I(66),anchor='lm',sh=5)
    if n>22:chy(d,(34,270),'WITH A POSITIVE ATTITUDE',I(25),(255,255,255),'lm',2)
    if n>34:chy(d,(W-30,330),'PART 1 OF 6',FB(20),(210,226,255),'rm',2)
    return im
if __name__=='__main__':
    w=sys.argv[1:] or ['bars','card','leader','weather','shop','ident','ad','rewind']
    if 'bars' in w:b=bars();save('bars',withcut([tape(b,n) for n in range(31)]))
    if 'card' in w:b=card_();save('card',withcut([sync(tape(b,n,.9),n,26) if n>16 else tape(b,n,.9) for n in range(31)]))
    if 'leader' in w:save('leader',[tape(leader(5-n//10,(n%10)/10,n*3+1),n,.5) for n in range(30)],31)
    if 'count' in w:save('count',[tape(leader(3-n//14,(n%14)/14,n*3+1),n,.5) for n in range(42)]+[tape(Image.new('RGB',(W,H),(236,230,212)),n,.6) for n in range(10)],31)
    if 'weather' in w:save('weather',withcut([tape(weather(n),n) for n in range(38)]))
    if 'shop' in w:save('shop',withcut([tape(shop(n),n) for n in range(44)]))
    if 'ident' in w:save('ident',[tape(Image.open(f'{D}ident_{n:03d}.png'),n,.9) for n in range(44)])
    if 'ad' in w:save('ad',withcut(adframes(0,7.6)),30)
    if 'fired' in w:save('fired',withcut([tape(fired(n),n) for n in range(63)]))
    if 'rewind' in w:save('rewind',rewind(),31)
