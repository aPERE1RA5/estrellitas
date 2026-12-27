# Plantilla para que Gemini pinte la «piel» de un objeto 3D: cuatro vistas sin perspectiva (frente, su izquierda, detrás, su derecha) sobre blanco.
# Uso: python plantilla.py <casco.bin> <casco.json> <color.webp> <salida.png> <vistas.json>   (con el Python donde está bpy)
import sys, json, math, struct, numpy as np, bpy
from mathutils import Matrix
bin_, meta, color, sale, vis = sys.argv[1:6]; m = json.load(open(meta)); b = open(bin_, 'rb').read(); nv, ni = m['vertices'], m['indices']
d = np.frombuffer(b, np.dtype([('p', '<i2', 4), ('uv', '<u2', 2), ('n', 'i1', 4)]), nv); idx = np.frombuffer(b, '<u2', ni, nv * 16).reshape(-1, 3)
P = d['p'][:, :3] / 32767 * m['escala']; P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1); uv = d['uv'] / 65535  # de y arriba a z arriba
bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; me = bpy.data.meshes.new('o'); me.from_pydata(P.tolist(), [], idx.tolist()); l = me.uv_layers.new(); fl = idx.ravel(); q = uv[fl]; l.data.foreach_set('uv', q.ravel().astype('f'))
ob = bpy.data.objects.new('o', me); sc.collection.objects.link(ob); mt = bpy.data.materials.new('m'); mt.use_nodes = True; nt = mt.node_tree; nt.nodes.clear(); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(color); e = nt.nodes.new('ShaderNodeEmission'); o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(t.outputs[0], e.inputs[0]); nt.links.new(e.outputs[0], o.inputs[0]); me.materials.append(mt)
c = (P.min(0) + P.max(0)) / 2; lado = float(np.ptp(P, 0).max()) * 1.1; cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = lado; co = bpy.data.objects.new('c', cam); sc.collection.objects.link(co); sc.camera = co
sc.render.engine = 'CYCLES'; sc.cycles.samples = 24; sc.cycles.use_denoising = False; sc.render.film_transparent = True; sc.render.resolution_x = sc.render.resolution_y = 1400; sc.view_settings.view_transform = 'Standard'
from PIL import Image
H = Image.new('RGB', (2800, 2800), 'white')
for k, a in enumerate((0, 90, 180, 270)): # la cámara da la vuelta; 0 = de frente (el frente mira a -y)
    r = Matrix.Rotation(math.radians(a), 4, 'Z') @ Matrix.Translation((0, -5, 0)) @ Matrix.Rotation(math.pi / 2, 4, 'X'); co.matrix_world = Matrix.Translation(c.tolist()) @ r
    sc.render.filepath = f'{sale}.{k}.png'; bpy.ops.render.render(write_still=True); i = Image.open(f'{sale}.{k}.png').convert('RGBA'); H.paste(i, (k % 2 * 1400, k // 2 * 1400), i)
H.save(sale); json.dump(dict(centro=c.tolist(), lado=lado, vistas=[0, 90, 180, 270], hoja=[2, 2]), open(vis, 'w'))
