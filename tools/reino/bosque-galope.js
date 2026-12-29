// El galope de verdad: cada dibujo que corre se parte, al cargarlo, en cuerpo y cuatro patas (no se descarga nada más) y las patas se mueven sin parar, al ritmo de lo que avanza.
// Sirve para el unicornio (de espaldas y de frente) y para los lobos (de lado y de frente). Las medidas son píxeles de cada dibujo.
// pata: [nombre, por dónde gira [x, y], contorno, delante o detrás del cuerpo (1 / -1), cuánto se atrasa en el paso (0 a 1), hasta dónde llega el casco]
const GALOPE = {
  'l-corre1': { borra: [[0, 172], [148, 180], [172, 203], [225, 214], [258, 192], [300, 190], [335, 214], [400, 232], [430, 230], [470, 212], [505, 226], [524, 200], [545, 162], [638, 158], [638, 330], [0, 330]], patas: [
    ['tl', [275, 188], [[236, 186], [306, 184], [292, 214], [256, 246], [218, 251], [192, 288], [186, 330], [146, 330], [146, 298], [174, 244], [208, 220]], -1, 0.07],
    ['dl', [512, 190], [[484, 184], [522, 182], [532, 204], [582, 234], [638, 278], [630, 296], [588, 293], [558, 258], [502, 238], [492, 222]], -1, 0.07],
    ['tc', [232, 140], [[178, 150], [208, 118], [258, 118], [284, 162], [256, 194], [226, 217], [152, 238], [106, 304], [62, 308], [66, 274], [118, 202], [164, 196]], 1, 0],
    ['dc', [446, 158], [[412, 134], [468, 134], [480, 186], [472, 212], [522, 246], [588, 300], [584, 328], [538, 326], [496, 294], [438, 258], [410, 238], [404, 200]], 1, 0]] },
  'l-corre2': { borra: [[0, 214], [168, 170], [192, 202], [216, 200], [240, 190], [268, 188], [300, 205], [326, 206], [352, 190], [374, 208], [408, 224], [446, 204], [466, 172], [575, 150], [575, 330], [0, 330]], patas: [
    ['tl', [282, 188], [[262, 202], [272, 180], [302, 190], [300, 220], [287, 254], [292, 284], [350, 312], [346, 328], [310, 328], [262, 272], [262, 234]], -1, 0.07],
    ['dl', [424, 192], [[388, 214], [408, 190], [440, 192], [472, 250], [466, 278], [434, 318], [408, 320], [410, 288], [434, 262], [418, 244]], -1, 0.07],
    ['tc', [232, 138], [[178, 120], [214, 106], [262, 112], [278, 160], [267, 196], [242, 234], [243, 256], [290, 300], [293, 328], [242, 324], [202, 268], [214, 214], [176, 170]], 1, 0],
    ['dc', [374, 156], [[338, 172], [352, 132], [408, 132], [414, 180], [374, 214], [376, 284], [362, 299], [296, 303], [294, 282], [342, 270], [344, 250], [324, 204]], 1, 0]] },
  'l-viene': { borra: [[0, 262], [66, 262], [102, 262], [118, 282], [140, 290], [152, 280], [160, 262], [198, 262], [226, 262], [340, 280], [340, 420], [0, 420]], patas: [
    ['tl', [130, 268], [[114, 262], [148, 262], [148, 300], [146, 342], [118, 342], [114, 300]], -1, 0.5, 338], ['tc', [205, 258], [[186, 240], [228, 240], [226, 290], [216, 362], [180, 362], [184, 330], [196, 290]], -1, 0.72, 360],
    ['dl', [85, 252], [[62, 232], [104, 232], [106, 280], [104, 308], [126, 350], [122, 382], [100, 384], [70, 320]], 1, 0, 380], ['dc', [178, 252], [[152, 262], [168, 232], [202, 232], [202, 290], [176, 350], [174, 418], [112, 418], [126, 372], [144, 320]], 1, 0.24, 415]] },
  'l-jefe': { borra: [[0, 400], [104, 398], [160, 400], [172, 424], [208, 444], [238, 430], [246, 400], [300, 402], [350, 402], [435, 440], [435, 620], [0, 620]], patas: [
    ['tl', [212, 420], [[174, 404], [238, 404], [230, 470], [216, 545], [196, 545], [196, 470]], -1, 0.5, 540], ['tc', [322, 400], [[292, 360], [352, 360], [350, 430], [332, 548], [276, 548], [284, 480], [300, 430]], -1, 0.72, 545],
    ['dl', [136, 380], [[100, 350], [172, 350], [170, 440], [202, 520], [202, 575], [160, 575], [130, 520], [106, 420]], 1, 0, 570], ['dc', [272, 386], [[234, 400], [246, 352], [312, 352], [312, 420], [268, 520], [280, 620], [192, 620], [210, 540], [236, 470]], 1, 0.24, 616]] },
  'u-g1': { borra: [[0, 640], [60, 620], [104, 566], [108, 498], [150, 500], [168, 504], [206, 508], [234, 500], [262, 492], [316, 478], [316, 760], [0, 760]], patas: [
    ['dl', [174, 500], [[150, 486], [186, 486], [184, 590], [196, 640], [186, 662], [158, 660], [152, 620], [160, 580]], -1, 0.5, 655], ['dc', [216, 500], [[202, 486], [232, 486], [228, 600], [220, 684], [196, 684], [198, 650]], -1, 0.6, 678],
    ['tl', [138, 500], [[102, 470], [154, 482], [156, 560], [154, 660], [172, 730], [160, 760], [124, 758], [122, 690], [128, 640], [118, 580]], 1, 0, 756], ['tc', [240, 492], [[208, 540], [214, 470], [286, 456], [272, 530], [258, 566], [246, 660], [252, 710], [236, 734], [202, 726], [204, 690], [220, 640]], 1, 0.12, 730]] },
  'u-viene': { borra: [[0, 470], [40, 402], [62, 398], [98, 424], [126, 420], [148, 424], [178, 412], [206, 418], [236, 412], [276, 372], [300, 420], [420, 430], [420, 640], [0, 640]], patas: [
    ['tl', [138, 424], [[118, 414], [154, 414], [152, 470], [120, 560], [116, 598], [84, 596], [90, 560], [116, 510]], -1, 0.5, 594], ['tc', [232, 412], [[208, 400], [262, 392], [250, 450], [214, 530], [202, 600], [160, 600], [170, 560], [196, 500]], -1, 0.72, 596],
    ['dl', [84, 404], [[56, 372], [108, 372], [106, 420], [76, 450], [70, 500], [92, 550], [90, 582], [54, 582], [46, 500], [38, 446]], 1, 0, 578], ['dc', [180, 404], [[150, 426], [152, 376], [208, 376], [206, 430], [168, 510], [148, 590], [138, 640], [94, 640], [100, 590], [128, 520], [132, 486]], 1, 0.24, 636]] },
};
/** Parte el dibujo `n` en sus piezas (`n:cuerpo`, `n:tl`…); el original ya no hace falta. */
function parteGalope(n, im) {
  const G = GALOPE[n], corta = (pts, borra) => { const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]), m = 6, x0 = borra ? 0 : max(0, min(...xs) - m), y0 = borra ? 0 : max(0, min(...ys) - m), x1 = borra ? im.width : min(im.width, max(...xs) + m), y1 = borra ? im.height : min(im.height, max(...ys) + m), c = document.createElement('canvas'); c.width = x1 - x0; c.height = y1 - y0; const g = c.getContext('2d'); if (borra) g.drawImage(im, 0, 0); g.save(); g.filter = 'blur(2.5px)'; if (borra) g.globalCompositeOperation = 'destination-out'; g.beginPath(); pts.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x - x0, y - y0)); g.fill(); g.restore(); if (!borra) { g.globalCompositeOperation = 'source-in'; g.drawImage(im, -x0, -y0); } return { c, x0, y0 }; };
  G.w = im.width; G.h = im.height; const pon = (k, q) => { GRUESOS[`${n}:${k}`] = [0.7, k === 'cuerpo' ? 30 : 14]; textura(`${n}:${k}`, q.c); return [q.x0, q.y0, q.c.width, q.c.height]; }; G.cuerpo = pon('cuerpo', corta(G.borra, true)); G.cajas = G.patas.map((p) => pon(p[0], corta(p[2])));
}
/** Cómo va cada pata en el momento `f` del paso (vueltas): giro, estirón y desplazamiento en píxeles. `aire` = en pleno salto. */
function posePata(n, i, f, aire = 0) {
  const p = GALOPE[n].patas[i], tras = p[0][0] === 't', lado = /corre/.test(n), a = ((f - p[4]) % 1 + 1) % 1;
  if (lado) { const u = (a * 2) % 1, c = (1 + cos(u * 2 * PI)) / 2, uno = n === 'l-corre1'; return { r: uno ? (tras ? 0.5 * c - 0.08 : -0.52 * c + 0.1) : tras ? 0.14 - 0.62 * c : 0.62 * c * (u > 0.5 ? 1 : 0.55) - 0.08, sy: 1 - 0.1 * (uno ? c : 1 - c), dy: 0 }; }
  // vista por delante o por detrás: el casco pisa y viene hacia nosotros (baja en la pantalla) o se aleja; en el aire, la pata se encoge
  const [, [, y0], , , , pie] = p, L = pie - y0, frente = n !== 'u-g1', apoyo = 0.42, k = a < apoyo ? a / apoyo : (a - apoyo) / (1 - apoyo), pisa = a < apoyo, va = pisa ? k : 1 - su(0, 1, k), lejos = frente ? 1 - va : va; // 0 = lejos (arriba), 1 = cerca (abajo)
  let y = (lejos - 0.42) * 0.24 * L - (pisa ? 0 : sin(k * PI) * 0.36 * L); if (aire) y = mez(y, tras === !frente ? 0.02 * L : -0.34 * L, aire); return { r: (pisa ? 0 : 0.1 * sin(k * PI)) * (p[1][0] < GALOPE[n].w * 0.45 ? 1 : -1), sy: 1 + y / L, dy: 0 };
}
/** Pinta a uno galopando: los pies en (x, y, z), `h` de alto, `f` = pasos dados (cada unidad, un ciclo entero). `o` como en `pinta`. */
function galopando(n, x, y, z, h, f, { aire = 0, rot = 0, esp = 1, dir = [1, 0], ...o } = {}) {
  if (/corre/.test(n)) n = ((f % 1) + 1) % 1 < 0.5 ? 'l-corre1' : 'l-corre2'; const G = GALOPE[n], K = h / 330, k = /corre/.test(n) ? K : h / G.h, lado = /corre/.test(n), ciclo = f * 2 * PI, cab = rot + (lado ? 0.045 * sin(ciclo - 0.6) : 0) * esp, cx = lado ? 300 : G.w * (n === 'u-g1' ? 0.6 : n === 'u-viene' ? 0.4 : 0.42), bote = (lado ? 0.045 * abs(sin(ciclo)) : (1 - aire) * 0.035 * (0.5 + 0.5 * sin(ciclo + 1))) * h, c = cos(cab), q = sin(cab);
  const pieza = (id, [X, Y, w, a], px, py, r, sy, fondo) => { const u = (px - cx) * k * esp, v = (G.h - py) * k; pinta(`${n}:${id}`, x + dir[1] * fondo, y + bote, z - dir[0] * fondo, a * k * sy, { ...o, w: w * k, px: (px - X) / w, py: 1 - (py - Y) / a, ox: u * c - v * q, oy: u * q + v * c, rot: cab + r * esp, esp, dir }); };
  const pata = (s1) => G.patas.forEach((p, i) => { if (p[3] !== s1) return; const g = posePata(n, i, f, aire); pieza(p[0], G.cajas[i], p[1][0], p[1][1], g.r, g.sy, 0.03 * s1); });
  pata(-1); pieza('cuerpo', G.cuerpo, cx, G.h * 0.55, 0, 1, 0); pata(1); return bote;
}
