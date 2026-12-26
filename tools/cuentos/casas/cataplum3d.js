// «¡Cataplum!» con la casa de madera en 3D. Igual que la del cuento hasta que sopla. Usa lo de cerditos.js.
const AIRE_M = [-0.451, 0.892], ASTILLA = { col: [[0.62, 0.43, 0.22], [0.75, 0.56, 0.32], [0.42, 0.27, 0.13], [0.86, 0.7, 0.45]] };
const cataplum3 = {
  ...cataplum, imgs: [...cataplum.imgs.filter((n) => !/^M-t\d|M-bosque/.test(n)), 'M-claro-fondo'],
  prepara(e) { cataplum.prepara(e); e.est.t = -1; window.MADERA ??= crearCasa(e.gl, { ...window.DATOS_MADERA, suelo: (x, y) => (x > -0.05 && x < 4.05 && y > -0.05 && y < 6.13 ? 0 : -0.3) }); MADERA.casa(); MADERA.limpia(); },
  async guion(e) {
    const s = e.est; if (!window.SOLO) {
      e.camara(1060, 740, 1.75, 2); const f = e.di(24); let t = e.A; const cierra = (i) => { if (s.ve[i]) return; s.ve[i] = t = e.A; e.son.chirria(); setTimeout(() => { e.son.toc(); e.tiembla(0.2); }, 260); };
      e.al = { baja: (x, y) => VENTANAS.forEach(([a, b], i) => { if (Math.hypot(a - x, b - y) < 165) cierra(i); }) };
      await e.hasta(() => { const i = s.ve.findIndex((q) => !q); e.mano = i >= 0 && e.A - t > 2.2 ? VENTANAS[i] : null; if (i >= 0 && e.A - t > 8) cierra(i); return i < 0 && e.A - Math.max(...s.ve) > 0.7; }); e.al = {}; e.mano = null; await f;
      e.marca('viene'); e.son.golpe(); e.camara(1440, 720, 1.4, 1.6); await e.hasta(() => s.lx <= 0); e.sor.push(lobo(e, 1640, 700, 230)); for (let i = 0; i < 3; i++) { s.toc = e.A; e.son.toc(); await e.espera(0.32); } await e.di(25);
      e.camara(1080, 740, 1.9, 1); await e.di(26); e.camara(1500, 640, 1.6, 1.1); await e.di(27); } else { s.ve = [-9, -9]; s.lx = 0; e.marca('viene'); }
    e.marca('coge'); e.camara(1560, 720, 1.45, 1); await infla(e, 4, [1570, 730]);
    e.marca('sopla'); e.sor.length = 4; s.aire = 0; soplido(e, 1.8); e.tiembla(0.6); e.camara(1130, 640, 1.06, 0.8); const g = e.di(28); await e.espera(0.35); e.son.raja(); e.son.chirria(); await e.espera(1.95); s.otra = e.A; soplido(e, 2.6); e.tiembla(0.9); e.son.raja(); await e.espera(0.5); e.son.chirria(); await g;
    e.marca('cae'); s.t = 0; const a = async (t, f) => { await e.hasta(() => s.t >= t); f(); }, polvo_ = (n, z = 1) => { for (let i = 0; i < n; i++) e.nace({ x: 700 + Math.random() * 950, y: 840 + Math.random() * 150, vx: Math.random() * 340 - 170, vy: -50 - Math.random() * 90, vida: 1.7, tam: 100 + Math.random() * 90, crece: 1.5, tipo: 0, suma: 0, color: [0.8, 0.72, 0.58], fuerza: 0.5 * z }); };
    const suena = (async () => { for (let i = 0; i < 6; i++) await a(0.6 + i * 0.11, () => e.son.clonc()); await a(1.3, () => { e.son.raja(); e.tiembla(0.8); }); await a(1.62, () => { e.son.golpe(); e.son.cae(); e.tiembla(1.6); polvo_(26); }); for (let i = 0; i < 5; i++) await a(1.75 + i * 0.13, () => { e.son.clonc(); polvo_(5, 0.8); }); await a(2.1, () => e.camara(1080, 780, 1.42, 1)); await a(2.45, () => e.son.chirria()); await a(3.3, () => { e.son.cae(); e.son.golpe(); e.tiembla(0.9); for (let i = 0; i < 10; i++) e.nace({ x: 900 + Math.random() * 260, y: 985 + Math.random() * 40, vx: Math.random() * 260 - 130, vy: -40 - Math.random() * 50, vida: 1.1, tam: 60 + Math.random() * 50, crece: 1.6, tipo: 0, suma: 0, color: [0.82, 0.74, 0.6], fuerza: 0.6 }); }); })();
    await a(1.25, () => {}); await e.di(29); await suena; await e.espera(0.8); e.son.oink(1.45); e.son.oink(1.2); s.px = 0; e.marca('huyen'); e.camara(620, 800, 1.3, 1.3); await e.hasta(() => s.px < -1320);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, so = e.de('sopla'), ca = e.de('cae'), co = e.k('coge', 0, 0.3), ks = e.k('sopla', 0, 0.2), hu = e.de('huyen'), r1 = so > 0 ? su(0, 0.3, so) * (1 - su(1.5, 1.9, so)) : 0; if (ca >= 0) s.t += dt; const t = s.t, r2 = s.otra ? su(0, 0.3, A - s.otra) * (1 - su(1.5, 2, t)) : 0, tira = Math.max(r1, r2), v = 1.3 + 3 * tira, cam = e.vista(), M = MADERA;
    if (so < 0.6) e.pinta('M-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v) }); if (so >= 0) { e.pinta('M-claro-fondo', { caja: TODO, al: su(0, 0.5, so), j: VIENTO_ARBOLES(A, v) }); }
    if (so < 0) {
      e.pinta('M-ventIzq', { j: [[866, 780, 12, 0, 0, 0, 0, 4 * e.boca('Pequeño')], [866, 740, 40, 0.03 * S(A * 6), 866, 800]] }); e.pinta('M-ventDer', { j: [[1258, 782, 12, 0, 0, 0, 0, 4 * e.boca('Mediano')], [1255, 740, 45, 0.03 * S(A * 6 + 2), 1255, 810]] });
      const hm = e.boca('Mediano'); ['Izq', 'Der'].forEach((l, i) => { if (s.ve[i]) e.pinta(`M-cierra${l}`, { x: i ? 5 * hm * S(A * 40) : 0, al: su(0.12, 0.3, A - s.ve[i]) }); else if (A > 0.8) e.veladura({ luces: [[...VENTANAS[i], 90, 0.14 + 0.08 * S(A * 5 + i), [1, 0.8, 0.35]]] }); });
    } else {
      if (ca >= 0) { M.vuelo(window.DATOS_MADERA.cae, t); const su_ = window.DATOS_MADERA.cae.suelta; s.van ??= new Set(); su_.forEach((z, i) => { if (t >= z && !s.van.has(i)) { s.van.add(i); M.suelta([...M.pose.subarray(i * 8, i * 8 + 3)], M.tipo[i] === 'teja' ? 1 : 3, ASTILLA); } }); }
      else { // tiembla: se tuerce y cruje; las tejas aletean en oleadas
        M.tuerce(0.022 * r1 * S(A * 9) + 0.03 * r1 + r2 * (0.035 + 0.03 * S(A * 8)), AIRE_M); const P = M.pose; for (let i = 0; i < M.n; i++) { const q = i * 8, w = tira * (M.tipo[i] === 'teja' ? 1 : 0.25); P[q] += 0.012 * w * S(A * 43 + i); P[q + 1] += 0.012 * w * S(A * 39 + i * 2); if (M.tipo[i] === 'teja') { const o = Math.max(0, S(A * 7 - P[q + 1] * 1.4 + i * 0.35)) ** 3; P[q + 2] += 0.07 * o * w; P[q + 4] -= 0.09 * o * w; } if (tira > 0.4 && Math.random() < dt * 0.12) M.suelta([P[q], P[q + 1], P[q + 2]], 1, ASTILLA); }
      }
      if (ca >= 0) M.sombras(cam, 0.4 * su(1.2, 2, t));
      if (t > 1.9 && hu < 0) { const a = su(1.95, 2.3, t), tm = 4 * S(A * 44); [['M-peqD', 960, 940, 0.6, 1], ['M-medD', 1130, 950, 0.66, -1]].forEach(([id, x, y, k, l]) => { const [px, py] = F[id].p; sombra(e, x, y, 100 * k, 0.5 * a); fig(e, id, null, { x: x - px + tm * l, y: y - py, esc: k, al: a }); }); }
      M.pinta(cam, dt);
    }
    if (hu >= 0) { s.px -= 430 * dt; const g = A * 11; pisa(e, 'pp', g); [['M-medD', 1130, 950, 0.66, 0], ['M-peqD', 960, 940, 0.6, 1]].forEach(([id, x0, y0, k0, fa]) => { const [px, py] = F[id].p, u = su(0, 420, -s.px), k = mez(k0, 1, u), x = x0 + s.px, y = mez(y0, 1035, u); sombra(e, x, y, 125 * k, 0.5); fig(e, id, null, { x: x - px, y: y - py - Math.abs(S(g + fa)) * 28 * k, esc: k, rot: 0.05 * S(g + fa) }); if (Math.random() < dt * 6) e.nace({ x: x + 60, y, vx: 90, vy: -30, vida: 0.6, tam: 40, crece: 1.6, tipo: 0, suma: 0, color: [0.82, 0.74, 0.58], fuerza: 0.45 }); }); }
    e.pinta('M-tronco'); s.ai = mez(s.ai, s.aire / 4, 1 - Math.exp(-9 * dt)); const pega = A - (s.toc ?? -9) < 0.16 ? 1 : 0;
    if (e.de('viene') >= 0 && co < 1) llega(e, 'P-loboA', 330, { al: 1 - su(0.5, 1, co), x: 105 - 8 * pega });
    if (co > 0 && ks < 1) { sombra(e, 1680, 1060, 210, 0.7); fig(e, 'M-loboC', null, { al: su(0, 0.5, co) * (1 - su(0.5, 1, ks)), aire: s.ai, cabeza: -0.12 * s.ai, alto: 1 + 0.03 * s.ai }); }
    if (ks > 0) { sombra(e, 1710, 1005, 230, 0.8); fig(e, 'M-loboD', null, { al: su(0, 0.5, ks), x: -10 * tira + 5 * S(A * 38) * tira, rot: -0.025 * tira }); if (tira > 0.3) rafaga(e, 1350, 500, { lleva: [0.45, 0.5, 0.2] }); }
    hojas(e, 1.4 * v); e.velo = { osc: 0.62, niebla: 0.3, luces: [[1000, 420, 520, 0.16, [1, 0.5, 0.2]], [862, 742, 80, so < 0 && !s.ve[0] ? 0.12 : 0, [1, 0.8, 0.4]]] };
  },
};
