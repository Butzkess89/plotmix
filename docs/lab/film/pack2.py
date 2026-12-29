from PIL import Image,ImageEnhance;import os
G='/home/claude/film/g2/';O='/home/claude/pr16/public/combo/'
def sheet(n,c,q=80,out=None,alpha=False,size=None):
    fs=[f'{G}{n}_{i}.png' for i in range(c)]
    if not all(map(os.path.exists,fs)):return print('wait',n)
    ims=[Image.open(f).convert('RGBA' if alpha else 'RGB') for f in fs];w,h=size or min(i.size for i in ims);o=Image.new(ims[0].mode,(w,h*c))
    for i,m in enumerate(ims):o.paste(m if m.size==(w,h) else m.resize((w,h),Image.LANCZOS),(0,i*h))
    o.save(f'{O}{out or n}.webp',quality=q,method=6)
if __name__=='__main__':
    for n,c in [('eat',23),('chew',5),('spit',10),('gulp',7)]:sheet(n,c)
    sheet('arm',14,82,alpha=True);sheet('toy',8,86,alpha=True)
    for a,b in [('idle_0','idle-0'),('idle_1','idle-1'),('idle_2','idle-2'),('idle_3','idle-3'),('spit_9','out'),('plate','shop'),('gloss','gloss'),('tiles','tiles')]+[(f'deck-{l}',)*2 for l in 'abcde']:
        if os.path.exists(f'{G}{a}.png'):
            m=Image.open(f'{G}{a}.png');m=m.convert('RGBA' if a=='tiles' else 'RGB')
            if a=='gloss':m=m.resize((402,280),Image.LANCZOS)
            if 'deck' in a:m=ImageEnhance.Contrast(ImageEnhance.Brightness(m).enhance(1.32)).enhance(1.04)
            if a=='tiles':
                al=m.getchannel('A');m=ImageEnhance.Brightness(m).enhance(1.16);m.putalpha(al)
            m.save(f'{O}{b}.webp',quality=88,method=6)
        else:print('wait',a)
    d={f:os.path.getsize(O+f)//1024 for f in sorted(os.listdir(O))};print(d,sum(d.values()),'KB')
