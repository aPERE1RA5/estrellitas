// 💃 El baile de los fantasmas: tras la Armadura Gigante, los zapatitos nuevos resbalan en un salón de baile dormido. Va detrás de palacio-tramos.js.
// No es una prueba y no se puede perder: ella se desliza hacia donde está el dedo, cada baldosa que pisa se enciende y da una nota que casa con el vals, y los fantasmas salen a bailar.
// Lo suyo está en `s.ba`. Si no toca nada, patina sola despacio; y a partir de cierto rato las baldosas que faltan se van encendiendo solas.
const BA = { z: 102.4, paso: 1.35, cols: 7, filas: 5, sala: 2.3, solas: 42 }, TONOS = [[1, 0.62, 0.8], [1, 0.8, 0.45], [0.62, 0.88, 1], [0.8, 0.68, 1], [0.6, 0.95, 0.74]];
const CORO = [['f-lazo', 1.85, 4], ['f-risa', 1.8, 10], ['f-susto', 1.85, 16], ['f-lazo', 1.45, 23]]; // quién sale, cuánto mide y con cuántas baldosas encendidas
// El vals: un acorde por compás; las notas de las baldosas salen siempre del acorde que suena, así que nunca desafinan
const VALS = [[48, 64, 67, 72, 76], [43, 62, 67, 71, 74], [48, 64, 67, 72, 79], [41, 65, 69, 72, 77], [50, 65, 69, 74, 77], [43, 65, 67, 71, 74], [48, 64, 67, 72, 76], [48, 64, 67, 72, 84]], TEMA = [76, 79, 84, 83, 79, 74, 76, 79, 84, 81, 77, 72, 81, 77, 74, 79, 77, 71, 76, 74, 71, 72, 76, 84];
Object.assign(DIBUJOS, {
  baldosa: [128, 128, '<defs><radialGradient id="b"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></radialGradient></defs><rect x="5" y="5" width="118" height="118" rx="12" fill="url(#b)"/><rect x="5" y="5" width="118" height="118" rx="12" fill="none" stroke="#fff" stroke-width="5"/><path fill="#fff" fill-opacity=".75" d="M64 26Q70 58 102 64Q70 70 64 102Q58 70 26 64Q58 58 64 26Z"/>'],
  cordon: [12, 128, '<rect x="2" width="8" height="128" fill="#a97b35"/><path d="M2 8l8 10M2 28l8 10M2 48l8 10M2 68l8 10M2 88l8 10M2 108l8 10" stroke="#5f3f17" stroke-width="2.5"/>'],
  sabana: [240, 80, '<defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#b9c8ea"/></linearGradient></defs><g stroke="#7f8fc0" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path fill="url(#s)" d="M8 66Q18 44 48 46Q58 20 92 28Q116 6 144 26Q176 18 190 44Q224 44 232 66Q206 78 176 70Q148 80 120 72Q90 80 64 71Q34 78 8 66Z"/><path fill="none" stroke-width="2" d="M58 50Q78 40 92 54M112 34Q122 48 112 62M150 36Q148 54 164 60M190 52Q180 58 184 66"/></g>'],
});
/** El punto del suelo que hay bajo un punto de la pantalla. */
function enPiso(px, py) { const c = s.camara, nx = (2 * px / W - 1) / fx, ny = (1 - 2 * py / HH) / fy, sp = sin(c.p), cp = cos(c.p), k = ny * cp - sp; if (k > -0.05) return null; const zz = -c.y / k, d = zz * (cp + ny * sp), z = c.z + d; return [nx * zz + c.x - C(z) + C(c.z) + dC(c.z) * d, z]; }
const enBaile = (x, z) => [lim(x, -4.3, 4.3), lim(z, BA.z - 2.9, BA.z + 2.9)];
/** Ella bailando: cuatro lados (de perfil, de frente y de espaldas) que se turnan al girar; cada uno se estrecha un poco al irse, y así no hay saltos. */
function bailarina() {
  const b = s.ba, { A } = s, c = cos(b.mira), q = sin(b.mira), v = hypot(b.vx, b.vz), y = 0.02 + 0.03 * abs(sin(A * 3.2)) * lim(v) + b.salta, k = b.brillo; sombra(s.x, s.z, 0.46 * (1 - 0.4 * lim(b.salta)), 0.9);
  if (k > 0) pinta('punto', s.x, 0.85 + y, s.z + 0.02, 2.5 + 0.1 * sin(A * 4), { py: 0.5, emis: 1, al: 0.12 + 0.3 * k, tin: [1, 0.86, 0.95] });
  const rot = -lim(b.vx * 0.045, -0.2, 0.2) + 0.04 * sin(A * 3.2) * lim(v), lado = abs(c) > abs(q), n = !E ? 'cuerpo' : lado ? `ella-lado${sin(A * 3.2) > 0 ? 5 : 2}` : q > 0 ? 'ella-salta' : 'ella-alegre', h = !E ? 1.45 : n === 'ella-salta' ? (E.salta[3] - E.salta[1]) * ALTA / 848 : lado ? ALTA : ALTA * 1.04;
  pinta(n, s.x, y, s.z, h, { w: h * T[n].a * mez(0.62, 1, lim((max(abs(c), abs(q)) - 0.707) / 0.2)), esp: lado && c < 0 ? -1 : 1, rot, emis: 0.35 + 0.15 * k, bri: 0.1 * k, lejos: 0 });
  for (let i = 0; i < 16 * k; i++) { const a = i * 2.4 + b.mira, r = 0.16 + 0.24 * ((i * 0.37) % 1), t = 0.5 + 0.5 * sin(A * 5 + i * 1.9); pinta('chispa', s.x, y, s.z - 0.02, 0.1 + 0.17 * t, { py: 0.5, ox: cos(a) * r, oy: 0.42 + 0.5 * ((i * 0.61) % 1), emis: 1, al: t, rot: i, tin: TONOS[i % 5].map((q2) => 0.5 + 0.5 * q2) }); }
}
PINTA.pista = () => { const b = s.ba, { A } = s; for (const l of b.losas) { const k = l.on ? su(0, 0.25, A - l.on) : 0, p = max(0, 1 - (A - l.pisa) / 0.7); pinta('baldosa', l.x, 0, l.z, BA.paso * 0.95, { w: BA.paso * 0.95, py: 0.5, plano: true, emis: 1, al: mez(0.2, 0.62, k) + 0.3 * p, tin: k ? l.c : [0.75, 0.78, 1], bri: 0.25 * p }); } };
PINTA.arana = (o) => { const h = 2.3, w = h * T.lampara.a, r = 0.012 * sin(s.A * 0.9 + o.x), k = s.ba.luz; pinta('cordon', o.x, o.y + h - 0.1, o.z, 6, { w: 0.1 }); pinta('lampara', o.x, o.y + h, o.z, h, { py: 1, rot: r, emis: 0.2 * k }); VELITAS.forEach(([u, v], i) => { const e = lim(k * 8 - i); if (e > 0.02) flama(o.x, o.y, o.z - 0.01, (u - 0.5) * w - r * v * h, (1 - v) * h - 0.03, e, i * 2 + o.x); }); };
/** Un fantasma del baile: da vueltas sobre sí mismo (se estrecha y se ensancha), y se inclina al saludar. */
PINTA.baila = (o) => { const h = o.h * (o.alto ?? 1), g = cos(o.gira || 0), y = o.y + 0.1 * sin(s.A * 2.4 + o.i * 1.6); sombra(o.x, o.z, 0.5, 0.45 * o.al); pinta(o.id, o.x, y, o.z, h, { w: o.h * T[o.id].a * max(0.3, abs(g)), esp: g < 0 ? -1 : 1, al: 0.94 * o.al * (1 - 0.55 * (o.tapa || 0)), emis: 0.42, onda: 0.07 * sin(s.A * 3 + o.i), rot: o.rot || 0 }); };
PINTA.sabana = (o) => { sombra(o.x, o.z, 0.7); pinta('sabana', o.x, -0.03, o.z, 0.42, { emis: 0.35, al: o.al }); };
async function actoBaile(v) {
  if (!await monta(v, /^(f-|mini$|lampara|arpa|reloj|armadura|cortina)/, { z: BA.z - 1.6, x: 0, acto: 'baile', sala: BA.sala, tinta: [0.05, 0.05, 0.09], cosas: [{ t: 'pista', z: BA.z + 3.5 }, { t: 'mueble', id: 'reloj', x: 0, z: PARED - 0.4, h: 4.2, toca: -9 }, { t: 'mueble', id: 'arpa', x: -5.6, z: BA.z + 3.4, h: 2.5, toca: -9 },
    ...[-1, 1].flatMap((l) => [{ t: 'mueble', id: 'cortina', x: l * 3.3, z: PARED - 0.3, h: 6.2, toca: -9 }, ...[-1.6, 1.4].map((d) => ({ t: 'adorno', id: 'armadura', x: l * 6.3, y: 0, z: BA.z + d, h: 2.3, esp: -l, sombra: 0.45, guardia: 1 })), { t: 'arana', x: l * 3.6, y: 4.3, z: BA.z + 3.2 }]), { t: 'baila', id: 'mini', i: 9, x: -4.7, y: 0.3, z: BA.z + 3.3, h: 1.05, al: 0, arpa: 1 }] })) return;
  const q0 = (BA.cols - 1) / 2, f0 = (BA.filas - 1) / 2, b = s.ba = { vx: 0, vz: 0, mira: -PI / 2, salta: 0, brillo: 0, luz: 0, losas: [], hechas: 0, golpe: 0, prox: 0, sube: 0, coro: [], t0: 0, gira: 0, libre: 0, fin: false, cam: 0 }, una = s, mini = s.cosas.find((o) => o.arpa);
  for (let i = 0; i < BA.cols * BA.filas; i++) { const c = i % BA.cols, f = floor(i / BA.cols); b.losas.push({ x: (c - q0) * BA.paso, z: BA.z + (f - f0) * BA.paso, c: TONOS[(c + f * 2) % 5], on: 0, pisa: -9 }); }
  const total = b.losas.length, acorde = () => VALS[floor(b.golpe / 3) % 8];
  const enciende = (l, sola) => { l.pisa = s.A; const a = acorde(); cajita(a[1 + b.sube++ % 4] + (l.on ? 0 : 12), 0, 1.1); if (l.on) return; l.on = s.A; b.hechas++; if (!sola) { chispas(l.x, 0.15, l.z, 5, { c: l.c, tam: 0.2 }); if (b.hechas % 5 === 0) suma(1); } };
  s.frente = bailarina; s.fondo = () => {}; s.vara = 0.5;
  s.alMirar = () => { for (const l of [-1, 1]) { const [x, y, m] = pantalla(l * 3.6, 4.6, BA.z + 3.2); alumbra(x, y, m * 6.5, 0.75 * b.luz, [1, 0.82, 0.55]); } };
  s.alAvanzar = (dt) => {
    const { A } = s, va = (r) => 1 - exp(-dt * r), k = b.hechas / total; b.luz = mez(b.luz, b.apaga ? 0 : 0.12 + 0.88 * k, va(2)); b.brillo = mez(b.brillo, k, va(1.5)); s.tinta = [0.05 + 0.4 * b.luz, 0.05 + 0.33 * b.luz, 0.09 + 0.24 * b.luz];
    // hacia el dedo, con inercia: resbala un poco más allá y vuelve. Sin dedo, da una vuelta lenta por el salón
    const d = s.fase === 'baile' && dedo && enPiso(puntero.x, puntero.y), m = b.meta || (d ? enBaile(...d) : s.fase === 'baile' && b.t0 ? [2.9 * sin((A - b.t0) * 0.42), BA.z + 1.9 * sin((A - b.t0) * 0.61)] : [s.x, s.z]), dx = m[0] - s.x, dz = m[1] - s.z, l = hypot(dx, dz) || 1, v2 = min(l * 2.1, d ? 5.2 : 2), a = va(d ? 3.2 : 2.4);
    b.vx = mez(b.vx, dx / l * v2, a); b.vz = mez(b.vz, dz / l * v2, a); s.x += b.vx * dt; s.z += b.vz * dt; s.y = b.salta; if (d) quieta = 0;
    const vel = hypot(b.vx, b.vz); if (b.gira > 0) { b.gira -= dt; b.mira += dt * 8.5; } else if (b.quiere !== undefined || vel > 0.5) { const t = b.quiere ?? Math.atan2(b.vz, b.vx); b.mira += Math.atan2(sin(t - b.mira), cos(t - b.mira)) * va(7); }
    if (vel > 2.4 && A > (b.roce || 0)) { b.roce = A + 0.75; suena('tela', 0.35, 1.2); }
    if (b.t0 && !b.fin) { const o = b.losas.find((q) => abs(q.x - s.x) < BA.paso / 2 && abs(q.z - s.z) < BA.paso / 2); if (o && o !== b.piso) { b.piso = o; enciende(o); } if (A - b.t0 > BA.solas && A > b.libre) { b.libre = A + 0.55; const f = b.losas.filter((q) => !q.on).sort((p, q) => hypot(p.x - s.x, p.z - s.z) - hypot(q.x - s.x, q.z - s.z))[0]; if (f) enciende(f, true); } }
    // el arpa toca el vals: un bajo y dos acordes; en el final, también la melodía
    if (b.toca && A >= b.prox) { b.prox = max(b.prox, A - 0.1) + 0.38; const c = acorde(), g = b.golpe % 3, vol = 0.32 + 0.25 * k; if (!g) notaArpa(hz(c[0]), vol * 1.3, 0, 1.2); else for (const n of [c[1], c[2]]) notaArpa(hz(n), vol * 0.7, 0, 0.6); if (b.tema) cajita(TEMA[b.golpe % 24], 0, 0.9); b.golpe++; b.late = A; for (const o of s.cosas) if (o.guardia) o.bote = A; }
    for (const o of s.cosas) if (o.guardia) o.y = 0.07 * max(0, sin((A - (o.bote ?? -9)) / 0.3 * PI)) * (A - (o.bote ?? -9) < 0.3) * k;
    // los fantasmas: dan vueltas al salón; si ella se acerca a uno, bailan juntos
    for (const o of b.coro) {
      if (!o.cae) o.al = mez(o.al, 1, va(1.6)); o.tapa = mez(o.tapa || 0, o.z < s.z && abs(o.x - s.x) < 0.9 ? 1 : 0, va(6)); // delante de ella, se transparenta
      if (o.meta) { o.x = mez(o.x, o.meta[0], va(3)); o.z = mez(o.z, o.meta[1], va(3)); o.gira = o.giros ? o.gira + dt * 5 : mez(o.gira, Math.round(o.gira / (2 * PI)) * 2 * PI, va(6)); continue; }
      if (o.junto > 0) { o.junto -= dt; o.vuelta += dt * 5; o.x = mez(o.x, s.x + 0.95 * cos(o.vuelta), va(12)); o.z = mez(o.z, s.z + 0.55 * sin(o.vuelta), va(12)); o.gira += dt * 5; if (o.junto <= 0) { o.descansa = A + 3.5; o.ang = Math.atan2((o.z - BA.z) / 2.2, o.x / 3.7); } continue; }
      o.ang += dt * 0.42; o.x = mez(o.x, 3.7 * cos(o.ang), va(1.8)); o.z = mez(o.z, BA.z + 0.2 + 2.2 * sin(o.ang), va(1.8)); o.gira += dt * 1.5;
      if (s.fase === 'baile' && A > o.descansa && hypot(o.x - s.x, (o.z - s.z) * 1.3) < 1.15 && !b.coro.some((q) => q.junto > 0)) { o.junto = 1.7; b.gira = 1.7; o.vuelta = Math.atan2(o.z - s.z, o.x - s.x); b.bailes = (b.bailes || 0) + 1; son.risas(); suma(1); chispas(s.x, 1, s.z, 14, { c: [1, 0.8, 0.95], tam: 0.24 }); }
    }
    s.cosas.filter((o) => o.arpa).forEach((o) => { o.al = mez(o.al, b.toca ? 1 : 0, va(2)); o.rot = 0.08 * sin(A * 8) * (b.toca ? 1 : 0); });
    s.acabado = b.hechas >= total; recuerda(dt, s.fase === 'baile' && vel < 0.3); for (const p of s.parts) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } s.parts = s.parts.filter((p) => p.t < p.vida);
    const alta = HH > W, t = A - s.tiembla, tm = QUIETO ? 0 : max(0, 1 - t / 0.9) ** 2 * 0.12, D = (alta ? 11.6 : 8.5) - b.cam * (alta ? 3 : 1.9), cz = mez(BA.z, BA.z - 0.6, b.cam) - D, cx = C(BA.z) - C(cz) - dC(cz) * (BA.z - cz); // cx: el pasillo hace curva; así el salón queda centrado
    s.camara = { x: cx + mez(s.x * 0.12, 0, b.cam) + tm * sin(A * 47), y: mez(alta ? 5.4 : 3.7, alta ? 3.6 : 2.5, b.cam) + tm * sin(A * 39), z: cz, p: mez(alta ? 0.29 : 0.21, alta ? 0.18 : 0.1, b.cam) }; return true;
  };
  destapa(); $('salta').hidden = true; await espera(0.6); if (!sigue(v)) return; son.brillo(); chispas(s.x, 0.15, s.z, 20); b.t0 = s.A; b.toca = 1; s.fase = 'baile'; manda('ba1');
  for (const [i, [id, h, con]] of CORO.entries()) {
    await hasta(() => b.hechas >= con, v); if (!sigue(v)) return; const o = { t: 'baila', id, i, h, x: (i % 2 ? 1 : -1) * 5, z: PARED - 1, y: 0.25, al: 0, gira: 0, ang: i * 1.7 + 1, descansa: s.A + 1.5, junto: 0 }; s.cosas.push(o); b.coro.push(o); son.uuh(); if (i < 2) { await hasta(() => !hablando, v); if (!sigue(v)) return; manda(i ? 'ba3' : 'ba2'); }
  }
  await hasta(() => s.acabado, v); if (!sigue(v)) return; mision = null; await hasta(() => !hablando && b.gira <= 0, v); if (!sigue(v)) return; for (const o of b.coro) o.junto = 0; b.fin = true;
  // 🎬 La vuelta grande, la reverencia y la sábana
  const [lazo, risa, susto, chica] = b.coro; let suelo = null;
  await escena(v, async (e) => {
    s.fase = 'cine'; b.meta = [0, BA.z - 0.4]; b.golpe = 0; b.tema = 1; b.prox = s.A; e.di('ba4').catch(() => {}); e.va(b, { cam: 0.35 }, 1.5).catch(() => {}); b.gira = 7; const t0 = s.A;
    while (s.A - t0 < 6.4) { const w = (s.A - t0) * 1.15; b.coro.forEach((o, i) => { const a = w + i * PI / 2; o.giros = 1; o.meta = [2.7 * cos(a), BA.z - 0.4 + 1.7 * sin(a)]; }); if (random() < 0.5) { const l = b.losas[floor(random() * total)]; l.pisa = s.A; chispas(l.x, 0.2, l.z, 2, { c: l.c, tam: 0.24, vida: 1.1 }); } b.salta = 0.16 * abs(sin(w * 2.6)); await e.espera(0.05); }
    b.gira = 0; b.salta = 0; b.quiere = -PI / 2; b.tema = 0; b.toca = 0; mini.al = 1; for (const [o, x] of [[lazo, -2.5], [chica, -1.3], [risa, 1.45], [susto, 2.95]]) { o.giros = 0; o.meta = [x, BA.z + 0.5]; } son.fanfarria(); suma(5); e.va(b, { cam: 1 }, 1.4).catch(() => {}); await e.espera(1.2);
    for (const o of b.coro) e.va(o, { rot: o.meta[0] < 0 ? -0.3 : 0.3 }, 0.5).catch(() => {}); await e.espera(0.9); for (const o of b.coro) e.va(o, { rot: 0 }, 0.5).catch(() => {}); await e.espera(0.6);
    // a uno se le cae la sábana… y debajo hay otra
    const de = { t: 'baila', id: 'f-tapa', i: 2, h: susto.h * 0.94, x: susto.x, z: susto.z + 0.05, y: 0.25, al: 0, gira: 0 }; s.cosas.push(de); suena('tela', 0.9); de.al = susto.cae = 1; await e.va(susto, { alto: 0.16, y: -0.12 }, 0.75); suelo = { t: 'sabana', x: susto.x, z: susto.z - 0.1, al: 1 }; susto.al = 0; s.cosas.push(suelo); son.plof(); await e.espera(0.5); son.risas(); await e.di('ba5'); await e.espera(0.4);
    // y el ruido de la bola, lejos
    suena('dong', 0.8); b.apaga = 1; for (let i = 0; i < 4; i++) { son.apaga(i); await e.espera(0.22); } s.tiembla = s.A; son.rueda(0.5); son.temblor(); b.asusta = 1; await e.di('ba6'); son.uuh(); for (const o of [...b.coro, de]) { o.cae = 1; e.va(o, { al: 0, y: 1.6 }, 0.7).catch(() => {}); } await e.espera(0.7);
  }); if (sigue(v) && s === una) await tapa();
}
