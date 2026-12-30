# The in-game camera: level, so the TV screen is a true rectangle for live text. 79 css px = 1 unit; plate is 402 x 1000 css px.
import sys,json;sys.path.insert(0,'/home/claude/film')
from kit import *
from mathutils import Matrix,Euler
from bpy_extras.object_utils import world_to_camera_view as W2C
WHAT=sys.argv[1];Q=float(sys.argv[2]);S=int(sys.argv[3]);new();r=random.Random(4)
PX=79;WU=402/PX;TOP=6.95;H=1000
case=mat('case',(.075,.068,.07),.42,bump=.35,scale=140,wear=.14);trim=mat('trim',(.012,.012,.014),.25,coat=.5);cream=mat('cream',(.62,.55,.42),.45,bump=.2,scale=120,wear=.12)
box(4.95,4,6.05,case,(0,2.1,3.03),bev=.24,seg=6);box(4.62,.3,4.12,trim,(0,.08,3.8),bev=.2,seg=6);box(4.6,.2,1.3,trim,(0,.06,.92),bev=.1)
SW,SH=4.36,3.72;glass(SW,SH,.12,mat('scr',r=.06,img='blue.png',emit=(1,1,1),es=1.25,coat=.6),(0,-.09,3.84))
black=mat('hole',(.002,.002,.002),.8);box(3.15,.25,.66,black,(-.55,-.02,1.0),bev=.05)
for i in range(5):box(.27,.12,.16,cream if i<4 else mat('rec',(.55,.02,.03),.35),(1.36+(i%3)*.33,-.08,.8 if i>2 else 1.12),bev=.04)
ball(.045,mat('led',emit=(1,.03,.02),es=30),(2.0,-.08,.8),sub=2)
tp=mat('tape',(.018,.018,.02),.38,bump=.25,scale=160,wear=.1);film=mat('film',(.03,.014,.01),.13,coat=1,ior=1.7);LM={}
def lm(img):
    if img not in LM:LM[img]=mat('l'+img,r=.6,img=img)
    return LM[img]
def cassette(loc,rot,img):
    M=Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4();out=[box(2.85,1.75,.5,tp,bev=.05),card(2.3,.4,lm(img),(0,-.885,0)),card(2.0,.95,lm(img),(0,-.2,.256),(0,0,0))];bpy.context.view_layer.update()
    for o in out:o.matrix_world=M@o.matrix_world
    bpy.context.view_layer.update();return out
def guts(n,sd,x0,wob=0,ws=0):
    q=random.Random(sd);w=random.Random(ws*97+sd);p=[Vector((x0,-1.0,.78))];v=Vector((q.uniform(-.4,.4),-.7,.2))
    for i in range(n):
        v+=Vector((q.uniform(-.55,.55),q.uniform(-.42,.38),q.uniform(-.4,.33)));v*=.86;c=p[-1]+v*.62;c.z=min(1.5,max(.09+q.random()*.1,c.z));c.y=min(-1.0,max(-3.7,c.y));c.x=max(-2.25,min(2.25,c.x));p.append(c)
    p=[a+Vector([w.uniform(-wob,wob) for _ in range(3)])*(1 if i else 0) for i,a in enumerate(p)]
    for a in p:a.z=max(.08,a.z)
    return [strand(p,film,w=.08,tilt=[q.uniform(-1.4,1.4)+i*.35 for i in range(len(p))])]
top=mat('top',(.03,.075,.085),.2,coat=.6,wear=.13);box(24,14,.35,top,(0,-2.4,-.18),bev=.08)
shelves(9.5,-15,15,-3,8,seed=2)
box(.2,.2,7,mat('tube',emit=(.1,.85,1),es=7),(3.6,8.4,3.2),bev=.1);strand([(-6.5,8.6,8.6),(-3,8.6,9.0),(1,8.6,8.5),(5,8.6,9.1),(8,8.6,8.6)],mat('neon',emit=(1,.05,.32),es=9),r=.07)
light('AREA',(-6,-3,8),(0,0,3),420,(1,.72,.42),2.4);light('AREA',(7,2,4.5),(0,1,3),520,(.08,.75,1),1.2,5);light('AREA',(-7,5,4),(-1,1,3.5),420,(1,.08,.42),1.2,5);light('AREA',(0,-5.5,2.4),(0,-3,0),30,(.25,.35,1),3).visible_glossy=False
for q in (light('AREA',(-3.2,-8,3.4),(-.4,-1.4,.9),300,(1,.76,.5),.8),light('AREA',(3.4,-5,1.4),(0,-1.4,.6),80,(1,.12,.45),.6)):q.visible_glossy=False
D0=15;CZ=5.3;cd=bpy.data.cameras.new('c');cam=bpy.data.objects.new('c',cd);bpy.context.collection.objects.link(cam);cam.location=(0,-D0-.1,CZ);cam.rotation_euler=(math.pi/2,0,0);cd.sensor_fit='HORIZONTAL';cd.sensor_width=36;cd.lens=36*D0/WU;cd.shift_y=((TOP-H/PX/2)-CZ)/WU;cd.dof.use_dof=True;cd.dof.focus_distance=D0-.6;cd.dof.aperture_fstop=2;sc=bpy.context.scene;sc.camera=cam;sc.render.resolution_x=402;sc.render.resolution_y=1000
def css(v):
    bpy.context.view_layer.update();p=W2C(sc,cam,Vector(v));return round(p.x*402,1),round((1-p.y)*H,1)
R=(402,300,0,402) # region of the moving part: w,h,x,y in css px
A=lambda n,a:[random.Random(n*31+i).uniform(-a,a) for i in range(3)]
def mixed(y,n,t=.1,ws=0,wob=0):return cassette((-.55,y,1.0),(.04+t*.8,t,t*.5),'mixed.png')+sum([guts(17,k+11,(-1.95 if k%2 else .8),wob,ws) for k in range(n)],[])
def F(name):
    s,i=name.split('_');i=int(i)
    if s=='idle':return mixed(-1.05,3+i*2)
    if s=='chew':y=[-.2,-1.3,-.1,-1.5,-.5][i];return mixed(y,4,[.02,.16,-.05,.13,.05][i],i+1,.16)
    if s=='eat':
        if i in(0,8):return cassette((-.55,-2.3,1.0),(.02,0,0),'m1.png' if i==0 else 'm2.png')+(guts(15,11,-1.95) if i else [])
        if i<16:
            j=i%8;y=-2.1+3.1*j/7-(.4 if j%3==0 else 0);a=A(i,.1);return cassette((-.55,y,1.0),(.03+a[0]*.6,a[1]*.8,a[2]*.5),'m1.png' if i<8 else 'm2.png')+(guts(15,11,-1.95,.1,i) if i>4 else [])+(guts(15,12,.8,.1,i) if i>12 else [])
        if i<20:return sum([guts(17,k+11,(-1.95 if k%2 else .8),.17,i) for k in range(2)],[])
        return mixed([-.3,-1.6,-.9][i-20],3,.12,i,.12 if i<22 else .03)
    if s=='spit':
        if i<3:return mixed([-.7,0,.9][i],[3,2,2][i],.05,i,.12)
        if i==3:return guts(15,11,-1.95,.15,3)
        a=[(-.55,-.4,1.0,.03,0),(-.6,-1.7,.95,.1,.05),(-.55,-2.45,.3,0,.08)];b=[(-.5,-.4,1.1,.03,0),(-.45,-1.6,1.25,.12,-.05),(-.42,-2.4,.82,0,-.06)]
        P=lambda q:cassette((q[0],q[1],q[2]),(q[3],0,q[4]),'blank.png')
        if i<7:return P(a[i-4])
        return P(a[2])+P(b[min(2,i-7)])
    if s=='gulp':
        if i<3:return mixed([-.7,.1,.9][i],[5,4,3][i],.05,i,.14)
        if i<6:return sum([guts(17-(i-3)*6,k+11,(-1.95 if k%2 else .8),.14,i) for k in range(5-i)],[])
        return []
def shoot(name,q,smp,region):
    ob=F(name);w=402;s=sc;s.render.use_border=bool(region);s.render.use_crop_to_border=True
    if region:s.render.border_min_x=0;s.render.border_max_x=1;s.render.border_max_y=1-R[3]/H;s.render.border_min_y=1-(R[3]+R[1])/H
    s.render.use_persistent_data=True;render(f'/home/claude/film/game/{name if region else "plate"}.png',round(402*q),round(H*q),smp)
    for o in ob:bpy.data.objects.remove(o,do_unlink=True)
if __name__=='__main__':
    names=[f'eat_{i}' for i in range(23)]+[f'idle_{i}' for i in range(4)]+[f'chew_{i}' for i in range(5)]+[f'spit_{i}' for i in range(10)]+[f'gulp_{i}' for i in range(7)]
    if WHAT=='geo':
        g={'screen':[css((-SW/2,-.1,3.84+SH/2)),css((SW/2,-.1,3.84-SH/2))]}
        for n,q in (('a',(-.55,-2.45,.3,0,.08)),('b',(-.42,-2.4,.82,0,-.06))):
            M=Matrix.Translation(q[:3])@Matrix.Rotation(q[4],4,'Z');g[n]=[css(M@Vector(v)) for v in ((-1.15,-.885,.2),(1.15,-.885,.2),(1.15,-.885,-.2),(-1.15,-.885,-.2))]
        print(json.dumps(g))
    elif WHAT=='plate':shoot('gulp_6',Q,S,False)
    else:
        for n in (names if WHAT=='all' else WHAT.split(',')):shoot(n,Q,S,True)
    print('DONE')
