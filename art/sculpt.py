"""Model and light orthographic figurines and street objects for Hora Pico.
Run in Blender from project root, see art/README.md."""
import bpy, math, random, os, sys, bmesh
from mathutils import Vector, Matrix, Euler
from math import cos,sin,pi
from functools import lru_cache
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.render.engine='CYCLES'
s.render.threads_mode='AUTO'
s.render.film_transparent=True
s.render.resolution_percentage=100
s.render.image_settings.file_format='PNG'
s.render.image_settings.color_mode='RGBA'
s.view_settings.view_transform='Standard'
s.cycles.max_bounces=3
s.cycles.diffuse_bounces=2
s.cycles.glossy_bounces=1
s.cycles.use_denoising=False
s.cycles.use_adaptive_sampling=True
s.cycles.adaptive_threshold=.027
s.cycles.use_light_tree=False
s.world=bpy.data.worlds.new('Softbox')
s.world.use_nodes=True
s.world.node_tree.nodes.get('Background').inputs[0].default_value=(.62,.72,.86,1)
s.world.node_tree.nodes.get('Background').inputs[1].default_value=.64
def sun(src,e,color,size):
    d=bpy.data.lights.new('Light','SUN')
    d.energy=e; d.angle=size; d.color=color
    l=bpy.data.objects.new('Key',d)
    s.collection.objects.link(l)
    l.rotation_euler=Vector(src).to_track_quat('Z','Y').to_euler()
sun((-4,5,6.6),3.05,(1,.865,.7),.38)
sun((3,1,2),.44,(1,.93,.84),.7)
def render(name,cols,rows,unit,px,samples=12):
    camera=bpy.data.cameras.new('Plan')
    camera.type='ORTHO'
    camera.ortho_scale=unit*max(cols,rows)
    obj=bpy.data.objects.new('View',camera)
    s.collection.objects.link(obj)
    s.camera=obj; obj.location=((cols-1)*unit/2,-(rows-1)*unit/2,30)
    s.cycles.samples=samples
    s.render.resolution_x=cols*px; s.render.resolution_y=rows*px
    s.render.filepath=os.path.join(os.getcwd(),'art',name+'.png')
    bpy.ops.render.render(write_still=True)
def channel(x):
    c=x/255
    return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
@lru_cache(None)
def surface(h):
    m=bpy.data.materials.new(h)
    m.use_nodes=True
    b=m.node_tree.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value=tuple(channel(int(h[i:i+2],16)) for i in [0,2,4])+(1,)
    b.inputs['Specular IOR Level'].default_value=.22
    b.inputs['Roughness'].default_value=.63
    return m
@lru_cache(None)
def mesh(kind,h,params):
    bm=bmesh.new()
    if kind=='ball': bmesh.ops.create_uvsphere(bm,u_segments=28,v_segments=16,radius=1)
    if kind=='rock': bmesh.ops.create_icosphere(bm,subdivisions=params[0],radius=1)
    if kind=='box':
        x,y,z,r=params
        bmesh.ops.create_cube(bm,size=1)
        bmesh.ops.scale(bm,vec=Vector((x,y,z)),verts=list(bm.verts))
        if r: bmesh.ops.bevel(bm,geom=list(bm.edges),offset=min(r,x/2-.00001,y/2-.00001,z/2-.00001),segments=5,profile=.5,affect='EDGES')
    if kind=='tube':
        a,b,d,r,n=params
        bmesh.ops.create_cone(bm,cap_ends=True,cap_tris=False,segments=n,radius1=a,radius2=b,depth=d)
        if r: bmesh.ops.bevel(bm,geom=[e for e in bm.edges if abs(e.verts[0].co.z-e.verts[1].co.z)<.0001],offset=r,segments=4,profile=.5,affect='EDGES')
    if kind=='ring':
        radius,t=params
        for i in range(44):
            u=2*pi*i/44
            for j in range(10):
                v=2*pi*j/10
                bm.verts.new(((radius+t*cos(v))*cos(u),(radius+t*cos(v))*sin(u),t*sin(v)))
        vs=list(bm.verts)
        for i in range(44):
            for j in range(10):
                ii=(i+1)%44; jj=(j+1)%10
                bm.faces.new([vs[10*i+j],vs[10*ii+j],vs[10*ii+jj],vs[10*i+jj]])
    for f in bm.faces: f.smooth=kind in ['ball','ring'] or (kind=='tube' and params[4]>12 and len(f.verts)<5)
    m=bpy.data.meshes.new(kind); bm.to_mesh(m); bm.free()
    m.materials.append(surface(h))
    return m
def location(x,y,angle=0):
    global root
    root=Matrix.Translation((x,y,0))@Matrix.Rotation(angle,4,'Z')
location(0,0)
def shape(kind,h,p,sc=(1,1,1),rot=0,params=()):
    m=mesh(kind,h,params)
    o=bpy.data.objects.new(kind,m)
    s.collection.objects.link(o)
    r=rot if type(rot)==tuple else (0,0,rot)
    o.matrix_world=root@Matrix.LocRotScale(Vector(p),Euler(r),Vector(sc))
    return o
def ball(h,x,y,z,a,b=None,c=None,r=0):
    return shape('ball',h,(x,y,z),(a,b or a,c or a),r)
def box(h,x,y,z,w,d,t,b=.015,r=0):
    return shape('box',h,(x,y,z),rot=r,params=(w,d,t,b))
def tube(h,x,y,z,rad,height,r=.007,top=None,n=48,angle=0):
    return shape('tube',h,(x,y,z),rot=angle,params=(rad,rad if top==None else top,height,r,n))
def ring(h,x,y,z,r,t):
    return shape('ring',h,(x,y,z),params=(r,t))
def segment(h,a,b,r,stretch=1):
    d=Vector(b)-Vector(a)
    mid=(Vector(b)+Vector(a))/2
    return shape('ball',h,mid,(r,r*stretch,d.length/2+r*.67),tuple(d.to_track_quat('Z','Y').to_euler()))
def stone(h,x,y,z,rx,ry,rz,ang=0,div=2):
    return shape('rock',h,(x,y,z),(rx,ry,rz),ang,(div,))
