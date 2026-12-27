// La obra del Palacio, con relieve de verdad: columnas, cornisa y zócalo que salen de la pared y vigas que cuelgan del techo. La pintura es la de siempre (AB-5 y AB-7), sobre una pieza que se repite.
// Las medidas están en puntos de cada lámina (1024 × 1024); el relieve, en metros. Va detrás de palacio.js: `cuadro` llama a `pintaObra`.
const OBRA = prog(`precision highp float;attribute vec3 q;attribute vec2 uvq;attribute vec3 nq;varying vec2 uv;varying float d,o;varying vec3 n;uniform vec4 pieza;uniform float sala;${CURVA}
void main(){float r=q.z*sala;vec3 p;if(pieza.x==0.){p=vec3((q.x*2.-1.)*${LADO}*sala,${TECHO}*sala-r,pieza.y+q.y*pieza.z);uv=uvq;n=vec3(nq.x,-nq.z,nq.y);}else{p=vec3(pieza.x*(${LADO}*sala-r),(1.-q.y)*${TECHO}*sala,pieza.y+q.x*pieza.z);uv=vec2(uvq.x,.003+.994*uvq.y);n=vec3(-pieza.x*nq.z,-nq.y,nq.x);}o=length(nq);n/=o;gl_Position=mira(p,vec2(0.));d=gl_Position.w;}`,
`precision highp float;varying vec2 uv;varying float d,o;varying vec3 n;uniform sampler2D t;${LUZ}${LUZ_N}void main(){gl_FragColor=vec4(texture2D(t,uv).rgb*o*luzN(d,n),1.);}`);
const tope2 = (v, l) => { for (let i = 1; i < l.length; i++) if (v <= l[i][0]) { const [a, x] = l[i - 1], [b, y] = l[i]; return x + (y - x) * (v - a) / (b - a || 1); } return l[l.length - 1][1]; };
/** Cuánto sale la pared en cada punto de la lámina. */
const salePared = (x, y) => {
  const lado = min(x, 1024 - x), col = lado < 94;
  if (y < 126) return tope2(y, [[0, 0.52], [34, 0.46], [40, 0.36], [88, 0.3], [94, 0.24], [106, 0.2], [122, 0.14], [126, 0.12]]) + (col ? 0.12 : 0);
  if (y > 768) { const zoc = tope2(y, [[768, 0.2], [798, 0.2], [806, 0.12], [962, 0.12], [970, 0.18], [986, 0.2], [1024, 0.22]]), panel = y > 818 && y < 944 && ([[120, 328], [402, 622], [702, 906]].some(([a, b]) => x > a && x < b)) ? -0.055 : 0, poste = (x > 334 && x < 388) || (x > 634 && x < 690) ? 0.07 : 0; return zoc + panel + poste + (col ? 0.16 : 0); }
  if (!col) return 0; const redondo = 0.32 - 0.1 * (lado / 94) ** 2;
  if (y < 236) return redondo + tope2(y, [[126, 0.12], [150, 0.1], [222, 0.02], [236, 0.05]]); if (y > 716) return redondo + tope2(y, [[716, 0.02], [768, 0.1]]); return lado < 80 ? redondo : 0.03;
};
/** Cuánto cuelga el techo: vigas grandes de lado a lado, vigas pequeñas entre ellas y el marco de cada cuadro. */
const cuelgaTecho = (x, y) => { if (y < 30 || y > 972 || (y > 384 && y < 474)) return 0.42; if ((x > 226 && x < 304) || (x > 716 && x < 794)) return 0.3; const dx = min(...[204, 354, 668, 836].map((v) => abs(x - v))), dy = min(...[50, 322, 496, 884].map((v) => abs(y - v))), dentro = (x < 204 || x > 836 || (x > 354 && x < 668)) && ((y > 50 && y < 322) || (y > 496 && y < 884)); return dentro ? 0 : 0.12 - (min(dx, dy) < 6 ? 0.03 : 0); };
/** De una función de relieve a una malla: caras planas (cada arista se nota) y sombra en los rincones. */
function relieve(f, xs, ys) {
  const v = [], oc = (x, y) => { let k = 0; const h = f(x, y); for (let i = 0; i < 8; i++) k += max(0, min(0.4, f(lim(x + 26 * cos(i * PI / 4), 0, 1024), lim(y + 26 * sin(i * PI / 4), 0, 1024)) - h)); return max(0.5, 1 - k * 0.32); };
  const P = ys.map((y) => xs.map((x) => [x / 1024, y / 1024, f(x, y), oc(x, y)]));
  for (let i = 0; i < ys.length - 1; i++) for (let j = 0; j < xs.length - 1; j++) { const a = P[i][j], b = P[i][j + 1], c = P[i + 1][j], d = P[i + 1][j + 1], L = TECHO, nx = -((b[2] - a[2]) + (d[2] - c[2])) / 2 / ((b[0] - a[0]) * L), ny = -((c[2] - a[2]) + (d[2] - b[2])) / 2 / ((c[1] - a[1]) * L), m = hypot(nx, ny, 1), corta = (q, otros) => { let [tx, ty, h] = q; for (const [w, k] of otros) { const s = w[2] - h; if (s > 0.05) { const g = min(0.9, s / L); if (k) ty = w[1] + Math.sign(w[1] - q[1]) * g * 0.8; else tx = w[0] + Math.sign(w[0] - q[0]) * g * 0.8; } } return [tx, ty]; }; // los costados siguen la pintura de lo que sobresale, en vez de estirar la del borde
    const V = { a: [a, corta(a, [[b, 0], [c, 1]])], b: [b, corta(b, [[a, 0], [d, 1]])], c: [c, corta(c, [[d, 0], [a, 1]])], d: [d, corta(d, [[c, 0], [b, 1]])] };
    for (const i of 'acbbcd') { const [q, uv] = V[i], o = q[3] / m; v.push(q[0], q[1], q[2], uv[0], uv[1], nx * o, ny * o, o); } }
  const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); [[0, 3, 0], [1, 2, 12], [2, 3, 20]].forEach(([i, k, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 32, o); }); gl.bindVertexArray(null); return { va, n: v.length / 8 };
}
const canto = (l) => l.flatMap((v) => [v - 2, v + 2]), LISTONES = [0, 160, 340, 512, 684, 864, 1024];
const PARED_OBRA = [relieve(salePared, [0, 26, 52, 74, ...canto([80, 94, 120, 328, 334, 388, 402]), 512, ...canto([622, 634, 690, 702, 906, 930, 944]), 950, 972, 998, 1024], [0, 34, 40, 88, 94, 106, 122, ...canto([126]), 150, 222, 236, 480, 716, ...canto([768]), 798, 806, ...canto([818, 944]), 962, 970, 986, 1024]), relieve(() => 0, LISTONES, [0, 1024])];
const VIGAS = [relieve(cuelgaTecho, [0, ...canto([204, 226, 304, 354]), 512, ...canto([668, 716, 794, 836]), 1024], [0, ...canto([30, 50]), 186, ...canto([322, 384, 474, 496]), 690, ...canto([884, 972]), 1024]), relieve(() => 0, [0, 512, 1024], LISTONES)];
/** Paredes y techo, por piezas fijas en el mundo: con relieve las de cerca y lisas las de lejos, que no se distinguen. */
function pintaObra() {
  const z = s.camara.z, u = OBRA.u; pon(OBRA); gl.uniform1f(u('sala'), s.sala);
  for (const [t, largo, mallas, lados] of [['pared', TECHO * s.sala, PARED_OBRA, [-1, 1]], ['techo', 2 * LADO * s.sala, VIGAS, [0]]]) { gl.bindTexture(gl.TEXTURE_2D, T[t].t); for (let k = floor((z - 1) / largo); k * largo < z + 62; k++) { const m = mallas[k * largo - z > 24 ? 1 : 0]; gl.bindVertexArray(m.va); for (const l of lados) { gl.uniform4f(u('pieza'), l, k * largo, largo, 0); gl.drawArrays(gl.TRIANGLES, 0, m.n); } } }
  gl.bindVertexArray(null);
}
