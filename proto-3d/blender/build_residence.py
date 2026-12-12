"""OLD NEWS / Plan B visual test. Run in Blender 4.x or 5.x.
Coordinates in helper functions match existing Three.js prototype (x, height, z).
Exports a self-contained GLB with the required independently addressable nodes.
Run: blender -b --python build_residence.py -- /absolute/path/proto-3d/assets
WARNING: creates a NEW scene; use a fresh Blender file.
"""
import bpy, math, random, sys, os
from mathutils import Vector
from math import sin, cos, pi
from pathlib import Path
random.seed(13)
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
out = Path(args[0]).expanduser() if args else Path.home()/'Downloads'/'OLD-NEWS-Blender-Test'
out.mkdir(parents=True, exist_ok=True)
bpy.ops.object.select_all(action='SELECT'); bpy.ops.object.delete(use_global=False)
# Material values are linear-light; diffuse colors and PBR roughness export to GLB.
def mat(name,c,rough=.7,metal=0,alpha=1,emission=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; m.diffuse_color=(*c,alpha)
    b=m.node_tree.nodes.get('Principled BSDF'); b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Alpha'].default_value=alpha
    if emission:
        ec='Emission Color' if 'Emission Color' in b.inputs else 'Emission'   # 4.x / 3.x socket name
        b.inputs[ec].default_value=(*c,1); b.inputs['Emission Strength'].default_value=emission
    if alpha<1:
        # BLENDED (not DITHERED) so the glTF exporter writes alphaMode BLEND for glass
        if hasattr(m,'surface_render_method'): m.surface_render_method='BLENDED'
        if hasattr(m,'blend_method'):
            try: m.blend_method='BLEND'
            except Exception: pass
    return m
M={
 'concrete':mat('Warm mineral concrete',(.44,.425,.39),.88), 'edge':mat('Honed concrete edge',(.58,.56,.51),.76),
 'plaster':mat('Ivory plaster',(.72,.69,.62),.85), 'stone':mat('Light limestone',(.47,.45,.40),.82),
 'oak':mat('Natural oak',(.40,.24,.12),.64), 'oaklight':mat('Pale oak',(.62,.43,.25),.7), 'walnut':mat('Dark timber',(.19,.115,.065),.75),
 'metal':mat('Anodized bronze grey',(.19,.20,.19),.36,.65), 'steel':mat('Brushed steel',(.53,.55,.55),.4,.75),
 'glass':mat('Clear glass',(.50,.68,.72),.16,.05,.19), 'sage':mat('Sage upholstery',(.24,.32,.24),.92),
 'linen':mat('Natural linen',(.65,.57,.43),.94), 'blue':mat('Dusty blue',(.17,.26,.31),.84), 'clay':mat('Muted terracotta',(.44,.20,.13),.8),
 'cream':mat('Porcelain',(.83,.80,.73),.36), 'black':mat('Charcoal',(.035,.043,.045),.8), 'green':mat('Groundcover',(.15,.24,.10),.95),
 'leaf':mat('Leaf green',(.20,.29,.12),.92), 'pink':mat('Muted blossom',(.63,.38,.42),.9),
 'light':mat('Warm light diffuser',(.95,.65,.32),.55,0,1,1.3), 'skin':mat('Warm skin tone',(.52,.32,.19),.85), 'greyhair':mat('Silver hair',(.53,.52,.48),.9)}
# Generate modest tileable image textures. Image maps export; Blender procedural shaders alone do not.
try:
    import numpy as np
    rng=np.random.default_rng(12); N=256
    def texture(key, base, wood=False):
        yy,xx=np.mgrid[0:N,0:N]; n=rng.normal(0,1,(N,N)); broad=np.sin(xx*.11+np.sin(yy*.035)*2)*.025+np.sin(yy*.12+xx*.05)*.018
        v=(.028*n+broad) if not wood else (.032*n+.05*np.sin(xx*.40+np.sin(yy*.025)*1.4)+.035*np.sin(xx*.13+np.sin(yy*.04)))
        # set data in linear RGB; Blender exports sRGB for base color textures
        rgb=np.clip(np.array(base)[None,None,:]*(1+v[:,:,None]*2.5),0,1); rgba=np.concatenate([rgb,np.ones((N,N,1))],2).astype('float32')
        im=bpy.data.images.new('ON_'+key, width=N,height=N,alpha=False); im.pixels.foreach_set(rgba.ravel()); im.update(); im.pack()
        nodes=M[key].node_tree.nodes; t=nodes.new('ShaderNodeTexImage'); t.image=im; M[key].node_tree.links.new(t.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
    texture('concrete',(.44,.425,.39)); texture('oak',(.40,.24,.12),True); texture('oaklight',(.62,.43,.25),True)
except Exception as e: print('Optional texture generation skipped:',e)

def empty(name,parent=None):
    o=bpy.data.objects.new(name,None); bpy.context.collection.objects.link(o); o.parent=parent; return o
root=empty('IntegratedResidence')
keys='Roof FrontFacade SideFacade StructuralFrame PrivateApartments IntegratedCare SharedAmenities GlobalKitchen MarketAndPharmacy Elevator RooftopGarden'.split()
G={k:empty(k,root) for k in keys}
# Geometry batches per component/material, reducing draw calls. Coordinates are world-space.
batches={}
def add(parent,material,verts,faces):
    a,b=batches.setdefault((parent.name,material),([],[])); offset=len(a); a.extend(verts); b.extend(tuple(i+offset for i in f) for f in faces)
def box(p,m,x,y,z,w,h,d,ang=0):
    # centered x,z; y is bottom; dimensions in metres
    vs=[]
    for a,b,c in [(-1,-1,-1),(1,-1,-1),(1,-1,1),(-1,-1,1),(-1,1,-1),(1,1,-1),(1,1,1),(-1,1,1)]:
        dx=a*w/2; dz=c*d/2; vs.append((x+dx*cos(ang)-dz*sin(ang),y+(b+1)*h/2,z+dx*sin(ang)+dz*cos(ang)))
    add(p,m,vs,[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)])
def poly(p,m,pts,y,h):
    n=len(pts); vs=[(x,y,z) for x,z in pts]+[(x,y+h,z) for x,z in pts]
    add(p,m,vs,[tuple(range(n)),tuple(range(2*n-1,n-1,-1))]+[(i,i+n,(i+1)%n+n,(i+1)%n) for i in range(n)])
def disc(p,m,x,y,z,r,h,n=32): poly(p,m,[(x+r*cos(i*2*pi/n),z+r*sin(i*2*pi/n)) for i in range(n)],y,h)
def slab(p,m,x0,x1,z0,z1,y,h,r=1.5):
    r=min(r,(x1-x0)/2,(z1-z0)/2); pts=[]
    for x,z,start in [(x1-r,z1-r,0),(x0+r,z1-r,90),(x0+r,z0+r,180),(x1-r,z0+r,270)]:
        pts.extend((x+r*cos(math.radians(start+k*90/12)),z+r*sin(math.radians(start+k*90/12))) for k in range(13))
    poly(p,m,pts,y,h)
def beam(p,m,x1,z1,x2,z2,y,h,t):
    box(p,m,(x1+x2)/2,y,(z1+z2)/2,math.hypot(x2-x1,z2-z1),h,t,math.atan2(z2-z1,x2-x1))
def chair(p,x,y,z,a=0,m='oaklight'):
    def q(dx,dz): return x+dx*cos(a)-dz*sin(a),z+dx*sin(a)+dz*cos(a)
    box(p,m,x,y+.43,z,.46,.055,.46,a); xx,zz=q(0,-.21);box(p,m,xx,y+.48,zz,.46,.40,.05,a)
    for dx in [-.17,.17]:
        for dz in [-.17,.17]:
            xx,zz=q(dx,dz);box(p,'oak',xx,y,zz,.045,.43,.045,a)
def table(p,x,y,z,w,d):
    box(p,'oaklight',x,y+.71,z,w,.055,d)
    for dx in [-w/2+.12,w/2-.12]:
        for dz in [-d/2+.10,d/2-.10]: box(p,'oak',x+dx,y,z+dz,.065,.71,.065)
def sofa(p,x,y,z,w=2.1,m='sage'):
    box(p,m,x,y+.13,z,w,.32,.85);box(p,m,x,y+.40,z-.34,w,.47,.18)
    for dx in [-w/2+.09,w/2-.09]: box(p,m,x+dx,y+.40,z,.18,.24,.85)
    for dx in [-w/2+.15,w/2-.15]: box(p,'walnut',x+dx,y,z,.09,.14,.62)
def bed(p,x,y,z,m='linen'):
    box(p,'oak',x,y,z,1.55,.28,2.1); box(p,'cream',x,y+.28,z,1.5,.22,2.04);box(p,m,x,y+.49,z+.27,1.49,.10,1.45);box(p,'cream',x,y+.50,z-.72,1.05,.12,.38);box(p,'oak',x,y,z-1.06,1.6,.91,.12)
def shelf(p,x,y,z,w=2.2,h=2.0):
    box(p,'oak',x-w/2,y,z,.05,h,.42); box(p,'oak',x+w/2,y,z,.05,h,.42)
    for i in range(5):
        yy=y+i*h/5;box(p,'oaklight',x,yy,z,w,.045,.42)
        for j in range(max(2,int(w/.25))):
            box(p,random.choice(['linen','cream','blue','sage','clay']),x-w/2+.14+j*.23,yy+.045,z,.16,random.uniform(.12,.27),.24)
def person(p,x,y,z,old=False):
    h=random.uniform(1.53,1.78); c=random.choice(['blue','sage','clay','linen','black'])
    for dx in [-.09,.09]: box(p,'black',x+dx,y,z,.12,.07,.24);box(p,c,x+dx,y+.07,z,.12,h*.43,.14)
    box(p,c,x,y+h*.43,z,.34,h*.34,.21); disc(p,'skin',x,y+h*.80,z,.105,h*.14,12); disc(p,'greyhair' if old else 'walnut',x,y+h*.91,z,.112,.07,12)
    for dx in [-.22,.22]:box(p,c,x+dx,y+h*.48,z,.10,h*.25,.11)
# Same extents as original Three.js model: 26 x 17.4 m, +Z street, 6 occupied levels + roof.
L=[0,4.4,7.7,11,14.3,17.6,20.9]; S=G['StructuralFrame']; R=G['Roof']; F=G['FrontFacade']; E=G['SideFacade']
slab(S,'stone',-10.6,16.6,-9.6,9.3,0,.18,2.2)
for i in range(6):
    y=max(.18,L[i]); top=L[i+1]; h=top-y-.38; front=4.2 if i==5 else 8.4
    if i: slab(S,'concrete',-10.45,16.45,-9.45,10.3 if i>=3 else 9.5,L[i]-.38,.38,2.1)
    # Rear masonry, ribbon windows and slim structure
    box(S,'concrete',3,y,-8.9,26,.83,.25);box(S,'concrete',3,y+h-.43,-8.9,26,.43,.25)
    box(S,'glass',3,y+.83,-8.85,26,h-1.26,.04)
    for x in range(-8,16,4): box(S,'concrete',x,y,-8.9,.26,h,.32)
    for x in [-4.5,3.8,10]:
        for z in [-2.2,5.8 if i<5 else 2.4]: disc(S,'concrete',x,y,z,.19,h,20)
    box(S,'concrete',-9.88,y,(-9+front)/2,.24,h,front+9)
    p=empty('FrontFacade_L%d'%i,F); q=empty('SideFacade_L%d'%i,E)
    # Individual panel/floor groups, aligned with current cutaway animation.
    box(p,'glass',3,y+.10,front,25.6,h-.10,.055)
    for x in [-9.6+j*1.6 for j in range(17)]: box(p,'metal',x,y,front,.065,h,.11)
    box(p,'metal',3,y+2.35,front,25.6,.065,.12)
    box(p,'concrete',3,y,front,25.6,.13,.16)
    for z in [-7,-3,1, min(front-1,5)]:
        if z<front: box(q,'concrete',15.9,y,z,.24,h,1.1)
    box(q,'concrete',15.9,y,(-9+front)/2,.25,.78,front+9); box(q,'concrete',15.9,y+h-.38,(-9+front)/2,.25,.38,front+9)
    box(q,'glass',15.95,y+.78,(-9+front)/2,.055,h-1.16,front+9)
    if i:
        z=10.08 if i>=3 else 9.28; box(S,'glass',3,y,z,22.0,1.02,.045);box(S,'metal',3,y+1.02,z,22,.045,.055)
        for x in range(-8,15,3): box(S,'metal',x,y,z,.05,1.04,.05)
slab(R,'concrete',-10.45,16.45,-9.45,5.1,20.45,.45,2.1)
# Ground floor, market/pharmacy/lobby arranged at source anchor points.
p=G['MarketAndPharmacy']; box(p,'stone',3,.18,0,25.4,.035,16.8)
for z in [-5,-1,3.5]:
    for x in [7.2,11.6,14.2]: shelf(p,x,.22,z,1.9,1.65)
for z in [-5,-2,1]: shelf(p,-6,.22,z,4.3,2.1)
box(p,'oaklight',-6,.22,5.2,4.6,1.03,.75);box(p,'stone',11.7,.22,6.3,4,1.03,.75)
for x,z in [(9,5),(-5,3),(13,2)]:person(p,x,.22,z,True)
# Care and amenities; lighter, clearly functional rooms, no institutional aesthetic.
p=G['IntegratedCare']; y=4.4; box(p,'oaklight',3,y,0,25.4,.04,16.9)
for x in [-7,0,7]:
    sofa(p,x,y+.04,-.8,2.3,'sage');table(p,x,y+.04,1.5,1.1,.75);chair(p,x+1.2,y+.04,1.5,pi/2,'oaklight')
for x in [9,13]:bed(p,x,y+.04,-4,'blue')
box(p,'plaster',5.8,y,-5,.13,2.8,6.8); shelf(p,-7,y+.04,-6,3.5); person(p,-2,y+.04,3,True)
p=G['SharedAmenities']; y=7.7; box(p,'oaklight',3,y,0,25.4,.04,16.9)
for x in [-7,-2]:shelf(p,x,y+.04,-6,3.4);sofa(p,x,y+.04,0,2.4,'blue')
for x in [5,11]:
    table(p,x,y+.04,1,2.6,1.2)
    for dx in [-.8,.8]:
        for dz in [-1,1]:chair(p,x+dx,y+.04,1+dz,pi if dz<0 else 0)
for x in [9,10.2,11.4,12.6]:box(p,'cream',x,y+.04,-5,.82,.92,.79);box(p,'metal',x,y+.24,-4.58,.47,.47,.05)
# Homes with partition walls, distinct furnishings and understated textile colors.
p=G['PrivateApartments']
for i in [3,4,5]:
    y=L[i]; front=4.2 if i==5 else 8.4
    box(p,'oaklight',3,y,(-8.5+front)/2,25.2,.035,front+8.5)
    for x in [-3.6,4.2,10.1]:box(p,'plaster',x,y,-3.5,.12,2.65,8.8)
    for j,x in enumerate([-6.9,.1,7.2,13]):
        bed(p,x,y+.04,-5.4,['linen','blue','sage'][ (i+j)%3]);sofa(p,x,y+.04,1.0,1.9,['sage','clay','blue'][ (i+j)%3]);table(p,x,y+.04,2.4,.85,.65);chair(p,x+.65,y+.04,2.4,pi/2)
        box(p,'oak',x,y+.04,-7.6,1.85,2.1,.45)
    person(p,-6,y+.04,3,True)
# Japanese-modernist Global Kitchen pavilion at original center and radius.
p=G['GlobalKitchen']; cx,cz,r=-18.6,1.6,7.2
# 2-storey-height room, generous open central circulation
# use a disk with smooth perimeter, timber floor and exposed roof beams.
disc(p,'oaklight',cx,.04,cz,r,.16,64);disc(R,'concrete',cx,7.42,cz,r+.15,.28,64)
for xx in [-5,-3,-1,1,3,5]:
    span=2*math.sqrt(r*r-xx*xx)-.5;box(p,'oak',cx+xx,7.05,cz,.13,.27,span)
for a in [pi+j*pi/24 for j in range(24)]:
    beam(p,'oak',cx+r*cos(a),cz+r*sin(a),cx+r*cos(a+pi/24),cz+r*sin(a+pi/24),.2,7.22,.16)
# Curved glass and upper timber slats form a separately removable facade.
k=empty('FrontFacade_Kitchen',F)
for j in range(32):
    a=j*pi/32; b=(j+1)*pi/32
    beam(k,'glass',cx+r*cos(a),cz+r*sin(a),cx+r*cos(b),cz+r*sin(b),.2,3.75,.05)
    box(k,'metal',cx+r*cos(a),.2,cz+r*sin(a),.055,3.75,.08,a)
for j in range(95):
    a=j*pi/95;box(k,'oak',cx+(r+.04)*cos(a),3.95,cz+(r+.04)*sin(a),.09,3.47,.15,a+pi/2)
# service counter and kitchen equipment, not a single repetitive grid
box(p,'oak',cx,.20,cz-3.2,8.7,1.0,.82);box(p,'stone',cx,1.20,cz-3.2,8.9,.08,.95)
for x in [-3.6,-1.8,0,1.8,3.6]:
    box(p,'steel',cx+x,.20,cz-5.0,1.55,.92,.75);box(p,'steel',cx+x,1.12,cz-5.0,1.60,.08,.8)
for x,z,w in [(cx-3.3,cz+.2,2.9),(cx+.6,cz+.2,3.4)]:
    table(p,x,.20,z,w,1.12)
    for dx in [-.9,0,.9]:
        for dz in [-.95,.95]:chair(p,x+dx,.20,z+dz,pi if dz<0 else 0)
        for dz in [-.31,.31]:disc(p,'cream',x+dx,.985,z+dz,.12,.025,20)
for x,z in [(cx-3.8,cz+3.7),(cx+.1,cz+3.9),(cx+3.6,cz+2.7)]:
    table(p,x,.2,z,1.18,.82);chair(p,x,.2,z-.78,pi);chair(p,x,.2,z+.78)
for x,z in [(cx-2,cz),(cx+2,cz),(cx-2,cz+3.3),(cx+2,cz+3.3)]:
    disc(p,'metal',x,3.9,z,.025,3.2,10);disc(p,'light',x,3.72,z,.23,.16,24)
for x,z in [(cx-4,cz-2.1),(cx+3.2,cz-2),(cx+2.8,cz+4)]:person(p,x,.2,z,True)
# Elevator and a small controlled rooftop garden.
p=G['Elevator'];box(p,'concrete',.72,.18,-7,.24,21.9,3.2);box(p,'concrete',3.9,.18,-7,.24,21.9,3.2);box(p,'glass',2.3,.18,-5.35,3.0,21.9,.06)
car=empty('Elevator_Car',p); car['levels']=L  # exported as glTF extras -> three.js userData.levels
box(car,'steel',2.3,.2,-7,2.7,.12,2.6);box(car,'steel',2.3,.32,-8.25,2.7,2.45,.05);box(car,'glass',2.3,.32,-5.72,2.7,2.45,.05)
p=G['RooftopGarden'];y=20.9
for x,z,w,d in [(-6,-5,5,2.0),(9,-5,5,2.0),(-6,2,4,1.5)]:
    slab(p,'concrete',x-w/2,x+w/2,z-d/2,z+d/2,y,.42,.25);slab(p,'green',x-w/2+.1,x+w/2-.1,z-d/2+.1,z+d/2-.1,y+.42,.07,.15)
for x in [-3,4]:
    table(p,x,y,-2,2.2,1.0);chair(p,x,y,-2.9,pi);chair(p,x,y,-1.1)
for x in [-1,5]:
    for z in [-4,1]:box(p,'oak',x,y,z,.15,2.6,.15)
for z in [-4,-2.7,-1.4,0,1]:box(p,'oak',2,y+2.6,z,6.3,.14,.15)
box(p,'glass',3,y,4.95,23,1.05,.05);box(p,'metal',3,y+1.05,4.95,23,.04,.05)
# Material batches => one mesh per material per named part. UVs projected by face normal,
# based on metre coordinates; image textures remain exportable.
for (name,key),(vs,fs) in batches.items():
    mesh=bpy.data.meshes.new(name+'_'+key); mesh.from_pydata([(x,-z,y) for x,y,z in vs],[],fs);mesh.update()
    # Recalculate normals for all primitive batches (including ngons).
    import bmesh
    bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free();mesh.update()
    uv=mesh.uv_layers.new(name='UVMap');
    for poly_ in mesh.polygons:
        a=max(range(3),key=lambda i:abs(poly_.normal[i]));axes=[i for i in range(3) if i!=a]
        for li in poly_.loop_indices:
            co=mesh.vertices[mesh.loops[li].vertex_index].co; uv.data[li].uv=(co[axes[0]]*.62,co[axes[1]]*.62)
    o=bpy.data.objects.new(name+'_'+key,mesh);bpy.context.collection.objects.link(o);o.parent=bpy.data.objects[name];o.data.materials.append(M[key])
# Export BEFORE preview scene lights/camera so only model geometry is in GLB.
missing=[k for k in keys if k not in bpy.data.objects]
print('OLD NEWS components:', len(keys)-len(missing), 'of', len(keys), 'missing:', missing)
print('OLD NEWS meshes:', len(batches), 'triangles approx:', sum(len(f) for _,f in batches.values()))
bpy.ops.export_scene.gltf(filepath=str(out/'integrated-residence.glb'),export_format='GLB',export_yup=True,export_materials='EXPORT',export_extras=True)
# Blender preview lighting, not included in GLB. The existing Three.js stage controls runtime light.
scene=bpy.context.scene
if scene.world is None: scene.world=bpy.data.worlds.new('World')
scene.world.color=(.24,.24,.24)
def aim(obj,point): obj.rotation_euler=(Vector(point)-obj.location).to_track_quat('-Z','Y').to_euler()
for name,pos,power,size,color in [('Key',(-34,-42,58),26000,24,(1,.88,.74)),('Fill',(32,-12,34),11000,22,(.77,.85,1)),('Top',(0,20,50),14000,18,(1,.95,.88))]:
    data=bpy.data.lights.new(name,'AREA');data.energy=power;data.shape='DISK';data.size=size;data.color=color;o=bpy.data.objects.new(name,data);scene.collection.objects.link(o);o.location=pos;aim(o,(-2,0,10))
data=bpy.data.cameras.new('PreviewCamera'); cam=bpy.data.objects.new('PreviewCamera',data);scene.collection.objects.link(cam);cam.location=(42,-78,37);aim(cam,(-4,-1,10));data.type='ORTHO';data.ortho_scale=56;scene.camera=cam
scene.render.engine='CYCLES';scene.cycles.samples=32;scene.render.resolution_x=1600;scene.render.resolution_y=1100;scene.render.resolution_percentage=100
bpy.ops.wm.save_as_mainfile(filepath=str(out/'integrated-residence.blend'))
print('OLD NEWS assets exported:',out)
