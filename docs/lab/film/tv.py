# Footage for the TV, made the way 1991 made it: chrome letters and a turntable.
import sys;sys.path.insert(0,'/home/claude/film')
from kit import *
W=sys.argv[1];A=int(sys.argv[2]);B=int(sys.argv[3]);SM=int(sys.argv[4]);O='/home/claude/film/clips/';new();sc=bpy.context.scene;N=44
def grad(name,stops):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;t.nodes.clear();o=t.nodes.new('ShaderNodeOutputMaterial');e=t.nodes.new('ShaderNodeEmission');r=t.nodes.new('ShaderNodeValToRGB');c=t.nodes.new('ShaderNodeTexCoord');x=t.nodes.new('ShaderNodeSeparateXYZ')
    r.color_ramp.elements[0].position,r.color_ramp.elements[0].color=stops[0][0],(*stops[0][1],1);r.color_ramp.elements[1].position,r.color_ramp.elements[1].color=stops[-1][0],(*stops[-1][1],1)
    for p,q in stops[1:-1]:k=r.color_ramp.elements.new(p);k.color=(*q,1)
    t.links.new(c.outputs['UV'],x.inputs[0]);t.links.new(x.outputs[1],r.inputs[0]);t.links.new(r.outputs[0],e.inputs[0]);t.links.new(e.outputs[0],o.inputs[0]);return m
def text(s,size,m,ext=.18,bev=.035,sh=0):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.size=size;c.extrude=ext;c.bevel_depth=bev;c.bevel_resolution=3;c.align_x='CENTER';c.align_y='CENTER';c.shear=sh;c.font=bpy.data.fonts.load('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf',check_existing=True);o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);c.materials.append(m);return o
def out(f,exp=0):
    sc.render.film_transparent=False;render(O+f'{W}_{f:03d}.png',480,360,SM,look='AgX - Medium High Contrast',exposure=exp)
sm=lambda x:max(0,min(1,x))**2*(3-2*max(0,min(1,x)))
if W=='ident':
    bg=card(60,34,grad('bg',[(0,(.0,.0,.02)),(.42,(.02,.01,.16)),(.5,(.9,.18,.25)),(.56,(.28,.04,.34)),(1,(.005,.005,.06))]),(0,26,2));
    ch=mat('chrome',(.75,.78,.85),.07,metal=1);go=mat('goldc',(.95,.6,.16),.1,metal=1)
    grid=mat('gridm',emit=(.12,.3,1),es=1.1)
    for i in range(-16,17):box(.035,44,.02,grid,(i*1.6,10,-3),bev=0)
    gy=[box(60,.035,.02,grid,(0,k*1.6-8,-3),bev=0) for k in range(22)];box(80,60,.02,mat('floor',(.004,.004,.02),.08,coat=1),(0,14,-3.05),bev=0)
    n=text('37',5.6,ch,.5,.07,.12);n.rotation_euler=(math.pi/2,0,0);t=text('PLOTMIX TELEVISION',.98,go,.1,.02,.12);t.rotation_euler=(math.pi/2,0,0)
    rf=card(90,50,grad('refl',[(0,(.10,.03,.01)),(.40,(.55,.2,.05)),(.485,(1.5,1.25,.9)),(.5,(.01,.01,.05)),(.56,(.05,.12,.6)),(1,(.9,1.1,1.6))]),(0,-34,1));rf.visible_camera=False;rf.rotation_euler=(math.pi/2,0,math.pi)
    ring=tor(3.9,.09,go,(0,1.2,.6));ls=[light('AREA',(-6,-6,7),(0,0,0),1500,(1,.9,.8),3),light('AREA',(7,-4,2),(0,0,0),900,(.3,.6,1),2,6),light('AREA',(0,-3,-2.5),(0,0,1),260,(1,.25,.5),4)];sw=light('AREA',(-9,-5,2),(0,0,.5),1600,(1,1,1),.7,7)
    camera((0,-15,.6),(0,0,.2),42,15,8)
    for f in range(A,B):
        u=f/N;k=sm(u/.55);n.location=(0,-26*(1-k)**2+0,.75+2*(1-k));n.rotation_euler=(math.pi/2,0,(1-k)*-4.2);k2=sm((u-.4)/.28);t.location=(14*(1-k2),-1.8,-1.75);ring.rotation_euler=(math.pi/2+.25*math.sin(u*3),0,0);ring.scale=(.2+.8*k,)*3
        for i,g in enumerate(gy):g.location.y=(i*1.6-8-(u*13)%1.6)
        sw.location.x=-14+30*sm((u-.5)/.5);out(f,.2)
if W=='shop':
    vel=mat('velvet',(.012,.02,.11),.9);vel.node_tree.nodes['Principled BSDF'].inputs['Sheen Weight'].default_value=1;vel.node_tree.nodes['Principled BSDF'].inputs['Sheen Tint'].default_value=(.3,.45,1,1)
    card(40,24,grad('b2',[(0,(.01,.02,.12)),(.5,(.05,.12,.45)),(1,(.01,.015,.09))]),(0,14,3));cyl(3.3,.5,mat('acry',(.03,.03,.04),.1,coat=1),(0,0,-.25),bev=.05,v=128);piv=bpy.data.objects.new('p',None);bpy.context.collection.objects.link(piv)
    # velvet bust: a slanted padded cone, like every jeweller's window
    b=cyl(1.55,3.1,vel,(0,.25,1.5),(-.18,0,0),r2=.62,bev=.12,v=96);b.scale=(1,.55,1);nk=cyl(.6,.8,vel,(0,.0,3.2),(-.1,0,0),r2=.55,bev=.1);nk.scale=(1,.75,1);g=mat('au',(.98,.62,.14),.13,metal=1);L=[]
    M=62
    for i in range(M):
        a=2*math.pi*i/M;x=1.02*math.sin(a);dz=-1.05*math.cos(a);z=2.02+dz*(1.0 if dz<0 else .95);fr=.55*(1-(z-.2)/3.6*.62);y=.02-.86*fr*1.55*math.sqrt(max(0,1-(x/1.5)**2))+(.34*(z-1.0)*.35)
        if z>2.75:y+=.9*(z-2.75)
        r=tor(.082,.026,g,(x,y-.05,z),(0,0,0));r.scale=(1.35,.9,1);r.rotation_euler=(math.pi/2+(math.pi/2 if i%2 else 0)*.8,a+math.pi/2 if False else -a,0);L.append(r)
    med=cyl(.36,.07,g,(0,-.93,.74),(math.pi/2-.18,0,0),bev=.015);tx=text('#1',.36,mat('au2',(1,.7,.25),.2,metal=1),.03,.008);tx.location=(0,-.985,.74);tx.rotation_euler=(math.pi/2-.18,0,0)
    for o in [b,nk,med,tx]+L:
        w=o.matrix_world.copy();o.parent=piv
    light('AREA',(-4,-6,7),(0,0,1.5),650,(1,.93,.82),.6);light('AREA',(5,-5,4),(0,0,1.5),420,(1,.95,.9),.4);light('AREA',(0,5,7),(0,0,2),500,(.5,.7,1),2);light('AREA',(0,-8,1),(0,0,1),60,(1,.8,.6),3)
    camera((0,-10.5,2.4),(0,0,1.62),62,10,5)
    for f in range(A,B):piv.rotation_euler=(0,0,-.62+1.24*f/N);out(f,.1)
print('DONE')
