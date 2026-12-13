"""OLD NEWS — Integrated Residence, v2 visual-quality slice. Blender 4.2+ / 5.x.

Same component names, hierarchy, coordinates and lift metadata as v1 (build_residence.py), which it does not overwrite.
New in v2:
  * real CC0 PBR materials (Poly Haven, toned to the approved pale palette, see /tuned): base colour, roughness, normal
  * UVs in metres per material; wood grain follows the long axis of each piece
  * every solid is a chamfered convex hull: slab edges, frames, furniture all catch light like a real scale model
  * refined main (south) façade: slab reveals, aluminium frames and vents, glass balustrades on base shoes,
    sheer curtains, stone-clad ground floor, recessed step-free entrance with canopy and soffit lights
  * Global Kitchen: hinoki floor and ceiling boards, oak beams, plaster walls with oak wainscot, slim timber mullions,
    open kitchen, Japanese-modern oak chairs / communal tables / small tables, ceramics, paper lanterns, people,
    and Poly Haven props (bowls, jug, vase, enamel pot, cutting boards, small plant), decimated for the browser
  * ambient occlusion baked into vertex colours for the kitchen only, with the façades hidden while baking
Run (GUI console):  import runpy; runpy.run_path('<this file>', run_name='__main__')
Run (command line): blender -b --factory-startup --python build_residence_v2.py -- /abs/out/dir
Writes integrated-residence-v2.gltf (+ .bin, v2-textures/), integrated-residence-v2.blend and build_v2_log.txt.
"""
import bpy, bmesh, math, random, sys, time, traceback
from math import sin, cos, pi
from mathutils import Vector, Matrix
from pathlib import Path

HERE = Path(__file__).resolve().parent if '__file__' in globals() else Path.home() / 'Downloads' / 'OLD-NEWS-Blender-Test'
args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = Path(args[0]).expanduser() if args else HERE
OUT.mkdir(parents=True, exist_ok=True)
TEX = HERE / 'tuned'
PH = HERE / 'OLD-NEWS-polyhaven-assets' / 'models'
LOG = []
T0 = time.time()
def log(*a):
    s = ' '.join(str(x) for x in a); print(s); LOG.append(f'[{time.time()-T0:6.1f}s] {s}')
def flush_log():
    (OUT / 'build_v2_log.txt').write_text('\n'.join(LOG))

random.seed(21)

# ------------------------------------------------------------------ clean slate (works in a live session too)
def clean():
    for coll in (bpy.data.objects, bpy.data.meshes, bpy.data.materials, bpy.data.images, bpy.data.lights, bpy.data.cameras, bpy.data.node_groups):
        for x in list(coll):
            try: coll.remove(x)
            except Exception: pass
    for c in list(bpy.data.collections):
        bpy.data.collections.remove(c)

# ------------------------------------------------------------------ materials
def img(path, data=False):
    im = bpy.data.images.load(str(path), check_existing=True)
    if data: im.colorspace_settings.name = 'Non-Color'
    return im

MATS = {}
TILE = {}      # metres per texture repeat
GRAIN = {}     # 'u' / 'v': which texture axis follows the long axis of a piece
def mat(key, name, color=(.8, .8, .8), rough=.7, metal=0., alpha=1., emission=0., tex=None, tile=2.0, grain=None, nstrength=.6):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; b = nt.nodes.get('Principled BSDF')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    b.inputs['Alpha'].default_value = alpha
    m.diffuse_color = (*color, alpha)
    if emission:
        ec = 'Emission Color' if 'Emission Color' in b.inputs else 'Emission'
        b.inputs[ec].default_value = (*color, 1); b.inputs['Emission Strength'].default_value = emission
    if alpha < 1:
        if hasattr(m, 'surface_render_method'): m.surface_render_method = 'BLENDED'
        try: m.blend_method = 'BLEND'
        except Exception: pass
    if tex and (TEX / tex).exists():
        d = nt.nodes.new('ShaderNodeTexImage'); d.image = img(TEX / tex / f'{tex}_diff_1k.jpg'); d.location = (-700, 300)
        nt.links.new(d.outputs['Color'], b.inputs['Base Color'])
        r = nt.nodes.new('ShaderNodeTexImage'); r.image = img(TEX / tex / f'{tex}_rough_1k.jpg', True); r.location = (-700, 0)
        sep = nt.nodes.new('ShaderNodeSeparateColor'); sep.location = (-400, 0)
        nt.links.new(r.outputs['Color'], sep.inputs[0]); nt.links.new(sep.outputs[1], b.inputs['Roughness'])
        n = nt.nodes.new('ShaderNodeTexImage'); n.image = img(TEX / tex / f'{tex}_nor_gl_1k.jpg', True); n.location = (-700, -300)
        nm = nt.nodes.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = nstrength; nm.location = (-400, -300)
        nt.links.new(n.outputs['Color'], nm.inputs['Color']); nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
    elif tex:
        log('MISSING texture folder', TEX / tex)
    MATS[key] = m; TILE[key] = tile; GRAIN[key] = grain
    return m

def make_materials():
    # textured (Poly Haven CC0, toned): tile = metres per repeat
    mat('concrete', 'Architectural concrete', (1, 1, 1), .82, tex='concrete_wall_008', tile=2.6)
    mat('concreteSmooth', 'Smooth concrete', (1, 1, 1), .74, tex='concrete_wall_008', tile=5.2, nstrength=.3)
    mat('plaster', 'Ivory plaster', (1, 1, 1), .9, tex='white_plaster_02', tile=2.2, nstrength=.35)
    mat('stone', 'Limestone cladding', (1, 1, 1), .8, tex='square_concrete_pavers', tile=2.4, nstrength=.45)
    mat('oak', 'Natural oak', (1, 1, 1), .55, tex='white_oak_veneer', tile=.9, grain='v', nstrength=.35)
    mat('hinoki', 'Hinoki boards', (1, 1, 1), .6, tex='hinoki_planks', tile=1.7, grain='u', nstrength=.4)
    # plain
    mat('alu', 'Matte aluminium', (.60, .61, .60), .42, .9)
    mat('aluDark', 'Bronze anodised aluminium', (.20, .19, .17), .45, .8)
    mat('steel', 'Brushed steel', (.62, .63, .63), .32, 1.)
    mat('glass', 'Clear glass', (.62, .74, .76), .04, 0, .16)
    mat('glassRail', 'Balustrade glass', (.70, .80, .80), .05, 0, .12)
    mat('joint', 'Shadow joint', (.10, .10, .095), .9)
    mat('linen', 'Linen', (.80, .76, .68), .95)
    mat('sheer', 'Sheer curtain', (.93, .91, .86), .95, 0, .55)
    mat('ceramic', 'Glazed ceramic', (.88, .86, .80), .25)
    mat('ceramicGrey', 'Grey stoneware', (.46, .46, .44), .5)
    mat('blackGlass', 'Black glass hob', (.02, .02, .02), .15)
    mat('paper', 'Paper lantern', (1., .76, .48), .6, 0, 1, 1.25)
    mat('downlight', 'Downlight', (1., .85, .65), .5, 0, 1, 3.0)
    mat('cord', 'Cord', (.05, .05, .05), .6)
    mat('cushionSage', 'Sage cushion', (.42, .49, .40), .95)
    mat('cushionClay', 'Clay cushion', (.62, .42, .32), .95)
    mat('cushionInk', 'Ink cushion', (.22, .26, .32), .95)
    mat('leaf', 'Leaf', (.24, .34, .18), .85)
    mat('soil', 'Soil', (.20, .15, .11), 1.)
    mat('grass', 'Groundcover', (.30, .40, .20), .95)
    mat('rubber', 'Rubber', (.05, .05, .05), .8)
    # people: muted clothing, varied skin, hair
    for i, c in enumerate([(.72, .70, .64), (.30, .36, .44), (.55, .38, .30), (.38, .44, .36), (.82, .80, .76), (.20, .21, .23), (.62, .55, .44), (.44, .30, .34)]):
        mat(f'cloth{i}', f'Clothing {i}', c, .92)
    for i, c in enumerate([(.86, .68, .55), (.72, .52, .38), (.55, .37, .25), (.38, .25, .17)]):
        mat(f'skin{i}', f'Skin {i}', c, .6)
    for i, c in enumerate([(.82, .81, .78), (.62, .61, .58), (.12, .10, .09), (.36, .25, .16)]):
        mat(f'hair{i}', f'Hair {i}', c, .8)

# ------------------------------------------------------------------ geometry: chamfered convex solids with metric UVs
# Coordinates are the web model's: x right, y up, z toward the street. Converted to Blender (x, -z, y) at mesh time.
BATCH = {}   # (parent_name, matkey) -> [verts, faces, uvs]

def hull(points, matkey, parent, pos=(0, 0, 0), ang=0., local_long=None):
    """points: local coords (x, y, z). Builds the convex hull, merges coplanar triangles, maps UVs in local metres
    (box projection; wood grain along the piece's long axis), then rotates by `ang` about y and moves to `pos`."""
    bm = bmesh.new()
    for p in points: bm.verts.new(p)
    bmesh.ops.convex_hull(bm, input=bm.verts[:])
    bmesh.ops.dissolve_limit(bm, angle_limit=0.0175, verts=bm.verts[:], edges=bm.edges[:])
    bm.normal_update()
    xs = [p[0] for p in points]; ys = [p[1] for p in points]; zs = [p[2] for p in points]
    dims = (max(xs) - min(xs), max(ys) - min(ys), max(zs) - min(zs))
    long_ax = local_long if local_long is not None else max(range(3), key=lambda i: dims[i])
    tile = TILE.get(matkey, 2.0); grain = GRAIN.get(matkey)
    rec = BATCH.setdefault((parent.name, matkey), [[], [], []])
    V, Fc, U = rec
    ca, sa = cos(ang), sin(ang)
    for f in bm.faces:
        n = f.normal; a = max(range(3), key=lambda i: abs(n[i]))
        axes = [i for i in range(3) if i != a]
        if grain and long_ax in axes:
            other = axes[0] if axes[1] == long_ax else axes[1]
            axes = [other, long_ax] if grain == 'v' else [long_ax, other]
        idx = []
        for l in f.loops:
            c = l.vert.co
            x = c.x * ca + c.z * sa; z = -c.x * sa + c.z * ca
            V.append((x + pos[0], c.y + pos[1], z + pos[2])); idx.append(len(V) - 1)
            U.append((c[axes[0]] / tile, c[axes[1]] / tile))
        Fc.append(tuple(idx))
    bm.free()

def cbox(w, h, d, c=0.):
    """local points of a box centred on x/z, standing on y=0, with chamfer c on every edge"""
    hx, hz = w / 2, d / 2
    c = min(c, hx * .45, hz * .45, h * .45)
    if c <= 0:
        return [(sx * hx, y, sz * hz) for sx in (-1, 1) for sz in (-1, 1) for y in (0, h)]
    pts = []
    for sx in (-1, 1):
        for sz in (-1, 1):
            for y, sy in ((0, 1), (h, -1)):
                pts += [(sx * hx, y + sy * c, sz * (hz - c)), (sx * (hx - c), y + sy * c, sz * hz), (sx * (hx - c), y, sz * (hz - c))]
    return pts

def box(p, m, x, y, z, w, h, d, ang=0., c=0.01):
    hull(cbox(w, h, d, c), m, p, (x, y, z), ang)

def ring(r, y, n, ox=0., oz=0.):
    return [(ox + r * cos(i * 2 * pi / n), y, oz + r * sin(i * 2 * pi / n)) for i in range(n)]

def cyl(p, m, x, y, z, r, h, n=16, c=0., r2=None):
    r2 = r if r2 is None else r2
    if c > 0:
        pts = ring(r - c, 0, n) + ring(r, c, n) + ring(r2, h - c, n) + ring(r2 - c, h, n)
    else:
        pts = ring(r, 0, n) + ring(r2, h, n)
    hull(pts, m, p, (x, y, z), 0., local_long=1)

def rrect(x0, z0, x1, z1, r, seg=8):
    r = min(r, (x1 - x0) / 2 - 1e-4, (z1 - z0) / 2 - 1e-4); pts = []
    for cx, cz, a0 in ((x1 - r, z1 - r, 0), (x0 + r, z1 - r, 90), (x0 + r, z0 + r, 180), (x1 - r, z0 + r, 270)):
        pts += [(cx + r * cos(math.radians(a0 + k * 90 / seg)), cz + r * sin(math.radians(a0 + k * 90 / seg))) for k in range(seg + 1)]
    return pts

def inset(outline, d):
    cx = sum(p[0] for p in outline) / len(outline); cz = sum(p[1] for p in outline) / len(outline)
    out = []
    for x, z in outline:
        vx, vz = x - cx, z - cz; L = math.hypot(vx, vz) or 1
        out.append((x - vx / L * d, z - vz / L * d))
    return out

def prism(p, m, outline, y, h, c=0.02):
    """a convex plan shape extruded from y to y+h with chamfered top and bottom rims (local = world here)"""
    if c > 0:
        ins = rrect_inset = None
        pts = [(x, y, z) for x, z in _offset(outline, -c)] + [(x, y + c, z) for x, z in outline] + \
              [(x, y + h - c, z) for x, z in outline] + [(x, y + h, z) for x, z in _offset(outline, -c)]
    else:
        pts = [(x, y, z) for x, z in outline] + [(x, y + h, z) for x, z in outline]
    hull(pts, m, p, (0, 0, 0), 0., local_long=0)

def _offset(outline, d):
    """offset a convex closed outline by d (negative = inward) along vertex normals"""
    n = len(outline); res = []
    for i in range(n):
        x0, z0 = outline[i - 1]; x1, z1 = outline[i]; x2, z2 = outline[(i + 1) % n]
        e1 = (x1 - x0, z1 - z0); e2 = (x2 - x1, z2 - z1)
        def nrm(e):
            L = math.hypot(*e) or 1; return (e[1] / L, -e[0] / L)
        a, b = nrm(e1), nrm(e2); nx, nz = a[0] + b[0], a[1] + b[1]; L = math.hypot(nx, nz) or 1
        res.append((x1 + nx / L * d, z1 + nz / L * d))
    # orientation check: inward offsets must shrink the area
    return res

def disc_outline(cx, cz, r, n=64, a0=0., a1=2 * pi):
    if a1 - a0 >= 2 * pi - 1e-6:
        return [(cx + r * cos(a0 + i * (a1 - a0) / n), cz + r * sin(a0 + i * (a1 - a0) / n)) for i in range(n)]
    return [(cx + r * cos(a0 + i * (a1 - a0) / n), cz + r * sin(a0 + i * (a1 - a0) / n)) for i in range(n + 1)]

def beam(p, m, x1, z1, x2, z2, y, h, t, c=.006):
    box(p, m, (x1 + x2) / 2, y, (z1 + z2) / 2, math.hypot(x2 - x1, z2 - z1), h, t, -math.atan2(z2 - z1, x2 - x1), c)

# ------------------------------------------------------------------ hierarchy
def empty(name, parent=None):
    o = bpy.data.objects.new(name, None); bpy.context.scene.collection.objects.link(o); o.parent = parent; return o

KEYS = 'Roof FrontFacade SideFacade StructuralFrame PrivateApartments IntegratedCare SharedAmenities GlobalKitchen MarketAndPharmacy Elevator RooftopGarden'.split()
L = [0, 4.4, 7.7, 11, 14.3, 17.6, 20.9]

# ------------------------------------------------------------------ furniture (Japanese modern, oak, real proportions)
def chair(p, x, y, z, a=0., cushion=None):
    """oak dining chair: slim round legs, stretchers, gently curved back rail"""
    def at(dx, dz):
        return x + dx * cos(a) + dz * sin(a), z - dx * sin(a) + dz * cos(a)
    for dx, dz, top in ((-.19, .19, .44), (.19, .19, .44), (-.19, -.18, .80), (.19, -.18, .80)):
        xx, zz = at(dx, dz); cyl(p, 'oak', xx, y, zz, .017, top, 8, 0, .014)
    xx, zz = at(0, .01); box(p, 'oak', xx, y + .42, zz, .44, .03, .42, a, .008)
    for dz in (.19, -.18):
        xx, zz = at(0, dz); box(p, 'oak', xx, y + .14, zz, .36, .018, .018, a, .004)
    for dx in (-.19, .19):
        xx, zz = at(dx, 0); box(p, 'oak', xx, y + .2, zz, .018, .018, .34, a, .004)
    for k, w in enumerate((-1, 0, 1)):          # curved back rail approximated by three facets
        xx, zz = at(w * .13, -.20 + abs(w) * .025); box(p, 'oak', xx, y + .68, zz, .15, .07, .022, a - w * .2, .006)
    if cushion:
        xx, zz = at(0, .02); box(p, cushion, xx, y + .45, zz, .40, .03, .38, a, .012)

def stool(p, x, y, z, h=.65):
    for k in range(3):
        aa = k * 2 * pi / 3 + .3; cyl(p, 'oak', x + .13 * cos(aa), y, z + .13 * sin(aa), .016, h - .03, 8, 0, .013)
    cyl(p, 'oak', x, y + h - .035, z, .17, .035, 20, .008)
    cyl(p, 'aluDark', x, y + .22, z, .14, .012, 16)

def table_long(p, x, y, z, w, d, a=0.):
    box(p, 'oak', x, y + .715, z, w, .035, d, a, .008)
    for sx in (-1, 1):
        for sz in (-1, 1):
            dx, dz = sx * (w / 2 - .09), sz * (d / 2 - .07)
            box(p, 'oak', x + dx * cos(a) + dz * sin(a), y, z - dx * sin(a) + dz * cos(a), .05, .715, .05, a, .006)
    for sz in (-1, 1):
        dz = sz * (d / 2 - .07); box(p, 'oak', x + dz * sin(a), y + .62, z + dz * cos(a), w - .25, .07, .025, a, .004)

def bench(p, x, y, z, w, a=0.):
    box(p, 'oak', x, y + .41, z, w, .035, .34, a, .008)
    for sx in (-1, 1):
        dx = sx * (w / 2 - .12); box(p, 'oak', x + dx * cos(a), y, z - dx * sin(a), .04, .41, .30, a, .006)

def table_round(p, x, y, z, r=.42):
    cyl(p, 'oak', x, y + .715, z, r, .03, 28, .008)
    cyl(p, 'oak', x, y + .03, z, .035, .69, 10)
    for k in range(4):
        aa = k * pi / 2 + pi / 4; beam(p, 'oak', x, z, x + .3 * cos(aa), z + .3 * sin(aa), y, .03, .04)

def setting(p, x, y, z, a=0.):
    """one place: plate, small bowl, cup, chopsticks on a rest"""
    def at(dx, dz): return x + dx * cos(a) + dz * sin(a), z - dx * sin(a) + dz * cos(a)
    xx, zz = at(0, 0); cyl(p, 'ceramic', xx, y, zz, .12, .014, 24, .004, .135)
    xx, zz = at(.11, -.12); cyl(p, 'ceramicGrey', xx, y, zz, .045, .055, 16, .003, .06)
    xx, zz = at(-.12, -.10); cyl(p, 'ceramic', xx, y, zz, .035, .075, 14, .003)
    xx, zz = at(.17, .03); box(p, 'oak', xx, y + .004, zz, .012, .008, .22, a, .002); box(p, 'oak', xx + .018 * cos(a), y + .004, zz - .018 * sin(a), .012, .008, .22, a, .002)

def lantern(p, x, y, z, r=.26, drop=1.4, ceiling=7.0):
    pts = []
    for k in range(7):
        t = -pi / 2 + k * pi / 6; rr = r * cos(t) * (1 if abs(t) < 1.2 else .9)
        pts += ring(max(rr, .04), y + r * sin(t), 18, x, z)
    hull(pts, 'paper', p)
    cyl(p, 'cord', x, y + r - .01, z, .004, ceiling - (y + r), 4)

def person(p, x, y, z, a=0., age='adult', seated=False, cloth=None, skin=None, hair=None, h=None):
    """a miniature human figure with real proportions (head ~1/7.5 of height), no faces"""
    h = h or {'child': 1.15, 'adult': random.uniform(1.62, 1.80), 'older': random.uniform(1.55, 1.70)}[age]
    cloth = cloth or f'cloth{random.randrange(8)}'; legc = f'cloth{random.choice([1, 5, 6, 3])}'
    skin = skin or f'skin{random.randrange(4)}'; hair = hair or ('hair0' if age == 'older' else f'hair{random.choice([1, 2, 2, 3])}')
    def at(dx, dz, yy=0): return (x + dx * cos(a) + dz * sin(a), z - dx * sin(a) + dz * cos(a))
    hu = h / 7.5
    stoop = .04 if age == 'older' else 0
    if seated:
        hip = y + .46
        for s in (-1, 1):
            xx, zz = at(s * .09, .22); cyl(p, legc, xx, y, zz, .055, .44, 10, 0, .05)          # shins
            xx, zz = at(s * .09, .05); box(p, legc, xx, hip - .06, zz, .13, .13, .42, a, .04)  # thighs
    else:
        hip = y + h * .47
        for s in (-1, 1):
            xx, zz = at(s * .085, 0); cyl(p, legc, xx, y + .06, zz, .05, hip - y - .06, 10, 0, .07)
            xx, zz = at(s * .085, .03); box(p, 'cloth5', xx, y, zz, .09, .07, .24, a, .025)       # shoes
    tor_h = h * .30
    pts = []
    for k, (yy, rx, rz) in enumerate(((0, .17, .11), (tor_h * .55, .16, .10), (tor_h, .19, .10))):
        pts += [(rx * cos(t), yy, -stoop * yy / tor_h + rz * sin(t)) for t in [i * 2 * pi / 12 for i in range(12)]]
    hull(pts, cloth, p, (x, hip - .02, z), a)
    for s in (-1, 1):                                                              # arms
        xx, zz = at(s * .21, -stoop + (.12 if seated else 0))
        cyl(p, cloth, xx, hip + tor_h * .25, zz, .045, tor_h * .72, 8, 0, .05)
        cyl(p, skin, xx, hip + tor_h * .14, zz, .035, .1, 8)
    xx, zz = at(0, -stoop * 1.4)
    cyl(p, skin, xx, hip + tor_h - .02, zz, .045, .09, 8)                           # neck
    hy = hip + tor_h + .06
    pts = []
    for k in range(6):
        t = -pi / 2 + k * pi / 5; rr = hu * .48 * cos(t)
        pts += ring(max(rr, .015), hy + hu * .55 + hu * .55 * sin(t), 12, 0, 0)
    hull(pts, skin, p, (xx, 0, zz))
    pts = []
    for k in range(4):
        t = k * pi / 8; rr = hu * .52 * cos(t)
        pts += ring(max(rr, .015), hy + hu * .62 + hu * .55 * sin(t), 12, 0, -.01)
    hull(pts, hair, p, (xx, 0, zz))
    if age == 'older' and not seated:
        xx, zz = at(.26, .12); cyl(p, 'aluDark', xx, y, zz, .012, hip - y + .05, 6)

# ------------------------------------------------------------------ the building
def build():
    root = empty('IntegratedResidence'); G = {k: empty(k, root) for k in KEYS}
    S, R, F, E = G['StructuralFrame'], G['Roof'], G['FrontFacade'], G['SideFacade']

    # ---- ground slab and floors: chamfered slabs with a shadow-joint reveal on every edge
    prism(S, 'stone', rrect(-10.6, -9.6, 16.6, 9.3, 2.2), 0, .18, .015)
    for i in range(1, 6):
        front = 10.3 if i >= 3 else 9.5
        out = rrect(-10.45, -9.45, 16.45, front, 2.1)
        y0 = L[i] - .38
        prism(S, 'concrete', out, y0, .15, .012)                       # soffit band
        prism(S, 'joint', _offset(out, -.018), y0 + .15, .025, 0)      # reveal
        prism(S, 'concrete', out, y0 + .175, .205, .012)               # upper band
    for i in range(6):
        y = max(.18, L[i]); top = L[i + 1]; h = top - y - .38; front = 4.2 if i == 5 else 8.4
        # rear wall with ribbon window, columns, west wall
        box(S, 'concrete', 3, y, -8.9, 26, .83, .25, 0, .01); box(S, 'concrete', 3, y + h - .43, -8.9, 26, .43, .25, 0, .01)
        box(S, 'glass', 3, y + .83, -8.85, 26, h - 1.26, .04, 0, 0)
        for x in range(-8, 16, 4): box(S, 'alu', x, y + .83, -8.82, .06, h - 1.26, .1, 0, .005)
        for x in (-4.5, 3.8, 10):
            for zc in (-2.2, 5.8 if i < 5 else 2.4): cyl(S, 'concreteSmooth', x, y, zc, .2, h, 20, .01)
        box(S, 'concrete', -9.88, y, (-9 + front) / 2, .24, h, front + 9, 0, .01)
        # ---- refined FRONT façade panel (one per floor, opens with the cutaway)
        p = empty(f'FrontFacade_L{i}', F)
        x0, x1 = -9.7, 15.7
        box(p, 'alu', 3, y, front, x1 - x0, .07, .16, 0, .006)                 # sill
        box(p, 'alu', 3, y + h - .07, front, x1 - x0, .07, .16, 0, .006)       # head
        box(p, 'glass', 3, y + .07, front + .01, x1 - x0, h - .14, .03, 0, 0)
        bays = int((x1 - x0) / 1.6)
        for j in range(bays + 1):
            xx = x0 + j * (x1 - x0) / bays
            box(p, 'alu', xx, y, front, .055, h, .14, 0, .006)
        tr = y + (2.4 if i == 0 else 2.25)
        box(p, 'alu', 3, tr, front, x1 - x0, .05, .12, 0, .005)              # transom
        for j in range(bays):
            xa = x0 + j * (x1 - x0) / bays; xb = xa + (x1 - x0) / bays; xc = (xa + xb) / 2
            if i > 0 and j % 4 == 1:                                          # an opening vent, darker frame
                for (ww, hh, dx, dy) in ((xb - xa - .14, .04, 0, .9), (xb - xa - .14, .04, 0, tr - y - .08), (.04, tr - y - .95, -(xb - xa) / 2 + .09, .9), (.04, tr - y - .95, (xb - xa) / 2 - .09, .9)):
                    box(p, 'alu', xc + dx, y + dy, front + .035, ww, hh, .045, 0, .004)
            if i >= 3 and random.random() < .45:                               # sheer curtains in some homes
                cw = random.uniform(.5, 1.3); side = random.choice((-1, 1))
                box(p, 'sheer', xc + side * ((xb - xa) / 2 - cw / 2 - .05), y + .05, front - .25, cw, h - .2, .04, 0, 0)
        if i == 0:
            # ground floor: limestone pilasters, recessed step-free entrance with sliding doors and a canopy
            for xx in (-9.75, -1.5, 5.5, 15.75):
                box(p, 'stone', xx, y, front + .05, .5, h, .32, 0, .012)
            ex = 1.6
            for (fw, fh, dx, dy) in ((3.2, .1, 0, 2.5), (.08, 2.6, -1.56, 0), (.08, 2.6, 1.56, 0)):    # door frame (outline)
                box(p, 'aluDark', ex + dx, y + dy, front + .02, fw, fh, .12, 0, .006)
            box(p, 'glass', ex - .78, y + .02, front + .06, 1.5, 2.5, .03, 0, 0)
            box(p, 'glass', ex + .78, y + .02, front + .06, 1.5, 2.5, .03, 0, 0)
            for dx in (-1.55, -.02, .02, 1.55): box(p, 'aluDark', ex + dx, y + .02, front + .07, .05, 2.52, .05, 0, .004)
            box(p, 'alu', ex, y + 3.1, front + .02, .7, .12, .02, 0, .004)       # blank name plate
        q = empty(f'SideFacade_L{i}', E)
        for zc in (-7, -3, 1, min(front - 1, 5)):
            if zc < front: box(q, 'concrete', 15.9, y, zc, .24, h, 1.1, 0, .01)
        box(q, 'concrete', 15.9, y, (-9 + front) / 2, .25, .78, front + 9, 0, .01)
        box(q, 'concrete', 15.9, y + h - .38, (-9 + front) / 2, .25, .38, front + 9, 0, .01)
        box(q, 'glass', 15.95, y + .78, (-9 + front) / 2, .03, h - 1.16, front + 9, 0, 0)
        # balcony balustrades: glass panes in an aluminium base shoe, slim round handrail
        if i:
            zb = 10.12 if i >= 3 else 9.32
            box(S, 'alu', 3, y - .02, zb, 22.2, .09, .07, 0, .006)
            for j in range(14):
                box(S, 'glassRail', -7.95 + j * 1.6 + .8, y + .07, zb, 1.56, .95, .02, 0, 0)
            cyl_h = 22.2
            box(S, 'alu', 3, y + 1.04, zb, 22.2, .045, .045, 0, .02)
            for j in range(8): box(S, 'alu', -8 + j * 3.15, y + .07, zb - .02, .03, .97, .03, 0, .004)
            for j in range(4):                                                  # planters on balconies
                xx = -6 + j * 6.2 + random.uniform(-.5, .5)
                box(S, 'concreteSmooth', xx, y, zb - .45, .9, .42, .32, 0, .03); box(S, 'soil', xx, y + .4, zb - .45, .84, .03, .26, 0, 0)
                hull([(random.uniform(-.35, .35), .42 + random.uniform(0, .35), random.uniform(-.12, .12)) for _ in range(14)], 'leaf', S, (xx, y, zb - .45))
    # entrance canopy with soffit downlights (structure, stays when the façade opens)
    prism(S, 'concreteSmooth', rrect(-.6, 8.4, 3.8, 10.6, .5), 3.0, .16, .02)
    for dx in (-.0, 1.6, 3.2):
        cyl(S, 'downlight', dx + .0, 2.985, 9.8, .06, .016, 12)
    box(S, 'linen', 1.6, .18, 9.1, 2.2, .012, 1.2, 0, .003)                    # entrance mat
    # roof: slab + parapet coping
    out = rrect(-10.45, -9.45, 16.45, 5.1, 2.1)
    prism(R, 'concrete', out, 20.45, .45, .015)
    prism(R, 'alu', _offset(out, .02), 20.9, .05, .01)
    prism(R, 'concrete', disc_outline(-18.6, 1.6, 7.35), 7.42, .28, .02)       # kitchen roof
    prism(R, 'alu', disc_outline(-18.6, 1.6, 7.38), 7.70, .04, .008)

    # ---- simple interiors (unchanged layout from v1, now with real materials)
    p = G['MarketAndPharmacy']; box(p, 'stone', 3, .18, 0, 25.4, .02, 16.8, 0, 0)
    for zc in (-5, -1, 3.5):
        for x in (7.2, 11.6, 14.2): shelf(p, x, .2, zc, 1.9, 1.65)
    for zc in (-5, -2, 1): shelf(p, -6, .2, zc, 4.3, 2.1)
    box(p, 'oak', -6, .2, 5.2, 4.6, 1.03, .75, 0, .01); box(p, 'stone', 11.7, .2, 6.3, 4, 1.03, .75, 0, .01)
    for x, zc in ((9, 5), (-5, 3), (13, 2)): person(p, x, .2, zc, random.uniform(0, 6), 'older')
    p = G['IntegratedCare']; y = 4.4; box(p, 'oak', 3, y, 0, 25.4, .02, 16.9, 0, 0)
    for x in (-7, 0, 7):
        sofa(p, x, y + .02, -.8, 2.3, 'cushionSage'); table_long(p, x, y + .02, 1.5, 1.1, .75); chair(p, x + 1.2, y + .02, 1.5, -pi / 2)
    box(p, 'plaster', 5.8, y, -5, .13, 2.8, 6.8, 0, .01); shelf(p, -7, y + .02, -6, 3.5)
    person(p, -2, y + .02, 3, 1.2, 'older')
    p = G['SharedAmenities']; y = 7.7; box(p, 'oak', 3, y, 0, 25.4, .02, 16.9, 0, 0)
    for x in (-7, -2): shelf(p, x, y + .02, -6, 3.4); sofa(p, x, y + .02, 0, 2.4, 'cushionInk')
    for x in (5, 11):
        table_long(p, x, y + .02, 1, 2.6, 1.0)
        for dx in (-.8, .8):
            for dz in (-1, 1): chair(p, x + dx, y + .02, 1 + dz * .72, 0 if dz < 0 else pi)
    p = G['PrivateApartments']
    for i in (3, 4, 5):
        y = L[i]; front = 4.2 if i == 5 else 8.4
        box(p, 'oak', 3, y, (-8.5 + front) / 2, 25.2, .02, front + 8.5, 0, 0)
        for x in (-3.6, 4.2, 10.1): box(p, 'plaster', x, y, -3.5, .12, 2.65, 8.8, 0, .01)
        for j, x in enumerate((-6.9, .1, 7.2, 13)):
            bed(p, x, y + .02, -5.4, ['linen', 'cushionInk', 'cushionSage'][(i + j) % 3]); sofa(p, x, y + .02, 1.0, 1.9, ['cushionSage', 'cushionClay', 'cushionInk'][(i + j) % 3])
            table_round(p, x + .2, y + .02, 2.6, .38); chair(p, x + .85, y + .02, 2.6, -pi / 2)
        person(p, -6, y + .02, 3, .5, 'older')

    kitchen(G['GlobalKitchen'], F, R)

    # lift
    p = G['Elevator']; box(p, 'concrete', .72, .18, -7, .24, 21.9, 3.2, 0, .01); box(p, 'concrete', 3.9, .18, -7, .24, 21.9, 3.2, 0, .01)
    box(p, 'glass', 2.3, .18, -5.35, 3.0, 21.9, .04, 0, 0)
    car = empty('Elevator_Car', p); car['levels'] = L
    box(car, 'steel', 2.3, .2, -7, 2.7, .12, 2.6, 0, .01); box(car, 'steel', 2.3, .32, -8.25, 2.7, 2.45, .05, 0, .005); box(car, 'glass', 2.3, .32, -5.72, 2.7, 2.45, .03, 0, 0)

    # rooftop garden (v1 layout)
    p = G['RooftopGarden']; y = 20.9
    for x, zc, w, d in ((-6, -5, 5, 2.0), (9, -5, 5, 2.0), (-6, 2, 4, 1.5)):
        prism(p, 'concreteSmooth', rrect(x - w / 2, zc - d / 2, x + w / 2, zc + d / 2, .25), y, .42, .02)
        prism(p, 'grass', rrect(x - w / 2 + .1, zc - d / 2 + .1, x + w / 2 - .1, zc + d / 2 - .1, .15), y + .42, .05, 0)
    for x in (-3, 4):
        table_long(p, x, y, -2, 2.2, .9); chair(p, x, y, -2.75, 0); chair(p, x, y, -1.25, pi)
    for x in (-1, 5):
        for zc in (-4, 1): box(p, 'oak', x, y, zc, .14, 2.6, .14, 0, .01)
    for zc in (-4, -2.7, -1.4, 0, 1): box(p, 'oak', 2, y + 2.6, zc, 6.3, .12, .12, 0, .01)
    box(p, 'glassRail', 3, y, 4.95, 23, 1.05, .03, 0, 0); box(p, 'alu', 3, y + 1.05, 4.95, 23, .045, .045, 0, .015)
    return root, G

def shelf(p, x, y, z, w=2.2, h=2.0):
    box(p, 'oak', x - w / 2, y, z, .04, h, .42, 0, .006); box(p, 'oak', x + w / 2, y, z, .04, h, .42, 0, .006)
    for i in range(5):
        yy = y + i * h / 5; box(p, 'oak', x, yy, z, w, .03, .42, 0, .005)
        for j in range(max(2, int(w / .3))):
            box(p, random.choice(['linen', 'ceramic', 'cushionInk', 'cushionSage', 'cushionClay']), x - w / 2 + .18 + j * .28, yy + .03, z, .18, random.uniform(.12, .26), .24, 0, .005)

def sofa(p, x, y, z, w=2.1, m='cushionSage'):
    box(p, m, x, y + .12, z, w, .3, .85, 0, .05); box(p, m, x, y + .4, z - .34, w, .42, .18, 0, .05)
    for dx in (-w / 2 + .09, w / 2 - .09): box(p, m, x + dx, y + .38, z, .18, .22, .85, 0, .05)
    for dx in (-w / 2 + .15, w / 2 - .15): box(p, 'oak', x + dx, y, z, .06, .12, .6, 0, .005)

def bed(p, x, y, z, m='linen'):
    box(p, 'oak', x, y, z, 1.55, .26, 2.1, 0, .01); box(p, 'linen', x, y + .26, z, 1.5, .2, 2.04, 0, .04)
    box(p, m, x, y + .45, z + .27, 1.5, .08, 1.45, 0, .03); box(p, 'linen', x, y + .47, z - .72, 1.0, .12, .38, 0, .05); box(p, 'oak', x, y, z - 1.06, 1.6, .9, .06, 0, .01)

# ------------------------------------------------------------------ Global Kitchen, the detailed interior
def kitchen(p, F, R):
    cx, cz, r = -18.6, 1.6, 7.2
    # floor: hinoki boards; built from 0.3 m tiles inside the circle so the baked AO has vertices to land on
    fl = []
    s = .3
    for ix in range(-25, 25):
        for iz in range(-25, 25):
            x0, z0 = cx + ix * s, cz + iz * s
            if all(math.hypot(x0 + dx - cx, z0 + dz - cz) < r - .25 for dx in (0, s) for dz in (0, s)):
                fl.append((x0, z0))
    fp = empty('GlobalKitchen_Floor', p)
    V, Fc, U = BATCH.setdefault((fp.name, 'hinoki'), [[], [], []])
    tile = TILE['hinoki']
    for x0, z0 in fl:                      # top faces only (counter-clockwise seen from above), world-metre UVs
        q = [(x0, z0), (x0, z0 + s), (x0 + s, z0 + s), (x0 + s, z0)]
        idx = []
        for x, z in q:
            V.append((x, .2, z)); U.append((x / tile, z / tile)); idx.append(len(V) - 1)
        Fc.append(tuple(idx))
    prism(p, 'hinoki', disc_outline(cx, cz, r - .05), .16, .038, 0)          # edge board, its top 1 mm under the tiles
    # back wall: plaster inside, oak wainscot, a run of clerestory glass above the kitchen
    for j in range(32):
        a = pi + j * pi / 32; b = a + pi / 32
        xa, za, xb, zb = cx + r * cos(a), cz + r * sin(a), cx + r * cos(b), cz + r * sin(b)
        beam(p, 'plaster', xa, za, xb, zb, .2, 7.2, .2, .0)
        xa2, za2, xb2, zb2 = cx + (r - .11) * cos(a), cz + (r - .11) * sin(a), cx + (r - .11) * cos(b), cz + (r - .11) * sin(b)
        beam(p, 'oak', xa2, za2, xb2, zb2, .2, 1.0, .03, .0)
    # ceiling: hinoki board ceiling with exposed oak beams and a ring beam
    prism(p, 'hinoki', disc_outline(cx, cz, r - .05), 7.2, .05, 0)
    for xx in (-5.4, -3.6, -1.8, 0, 1.8, 3.6, 5.4):
        span = 2 * math.sqrt(max(r * r - xx * xx, 0)) - .5
        box(p, 'oak', cx + xx, 6.86, cz, .14, .34, span, 0, .01)
    box(p, 'oak', cx, 6.7, cz, 13.6, .3, .22, 0, .01)
    # open kitchen along the back: oak base units with drawer reveals, steel worktop, hob, sink, tall units, hood
    kz = cz - 4.3
    box(p, 'oak', cx, .2, kz, 8.4, .86, .64, 0, .006)
    for j in range(12):
        box(p, 'joint', cx - 4.2 + .7 * j + .35 - .002, .25, kz + .321, .004, .76, .002, 0, 0)
    box(p, 'joint', cx, .62, kz + .322, 8.4, .004, .002, 0, 0)
    box(p, 'steel', cx, 1.06, kz + .01, 8.5, .04, .68, 0, .004)
    box(p, 'blackGlass', cx - 1.6, 1.1, kz + .02, .8, .006, .52, 0, .002)
    box(p, 'joint', cx + 1.6, 1.07, kz + .02, .7, .036, .42, 0, .004)
    cyl(p, 'steel', cx + 1.6, 1.1, kz - .22, .015, .3, 8)
    for k, dx in enumerate((-3.75, 3.75)):
        box(p, 'oak', cx + dx, .2, kz - .1, .9, 2.4, .6, 0, .006)
    box(p, 'plaster', cx - 1.6, 2.15, kz - .05, 1.1, .7, .6, 0, .02)               # hood
    for yy in (1.65, 2.15): box(p, 'oak', cx + 1.4, yy, kz - .2, 3.0, .035, .3, 0, .005)   # open shelves
    # serving island with stools
    box(p, 'oak', cx, .2, cz - 2.1, 5.2, .9, .8, 0, .008); box(p, 'oak', cx, 1.1, cz - 2.1, 5.4, .04, .95, 0, .008)
    for dx in (-2.0, -1.0, 0, 1.0, 2.0): stool(p, cx + dx, .2, cz - 1.42)
    # communal tables with benches and chairs, smaller tables near the glass
    for tx, tz in ((cx - 2.5, cz + .5), (cx + 2.5, cz + .5)):
        table_long(p, tx, .2, tz, 3.0, .9)
        bench(p, tx, .2, tz - .7, 2.6)
        for dx in (-1.0, 0, 1.0): chair(p, tx + dx, .2, tz + .7, pi, random.choice((None, None, 'cushionSage', 'cushionClay')))
        for dx in (-1.0, 0, 1.0):
            setting(p, tx + dx, .955, tz - .2, 0); setting(p, tx + dx, .955, tz + .2, pi)
    for k, (tx, tz) in enumerate(((cx - 4.3, cz + 3.6), (cx - 1.4, cz + 4.4), (cx + 1.6, cz + 4.4), (cx + 4.4, cz + 3.4))):
        table_round(p, tx, .2, tz, .42)
        chair(p, tx, .2, tz - .66, 0); chair(p, tx + .55 * (1 if k % 2 else -1), .2, tz + .4, pi + (.9 if k % 2 else -.9))
        setting(p, tx - .1, .945, tz - .1, 0)
    # paper lanterns over the tables
    for x, z in ((cx - 3.5, cz + .5), (cx - 1.5, cz + .5), (cx + 1.5, cz + .5), (cx + 3.5, cz + .5), (cx - 2.8, cz + 3.8), (cx + 2.8, cz + 3.8), (cx, cz - 2.1)):
        lantern(p, x, 2.85, z, .19, ceiling=6.86)
    # people: a cook, diners of different ages, a child, someone arriving
    person(p, cx - 1.6, .2, kz + .65, pi, 'adult', cloth='cloth4')
    person(p, cx + 2.0, .2, kz + .7, pi, 'older', cloth='cloth4')
    for (dx, dz, a, age) in ((-3.5, -.2, 0, 'older'), (-1.5, -.2, 0, 'adult'), (-2.5, 1.2, pi, 'older'), (2.5, -.2, 0, 'adult'), (3.5, 1.2, pi, 'older'), (1.5, -.2, 0, 'child')):
        person(p, cx + dx, .2, cz + dz, a, age, seated=True)
    person(p, cx - 4.3, .2, cz + 2.94, 0, 'older', seated=True)
    person(p, cx + 1.6, .2, cz + 3.74, 0, 'adult', seated=True)
    person(p, cx + 4.9, .2, cz + 1.2, 2.2, 'adult')
    person(p, cx + 5.2, .2, cz + 1.6, 2.4, 'child')
    # ---- the removable kitchen façade: curved glass, slim oak mullions, a clerestory of spaced oak slats
    k = empty('FrontFacade_Kitchen', F)
    n = 36
    for j in range(n):
        a = j * pi / n; b = (j + 1) * pi / n
        beam(k, 'glass', cx + r * cos(a), cz + r * sin(a), cx + r * cos(b), cz + r * sin(b), .2, 3.75, .025, 0)
        box(k, 'oak', cx + r * cos(a), .2, cz + r * sin(a), .05, 3.75, .14, -a + pi / 2, .006)
        beam(k, 'glass', cx + r * cos(a), cz + r * sin(a), cx + r * cos(b), cz + r * sin(b), 4.05, 3.1, .025, 0)
    box(k, 'oak', cx + r, .2, cz, .05, 3.75, .14, pi / 2, .006)
    for j in range(n):
        a = j * pi / n; b = (j + 1) * pi / n
        beam(k, 'alu', cx + r * cos(a), cz + r * sin(a), cx + r * cos(b), cz + r * sin(b), 3.95, .1, .16, 0)
    for j in range(80):
        a = (j + .5) * pi / 80
        box(k, 'oak', cx + (r + .12) * cos(a), 4.05, cz + (r + .12) * sin(a), .045, 3.1, .1, -a + pi / 2, .004)
    return p

# ------------------------------------------------------------------ Poly Haven props
def import_props(kroot):
    cx, cz = -18.6, 1.6; kz = cz - 4.3
    def imp(name, ratio):
        f = PH / name / f'{name}_1k.gltf'
        if not f.exists(): log('MISSING model', f); return None
        before = set(bpy.data.objects)
        bpy.ops.import_scene.gltf(filepath=str(f))
        new = [o for o in bpy.data.objects if o not in before]
        for o in [o for o in new if 'ground' in o.name.lower()]:      # the scan's ground plane is not part of the prop
            new.remove(o); bpy.data.objects.remove(o, do_unlink=True)
        meshes = [o for o in new if o.type == 'MESH']
        for o in meshes:
            if ratio < 1:
                mod = o.modifiers.new('Decimate', 'DECIMATE'); mod.ratio = ratio
                bpy.context.view_layer.objects.active = o
                try: bpy.ops.object.modifier_apply(modifier=mod.name)
                except Exception as e: log('decimate failed', name, e)
        # one parent empty per prop, holding the imported pieces
        holder = bpy.data.objects.new(f'Prop_{name}', None); bpy.context.scene.collection.objects.link(holder)
        for o in new:
            if o.parent is None or o.parent not in new: o.parent = holder
        for o in meshes:
            for ms in o.material_slots:
                if not ms.material or not ms.material.use_nodes: continue
                for nd in ms.material.node_tree.nodes:
                    if nd.type == 'TEX_IMAGE' and nd.image and nd.image.size[0] > 512:
                        nd.image.scale(512, 512)
        log('prop', name, 'objects', len(new), 'tris', sum(len(o.data.polygons) for o in meshes))
        return holder
    def place(src, x, y, z, rot=0., s=1.):
        if src is None: return
        h = src if not src.get('_used') else dup(src)
        src['_used'] = 1
        h.parent = kroot
        h.location = (x, -z, y); h.rotation_euler = (0, 0, rot); h.scale = (s, s, s)
    def dup(src):
        h = bpy.data.objects.new(src.name + '_i', None); bpy.context.scene.collection.objects.link(h)
        for c in src.children:
            cc = c.copy(); bpy.context.scene.collection.objects.link(cc); cc.parent = h   # linked mesh data
        return h
    bowl = imp('wooden_bowl_02', .45); jug = imp('jug_01', .5); vase = imp('ceramic_vase_02', .35)
    pot = imp('pot_enamel_01', .4); board = imp('wooden_cutting_board', .5); plant = imp('potted_plant_04', .6)
    for dx in (-2.5, 2.5):
        place(bowl, cx + dx - .5, .955, cz + .5, random.uniform(0, 6)); place(bowl, cx + dx + .6, .955, cz + .5, random.uniform(0, 6))
        place(jug, cx + dx, .955, cz + .5, 1.2)
    place(pot, cx - 1.75, 1.106, kz + .05, .4); place(pot, cx - 1.4, 1.106, kz + .1, 2.0)
    place(board, cx + .2, 1.1, kz + .05, .1); place(board, cx - .1, 1.14, cz - 2.1, 1.6)
    for dx in (.2, .7, 1.2, 1.9, 2.5): place(vase, cx + 1.4 + dx - 1.3, 1.685, kz - .2, random.uniform(0, 6), .8)
    place(jug, cx + 1.0, 2.185, kz - .2, 0); place(jug, cx + 2.2, 2.185, kz - .2, 2.0)
    for x, z in ((cx - 4.3, cz + 3.6), (cx + 4.4, cz + 3.4), (cx, cz - 2.1)): place(plant, x + .15, .945 if z != cz - 2.1 else 1.14, z + .1, random.uniform(0, 6), 1.1)

# ------------------------------------------------------------------ batches -> objects
def realize():
    import bmesh as _bm
    made = 0; tris = 0
    for (pname, key), (V, Fc, U) in BATCH.items():
        if not Fc: continue
        me = bpy.data.meshes.new(f'{pname}_{key}')
        me.from_pydata([(x, -z, y) for x, y, z in V], [], Fc)
        me.validate()
        uv = me.uv_layers.new(name='UVMap')
        for li, loop in enumerate(me.loops): uv.data[li].uv = U[loop.vertex_index]
        me.update()
        o = bpy.data.objects.new(f'{pname}_{key}', me); bpy.context.scene.collection.objects.link(o)
        o.parent = bpy.data.objects[pname]; me.materials.append(MATS[key])
        made += 1; tris += sum(len(pg.vertices) - 2 for pg in me.polygons)
    log('meshes', made, 'triangles (own geometry)', tris)

# ------------------------------------------------------------------ baked AO for the kitchen (vertex colours)
def bake_kitchen_ao(G):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'; sc.cycles.samples = 48
    try: sc.cycles.device = 'CPU'
    except Exception: pass
    if sc.world is None: sc.world = bpy.data.worlds.new('World')
    sc.world.light_settings.distance = .9
    hidden = []
    for k in ('FrontFacade', 'SideFacade'):
        for o in G[k].children_recursive:
            if not o.hide_render: o.hide_render = True; hidden.append(o)
    skip = ('paper', 'glass', 'GlobalKitchen_plaster', 'GlobalKitchen_hinoki', 'GlobalKitchen_cord')
    targets = [o for o in G['GlobalKitchen'].children_recursive if o.type == 'MESH' and not any(k in o.name for k in skip)]
    bpy.ops.object.select_all(action='DESELECT')
    for o in targets:
        if 'AO' not in o.data.color_attributes:
            o.data.color_attributes.new('AO', 'BYTE_COLOR', 'POINT')
        o.data.color_attributes.active_color = o.data.color_attributes['AO']
        try: o.data.color_attributes.render_color_index = o.data.color_attributes.active_color_index
        except Exception: pass
        o.select_set(True)
    bpy.context.view_layer.objects.active = targets[0]
    t = time.time()
    bpy.ops.object.bake(type='AO', target='VERTEX_COLORS', use_clear=True)
    log('AO baked on', len(targets), 'kitchen meshes in', round(time.time() - t, 1), 's')
    for o in hidden: o.hide_render = False

# ------------------------------------------------------------------ export
def export():
    path = OUT / 'integrated-residence-v2.gltf'
    kw = dict(filepath=str(path), export_format='GLTF_SEPARATE', export_texture_dir='v2-textures', export_yup=True,
              export_apply=True, export_extras=True, export_materials='EXPORT', export_image_format='JPEG',
              export_jpeg_quality=88, export_vertex_color='ACTIVE', export_all_vertex_colors=False, use_selection=False)
    for _ in range(8):
        try:
            bpy.ops.export_scene.gltf(**kw); log('exported', path); return
        except TypeError as e:
            msg = str(e); bad = [k for k in list(kw) if f'"{k}"' in msg]
            if not bad: raise
            for k in bad: kw.pop(k); log('exporter has no option', bad)
    raise RuntimeError('export failed')

def main():
    clean(); make_materials()
    root, G = build()
    realize()
    try: import_props(G['GlobalKitchen'])
    except Exception: log('props failed', traceback.format_exc())
    missing = [k for k in KEYS if k not in bpy.data.objects]
    log('components', len(KEYS) - len(missing), 'of', len(KEYS), 'missing', missing)
    try: bake_kitchen_ao(G)
    except Exception: log('AO bake failed', traceback.format_exc())
    export()
    sc = bpy.context.scene
    if sc.world is None: sc.world = bpy.data.worlds.new('World')
    sc.world.color = (.24, .24, .24)
    def aim(obj, point): obj.rotation_euler = (Vector(point) - obj.location).to_track_quat('-Z', 'Y').to_euler()
    for name, pos, power, size, color in (('Key', (-34, -42, 58), 26000, 24, (1, .88, .74)), ('Fill', (32, -12, 34), 11000, 22, (.77, .85, 1))):
        d = bpy.data.lights.new(name, 'AREA'); d.energy = power; d.shape = 'DISK'; d.size = size; d.color = color
        o = bpy.data.objects.new(name, d); sc.collection.objects.link(o); o.location = pos; aim(o, (-2, 0, 10))
    cd = bpy.data.cameras.new('PreviewCamera'); cam = bpy.data.objects.new('PreviewCamera', cd); sc.collection.objects.link(cam)
    cam.location = (42, -78, 37); aim(cam, (-4, -1, 10)); cd.type = 'ORTHO'; cd.ortho_scale = 56; sc.camera = cam
    bpy.ops.wm.save_as_mainfile(filepath=str(OUT / 'integrated-residence-v2.blend'))
    log('saved', OUT / 'integrated-residence-v2.blend')

try:
    main(); log('DONE')
except Exception:
    log('FAILED', traceback.format_exc())
finally:
    flush_log()
