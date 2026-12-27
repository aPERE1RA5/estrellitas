"""Blender calcula cómo se cae la casa de madera. Uso: python vuela.py <carpeta de madera.py>  (hace falta `pip install bpy`, solo en el ordenador).
Lee madera-b.json y deja madera-cae.json. Ejes: x = hacia el fondo de la fachada corta, y = a lo largo de la casa, z = arriba. El lobo sopla desde la derecha: la casa se tuerce hacia el otro lado, saltan las tejas y se viene abajo."""
import bpy, json, sys, base64, numpy as np
from mathutils import Vector as V, Euler
d = sys.argv[1]; P = json.load(open(d + '/madera-b.json')); K = json.load(open(__file__.rsplit('/', 1)[0] + '/camara-M.json')); rng = np.random.default_rng(4); FPS, SEG = 30, 5.2; W, L, H = K['W'], K['L'], K['H']
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = FPS; sc.frame_start = 1; sc.frame_end = int(SEG * FPS); bpy.ops.rigidbody.world_add(); w = sc.rigidbody_world; w.collection = bpy.data.collections.new('rb'); w.point_cache.frame_end = sc.frame_end; w.substeps_per_frame = 14; w.solver_iterations = 20; w.use_split_impulse = True
AIRE = V((-.45, .89, 0)).normalized()
def rig(o, tipo, **k):
    sc.collection.objects.link(o); w.collection.objects.link(o); b = o.rigid_body; b.type = tipo
    for a, v in k.items(): setattr(b, a, v)
    return b
def caja(n, x0, x1, y0, y1, z0, z1):
    c = V(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2)); me = bpy.data.meshes.new(n); me.from_pydata([(x - c.x, y - c.y, z - c.z) for z in (z0, z1) for x, y in ((x0, y0), (x1, y0), (x1, y1), (x0, y1))], [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); o = bpy.data.objects.new(n, me); o.location = c; rig(o, 'PASSIVE', collision_shape='BOX', friction=.9, restitution=.05).collision_collections = [True] * 20
caja('piso', 0, W, 0, L, -2, 0); caja('hierba', -60, 60, -60, 60, -3, -.3) # el suelo de la casa está un poco más alto que la hierba
C = [np.mean(p['v'], 0) for p in P]; orden = sorted(range(len(P)), key=lambda i: (P[i]['cara'], P[i]['atras'], round(C[i][1], 1), C[i][0] + C[i][2])); GR = {i: k % 20 for k, i in enumerate(orden)}
def tuerce(t): # cuánto se inclina la casa entera
    return .035 * np.sin(t * 9) * np.clip(t / .3, 0, 1) * np.clip((1 - t) / .4, 0, 1) + .24 * np.clip((t - .55) / 1.0, 0, 1) ** 2.1
obs, suelta = [], []
for i, p in enumerate(P):
    v = np.array(p['v']); c = V((C[i][0], C[i][2], C[i][1])); q = (v - C[i])[:, [0, 2, 1]] * (.86 if p['tipo'] == 'teja' else .7 if p['tipo'] == 'piedra' else .8); me = bpy.data.meshes.new(str(i)); me.from_pydata(q.tolist(), [], p['t']); o = bpy.data.objects.new(str(i), me); o.location = c; o.rotation_mode = 'QUATERNION'; az = rng.random(); al = c.y / L # 0 = junto al lobo
    T, ca = p['tipo'], p['cara']
    if T == 'teja': t = .55 + al * .55 + (1 - c.z / 4.8) * .25 + az * .35 if az < .45 else 1.25 + al * .2 + az * .2
    elif T in ('cumbre', 'alero', 'remate'): t = 1.35 + az * .15
    elif T == 'piedra': t = 1.42 + max(0, 4.9 - c.z) * .12
    elif ca == 'WF' and T in ('tabla', 'hoja', 'ventana', 'palo'): t = 1.3 + az * .25 + (2.5 - min(2.5, c.z)) * .1
    elif T in ('hoja', 'palo'): t = 1.25 + az * .2
    elif T == 'puerta': t = 2.75
    elif T == 'viga': t = 1.45
    elif T == 'poste': t = 1.62 + az * .12 + (.35 if 2.1 < c.y < 4.1 and c.x < 1 else 0)
    else: t = 1.4 + (2.5 - min(2.5, c.z)) * .13 + az * .12
    vol = float(np.prod(np.ptp(q, axis=0) + .03)); b = rig(o, 'ACTIVE', collision_shape='CONVEX_HULL', mass=max(.25, min(14, vol * 9)) * (2.2 if T == 'piedra' else 1), friction=.75, restitution=.1, linear_damping=.06, angular_damping=.22); b.use_margin = True; b.collision_margin = .004
    b.collision_collections = [k % 4 == GR[i] % 4 or k % 4 == (GR[i] + 1) % 4 for k in range(20)] if T == 'teja' else [k % 5 == i % 5 for k in range(20)] if T == 'piedra' else [True] * 20; b.kinematic = True; F = max(8, int(t * FPS)); fija = T == 'puerta'
    for f in range(1, F + 1): # hasta que se suelta, va con la casa
        g = 0 if fija else tuerce(f / FPS); z = max(0, c.z); s = f > F - 4 and not fija
        o.location = c + AIRE * (z * g) - V((0, 0, z * g * g * .5)); o.rotation_quaternion = Euler((-AIRE.y * g * .9, AIRE.x * g * .9, 0)).to_quaternion() if ca in ('WL', 'WF') or True else o.rotation_quaternion
        if s and T == 'teja': o.location += (AIRE * .05 + V((0, 0, .05))) * (f - F + 4) * (1 + az)
        if s and T in ('tabla', 'hoja', 'ventana', 'palo') and ca == 'WF': o.location += V((0, .03, 0)) * (f - F + 4)
        if fija and f > 2.1 * FPS: # la puerta se queda de pie ella sola, duda… y se cae hacia fuera
            u = f / FPS - 2.1; a = .05 * np.sin(u * 13) * min(1, u * 4) * max(0, 1 - u / .5) - .16 * max(0, u - .42) ** 1.3 / .23 ** 1.3 * 1.0; Q = Euler((0, a, 0)).to_quaternion(); ba = V((c.x, c.y, 0)); o.location = ba + Q @ (c - ba); o.rotation_quaternion = Q
        o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_quaternion', frame=f)
    b.keyframe_insert('kinematic', frame=1); b.kinematic = False; b.keyframe_insert('kinematic', frame=F); obs.append(o); suelta.append(F / FPS)
def campo(tipo, dir_, claves, **k):
    e = bpy.data.objects.new(tipo, None); sc.collection.objects.link(e); e.rotation_mode = 'QUATERNION'; e.rotation_quaternion = V(dir_).to_track_quat('Z', 'Y'); e.location = V((2, 3, 1.5)); bpy.context.view_layer.objects.active = e; e.select_set(True); bpy.ops.object.forcefield_toggle(); e.field.type = tipo
    for a, v in k.items(): setattr(e.field, a, v)
    for s, v in claves: e.field.strength = v; e.field.keyframe_insert('strength', frame=max(1, int(s * FPS)))
    e.select_set(False)
campo('WIND', AIRE + V((0, 0, .1)), [(0, 0), (.3, 1.6), (1.4, 1.6), (1.7, 0)], flow=0, noise=1)
campo('TURBULENCE', (0, 0, 1), [(0, 0), (.5, 1.2), (1.4, 1.2), (1.7, 0)], size=1.5, flow=0, noise=0)
KF = []
for f in range(1, sc.frame_end + 1):
    sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
    if (f - 1) % 2 == 0: KF.append([[*m.translation, *m.to_quaternion()] for m in (o.evaluated_get(dg).matrix_world for o in obs)])
A = np.array(KF); q = A[..., 3:]
for i in range(1, len(A)): s = np.sign((q[i] * q[i - 1]).sum(-1, keepdims=True)); s[s == 0] = 1; q[i] *= s
x = A[..., :3]; vel = np.linalg.norm(np.diff(x, axis=0), axis=-1) * 15; print('vel max', vel.max(1).round(0).astype(int).tolist()); print('vel final', np.percentile(vel[-1], [50, 95, 100]).round(2)); fin = x[-1]
print('final x', np.percentile(fin[:, 0], [0, 5, 50, 95, 100]).round(1), 'y', np.percentile(fin[:, 1], [0, 5, 50, 95, 100]).round(1), 'z', np.percentile(fin[:, 2], [0, 50, 95, 100]).round(2))
D = np.concatenate([np.clip(np.round(x * 1000), -32767, 32767).astype('<i2'), np.round(q * 32767).astype('<i2')], -1); json.dump(dict(n=len(P), pasos=len(A), ps=FPS / 2, suelta=np.round(suelta, 3).tolist(), bin=base64.b64encode(D.tobytes()).decode()), open(d + '/madera-cae.json', 'w')); print(D.shape)
