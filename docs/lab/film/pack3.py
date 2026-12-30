from PIL import Image,ImageEnhance;import numpy as np
G='/home/claude/film/g2/';O='/home/claude/pr16/public/combo/'
for l in 'fghij':
    m=Image.open(f'{G}deck-{l}.png').convert('RGB');m=ImageEnhance.Contrast(ImageEnhance.Brightness(m).enhance(1.32)).enhance(1.04);m.save(f'{O}deck-{l}.webp',quality=88,method=6)
m=Image.open(G+'morning.png').convert('RGB').resize((804,1920),Image.LANCZOS);a=np.asarray(m,float)/255;L=a.mean(2,keepdims=True)
a=a*np.array([1.06,.985,.86])*(1-.0)+np.clip(L-.45,0,1)*np.array([.22,.10,-.08]);a=np.clip(a,0,1);a=a*a*(3-2*a)*.45+a*.55;Image.fromarray((a*255).astype('uint8')).save(O+'morning.webp',quality=84,method=6)
import os;print({f:os.path.getsize(O+f)//1024 for f in os.listdir(O) if f[:6] in('deck-f','deck-g','deck-j','mornin')})
