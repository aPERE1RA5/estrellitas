// La escena «Soplaré y soplaré» con la casa en 3D. Igual que la del cuento hasta que sopla. Usa lo de cerditos.js (figuras, camino, lobo).
const soplo3 = {
  ...soplo, imgs: soplo.imgs.filter((n) => !/^P-t\d/.test(n)),
  prepara(e) { soplo.prepara(e); e.est.px = 470; window.CASA ??= crearCasa(e.gl, window.CASA_DATOS); CASA.nuevo(); },
  async guion(e) {
    const s = e.est; if (!window.SOLO) { e.son.golpe(); e.camara(1480, 720, 1.45, 3.4); await e.di(17); await e.hasta(() => s.lx <= 0); e.sor.push(lobo(e, 1540, 700, 230)); for (let i = 0; i < 3; i++) { s.toc = e.A; e.son.toc(); await e.espera(0.32); } await e.di(18);
    e.marca('asoma'); e.sor.push(cerdito(e, 'Pequeño', 915, 750, 120)); e.son.coge(); e.camara(960, 760, 2, 1.2); await e.di(19); e.camara(1440, 640, 1.7, 1.2); await e.di(20); } else { s.lx = 0; e.marca('asoma'); }
    e.marca('coge'); e.camara(1520, 740, 1.5, 1.2); const f = e.di(21); await infla(e, 4, [1540, 750]); await f;
    e.marca('sopla'); e.sor.length = 4; s.aire = 0; soplido(e, 3); e.tiembla(0.7); e.camara(1050, 640, 1.02, 0.8); const suena = async () => {
      const a = async (t, f2) => { await e.hasta(() => e.de('sopla') >= t); f2(); }; await a(0.5, () => { e.son.raja(); }); await a(0.95, () => { e.tiembla(1.1); e.son.hojas(); e.son.raja(); }); await a(1.35, () => { e.son.aire(1); e.son.hojas(); }); await a(1.9, () => { e.tiembla(0.9); e.son.raja(); e.son.hojas(); }); await a(2.5, () => { e.son.hojas(); }); await a(3.05, () => { e.son.clonc(); }); await a(3.4, () => { e.son.clonc(); e.tiembla(0.4); });
      await a(3.5, () => { e.camara(1130, 780, 1.45, 0.9); }); await a(3.65, () => { e.son.chirria(); }); await a(4.72, () => { e.son.cae(); e.son.golpe(); e.son.clonc(); e.tiembla(1.4); for (let i = 0; i < 14; i++) e.nace({ x: 1240 + Math.random() * 260, y: 1010 + Math.random() * 70, vx: Math.random() * 260 - 130, vy: -40 - Math.random() * 50, vida: 1.1, tam: 60 + Math.random() * 50, crece: 1.6, tipo: 0, suma: 0, color: [0.86, 0.76, 0.56], fuerza: 0.6 }); });
    }; const q = suena(); await e.di(22); await q; await e.espera(0.7);
    e.marca('huye'); e.son.oink(1.45); e.camara(560, 800, 1.35, 1.4); await e.di(23); await e.hasta(() => s.px < -760);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, so = e.de('sopla'), co = e.k('coge', 0, 0.3), ks = e.k('sopla', 0, 0.2), tira = so > 0 ? su(0, 0.3, so) * (1 - su(3, 3.6, so)) : 0, v = 1 + 1.4 * e.k('coge', 0, 1) + 3 * tira, cam = e.vista();
    if (so < 0) e.pinta('P-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v) }); else {
      e.pinta('P-prado-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v) }); if (so < 0.9) e.pinta('P-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, v), al: 1 - su(0.1, 0.9, so) }); CASA.sombras(cam, so);
      if (e.de('huye') < 0 && so > 1.8) { const tm = 5 * S(A * 44), x = s.px; sombra(e, 560 + x, 1003, 130, 0.6 * su(1.8, 2, so)); fig(e, 'P-peqD', null, { x: x + tm, y: -25, al: su(1.8, 2, so) }); }
      CASA.pinta(cam, so, { A, dt, tiembla: tira });
    }
    const as = e.k('asoma', 0, 0.3) * (1 - su(1.8, 2.1, so)); if (as > 0) e.pinta('P-ventana', { al: as, x: so > 0 ? 3 * S(A * 41) : 0, j: [[908, 800, 16, 0, 0, 0, 0, 5 * e.boca('Pequeño')], [908, 760, 50, 0.03 * S(A * 7), 908, 830]] });
    if (e.de('huye') >= 0) { s.px -= 470 * dt; const g = A * 11; pisa(e, 'pp', g); const x = s.px, y = -25 * lim((x + 100) / 570); sombra(e, 560 + x, 1030 + y, 130, 0.6); fig(e, 'P-peqD', null, { x, y: y - Math.abs(S(g)) * 30, rot: 0.05 * S(g) }); if (Math.random() < dt * 9) e.nace({ x: 640 + x, y: 1020, vx: 90, vy: -30, vida: 0.6, tam: 40, crece: 1.6, tipo: 0, suma: 0, color: [0.85, 0.75, 0.55], fuerza: 0.5 }); }
    s.ai = mez(s.ai, s.aire / 4, 1 - Math.exp(-9 * dt)); const pega = A - (s.toc ?? -9) < 0.16 ? 1 : 0;
    if (co < 1) llega(e, 'P-loboA', 330, { al: 1 - su(0.5, 1, co), x: -8 * pega });
    if (co > 0 && ks < 1) { sombra(e, 1630, 1070, 210, 0.8); fig(e, 'P-loboC', null, { al: su(0, 0.5, co) * (1 - su(0.5, 1, ks)), aire: s.ai, cabeza: -0.12 * s.ai, alto: 1 + 0.03 * s.ai }); }
    if (ks > 0) { sombra(e, 1620, 1010, 230, 0.8); fig(e, 'P-loboD', null, { al: su(0, 0.5, ks), x: -10 * tira + 5 * S(A * 38) * tira, rot: -0.025 * tira }); if (tira > 0.3) rafaga(e, 1235, 555, { lleva: null }); }
    const am = so < 0 ? 1 : 1 - 0.5 * su(1, 3, so); hojas(e, 1.2 * v); e.velo = { osc: 0.42 * am * su(0, 1.5, A), niebla: 0.2 };
  },
};
