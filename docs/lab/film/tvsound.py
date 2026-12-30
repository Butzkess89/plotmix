# Sound for the clips, through a two-inch TV speaker with mains hum and tape hiss.
import numpy as np,subprocess,wave
from scipy.signal import butter,sosfilt
R=44100;OUT='/home/claude/pr16/public/tv/';g=np.random.default_rng(2)
def T(d):return np.arange(int(d*R))/R
def put(o,t,x,v=1):
    i=int(t*R);x=x[:max(0,len(o)-i)];o[i:i+len(x)]+=x*v
def fm(f,d,ratio=1,ix=3,a=.02,dec=3):
    t=T(d);e=np.minimum(1,t/a)*np.exp(-t*dec);return e*np.sin(2*np.pi*f*t+ix*e*np.sin(2*np.pi*f*ratio*t))
N=lambda n:440*2**((n-69)/12)
def speaker(o,name,lufs=-21,hiss=.004):
    n=len(o);t=np.arange(n)/R;o=o+hiss*g.normal(0,1,n)*1.6+.004*np.sin(2*np.pi*60*t)+.003*np.sin(2*np.pi*180*t);wow=np.interp(t+.0009*np.sin(2*np.pi*.9*t)+.0002*np.sin(2*np.pi*7*t),t,o)
    o=sosfilt(butter(2,[240,5200],'band',fs=R,output='sos'),wow);o=np.tanh(o*1.6)/1.6;f=int(.02*R);o[:f]*=np.linspace(0,1,f);o[-f*6:]*=np.linspace(1,0,f*6)
    w=wave.open('/tmp/x.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(R);w.writeframes((np.clip(o,-1,1)*32000).astype('<i2').tobytes());w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/x.wav','-af',f'loudnorm=I={lufs}:TP=-3:LRA=9','-ar','44100','-c:a','aac','-b:a','56k',f'{OUT}{name}.m4a'],check=True)
z=lambda d:np.zeros(int(d*R));ns=lambda d,k:g.normal(0,1,int(d*R))*np.exp(-np.linspace(0,k,int(d*R)))
def cut(o):put(o,0,g.normal(0,.35,int(.15*R)));return o
o=cut(z(1.7));put(o,.15,.35*np.sin(2*np.pi*1000*T(1.5)));speaker(o,'bars',-27)
o=cut(z(1.7));put(o,.15,.3*np.sin(2*np.pi*420*T(1.5)));speaker(o,'card',-27)
o=z(1.5)
for t in(0,.5,1.):put(o,t,.6*np.sin(2*np.pi*1000*T(.07)))
o+=g.normal(0,.012,len(o));[put(o,k/24,ns(.012,5),.1) for k in range(36)];speaker(o,'leader',-23)
o=z(2.2)  # station sting: tom roll, brass stab, gated snare
for k,t in enumerate((0,.12,.24,.36)):put(o,t,np.sin(2*np.pi*np.cumsum(np.linspace(210-k*28,90-k*10,int(.22*R)))/R)*np.exp(-T(.22)*9),.7)
for n in(50,57,62,66,69,74):put(o,.55,fm(N(n),1.6,1,4.5,.03,1.5),.16)
for n in(74,78,81,86):put(o,1.15,fm(N(n),1.0,3,2,.005,3),.08)
put(o,.55,ns(.2,1.2),.35);speaker(o,'ident',-20)
o=cut(z(2.2))  # shopping channel: home organ and a cheap drum box
for k,ch in enumerate(((60,64,67,71),(62,65,69,72),(59,62,67,71),(60,64,67,72))):
    for n in ch:put(o,.15+k*.5,sum(np.sin(2*np.pi*N(n)*m*T(.47))/m for m in(1,2,4))*np.minimum(1,T(.47)*60),.06)
    put(o,.15+k*.5,np.sin(2*np.pi*N(ch[0]-24)*T(.2)),.25);put(o,.4+k*.5,ns(.06,6),.12)
for k,n in enumerate((84,83,79,81,79,76)):put(o,.15+k*.33,fm(N(n),.5,2,1.2,.005,6),.12)
speaker(o,'shop',-23)
o=cut(z(1.95))  # weather: electric piano nobody asked for
for k,(b,ch) in enumerate(((45,(64,67,71,74)),(50,(66,69,72,76)))):
    for j,n in enumerate(ch):put(o,.15+k*.9+j*.03,fm(N(n),1.2,14,.5,.003,2.4)+fm(N(n),1.2,1,.8,.003,2.),.09)
    put(o,.15+k*.9,fm(N(b),.8,1,1,.01,3),.25)
speaker(o,'weather',-23)
o=z(1.3);t=T(1.3);o+=.2*np.sign(np.sin(2*np.pi*np.cumsum(np.linspace(240,760,len(t)))/R))*.5+.12*g.normal(0,1,len(t))*(1+np.sin(2*np.pi*31*t));speaker(o,'rewind',-26)
o=cut(z(3.3))  # training tape: a bright corporate jingle that runs out of battery
for k,(b,ch) in enumerate(((48,(64,67,72)),(53,(65,69,72)),(55,(67,71,74)),(48,(64,67,72,76)))):
    for j,n in enumerate(ch):put(o,.15+k*.42,fm(N(n+12),.8,2,1.4,.005,4),.1);put(o,.36+k*.42,fm(N(n+12),.3,2,1.2,.004,9),.07)
    put(o,.15+k*.42,fm(N(b),.42,1,2,.006,5),.28);put(o,.36+k*.42,ns(.05,6),.12)
q=int(1.85*R);e=o[int(.15*R):].copy();u=np.linspace(0,1,len(o)-q);ph=int(1.41*R)+np.cumsum(1-.72*u)*1.0;o[q:]=.0
src=fm(N(84),1.6,1,1.2,.004,1)*.2+fm(N(76),1.6,1,1.2,.004,1)*.2+fm(N(72),1.6,2,1,.004,1)*.2
ix=np.cumsum(1-.75*u);o[q:]=np.interp(ix,np.arange(len(src)),src,right=0)*np.linspace(1,.2,len(u));speaker(o,'fired',-21)
V='/mnt/user-data/uploads/4812a8a4-gemini_generated_video_ntsc.mp4'
subprocess.run(['ffmpeg','-y','-loglevel','error','-f','lavfi','-t','0.15','-i','anoisesrc=a=0.18:r=44100','-t','7.6','-i',V,'-filter_complex','[1:a]atrim=0:7.6,aresample=44100,pan=mono|c0=0.5*c0+0.5*c1,highpass=200,lowpass=6000,loudnorm=I=-20:TP=-3,aresample=44100,afade=t=out:st=7.35:d=0.25[a];[0:a]aresample=44100[n];[n][a]concat=n=2:v=0:a=1[o]','-map','[o]','-vn','-c:a','aac','-b:a','64k',OUT+'ad.m4a'],check=True)
