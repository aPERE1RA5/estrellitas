// La Araña Gigante, en 3D: cuerpo, cabeza, quelíceros y ocho patas que se mueven de verdad, con pelos. Las medidas (en puntos de su lámina, 1075 × 660) y la pintura son las del dibujo «ar».
// Todo es una sola malla; cada punto sabe de qué pieza es y a qué altura de la pata está, y la tarjeta gráfica la dobla. z = 0 es el plano de sus ojos; hacia atrás, positivo.
const ARANA = (() => {
  const v = [], caras = [], PARTE = { cuerpo: 12, cabeza: 13, colmillo: 10 };
  const pon = (x, y, z, u, w, n, pieza, k) => { const l = hypot(...n) || 1; v.push(x - 537.5, y, z, u / 1075, w / 660, n[0] / l, n[1] / l, n[2] / l, pieza, k); return v.length / 10 - 1; };
  const rejilla = (F, Q, f) => { const b = v.length / 10; for (let i = 0; i <= F; i++) for (let j = 0; j <= Q; j++) pon(...f(i / F, j / Q)); for (let i = 0; i < F; i++) for (let j = 0; j < Q; j++) { const a = b + i * (Q + 1) + j; caras.push(a, a + Q + 1, a + 1, a + 1, a + Q + 1, a + Q + 2); } };
  const bola = (cx, cy, cz, rx, ry, rz, pieza, F = 22, Q = 30, enc = 0.965) => rejilla(F, Q, (a, b) => { const t = a * PI, g = b * 2 * PI, n = [sin(t) * sin(g), -cos(t), -sin(t) * cos(g)]; return [cx + n[0] * rx, cy + n[1] * ry, cz + n[2] * rz, cx + n[0] * rx * enc, cy + n[1] * ry * enc, [n[0] / rx, n[1] / ry, n[2] / rz], pieza, 0]; });
  /** Un tramo de pata, entre A y B (con su fondo), con la pintura del tramo [a, b] de la lámina. */
  const tubo = (A, B, r0, r1, a, b, pr, pieza, k0, k1, l) => {
    const d = B.map((q, i) => q - A[i]), L = hypot(...d), e = d.map((q) => q / L), p = [e[1], -e[0], 0], m = hypot(p[0], p[1]) || 1; p[0] /= m; p[1] /= m; const o = [e[1] * p[2] - e[2] * p[1], e[2] * p[0] - e[0] * p[2], e[0] * p[1] - e[1] * p[0]]; if (o[2] > 0) o.forEach((q, i) => { o[i] = -q; });
    const dx = b[0] - a[0], dy = b[1] - a[1], M = hypot(dx, dy), px = dy / M, py = -dx / M;
    rejilla(9, 12, (t, g) => { const c = -0.05 + 1.1 * t, bor = min(1, min(t, 1 - t) * 7), r = mez(r0, r1, t) * Math.sqrt(1 - (1 - bor) ** 2) * (1 + 0.1 * sin(t * PI)), h = g * 2 * PI, s1 = sin(h), c1 = cos(h), T = lim(c, 0.03, 0.97), n = [0, 1, 2].map((i) => p[i] * s1 + o[i] * c1), x = A[0] + d[0] * c + n[0] * r, q = [x, A[1] + d[1] * c + n[1] * r, A[2] + d[2] * c + n[2] * r];
      if (l > 0) { q[0] = 1075 - q[0]; n[0] = -n[0]; } return [...q, a[0] + dx * T + px * pr * 0.86 * s1, a[1] + dy * T + py * pr * 0.86 * s1, n, pieza, mez(k0, k1, lim(c))]; });
  };
  bola(537, 108, 300, 138, 110, 175, PARTE.cuerpo); bola(537, 262, 95, 110, 76, 112, PARTE.cabeza, 20, 30); // el abdomen y la cabeza
  // Cada pata: sus articulaciones [x, y, z], y la pintura: [de, a, medio ancho] de cada tramo en la lámina
  const F1 = [[418, 352], [348, 262], 31], P = [
    [[[432, 330, 70], [352, 262, 10], [302, 326, -40], [260, 446, -80], [238, 582, -105], [212, 652, -125]], [F1, [[340, 262], [302, 326], 27], [[310, 340], [262, 444], 22], [[256, 456], [240, 576], 15], [[238, 588], [216, 644], 12]], [31, 27, 22, 15, 12, 4]],
    [[[424, 312, 100], [264, 224, 60], [212, 284, 30], [138, 388, 5], [104, 514, -10], [46, 570, -20]], [F1, [[258, 226], [216, 282], 24], [[206, 296], [142, 386], 20], [[134, 398], [106, 510], 14], [[98, 520], [54, 564], 11]], [28, 24, 20, 14, 11, 4]],
    [[[424, 290, 140], [272, 158, 150], [204, 202, 160], [112, 290, 165], [70, 424, 170], [10, 468, 172]], [[[385, 236], [284, 166], 27], [[266, 160], [212, 196], 24], [[198, 212], [116, 286], 19], [[108, 298], [72, 418], 13], [[62, 430], [18, 466], 10]], [27, 24, 19, 13, 10, 4]],
    [[[430, 262, 180], [338, 84, 270], [282, 122, 320], [226, 236, 370], [206, 372, 400], [176, 416, 405]], [[[400, 226], [346, 96], 25], [[266, 160], [212, 196], 24], [[198, 212], [116, 286], 19], [[108, 298], [72, 418], 13], [[62, 430], [18, 466], 10]], [25, 22, 17, 12, 9, 4]]];
  for (const l of [-1, 1]) P.forEach(([J, T, R], i) => T.forEach(([a, b, pr], q) => tubo(J[q], J[q + 1], R[q], R[q + 1], a, b, pr, i + (l > 0 ? 4 : 0), q / 5, (q + 1) / 5, l)));
  for (const l of [-1, 1]) { // los palpos, los quelíceros y sus colmillos
    const J = [[452, 344, 20], [442, 372, -5], [444, 424, -22], [458, 474, -30], [486, 514, -34]], T = [[[450, 352], [444, 374], 20], [[440, 388], [444, 426], 17], [[448, 434], [458, 472], 14], [[466, 482], [484, 512], 11]]; T.forEach(([a, b, pr], q) => tubo(J[q], J[q + 1], [20, 17, 14, 11][q], [17, 14, 11, 5][q], a, b, pr, l > 0 ? 9 : 8, q / 4, (q + 1) / 4, l));
    const b = v.length / 10; bola(503, 372, 8, 31, 50, 38, l > 0 ? 11 : 10, 14, 18, 0.9); if (l > 0) for (let i = b; i < v.length / 10; i++) { v[i * 10] = -v[i * 10]; v[i * 10 + 5] = -v[i * 10 + 5]; }
    [[[496, 412, -8], [506, 434, -20], 11, 7], [[506, 432, -20], [524, 450, -24], 7, 1]].forEach(([A, B, r0, r1]) => tubo(A, B, r0, r1, [498, 418], [520, 446], 6, l > 0 ? 11 : 10, 0, 0, l));
  }
  // los pelos: puntas finas que salen de la piel; se ven sobre todo en el contorno
  const N = v.length / 10, az = (i) => ((sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1; for (let i = 0; i < 2600; i++) { const a = floor(az(i + 1) * N) * 10, q = v.slice(a, a + 10), g = q[8] >= 12 ? 1.5 : 1, L = (7 + 12 * az(i + 7)) * g, d = [az(i + 3) - 0.5, az(i + 5) * 0.9, az(i + 9) - 0.5], n = [q[5], q[6], q[7]], t = [n[1] || 0.1, -n[0], 0], b = v.length / 10; if (q[8] > 9 && q[8] < 12) continue;
    for (const [e, f] of [[-1, 0], [1, 0], [0, 1]]) v.push(q[0] + t[0] * e * 1.5 * g + (n[0] + d[0] * 0.7) * L * f, q[1] + t[1] * e * 1.5 * g + (n[1] + d[1] * 0.7) * L * f, q[2] + (n[2] + d[2] * 0.7) * L * f, q[3], q[4], ...n, q[8] + 0.25, q[9]); caras.push(b, b + 1, b + 2); }
  const va = gl.createVertexArray(); gl.bindVertexArray(va); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); [[0, 3, 0], [1, 2, 12], [2, 3, 20], [3, 2, 32]].forEach(([i, k, o]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, k, gl.FLOAT, false, 40, o); });
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(caras), gl.STATIC_DRAW); gl.bindVertexArray(null);
  // P[pieza]: cuánto se mueve la punta (x, y, z) y cuánto sube la rodilla
  const p = prog(`precision highp float;attribute vec3 q;attribute vec2 uvq;attribute vec3 nq;attribute vec2 hq;varying vec2 uv;varying vec3 n;varying float pelo;uniform vec4 P[14];uniform vec4 sitio;uniform vec2 gira;${MIRA_CINE}
void main(){uv=uvq;int i=int(hq.x+.01);pelo=fract(hq.x);vec4 m=P[i];vec3 v=q;float k=hq.y;if(i<10){v+=m.xyz*k*k*(3.-2.*k);v.y-=m.w*sin(min(1.,k*1.6)*3.1416);}else if(i<12){float a=m.x*smoothstep(330.,450.,q.y);v.x+=a;v.y+=m.y;}else v+=nq*m.x*(i==12?1.:.4);
v.y-=273.;float s=sin(gira.y),c=cos(gira.y);v.xz=vec2(v.x*c+v.z*s,v.z*c-v.x*s);vec3 N=vec3(nq.x*c+nq.z*s,nq.y,nq.z*c-nq.x*s);s=sin(gira.x);c=cos(gira.x);v.xy=vec2(v.x*c+v.y*s,v.y*c-v.x*s);N.xy=vec2(N.x*c+N.y*s,N.y*c-N.x*s);n=vec3(N.x,-N.y,N.z);
gl_Position=mira(vec3(sitio.x+v.x*sitio.z,-(sitio.y+v.y*sitio.z),v.z*sitio.z),vec2(0.));gl_Position.z=(capa+v.z*.000008)*gl_Position.w;}`,
  `precision highp float;varying vec2 uv;varying vec3 n;varying float pelo;uniform sampler2D t;uniform vec4 tin;uniform float emis;${LUZ}${LUZ_N}
void main(){vec3 N=normalize(n);if(!gl_FrontFacing&&pelo<.1&&N.z>0.)discard;vec4 c=texture2D(t,uv,-.6);c.rgb/=max(c.a,.3);float r=pow(1.-abs(N.z),3.);vec3 l=mix(luzN(0.,N),vec3(1.),emis);c.rgb*=tin.rgb*l*(pelo>.1?.55:1.);c.rgb+=vec3(.10,.15,.24)*r*(.4+l.b)*(pelo>.1?.5:1.);gl_FragColor=vec4(c.rgb,1.)*tin.a;}`);
  return { va, n: caras.length, p, puntos: v.length / 10 };
})();
/** Pinta la araña con el centro de sus ojos en `a.x`, `a.y`; `a.h` = su alto. Anda en el sitio cuando se acerca, y si no, respira, tantea con las patas de delante y mueve los colmillos. */
function pintaArana3D(a, rot) {
  const { A } = s, k = a.h / 660, u = ARANA.p.u, M = new Float32Array(56), ant = a.antes ?? a.h; a.antes = a.h; a.anda = mez(a.anda ?? 0, min(1, abs(a.h - ant) / a.h * 60), 0.12);
  for (let i = 0; i < 8; i++) { const g = A * 7 + (i % 2 ? PI : 0) + (i > 3 ? PI : 0) + i * 0.35, sube = max(0, sin(g)) * a.anda, l = i > 3 ? 1 : -1, tantea = i % 4 === 0 ? max(0, sin(A * 0.9 + (l > 0 ? 2.4 : 0))) ** 6 * (1 - a.anda) : 0, tic = max(0, sin(A * 1.3 + i * 2.1)) ** 24 * 9; M.set([cos(g) * 16 * a.anda + l * 8 * tantea, -sube * 62 - tantea * 95 - tic, -cos(g) * 40 * a.anda - tantea * 110, 5 * sin(A * 1.7 + i) + 26 * sube + 30 * tantea], i * 4); }
  for (const i of [8, 9]) M.set([4 * sin(A * 5 + i * 2), 7 * sin(A * 6.3 + i * 3), -12 * abs(sin(A * 3.1 + i)), 0], i * 4); const m = 7 * max(0, sin(A * 2.2)) ** 3; M.set([-m, 0, 0, 0], 40); M.set([m, 0, 0, 0], 44); M.set([3.4 * sin(A * 1.5), 0, 0, 0], 48);
  gl.useProgram(ARANA.p.p); camaraCine(ARANA.p); gl.uniform1f(u('capa'), 0.99 - 0.004 * min((capa += 2), 480)); gl.uniform4fv(u('P'), M); gl.uniform4f(u('sitio'), a.x, a.y, k, 0); gl.uniform2f(u('gira'), rot, 0.13 * sin(A * 0.55) + 0.04 * sin(A * 1.9)); gl.uniform4f(u('tin'), 1, 1, 1.12, a.al); gl.uniform1f(u('emis'), a.emis ?? 0.05);
  gl.bindTexture(gl.TEXTURE_2D, T.ar.t); gl.bindVertexArray(ARANA.va); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.drawElements(gl.TRIANGLES, ARANA.n, gl.UNSIGNED_SHORT, 0); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(null); gl.useProgram(CINE.p); volHecho = null;
}
