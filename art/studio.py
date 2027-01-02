import bpy,bmesh,os,math,random
from math import pi,cos,sin
from mathutils import Matrix,Vector,Euler
from functools import lru_cache
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.cycles.max_bounces=3
s.cycles.glossy_bounces=1
s.cycles.diffuse_bounces=2
s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_threshold=.028
s.cycles.use_denoising=False
s.render.film_transparent=True
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='Standard'
s.world=bpy.data.worlds.new('Shop')
s.world.use_nodes=True
bg=s.world.node_tree.nodes.get('Background')
bg.inputs[0].default_value=(.65,.75,.89,1);bg.inputs[1].default_value=.6
def sun(vec,energy,col,ang):
    d=bpy.data.lights.new('Softbox','SUN')
    d.energy=energy;d.color=col;d.angle=ang
    o=bpy.data.objects.new('Light',d);s.collection.objects.link(o)
    o.rotation_euler=Vector(vec).to_track_quat('Z','Y').to_euler()
sun((-4,4,6.7),3.22,(1,.905,.796),.41)
sun((3,1,2),.54,(.77,.91,1),.56)
def render(name,cols,rows,dim,size,ns=26):
    cam=bpy.data.cameras.new('Top')
    cam.type='ORTHO';cam.ortho_scale=max(cols,rows)*dim
    obj=bpy.data.objects.new('Camera',cam);s.collection.objects.link(obj)
    obj.location=((cols-1)*dim/2,-(rows-1)*dim/2,45);s.camera=obj
    s.cycles.samples=ns
    s.render.resolution_x=size*cols;s.render.resolution_y=size*rows
    s.render.filepath=os.path.join(os.getcwd(),'art',name+'.png')
    bpy.ops.render.render(write_still=True)
def channel(x):
    x=x/255
    return x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4
@lru_cache(None)
def material(h):
    m=bpy.data.materials.new(h);m.use_nodes=True
    sh=m.node_tree.nodes.get('Principled BSDF')
    sh.inputs['Base Color'].default_value=tuple(channel(int(h[i:i+2],16)) for i in (0,2,4))+(1,)
    sh.inputs['Roughness'].default_value=.32 if len(h)>6 else .47
    sh.inputs['Specular IOR Level'].default_value=.26
    return m
@lru_cache(None)
def mesh(kind,h,dim):
    bm=bmesh.new()
    if kind=='box':
        w,d,t,b=dim
        bmesh.ops.create_cube(bm,size=1)
        bmesh.ops.scale(bm,vec=Vector((w,d,t)),verts=list(bm.verts))
        if b:bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(b,min(w,d,t)*.499),segments=4,affect='EDGES',profile=.5)
    if kind=='ball':bmesh.ops.create_uvsphere(bm,u_segments=24,v_segments=14,radius=1)
    if kind=='ice':bmesh.ops.create_icosphere(bm,subdivisions=3,radius=1)
    if kind=='can':
        a,b,d,n,r=dim
        bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=n,radius1=a,radius2=b,depth=d)
        if r:bmesh.ops.bevel(bm,geom=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<.0001],offset=r,segments=3,profile=.5,affect='EDGES')
    for f in bm.faces:f.smooth=kind=='ball' or (kind=='can' and dim[3]>12 and len(f.verts)<6)
    m=bpy.data.meshes.new(kind);bm.to_mesh(m);bm.free();m.materials.append(material(h));return m
def at(i=0,rot=0,scale=1):
    global root
    root=Matrix.Translation((D*(i%4),-D*(i//4),0))@Matrix.Rotation(rot,4,'Z')@Matrix.Scale(scale,4)
def place(m,x,y,z,r,sc=(1,1,1)):
    o=bpy.data.objects.new('Form',m);s.collection.objects.link(o)
    o.matrix_world=root@Matrix.LocRotScale(Vector((x,y,z)),Euler(r if isinstance(r,tuple) else (0,0,r)),Vector(sc))
    return o
def ball(h,x,y,z,a,b=None,c=None,r=0):return place(mesh('ball',h,()),x,y,z,r,(a,b or a,c or a))
def box(h,x,y,z,w,d,t,b=.04,r=0):return place(mesh('box',h,(w,d,t,b)),x,y,z,r)
def can(h,x,y,z,rad,d,top=None,n=36,r=.012,rot=0):return place(mesh('can',h,(rad,top if top!=None else rad,d,n,r)),x,y,z,rot)
def bar(h,p,q,rad):
    a,b=Vector(p),Vector(q)
    v=b-a
    can(h,*((a+b)/2),rad,v.length+rad*.5,r=min(.02,rad*.45),rot=tuple(v.to_track_quat('Z','Y').to_euler()))
def letters(txt,h,x,y,z,sz):
    d=bpy.data.curves.new('Type','FONT');d.body=txt;d.align_x='CENTER';d.align_y='CENTER';d.font=face()
    d.size=sz;d.extrude=.006;d.materials.append(material(h));place(d,x,y,z,0)
@lru_cache(None)
def face():return bpy.data.fonts.load('/usr/share/fonts/truetype/artifacts/poppins/Poppins_700Bold.ttf')
def poly(h,points,z,d):
    n=len(points);m=bpy.data.meshes.new('Form')
    vertices=[(x,y,b) for b in (z,z+d) for x,y in points]
    faces=[tuple(reversed(range(n))),tuple(range(n,n*2))]
    for i in range(n):
        j=(i+1)%n
        faces.append((i,j,j+n,i+n))
    m.from_pydata(vertices,[],faces);m.materials.append(material(h));return place(m,0,0,0,0)
D=5
