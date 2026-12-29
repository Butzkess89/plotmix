# Flat art used on the props: screens, labels, notes, wrappers. All names are invented.
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import random,math
F=lambda n,s:ImageFont.truetype(f'/home/claude/film/{n}.ttf',s)
def mid(d,t,f,x,y,c,**k):d.text((x,y),t,font=f,fill=c,anchor='mm',**k)
def screen(lines,name,top='PLAY ►',size=112,bg=(12,30,190),foot='SP  0:00:00'):
    W,H=1200,900;im=Image.new('RGB',(W,H),bg);d=ImageDraw.Draw(im);f=F('vt',100)
    d.text((90,70),top.replace('►',''),font=f,fill='white')
    if '►' in top:
        x=90+d.textlength(top.replace('►',''),font=f)+8;d.polygon([(x,96),(x,156),(x+52,126)],fill='white')
    d.text((W-90,70),'3:07 AM',font=f,fill='white',anchor='ra')
    y=H/2+30-(len(lines)-1)*size*.5
    for l in lines:mid(d,l,F('vt',int(size*1.25)),W/2,y,'white');y+=size
    d.text((90,H-160),foot,font=f,fill='white')
    g=im.filter(ImageFilter.GaussianBlur(9));im=Image.blend(im,g,.35);p=im.load()
    d=ImageDraw.Draw(im,'RGBA')
    for y in range(0,H,6):d.line([(0,y),(W,y)],fill=(0,0,0,70),width=2)
    im.save(name)
def note(lines,name,bg=(238,226,120),fg=(25,20,30),size=(700,520),s=120,rules=False):
    im=Image.new('RGB',size,bg);d=ImageDraw.Draw(im)
    if rules:
        for y in range(90,size[1],62):d.line([(0,y),(size[0],y)],fill=(120,150,200),width=3)
    y=size[1]/2-(len(lines)-1)*s*.55
    for i,l in enumerate(lines):mid(d,l,F('pen',s),size[0]/2+random.Random(i).randint(-14,14),y,fg);y+=s*1.1
    im.save(name)
def spines(name,seed=1,n=16):
    r=random.Random(seed);W,H=2048,512;im=Image.new('RGB',(W,H),(8,8,10));d=ImageDraw.Draw(im);w=W/n
    T=['NIGHT OF THE DAD','LASER DENTIST','HONK 2','A FERRET IN PARIS','MAXIMUM GARY','THE WET SUIT','COP & GOOSE','BRUNCH','GHOST LAWYER','SAD TRUCK','KNIFE WEDDING','DOG MAYOR','THE LONG SNEEZE','ELBOW','MOIST CANYON','UNCLE FROM SPACE','TAX SEASON III','HE WAS TALL','SOUP COP','DEATH ON A PONTOON']
    pal=[(205,195,172),(28,26,30),(120,24,30),(18,58,74),(190,120,30),(52,34,70),(24,24,28),(150,140,120),(70,20,26),(20,46,40)]
    for i in range(n):
        c=r.choice(pal);x=i*w;d.rectangle([x+3,0,x+w-3,H],fill=c);lum=sum(c)/3
        L=Image.new('RGB',(H-120,int(w)-8),c);k=ImageDraw.Draw(L);t=r.choice(T);s=62
        while k.textlength(t,font=F('rubik',s))>H-150:s-=2
        mid(k,t,F('rubik',s),(H-120)/2,w/2-6,(240,225,190) if lum<120 else (30,20,24));im.paste(L.rotate(90,expand=True),(int(x)+4,70));d.rectangle([x+8,H-44,x+w-8,H-16],fill=r.choice([(220,60,90),(20,150,160),(230,190,60),(225,220,205)]))
    n2=Image.effect_noise((W,H),26).convert('RGB');Image.blend(im,n2,.05).save(name)
def bucket(name,mood='flat'):
    # Two-ink printed face, slightly out of register, like cheap 1950s packaging.
    W,H=3000,900;im=Image.new('RGB',(W,H),(236,224,198));d=ImageDraw.Draw(im);red=(176,28,34);ink=(26,22,30)
    for i in range(0,20,2):d.rectangle([i*W/20,0,(i+1)*W/20,H],fill=red)
    cx,cy=W/2,H*.5;d.ellipse([cx-330,cy-330,cx+330,cy+330],fill=(236,224,198));d.ellipse([cx-306,cy-306,cx+306,cy+306],outline=red,width=14)
    for s in (-1,1):
        x=cx+s*108
        if mood=='flat':
            d.ellipse([x-46,cy-104,x+46,cy+10],fill=ink);d.rectangle([x-60,cy-116,x+60,cy-62],fill=(236,224,198));d.line([(x-62,cy-60),(x+62,cy-60)],fill=ink,width=13);d.line([(x-56,cy-138-s*14),(x+56,cy-138+s*4)],fill=ink,width=18)
        else:
            d.ellipse([x-58,cy-130,x+58,cy+10],outline=ink,width=13);d.ellipse([x-14,cy-72,x+14,cy-44],fill=ink)
    if mood=='flat':d.line([(cx-92,cy+122),(cx+70,cy+116),(cx+100,cy+128)],fill=ink,width=17,joint='curve')
    else:d.ellipse([cx-50,cy+76,cx+50,cy+170],fill=ink)
    for s in (-1,1):
        for a in range(-60,61,20):
            for b in range(-60,61,20):
                if a*a+b*b<3400:d.ellipse([cx+s*205+a-6,cy+62+b-6,cx+s*205+a+6,cy+62+b+6],fill=(214,92,84))
    n2=Image.effect_noise((W,H),40).convert('RGB');Image.blend(im,n2,.06).save(name)
def sign(name):
    W,H=1500,330;im=Image.new('RGB',(W,H),(240,214,150));d=ImageDraw.Draw(im);mid(d,'POPCORN',F('rubik',214),W/2,H/2,(150,18,26));im.save(name)
def slush(name):
    W,H=700,360;im=Image.new('RGB',(W,H),(10,70,140));d=ImageDraw.Draw(im);mid(d,'BRAIN',F('rubik',118),W/2,104,(235,245,250));mid(d,'FREEZE',F('rubik',118),W/2,222,(235,245,250));mid(d,'FLAVOR: BLUE',F('vt',74),W/2,318,(160,220,250));im.save(name)
if __name__=='__main__':
    screen(['I ATE TWO MOVIES.','GUESS WHICH.'],'scr1.png');screen(['SNACKS ARE LOOSE.','GOOD LUCK.'],'scr2.png',top='PAUSE')
    screen(['A wealthy mystery man','runs a detective agency','via a speakerphone. His','detectives are three','beautiful women who end','up winning a tour of an','amazing candy factory.'],'scr3.png',top='PLAY ►',size=76,foot='')
    screen(['FINE.','TAKE THEM BACK.'],'scr4.png',top='EJECT')
    note(["CHARLIE'S ANGELS"],'l1.png',bg=(233,226,205),size=(900,300),s=84);note(['CHARLIE AND THE','CHOCOLATE FACTORY'],'l2.png',bg=(233,226,205),size=(900,300),s=76)
    im=Image.new('RGB',(560,900),(246,243,232));d=ImageDraw.Draw(im);y=60
    for t,s in [('PLOTMIX VIDEO',84),('OPEN ALL NIGHT. SADLY.',46),('- - - - - - - - - - - -',46),('MOVIES RESCUED        2',46),('HINTS                 0',46),('WRONG GUESSES         0',46),('BUDGET LEFT       $100M',46),('- - - - - - - - - - - -',46),('THE MACHINE IS',56),('FURIOUS WITH YOU',56)]:mid(d,t,F('vt',s),280,y,(40,36,52));y+=s*1.02+26
    im.save('receipt.png')
    for i,(l,t) in enumerate([(['OOH.'],'STOP'),(['CHOMP.'],'PLAY ►'),(['ANOTHER?'],'STOP'),(['CHOMP.'],'PLAY ►'),(['MIXING...'],'REC'),(['BURP.'],'EJECT')]):screen(l,f'an{i}.png',top=t,size=150)
    note(['MOVIE No. 1'],'m1.png',bg=(233,226,205),size=(900,300),s=110);note(['MOVIE No. 2'],'m2.png',bg=(233,226,205),size=(900,300),s=110)
    note(['DO NOT','FEED IT'],'note1.png');note(['ice machine','is ANGRY'],'note2.png',bg=(232,228,214),s=96,rules=True)
    [spines(f'sp{i}.png',i+3) for i in range(4)];bucket('bk1.png');bucket('bk2.png','shock');sign('sign.png');slush('slush.png')
    note(['MIXED UP','TAPE No. 94'],'lab.png',bg=(233,226,205),size=(900,300),s=104)
