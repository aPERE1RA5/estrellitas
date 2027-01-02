// ☁️ El mar de nubes pintado, visto desde la escalera: el mismo del vuelo en la dragona (los cúmulos de la AS-1 repetidos), como un suelo muy abajo; y los retratos de las tres nubes amigas.
const P_MARE = prog3('in vec2 q; out vec2 vU; void main(){ vU=q*2.-1.; gl_Position=vec4(vU,.99999,1.); }', `in vec2 vU; uniform sampler2D uTex; uniform float uY; void main(){ vec3 d=normalize(F+R*vU.x/FO.x+U*vU.y/FO.y); vec3 c=cielo(d,.6); float t=(uY-E.y)/min(d.y,-.015); vec2 p=E.xz+d.xz*t+vec2(A*.35,0.);
  vec3 a=texture(uTex,p/96.,2.4).rgb,b=texture(uTex,p.yx/210.+.37,2.).rgb; /* aguadas suaves: el detalle lo llevan los cúmulos de encima */ vec3 m=mix(mix(a,b,.45+.35*smoothstep(50.,140.,t)),vec3(.49,.57,.71),.52); float h=dot(a,vec3(.33)); m*=.80+.30*smoothstep(.36,.62,h); c=mix(m*vec3(.90,.96,1.07),c,max(smoothstep(140.,420.,t),step(-.015,d.y))); o=vec4(c,1.); }`, ['q']);
/** El campo de nubes visto desde arriba: se hace una vez, con los cuatro cúmulos. */
async function hazCampo() {
  if (T.campo) return; const I = await Promise.all([1, 2, 3, 4].map((i) => imagen(`nube-${i}`))), c = lona(1024, 1024), q = c.getContext('2d'), az_ = (i, j) => { const k = sin(i * 127.1 + j * 311.7) * 43758.5; return k - floor(k); }; q.fillStyle = '#566c98'; q.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 260; i++) { const im = I[i % 4], w = 140 + 190 * az_(i, 1), h = w * im.height / im.width, x = 1024 * az_(i, 2), y = (i * 397 % 260) / 260 * 1024; q.globalAlpha = 0.9; for (const X of [x - 1024, x, x + 1024]) for (const Y of [y - 1024, y, y + 1024]) if (X > -w && X < 1024 + w && Y > -h && Y < 1024 + h) { q.save(); q.translate(X, Y); q.rotate((az_(i, 9) - 0.5) * 0.9); q.scale(az_(i, 5) > 0.5 ? 1 : -1, 1); q.drawImage(im, -w / 2, -h / 2, w, h); q.restore(); } }
  textura('campo', c); for (const e of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, e, gl.REPEAT); const x = gl.getExtension('EXT_texture_filter_anisotropic'); if (x) gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4);
}
const sueltaCampo = () => { for (const n of Object.keys(T)) if (/^(campo$|amiga-)/.test(n)) { gl.deleteTexture(T[n].t); delete T[n]; } };
/** Pinta el cielo y, debajo, el mar a la altura `y`, con cúmulos que asoman. */
function pintaMar(y) {
  con(P_MARE); tex('campo'); gl.uniform1f(usa3.u('uY'), y); gl.bindVertexArray(V_CUAD); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.enable(gl.BLEND); gl.depthMask(false); const g = 19, az_ = (i, j, k) => { const q = sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5; return q - floor(q); }, l = [], ci = Math.round((cam.p[0] + cam.Rh[2] * -52) / g), cj = Math.round((cam.p[2] + cam.Rh[0] * 52) / g);
  for (let i = ci - 5; i <= ci + 5; i++) for (let j = cj - 4; j <= cj + 4; j++) { const e = 12 + 15 * az_(i, j, 3), p = [(i + az_(i, j, 1) - 0.5) * g + 2 * sin(s.A * 0.07 + i), y - e * 0.22, (j + az_(i, j, 2) - 0.5) * g], d = pto(mas(p, cam.p, -1), cam.F); if (d > 14 && d < 98 && seVe(mas(p, [0, e / 2, 0]), e * 0.8, 100)) l.push([d, p, e, az_(i, j, 5)]); }
  for (const [d, p, e, k] of l.sort((a, b) => b[0] - a[0])) pintaM(`nube-${1 + floor(k * 4)}`, p, e, { emis: 1, al: su(14, 30, d) * su(98, 74, d) * 0.95, tin: [0.94, 0.98, 1.08], esp: k * 8 % 1 > 0.5 ? 1 : -1 });
  gl.disable(gl.BLEND); gl.depthMask(true);
}
/** 🐛🐢🐌 Retrata a las tres nubes amigas (`amiga-…`), para ponerlas en la escalera de un solo dibujo cada una. Hace falta un MUNDO puesto. */
async function retrataAmigas() {
  await dibujosNube(); const w = 704, h = 384, g = { p: cam.p, R: cam.R, U: cam.U, F: cam.F, Rh: cam.Rh }, fbo = gl.createFramebuffer(), ni = MUNDO.niebla, pie = PIE; PIE = [0, -1, 0]; MUNDO.niebla = 0; const z = foco() * 1.92, K_ = 0.01; // (lo que está a más de 100 m no se pinta: por eso se retratan en pequeño)
  Object.assign(cam, { p: [0, 0, -z], R: [(W / HH) / (w / h), 0, 0], U: [0, 1, 0], F: [0, 0, 1], Rh: [1, 0, 0] }); vista = cam;
  for (const t of ['gusano', 'tortuga', 'caracol']) {
    const c = hazNube(t, 0, 0), q = gl.createTexture(); empareja(c); c.vivo = c.al = 1; c.ojos = OJOS_N[t].map(([x, y]) => { let m = c.P[0], d = 1e9; for (const p of c.P) { const [a, b] = sitioP(c, p), e = hypot(a - x, b - y); if (e < d) { d = e; m = p; } } const [a, b] = sitioP(c, m); return { p: m, dx: (x - a) * 2, dy: (y - b) * 2, t: -9 }; });
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, q); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.bindTexture(gl.TEXTURE_2D, null);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q, 0); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T[MUNDO.fondo].t); cuenta++; usa3 = null;
    pintaNube(c, (n, x, y, e, o = {}) => pintaM(n, [x * K_, y * K_, 0], e * K_, { ...o, ...(o.w ? { w: o.w * K_ } : {}), emis: 1, sinBruma: 1, esp: o.esp ?? 1 })); // la «y» va hacia abajo, como en las láminas: la imagen queda ya del derecho
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, q); gl.generateMipmap(gl.TEXTURE_2D); T[`amiga-${t}`] = { t: q, w, h, a: w / h };
  }
  gl.deleteFramebuffer(fbo); Object.assign(cam, g); PIE = pie; MUNDO.niebla = ni; cuenta++; usa3 = null;
}
