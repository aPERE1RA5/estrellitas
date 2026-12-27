"""Blender calcula cómo sale volando la casa. Uso: python vuela.py <carpeta de piezas.py>  (hace falta `pip install bpy`, solo en el ordenador).
Lee piezas.json y deja vuelo.json: de cada pieza, dónde está y cómo está girada 15 veces por segundo. Ejes: x = fachada, y = hacia el fondo, z = arriba."""
import bpy, json, sys, math, base64, numpy as np
from mathutils import Vector as V, Euler
d = sys.argv[1]; P = json.load(open(d + '/piezas.json')); rng = np.random.default_rng(11); FPS, SEG = 30, 6.4
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.fps = FPS; sc.frame_start = 1; sc.frame_end = int(SEG * FPS); bpy.ops.rigidbody.world_add(); sc.rigidbody_world.collection = bpy.data.collections.new('rb'); sc.rigidbody_world.point_cache.frame_end = sc.frame_end; sc.rigidbody_world.substeps_per_frame = 12
AIRE = V((-.764, .645, 0)).normalized(); W, L = 4.0, 5.04
def rig(o, tipo, **k):
    sc.collection.objects.link(o); sc.rigidbody_world.collection.objects.link(o); b = o.rigid_body; b.type = tipo
    for a, v in k.items(): setattr(b, a, v)
    return b
me = bpy.data.meshes.new('suelo'); me.from_pydata([(x, y, z) for z in (-2, 2) for x, y in ((-60, -60), (60, -60), (60, 60), (-60, 60))], [], [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]); su = bpy.data.objects.new('suelo', me); su.location = (0, 0, -2) # la caja de choque se centra en el origen del objeto
rig(su, 'PASSIVE', collision_shape='BOX', friction=.9, restitution=.05).collision_collections = [True] * 20
obs = []; suelta = []
# las vecinas no chocan entre sí (al soltarse estarían metidas unas en otras y saldrían disparadas): cada una en un grupo distinto, y el suelo en todos
GR = {i: k % 19 for k, i in enumerate(sorted(range(len(P)), key=lambda i: (P[i]['cara'], P[i]['atras'], round(P[i]['c'][1], 1), P[i]['c'][0] + P[i]['c'][2])))}
for i, p in enumerate(P):
    c = V((p['c'][0], p['c'][2], p['c'][1])); v = np.array(p['v'])[:, [0, 2, 1]] * (.62 if p['tipo'] == 'paja' else .8); me = bpy.data.meshes.new(str(i)); n = len(v); me.from_pydata(v.tolist(), [], [p['t'][k:k + 3] for k in range(0, len(p['t']), 3)]); o = bpy.data.objects.new(str(i), me); o.location = c; o.rotation_mode = 'QUATERNION'
    av = ((c - V((W, 0, 0))) @ AIRE) if False else (c - V((W, 0, 0))).dot(AIRE); av = max(0, min(1, av / 6.3)); az = rng.random()
    if p['tipo'] == 'paja': t = {'RL': 1.0, 'RR': .85, 'WF': 1.75, 'WL': 1.85}[p['cara']] + av * (1.0 if p['cara'][0] == 'R' else .7) + az * .28 + (0 if p['cara'][0] == 'R' else (2.6 - min(2.6, c.z)) * .32); t = t if c.z > 2.6 or p['cara'][0] == 'R' else t + .05
    elif p['tipo'] == 'madera': t = 2.75 + az * .3
    elif p['tipo'] == 'marco': t = 3.0 if c.z > 1.8 else 3.15 + .15 * (c.x > 2)
    else: t = 4.35
    mas = {'paja': .35, 'madera': .8, 'marco': 1.1, 'puerta': 2.5, 'hueco': .1}[p['tipo']]
    b = rig(o, 'ACTIVE', collision_shape='CONVEX_HULL', mass=mas * (.8 + .4 * az), friction=.85, restitution=.12, linear_damping=.28 if p['tipo'] == 'paja' else .08, angular_damping=.3); b.use_margin = True; b.collision_margin = .005; b.kinematic = True
    b.collision_collections = [q == (19 if p['tipo'] == 'hueco' else GR[i]) for q in range(20)]
    F = max(2, int(t * FPS)); o.keyframe_insert('location', frame=1); o.keyframe_insert('rotation_quaternion', frame=1); o.keyframe_insert('location', frame=F - 5); o.keyframe_insert('rotation_quaternion', frame=F - 5)
    if p['tipo'] == 'puerta': # se queda de pie, duda y se cae hacia nosotros, con las bisagras de abajo clavadas
        base = V((c.x, c.y, 0))
        for f, g in [(3.45, 0), (3.6, .05), (3.8, -.05), (4.0, .04), (4.35, .16)]: q = Euler((g, 0, 0)).to_quaternion(); o.location = base + q @ (c - base); o.rotation_quaternion = q; o.keyframe_insert('location', frame=int(f * FPS)); o.keyframe_insert('rotation_quaternion', frame=int(f * FPS))
    else: # el tirón: se despega un poco antes de soltarse, y así sale ya con velocidad
        k = 1 if p['tipo'] == 'paja' else .35; o.location = c + (AIRE * .26 + V((0, 0, .16 if p['cara'][0] == 'R' else .05)) + V(rng.normal(size=3) * .05)) * k; o.rotation_quaternion = Euler(tuple(rng.normal(size=3) * .16 * k)).to_quaternion(); o.keyframe_insert('location', frame=F); o.keyframe_insert('rotation_quaternion', frame=F)
    b.keyframe_insert('kinematic', frame=1); b.kinematic = False; b.keyframe_insert('kinematic', frame=F); obs.append(o); suelta.append(F / FPS)
def campo(tipo, dir_, claves, **k):
    e = bpy.data.objects.new(tipo, None); sc.collection.objects.link(e); e.rotation_mode = 'QUATERNION'; e.rotation_quaternion = V(dir_).to_track_quat('Z', 'Y'); e.location = V((3, -1, 1.5)); bpy.context.view_layer.objects.active = e; e.select_set(True); bpy.ops.object.forcefield_toggle(); e.field.type = tipo
    for a, v in k.items(): setattr(e.field, a, v)
    for s, v in claves: e.field.strength = v; e.field.keyframe_insert('strength', frame=max(1, int(s * FPS)))
    e.select_set(False); return e
campo('WIND', AIRE + V((0, 0, .42)), [(0, 0), (.3, 7.5), (3.1, 7.5), (3.7, 0)], flow=0, noise=1.5)
campo('TURBULENCE', (0, 0, 1), [(0, 0), (.8, 4.5), (3.2, 4.5), (3.7, 0)], size=1.6, flow=0, noise=0)
K = []
for f in range(1, sc.frame_end + 1):
    sc.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
    if (f - 1) % 2 == 0: K.append([[*m.translation, *m.to_quaternion()] for m in (o.evaluated_get(dg).matrix_world for o in obs)])
K = np.array(K); q = K[..., 3:]; # sin saltos de signo entre dos posturas seguidas
for i in range(1, len(K)): s = np.sign((q[i] * q[i - 1]).sum(-1, keepdims=True)); s[s == 0] = 1; q[i] *= s
# si alguna ha salido hacia el lobo (chocó al soltarse), vuela como su vecina
mal = {i for i in range(len(P)) if K[:, i, 0].max() > max(W, K[0, i, 0]) + .5}
for i in mal:
    j = min((j for j in range(len(P)) if j not in mal and P[j]['tipo'] == P[i]['tipo']), key=lambda j: np.linalg.norm(K[0, j, :3] - K[0, i, :3])); K[:, i, :3] = K[0, i, :3] + K[:, j, :3] - K[0, j, :3]; K[:, i, 2] = np.maximum(K[:, i, 2], .05); K[:, i, 3:] = K[:, j, 3:]; suelta[i] = suelta[j]
print('corregidas', mal)
pos = np.clip(np.round(K[..., :3] * 1000), -32767, 32767).astype('<i2'); gir = np.round(q * 32767).astype('<i2'); D = np.concatenate([pos, gir], -1)
json.dump(dict(n=len(P), pasos=len(K), ps=FPS / 2, suelta=np.round(suelta, 3).tolist(), bin=base64.b64encode(D.tobytes()).decode()), open(d + '/vuelo.json', 'w')); print(D.shape, 'final z:', np.percentile(K[-1, :, 2], [0, 50, 90, 100]).round(2), 'x', np.percentile(K[-1, :, 0], [0, 50, 100]).round(1), 'y', np.percentile(K[-1, :, 1], [0, 50, 100]).round(1))
