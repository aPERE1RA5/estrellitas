// La casa de ladrillos se levanta pieza a pieza: tres días de trabajo, los ocho ladrillos que pone ella en su hueco, y el tejado teja a teja. Usa lo de cerditos.js.
const MORTERO = { col: [[0.78, 0.68, 0.6], [0.86, 0.78, 0.7], [0.66, 0.57, 0.5]], l: [0.012, 0.035], w: [0.012, 0.03], f: 0.4 }, DIA = 2.5, FIN = 3.7; // lo que dura cada día y lo que tarda el tejado
const planea = (C) => { // cuándo y desde dónde llega cada pieza: [etapa, segundo, altura, giros, lado]
  const D = window.DATOS_OBRA.malla, mia = new Map(D.ella.map((i, k) => [i, k])), al = (i) => C.centro[i][2], r = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return x - Math.floor(x); };
  return C.tipo.map((t, i) => {
    const z = al(i), y = C.centro[i][1], g = [0, 1, 2].map((k) => (r(i, k) - 0.5) * 1.6); if (mia.has(i)) return { mia: mia.get(i) };
    if (/ladrillo|piedra|atras|dentro/.test(t)) { if (z < 0.28 || (t === 'dentro' && z < 0.3)) return { e: 0 }; const d = z < 1.15 ? 0 : z < 2.3 ? 1 : 2, u = [(z - 0.28) / 0.87, (z - 1.15) / 1.15, (z - 2.3) / 3.6][d]; return { e: 1, t: d * DIA + (t === 'dentro' ? 0.5 : 0.15) + (lim(u) * 0.78 + r(i, 3) * 0.12) * (DIA - 0.75), h: t === 'dentro' ? 0 : 0.9 + r(i, 4) * 0.7, g: t === 'dentro' ? null : g, q: t === 'dentro' ? 0.3 : 1 }; }
    if (t === 'viga' && D.cara[i] === 'WL') return { e: 2, t: 0.1 + r(i, 3) * 0.3, h: 1.2, g: g.map((x) => x * 0.3) };
    if (t === 'viga') return { e: 2, t: 0.35, h: 1.6, g: g.map((x) => x * 0.2) };
    if (t === 'teja') { const f = Math.max(0, Math.floor((z - 2.4) / 0.3)); return { e: 2, t: 0.6 + f * 0.24 + (y / 7.4) * 0.34 + r(i, 3) * 0.05, h: 0.8, g: g.map((x) => x * 0.8), teja: 1 }; }
    if (t === 'cumbre' || t === 'plomo') return { e: 2, t: 2.55 + (y / 7.4) * 0.5, h: 0.7, g: g.map((x) => x * 0.6) };
    return { e: 2, t: { puerta: 0.5, cristal: 0.9, poyo: 0.7, hoja: 1.25 }[t] + r(i, 3) * 0.15, h: 0, sale: 0.9 }; // puerta y ventanas entran desde delante
  });
};
const obra3 = {
  ...ladrillos, imgs: [...ladrillos.imgs.filter((n) => !/media|tocho/.test(n)), 'L-prado-fondo', 'L-delante', 'L-andamio', 'L-monton'], camara: [900, 700, 1.05],
  prepara(e) {
    ladrillos.prepara(e); const s = e.est; window.OBRA ??= crearCasa(e.gl, { ...window.DATOS_OBRA, suelo: () => 0 }); s.plan = planea(OBRA); s.o = 0; s.f = -1; s.puso = []; s.van = new Set(); s.son = 0; OBRA.limpia();
    const L = LADRILLOS.map((c, i) => ({ ...c, x: 720 + (i % 4) * 165 + (i > 3 ? 50 : 0), y: i > 3 ? 1255 : 1150 })); s.la = enSuelo(L); s.hueco = (n) => OBRA.enLamina(OBRA.centro[window.DATOS_OBRA.malla.ella[Math.min(7, n)]]).slice(0, 2);
  },
  async guion(e) {
    const s = e.est; e.marca('obra'); e.camara(930, 640, 1.18, 7); const f = e.di(12); await f; await e.hasta(() => s.o >= DIA * 3 + 0.3); await e.espera(0.4); e.camara(1640, 800, 1.9, 1.6); await e.di(13); e.camara(560, 860, 1.7, 1.6); await e.di(14);
    e.arriba(true); e.marca('coge'); e.camara(1010, 965, 1.55, 1.6); let cuenta = e.di(15), van = 0; s.uno = () => { const q = 51 + van++; cuenta = cuenta.then(() => e.di(q)); };
    await reparte(e, s.la, { a: (c) => s.hueco(c.n ?? s.la.filter((q) => q.n !== undefined).length), cerca: 330, radio: 95 }); await cuenta; await cuenta; e.arriba(false);
    e.marca('listo'); s.f = 0; s.son = 0; e.son.brillo(); e.camara(1080, 600, 1.12, 1.4); await e.hasta(() => s.f >= FIN); e.son.brillo(); e.chispas(1120, 520, 40, { v: 620 }); e.sor.push(humo(e, 850, 170, 140)); e.camara(1000, 666, 1, 1.6); await e.espera(1.6);
    e.marca('ojos'); e.sor = [cerdito(e, 'Mayor', 470, 860, 190)]; e.son.callan(); e.son.cama('viento', 0.1); setTimeout(() => e.son.golpe(), 400); e.camara(420, 620, 1.7, 5); await e.di(16); await e.espera(0.4);
  },
  dibuja(e) {
    const { A, dt } = e, s = e.est, C = OBRA, P = C.pose, o = e.k('ojos', 0, 2.2), li = su(FIN - 0.35, FIN, s.f), quita = su(0, 0.7, s.f); if (e.de('obra') > 0.3 && s.o < 99) s.o += dt; if (s.f >= 0) s.f += dt;
    const noche = s.o < DIA * 3 ? su(0.8, 0.95, (s.o / DIA) % 1) * (1 - 0) + (s.o > DIA ? 1 - su(0, 0.14, (s.o / DIA) % 1) : 0) : 0, tono = [1 - 0.42 * noche, 1 - 0.36 * noche, 1 - 0.16 * noche], tono2 = { bri: -0.2 * noche };
    if (li < 1) {
      e.pinta('L-prado-fondo', { caja: TODO, j: VIENTO_ARBOLES(A, 1) }); C.casa();
      s.plan.forEach((p, i) => { const q = i * 8; let t = p.e === 0 ? 9 : p.e === 1 ? s.o - p.t : p.e === 2 ? (s.f < 0 ? -1 : s.f - p.t) : s.puso[p.mia] ? A - s.puso[p.mia] : -1; if (t <= 0) { P[q + 7] = 0; return; }
        if (p.mia !== undefined) { const k = su(0, 0.22, t); P[q] -= 0.22 * (1 - k); return; } const cae = 0.34, k = lim(t / cae); if (k < 1) { const u = 1 - k * k; if (p.sale) P[q] -= p.sale * (1 - su(0, 1, k)); else { P[q + 2] += p.h * u; if (p.teja) P[q] -= 0.35 * u; } if (p.g) for (let j = 0; j < 3; j++) P[q + 3 + j] = p.g[j] * u * 0.5; P[q + 7] = Math.min(1, k * 5); return; }
        if (t < cae + 0.3) P[q + 2] += 0.05 * Math.sin(Math.min(1, (t - cae) / 0.2) * Math.PI) * (p.sale ? 0 : 1); // un botecito al llegar
        if (!s.van.has(i) && p.e) { s.van.add(i); if (A > s.son + (p.e === 1 ? 0.13 : 0.075) && p.q !== 0.3) { s.son = A; (p.teja ? e.son.clonc : p.sale ? e.son.toc : e.son.clonc)(); if (p.e === 1) C.suelta(C.centro[i], 3, MORTERO); } } });
      C.pinta(e.vista(), dt, tono); e.pinta('L-delante', tono2); if (quita < 1) { e.pinta('L-andamio', { y: 60 * quita, al: 1 - quita, ...tono2 }); e.pinta('L-monton', { al: 1 - quita, ...tono2 }); }
    }
    if (li > 0) e.pinta('L-fondo', { caja: TODO, al: li, j: VIENTO_ARBOLES(A, 1 + o) });
    const b = (A * 0.55) % 2, v = b < 1 ? b : 2 - b, al = 1 - o; sombra(e, 1730, 915, 62, 0.6 * al); sombra(e, 1870, 918, 62, 0.6 * al); fig(e, 'L-peqA', 'Pequeño', { al, y: -10 * Math.abs(S(A * 3)) }); fig(e, 'L-medA', 'Mediano', { al, y: -10 * Math.abs(S(A * 3 + 1)) }); e.pinta('L-pelota', { px: 1799, py: 900, x: mez(-24, 24, v), y: -150 * S(v * Math.PI) - 20, rot: A * 3, al });
    const hay = s.la.filter((c) => c.en === 'dentro'), tr = s.o < DIA * 3 ? -7 * Math.abs(S(A * 7)) * (1 - noche) : 0, fin = su(0.5, 1, li); fig(e, 'L-mayA', 'Mayor', { al: 1 - fin, y: hay.length && A - hay.at(-1).t < 0.4 ? -8 : tr }); fig(e, 'L-mayC', 'Mayor', { al: su(0, 0.5, li) });
    vuelan(e, s.la, (c) => { s.puso[c.n] = A; const i = window.DATOS_OBRA.malla.ella[c.n], [x, y] = s.hueco(c.n); C.suelta([C.centro[i][0] - 0.12, C.centro[i][1], C.centro[i][2]], 9, MORTERO); e.son.clonc(); e.chispas(x, y, 9, { v: 160 }); s.uno(); }, 90); sueltos(e, s.la, 'coge', () => 0.42);
    if (A > s.pio && !o) { s.pio = A + 3 + Math.random() * 5; e.son.pio(0.9); } hojas(e); if (!o) polvo(e);
    const van = s.la.filter((q) => q.n !== undefined).length, pide = e.de('coge') > 0.5 && s.f < 0 && van < 8 ? [[...s.hueco(van), 46, 0.3 + 0.16 * S(A * 4), [1, 0.85, 0.4]]] : [], par = (A % 3.4) < 0.14 ? 0 : 1, so = lim((s.o / DIA) % 1), dia = s.o < DIA * 3;
    e.velo = { osc: 0.95 * o + 0.62 * noche, niebla: 0.3 * o, rayo: [100, 40, dia ? mez(0.05, 0.6, so) : 0.3, 1.05], rayoc: [1, 0.88, 0.58, 0.14 * (1 - o) * (1 - noche)], ojos: [306, 600, 21, e.k('ojos', 1.2, 2.2) * par], luces: [[1330, 760, 190, 0.18 * o, [1, 0.72, 0.3]], ...pide] };
  },
};
