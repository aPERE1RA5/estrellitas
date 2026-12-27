// Remar hasta el barco (va detrás de barco.js y de barco-laminas.js, en su mismo módulo): un remo a cada lado, estrellas en el agua y unas aletas negras que resultan ser delfines.
const PI2 = Math.PI * 2, r = { on: false, x: 26, z: 74, rum: -2.0, v: 0, gi: 0, t: 0, dedo: [0, 0], fase: 0, cogidas: 0, total: 0, fin: false }, META = [3, 11.5];
// estrellas a los lados del camino, siempre cerca de por donde va
const EST = Array.from({ length: 12 }, (_, i) => { const k = (i + 1) / 13.5; return { x: mez(26, META[0], k) + 2.6 * sin(i * 1.7), z: mez(74, META[1], k), ya: 0 }; });
const DEL = Array.from({ length: 4 }, (_, i) => ({ i, a: i / 4 * PI2, sal: -1, x: 0, z: 0 }));
const REM = [-1, 1].map((l) => { const b = document.createElement('button'); b.className = 'remo'; b.setAttribute('aria-label', l < 0 ? 'Remo izquierdo' : 'Remo derecho'); b.style[l < 0 ? 'left' : 'right'] = '0'; b.innerHTML = `<img alt="" src="${DATOS.remo}"><i>👆</i>`; b.addEventListener('pointerdown', (ev) => { ev.preventDefault(); rema(l); }); document.body.append(b); return { b, im: b.querySelector('img'), l, t: 9, n: 0 }; });
document.head.insertAdjacentHTML('beforeend', '<style>.remo{position:fixed;bottom:0;width:36vw;height:46vh;border:0;background:none;z-index:4;touch-action:none;overflow:visible}.remo img{position:absolute;bottom:-9vh;left:50%;height:52vh;translate:-50% 0;transform-origin:50% 100%;will-change:transform;pointer-events:none}.remo i{position:absolute;left:50%;bottom:22vh;translate:-50% 0;font-size:54px;font-style:normal;display:none}.remo.pista i{display:block;animation:pista .6s ease-in-out infinite alternate}@keyframes pista{to{translate:-50% -18px}}</style>');
function rema(l) { if (!r.on || r.fin) return; const o = REM.find((q) => q.l === l); if (o.t < 0.32) return; o.t = 0; o.n++; r.v = min(4.2, r.v + 1.35); r.gi += -l * 0.16; r.quieto = 0; suena('agua', 0.8, l < 0 ? 0.95 : 1.05); suena('crujido', 0.18, 1.5); REM.forEach((q) => q.b.classList.remove('pista')); }
MAS.avanza = (dt) => {
  if (!r.on) return; r.t += dt; r.quieto = (r.quieto ?? 0) + dt; if (r.quieto > 5) { const o = REM[(r.t / 1.2 | 0) % 2]; REM.forEach((q) => q.b.classList.toggle('pista', q === o)); }
  // el agua la va llevando hacia el barco: no se puede perder
  const dx = META[0] - r.x, dz = META[1] - r.z, d = hypot(dx, dz), al = atan2(dz, dx), dif = atan2(sin(al - r.rum), cos(al - r.rum)); r.rum += r.gi * dt * 2.4 + dif * dt * 0.55; r.gi *= exp(-dt * 2.4); r.v = max(0.22, r.v * exp(-dt * 0.62)); r.x += cos(r.rum) * r.v * dt; r.z += sin(r.rum) * r.v * dt; if (d < 1.6) r.fin = true;
  const lejos = su(26, 9, d); e.rumbo = r.rum; e.ojo = [r.x, 1.62 + ola(r.x, r.z, e.t) * 0.9, r.z]; const lx = cos(r.rum), lz = sin(r.rum); e.mira = [r.x + mez(lx * 20, -r.x, lejos * 0.6), mez(3.2, 9, lejos), r.z + mez(lz * 20, -r.z, lejos * 0.6)]; e.fov = mez(1, 1.12, lejos); if (!e.toca) { e.gx *= exp(-dt * 2); e.gy *= exp(-dt * 2); }
  for (const o of REM) { o.t += dt; const k = min(1, o.t / 0.75), g = o.t < 0.75 ? 34 - 58 * sin(k * Math.PI) : 34 + 2 * sin(r.t * 1.3); o.im.style.transform = `scaleX(${o.l}) rotate(${g.toFixed(1)}deg)`; }
  for (const o of EST) if (!o.ya && hypot(o.x - r.x, o.z - r.z) < 3.4) { o.ya = r.t; r.cogidas++; suena('ojos', 0.7, 1.2); suena('cristal', 0.12, 1.6); }
  // las aletas: dan vueltas, cada vez más cerca… y saltan
  const T = r.t; if (T > 7 && !r.dicho) { r.dicho = 1; r.voz = 'n18'; } if (T > 13 && !r.salto) { r.salto = 1; r.voz = 'n19'; }
  for (const q of DEL) { const ra = mez(17, 6.5, su(5, 13, T)), a = q.a + T * 0.55; q.x = r.x + cos(r.rum) * 9 + cos(a) * ra; q.z = r.z + sin(r.rum) * 9 + sin(a) * ra * 0.8; q.gi = -sin(a); if (T > 13 && q.sal < 0 && (T - 13) % 4.4 > q.i * 0.9 && (T - 13) % 4.4 < q.i * 0.9 + 0.1) { q.sal = 0; suena('salpica', 0.5, 1.2); } if (q.sal >= 0) { q.sal += dt; if (q.sal > 1.5) { q.sal = -1; suena('chof', 0.7); } } }
};
// Estrellas, delfines y gaviotas van dentro del mundo en 3D: el mar los tapa él solo (antes eran imágenes de la página recortadas a cada fotograma, y eso daba los tirones)
MAS.pinta = (cam, clip, pr) => {
  if (!r.on || clip > -50) return; const T = r.t, y = (o) => ola(o.x, o.z, e.t), li = [1.05, 1.02, 1, 1]; gl.disable(gl.CULL_FACE); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); pr(P_LAM, cam, clip); gl.uniform1i(P_LAM.u('uTex'), 0); gl.bindVertexArray(CUAD);
  for (const o of EST) { const k = o.ya ? min(1, (T - o.ya) / 0.5) : 0; if (k < 1) lam('estrella', [o.x, 1.5 + 0.12 * sin(T * 2.4 + o.x) + y(o) + k * 2.4, o.z], 1.1 * (1 - 0.7 * k), { py: 0.5, rot: 0.2 * sin(T * 2 + o.z), tin: li }); }
  for (const q of DEL) if (q.sal >= 0) { const k = q.sal / 1.5; lam('delfin', [q.x, 3.1 * sin(k * PI) - 0.2, q.z], 1.7, { py: 0.4, rot: (k - 0.5) * 1.9 * (q.i % 2 ? -1 : 1), esp: q.i % 2 ? -1 : 1, tin: li }); } else if (T > 4) lam('aleta', [q.x, y(q) - 0.15 - 0.9 * su(6, 4, T), q.z], 0.95, { esp: q.gi > 0 ? 1 : -1, tin: li });
  for (const i of [0, 1]) { const a = T * 0.22 + i * 3; lam('gaviota-v', [r.x * 0.6 + cos(a) * 16, 11 + i * 2 + sin(T), r.z - 22 + sin(a) * 9], 1.8, { py: 0.5, esp: sin(a) > 0 ? -1 : 1, rot: 0.1 * sin(T * 3), tin: li }); } gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE);
};
let ac = null; window.remos = { r, rema, empieza: () => { try { ac = new AudioContext(); ac.resume(); cargaSones(); } catch { ac = null; } Object.assign(e, { modo: 'remos', bote: true, dia: 1, quiere: 1, gx: 0, gy: 0 }); r.on = true; } }; const salida = altoTotal;
document.body.dataset.listo = 2;
