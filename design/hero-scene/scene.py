"""Kožené právnické desky — procedurální scéna pro úvodní animaci.
blender -b -P scene.py -- <mode> <outdir> [frames] ; mode: test | anim
Jednotka scény = 10 cm.
"""
import bpy, math, sys, os, random
import numpy as np
from mathutils import Vector, Matrix, Quaternion

argv = sys.argv[sys.argv.index('--') + 1:]
MODE, OUT = argv[0], argv[1]
FRAMES = [int(x) for x in argv[2].split(',')] if len(argv) > 2 else None
HERE = os.path.dirname(os.path.abspath(__file__))
FPS, TOTAL = 30, 150

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ── rozměry ────────────────────────────────────────────────────────────────
W, H, T = 2.42, 3.24, 0.075        # deska, výška, tloušťka kůže
L = 0.44                           # šířka hřbetu (oblouk)
Z0 = T / 2
rng = random.Random(4)

# ── ohyb: s = délka po oblouku, n = odsazení k vnitřní straně ──────────────
def make_path(theta, flex):
    """Vrátí funkci (s, n) -> (x, z). s<0 leží vpravo na stole."""
    ds = 0.01
    ss = np.arange(0, L + W + 0.2, ds)
    phi = np.where(ss <= L, theta * ss / L, theta + flex * np.maximum(ss - L, 0) ** 1.5)
    x = np.concatenate([[0], np.cumsum(-np.cos(phi[:-1]) * ds)])
    z = Z0 + np.concatenate([[0], np.cumsum(np.sin(phi[:-1]) * ds)])
    def f(s, n):
        s = np.asarray(s, float); n = np.asarray(n, float)
        sp = np.clip(s, 0, ss[-1])
        px = np.interp(sp, ss, x); pz = np.interp(sp, ss, z); ph = np.interp(sp, ss, phi)
        px = np.where(s < 0, -s, px)
        return px + n * np.sin(ph), pz + n * np.cos(ph)
    return f

deform = []   # (mesh, s, y, n)

def new_obj(name, verts, faces, mat, smooth=True, uv=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    if smooth:
        me.polygons.foreach_set('use_smooth', [True] * len(me.polygons))
    if uv is not None:
        lay = me.uv_layers.new(name='flat')
        idx = np.empty(len(me.loops), int); me.loops.foreach_get('vertex_index', idx)
        lay.data.foreach_set('uv', np.asarray(uv, float)[idx].ravel())
    ob = bpy.data.objects.new(name, me)
    sc.collection.objects.link(ob)
    if mat: me.materials.append(mat)
    return ob

def sheet(name, s0, s1, y0, y1, n0, n1, mat, r=0.12, e=0.035, res=0.03, puff=0.0, thin=None):
    """Plát se zaoblenými rohy i hranami v souřadnicích (s, y, n)."""
    def axis(a, b):
        ln = b - a
        edge = [0, .0015, .005, .011, .02, e, e * 1.6, r * .7, r]
        mid = list(np.linspace(r, ln - r, max(4, int((ln - 2 * r) / res)))[1:-1])
        return np.array(sorted(set([a + q for q in edge] + [a + q for q in mid] + [b - q for q in edge])))
    S = axis(s0, s1); V = axis(-1, 1) if False else None
    cy, hy = (y0 + y1) / 2, (y1 - y0) / 2
    Yv = axis(y0, y1) - cy
    Yv = Yv / hy
    ds = np.minimum(S - s0, s1 - S)
    hh = np.where(ds < r, hy - (r - np.sqrt(np.maximum(0, r * r - (r - ds) ** 2))), hy)
    SS, VV = np.meshgrid(S, Yv, indexing='ij'); HHs = hh[:, None] * np.ones_like(VV)
    YY = cy + VV * HHs
    # vzdálenost k okraji
    qx = np.abs(SS - (s0 + s1) / 2) - (s1 - s0) / 2 + r; qy = np.abs(YY - cy) - hy + r
    d = -(np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - r)
    d = np.maximum(d, 0)
    f = np.sqrt(np.maximum(0, 1 - (1 - np.minimum(d / e, 1)) ** 2))
    mid, half = (n0 + n1) / 2, (n1 - n0) / 2
    pf = puff * np.clip((d - 0.05) / 0.5, 0, 1) ** 0.6
    th = np.ones_like(SS)
    if thin is not None: th = thin(SS)
    top = mid + half * f * th; bot = mid - (half * f + pf) * th
    nx, ny = SS.shape
    s = np.concatenate([SS.ravel(), SS.ravel()]); y = np.concatenate([YY.ravel(), YY.ravel()])
    n = np.concatenate([top.ravel(), bot.ravel()])
    faces = []; N = nx * ny
    for i in range(nx - 1):
        for j in range(ny - 1):
            a, b, c, dd = i * ny + j, (i + 1) * ny + j, (i + 1) * ny + j + 1, i * ny + j + 1
            faces.append((a, dd, c, b)); faces.append((N + a, N + b, N + c, N + dd))
    ob = new_obj(name, np.stack([s, y, n], 1), faces, mat, uv=np.stack([s, y], 1))
    deform.append((ob.data, s, y, n))
    return ob

# ── materiály ──────────────────────────────────────────────────────────────
class M:
    def __init__(s, name):
        s.m = bpy.data.materials.new(name)
        try: s.m.use_nodes = True
        except Exception: pass
        s.t = s.m.node_tree; s.b = next(n for n in s.t.nodes if n.type == 'BSDF_PRINCIPLED')
    def n(s, kind, **kw):
        nd = s.t.nodes.new(kind)
        for k, v in kw.items():
            if k.startswith('i_'): nd.inputs[k[2:].replace('_', ' ')].default_value = v
            else: setattr(nd, k, v)
        return nd
    def l(s, a, b): s.t.links.new(a, b)
    def set(s, **kw):
        for k, v in kw.items(): s.b.inputs[k.replace('_', ' ')].default_value = v
        return s
    def math(s, op, a, b=0.0, c=None):
        nd = s.t.nodes.new('ShaderNodeMath'); nd.operation = op
        for i, v in enumerate([a, b] + ([c] if c is not None else [])):
            if isinstance(v, (int, float)): nd.inputs[i].default_value = v
            else: s.l(v, nd.inputs[i])
        return nd.outputs[0]

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(x / 12.92 if x <= .04045 else ((x + .055) / 1.055) ** 2.4 for x in c) + (1,)

def leather(name, base, dark, gold_frame=False):
    m = M(name); uv = m.n('ShaderNodeUVMap', uv_map='flat').outputs[0]
    warp = m.n('ShaderNodeTexNoise', i_Scale=7.0, i_Detail=3.0); m.l(uv, warp.inputs['Vector'])
    mixv = m.n('ShaderNodeVectorMath', operation='MULTIPLY_ADD'); m.l(warp.outputs[1], mixv.inputs[0])
    mixv.inputs[1].default_value = (.05, .05, 0); m.l(uv, mixv.inputs[2])
    v1 = m.n('ShaderNodeTexVoronoi', feature='SMOOTH_F1', i_Scale=44.0); v1.inputs['Smoothness'].default_value = .35
    v2 = m.n('ShaderNodeTexVoronoi', feature='DISTANCE_TO_EDGE', i_Scale=30.0)
    nz = m.n('ShaderNodeTexNoise', i_Scale=95.0, i_Detail=4.0)
    big = m.n('ShaderNodeTexNoise', i_Scale=1.7, i_Detail=4.0)
    for t in (v1, v2, nz, big): m.l(mixv.outputs[0], t.inputs['Vector'])
    edge = m.math('MINIMUM', m.math('MULTIPLY', v2.outputs['Distance'], 5.0), 1.0)
    h = m.math('ADD', m.math('MULTIPLY', m.math('SUBTRACT', 1.0, v1.outputs['Distance']), .55), m.math('MULTIPLY', edge, .34))
    h = m.math('ADD', h, m.math('MULTIPLY', nz.outputs[0], .22))
    ramp = m.n('ShaderNodeMix', data_type='RGBA'); m.l(big.outputs[0], ramp.inputs[0])
    ramp.inputs[6].default_value = srgb(dark); ramp.inputs[7].default_value = srgb(base)
    mul = m.n('ShaderNodeMix', data_type='RGBA', blend_type='MULTIPLY'); mul.inputs[0].default_value = .34
    m.l(ramp.outputs[2], mul.inputs[6]); cr = m.n('ShaderNodeCombineColor')
    for i in range(3): m.l(edge, cr.inputs[i])
    m.l(cr.outputs[0], mul.inputs[7])
    col = mul.outputs[2]; rough = m.math('ADD', .36, m.math('MULTIPLY', big.outputs[0], .16))
    bump = m.n('ShaderNodeBump'); bump.inputs['Strength'].default_value = .34; bump.inputs['Distance'].default_value = .012
    if gold_frame:
        sep = m.n('ShaderNodeSeparateXYZ'); m.l(uv, sep.inputs[0])
        def sdf(cx, cy, hx, hy, r):
            qx = m.math('ADD', m.math('SUBTRACT', m.math('ABSOLUTE', m.math('SUBTRACT', sep.outputs[0], cx)), hx), r)
            qy = m.math('ADD', m.math('SUBTRACT', m.math('ABSOLUTE', m.math('SUBTRACT', sep.outputs[1], cy)), hy), r)
            a, b = m.math('MAXIMUM', qx, 0.0), m.math('MAXIMUM', qy, 0.0)
            ln = m.math('SQRT', m.math('ADD', m.math('MULTIPLY', a, a), m.math('MULTIPLY', b, b)))
            return m.math('SUBTRACT', m.math('ADD', ln, m.math('MINIMUM', m.math('MAXIMUM', qx, qy), 0.0)), r)
        c = L + W / 2 + .02
        d = sdf(c, 0, W / 2 - .06, H / 2, .12)
        def band(at, w):
            return m.math('LESS_THAN', m.math('ABSOLUTE', m.math('ADD', d, at)), w)
        g = m.math('MAXIMUM', band(.235, .0105), band(.272, .0048))
        geo = m.n('ShaderNodeNewGeometry')
        gm = m.n('ShaderNodeMix', data_type='RGBA'); m.l(g, gm.inputs[0]); m.l(col, gm.inputs[6]); gm.inputs[7].default_value = srgb('#d9ae5a')
        col = gm.outputs[2]
        m.l(g, m.b.inputs['Metallic'])
        rough = m.math('ADD', m.math('MULTIPLY', rough, m.math('SUBTRACT', 1.0, g)), m.math('MULTIPLY', g, .27))
        h = m.math('SUBTRACT', m.math('MULTIPLY', h, m.math('SUBTRACT', 1.0, m.math('MULTIPLY', g, .75))), m.math('MULTIPLY', g, .6))
        # rýha pod prošíváním kolem celého plátu
        dd = sdf(L / 2, 0, W + L / 2, H / 2, .12)
        gro = m.math('SMOOTH_MIN', m.math('MULTIPLY', m.math('ABSOLUTE', m.math('ADD', dd, .105)), 26.0), 1.0, .3)
        h = m.math('ADD', h, m.math('MULTIPLY', gro, .9))
    m.l(h, bump.inputs['Height']); m.l(bump.outputs[0], m.b.inputs['Normal'])
    m.l(col, m.b.inputs['Base Color']); m.l(rough, m.b.inputs['Roughness'])
    m.set(Coat_Weight=.18, Coat_Roughness=.32)
    return m.m

def suede(name, col):
    m = M(name); uv = m.n('ShaderNodeUVMap', uv_map='flat').outputs[0]
    n1 = m.n('ShaderNodeTexNoise', i_Scale=160.0, i_Detail=3.0); n2 = m.n('ShaderNodeTexNoise', i_Scale=2.2, i_Detail=5.0)
    m.l(uv, n1.inputs['Vector']); m.l(uv, n2.inputs['Vector'])
    mx = m.n('ShaderNodeMix', data_type='RGBA'); m.l(n2.outputs[0], mx.inputs[0])
    c = srgb(col); mx.inputs[6].default_value = tuple(x * .72 for x in c[:3]) + (1,); mx.inputs[7].default_value = tuple(x * 1.25 for x in c[:3]) + (1,)
    m.l(mx.outputs[2], m.b.inputs['Base Color'])
    b = m.n('ShaderNodeBump'); b.inputs['Strength'].default_value = .25; b.inputs['Distance'].default_value = .006
    m.l(n1.outputs[0], b.inputs['Height']); m.l(b.outputs[0], m.b.inputs['Normal'])
    m.set(Roughness=.92, Sheen_Weight=.35, Sheen_Roughness=.4); m.b.inputs['Sheen Tint'].default_value = srgb('#5f7fb5')
    return m.m

def metal(name, col, rough):
    m = M(name); m.set(Metallic=1.0, Roughness=rough); m.b.inputs['Base Color'].default_value = srgb(col); return m.m

COG = leather('leather', '#6b3a1e', '#3a1c0e', gold_frame=True)
COG2 = leather('leather2', '#653619', '#361a0c')
NAVY = suede('lining', '#15294a')
GOLD = metal('gold', '#e0b560', .22)
FOIL = metal('foil', '#dcb05a', .30)
thr = M('thread'); thr.set(Roughness=.6); thr.b.inputs['Base Color'].default_value = srgb('#c99a52'); THREAD = thr.m
lac = M('lacquer'); lac.set(Roughness=.12, Coat_Weight=1.0, Coat_Roughness=.03); lac.b.inputs['Base Color'].default_value = srgb('#0a1830'); LACQ = lac.m
ink = M('ink'); ink.set(Roughness=.6, Specular_IOR_Level=.1); ink.b.inputs['Base Color'].default_value = srgb('#050d2a'); INK = ink.m

pp = M('paper'); im = pp.n('ShaderNodeTexImage'); im.image = bpy.data.images.load(os.path.join(HERE, 'page.png')); im.interpolation = 'Cubic'
pp.l(im.outputs[0], pp.b.inputs['Base Color']); fib = pp.n('ShaderNodeTexNoise', i_Scale=260.0, i_Detail=4.0)
tc = pp.n('ShaderNodeTexCoord'); pp.l(tc.outputs['UV'], fib.inputs['Vector']); bb = pp.n('ShaderNodeBump'); bb.inputs['Strength'].default_value = .12; bb.inputs['Distance'].default_value = .002
pp.l(fib.outputs[0], bb.inputs['Height']); pp.l(bb.outputs[0], pp.b.inputs['Normal']); pp.set(Roughness=.72); PAPER = pp.m
pl = M('plain'); pl.set(Roughness=.8); pl.b.inputs['Base Color'].default_value = srgb('#efe8d8'); PLAIN = pl.m

# stůl: temná námořnická deska s jemnou texturou
tb = M('desk'); to = tb.n('ShaderNodeTexCoord')
g1 = tb.n('ShaderNodeTexNoise', i_Scale=1.1, i_Detail=6.0); mp = tb.n('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (.35, 5.0, 1)
tb.l(to.outputs['Object'], mp.inputs['Vector']); tb.l(mp.outputs[0], g1.inputs['Vector'])
mx = tb.n('ShaderNodeMix', data_type='RGBA'); tb.l(g1.outputs[0], mx.inputs[0]); mx.inputs[6].default_value = srgb('#0e1f39'); mx.inputs[7].default_value = srgb('#112442')
tb.l(mx.outputs[2], tb.b.inputs['Base Color'])
b2 = tb.n('ShaderNodeBump'); b2.inputs['Strength'].default_value = .08; b2.inputs['Distance'].default_value = .01; tb.l(g1.outputs[0], b2.inputs['Height']); tb.l(b2.outputs[0], tb.b.inputs['Normal'])
tb.set(Roughness=.78, Specular_IOR_Level=.22)
new_obj('desk', [(-40, -40, 0), (40, -40, 0), (40, 40, 0), (-40, 40, 0)], [(0, 1, 2, 3)], tb.m, smooth=False)

# ── desky ──────────────────────────────────────────────────────────────────
def thin(S):
    g = lambda c, w: np.exp(-((S - c) / w) ** 2)
    return 1 - .42 * (g(-.03, .035) + g(L + .03, .035)) - .12 * ((S > 0) & (S < L))
sheet('cover', -W, L + W, -H / 2, H / 2, -T / 2, T / 2, COG, r=.12, e=.034, res=.022, puff=.022, thin=thin)
IN = T / 2
sheet('lin_r', -(W - .17), -.06, -H / 2 + .17, H / 2 - .17, IN - .006, IN + .012, NAVY, r=.05, e=.01, res=.08)
sheet('lin_l', L + .06, L + W - .17, -H / 2 + .17, H / 2 - .17, IN - .006, IN + .012, NAVY, r=.05, e=.01, res=.08)
# kapsa vlevo + zasunutý list
sheet('tuck', L + .34, L + .34 + 1.72, -1.2, .92, IN + .013, IN + .018, PLAIN, r=.02, e=.002, res=.08)
sheet('pocket', L + .06, L + W - .17, -H / 2 + .17, -.18, IN + .010, IN + .046, COG2, r=.06, e=.018, res=.05)

# prošívání
def rrpath(s0, s1, y0, y1, r, step):
    segs = [((s0 + r, y0), (s1 - r, y0)), ((s1, y0 + r), (s1, y1 - r)), ((s1 - r, y1), (s0 + r, y1)), ((s0, y1 - r), (s0, y0 + r))]
    cen = [(s1 - r, y0 + r, -90), (s1 - r, y1 - r, 0), (s0 + r, y1 - r, 90), (s0 + r, y0 + r, 180)]
    pts = []
    for (a, b), (cx, cy, st) in zip(segs, cen):
        ln = math.dist(a, b); k = max(2, int(ln / .01))
        pts += [(a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k) for i in range(k)]
        pts += [(cx + r * math.cos(math.radians(st + 90 * i / 14)), cy + r * math.sin(math.radians(st + 90 * i / 14))) for i in range(14)]
    P = np.array(pts); d = np.concatenate([[0], np.cumsum(np.hypot(*(np.diff(P, axis=0).T)))])
    q = np.arange(0, d[-1], step)
    x, y = np.interp(q, d, P[:, 0]), np.interp(q, d, P[:, 1]); q2 = q + .01
    return x, y, np.arctan2(np.interp(q2, d, P[:, 1]) - y, np.interp(q2, d, P[:, 0]) - x)

def stitches(name, path, n, ln=.058, rad=.0095):
    X, Y, A = path; V = []; F = []; ns, nr = 7, 8
    for x, y, a in zip(X, Y, A):
        o = len(V); a += .16; jl = ln * rng.uniform(.94, 1.04)
        for i in range(ns):
            u = -1 + 2 * i / (ns - 1); rr = rad * math.sqrt(max(.02, 1 - abs(u) ** 5)); lift = -.006 * u * u
            for j in range(nr):
                t = 2 * math.pi * j / nr; lx, ly = u * jl / 2, rr * math.cos(t)
                V.append((x + lx * math.cos(a) - ly * math.sin(a), y + lx * math.sin(a) + ly * math.cos(a), n + (rr * math.sin(t) + lift) * (1 if n > 0 else -1)))
        for i in range(ns - 1):
            for j in range(nr):
                F.append((o + i * nr + j, o + i * nr + (j + 1) % nr, o + (i + 1) * nr + (j + 1) % nr, o + (i + 1) * nr + j))
    V = np.array(V); ob = new_obj(name, V, F, THREAD); deform.append((ob.data, V[:, 0], V[:, 1], V[:, 2]))
p = rrpath(-W + .105, L + W - .105, -H / 2 + .105, H / 2 - .105, .07, .076)
stitches('st_in', p, IN + .001); stitches('st_out', p, -(IN + .012))
xs = np.arange(L + .13, L + W - .24, .076); stitches('st_pocket', (xs, np.full_like(xs, -.25), np.zeros_like(xs)), IN + .048)

# ražba na přední desce
def foil_text(txt, size, cx, cy, track=1.0, font='C:/Windows/Fonts/georgia.ttf'):
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = txt; cu.size = size; cu.font = bpy.data.fonts.load(font)
    cu.align_x = 'CENTER'; cu.align_y = 'CENTER'; cu.space_character = track; cu.extrude = .006; cu.bevel_depth = .0028; cu.bevel_resolution = 2; cu.resolution_u = 8
    ob = bpy.data.objects.new('t', cu); sc.collection.objects.link(ob); bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(ob.evaluated_get(bpy.context.evaluated_depsgraph_get())); bpy.data.objects.remove(ob)
    o2 = bpy.data.objects.new('foil', me); sc.collection.objects.link(o2); me.materials.clear(); me.materials.append(FOIL)
    c = np.empty(len(me.vertices) * 3); me.vertices.foreach_get('co', c); c = c.reshape(-1, 3)
    deform.append((me, cx + c[:, 0], cy + c[:, 1], -(IN + .0215 + c[:, 2] * .7)))
CX = L + W / 2 + .02
foil_text('SmlouvaHned', .285, CX, .12, 1.03)
foil_text('SMLOUVY A DOKUMENTY', .078, CX, -.17, 1.38)

# ── papír ──────────────────────────────────────────────────────────────────
PW, PH = 2.1, 2.97; PX, PY = .06 + .09, 0
Zp = Z0 + IN + .012
def page(name, mat, z, dx, dy, rot, curl=0.0):
    nx, ny = 60, 84; V = []; UV = []
    for i in range(nx + 1):
        for j in range(ny + 1):
            u, v = i / nx, j / ny; x, y = (u - .5) * PW, (v - .5) * PH
            c = curl * (max(0, u + v - 1.45) ** 2 * .55 + max(0, u - v - .62) ** 2 * .8) + curl * .004 * math.sin(u * 5 + v * 2)
            X = x * math.cos(rot) - y * math.sin(rot) + PX + PW / 2 + dx; Y = x * math.sin(rot) + y * math.cos(rot) + PY + dy
            V.append((X, Y, z + c)); UV.append((u, v))
    F = [(i * (ny + 1) + j, (i + 1) * (ny + 1) + j, (i + 1) * (ny + 1) + j + 1, i * (ny + 1) + j + 1) for i in range(nx) for j in range(ny)]
    return new_obj(name, V, F, mat, uv=UV)
for k in range(6):
    page(f'under{k}', PLAIN, Zp + .002 + k * .0042, rng.uniform(-.012, .016), rng.uniform(-.014, .012), rng.uniform(-.004, .004))
ZT = Zp + .030
page('contract', PAPER, ZT, 0, 0, 0, curl=.5)
# kožené rožky
def corner(name, sx, sy):
    x, y = PX + (PW + .035 if sx > 0 else -.035), PY + sy * (PH / 2 + .035); a = .40
    pts = [(x, y), (x - sx * a, y), (x, y - sy * a)]; z = ZT + .012
    V = []; n = 14
    for i in range(n + 1):
        for j in range(n + 1 - i):
            u, v = i / n, j / n; V.append((pts[0][0] + (pts[1][0] - x) * u, pts[0][1] + (pts[2][1] - y) * v, z + .012 * min(1, 6 * min(u + .02, v + .02, 1 - u - v + .02))))
    idx = lambda i, j: sum(n + 1 - q for q in range(i)) + j
    F = []
    for i in range(n):
        for j in range(n - i):
            F.append((idx(i, j), idx(i + 1, j), idx(i, j + 1)))
            if j < n - i - 1: F.append((idx(i + 1, j), idx(i + 1, j + 1), idx(i, j + 1)))
    ob = new_obj(name, V, F, COG2, uv=[(v[0], v[1]) for v in V]); md = ob.modifiers.new('s', 'SOLIDIFY'); md.thickness = .02; md.offset = 1
corner('c1', 1, 1); corner('c2', 1, -1)

# ── podpis (smyšlený tah, ne podpis skutečné osoby) ────────────────────────
def crom(P, k=26):
    P = np.array(P, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(P) - 2):
        for t in np.linspace(0, 1, k, endpoint=False):
            a, b, c, d = P[i - 1:i + 3]
            o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o + [P[-2]])
s1 = crom([(.10, .30), (.16, .37), (.13, .20), (.06, .02), (.01, -.04), (.00, .02), (.10, .10), (.24, .24), (.30, .36), (.25, .38), (.20, .27), (.23, .12), (.30, .05),
           (.36, .10), (.385, .155), (.37, .075), (.42, .055), (.455, .14), (.47, .075), (.52, .06), (.56, .15), (.55, .06), (.62, .07), (.68, .22), (.70, .34), (.665, .34),
           (.655, .16), (.70, .06), (.76, .10), (.79, .15), (.775, .07), (.84, .07), (.95, .115), (1.06, .10)])
s2 = crom([(1.10, .02), (.80, -.045), (.42, -.055), (.16, -.03), (.30, -.005), (.62, -.012), (.98, .045), (1.16, .10)])
SIG = (PX + PW * (1 - 300 / 2480) - .76 + .0, PY + PH / 2 - PH * 2960 / 3508 + .035)
def stroke(P):
    P = P * np.array([.66, .62]); P[:, 0] += .10 * P[:, 1]; P = P + np.array(SIG)
    d = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))]); return P, d
STROKES = [stroke(s1), stroke(s2)]
# časování: rychlost podle křivosti
def speedmap(P, d):
    a = np.unwrap(np.arctan2(np.gradient(P[:, 1]), np.gradient(P[:, 0]))); k = np.abs(np.gradient(a) / np.maximum(np.gradient(d), 1e-5))
    k = np.convolve(np.pad(k, 6, mode='edge'), np.ones(13) / 13, 'valid'); v = 1 / (1 + .045 * k)
    v *= np.minimum(1, .35 + 8 * np.minimum(d, d[-1] - d)); t = np.concatenate([[0], np.cumsum(np.diff(d) / ((v[1:] + v[:-1]) / 2))]); return t / t[-1], v
TM = [speedmap(*s) for s in STROKES]
inkobs = []
for i in range(2):
    ob = new_obj(f'ink{i}', [(0, 0, -5), (0, .001, -5), (.001, 0, -5)], [(0, 1, 2)], INK, smooth=False); inkobs.append(ob)
def set_ink(i, prog):
    P, d = STROKES[i]; ob = inkobs[i]; me = ob.data; me.clear_geometry()
    if prog <= 0: ob.hide_render = True; return
    ob.hide_render = False; Lc = d[-1] * prog; k = max(2, np.searchsorted(d, Lc))
    Q = P[:k].copy(); end = np.array([np.interp(Lc, d, P[:, 0]), np.interp(Lc, d, P[:, 1])]); Q = np.vstack([Q, end])
    tan = np.gradient(Q, axis=0); tan /= np.maximum(np.hypot(*tan.T), 1e-9)[:, None]; nor = np.stack([-tan[:, 1], tan[:, 0]], 1)
    down = np.clip(-tan[:, 1], 0, 1); w = .0064 + .0066 * down
    dq = np.minimum(np.concatenate([[0], np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]), 1); w = w * np.minimum(1, .4 + dq * 18)
    if prog >= 1: rem = Lc - dq; w = w * np.clip(.25 + rem * 12, 0, 1)
    z = ZT + .0045 + .0006 * i
    V = [(*(q + n * ww), z) for q, n, ww in zip(Q, nor, w)] + [(*(q - n * ww), z) for q, n, ww in zip(Q, nor, w)]; m = len(Q)
    me.from_pydata(V, [], [(j, j + 1, m + j + 1, m + j) for j in range(m - 1)]); me.materials.clear(); me.materials.append(INK)

# ── plnicí pero (hrot v počátku, osa +Z) ───────────────────────────────────
pen = bpy.data.objects.new('pen', None); sc.collection.objects.link(pen); pen.rotation_mode = 'QUATERNION'
def lathe(name, prof, mat, seg=72):
    V = [(r * math.cos(2 * math.pi * j / seg), r * math.sin(2 * math.pi * j / seg), z) for r, z in prof for j in range(seg)]
    F = [(i * seg + j, i * seg + (j + 1) % seg, (i + 1) * seg + (j + 1) % seg, (i + 1) * seg + j) for i in range(len(prof) - 1) for j in range(seg)]
    ob = new_obj(name, V, F, mat); ob.parent = pen; return ob
def rd(z0, z1, r0, r1, k=10): return [(r0 + (r1 - r0) * (3 * t * t - 2 * t ** 3), z0 + (z1 - z0) * t) for t in np.linspace(0, 1, k)]
# hrot pera
V = []; F = []; nu, nv = 40, 17
for i in range(nu + 1):
    u = i / nu; z = .235 * u; hw = .0035 + .050 * (u ** .82) * (1 - .10 * u); R = .062
    for j in range(nv):
        a = (j / (nv - 1) * 2 - 1); ang = a * min(1.35, hw / R)
        x = R * math.sin(ang); y = R * math.cos(ang) - R + .012 + .036 * u
        V.append((x, y, z))
hole = lambda i, j: False
for i in range(nu):
    for j in range(nv - 1): F.append((i * nv + j, i * nv + j + 1, (i + 1) * nv + j + 1, (i + 1) * nv + j))
nib = new_obj('nib', V, F, GOLD); nib.parent = pen; sm = nib.modifiers.new('s', 'SOLIDIFY'); sm.thickness = .006
blk = M('feed'); blk.set(Roughness=.35); blk.b.inputs['Base Color'].default_value = (.004, .005, .007, 1)
slit = new_obj('slit', [(-.0012, .016, .012), (.0012, .016, .012), (.0012, .046, .15), (-.0012, .046, .15)], [(0, 1, 2, 3)], blk.m, smooth=False); slit.parent = pen
hv = [(.009 * math.cos(t), .0505, .155 + .009 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 25)[:-1]]
ho = new_obj('hole', hv, [tuple(range(24))], blk.m, smooth=False); ho.parent = pen
lathe('feedb', rd(.05, .23, .004, .030), blk.m).location = (0, -.004, 0)
lathe('ring0', [(.0, .222), (.047, .222), (.051, .226), (.052, .236), (.049, .242)], GOLD)
lathe('grip', rd(.24, .62, .049, .064, 14) + [(.066, .63), (.066, .64)], LACQ)
lathe('ring1', [(.066, .638), (.0745, .640), (.077, .648), (.077, .672), (.0745, .680), (.074, .681)], GOLD)
lathe('barrel', [(.074, .68), (.0775, .69)] + rd(.70, 1.35, .078, .080) + rd(1.36, 1.92, .080, .060, 14) + [(.058, 1.925)], LACQ)
lathe('ring2', [(.057, 1.922), (.0615, 1.924), (.0615, 1.95), (.057, 1.953)], GOLD)
lathe('end', [(.057, 1.95), (.055, 1.965), (.050, 1.99), (.038, 2.012), (.020, 2.024), (.0001, 2.028)], LACQ)

def quat_axis(axis, roll):
    axis = Vector(axis).normalized(); q = Vector((0, 0, 1)).rotation_difference(axis)
    return Quaternion(axis, roll) @ q
Q_WRITE = quat_axis((.50, -.36, .80), math.radians(38))
Q_REST = quat_axis((.86, .51, .006), math.radians(-60))
P_REST = Vector((PX + .30, -.98, ZT + .078))

# ── časová osa (s) ─────────────────────────────────────────────────────────
def ss_(a, b, t): t = min(1, max(0, (t - a) / (b - a))); return t * t * t * (t * (6 * t - 15) + 10)
OPEN = (.30, 1.95); PEN_IN = (1.45, 2.35); SG1 = (2.35, 3.45); HOP = (3.45, 3.60); SG2 = (3.60, 3.95); LAY = (3.95, 4.85)
TH0 = math.radians(181.7)
def theta(t):
    u = min(1, max(0, (t - OPEN[0]) / (OPEN[1] - OPEN[0]))); e = u * u * u * (u * (6 * u - 15) + 10); return TH0 * (1 - e)
def tip(i, p):
    P, d = STROKES[i]; tm, _ = TM[i]; Lc = np.interp(p, tm, d); return np.array([np.interp(Lc, d, P[:, 0]), np.interp(Lc, d, P[:, 1])]), Lc / d[-1]
def pen_state(t):
    zi = ZT + .005; a, _ = tip(0, 0)
    start = Vector((a[0] + 2.3, a[1] - 2.0, 3.6))
    if t < PEN_IN[1]:
        u = ss_(*PEN_IN, t); tgt = Vector((a[0], a[1], zi)); p = start.lerp(tgt, u); p.z += .22 * math.sin(math.pi * u) * (1 - u); return p, Q_WRITE, 0, 0
    if t < SG1[1]:
        q, f = tip(0, (t - SG1[0]) / (SG1[1] - SG1[0])); return Vector((q[0], q[1], zi)), wob(q), f, 0
    if t < HOP[1]:
        u = ss_(*HOP, t); b, _ = tip(0, 1); c, _ = tip(1, 0); q = b + (c - b) * u; return Vector((q[0], q[1], zi + .09 * math.sin(math.pi * u))), wob(q), 1, 0
    if t < SG2[1]:
        q, f = tip(1, (t - SG2[0]) / (SG2[1] - SG2[0])); return Vector((q[0], q[1], zi)), wob(q), 1, f
    u = ss_(*LAY, t); q, _ = tip(1, 1); p = Vector((q[0], q[1], zi)).lerp(P_REST, ss_(LAY[0], LAY[1] - .12, t)); p.z += .55 * math.sin(math.pi * min(1, u)) ** 1.0 * (1 - .35 * u)
    return p, wob(q).slerp(Q_REST, ss_(LAY[0] + .08, LAY[1], t)), 1, 1
def wob(q):
    return quat_axis((.50 + .10 * (q[0] - SIG[0]), -.36 + .22 * (q[1] - SIG[1]), .80), math.radians(38))

def set_time(t):
    th = theta(t); w = (theta(t - .02) - theta(t + .02)) / .04
    f = make_path(th, .012 * w)
    for me, s, y, n in deform:
        x, z = f(s, n); co = np.stack([x, y, np.maximum(z, .0008)], 1); me.vertices.foreach_set('co', co.ravel()); me.update()
    p, q, a, b = pen_state(t); pen.location = p; pen.rotation_quaternion = q; set_ink(0, a); set_ink(1, b)
    u = ss_(0, 5.0, t); cam.location = CAM0.lerp(CAM1, u); aim = AIM0.lerp(AIM1, u)
    cam.rotation_euler = (aim - cam.location).to_track_quat('-Z', 'Y').to_euler()
    cam.data.dof.focus_distance = (Vector((1.2, -.5, .1)) - cam.location).length

# ── kamera a světla ────────────────────────────────────────────────────────
cd = bpy.data.cameras.new('cam'); cam = bpy.data.objects.new('cam', cd); sc.collection.objects.link(cam); sc.camera = cam
cd.lens = 50; cd.dof.use_dof = True; cd.dof.aperture_fstop = .55
CAM0 = Vector((-.50, -9.35, 10.25)); CAM1 = Vector((-.52, -8.75, 9.6)); AIM0 = Vector((-1.58, .22, 0)); AIM1 = Vector((-1.50, .16, 0))
def area(name, loc, aim, size, power, col, sy=None):
    ld = bpy.data.lights.new(name, 'AREA'); ld.energy = power; ld.color = col; ld.size = size
    if sy: ld.shape = 'RECTANGLE'; ld.size_y = sy
    ob = bpy.data.objects.new(name, ld); ob.location = loc; ob.rotation_euler = (Vector(aim) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); sc.collection.objects.link(ob)
area('key', (4.6, 4.2, 6.2), (.9, 0, 0), 2.6, 760, (1, .90, .76), 1.6)
area('rim', (-6.5, 5.5, 2.6), (-.6, 0, 0), 5.0, 210, (.60, .74, 1), .9)
area('fill', (-2.5, -7, 7), (.4, 0, 0), 5.0, 190, (.90, .94, 1))
area('strip', (6.5, -1.5, 3.0), (1.2, -.4, 0), .5, 110, (1, .82, .6), 4.0)
wd = bpy.data.worlds.new('w'); sc.world = wd
try: wd.use_nodes = True
except Exception: pass
bg = next(n for n in wd.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = srgb('#16294a'); bg.inputs[1].default_value = .35

# ── render ─────────────────────────────────────────────────────────────────
sc.render.engine = 'CYCLES'; pr = bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type = 'OPTIX'; pr.get_devices()
for d in pr.devices: d.use = d.type == 'OPTIX'
c = sc.cycles; c.device = 'GPU'; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
try: c.denoising_use_gpu = True
except Exception: pass
c.max_bounces = 6; c.use_adaptive_sampling = True; c.adaptive_threshold = .02
sc.view_settings.view_transform = 'AgX'
try: sc.view_settings.look = 'AgX - Medium High Contrast'
except Exception as e: print('look', e)
sc.render.image_settings.file_format = 'PNG'; sc.render.use_persistent_data = True
sc.render.resolution_x, sc.render.resolution_y = (1920, 1080) if MODE == 'anim' else (1280, 720)

def shot(t, path, spp):
    set_time(t); c.samples = spp; sc.render.filepath = path; bpy.ops.render.render(write_still=True)
if MODE == 'test':
    for f in FRAMES: shot(f / FPS, os.path.join(OUT, f'test_{f:03d}.png'), 96)
else:
    SUB = 5
    for f in (FRAMES and range(FRAMES[0], FRAMES[1]) or range(TOTAL)):
        t = f / FPS; moving = OPEN[0] - .04 < t < LAY[1] + .03
        for k in range(SUB if moving else 1):
            p = os.path.join(OUT, f'f{f:03d}_{k}.png')
            if os.path.exists(p): continue
            shot(t + (k / SUB) * .5 / FPS if moving else t, p, 56 if moving else 200)
print('DONE')
