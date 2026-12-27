// Las casas de Los tres cerditos en 3D (se carga solo al llegar a sus escenas). Las piezas las parte tools/cuentos/casa-paja/piezas.py y tools/cuentos/casas/; la caída la calcula Blender.
// La casa de paja en 3D sobre la lámina del cuento: mientras está quieta se ve exactamente igual que pintada; al soplar, cada haz sigue el vuelo que ha calculado Blender (vuela.py).
// crearPaja(gl, { piezas, vuelo, camara, hoja }) → { pinta(cam, t, { tiembla, dt }), nuevo() }; `t` son los segundos desde que empieza el soplido.
export function crearPaja(gl, { piezas, vuelo, camara: K, hoja }) {
  const GRUPO = 20, ab = (v) => [v[0], v[2], v[1]], C = ab(K.C), R = ab(K.r), U = ab(K.u), D = ab(K.w), F = K.f, NAVE = [-0.764, 0.645, 0], N = piezas.length;
  const B = new Int16Array(Uint8Array.from(atob(vuelo.bin), (c) => c.charCodeAt(0)).buffer), pose = new Float32Array(N * 7);
  const suyo = []; // lo que ocupa en la tarjeta gráfica: se suelta con `fin()`
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const prog = (v, f, at) => { const p = gl.createProgram(); suyo.push(() => gl.deleteProgram(p)); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) }; };
  const VE = `uniform vec4 cam;uniform vec3 C,R,U,D;uniform float F;
vec4 lamina(vec3 p){vec3 d=p-C;float z=dot(d,D),x=dot(d,R),y=dot(d,U);return vec4((2.*(1000.-cam.x)*z+2.*F*x)/cam.z,-(2.*(666.5-cam.y)*z-2.*F*y)/cam.w,(z*(60.+3.)-2.*60.*3.)/57.,z);}`;
  const PZ = prog(`precision highp float;attribute vec3 p,n;attribute vec4 q;uniform vec4 g[${GRUPO}],s[${GRUPO}];${VE}varying vec2 uv;varying float luz;
vec3 gira(vec4 k,vec3 v){vec3 t=2.*cross(k.xyz,v);return v+k.w*t+cross(k.xyz,t);}
void main(){int i=int(q.z+.5);vec4 a=g[i],b=s[i];vec3 w=gira(a,p)+b.xyz,m=gira(a,n);uv=q.xy;vec3 L=normalize(vec3(-.55,-.5,.67));float mu=1.-abs(a.w);mu=clamp(mu*8.,0.,1.);
float cara=dot(m,normalize(C-w));luz=q.w*(1.+.6*(dot(m,L)-dot(n,L)));luz=mix(q.w,clamp(.96+.3*dot(m,L)*sign(cara+.0001),.74,1.22),mu);gl_Position=lamina(w);}`,
  `precision mediump float;varying vec2 uv;varying float luz;uniform sampler2D t;uniform float al;void main(){vec4 c=texture2D(t,uv);if(c.a<.42)discard;vec3 k=c.rgb/max(c.a,.01);k*=luz;gl_FragColor=vec4(k*al,al);}`, ['p', 'n', 'q']);
  const SO = prog(`precision highp float;attribute vec4 q;attribute float k;${VE}varying vec2 v;varying float a;void main(){v=q.zw;a=k;gl_Position=lamina(vec3(q.xy,.015));}`, 'precision mediump float;varying vec2 v;varying float a;void main(){float r=1.-smoothstep(.1,1.,length(v));gl_FragColor=vec4(.10,.08,.03,1.)*r*a;}', ['q', 'k']);
  const PA = prog(`precision highp float;attribute vec3 p;attribute vec3 c;${VE}varying vec3 co;void main(){co=c;gl_Position=lamina(p);}`, 'precision mediump float;varying vec3 co;void main(){gl_FragColor=vec4(co,1.);}', ['p', 'c']);
  // --- mallas, en grupos de veinte piezas
  const bufer = (t, d, m = gl.STATIC_DRAW) => { const b = gl.createBuffer(); suyo.push(() => gl.deleteBuffer(b)); gl.bindBuffer(t, b); gl.bufferData(t, d, m); return b; }, orden = piezas.map((_, i) => i).filter((i) => piezas[i].tipo !== 'hueco'), grupos = [], hueco = piezas.findIndex((p) => p.tipo === 'hueco');
  const haz = (ids) => { const v = [], ix = []; ids.forEach((i, j) => { const p = piezas[i], z = v.length / 10, V = p.v.map(ab), n = V.map(() => [0, 0, 0]); for (let k = 0; k < p.t.length; k += 3) { const [a, b, c] = [p.t[k], p.t[k + 1], p.t[k + 2]], e = V[b].map((x, q) => x - V[a][q]), f = V[c].map((x, q) => x - V[a][q]), w = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const q of [a, b, c]) w.forEach((x, y) => { n[q][y] -= x; }); ix.push(z + a, z + b, z + c); } V.forEach((x, k) => { const l = Math.hypot(...n[k]) || 1; v.push(...x, ...n[k].map((y) => y / l), ...p.uv[k], j, p.osc); }); }); return { ids, v: bufer(gl.ARRAY_BUFFER, new Float32Array(v)), i: bufer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix)), n: ix.length }; };
  for (let k = 0; k < orden.length; k += GRUPO) grupos.push(haz(orden.slice(k, k + GRUPO))); const gHueco = haz([hueco]);
  const tex = gl.createTexture(); suyo.push(() => gl.deleteTexture(tex)); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hoja); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  // --- pajas sueltas
  const MAX = 1500, pv = new Float32Array(MAX * 6 * 6), pb = bufer(gl.ARRAY_BUFFER, pv, gl.DYNAMIC_DRAW), sv = new Float32Array(N * 6 * 5), sb = bufer(gl.ARRAY_BUFFER, sv, gl.DYNAMIC_DRAW); let pajas = [], dadas = new Set(), goteo = 0;
  const az = (a, b) => a + (b - a) * Math.random(), COL = [[0.93, 0.78, 0.38], [0.85, 0.66, 0.27], [0.97, 0.87, 0.55], [0.7, 0.5, 0.2], [0.55, 0.37, 0.15]];
  const suelta = (x, y, z, n, f = 1) => { for (let i = 0; i < n && pajas.length < MAX; i++) { const a = az(0, 6.28), e = az(-0.7, 0.9), c = Math.cos(e); pajas.push({ x: x + az(-0.3, 0.3), y: y + az(-0.3, 0.3), z: Math.max(0.05, z + az(-0.35, 0.35)), vx: az(-1.5, 0.4) * f, vy: az(-1.4, 1.2) * f, vz: az(-0.3, 2.6) * f, d: [c * Math.cos(a), c * Math.sin(a), Math.sin(e)], g: az(-7, 7), h: az(-5, 5), l: az(0.12, 0.36), w: az(0.007, 0.016), m: az(0.5, 1.25), c: COL[(Math.random() * COL.length) | 0] }); } };
  const quieta = (i) => piezas[i].tipo === 'hueco';
  function postura(t) { const f = Math.max(0, Math.min(vuelo.pasos - 1.001, t * vuelo.ps)), a = Math.floor(f), k = f - a, n = N * 7; for (let i = 0; i < n; i++) { const e = i % 7 < 3 ? 1000 : 32767; pose[i] = (B[a * n + i] * (1 - k) + B[(a + 1) * n + i] * k) / e; } }
  const soplo = (t) => Math.max(0, Math.min(1, t / 0.4)) * Math.max(0, Math.min(1, (3.6 - t) / 0.6));
  const g = new Float32Array(GRUPO * 4), s = new Float32Array(GRUPO * 4);
  const vista = (P, cam) => { gl.useProgram(P.p); gl.uniform4fv(P.u('cam'), cam); gl.uniform3fv(P.u('C'), C); gl.uniform3fv(P.u('R'), R); gl.uniform3fv(P.u('U'), U); gl.uniform3fv(P.u('D'), D); gl.uniform1f(P.u('F'), F); };
  function pintaGrupo(o, t, A, tiembla, al) {
    gl.bindBuffer(gl.ARRAY_BUFFER, o.v); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 40, 24); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.i);
    o.ids.forEach((i, j) => { const q = i * 7, sue = vuelo.suelta[i], k = t < sue ? tiembla * (piezas[i].tipo === 'paja' ? 1 : 0.3) : 0, z = pose[q + 2], l = Math.hypot(pose[q + 3], pose[q + 4], pose[q + 5], pose[q + 6]) || 1, w = 0.02 * k * (0.4 + z * 0.35); s.set([pose[q] + NAVE[0] * w * (1.2 + Math.sin(A * 31 + i)), pose[q + 1] + NAVE[1] * w * (1.2 + Math.sin(A * 31 + i)), z + w * 0.7 * Math.sin(A * 43 + i * 2.1), 0], j * 4); g.set([pose[q + 4] / l + 0.03 * k * Math.sin(A * 37 + i * 1.7), pose[q + 5] / l, pose[q + 6] / l, pose[q + 3] / l], j * 4); });
    gl.uniform4fv(PZ.u('g'), g); gl.uniform4fv(PZ.u('s'), s); gl.uniform1f(PZ.u('al'), al); gl.drawElements(gl.TRIANGLES, o.n, gl.UNSIGNED_SHORT, 0);
  }
  /** Las sombras de lo que vuela, en la hierba. Va antes que los personajes. */
  function sombras(cam, t) {
    postura(t); let n = 0; for (const i of orden) { const q = i * 7, z = pose[q + 2]; if (t < vuelo.suelta[i] || z > 4) continue; const r = 0.42 + 0.16 * z, a = 0.42 * Math.exp(-z * 0.9), x = pose[q] + 0.35 * z, y = pose[q + 1] + 0.3 * z; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { sv.set([x + u * r, y + v * r, u, v, a], n * 5); n++; } }
    if (!n) return; vista(SO, cam); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sv.subarray(0, n * 5)); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16); gl.drawArrays(gl.TRIANGLES, 0, n); gl.disableVertexAttribArray(1);
  }
  function mueve(t, dt) {
    const v = soplo(t); goteo += dt * v * (t < 3.2 ? 70 : 0); while (goteo > 1) { goteo--; const i = orden[(Math.random() * orden.length) | 0]; if (t < vuelo.suelta[i]) { const q = i * 7; suelta(pose[q], pose[q + 1], pose[q + 2], 1, 0.6); } }
    orden.forEach((i) => { if (dadas.has(i) || t < vuelo.suelta[i]) return; dadas.add(i); const q = i * 7; suelta(pose[q], pose[q + 1], pose[q + 2], piezas[i].tipo === 'paja' ? 6 : 3); });
    for (const p of pajas) { if (p.z <= 0.021 && v < 0.35) { p.z = 0.02; p.q = 1; continue; } const k = 1 - Math.exp(-dt * 2.6 * p.m), r = 9.5 * v * p.m * Math.min(1, 0.25 + p.z); p.vx += (NAVE[0] * r - p.vx) * k; p.vy += (NAVE[1] * r + 1.6 * v * Math.sin(p.x * 1.7 + t * 5 + p.g) - p.vy) * k; p.vz += ((v > 0.05 ? 2.2 * v * Math.sin(p.x * 1.3 + p.y + t * 4 + p.h) + 0.6 * v : 0) - 1.7 * (1 - v * 0.6) - p.vz) * k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < 0.02) { p.z = 0.02; p.vz = Math.abs(p.vz) * 0.2; p.d[2] *= 0.3; }
      const c = Math.cos(p.g * dt), e = Math.sin(p.g * dt), a = Math.cos(p.h * dt), b = Math.sin(p.h * dt), [x, y, z] = p.d, x2 = c * x - e * y, y2 = e * x + c * y; p.d = [a * x2 - b * z, y2, b * x2 + a * z]; }
  }
  function pintaPajas(cam) {
    let n = 0; for (const p of pajas) { const [x, y, z] = p.d, q = p.q ? 0.15 : 1, dx = x * p.l, dy = y * p.l, dz = z * p.l * q; let wx = y * D[2] - z * D[1], wy = z * D[0] - x * D[2], wz = x * D[1] - y * D[0]; const l = (Math.hypot(wx, wy, wz) || 1) / p.w; wx /= l; wy /= l; wz /= l; const P = [[p.x - dx - wx, p.y - dy - wy, p.z - dz - wz], [p.x + dx - wx, p.y + dy - wy, p.z + dz - wz], [p.x + dx + wx, p.y + dy + wy, p.z + dz + wz], [p.x - dx + wx, p.y - dy + wy, p.z - dz + wz]]; for (const i of [0, 1, 2, 0, 2, 3]) { pv.set(P[i], n * 6); pv.set(i > 1 ? p.c.map((k) => k * 0.8) : p.c, n * 6 + 3); n++; } }
    if (!n) return; vista(PA, cam); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pv.subarray(0, n * 6)); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.drawArrays(gl.TRIANGLES, 0, n); gl.disableVertexAttribArray(1);
  }
  return {
    fin: () => suyo.splice(0).forEach((f) => f()),
    sombras, quieta, nuevo: () => { pajas = []; dadas = new Set(); goteo = 0; }, suelta: (i) => vuelo.suelta[i], puerta: () => { const i = piezas.findIndex((p) => p.tipo === 'puerta'); return pose[i * 7 + 2]; },
    pinta(cam, t, { A = t, dt = 0, tiembla = 0 } = {}) {
      postura(t); if (dt) mueve(t, dt); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); vista(PZ, cam); gl.bindTexture(gl.TEXTURE_2D, tex); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
      const ho = 1 - Math.max(0, Math.min(1, (t - 1.9) / 0.4)); for (const o of grupos) pintaGrupo(o, t, A, tiembla, 1); if (ho > 0.01) pintaGrupo(gHueco, 0, A, 0, ho);
      gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); pintaPajas(cam); gl.disable(gl.DEPTH_TEST);
    },
  };
}

// Una casa del cuento en 3D sobre su lámina: piezas macizas (madera.py, ladrillos.py) pintadas con el propio dibujo. Quietas, se ven igual que la lámina.
// const c = crearCasa(gl, { malla, camara, hoja }); c.casa() las pone en su sitio; c.vuelo(datos, t) las pone como calculó Blender; c.pose = [x, y, z, qx, qy, qz, qw, se ve] de cada una (x, y = suelo; z = arriba).
export function crearCasa(gl, { malla: M, camara: K, hoja, suelo = () => 0 }) {
  const GR = 24, ab = (v) => [v[0], v[2], v[1]], C = ab(K.C), R = ab(K.r), U = ab(K.u), D = ab(K.w), F = K.f, N = M.n, bin = (s, T) => new T(Uint8Array.from(atob(s), (c) => c.charCodeAt(0)).buffer), pose = new Float32Array(N * 8), CE = M.c.map(ab);
  const suyo = []; // lo que ocupa en la tarjeta gráfica: se suelta con `fin()`
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); return o; };
  const prog = (v, f, at) => { const p = gl.createProgram(); suyo.push(() => gl.deleteProgram(p)); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); const u = {}; return { p, u: (n) => (n in u ? u[n] : (u[n] = gl.getUniformLocation(p, n))) }; };
  const VE = `uniform vec4 cam;uniform vec3 C,R,U,D;uniform float F;
vec4 lamina(vec3 p){vec3 d=p-C;float z=dot(d,D),x=dot(d,R),y=dot(d,U);return vec4((2.*(1000.-cam.x)*z+2.*F*x)/cam.z,-(2.*(666.5-cam.y)*z-2.*F*y)/cam.w,(z*(70.+4.)-2.*70.*4.)/66.,z);}`;
  const PZ = prog(`precision highp float;attribute vec3 p,n;attribute vec4 q;uniform vec4 g[${GR}],s[${GR}];uniform vec4 hoja;${VE}varying vec2 uv;varying float luz;
vec3 gira(vec4 k,vec3 v){vec3 t=2.*cross(k.xyz,v);return v+k.w*t+cross(k.xyz,t);}
void main(){int i=int(q.z+.5);vec4 a=g[i],b=s[i];vec3 w=gira(a,p)*b.w+b.xyz,m=gira(a,n);uv=(q.xy-hoja.xy)*hoja.zw;vec3 L=normalize(vec3(-.55,-.5,.67));float mu=clamp((1.-abs(a.w))*8.,0.,1.);
luz=q.w*(1.+.6*(dot(m,L)-dot(n,L)));luz=mix(luz,q.w*clamp(.9+.34*dot(m,L),.66,1.22),mu);gl_Position=lamina(w);}`,
  'precision mediump float;varying vec2 uv;varying float luz;uniform sampler2D t;uniform vec3 tono;void main(){gl_FragColor=vec4(texture2D(t,uv).rgb*luz*tono,1.);}', ['p', 'n', 'q']);
  const SO = prog(`precision highp float;attribute vec4 q;attribute vec2 k;${VE}varying vec2 v;varying float a;void main(){v=q.zw;a=k.x;gl_Position=lamina(vec3(q.xy,k.y+.012));}`, 'precision mediump float;varying vec2 v;varying float a;void main(){float r=1.-smoothstep(.1,1.,length(v));gl_FragColor=vec4(.07,.05,.03,1.)*r*a;}', ['q', 'k']);
  const PA = prog(`precision highp float;attribute vec3 p;attribute vec3 c;${VE}varying vec3 co;void main(){co=c;gl_Position=lamina(p);}`, 'precision mediump float;varying vec3 co;void main(){gl_FragColor=vec4(co,1.);}', ['p', 'c']);
  const bufer = (t, d, m = gl.STATIC_DRAW) => { const b = gl.createBuffer(); suyo.push(() => gl.deleteBuffer(b)); gl.bindBuffer(t, b); gl.bufferData(t, d, m); return b; };
  // --- mallas: cada cara con su sitio (aristas vivas), en grupos
  const V = bin(M.v, Int16Array), UV = bin(M.uv, Int16Array), OS = bin(M.som, Uint8Array), TR = bin(M.t, M.t16 ? Uint16Array : Uint8Array), grupos = [], radio = new Float32Array(N); let v0 = 0, t0 = 0, g = null;
  for (let i = 0; i < N; i++) {
    if (!g || g.ids.length === GR) grupos.push(g = { ids: [], d: [], ix: [] }); const nv = M.nv[i], nt = M.nt[i], j = g.ids.length, z = g.d.length / 10, P = [], n = []; g.ids.push(i);
    for (let k = 0; k < nv; k++) { const q = (v0 + k) * 3; P.push([V[q] / 1000, V[q + 2] / 1000, V[q + 1] / 1000]); n.push([0, 0, 0]); radio[i] = Math.max(radio[i], Math.hypot(...P[k])); }
    for (let k = 0; k < nt; k++) { const [a, b, c] = [0, 1, 2].map((y) => TR[(t0 + k) * 3 + y]), e = P[b].map((x, y) => x - P[a][y]), f = P[c].map((x, y) => x - P[a][y]), w = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]; for (const y of [a, b, c]) w.forEach((x, m) => { n[y][m] -= x; }); g.ix.push(z + a, z + b, z + c); }
    P.forEach((x, k) => { const l = Math.hypot(...n[k]) || 1; g.d.push(...x, ...n[k].map((y) => y / l), UV[(v0 + k) * 2] / 10, UV[(v0 + k) * 2 + 1] / 10, j, OS[v0 + k] / 100 * M.osc[i]); }); v0 += nv; t0 += nt;
  }
  for (const o of grupos) { o.v = bufer(gl.ARRAY_BUFFER, new Float32Array(o.d)); o.i = bufer(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(o.ix)); o.n = o.ix.length; o.d = o.ix = null; }
  const tex = gl.createTexture(); suyo.push(() => gl.deleteTexture(tex)); gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, hoja); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const MAX = 700, pv = new Float32Array(MAX * 36), pb = bufer(gl.ARRAY_BUFFER, pv, gl.DYNAMIC_DRAW), sv = new Float32Array(N * 36), sb = bufer(gl.ARRAY_BUFFER, sv, gl.DYNAMIC_DRAW), az = (a, b) => a + (b - a) * Math.random(); let trozos = [];
  const vista = (P, cam) => { gl.useProgram(P.p); gl.uniform4fv(P.u('cam'), cam); gl.uniform3fv(P.u('C'), C); gl.uniform3fv(P.u('R'), R); gl.uniform3fv(P.u('U'), U); gl.uniform3fv(P.u('D'), D); gl.uniform1f(P.u('F'), F); };
  const casa = () => { for (let i = 0; i < N; i++) { pose.set(CE[i], i * 8); pose.set([0, 0, 0, 1, 1], i * 8 + 3); } }; casa(); const ug = new Float32Array(GR * 4), us = new Float32Array(GR * 4), [hx, hy, hx2, hy2] = M.caja, W = pose.length;
  return {
    fin: () => suyo.splice(0).forEach((f) => f()),
    pose, n: N, tipo: M.tipo, centro: CE, casa, radio,
    vuelo(d, t) { d.B ??= bin(d.bin, Int16Array); const f = Math.max(0, Math.min(d.pasos - 1.001, t * d.ps)), a = Math.floor(f), k = f - a, B = d.B; for (let i = 0; i < N; i++) { const u = (a * N + i) * 7, v = u + N * 7, q = i * 8; for (let y = 0; y < 7; y++) pose[q + (y < 3 ? y : y === 3 ? 6 : y - 1)] = (B[u + y] * (1 - k) + B[v + y] * k) / (y < 3 ? 1000 : 32767); pose[q + 7] = 1; } },
    /** La casa entera se tuerce (g, en radianes) hacia donde va el aire; `fija(i)` no se mueve. */
    tuerce(g, aire, fija = () => false) { casa(); for (let i = 0; i < N; i++) { if (fija(i)) continue; const q = i * 8, z = Math.max(0, pose[q + 2]), h = g * 0.45; pose[q] += aire[0] * z * g; pose[q + 1] += aire[1] * z * g; pose[q + 2] -= z * g * g * 0.5; pose[q + 3] = -aire[1] * Math.sin(h); pose[q + 4] = aire[0] * Math.sin(h); pose[q + 6] = Math.cos(h); } },
    /** Un punto de la casa, en la lámina. */
    enLamina: ([x, y, z]) => { const d = [x - C[0], y - C[1], z - C[2]], p = (a) => d[0] * a[0] + d[1] * a[1] + d[2] * a[2], w = p(D); return [1000 + (F * p(R)) / w, 666.5 - (F * p(U)) / w, F / w]; },
    sombras(cam, fuerza = 0.42) {
      let n = 0; for (let i = 0; i < N; i++) { const q = i * 8; if (!pose[q + 7]) continue; const s = suelo(pose[q], pose[q + 1]), z = pose[q + 2] - s; if (z > 4 || z < -0.2) continue; const r = Math.min(1.1, radio[i] * 0.8) + 0.14 + 0.12 * z, a = fuerza * Math.exp(-z * 0.9), x = pose[q] + 0.35 * z, y = pose[q + 1] + 0.3 * z; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) { sv.set([x + u * r, y + v * r, u, v, a, s], n * 6); n++; } }
      if (!n) return; vista(SO, cam); gl.bindBuffer(gl.ARRAY_BUFFER, sb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, sv.subarray(0, n * 6)); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16); gl.drawArrays(gl.TRIANGLES, 0, n); gl.disableVertexAttribArray(1);
    },
    /** Astillas, trocitos de mortero…: n trozos en [x, y, z]. */
    suelta([x, y, z], n, { f = 1, col = [[0.6, 0.42, 0.22]], l = [0.04, 0.16], w = [0.006, 0.02], va = [0, 0] } = {}) { for (let i = 0; i < n && trozos.length < MAX; i++) { const a = az(0, 6.28), e = az(-0.7, 0.9), c = Math.cos(e); trozos.push({ x: x + az(-0.25, 0.25), y: y + az(-0.25, 0.25), z: z + az(-0.1, 0.2), vx: az(-1.6, 1.6) * f + va[0], vy: az(-1.6, 1.6) * f + va[1], vz: az(0.2, 3.2) * f, d: [c * Math.cos(a), c * Math.sin(a), Math.sin(e)], g: az(-9, 9), h: az(-7, 7), l: az(...l), w: az(...w), c: col[(Math.random() * col.length) | 0] }); } },
    limpia() { trozos = []; },
    pinta(cam, dt = 0, tono = [1, 1, 1]) {
      gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); vista(PZ, cam); gl.uniform3fv(PZ.u('tono'), tono); gl.uniform4f(PZ.u('hoja'), hx, hy, 1 / (hx2 - hx), 1 / (hy2 - hy)); gl.bindTexture(gl.TEXTURE_2D, tex); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2);
      for (const o of grupos) { let hay = 0; o.ids.forEach((i, j) => { const q = i * 8, l = Math.hypot(pose[q + 3], pose[q + 4], pose[q + 5], pose[q + 6]) || 1; hay += pose[q + 7]; us.set([pose[q], pose[q + 1], pose[q + 2], pose[q + 7]], j * 4); ug.set([pose[q + 3] / l, pose[q + 4] / l, pose[q + 5] / l, pose[q + 6] / l], j * 4); }); if (!hay) continue;
        gl.uniform4fv(PZ.u('g'), ug); gl.uniform4fv(PZ.u('s'), us); gl.bindBuffer(gl.ARRAY_BUFFER, o.v); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 40, 24); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.i); gl.drawElements(gl.TRIANGLES, o.n, gl.UNSIGNED_SHORT, 0); }
      gl.disableVertexAttribArray(1); gl.disableVertexAttribArray(2); let n = 0;
      for (const p of trozos) { const s = suelo(p.x, p.y) + 0.02; if (dt && !p.q) { p.vz -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < s) { p.z = s; if (Math.abs(p.vz) < 1) p.q = 1; p.vz *= -0.3; p.vx *= 0.5; p.vy *= 0.5; p.d[2] *= 0.3; } const c = Math.cos(p.g * dt), e = Math.sin(p.g * dt), a = Math.cos(p.h * dt), b = Math.sin(p.h * dt), [x, y, z] = p.d, x2 = c * x - e * y, y2 = e * x + c * y; p.d = [a * x2 - b * z, y2, b * x2 + a * z]; }
        const [x, y, z] = p.d, dx = x * p.l, dy = y * p.l, dz = z * p.l * (p.q ? 0.15 : 1); let wx = y * D[2] - z * D[1], wy = z * D[0] - x * D[2], wz = x * D[1] - y * D[0]; const l = (Math.hypot(wx, wy, wz) || 1) / p.w; wx /= l; wy /= l; wz /= l; const P = [[p.x - dx - wx, p.y - dy - wy, p.z - dz - wz], [p.x + dx - wx, p.y + dy - wy, p.z + dz - wz], [p.x + dx + wx, p.y + dy + wy, p.z + dz + wz], [p.x - dx + wx, p.y - dy + wy, p.z - dz + wz]]; for (const i of [0, 1, 2, 0, 2, 3]) { pv.set(P[i], n * 6); pv.set(p.c.map((k, m) => k * tono[m] * (i > 1 ? 0.8 : 1)), n * 6 + 3); n++; } }
      if (n) { vista(PA, cam); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, pv.subarray(0, n * 6)); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); gl.drawArrays(gl.TRIANGLES, 0, n); gl.disableVertexAttribArray(1); }
      gl.disable(gl.DEPTH_TEST);
    },
  };
}
