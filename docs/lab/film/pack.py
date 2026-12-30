from PIL import Image;import os
G='/home/claude/film/game/';O='/home/claude/pr16/public/combo/'
def sheet(n,c,q=74):
    fs=[f'{G}{n}_{i}.png' for i in range(c)]
    if not all(map(os.path.exists,fs)):return print('wait',n)
    ims=[Image.open(f).convert('RGB') for f in fs];w,h=ims[0].size;o=Image.new('RGB',(w,h*c))
    for i,m in enumerate(ims):o.paste(m if m.size==(w,h) else m.resize((w,h),Image.LANCZOS),(0,i*h))
    o.save(f'{O}{n}.webp',quality=q,method=6)
if __name__=='__main__':
    for n,c in [('eat',23),('chew',5),('spit',10),('gulp',7)]:sheet(n,c)
    for a,b in [('idle_0','idle-0'),('idle_1','idle-1'),('idle_2','idle-2'),('idle_3','idle-3'),('spit_9','out'),('plate','shop')]:
        if os.path.exists(f'{G}{a}.png'):Image.open(f'{G}{a}.png').convert('RGB').save(f'{O}{b}.webp',quality=82,method=6)
    print({f:os.path.getsize(O+f)//1024 for f in sorted(os.listdir(O))})
