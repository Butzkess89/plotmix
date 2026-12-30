# The game, shot with the mockup's own camera. Everything the player touches is lit by the same neon.
import sys,json;sys.path.insert(0,'/home/claude/film')
from kit import *
from mathutils import Matrix,Euler
from bpy_extras.object_utils import world_to_camera_view as W2C
WHAT=sys.argv[1];Q=float(sys.argv[2]);S=int(sys.argv[3]);OUT='/home/claude/film/g2/';CW,CH=402,960
new();sc=bpy.context.scene
def common():
    G=globals();G['case']=mat('case',(.075,.068,.07),.42,bump=.35,scale=140,wear=.14);G['trim']=mat('trim',(.012,.012,.014),.25,coat=.5);G['cream']=mat('cream',(.62,.55,.42),.45,bump=.2,scale=120,wear=.12)
common()
def lights():
    light('AREA',(-6,-3,8),(0,0,3),420,(1,.72,.42),2.4);light('AREA',(7,2,4.5),(0,1,3),520,(.08,.75,1),1.2,5);light('AREA',(-7,5,4),(-1,1,3.5),420,(1,.08,.42),1.2,5);a=light('AREA',(0,-5.5,2.4),(0,-3,0),40,(.25,.35,1),3)
    for q in(a,light('AREA',(-3.2,-8,3.4),(-.4,-1.4,.9),300,(1,.76,.5),.8),light('AREA',(3.4,-5,1.4),(0,-1.4,.6),80,(1,.12,.45),.6)):q.visible_glossy=False
def shop(room=True,scr='blue.png',es=1.25):
    r=random.Random(4)
    box(5.6,4,5.9,case,(0,2.1,2.95),bev=.28,seg=6);box(5.0,.3,3.95,trim,(0,.08,3.7),bev=.22,seg=6);box(5.1,.2,1.35,trim,(0,.06,.95),bev=.1)
    glass(4.35,3.3,.2,mat('scr',r=.06,img=scr,emit=(1,1,1),es=es,coat=1) if scr else mat('scr',(0,0,0),r=.06,coat=1),(0,-.09,3.72))
    box(3.3,.25,.62,mat('hole',(.002,.002,.002),.8),(-.45,-.02,1.05),bev=.05)
    for i in range(5):box(.3,.12,.16,cream if i<4 else mat('rec',(.55,.02,.03),.35),(1.62+(i%3)*.36,-.08,.8 if i>2 else 1.12),bev=.04)
    ball(.045,mat('led',emit=(1,.03,.02),es=30),(2.3,-.08,.8),sub=2)
    card(1.35,1.0,mat('n1',r=.75,img='note1.png'),(1.72,-.02,6.13),(math.pi/2-.05,.1,0),curl=.3);card(.5,.16,mat('tapeit',(.75,.68,.45),.5),(1.68,-.1,5.7),(math.pi/2,-.2,0))
    top=mat('top',(.03,.075,.085),.2,coat=.6,wear=.13);box(24,9.2,.35,top,(0,.5,-.18),bev=.08);box(24,.3,8,mat('front',(.035,.022,.045),.5,bump=.2,scale=10),(0,-3.6,-4.5));box(24,.08,.22,mat('steel',(.7,.7,.72),.22,metal=1,wear=.1),(0,-4.12,-.18),bev=.03)
    shelves(9.5,-15,15,-3,8,seed=2)
    strand([(-6.5,8.6,8.5),(-3,8.6,9.0),(1,8.6,8.4),(5,8.6,9.1),(8,8.6,8.5)],mat('neon',emit=(1,.05,.32),es=9),r=.07);box(.22,.22,7,mat('tube',emit=(.1,.85,1),es=9),(3.45,8.4,3.2),bev=.1);box(.18,.18,7,mat('tube2',emit=(1,.05,.32),es=5),(-3.5,8.4,3.2),bev=.08)
def shot():
    c=camera((0,-12.6,3.9),(0,0,2.3),50,12.4,1.4);d=c.data;d.sensor_fit='HORIZONTAL';d.sensor_width=21.6;d.shift_y=(60-(CH/2-335))/CW;sc.render.resolution_x=CW;sc.render.resolution_y=CH;return c
def css(v):
    bpy.context.view_layer.update();p=W2C(sc,sc.camera,Vector(v));return [round(p.x*CW,1),round((1-p.y)*CH,1)]
tp=mat('tape',(.018,.018,.02),.38,bump=.25,scale=160,wear=.1);film=mat('film',(.03,.014,.01),.13,coat=1,ior=1.7);LM={}
def lm(i):
    if i not in LM:LM[i]=mat('l'+i,r=.6,img=i)
    return LM[i]
def cassette(loc,rot,img):
    M=Matrix.Translation(loc)@Euler(rot).to_matrix().to_4x4();o3=[box(2.85,1.75,.5,tp,bev=.05),card(2.3,.4,lm(img),(0,-.885,0)),card(2.0,.95,lm(img),(0,-.2,.256),(0,0,0))];bpy.context.view_layer.update()
    for o in o3:o.matrix_world=M@o.matrix_world
    bpy.context.view_layer.update();return o3
def guts(n,sd,x0,front=False,wob=0,ws=0):
    q=random.Random(sd);w=random.Random(ws*97+sd);p=[Vector((x0,-1.0,.78))];v=Vector((q.uniform(-.4,.4),-.7,.2))
    for i in range(n):
        v+=Vector((q.uniform(-.62,.62),q.uniform(-.42,.38),q.uniform(-.4,.33)));v*=.86;c=p[-1]+v*.62;c.z=min(1.7,max(.09+q.random()*.1,c.z));c.y=min(-1,max(-3.4,c.y));c.x=max(-2.9,min(3,c.x));p.append(c)
    if front:
        e=p[-1];p+=[Vector((e.x+.2,-3.75,.3)),Vector((e.x+.3,-4.15,-.2)),Vector((e.x+.1,-4.2,-1.3)),Vector((e.x+.45,-4.1,-2.6))]
    p=[a+Vector([w.uniform(-wob,wob) for _ in range(3)])*(1 if i else 0) for i,a in enumerate(p)]
    for a in p:
        if a.y>-4:a.z=max(.08,a.z)
    return [strand(p,film,w=.085,tilt=[q.uniform(-1.4,1.4)+i*.35 for i in range(len(p))])]
A_=(-1.0,-2.3,.27,.12);B_=(-.85,-2.25,.79,-.1)
A=lambda n,a:[random.Random(n*31+i).uniform(-a,a) for i in range(3)]
X0=lambda k:(-1.9 if k%2 else .95)
def mixed(y,n,t=.1,ws=0,wob=0):return cassette((-.45,y,1.0),(.06+t,t,t*.6),'mixed.png')+sum([guts(20,k+11,X0(k)+(k%3-1)*.08,k in(1,4,7),wob,ws) for k in range(n)],[])
def F(name):
    s,i=name.split('_');i=int(i)
    if s=='idle':return mixed(-.8,4+i*2)
    if s=='chew':return mixed([-.1,-1.2,0,-1.4,-.4][i],5,[.02,.16,-.05,.13,.05][i],i+1,.16)
    if s=='eat':
        if i in(0,8):return cassette((-.45,-2.3,1.0),(.02,0,0),'m1.png' if i==0 else 'm2.png')+(guts(16,11,.95) if i else [])
        if i<16:
            j=i%8;y=-2.1+3.1*j/7-(.4 if j%3==0 else 0);a=A(i,.1);return cassette((-.45,y,1.0),(.03+a[0]*.6,a[1]*.8,a[2]*.5),'m1.png' if i<8 else 'm2.png')+(guts(16,11,.95,False,.1,i) if i>4 else [])+(guts(16,12,-1.9,False,.1,i) if i>12 else [])
        if i<20:return sum([guts(18,k+11,X0(k),False,.17,i) for k in range(2)],[])
        return mixed([-.2,-1.5,-.8][i-20],4,.12,i,.12 if i<22 else .02)
    if s=='spit':
        if i<3:return mixed([-.6,.1,1][i],[4,3,2][i],.05,i,.12)
        if i==3:return guts(16,11,.95,False,.15,3)
        a=[(-.45,-.4,1.0,.03,0),(-.7,-1.6,.95,.1,.05),(*A_[:3],0,A_[3])];b=[(-.45,-.4,1.1,.03,0),(-.6,-1.5,1.3,.12,-.05),(*B_[:3],0,B_[3])]
        P=lambda q:cassette(q[:3],(q[3],0,q[4]),'blank.png')
        return P(a[i-4]) if i<7 else P(a[2])+P(b[min(2,i-7)])
    if s=='gulp':
        if i<3:return mixed([-.6,.2,1][i],[5,4,3][i],.05,i,.14)
        if i<6:return sum([guts(18-(i-3)*6,k+11,X0(k),False,.14,i) for k in range(5-i)],[])
        return []
REG={'mouth':(390,330)} # y, h
def shoot(name,region=None):
    ob=F(name) if region else [];sc.render.use_border=bool(region);sc.render.use_crop_to_border=True
    if region:y,h=REG[region];sc.render.border_min_x=0;sc.render.border_max_x=1;sc.render.border_max_y=1-y/CH;sc.render.border_min_y=1-(y+h)/CH
    sc.render.use_persistent_data=True;render(OUT+name+'.png',round(CW*Q),round(CH*Q),S)
    for o in ob:bpy.data.objects.remove(o,do_unlink=True)
def glove(curl,thumb,m):
    # A rubber glove: metaballs give the soft, slightly swollen look real ones have.
    mb=bpy.data.metaballs.new('g');mb.resolution=mb.render_resolution=.05;mb.threshold=.12;o=bpy.data.objects.new('g',mb);bpy.context.collection.objects.link(o);o.data.materials.append(m)
    def el(p,r,s=None):
        e=mb.elements.new();e.co=p;e.radius=r
        if s:e.type='ELLIPSOID';e.size_x,e.size_y,e.size_z=s
    for i in range(9):el((0,-.9+i*.16,0),.62-(.05 if i<3 else 0))
    for x in(-.34,0,.34):
        for y in(.35,.65):el((x,y,0),.55)
    for f in range(4):
        x=-.51+f*.34;L=[1.0,1.18,1.1,.85][f];a=0;p=Vector((x,.82,0));n=9
        for i in range(n):
            a+=curl/n;p+=Vector((x*.035,math.cos(a)*L/n*1.15,-math.sin(a)*L/n*1.15));el(tuple(p),.3-.006*i)
    p=Vector((-.5,.12,0));d=Vector((-1,.55,0)).lerp(Vector((-.75,.1,.85)),thumb).normalized()
    for i in range(8):p+=d*.125;el(tuple(p),.31-.007*i)
    return o
def arm(curl,thumb,M):
    G=globals()
    if 'gm' not in G:
        G['gm']=mat('rubber',(.85,.52,.03),.33,coat=.35,sss=.12,bump=.18,scale=16);G['cuff']=mat('cuff',(.8,.47,.02),.35,coat=.3)
        im=__import__('PIL.Image',fromlist=['x']);I=im.new('RGB',(512,512),(110,18,22));px=I.load()
        for x in range(512):
            for y in range(512):
                a=(x//64)%2;b=(y//64)%2;c=(118,20,24) if a and b else (62,14,20) if a or b else (18,16,22)
                if x%64 in(30,31,32) or y%64 in(30,31,32):c=(196,168,110)
                px[x,y]=c
        I.save(D+'flannel.png');G['fl']=mat('flannel',r=.9,img='flannel.png',bump=.5,scale=60)
    g=glove(curl,thumb,gm);c=tor(.47,.09,cuff,(0,-1.05,0),(math.pi/2,0,0));bpy.ops.mesh.primitive_cylinder_add(vertices=64,radius=.62,depth=9);s=bpy.context.object;bpy.ops.object.shade_smooth();put(s,fl,(0,-5.75,0),(math.pi/2,0,0))
    out=[g,c,s];bpy.context.view_layer.update()
    for o in out:o.matrix_world=M@o.matrix_world
    return out
def TR(loc,rz,rx=0,ry=0,sc_=1):return Matrix.Translation(loc)@Euler((rx,ry,rz)).to_matrix().to_4x4()@Matrix.Scale(sc_,4)
# Each pose: wrist position on the picture plane, direction the fingers point (degrees, 0 = right, 90 = up), curl, thumb, roll about the arm.
ARM=[((3.5,7.3),196,.2,.1,90),((2.3,7.15),158,-.05,0,90),((2.15,7.35),148,-.2,0,90),((1.5,6.28),184,.25,0,90),((1.5,6.1),187,.42,0,90),((1.75,6.75),172,.1,0,90),((1.5,6.12),187,.38,0,90),((2.3,6.75),176,1.7,.5,50),((1.9,6.4),180,2.9,1,180),((1.9,6.52),176,2.9,1,180),((3.0,6.6),180,2.8,.9,180),((4.4,7.0),180,2.6,.6,180),((1.9,6.75),180,2.9,1,0),((1.9,6.6),183,2.9,1,0)]
def armshot(i):
    (x,z),ang,curl,th,roll=ARM[i];a=math.radians(ang)
    # Glove is built with fingers along +y and palm toward -z. Aim the fingers in the picture plane, then roll.
    d=Vector((math.cos(a),0,math.sin(a)));n=Vector((0,-1,0));side=d.cross(n);R3=Matrix((side,d,n)).transposed().to_4x4()
    M=Matrix.Translation((x,-.35,z))@R3@Matrix.Rotation(math.radians(roll),4,'Y')@Matrix.Scale(1.0,4)
    ob=arm(curl,th,M);sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA'
    sc.render.use_border=True;sc.render.use_crop_to_border=True;sc.render.border_min_x=0;sc.render.border_max_x=1;sc.render.border_max_y=1;sc.render.border_min_y=1-400/CH
    render(OUT+f'arm_{i}.png',round(CW*Q),round(CH*Q),S)
    for o in ob:bpy.data.objects.remove(o,do_unlink=True)
def toy(i):
    # Our own shop prize: a lumpy one-eyed purple thing with a mop of green video tape for hair. Not a troll.
    sq=[.35,1.25,.86,1.1,.95,1.03,1,1][i];lean=[0,.0,.16,-.13,.09,-.05,.02,0][i];ob=[]
    v=mat('vinyl',(.2,.05,.42),.32,coat=.5,sss=.2,bump=.08,scale=6);w=mat('eye',(.9,.88,.8),.12,coat=1);k=mat('pup',(.01,.01,.012),.08,coat=1);t=mat('tooth',(.85,.78,.6),.3,coat=.4);g=mat('green',(.03,.5,.09),.14,coat=1,ior=1.7);go=mat('gold',(.85,.55,.16),.2,metal=1);md=mat('md',r=.25,metal=.85,img='medal.png')
    mb=bpy.data.metaballs.new('b');mb.resolution=mb.render_resolution=.045;mb.threshold=.1;b=bpy.data.objects.new('b',mb);bpy.context.collection.objects.link(b);b.data.materials.append(v)
    for p,r in(((0,0,.75),1.05),((0,0,1.25),.92),((.12,0,.5),.95),((-.42,-.1,.18),.42),((.42,-.1,.18),.42),((0,.3,.18),.42),((-.78,-.15,.95),.3),((.82,-.15,.8),.3)):
        e=mb.elements.new();e.co=p;e.radius=r
    ob=[b,ball(.33,w,(.02,-.62,1.32)),ball(.15,k,(.06,-.9,1.3)),box(.17,.08,.2,t,(.18,-.98,.81),(0,.1,0),bev=.03),strand([(-.34,-.86,.98),(-.1,-.98,.9),(.14,-.98,.9),(.4,-.84,1.02)],k,r=.035),strand([(-.75,-.45,.95),(-.5,-.86,.7),(0,-1.04,.5),(.5,-.86,.7),(.75,-.45,.95)],mat('rib',(.6,.03,.05),.5),r=.035),cyl(.25,.05,go,(0,-1.06,.36),(math.pi/2,0,0),bev=.015),card(.44,.44,md,(0,-1.09,.36))]
    q=random.Random(5)
    for n in range(46):
        a=q.uniform(0,6.28);d=Vector((math.cos(a),math.sin(a)*.8,0));p=[Vector((0,.05,1.72))+d*.12]
        up=q.uniform(.25,.75)
        for s in range(7):
            u=(s+1)/7;p.append(Vector((0,.05,1.72))+d*(u*q.uniform(.75,1.15)+.12)+Vector((lean*u*1.6,0,up*math.sin(u*3.0)-u*u*.7*q.uniform(.6,1.2)))+Vector((q.uniform(-.07,.07),q.uniform(-.07,.07),0)))
        ob.append(strand(p,g,w=.04,tilt=[q.uniform(-1,1)+s*.7 for s in range(8)]))
    M=Matrix.Translation((-1.62,.7,5.9))@Matrix.Rotation(lean,4,'Y')@Matrix.Diagonal((.72/math.sqrt(sq),.72/math.sqrt(sq),.72*sq,1));bpy.context.view_layer.update()
    for o in ob:o.matrix_world=M@o.matrix_world
    sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA';sc.render.use_border=True;sc.render.use_crop_to_border=True;sc.render.border_min_x=0;sc.render.border_max_x=.5;sc.render.border_max_y=1;sc.render.border_min_y=1-170/CH
    render(OUT+f'toy_{i}.png',round(CW*Q),round(CH*Q),S)
    for o in ob:bpy.data.objects.remove(o,do_unlink=True)
def deck(layout):
    # The player deck under your thumbs: display window on top, real keys below. 1 unit = 60 css px, 402 x 168 css.
    U=60;W,Hh=402/U,168/U;body=mat('deck',(.03,.03,.034),.42,bump=.3,scale=90,wear=.16);box(W+1,.6,Hh+.6,body,(0,.3,-.3),bev=.04);box(W+1,.03,.03,mat('st',(.7,.7,.72),.2,metal=1),(0,-.02,Hh/2-.05),bev=0)
    box(6.2,.1,.86,mat('bez',(.004,.004,.005),.15,coat=1),(0,-.02,.78),bev=.05);box(6.02,.05,.68,mat('win',(.001,.004,.004),.05,coat=1),(0,-.06,.78),bev=.03)
    X=0;geo=[]
    for n,x,w in LAY[layout]:
        cx=(x+w/2)/U-W/2;cz=(168-(78+29)-84)/U;c=(.6,.52,.36) if n not in('guess','next','nextw','clock','clockw','again') else (.6,.014,.024)
        box(w/U+.08,.1,58/U+.08,mat('well',(.003,.003,.003),.6),(cx,-.02,cz),bev=.05);box(w/U,.34,58/U,mat('kb'+n,c,.38,bump=.15,scale=60,wear=.12),(cx,-.12,cz),bev=.07,seg=5);card(w/U-.16,58/U-.16,mat('ka'+n,r=.42,img=f'k_{n}.png'),(cx,-.2925,cz))
    light('AREA',(-4,-3,4.5),(0,0,0),150,(1,.78,.5),1.6);light('AREA',(5,-2.5,1.5),(1,0,0),110,(.08,.75,1),.8,3);light('AREA',(-5,-2.2,-1),(-1,0,0),70,(1,.08,.42),.8,3);light('AREA',(0,-4,5),(0,0,.5),60,(.2,.35,1),3)
    d=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',d);bpy.context.collection.objects.link(c);d.type='ORTHO';d.sensor_fit='HORIZONTAL';d.ortho_scale=W;c.location=(0,-10,0);c.rotation_euler=(math.pi/2,0,0);sc.camera=c
    render(OUT+f'deck-{layout}.png',round(402*Q),round(168*Q),S)

# --- 2026-12-30: no hands, no creatures. The set gets thumped by someone out of shot, and really rocks.
POSE=[(-2.4,1.0),(1.3,-.55),(-.65,.32),(.25,-.14)]
TVM={'case','trim','scr','hole','cream','rec','led','n1','tapeit','tape','film'}
def tvM(i):
    a=math.radians(POSE[i][0]);p=Vector((-2.8 if a<0 else 2.8,0,0));return Matrix.Translation(p)@Matrix.Rotation(-a,4,'Y')@Matrix.Translation(-p)
def thump(i):
    shop();lights();shot();mixed(-.8,5);bpy.context.view_layer.update()
    for o in list(bpy.data.objects):
        if o.type not in('MESH','CURVE'):continue
        n=o.data.materials[0].name.split('.')[0] if o.data.materials and o.data.materials[0] else ''
        if n in TVM or n.startswith('lmixed'):
            w=o.matrix_world.copy()
            if n=='n1':q=Vector((1.68,-.1,5.7));w=Matrix.Translation(q)@Matrix.Rotation(POSE[i][1]*.35,4,'Y')@Matrix.Rotation(-abs(POSE[i][1])*.5,4,'X')@Matrix.Translation(-q)@w
            o.matrix_world=tvM(i)@w
    dm=mat('dust',(.8,.75,.65),.9);q=random.Random(3)
    for k in range(70 if i else 20):
        ball(q.uniform(.006,.018),dm,(q.uniform(-2.8,2.8),q.uniform(-.5,.6),6.0+q.uniform(0,.35)-i*q.uniform(.1,.9)),sub=1)
    sc.render.use_border=False;render(OUT+f'thump_{i}.png',round(CW*Q),round(CH*Q),S)
def trophy(i):
    shop();lights();shot();P=lambda q:cassette(q[:3],(0,0,q[3]),'blank.png');P(A_);P(B_)
    x,lean=[(3.6,.0),(2.35,.13),(1.46,-.07),(1.55,0)][i]
    marble=mat('marble',(.02,.02,.022),.12,coat=.8);t=marble.node_tree;n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=1.1;n.inputs['Detail'].default_value=14;n.inputs['Distortion'].default_value=1.1;r=t.nodes.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.505;r.color_ramp.elements[0].color=(.012,.012,.014,1);r.color_ramp.elements[1].position=.545;r.color_ramp.elements[1].color=(.012,.012,.014,1);e=r.color_ramp.elements.new(.525);e.color=(.2,.19,.18,1);c=t.nodes.new('ShaderNodeTexCoord');t.links.new(c.outputs['Object'],n.inputs['Vector']);t.links.new(n.outputs[0],r.inputs[0]);t.links.new(r.outputs[0],t.nodes['Principled BSDF'].inputs['Base Color'])
    g=mat('gilt',(.83,.53,.17),.24,metal=1,wear=.13,bump=.05,scale=40);foil=mat('foil',(.42,.02,.05),.2,metal=1,bump=.9,scale=26)
    def lathe(prof,m):
        me=bpy.data.meshes.new('l');N=64;v=[(p[0]*math.cos(2*math.pi*k/N),p[0]*math.sin(2*math.pi*k/N),p[1]) for p in prof for k in range(N)];f=[(a*N+k,a*N+(k+1)%N,(a+1)*N+(k+1)%N,(a+1)*N+k) for a in range(len(prof)-1) for k in range(N)]
        me.from_pydata(v,[],f);o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);me.materials.append(m)
        for p in me.polygons:p.use_smooth=True
        b=o.modifiers.new('b','BEVEL');b.width=.008;b.segments=2;b.limit_method='ANGLE';return o
    ob=[box(1.12,.8,.46,marble,(0,0,.23),bev=.03),card(.86,.345,mat('plq',r=.45,metal=.12,img='plaque.png'),(0,-.409,.235)),lathe([(0,.46),(.3,.46),(.3,.5),(.24,.54),(.2,.56)],g),cyl(.17,.5,foil,(0,0,.8)),lathe([(.2,1.04),(.25,1.07),(.22,1.11),(.09,1.15),(.055,1.22),(.05,1.3),(.09,1.34),(.05,1.38),(.12,1.43),(.24,1.5),(.31,1.62),(.335,1.78),(.35,1.93),(.385,1.98),(.36,1.985),(.325,1.93),(.3,1.75),(.2,1.55),(0,1.5)],g)]
    for s_ in(-1,1):ob.append(strand([(s_*.33,0,1.9),(s_*.5,0,1.95),(s_*.62,0,1.83),(s_*.55,0,1.66),(s_*.4,0,1.58),(s_*.27,0,1.56)],g,r=.03))
    M=Matrix.Translation((x,-1.95,0))@Matrix.Rotation(-.16,4,'Z')@Matrix.Translation((-.5 if lean<0 else .5,0,0))@Matrix.Rotation(lean,4,'Y')@Matrix.Translation((.5 if lean<0 else -.5,0,0))@Matrix.Scale(1.12,4);bpy.context.view_layer.update()
    for o in ob:o.matrix_world=M@o.matrix_world
    y,h=REG['mouth'];sc.render.use_border=True;sc.render.use_crop_to_border=True;sc.render.border_min_x=0;sc.render.border_max_x=1;sc.render.border_max_y=1-y/CH;sc.render.border_min_y=1-(y+h)/CH
    render(OUT+f'trophy_{i}.png',round(CW*Q),round(CH*Q),S)
LAY={'a':[('hints',14,82),('guess',106,190),('skip',306,82)],'b':[('rew',12,76),('hints',96,76),('guess',180,126),('skip',314,76)],'c':[('hints',14,82),('guess',106,282)],'d':[('rew',12,76),('hints',96,76),('guess',180,126),('back',314,76)],'e':[('rew',12,76),('hints',96,76),('guess',180,210)],
 'f':[('box',14,150),('next',176,212)],'g':[('nextw',14,374)],'h':[('box',14,150),('clock',176,212)],'i':[('clockw',14,374)],'j':[('home',14,82),('share',108,104),('again',224,164)]}
def tile():
    m=[mat(f'tl{i}',(.66,.58,.42),.5,bump=.35,scale=20+i*7,wear=.12) for i in range(4)]
    for i in range(4):box(.96,.16,1.06,m[i],((i-1.5)*1.1,0,0),(0,random.Random(i).uniform(-.012,.012),0),bev=.05,seg=4)
    box(8,.1,4,mat('cb',(.03,.075,.085),.2,coat=.6),(0,.12,0),bev=0).visible_camera=False
    light('AREA',(-3,-3,3.5),(0,0,0),165,(1,.8,.55),1.2);light('AREA',(4,-1.5,1),(0,0,0),45,(.08,.75,1),.6,2);light('AREA',(-4,-1.3,-1),(0,0,0),30,(1,.08,.42),.6,2)
    sc.render.film_transparent=True;sc.render.image_settings.color_mode='RGBA';d=bpy.data.cameras.new('c');c=bpy.data.objects.new('c',d);bpy.context.collection.objects.link(c);d.type='ORTHO';d.sensor_fit='HORIZONTAL';d.ortho_scale=4.4;c.location=(0,-10,0);c.rotation_euler=(math.pi/2,0,0);sc.camera=c
    render(OUT+'tiles.png',440,120,S*2)
# --- 2026-12-30: 8:00 AM. The neon is off and the sun comes in through the blinds.
def morning():
    shop();shot()
    for o in bpy.data.objects:
        if o.type in('MESH','CURVE') and o.data.materials and o.data.materials[0] and o.data.materials[0].name.split('.')[0] in('neon','tube','tube2'):
            b=o.data.materials[0].node_tree.nodes['Principled BSDF'];b.inputs['Emission Strength'].default_value=0;b.inputs['Base Color'].default_value=(.7,.68,.66,1)
    sun=bpy.data.lights.new('sun','SUN');sun.energy=9;sun.color=(1,.72,.38);sun.angle=.012;o=bpy.data.objects.new('sun',sun);bpy.context.collection.objects.link(o);o.rotation_euler=(Vector((-1.1,.9,-.62))).to_track_quat('-Z','Y').to_euler()
    bl=mat('blind',(.5,.42,.3),.8)
    for k in range(26):
        b=box(9,.02,.27,bl,(7.5,-7.2,.3+k*.5),(0,0,-.35),bev=0);b.visible_camera=False;b.visible_glossy=False
    light('AREA',(-6,-6,8),(0,0,3),900,(.62,.76,1),6);light('AREA',(6,-9,6),(0,0,2),700,(1,.82,.6),4).visible_glossy=False;light('AREA',(0,3,10),(0,8,4),900,(1,.86,.66),6)
    sc.world=bpy.data.worlds.new('w');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.16,.15,.15,1)
    sc.render.use_border=False;render(OUT+'morning.png',round(CW*Q),round(CH*Q),S)
NAMES=[f'idle_{i}' for i in range(4)]+[f'eat_{i}' for i in range(23)]+[f'chew_{i}' for i in range(5)]+[f'spit_{i}' for i in range(10)]+[f'gulp_{i}' for i in range(7)]
if __name__=='__main__':
    if WHAT.startswith('deck'):deck(WHAT[-1])
    elif WHAT=='tile':tile()
    elif WHAT=='morning':morning()
    elif WHAT[:5]=='thump':thump(int(WHAT[-1]))
    elif WHAT[:6]=='trophy':trophy(int(WHAT[-1]))
    elif WHAT=='rock':
        shot()
        for i in range(4):print('ROCK',[css(tvM(i)@Vector(v)) for v in((-2.175,-.13,5.37),(2.175,-.13,5.37),(2.175,-.13,2.07),(-2.175,-.13,2.07))])
        print('ROCK',[css(v) for v in((-2.175,-.13,5.37),(2.175,-.13,5.37),(2.175,-.13,2.07),(-2.175,-.13,2.07))])
    elif WHAT.startswith('arm') or WHAT.startswith('toy'):
        lights();shot()
        for i in (range(14 if WHAT[:3]=='arm' else 8) if ':' not in WHAT else map(int,WHAT.split(':')[1].split(','))):(armshot if WHAT[:3]=='arm' else toy)(i)
    elif WHAT=='geo':
        shot();g={'screen':[css((x,-.13,z)) for x,z in((-2.175,5.37),(2.175,5.37),(2.175,2.07),(-2.175,2.07))]}
        for n,q in(('a',A_),('b',B_)):
            M=Matrix.Translation(q[:3])@Matrix.Rotation(q[3],4,'Z');g[n]=[css(M@Vector(v)) for v in((-1.15,-.885,.2),(1.15,-.885,.2),(1.15,-.885,-.2),(-1.15,-.885,-.2))]
        print(json.dumps(g))
    elif WHAT=='gloss':shop(scr=None);lights();shot();sc.render.use_border=True;sc.render.use_crop_to_border=True;sc.render.border_min_x=0;sc.render.border_max_x=1;sc.render.border_max_y=1-150/CH;sc.render.border_min_y=1-430/CH;render(OUT+'gloss.png',round(CW*Q),round(CH*Q),S)
    else:
        shop();lights();shot()
        if WHAT=='plate':shoot('plate')
        else:
            for n in (NAMES if WHAT=='all' else WHAT.split(',')):shoot(n,'mouth')
    print('DONE')
