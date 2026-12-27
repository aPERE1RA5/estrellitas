"""El casco de buzo en 3D, hecho con Blender como módulo de Python (pip install bpy; no va en el repositorio).
Uso: python casco.py <carpeta de salida> [muestras]. Deja casco.bin + casco.json (malla) y casco.png (color con sus sombras y su tinta).
Medidas: el casco tiene radio 1; en Blender mira hacia -Y y arriba es Z. Al salir: x derecha, y arriba, z hacia quien mira."""
import bpy, bmesh, sys, json, math, numpy as np
from mathutils import Vector as V, Matrix as M
sale = sys.argv[1]; MU = int(sys.argv[2]) if len(sys.argv) > 2 else 48; TAM = 1024
bpy.ops.wm.read_factory_settings(use_empty=True); col = bpy.context.scene.collection
from math import sin, cos, pi
LATON, COBRE, HIERRO, DENTRO = 0.0, 0.34, 0.67, 1.0
piezas = []

# --- La bola, con sus abolladuras: (dirección, hondura, anchura)
AB = [((-.55, -.45, .72), .085, .30), ((.80, -.30, .42), .060, .22), ((.35, .80, .35), .10, .34), ((-.70, .60, -.1), .07, .25), ((.1, -.2, 1), .035, .20), ((-.2, .85, .75), .05, .2)]
AB = [(V(d).normalized(), h, a) for d, h, a in AB]
def radio(d):
    d = d.normalized(); r = 1.0 + .012 * sin(d.x * 5 + 1) * cos(d.z * 4) + .008 * sin(d.y * 9 + d.z * 6)
    for q, h, a in AB: k = d.angle(q) / a; r -= h * math.exp(-k ** 4) - h * .22 * math.exp(-((k - 1.35) / .3) ** 2)  # el borde de la abolladura sobresale un poco
    return r
def bola(d, mas=0): d = V(d).normalized(); return d * (radio(d) + mas)

def malla(nombre, vs, cs, mat, suave=True):
    me = bpy.data.meshes.new(nombre); me.from_pydata([tuple(v) for v in vs], [], cs); me.validate(); o = bpy.data.objects.new(nombre, me); col.objects.link(o)
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = suave
    a = me.attributes.new('mat', 'FLOAT', 'POINT'); a.data.foreach_set('value', [mat] * len(me.vertices)); piezas.append(o); return o
def marco(sitio, eje):  # matriz que lleva Z a «eje» en «sitio»
    return M.Translation(V(sitio)) @ V(eje).normalized().to_track_quat('Z', 'Y').to_matrix().to_4x4()
def torno(nombre, perfil, n, mat, m=M(), cerrado=False, ex=1, ey=1):
    vs, cs, k = [], [], len(perfil)
    for i in range(n):
        a = 2 * pi * i / n; vs += [m @ V((r * cos(a) * ex, r * sin(a) * ey, z)) for r, z in perfil]
    for i in range(n):
        j = (i + 1) % n
        for q in range(k if cerrado else k - 1): cs.append((i * k + q, j * k + q, j * k + (q + 1) % k, i * k + (q + 1) % k))
    return malla(nombre, vs, cs, mat)
def tuerca(sitio, eje, r=.055, al=.05, giro=0., mat=LATON):
    m = marco(sitio, eje) @ M.Rotation(giro, 4, 'Z')
    torno('arandela', [(r * 1.5, -.02), (r * 1.5, .012), (r * 1.32, .022), (r * .8, .022)], 14, mat, m)
    vs, cs = [], []; R = [(r, .01), (r, al * .8), (r * .84, al), (r * .5, al), (r * .46, al * 1.35), (0.0001, al * 1.55)]
    for i in range(6): a = pi / 3 * i; vs += [m @ V((q * cos(a), q * sin(a), z)) for q, z in R]
    for i in range(6):
        for q in range(5): cs.append((i * 6 + q, (i + 1) % 6 * 6 + q, (i + 1) % 6 * 6 + q + 1, i * 6 + q + 1))
    malla('tuerca', vs, cs, mat, False)
def remache(sitio, eje, r=.03, mat=LATON): torno('remache', [(r, -.01), (r * .95, r * .35), (r * .6, r * .7), (.0001, r * .85)], 8, mat, marco(sitio, eje))
def suave(p, k):  # curva que pasa por los puntos
    p = [V(q) for q in p]; g = lambda j: p[max(0, min(len(p) - 1, j))]; out = []
    for i in range(len(p) - 1):
        for s in range(k): u = s / k; out.append(.5 * (2 * g(i) + (g(i + 1) - g(i - 1)) * u + (2 * g(i - 1) - 5 * g(i) + 4 * g(i + 1) - g(i + 2)) * u * u + (3 * g(i) - g(i - 1) - 3 * g(i + 1) + g(i + 2)) * u ** 3))
    return out + [p[-1]]
def tubo(nombre, cam, r, mat, n=10):
    vs, cs, N = [], [], len(cam); up = V((.13, .31, .94)); rr = r if callable(r) else (lambda t: r)
    for i, c in enumerate(cam):
        t = (V(cam[min(N - 1, i + 1)]) - V(cam[max(0, i - 1)])).normalized(); a = t.cross(up).normalized(); b = t.cross(a)
        vs += [V(c) + (a * cos(2 * pi * j / n) + b * sin(2 * pi * j / n)) * rr(i / (N - 1)) for j in range(n)]
    for i in range(N - 1): cs += [(i * n + j, i * n + (j + 1) % n, (i + 1) * n + (j + 1) % n, (i + 1) * n + j) for j in range(n)]
    cs += [tuple(range(n)), tuple(range((N - 1) * n, N * n))]; return malla(nombre, vs, cs, mat)
def anillo(r, g, h, z=0, n=8): return [(r + g * cos(2 * pi * i / n), z + h * sin(2 * pi * i / n)) for i in range(n)]

# --- Bola abierta por abajo, con grosor, y el hueco de la ventana
NA, NB = 60, 32; vs, cs = [], []; FIN = 2.42
for capa, g in ((0, 0.), (1, -.05)):
    for j in range(1, NB + 1):
        t = FIN * j / NB
        vs += [bola((sin(t) * cos(2 * pi * i / NA), sin(t) * sin(2 * pi * i / NA), cos(t)), g) for i in range(NA)]
for c in (0, 1):
    b = c * NA * NB
    for j in range(NB - 1): cs += [(b + j * NA + i, b + j * NA + (i + 1) % NA, b + (j + 1) * NA + (i + 1) % NA, b + (j + 1) * NA + i) for i in range(NA)]
    cs.append(tuple(b + i for i in range(NA)))
f = (NB - 1) * NA; cs += [(f + i, f + (i + 1) % NA, NA * NB + f + (i + 1) % NA, NA * NB + f + i) for i in range(NA)]
dome = malla('bola', vs, cs, LATON); piezas.remove(dome)
VEN = V((0, -1, .02)); RV = .56  # la ventana de delante
bpy.ops.mesh.primitive_cylinder_add(vertices=48, radius=RV, depth=1.0, location=(0, -1.05, .02), rotation=(pi / 2, 0, 0)); cor = bpy.context.object
mo = dome.modifiers.new('hueco', 'BOOLEAN'); mo.operation = 'DIFFERENCE'; mo.object = cor; mo.solver = 'EXACT'
bpy.context.view_layer.objects.active = dome; bpy.ops.object.modifier_apply(modifier='hueco'); bpy.data.objects.remove(cor)
me = dome.data; at = me.attributes.get('mat')
for v in me.vertices: at.data[v.index].value = DENTRO if v.co.length < radio(v.co) - .025 else LATON
piezas.append(dome)

# --- Ventana: cuello, aro gordo, tuercas, bisagra y palomilla
m = marco((0, -.80, .02), (0, -1, 0))
torno('cuello', [(RV + .10, -.16), (RV + .09, .10), (RV + .20, .12), (RV + .21, .17), (RV + .15, .20), (RV + .02, .20), (RV - .02, .17), (RV - .02, -.10)], 48, LATON, m)
torno('aro', [(RV + .13, .19), (RV + .135, .27), (RV + .10, .31), (RV + .03, .315), (RV - .035, .29), (RV - .055, .24), (RV - .05, .18)], 48, LATON, m)
for i in range(8):
    a = pi / 8 + i * pi / 4; tuerca(m @ V(((RV + .035) * cos(a), (RV + .035) * sin(a), .305)), (0, -1, 0), .047, .055, i * .7)
def eM(x, y, z): return m @ V((x, y, z))
sg = 1 if eM(1, 0, 0).x > 0 else -1  # hacia la derecha de quien mira
for y in (-.085, 0, .085): tubo('bisagra', [eM(-sg * (RV + .20), y - .036, .22), eM(-sg * (RV + .20), y + .036, .22)], .05, COBRE if y == 0 else LATON, 12)
tubo('perno', [eM(sg * (RV + .10), 0, .24), eM(sg * (RV + .30), 0, .24)], .035, HIERRO, 10)
for s in (-1, 1): tubo('palomilla', suave([eM(sg * (RV + .28), 0, .24), eM(sg * (RV + .30), s * .06, .25), eM(sg * (RV + .33), s * .115, .262), eM(sg * (RV + .345), s * .165, .27)], 3), lambda t: .036 + .022 * sin(pi * min(1, t * 1.02) ** .8), LATON, 10)

# --- Ventanillas de los lados, con su reja
for s in (-1, 1):
    d = V((s, -.12, .12)); q = marco(bola(d, -.05), d)
    torno('aro-lado', [(.36, -.07), (.36, .07), (.33, .11), (.26, .115), (.225, .08), (.22, -.03)], 32, LATON, q)
    torno('cristal-lado', [(.235, .012), (.15, .03), (.0001, .04)], 24, HIERRO, q)
    for k in range(6): a = k * pi / 3 + .3; remache(q @ V((.297 * cos(a), .297 * sin(a), .11)), d, .028)
    for k in (-1, 0, 1):
        l = .235 * math.sqrt(1 - (k * .42) ** 2)
        tubo('reja', [q @ V((k * .1, -l, .06)), q @ V((k * .1, -l * .4, .125)), q @ V((k * .1, l * .4, .125)), q @ V((k * .1, l, .06))], .021, LATON, 8)

# --- Arriba, el asa; detrás, la toma de aire con su tapón; un parche de cobre con remaches
torno('base-asa', [(.20, -.06), (.20, .02), (.17, .045), (.0001, .05)], 24, LATON, marco(bola((0, 0, 1), 0), (0, 0, 1)))
tubo('asa', suave([(-.13, 0, .97), (-.135, 0, 1.08), (-.10, 0, 1.165), (0, 0, 1.195), (.10, 0, 1.165), (.135, 0, 1.08), (.13, 0, .97)], 3), .037, COBRE, 12)
b0, d = bola((.0, 1, .28), -.03), V((0, 1, .28)).normalized(); torno('brida', [(.20, -.03), (.20, .05), (.17, .07), (.12, .07)], 28, LATON, marco(b0, d))
for k in range(5): a = k * 2 * pi / 5; remache(marco(b0, d) @ V((.165 * cos(a), .165 * sin(a), .068)), d, .024)
cam = [b0 + d * .04, b0 + d * .14, b0 + d * .22 + V((0, 0, .03)), b0 + d * .27 + V((0, 0, .10)), b0 + d * .28 + V((0, 0, .20))]
tubo('codo', suave(cam, 3), .105, LATON, 16); torno('tapon', [(.10, -.04), (.135, -.03), (.135, .07), (.11, .095), (.0001, .10)], 16, COBRE, marco(cam[-1], (0, 0, 1)))
def parche(ac, at_, wa, wt, giro):
    vs, cs, n = [], [], 8
    def pt(u, v, h):
        esq = 1 - .10 * (abs(u) * abs(v)) ** 3; u, v = u * esq * wa, v * esq * wt; u, v = u * cos(giro) - v * sin(giro), u * sin(giro) + v * cos(giro)
        t = at_ + v; a = ac + u / max(.35, sin(t)); return bola((sin(t) * cos(a), sin(t) * sin(a), cos(t)), h)
    for h in (.024, -.02): vs += [pt(i / n * 2 - 1, j / n * 2 - 1, h) for j in range(n + 1) for i in range(n + 1)]
    cs += [(j * (n + 1) + i, j * (n + 1) + i + 1, (j + 1) * (n + 1) + i + 1, (j + 1) * (n + 1) + i) for j in range(n) for i in range(n)]
    B = [(i, 0) for i in range(n)] + [(n, j) for j in range(n)] + [(n - i, n) for i in range(n)] + [(0, n - j) for j in range(n)]; N = (n + 1) ** 2
    I = [j * (n + 1) + i for i, j in B]; cs += [(I[k], I[(k + 1) % len(I)], I[(k + 1) % len(I)] + N, I[k] + N) for k in range(len(I))]
    malla('parche', vs, cs, COBRE)
    for u, v in ((-.8, -.8), (0, -.84), (.8, -.8), (.84, 0), (.8, .8), (0, .84), (-.8, .8), (-.84, 0)): p = pt(u, v, .024); remache(p, p, .023, LATON)
parche(-.62, .80, .27, .19, .25); parche(2.55, 1.35, .22, .25, -.2)

# --- El cuello y la hombrera, más ancha que honda, con sus doce tuercas
torno('cuello-1', [(.60, -.70), (.76, -.71), (.80, -.76), (.80, -.83), (.75, -.87), (.58, -.88)], 56, LATON, cerrado=True)
torno('cuello-2', [(.62, -.86), (.84, -.87), (.88, -.91), (.88, -.97), (.83, -1.0), (.66, -1.0)], 56, COBRE, cerrado=True)
EX, EY = 1.16, .96
torno('hombrera', [(.70, -.98), (.76, -1.0), (.86, -1.05), (.97, -1.14), (1.04, -1.26), (1.07, -1.37), (1.13, -1.385), (1.145, -1.41), (1.12, -1.435), (1.02, -1.43), (.99, -1.27), (.92, -1.16), (.80, -1.06), (.70, -1.03)], 64, LATON, cerrado=True, ex=EX, ey=EY)
for i in range(12):
    a = pi / 12 + i * pi / 6; tuerca((1.025 * cos(a) * EX, 1.025 * sin(a) * EY, -1.235), (cos(a) * .95, sin(a) * 1.1, .52), .05, .055, i * .9, COBRE if i % 4 == 1 else LATON)
for i in range(4): a = pi / 4 + i * pi / 2; tubo('mordaza', [(.80 * cos(a), .80 * sin(a), -.70), (.90 * cos(a), .90 * sin(a), -.79), (.945 * cos(a), .945 * sin(a), -.92), (.89 * cos(a), .89 * sin(a), -1.02)], .042, HIERRO, 8)

# --- Todo junto, cantos vivos, y un solo despiece para el dibujo
bpy.ops.object.select_all(action='DESELECT')
for o in piezas: o.select_set(True)
bpy.context.view_layer.objects.active = dome; bpy.ops.object.join(); C = bpy.context.object
bpy.ops.object.shade_auto_smooth(angle=math.radians(42)) if hasattr(bpy.ops.object, 'shade_auto_smooth') else None
for mo in list(C.modifiers): bpy.ops.object.modifier_apply(modifier=mo.name)
mo = C.modifiers.new('tri', 'TRIANGULATE'); bpy.ops.object.modifier_apply(modifier='tri')
bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=.003); bpy.ops.object.mode_set(mode='OBJECT')

# --- El color: latón pintado a la acuarela, con cardenillo y tinta en los rincones
mt = bpy.data.materials.new('casco'); mt.use_nodes = True; nt = mt.node_tree; nt.nodes.clear(); L = nt.links.new
def nodo(t, **k):
    n = nt.nodes.new('ShaderNode' + t); [setattr(n, a, b) for a, b in k.items()]; return n
def cuenta(op, a, b=None, c=None):
    n = nodo('Math', operation=op)
    for i, v in enumerate((a, b, c)):
        if v is None: continue
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        else: L(v, n.inputs[i])
    return n.outputs[0]
def rampa(f, *pts):
    n = nodo('ValToRGB'); e = n.color_ramp.elements
    while len(e) < len(pts): e.new(.5)
    for q, (p, c) in zip(e, pts): q.position = p; q.color = (*c, 1)
    L(f, n.inputs[0]); return n.outputs[0]
def mezcla(k, a, b, modo='MIX'):
    n = nodo('MixRGB', blend_type=modo)
    for i, v in enumerate((k, a, b)):
        if isinstance(v, (int, float)): n.inputs[i].default_value = v
        elif isinstance(v, tuple): n.inputs[i].default_value = (*v, 1)
        else: L(v, n.inputs[i])
    return n.outputs[0]
co = nodo('TexCoord').outputs['Object']
def ruido(esc, det=5, dis=.0): n = nodo('TexNoise'); n.inputs['Scale'].default_value = esc; n.inputs['Detail'].default_value = det; n.inputs['Distortion'].default_value = dis; L(co, n.inputs['Vector']); return n.outputs[0]
def oc(dist): n = nodo('AmbientOcclusion', samples=16); n.inputs['Distance'].default_value = dist; return n.outputs['AO']
r1, r2, r3, r4 = ruido(2.2, 6, 1.2), ruido(9, 8, .6), ruido(28, 4), ruido(4.5, 9, 2.2)
laton = mezcla(.55, rampa(r1, (.32, (.36, .17, .035)), (.5, (.62, .34, .075)), (.68, (.86, .56, .17))), rampa(r2, (.3, (.42, .20, .04)), (.55, (.70, .41, .10)), (.75, (.95, .68, .26))))
cobre = rampa(r2, (.3, (.20, .055, .025)), (.55, (.42, .13, .055)), (.75, (.68, .28, .13)))
hierro = rampa(r2, (.3, (.045, .055, .06)), (.7, (.16, .18, .19)))
a = nodo('Attribute', attribute_name='mat').outputs['Fac']
c = mezcla(cuenta('GREATER_THAN', a, .17), laton, cobre); c = mezcla(cuenta('GREATER_THAN', a, .5), c, hierro); c = mezcla(cuenta('GREATER_THAN', a, .84), c, (.10, .055, .02))
ao, ao2 = oc(.34), oc(.07)
z = nodo('SeparateXYZ'); L(co, z.inputs[0])
verde = cuenta('MULTIPLY', cuenta('MULTIPLY', rampa(r4, (.47, (0, 0, 0)), (.60, (1, 1, 1))), rampa(ao, (.45, (1, 1, 1)), (.93, (0, 0, 0)))), .85)
c = mezcla(verde, c, rampa(r3, (.35, (.05, .17, .13)), (.65, (.22, .46, .36))))
c = mezcla(.75, c, rampa(ao, (.25, (.30, .20, .20)), (.70, (.78, .70, .62)), (.95, (1, 1, 1))), 'MULTIPLY')
c = mezcla(cuenta('MULTIPLY', rampa(ao2, (.55, (1, 1, 1)), (.84, (0, 0, 0))), .94), c, (.022, .012, .008))  # la tinta
canto = nodo('NewGeometry').outputs['Pointiness']; c = mezcla(cuenta('MULTIPLY', rampa(canto, (.53, (0, 0, 0)), (.60, (1, 1, 1))), .45), c, (1.0, .80, .42))  # cantos gastados, más claros
em = nodo('Emission'); L(c, em.inputs[0]); L(em.outputs[0], nodo('OutputMaterial').inputs[0])
im = bpy.data.images.new('casco', TAM, TAM); ti = nodo('TexImage'); ti.image = im; nt.nodes.active = ti
C.data.materials.clear(); C.data.materials.append(mt)
sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = MU; sc.render.bake.margin = 6
sc.view_settings.view_transform = 'Standard'
bpy.ops.object.bake(type='EMIT'); im.filepath_raw = sale + '/casco.png'; im.file_format = 'PNG'; im.save()

# --- La malla, en un archivo pequeño: posición (3 × int16), dibujo (2 × uint16), normal (4 × int8) y, aparte, los triángulos
me = C.data; n = len(me.loops); p = np.empty(len(me.vertices) * 3, 'f'); me.vertices.foreach_get('co', p); p = p.reshape(-1, 3)
vi = np.empty(n, 'i'); me.loops.foreach_get('vertex_index', vi); nn = np.array([l.vector for l in me.corner_normals], 'f'); uv = np.empty(n * 2, 'f'); me.uv_layers.active.data.foreach_get('uv', uv); uv = uv.reshape(-1, 2)
aj = lambda q: np.stack([q[:, 0], q[:, 2], -q[:, 1]], 1); ESC = 1.6
fila = np.concatenate([np.round(aj(p[vi]) / ESC * 32767), np.round(np.clip(uv, 0, 1) * 65535), np.round(aj(nn) * 127)], 1).astype('i4')
uni, inv = np.unique(fila, axis=0, return_inverse=True); inv = inv.ravel(); assert len(uni) < 65536
with open(sale + '/casco.bin', 'wb') as f:
    d = np.zeros(len(uni), dtype=[('p', '<i2', 3), ('q', '<i2'), ('u', '<u2', 2), ('n', 'i1', 4)]); d['p'] = uni[:, :3]; d['u'] = uni[:, 3:5]; d['n'][:, :3] = uni[:, 5:8]; f.write(d.tobytes()); f.write(inv.astype('<u2').tobytes())
json.dump({'vertices': len(uni), 'indices': n, 'escala': ESC, 'ventana': {'r': RV, 'y': .02, 'z': .98}}, open(sale + '/casco.json', 'w'))
print('vértices', len(uni), 'triángulos', n // 3)
if len(sys.argv) > 3: bpy.ops.wm.save_as_mainfile(filepath=sys.argv[3])
