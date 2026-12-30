import bpy,math,random
from mathutils import Vector
D='/home/claude/film/'
def new():
    bpy.ops.wm.read_factory_settings(use_empty=True);return bpy.context.scene
def mat(n,c=(.5,.5,.5),r=.4,metal=0,bump=0,scale=30,coat=0,sss=0,trans=0,emit=None,es=1,img=None,wear=0,ior=1.45):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;b=t.nodes['Principled BSDF'];L=t.links
    b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=r;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.12;b.inputs['Transmission Weight'].default_value=trans;b.inputs['IOR'].default_value=ior
    if sss:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.3,.2,.1);b.inputs['Subsurface Scale'].default_value=.3
    if img:
        i=t.nodes.new('ShaderNodeTexImage');i.image=bpy.data.images.load(D+img,check_existing=True);i.extension='EXTEND'
        if emit:b.inputs['Base Color'].default_value=(0,0,0,1);L.new(i.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=es
        else:L.new(i.outputs[0],b.inputs['Base Color'])
    elif emit:b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=es
    co=t.nodes.new('ShaderNodeTexCoord')
    if bump:
        n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=scale;n.inputs['Detail'].default_value=6;u=t.nodes.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.02;L.new(co.outputs['Object'],n.inputs['Vector']);L.new(n.outputs[0],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal'])
    if wear: # smudges and grime in the shine
        n=t.nodes.new('ShaderNodeTexNoise');n.inputs['Scale'].default_value=2.2;n.inputs['Detail'].default_value=9;n.inputs['Roughness'].default_value=.7;q=t.nodes.new('ShaderNodeMapRange');q.inputs['From Min'].default_value=.35;q.inputs['From Max'].default_value=.68;q.inputs['To Min'].default_value=max(.05,r-wear);q.inputs['To Max'].default_value=min(1,r+wear);L.new(co.outputs['Object'],n.inputs['Vector']);L.new(n.outputs[0],q.inputs['Value']);L.new(q.outputs[0],b.inputs['Roughness'])
    return m
def put(o,m,loc=(0,0,0),rot=(0,0,0)):
    o.location=loc;o.rotation_euler=rot
    if m:o.data.materials.append(m)
    return o
def box(sx,sy,sz,m,loc=(0,0,0),rot=(0,0,0),bev=.05,seg=4):
    bpy.ops.mesh.primitive_cube_add(size=1);o=bpy.context.object;o.scale=(sx,sy,sz);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;bpy.ops.object.shade_smooth()
    return put(o,m,loc,rot)
def cyl(r,h,m,loc=(0,0,0),rot=(0,0,0),r2=None,bev=0,v=64,caps='NGON'):
    bpy.ops.mesh.primitive_cone_add(vertices=v,radius1=r,radius2=r if r2 is None else r2,depth=h,end_fill_type=caps);o=bpy.context.object
    for p in o.data.polygons:p.use_smooth=len(p.vertices)==4
    if bev:b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3
    return put(o,m,loc,rot)
def ball(r,m,loc=(0,0,0),s=(1,1,1),sub=4):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub,radius=r);o=bpy.context.object;o.scale=s;bpy.ops.object.shade_smooth();return put(o,m,loc)
def tor(R,r,m,loc=(0,0,0),rot=(0,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,major_segments=64,minor_segments=16);bpy.ops.object.shade_smooth();return put(bpy.context.object,m,loc,rot)
def card(w,h,m,loc=(0,0,0),rot=(math.pi/2,0,0),curl=0):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=24,y_subdivisions=24,size=1);o=bpy.context.object
    for v in o.data.vertices:
        x,y=v.co.x,v.co.y;v.co=(x*w,y*h,curl*max(0,(.1-y))**2.2*(1+x))
    bpy.ops.object.shade_smooth();return put(o,m,loc,rot)
def glass(w,h,bulge,m,loc):
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=48,y_subdivisions=48,size=1);o=bpy.context.object
    for v in o.data.vertices:
        x,y=v.co.x*2,v.co.y*2;k=1-.035*(x*x*y*y);v.co=(x*w/2*(1-.03*y*y),y*h/2*(1-.03*x*x),bulge*(1-.5*x*x-.5*y*y))
    bpy.ops.object.shade_smooth();return put(o,m,loc,(math.pi/2,0,0))
def strand(pts,m,w=None,r=None,radii=None,tilt=None,res=12):
    c=bpy.data.curves.new('s','CURVE');c.dimensions='3D';c.resolution_u=res;s=c.splines.new('NURBS');s.points.add(len(pts)-1);s.use_endpoint_u=True;s.order_u=4
    for i,p in enumerate(pts):
        s.points[i].co=(*p,1)
        if radii:s.points[i].radius=radii[i]
        if tilt:s.points[i].tilt=tilt[i]
    if w:c.extrude=w
    if r:c.bevel_depth=r;c.bevel_resolution=8
    c.use_fill_caps=True;s.use_smooth=True;o=bpy.data.objects.new('s',c);bpy.context.collection.objects.link(o);return put(o,m)
def light(kind,loc,to,e,c,size=1,sy=None):
    d=bpy.data.lights.new('l',kind);d.energy=e;d.color=c
    if kind=='AREA':
        d.size=size
        if sy:d.shape='RECTANGLE';d.size_y=sy
    o=bpy.data.objects.new('l',d);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def camera(loc,to,lens,focus,f=2.2):
    d=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',d);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();d.lens=lens;d.sensor_fit='VERTICAL';d.sensor_height=36;d.dof.use_dof=True;d.dof.focus_distance=focus;d.dof.aperture_fstop=f;bpy.context.scene.camera=o;return o
def shelves(y,x0=-9,x1=9,z0=-1,rows=5,gap=2.35,seed=1):
    r=random.Random(seed);wood=mat('wood',(.055,.03,.028),.45,bump=.15,scale=8);sp=[mat(f'sp{i}',r=.32,img=f'sp{i}.png',coat=.3) for i in range(4)]
    for k in range(rows):
        z=z0+k*gap;box(x1-x0,1.6,.12,wood,((x0+x1)/2,y+.4,z),bev=.02);x=x0
        while x<x1:
            for i in range(4):
                if x>=x1:break
                o=card(4.4,1.9,sp[r.randrange(4)],(x+2.2,y-.2+r.uniform(-.06,.06),z+1.02));x+=4.42
        box(x1-x0,.04,.2,wood,((x0+x1)/2,y-.42,z),bev=.01)
def render(path,w,h,samples=96,look='AgX - Medium High Contrast',exposure=0):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=samples;s.cycles.use_adaptive_sampling=True;s.cycles.adaptive_threshold=.03;s.cycles.use_denoising=True;s.cycles.denoiser='OPENIMAGEDENOISE';s.cycles.max_bounces=8;s.cycles.sample_clamp_indirect=4;s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='AgX';s.view_settings.look=look;s.view_settings.exposure=exposure
    if not s.world:s.world=bpy.data.worlds.new('w');s.world.use_nodes=True;s.world.node_tree.nodes['Background'].inputs[0].default_value=(.012,.01,.03,1)
    s.render.filepath=path;bpy.ops.render.render(write_still=True)
def corn(m,hull,seed):
    # One popped kernel: blown-out lobes welded together, with the brown hull still showing.
    r=random.Random(seed);obs=[]
    for i in range(r.randint(6,8)):
        a=i*2.4;e=r.uniform(-.7,1);q=.27;obs.append(ball(r.uniform(.17,.27),None,(q*math.cos(a)*math.sqrt(max(.1,1-e*e)),q*math.sin(a)*math.sqrt(max(.1,1-e*e)),q*e),(1,r.uniform(.75,1.1),r.uniform(.8,1.1)),3))
    for o in obs:o.select_set(True)
    bpy.context.view_layer.objects.active=obs[0];bpy.ops.object.join();o=bpy.context.object;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
    k=o.modifiers.new('r','REMESH');k.mode='VOXEL';k.voxel_size=.022;k.use_smooth_shade=True;t=bpy.data.textures.new('t','CLOUDS');t.noise_scale=.13;d=o.modifiers.new('d','DISPLACE');d.texture=t;d.strength=.09;d.mid_level=.5;q=o.modifiers.new('s','SMOOTH');q.iterations=2
    bpy.ops.object.convert(target='MESH');o=bpy.context.object;o.data.materials.clear();o.data.materials.append(m);o.data.materials.append(hull)
    for p in o.data.polygons:
        p.use_smooth=True;c=p.center
        if c.length<.22+.05*math.sin(c.x*30):p.material_index=1
    o.location=(0,0,-99);o.hide_render=True;return o
def inst(src,loc,rot,s=1):
    o=bpy.data.objects.new('i',src.data);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;o.scale=(s,)*3;return o
