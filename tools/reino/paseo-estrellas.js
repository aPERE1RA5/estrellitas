// Las estrellas en el Jardín: la varita que le dan las flores, el atardecer camino del castillo y su constelación, el conejito. Lo común, en cielo.js. Va detrás de paseo.js.
const CINE = hazCine(), ponLuces = () => {}; let noche = [1, 1, 1]; // aquí las láminas van sin oscuridad
// El conejito que salta (conejo.py, 288 × 440 px): sus estrellas, en el orden en que se encienden, y qué líneas las unen
const CONEJO = [[131, 4], [192, 92], [235, 162], [212, 206], [277, 188], [221, 250], [238, 312], [274, 346], [207, 393], [142, 370], [56, 434], [74, 352], [50, 315], [105, 264], [36, 218], [97, 180], [6, 102], [128, 93]];
const LINEAS = CONEJO.map((_, i) => [i, (i + 1) % CONEJO.length]);

/** A lo que alcanza la ola de luz: las estrellas vienen a ella, los animales brincan, el topo se pone el casco y las matas donde se esconde el conejito echan chispas. */
function alcanza(o) {
  const { A } = s, cerca = o.z - s.z < 13; if (o.t === 'estrella' && !o.ya && cerca) o.iman = A; if (o.t === 'bicho' && !o.huye) o.toca = A; if (o.t === 'mariposa' || (o.t === 'seta' && cerca)) o.toca = A;
  if (o.t === 'topo' && !(o.sale > 0)) { o.sale = A; o.toca = A; o.veces = 1; if (cerca) suma(3); } if (o.t === 'secreto' && !(s.amigo > 0)) chispas(o.x, 1, o.z, 22, { c: [0.55, 0.75, 1], tam: 0.26, vida: 1.4 });
}
/** La ola pasa por lo de los lados: todo florece y se mece un momento. */
function ola(lejos) {
  for (const o of DECO) { const d = o.z - s.z; if (d < -2 || d > lejos || d > 34 || o.ola === flash) continue; o.ola = flash; o.toca = s.A; if (abs(o.x) < 7) chispas(o.x, o.h * (GRACIA[o.id]?.[1] ?? 0.6), o.z, 3, { c: GRACIA[o.id]?.[0], tam: 0.2 }); }
}
const CIELO = { clave: 'reino-prueba-estrellas-jardin', puntos: CONEJO, lineas: LINEAS, en: [0, 0, 288, 440], coste: 8, fondo: 'noche-cielo', dibujo: 'cn-salta', ojos: 'cn-mira', abajo: ['cn-espalda', 108], voz: ['cj1', 'ci5'], saluda: () => { son.brinco(); setTimeout(son.brinco, 260); }, alcanza, ola,
  acompana: () => true, fases: /^(paseo|saluda|cine|joya|puerta|entra)$/, hayVara: () => !s.sinVara, lado: () => (s.amigo > 0 ? -(s.ladoA || 1) * 0.95 : s.x > 0.6 ? -1 : 1), fijo: () => s.guarda,
  extra: () => { if (s.amigo > 0) { trozo('punto', 604, 634, 12, { w: 60, py: 0.5, tin: [0, 0, 0.1], al: 0.5 }); trozo('con-espalda', 604, 637 - abs(sin(s.A * 1.3)) * 2, 92, { emis: 0.92, tin: [0.72, 0.76, 1] }); } } }; // el conejito de verdad también mira el cielo

// El conejito de estrellas: a su lado, al revés que el de verdad
PINTA.estelar = (o) => {
  const { A } = s, al = o.al, m = lim(s.vel / 3.2), t = A - o.mimo, ce = A - s.celebra, fiesta = t < 1.4 || (ce >= 0 && ce < 2.8), bote = fiesta ? abs(sin((t < 1.4 ? t : ce) * 6.5)) * 0.4 : abs(sin(s.paso * 0.8 + 0.7)) * 0.22 * m + s.y * 0.8, y = o.y + bote; if (al < 0.02) return;
  const n = o.va ? 'cn-caza' : fiesta ? 'cn-salta' : m > 0.3 ? 'cn-corre' : o.quieto > 12 ? 'cn-duerme' : 'cn-espalda', h = { 'cn-duerme': 0.54 + 0.012 * sin(A * 1.8), 'cn-corre': 0.81, 'cn-espalda': 0.84 }[n] ?? 0.88;
  pinta('punto', o.x, 0, o.z, 1.2, { w: 1.4, py: 0.5, plano: true, al: 0.4 * al, tin: [0.6, 0.72, 1], lejos: 0 }); pinta('punto', o.x, y + 0.45, o.z + 0.01, 1.5, { py: 0.5, al: mez(0.45, 0.25, tarde) * al, tin: [0.62, 0.66, 1], lejos: 0 });
  const dia = mez(0.9, 1, tarde); pinta(n, o.x, y, o.z, h, { al, emis: 0.85, bri: 0.05 * sin(A * 3), tin: [dia, dia * 0.98, 1], esp: o.va ? (o.va.x < s.x ? -1 : 1) : n === 'cn-corre' && floor((s.paso * 0.8 + 0.7) / PI) % 2 ? -1 : 1, rot: n === 'cn-duerme' ? 0 : 0.03 * sin(A * 2), lejos: 0 });
  if (random() < 0.12) parte({ x: o.x + (random() - 0.5) * 0.5, y: 0.2 + random() * 0.7, z: o.z - 0.02, vy: 0.2, vida: 0.9, tam: 0.11, c: [0.85, 0.92, 1] });
  if (s.fase === 'paseo') tocables.push([o.x, 0.45, o.z, 0.5, () => { if (A - o.mimo < 1) return; o.mimo = s.A; son.brinco(); chispas(o.x, 0.9, o.z, 12, { c: [0.8, 0.9, 1] }); }]);
};
/** La varita que baja del arco de flores hasta ella. */
PINTA.regalo = (o) => { const t = s.A - o.t0, k = su(0.3, 2.4, t), y = mez(3.3, 1.15, k) + 0.06 * sin(s.A * 3), x = mez(0, s.x + 0.38, k) + 0.5 * sin(k * PI); if (o.ya) return; for (let i = 0; i < 2; i++) pinta('chispa', x + 0.08, y + 0.4, o.z + 0.02, 1.9 + 0.3 * sin(s.A * 3 + i), { py: 0.5, rot: s.A * (i ? -0.5 : 0.4) + i, al: 0.55, tin: [1, 0.9, 0.6] }); pinta('varita', x, y, o.z, 1.25, { w: 1.25 * T.varita.a, py: 0.5, rot: 0.25 * sin(s.A * 2) - 0.2 }); if (random() < 0.5) parte({ x, y: y + 0.4, z: o.z, vy: -0.4, vida: 1, tam: 0.16 }); };
/** Las flores le dan la varita (solo la primera vez: luego ya es suya). */
async function daVarita(v) {
  if (!s.sinVara) return; const m = s.mac[0]; s.fase = 'joya'; mira(m.z - 6, 2.1, 0, 0.1); const o = { t: 'regalo', z: s.z + 1.2, t0: s.A }; s.cosas.push(o); son.arpa(); const dice = di('jva'); await espera(2.5); if (!sigue(v)) return;
  o.ya = 1; s.sinVara = false; bolsa.vara = true; guardaBolsa(); s.celebra = s.A; son.fanfarria(); chispas(s.x + 0.38, 1.4, s.z, 30, { tam: 0.26 }); await dice; await espera(0.9); s.focoA = 0; $('destello').animate?.([{ scale: 0 }, { scale: 1.25 }, { scale: 1 }], 600);
}
/** El brillo de la varita, en la mano levantada: más fuerte cuanto más llena está. */
function florida() { const { A } = s, e = A - s.susto < 1.3 || (A - s.celebra >= 0 && A - s.celebra < 2.8) || A - s.giro < 0.75 || s.y > 0.12; if (!E?.vara || s.sinVara || e || s.vuelta < 0.6) return; const k = 0.35 + 0.65 * bolsa.carga / LLENA; pinta('punto', s.x, 0, s.z - 0.01, 0.7 + 0.06 * sin(A * 4), { py: 0.5, ox: 0.377, oy: 1.35, al: 0.35 * k, tin: [1, 0.92, 0.6], lejos: 0 }); pinta('chispa', s.x, 0, s.z - 0.012, 0.42 + 0.07 * sin(A * 5), { py: 0.5, ox: 0.377, oy: 1.35, al: 0.6 * k, rot: A * 0.5, tin: [1, 0.96, 0.75], lejos: 0 }); }
/** El cielo, delante de la puerta: ya es de noche. */
async function aLoAlto(v) { if (!s.n && !bolsa.dadas) return; $('pasa').onclick = null; await di('jno'); if (!sigue(v)) return; await cielo(v); if (!sigue(v)) return; mision = null; if (bolsa.entero) s.guarda = [s.amigo > 0 ? -Math.sign(s.ax || 1) * 1.05 : 1.05, s.z + 0.4]; await espera(0.1); $('velo').classList.remove('va'); await espera(0.8); }
// Los botones de probar: el final con pocas o muchas estrellas, y el paseo con el conejito de estrellas ya al lado
const PRUEBAS = { 5: { desde: 4, bolsa: { n: 60, vara: true } }, 6: { desde: 4, bolsa: { n: 170, vara: true } }, 7: { desde: 1, bolsa: { dadas: 8 * CONEJO.length, entero: true, vara: true, carga: 20 } } };
