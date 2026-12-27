// --- Andar con un movimiento grabado de una persona (PASOS, hecho por movimiento.py). El dibujo sigue siendo el mismo:
// las curvas mueven cadera, pecho, cabeza y brazos; las piernas se resuelven hacia atrás desde el pie, que cuando pisa no se mueve de su sitio.
const PIERNA = { cad: 1330, rod: 1665, tob: 2018, z: 60, x: [[773, 700, 653], [958, 1032, 1088]] }, LP = 700, LARGO = 1.1; // px de la lámina; [0] la de su derecha, [1] la del ancla
const AN = { mov: null, f: 0, m: 0, d: [0, -1], rumbo: 0, pies: null, frena: null, v: 0, c: null, hx: 0, vx: 0, tela: [0, 0], telav: [0, 0], hueso: [] };
const curva_ = (c, f) => { const n = c.length, q = ((f % 1) + 1) % 1 * n, i = Math.floor(q), t = q - i, g = (k) => c[(i + k + n) % n], a = g(-1), b = g(0), d = g(1), s = g(2); return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - s) * t * t + (3 * b - a - 3 * d + s) * t ** 3); };
const enCurva = (o, f, m) => { const r = {}; for (const k in o) if (k !== 'apoya') r[k] = curva_(o[k], f) * m; return r; };
const LM = () => LP * K * LARGO, izq = () => [-AN.d[1], AN.d[0]], reposo = (i) => (PIERNA.x[i][2] - CX) * K;
const pieEn = (i, f) => { const M = PASOS[AN.mov], c = enCurva(M[i ? 'pieL' : 'pieR'], f, 1), l = izq(), lado = reposo(i) * 0.5 + c.x * LM() * 0.8, dl = c.z * LM(); return { x: e.x + l[0] * lado + AN.d[0] * dl, z: e.z + l[1] * lado + AN.d[1] * dl, h: max(0, c.y) * LM(), baja: c.baja }; };
const enSuelo = (i, f) => { const [s, n] = PASOS[AN.mov][i ? 'pieL' : 'pieR'].apoya, q = (((f * 48 - s) % 48) + 48) % 48; return q <= n ? { si: 1, q: q / n } : { si: 0, q: (q - n) / (48 - n) }; };
const colocaPies = () => { AN.pies = [0, 1].map((i) => ({ x: e.x + reposo(i), z: e.z, h: 0, baja: 0, fijo: 1, off: [0, 0] })); AN.m = 0; AN.frena = null; AN.v = 0; };
const pisa = (i, fuerte = 1) => { const c = lim(3.6 / e.z, 0.12, 1) * fuerte; son.paso(c); son.cadena(); e.temb = max(e.temb, 0.36 * c); echa([AN.pies[i].x, 0.03, AN.pies[i].z - 0.12], 5, { v: 0.7, s: 0.25, r: 0.12, al: 0.16 }); };
/** Un instante de andar. Devuelve cuando llega (llama a destino.ok). */
function andaGrabado(dt) {
  const M = PASOS[AN.mov]; if (!AN.pies || hypot((AN.pies[0].x + AN.pies[1].x) / 2 - e.x, (AN.pies[0].z + AN.pies[1].z) / 2 - e.z) > 1.1) { colocaPies(); AN.hx = 0; }
  if (destino && !AN.frena) {
    const dx = destino.x - e.x, dz = destino.z - e.z, r = hypot(dx, dz);
    if (r < 0.03) { const o = destino.ok; destino = null; o(); return; }
    AN.d = [dx / r, dz / r]; if (AN.m === 0) { const [s, n] = M.pieR.apoya; AN.f = (s + n + 0.5) / 48; }
    AN.m = min(1, AN.m + dt / 0.9); const df = dt / M.seg * (0.55 + 0.45 * AN.m), pulso = 1 + (curva_(M.cadera.z, AN.f + 0.01) - curva_(M.cadera.z, AN.f - 0.01)) * 0; AN.f += df; AN.v = M.avanza * LM() * df / dt * su(0, 1, AN.m) * pulso; const k = min(r, AN.v * dt); e.x += AN.d[0] * k; e.z += AN.d[1] * k;
    AN.pies.forEach((p, i) => { const s = enSuelo(i, AN.f), t = pieEn(i, AN.f);
      if (s.si) { if (!p.fijo) { p.fijo = 1; pisa(i); } p.h = max(0, t.h); p.baja = t.baja; if (s.q < 0.7) p.h *= 0.3; }
      else { if (p.fijo) { p.fijo = 0; p.off = [p.x - t.x, p.z - t.z]; } const w = 1 - su(0, 0.85, s.q); p.x = t.x + p.off[0] * w; p.z = t.z + p.off[1] * w; p.h = t.h; p.baja = t.baja; }
      const k = su(0, 0.55, AN.m); p.h *= k; p.baja *= k; });
    if (r < max(0.12, AN.v * 0.5)) { // se para: frena seguido y junta los pies, de uno en uno
      const a = AN.pies.findIndex((p) => !p.fijo), at = AN.pies[0].z > AN.pies[1].z ? 0 : 1, uno = a >= 0 ? a : at; AN.frena = { t: 0, T: max(0.5, 2 * r / max(0.1, AN.v)), de: [e.x, e.z], a: [destino.x, destino.z], m: AN.m, orden: [uno, 1 - uno], sale: AN.pies.map((p) => ({ ...p })) }; }
  } else if (AN.frena) {
    const g = AN.frena; g.t += dt; const q = lim(g.t / g.T), s = 1 - (1 - q) ** 2; e.x = mez(g.de[0], g.a[0], s); e.z = mez(g.de[1], g.a[1], s); AN.m = g.m * (1 - su(0, 1, q)); AN.f += dt / M.seg * 0.5 * AN.m; AN.v = 0;
    g.orden.forEach((i, k) => { const p = AN.pies[i], ini = k ? 0.42 : 0, w = lim((g.t - ini) / 0.5), o = g.sale[i], c = su(0, 1, w); if (w <= 0) { p.h = o.h; return; } p.x = mez(o.x, g.a[0] + reposo(i), c); p.z = mez(o.z, g.a[1], c); p.h = o.h * (1 - c) + 0.075 * sin(PI * w) * (k || o.fijo ? 1 : 0.4); p.baja = o.baja * (1 - c) + 0.35 * sin(PI * w); if (w >= 1 && !p.junto) { p.junto = 1; p.fijo = 1; pisa(i, k ? 0.7 : 1); } });
    if (g.t > max(g.T, 0.95)) { AN.frena = null; AN.m = 0; AN.pies.forEach((p) => { p.junto = 0; }); const o = destino?.ok; destino = null; o?.(); }
  }
}
const giraA = (v, a, b) => { // el giro más corto que lleva la dirección a hasta la b, aplicado a v
  const k = V.x(a, b), c = a[0] * b[0] + a[1] * b[1] + a[2] * b[2], w = V.x(k, v), q = V.x(k, w), f = 1 / (1 + max(-0.9, c)); return [v[0] + w[0] + q[0] * f, v[1] + w[1] + q[1] * f, v[2] + w[2] + q[2] * f]; };
/** La postura de este instante: una vez por imagen, antes de doblar las mallas. */
function postura(dt) {
  if (!AN.mov) return; const M = PASOS[AN.mov], m = su(0, 1, AN.m), c = { cadera: enCurva(M.cadera, AN.f, m), pecho: enCurva(M.pecho, AN.f, m), cabeza: enCurva(M.cabeza, AN.f, m), brazoL: enCurva(M.brazoL, AN.f, m), brazoR: enCurva(M.brazoR, AN.f, m) }; AN.c = c;
  const alto = max(...M.cadera.y), quiere = (AN.frena || destino) ? Math.atan2(AN.d[0], -AN.d[1]) * 0.75 : 0; AN.rumbo += (quiere * m - AN.rumbo) * min(1, dt * 5);
  c.hx = c.cadera.x * LP * 0.9; c.hz = c.cadera.z * LP; c.hy = -m * 14 + (curva_(M.cadera.y, AN.f) - alto) * LP * 0.9 * m; // hacia arriba
  const pies = AN.pies || [0, 1].map((i) => ({ x: e.x + reposo(i), z: e.z, h: 0, baja: 0 }));
  // tobillo de cada pie; si el pie se inclina, el talón o la punta no se hunden
  const tob = pies.map((p, i) => { const b = lim(p.baja * 0.62, -0.42, 0.75), punta = 150 * sin(b) - 144 * (1 - cos(b)), talon = -60 * sin(b) - 144 * (1 - cos(b)); return { b, p: [CX + (p.x - e.x) / K, PIERNA.tob - max(p.h / K, punta, talon), PIERNA.z + (e.z - p.z) / K] }; });
  const cad = [0, 1].map((i) => { const [x] = PIERNA.x[i], q = troncoG(x, PIERNA.cad, PIERNA.z); return q; });
  let baja = 0; const lar = (i) => { const [a, b, t] = PIERNA.x[i]; return [hypot(a - b, PIERNA.rod - PIERNA.cad), hypot(b - t, PIERNA.tob - PIERNA.rod)]; };
  cad.forEach((h, i) => { const [a, b] = lar(i), T = tob[i].p, L = (a + b) * 0.995, dx = T[0] - h[0], dz = T[2] - h[2], d2 = dx * dx + dz * dz; baja = max(baja, d2 < L * L ? T[1] - h[1] - sqrt(L * L - d2) : 0); }); baja = min(baja, 120); c.hy -= baja; AN.baja = baja;
  cad.forEach((h, i) => { h[1] += baja; const [a, b] = lar(i), T = tob[i].p, v = V.menos(T, h), D = min(hypot(...v), (a + b) * 0.9995), d = V.u(v), l = i ? 1 : -1, ca = (a * a + D * D - b * b) / (2 * a * D), al = Math.acos(lim(ca, -1, 1)); let po = [l * 0.22, 0, 1]; const pe = po[0] * d[0] + po[1] * d[1] + po[2] * d[2]; po = V.u(V.mas(po, d, -pe));
    // en reposo la pierna del dibujo ya tiene su forma: el codo de la rodilla solo cuenta lo que se dobla de más
    const kn = V.mas(V.mas(h, d, a * cos(al)), po, a * sin(al)), [x0, x1, x2] = PIERNA.x[i], r0 = V.u([x1 - x0, PIERNA.rod - PIERNA.cad, 0]), r1 = V.u([x2 - x1, PIERNA.tob - PIERNA.rod, 0]); AN.hueso[i] = { h, kn, t: T, b: tob[i].b, r0, r1, d0: V.u(V.menos(kn, h)), d1: V.u(V.menos(T, kn)) };
    const q = max(0, kn[2] - PIERNA.z) * 0.85; AN.telav[i] += ((q - AN.tela[i]) * 90 - AN.telav[i] * 11) * dt; AN.tela[i] += AN.telav[i] * dt; });
  const hx = c.hx + c.pecho.ladea * 500; if (dt > 0) AN.vx += (((hx - AN.hx) / dt) - AN.vx) * min(1, dt * 12); AN.hx = hx;
}
function troncoG(x, y, z) {
  const c = AN.c, arr = su(1200, 860, y), res = 1 + 0.007 * sin(e.A * 1.5) * su(1150, 750, y), g = mez(c.cadera.gira, c.pecho.gira, arr) + AN.rumbo + e.cyaw * (0.35 + 0.65 * arr), l = mez(c.cadera.ladea * 0.8, c.pecho.ladea, arr) + 0.006 * sin(e.A * 0.8) * arr, b = mez(c.cadera.baja * 0.6, c.pecho.baja, arr) + e.cpit * su(1250, 1000, y);
  let dx = (x - CX) * res, dy = (y - 1290) * res; z += (res - 1) * 900;
  if (y > 1300) { const i = x < CX ? 0 : 1, k = su(1300, 1640, y), lado = su(20, 130, abs(x - CX)); z += AN.tela[i] * k * lado; dx += e.faldas * ((y - 1300) / 520) ** 1.5 * (1 + 0.25 * sin(x * 0.02 + e.A * 3)) + (i ? 1 : -1) * AN.tela[i] * 0.16 * k; }
  z += -dy * sin(b); dy *= mez(1, cos(b), su(1290, 900, y)); [dx, z] = [dx * cos(g) + z * sin(g), z * cos(g) - dx * sin(g)]; [dx, dy] = gira2(dx, dy, l);
  return [CX + dx + c.hx, 1290 + dy - c.hy, z + c.hz];
}
function piernaG(x, y, z) {
  const i = x < CX ? 0 : 1, o = AN.hueso[i], [x0, x1, x2] = PIERNA.x[i];
  { const eje = y < PIERNA.rod ? mez(x0, x1, lim((y - PIERNA.cad) / (PIERNA.rod - PIERNA.cad))) : mez(x1, x2, (y - PIERNA.rod) / (PIERNA.tob - PIERNA.rod)), l = i ? 1 : -1, d = (x - eje) * l, sobra = d - mez(175, 98, su(1450, 1640, y)); if (sobra > 0 && y < 1790) x -= l * sobra * 0.94 * (1 - su(1735, 1790, y)); } // el relleno que tapa el abrigo no debe asomar
  const zz = z - PIERNA.z, a = V.mas(o.h, giraA([x - x0, y - PIERNA.cad, zz], o.r0, o.d0)); const wr = su(PIERNA.rod - 95, PIERNA.rod + 95, y); if (!wr) return a;
  const b = V.mas(o.kn, giraA([x - x1, y - PIERNA.rod, zz], o.r1, o.d1)); let r = wr < 1 ? V.mas([a[0] * (1 - wr), a[1] * (1 - wr), a[2] * (1 - wr)], b, wr) : b; const wf = su(1970, 2065, y); if (!wf) return r;
  const pu = 120 * su(2050, 2150, y), fz = zz + pu, fy = y - PIERNA.tob, f = [o.t[0] + x - x2, o.t[1] + fy * cos(o.b) + fz * sin(o.b), o.t[2] + fz * cos(o.b) - fy * sin(o.b) - pu]; return V.mas([r[0] * (1 - wf), r[1] * (1 - wf), r[2] * (1 - wf)], f, wf);
}
const brazoG = (l) => { const c = AN.c[l > 0 ? 'brazoL' : 'brazoR'], m = su(0, 1, AN.m); return l > 0 ? [-0.26 * m + 0.4 * c.ade, 0.12 * m + 0.35 * max(0, c.lado - 0.12 * m), 0.3 * c.codo] : [c.ade * 1.15, 0.04 + 0.55 * max(0, c.lado - 0.12 * m), 0.14 * m + c.codo]; }; // el del ancla va atrás y casi quieto: pesa
/** Lo de la prueba: cada botón lo trae andando desde el fondo de la cubierta, de una manera. */
async function vieneAndando(mov) {
  if (!PASOS) return; const yo = ++turno; e.mira = null; destino?.ok(); destino = null; Object.assign(e, { x: 1.2, z: 8.8, vel: 0, paso: 0, yaw: 0, pit: 0.02, rol: 0 }); AN.mov = mov; AN.rumbo = 0; AN.vx = 0; colocaPies(); postura(0); AN.vx = 0; sueltaAncla();
  document.querySelectorAll('#mandos button').forEach((b) => b.classList.toggle('puesto', b.dataset.h === (mov || 'antes'))); va({ vx: 1230, vy: 850, vz: 1.35 }, 0.01); await espera(0.5); if (yo !== turno) return; const seg = mov ? 9 : 5; va({ vx: 1185, vy: 830, vz: 1.02 }, seg); await anda(0.05, 3.7); if (yo === turno) { await espera(0.4); if (yo === turno && !mov) return; } }
