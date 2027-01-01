"""Blender calcula cómo revienta la casa de dulce. Uso: python vuela.py <carpeta de piezas.py>  (hace falta `pip install bpy`, solo en el ordenador).
Lee casa-b.json y deja casa-cae.json. Ejes: x = a lo largo de la fachada, y = hacia el fondo, z = arriba. Sale todo hacia arriba y hacia los lados, como un corcho; la chimenea, la que más. Nada pasa de 3,4 m hacia quien mira: ahí están los niños."""
import bpy, json, sys, base64, numpy as np
from mathutils import Vector as V, Euler
d = sys.argv[1]; P = json.load(open(d + '/casa-b.json')); rng = np.random.default_rng(6); FPS, SEG = 30, 5.4
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = FPS; sc.frame_start = 1; sc.frame_end = int(SEG * FPS); bpy.ops.rigidbody.world_add(); w = sc.rigidbody_world; w.collection = bpy.data.collections.new('rb'); w.point_cache.frame_end = sc.frame_end; w.substeps_per_frame = 14; w.solver_iterations = 20; w.use_split_impulse = True
def rig(o, tipo, **k):
    sc.collection.objects.link(o); w.collection.objects.link(o); b = o.rigid_body; b.type = tipo
    for a, v in k.items(): setattr(b, a, v)
    return b
def caja(n, x0, x1, y0, y1, z0, z1, fr=.8):
    c = V(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); me = bpy.data.meshes.new(n); me.from_pydata([(x - c.x, y - c.y, z - c.z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))], [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); o = bpy.data.objects.new(n, me); o.location = c; rig(o, 'PASSIVE', collision_shape='BOX', friction=fr, restitution=.4).collision_collections = [True] * 20
caja('hierba', -60, 60, -60, 60, -2, 0); caja('cristal', -60, 60, -4.4, -3.4, 0, 60, 0)
C = np.array([np.mean(p['v'], 0) for p in P])[:, [0, 2, 1]]; O = np.array([1.3, .9, .6]); obs, suelta = [], []
FU = dict(teja=5.0, nata=4.0, bloque=7.6, baston=5.0, onza=4.0, cristal=4.4, panel=4.2, marco=3.3, regaliz=3.6, galleta=3.0); RE = dict(teja=.42, onza=.4, baston=.5, bloque=.3, cristal=.45, nata=.05)
for i, p in enumerate(P):
    v = np.array(p['v'])[:, [0, 2, 1]]; T = p['tipo']; c = V(C[i]); q = (v - C[i]) * (.84 if T != 'regaliz' else .7); me = bpy.data.meshes.new(str(i)); me.from_pydata(q.tolist(), [], p['t']); o = bpy.data.objects.new(str(i), me); o.location = c; o.rotation_mode = 'QUATERNION'
    r = C[i] - O; r = r / (np.linalg.norm(r) + .4); u = np.array([r[0] * .42, r[1] * .4, abs(r[2]) * .5 + .85]) * FU[T] * (.75 + .5 * rng.random()) + rng.normal(size=3) * [.6, .5, .4]
    if T == 'bloque': u = np.array([-.35 + .5 * rng.normal(), .2, FU[T] + (C[i][2] - 4) * .9])
    u[1] = max(u[1], -1.7); t = .05 + .05 * np.linalg.norm(C[i] - O) + .06 * rng.random(); g = V(rng.normal(size=3) * (2.6 if T in ('teja', 'baston', 'onza', 'cristal') else 1.3)); F = max(3, int(t * FPS) + 3)
    vol = float(np.prod(np.ptp(q, axis=0) + .03)); b = rig(o, 'ACTIVE', collision_shape='CONVEX_HULL', mass=max(.25, min(12, vol * 9)), friction=.7, restitution=RE.get(T, .25), linear_damping=.12, angular_damping=.35); b.use_margin = True; b.collision_margin = .004; b.collision_collections = [k % 5 == i % 5 or k % 5 == (i // 5) % 5 for k in range(20)]; b.kinematic = True
    for f in range(1, F + 1): # los últimos fotogramas ya se mueve: con ese empujón sale
        k = max(0, f - F + 3) / FPS; o.location = c + V(u) * k; a = g * k; o.rotation_quaternion = Euler(a).to_quaternion(); o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion', frame=f)
    b.keyframe_insert('kinematic', frame=1); b.kinematic = False; b.keyframe_insert('kinematic', frame=F); obs.append(o); suelta.append(F / FPS)
KF = []
for f in range(1, sc.frame_end + 1):
    sc.frame_set(f)
    if (f - 1) % 2 == 0: dg = bpy.context.evaluated_depsgraph_get(); KF.append([[*m.translation, *m.to_quaternion()] for m in (o.evaluated_get(dg).matrix_world for o in obs)])
A = np.array(KF); q = A[..., 3:]
for i in range(1, len(A)): s = np.sign((q[i] * q[i - 1]).sum(-1, keepdims=True)); s[s == 0] = 1; q[i] *= s
x = A[..., :3]; vel = np.linalg.norm(np.diff(x, axis=0), axis=-1) * 15; print('vel mediana', np.median(vel, 1)[::6].round(1).tolist(), 'final', np.percentile(vel[-1], [50, 95, 100]).round(2)); print('más alto', x[..., 2].max(1)[::6].round(1).tolist()); fin = x[-1]
for n, k in zip('xyz', range(3)): print(n, np.percentile(fin[:, k], [0, 5, 50, 95, 100]).round(2))
D = np.concatenate([np.clip(np.round(x * 1000), -32767, 32767).astype('<i2'), np.round(q * 32767).astype('<i2')], -1); json.dump(dict(n=len(P), pasos=len(A), ps=FPS / 2, suelta=np.round(suelta, 3).tolist(), bin=base64.b64encode(D.tobytes()).decode()), open(d + '/casa-cae.json', 'w')); print(D.shape)
