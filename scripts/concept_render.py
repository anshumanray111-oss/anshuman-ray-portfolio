import bpy, math, random, sys
from mathutils import Vector
from pathlib import Path

random.seed(42)
kind = sys.argv[-1]
out = Path(bpy.path.abspath('//')) if False else Path(__file__).resolve().parent.parent / 'concepts'
out.mkdir(exist_ok=True)
if (out / (kind+'.blend')).exists() or (out / (kind+'.png')).exists():
    raise RuntimeError('Concept output already exists; choose a new output name')
# Keep the background startup objects intact and exclude them from rendering.
for startup_object in list(bpy.context.scene.objects):
    startup_object.hide_render = True
    startup_object.hide_viewport = True

def material(name, color, metal=0, rough=.3, emission=0, transmission=0):
    m=bpy.data.materials.new(name); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF')
    p.inputs['Base Color'].default_value=(*color,1)
    p.inputs['Metallic'].default_value=metal
    p.inputs['Roughness'].default_value=rough
    p.inputs['Transmission Weight'].default_value=transmission
    p.inputs['Emission Color'].default_value=(*color,1)
    p.inputs['Emission Strength'].default_value=emission
    return m

def mesh(name, verts, faces, mat):
    data=bpy.data.meshes.new(name); data.from_pydata(verts,[],faces); data.update()
    obj=bpy.data.objects.new(name,data); bpy.context.collection.objects.link(obj)
    obj.data.materials.append(mat)
    for p in data.polygons: p.use_smooth=True
    return obj

def cube(name, loc, scale, mat, bevel=.04):
    bpy.ops.mesh.primitive_cube_add(location=loc)
    o=bpy.context.object; o.name=name; o.scale=scale
    bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    o.data.materials.append(mat)
    if bevel:
        b=o.modifiers.new('Machined edges','BEVEL'); b.width=bevel; b.segments=3
        o.modifiers.new('Corner normals','WEIGHTED_NORMAL')
    return o

def cable(points, mat, radius=.012):
    c=bpy.data.curves.new('Tension cable','CURVE'); c.dimensions='3D'; c.bevel_depth=radius; c.resolution_u=16
    s=c.splines.new('BEZIER'); s.bezier_points.add(len(points)-1)
    for p, co in zip(s.bezier_points,points):
        p.co=co; p.handle_left_type='AUTO'; p.handle_right_type='AUTO'
    o=bpy.data.objects.new('Cable',c); bpy.context.collection.objects.link(o); c.materials.append(mat)

def area(loc, target, color, power, size):
    bpy.ops.object.light_add(type='AREA',location=loc)
    l=bpy.context.object; l.data.energy=power; l.data.color=color; l.data.shape='DISK'; l.data.size=size
    l.rotation_euler=(Vector(target)-l.location).to_track_quat('-Z','Y').to_euler()

def camera(loc, target, lens):
    bpy.ops.object.camera_add(location=loc)
    o=bpy.context.object; o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
    o.data.lens=lens; bpy.context.scene.camera=o

water=material('Rippling obsidian water',(.025,.045,.07),.78,.14)
nodes=water.node_tree.nodes; links=water.node_tree.links
noise=nodes.new('ShaderNodeTexNoise'); noise.inputs['Scale'].default_value=5; noise.inputs['Detail'].default_value=3
bump=nodes.new('ShaderNodeBump'); bump.inputs['Strength'].default_value=.23; bump.inputs['Distance'].default_value=.09
links.new(noise.outputs['Fac'],bump.inputs['Height']); links.new(bump.outputs['Normal'],nodes.get('Principled BSDF').inputs['Normal'])
metal=material('Iridescent nickel',(.46,.5,.62),.88,.2)
metal.node_tree.nodes.get('Principled BSDF').inputs['Coat Weight'].default_value=.4
dark=material('Graphite architecture',(.035,.045,.065),.65,.27)
wire=material('Fine silver cable',(.24,.32,.4),.8,.23)
cyan=material('Ice light',(.08,.65,1),.1,.28,3)
violet=material('Violet light',(.46,.13,.9),.1,.28,2.5)
pink=material('Rose light',(.95,.16,.47),.1,.28,2)
silver=material('Silver stone',(.39,.45,.52),.7,.25)
glass=material('Tinted glass',(.16,.3,.4),.18,.17,0,.72)
cube('Water court', (0,0,-.15),(22,22,.14),water)

if kind=='entrance':
    # Folded, irregular metal ribbons suspended over an open water court.
    for layer in range(5):
        verts=[]; faces=[]; n=100; m=9
        for i in range(n):
            t=i/n*math.tau
            for j in range(m):
                u=(j/(m-1)-.5)*1.12
                radius=1.25+.21*math.sin(3*t+layer*.8)+u*.75
                verts.append((2.4+radius*math.cos(t), .5+radius*.72*math.sin(t), 1.1+layer*.87+.28*math.sin(2*t+layer*.6)+u*.58*math.cos(t)))
        for i in range(n):
            for j in range(m-1):
                a=i*m+j; b=((i+1)%n)*m+j; faces.append((a,b,b+1,a+1))
        o=mesh('Folded nickel lamina',verts,faces,metal)
        sol=o.modifiers.new('Sheet thickness','SOLIDIFY'); sol.thickness=.055
    for k in range(18):
        t=k*math.tau/18
        cable([(2.4+2.9*math.cos(t),.5+2*math.sin(t),7.6),(2.4+1.9*math.cos(t),.5+1.3*math.sin(t),5.2),(2.4+1.1*math.cos(t),.5+.8*math.sin(t),4.4)],wire,.009)
    for x in [-8,-4,0,4,8]:
        cube('Distant architectural pier',(x,7,2.1),(.4,.55,2.2),dark)
        cube('Pier light reveal',(x,6.43,2.2),(.025,.018,1.9),violet,.01)
    cube('Overhead canopy',(0,7,4.5),(10,1.2,.25),dark)
    panel=cube('Floating glass',(-3.7,1.2,2.3),(1.9,.055,1.18),glass,.15); panel.rotation_euler[2]=-.18
    area((-3,-4,6),(2,0,3),(.27,.55,1),1800,5)
    area((4,3,6),(2,0,3),(1,.18,.5),2200,4)
    area((0,5,3),(1,0,2),(.3,.16,1),1300,3)
    camera((.1,-12,5),(0,0,2.5),37)
    # Dense, spatially clustered dust as a single mesh of tiny octahedra.
    v=[]; f=[]; indices=[]
    for k in range(8500):
        t=random.random()*math.tau; z=random.gauss(3.2,1.2)
        r=2.15+random.gauss(0,.34)+.24*math.sin(t*4+z)
        x=2.4+r*math.cos(t); y=.5+r*.75*math.sin(t)
        s=random.uniform(.006,.024); n=len(v)
        v.extend([(x+s,y,z),(x-s,y,z),(x,y+s,z),(x,y-s,z),(x,y,z+s),(x,y,z-s)])
        f.extend([(n,n+2,n+4),(n+2,n+1,n+4),(n+1,n+3,n+4),(n+3,n,n+4),(n+2,n,n+5),(n+1,n+2,n+5),(n+3,n+1,n+5),(n,n+3,n+5)])
        indices.extend([random.randrange(3)]*8)
    o=mesh('Suspended luminous dust',v,f,cyan); o.data.materials.append(violet); o.data.materials.append(pink)
    for p,i in zip(o.data.polygons,indices): p.material_index=i
else:
    # Empty forest court for later authorized Kakashi artwork.
    for x in [-7,-4,3,6]:
        cube('Silver monolith',(x,4,2),( .45,.7,2.2),silver,.12)
        cube('Inset blue light',(x,3.27,2),(.035,.025,1.85),cyan,.01)
    cube('Silver lintel',(0,4,4.2),(8,.85,.23),silver)
    for k in range(85):
        x=random.uniform(-13,13); y=random.uniform(5,17); h=random.uniform(4,11)
        bpy.ops.mesh.primitive_cone_add(vertices=9,radius1=random.uniform(.1,.3),radius2=.06,depth=h,location=(x,y,h/2))
        bpy.context.object.data.materials.append(dark)
    for i in range(4):
        pts=[(-7+j*1.3,2+i*.08,2.8+.22*j+random.uniform(-.4,.4)) for j in range(7)]
        cable(pts,cyan,.013)
    area((-4,-3,5),(0,2,2),(.22,.6,1),2000,5)
    area((5,3,6),(0,2,1),(.5,.25,1),1800,4)
    camera((0,-12,4.6),(0,1,2.3),38)

scene=bpy.context.scene
scene.render.engine='CYCLES'; scene.cycles.samples=24
scene.cycles.use_denoising=True
scene.world.color=(.035,.035,.035)
scene.render.resolution_x=1280; scene.render.resolution_y=720; scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX'
scene.render.image_settings.file_format='PNG'; scene.render.filepath=str(out / (kind+'.png'))
bpy.ops.wm.save_as_mainfile(filepath=str(out / (kind+'.blend')))
bpy.ops.render.render(write_still=True)
