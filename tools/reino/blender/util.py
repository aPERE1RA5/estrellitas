"""Herramientas comunes para modelar en Blender (dragona.py, rescate.py). Metros: x derecha, y hacia delante, z arriba."""
import bpy, math, random, json
import numpy as np
from mathutils import Vector, noise
from mathutils.bvhtree import BVHTree
def limpia(): bpy.ops.wm.read_factory_settings(use_empty=True)
def malla(nom, v, f):
    m = bpy.data.meshes.new(nom); m.from_pydata([tuple(p) for p in v], [], f); m.update(); o = bpy.data.objects.new(nom, m); bpy.context.scene.collection.objects.link(o); return o
def activa(o): bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
def aplica(o, tipo, **k):
    activa(o); m = o.modifiers.new('m', tipo)
    for a, b in k.items(): setattr(m, a, b)
    bpy.ops.object.modifier_apply(modifier=m.name); return o
def une(l):
    bpy.ops.object.select_all(action='DESELECT')
    for o in l: o.select_set(True)
    bpy.context.view_layer.objects.active = l[0]; bpy.ops.object.join(); return l[0]
def tubo(puntos, radios, lados=14, arriba=(0, 0, 1), aplasta=1.0, lad=None):
    """Tubo por una lista de puntos. radios: número o (ancho, alto) por anillo; `lad` = dirección del ancho."""
    P = [Vector(p) for p in puntos]; v, f = [], []; n = len(P)
    for i, p in enumerate(P):
        t = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized()
        if lad is not None: w = Vector(lad); w = (w - t * w.dot(t)).normalized(); u = w.cross(t)
        else:
            u = Vector(arriba) if abs(t.dot(Vector(arriba))) < .95 else Vector((0, 1, 0)); u = (u - t * u.dot(t)).normalized(); w = t.cross(u)
        r = radios[i]; a, b = r if isinstance(r, (tuple, list)) else (r, r * aplasta)
        for k in range(lados): g = k / lados * math.tau; v.append(p + w * math.cos(g) * a + u * math.sin(g) * b)
    for i in range(n - 1):
        for k in range(lados): a, b = i * lados + k, i * lados + (k + 1) % lados; f.append((a, a + lados, b + lados, b))
    f += [tuple(range(lados)), tuple((n - 1) * lados + k for k in range(lados))[::-1]]; return v, f
def T(nom, *a, **k):
    o = malla(nom, *tubo(*a, **k)); normales(o); return o
def normales(o):
    import bmesh
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(o.data); bm.free(); o.data.update()
def bola(c, r, s=(1, 1, 1), n=3):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=n, radius=r, location=tuple(c)); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=True, rotation=True, scale=True); return o
def curva(P, n):
    """Curva suave (Catmull-Rom) por los puntos."""
    P = np.array(P, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); r = []
    for q in np.linspace(0, len(P) - 1, n):
        i = min(int(q), len(P) - 2); t = q - i; a, b, c, d = Q[i:i + 4]; r.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(r)
def rejilla(nom, P, cols=None):
    """P[i][j] = punto. Una lámina."""
    P = np.array(P, float); a, b = P.shape[:2]; f = [(i * b + j, (i + 1) * b + j, (i + 1) * b + j + 1, i * b + j + 1) for i in range(a - 1) for j in range(b - 1)]; return malla(nom, P.reshape(-1, 3), f)
def diezma(o, tris):
    n = sum(len(f.vertices) - 2 for f in o.data.polygons)
    if n > tris: aplica(o, 'DECIMATE', ratio=tris / n)
    return aplica(o, 'TRIANGULATE')
def ruido(p, e, o=4): p = Vector(p); return sum(noise.noise(p * e * 2 ** i) / 2 ** i for i in range(o))
def ss(a, b, v): t = np.clip((np.asarray(v, float) - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
DIRS = [Vector((math.sqrt(1 - z * z) * math.cos(i * 2.39996), math.sqrt(1 - z * z) * math.sin(i * 2.39996), z)) for i, z in ((i, 1 - (i + .5) / 36) for i in range(36))]
def arbol(l):
    v, f = [], []
    for o in l: b = len(v); v += [q.co.copy() for q in o.data.vertices]; f += [tuple(b + i for i in p.vertices) for p in o.data.polygons]
    return BVHTree.FromPolygons(v, f)
def sombra(p, n, arb, lejos):
    t = n.to_track_quat('Z', 'Y'); s = 0
    for d in DIRS: s += arb.ray_cast(p + n * lejos * .015, t @ d, lejos)[0] is None
    return s / len(DIRS)
class Guarda:
    """Junta mallas en un binario. Vértice de 28 bytes: sitio+sombra (4 i16), normal (4 i8), uv (2 u16), color (4 u8), huesos (4 u8), pesos (4 u8)."""
    def __init__(s): s.b, s.info, s.pos = [], {}, 0
    def pon(s, nom, vs, ns, uv, ao, col, tri, esc, hu=None, pe=None):
        n = len(vs); a = np.zeros(n, dtype=[('p', '<i2', 3), ('a', '<i2'), ('n', 'i1', 4), ('u', '<u2', 2), ('c', 'u1', 4), ('h', 'u1', 4), ('w', 'u1', 4)]); V = np.array(vs, float)[:, [0, 2, 1]]; N = np.array(ns, float)[:, [0, 2, 1]]
        assert n < 65536 and abs(V).max() <= esc, (nom, n, abs(V).max()); a['p'] = np.round(V / esc * 32767); a['a'] = np.round(np.clip(ao, 0, 1) * 32767); a['n'][:, :3] = np.round(N * 127); a['u'] = np.round(np.clip(uv, 0, 1) * 65535); a['c'] = np.round(np.clip(col, 0, 1) * 255)
        if hu is not None: a['h'] = hu; w = np.array(pe, float); w = np.round(w / w.sum(1, keepdims=True) * 255); w[:, 0] += 255 - w.sum(1); a['w'] = np.clip(w, 0, 255)
        t = np.array(tri, dtype='<u2')[:, ::-1].ravel(); b = a.tobytes() + t.tobytes(); b += b'\0' * (-len(b) % 4); s.info[nom] = {'en': s.pos, 'vertices': n, 'indices': len(t), 'escala': esc}; s.b.append(b); s.pos += len(b); print(nom, n, 'vértices', len(t) // 3, 'triángulos')
    def escribe(s, sal, nom, **mas): open(f'{sal}/{nom}.bin', 'wb').write(b''.join(s.b)); json.dump({'mallas': s.info, **mas}, open(f'{sal}/{nom}.json', 'w')); print(nom, s.pos, 'bytes')
def foto(sal, objs, de, a, w=900, h=560, lente=50, muestras=24, luz=(3, -4, 6)):
    """Una foto rápida para ver cómo va (colores de los vértices, sin texturas)."""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = muestras; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y = w, h; sc.view_settings.view_transform = 'Standard'
    if 'mv' not in bpy.data.materials:
        m = bpy.data.materials.new('mv'); m.use_nodes = True; n = m.node_tree.nodes.new('ShaderNodeVertexColor'); n.layer_name = 'Col'; b = m.node_tree.nodes['Principled BSDF']; m.node_tree.links.new(n.outputs[0], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .55
        wd = bpy.data.worlds.new('w'); sc.world = wd; wd.use_nodes = True; wd.node_tree.nodes['Background'].inputs[0].default_value = (.55, .62, .75, 1); wd.node_tree.nodes['Background'].inputs[1].default_value = .7
        l = bpy.data.lights.new('s', 'SUN'); l.energy = 3; l.angle = .1; o = bpy.data.objects.new('sol', l); sc.collection.objects.link(o); c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); c.data.clip_end = 500; sc.collection.objects.link(c); sc.camera = c
    for o in objs:
        if not o.data.materials: o.data.materials.append(bpy.data.materials['mv'])
        else: o.data.materials[0] = bpy.data.materials['mv']
    bpy.data.objects['sol'].rotation_euler = Vector(luz).to_track_quat('Z', 'Y').to_euler(); c = bpy.data.objects['cam']; c.data.lens = lente; c.location = de; c.rotation_euler = (Vector(a) - Vector(de)).to_track_quat('-Z', 'Y').to_euler(); sc.render.filepath = sal; bpy.ops.render.render(write_still=True)
