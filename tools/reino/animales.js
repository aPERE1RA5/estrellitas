// Los animales de estrellas que la acompañan. Va el último: cada zona dice el suyo (`CIELO.animal`) y cuál puede venir de la zona anterior (`CIELO.antes`).
// Solo la sigue uno: el de esta zona si ya lo tiene; si no, el de la anterior, hasta que consigue el de aquí. En el final del viaje bajan todos.
const ANIMALES = {
  conejo: { clave: 'reino-prueba-estrellas-jardin', pinta: pintaConejo, saluda: () => { son.brinco(); setTimeout(son.brinco, 260); }, espalda: ['cn-espalda', 108], mira: ['cn-mira', 75], salta: 'cn-salta', dibujos: /^cn-/ },
  gato: { clave: 'reino-prueba-estrellas', pinta: pintaGato, saluda: () => son.miau(), espalda: ['ge-mira', 104], mira: ['ge-mira', 74], salta: 'ge-caza', dibujos: /^ge-/ },
  zorro: { clave: 'reino-prueba-estrellas-bosque', pinta: pintaZorro, saluda: () => son.brillo(), espalda: ['z-espalda', 104], mira: ['z-mira', 78], salta: 'z-corre', dibujos: /^z-/ },
  ballena: { clave: 'reino-prueba-estrellas-bahia', pinta: pintaBallena, saluda: () => { suena('uuh', 0.5, 0.45); son.brillo(); }, espalda: ['ba-espalda', 96], mira: ['ba-ojo', 60], salta: 'ba-salta', dibujos: /^ba-/ },
  caballito: { clave: 'reino-prueba-estrellas-mar', pinta: pintaCaballito, saluda: () => { suena('salta', 0.4, 1.4); son.brillo(); }, espalda: ['cb-abre', 96], mira: ['cb-cierra', 82], salta: 'cb-juega', dibujos: /^cb-/ },
  fenix: { clave: 'reino-prueba-estrellas-volcan', pinta: pintaFenix, saluda: () => { suena('aleteo', 0.9, 0.7); son.brillo(); }, espalda: ['fe-vuela', 96], mira: ['fe-pie', 78], salta: 'fe-sube', dibujos: /^fe-/ },
  dragon: { clave: 'reino-prueba-estrellas-nubes', pinta: pintaDragon, saluda: () => { suena('aleteo', 0.9, 0.9); son.brillo(); }, espalda: ['dr-v1', 96], mira: ['dr-pie', 78], salta: 'dr-corre', dibujos: /^dr-/ },
};
const ANOCHECE = () => { try { return tarde; } catch { return 1; } }; // `tarde` solo existe en el Jardín
const yaEsta = (id) => { try { const b = JSON.parse(localStorage.getItem(ANIMALES[id].clave) || '{}'); return !!(b.entero || b.gato); } catch { return false; } };
/** Quién la acompaña ahora: el id del animal, o null. */
const quien = () => (bolsa.entero ? CIELO.animal : bolsa.visita ? CIELO.antes : null);
PINTA.estelar = (o) => ANIMALES[o.id].pinta(o);
if ($('visita')) { const b = $('visita'), pon = (si) => { b.classList.toggle('puesto', si); b.setAttribute('aria-pressed', si); }; pon(yaEsta(CIELO.antes)); b.addEventListener('click', () => pon(!b.classList.contains('puesto'))); }

function pintaConejo(o) { // en el Jardín se ve menos de día; en las demás zonas siempre está oscuro
  const tarde = ANOCHECE(), { A } = s, al = o.al, m = lim(s.vel / 3.2), t = A - o.mimo, ce = A - s.celebra, fiesta = t < 1.4 || (ce >= 0 && ce < 2.8), bote = fiesta ? abs(sin((t < 1.4 ? t : ce) * 6.5)) * 0.4 : abs(sin(s.paso * 0.8 + 0.7)) * 0.22 * m + s.y * 0.8, y = o.y + bote; if (al < 0.02) return;
  const n = o.va ? 'cn-caza' : fiesta ? 'cn-salta' : m > 0.3 ? 'cn-corre' : o.quieto > 12 ? 'cn-duerme' : 'cn-espalda', h = { 'cn-duerme': 0.54 + 0.012 * sin(A * 1.8), 'cn-corre': 0.81, 'cn-espalda': 0.84 }[n] ?? 0.88;
  pinta('punto', o.x, 0, o.z, 1.2, { w: 1.4, py: 0.5, plano: true, al: 0.4 * al, tin: [0.6, 0.72, 1], lejos: 0 }); pinta('punto', o.x, y + 0.45, o.z + 0.01, 1.5, { py: 0.5, al: mez(0.45, 0.25, tarde) * al, tin: [0.62, 0.66, 1], lejos: 0 });
  const dia = mez(0.9, 1, tarde); pinta(n, o.x, y, o.z, h, { al, emis: 0.85, bri: 0.05 * sin(A * 3), tin: [dia, dia * 0.98, 1], esp: o.va ? (o.va.x < s.x ? -1 : 1) : n === 'cn-corre' && floor((s.paso * 0.8 + 0.7) / PI) % 2 ? -1 : 1, rot: n === 'cn-duerme' ? 0 : 0.03 * sin(A * 2), lejos: 0 });
  if (random() < 0.12) parte({ x: o.x + (random() - 0.5) * 0.5, y: 0.2 + random() * 0.7, z: o.z - 0.02, vy: 0.2, vida: 0.9, tam: 0.11, c: [0.85, 0.92, 1] });
  if (s.fase === 'paseo') tocables.push([o.x, 0.45, o.z, 0.5, () => { if (A - o.mimo < 1) return; o.mimo = s.A; son.brinco(); chispas(o.x, 0.9, o.z, 12, { c: [0.8, 0.9, 1] }); }]);
}
// --- El gato de estrellas (orden AD, estrellas.py): sentado, andando de espaldas con la cola aparte, cazando y dormido
function pintaGato(o) {
  const { A } = s, al = 0.94 * o.al, f = s.paso * 1.15, anda = lim(s.vel / 3), bote = o.y + abs(sin(f)) * 0.07 * anda; if (al < 0.02) return; pinta('punto', o.x, 0, o.z, 1.3, { w: 1.5, py: 0.5, plano: true, emis: 1, al: 0.3 * al, tin: [0.55, 0.7, 1] }); pinta('punto', o.x, 0.42 + bote, o.z, 1.7, { py: 0.5, emis: 1, al: 0.26 * al, tin: [0.55, 0.7, 1] });
  if (o.quieto > 12 && A - o.mimo > 4) { pinta('ge-duerme', o.x, 0, o.z, 0.52 + 0.012 * sin(A * 1.8), { w: 0.52 * T['ge-duerme'].a, emis: 0.7, al }); }
  else if (o.quieto > 0.7) { const t = A - o.mimo, k = t < 1 ? abs(sin(t * 9)) * 0.1 * (1 - t) : 0; pinta(t < 2.2 || A % 4.3 > 4.1 ? 'ge-frente' : 'ge-mira', o.x, k, o.z, 0.95 * su(0.7, 0.95, o.quieto) + 0.01, { w: 0.95 * T['ge-frente'].a, emis: 0.7, al, rot: 0.02 * sin(A * 1.6) + k * 0.5 }); }
  else if (o.va) pinta('ge-caza', o.x, bote, o.z, 0.95, { emis: 0.7, al, esp: o.va.x < s.x ? -1 : 1 });
  else { pinta('ge-espalda', o.x, bote, o.z, 0.86, { emis: 0.7, al, rot: 0.045 * sin(f) * anda }); pinta('ge-cola', o.x - 0.13, bote + 0.44, o.z - 0.005, 0.5, { px: 0.92, py: 0.04, esp: -1, emis: 0.7, al, rot: 0.05 + 0.13 * sin(A * 3.2) }); }
  if (random() < 0.12) parte({ x: o.x + (random() - 0.5) * 0.5, y: 0.2 + random() * 0.6, z: o.z - 0.02, vy: 0.2, vida: 0.9, tam: 0.1, c: [0.8, 0.9, 1] }); if (s.fase === 'paseo') tocables.push([o.x, 0.45, o.z, 0.5, () => { if (A - o.mimo < 1) return; o.mimo = A; son.miau(); chispas(o.x, 0.8, o.z, 10, { c: [0.75, 0.88, 1] }); }]);
}
// --- El zorro de seis colas (orden AF, bosque.py): de espaldas, corriendo, cazando, sentado y dormido
function pintaZorro(o) {
  const { A } = s, al = 0.96 * o.al, m = lim(s.vel / 3), f = s.paso * 1.1, t = A - o.mimo, y = o.y + abs(sin(f)) * 0.08 * m + s.y * 0.5 + (t < 1 ? abs(sin(t * 7)) * 0.25 * (1 - t) : 0); if (al < 0.02) return;
  pinta('punto', o.x, 0, o.z, 1.4, { w: 1.7, py: 0.5, plano: true, emis: 1, al: 0.32 * al, tin: [0.6, 0.6, 1] }); pinta('punto', o.x, y + 0.45, o.z + 0.01, 1.9, { py: 0.5, emis: 1, al: 0.28 * al, tin: [0.62, 0.6, 1] });
  const n = o.va ? 'z-caza' : o.quieto > 12 && t > 4 ? 'z-duerme' : o.quieto > 0.7 || t < 2.2 ? (t < 2.2 || A % 4.3 > 4.1 ? 'z-frente' : 'z-mira') : 'z-espalda', h = { 'z-duerme': 0.62 + 0.012 * sin(A * 1.8), 'z-caza': 0.95, 'z-espalda': 0.95 }[n] ?? 1;
  pinta(n, o.x, n === 'z-duerme' ? 0 : y, o.z, h, { al, emis: 0.75, esp: o.va && o.va.x < s.x ? -1 : 1, rot: n === 'z-espalda' ? 0.05 * sin(f) * m : 0.015 * sin(A * 1.6), onda: 0.006 * sin(A * 2) });
  if (random() < 0.14) parte({ x: o.x + (random() - 0.5) * 0.9, y: 0.3 + random() * 0.7, z: o.z - 0.02, vy: 0.2, vida: 0.9, tam: 0.11, c: [0.85, 0.82, 1] });
  if (s.fase === 'paseo') tocables.push([o.x, 0.45, o.z, 0.5, () => { if (A - o.mimo < 1) return; o.mimo = s.A; son.brillo(); chispas(o.x, 0.9, o.z, 12, { c: [0.8, 0.8, 1] }); }]);
}
// --- La ballena de estrellas, en pequeñito (orden AJ): nada por el aire a su lado; mirándola, dormida o dando un salto
function pintaBallena(o) {
  const { A } = s, al = 0.96 * o.al, t = A - o.mimo, y = 1.15 + o.y + 0.14 * sin(A * 1.3) + s.y * 0.5 + (t < 1.4 ? sin(t / 1.4 * PI) * 0.7 : 0); if (al < 0.02) return; pinta('punto', o.x, 0, o.z, 1.2, { w: 1.5, py: 0.5, plano: true, emis: 1, al: 0.25 * al, tin: [0.6, 0.65, 1] }); pinta('punto', o.x, y, o.z + 0.01, 1.9, { py: 0.5, emis: 1, al: 0.28 * al, tin: [0.6, 0.65, 1] });
  const n = o.va || t < 1.4 ? 'ba-salta' : o.quieto > 12 && t > 4 ? 'ba-duerme' : o.quieto > 0.7 ? (A % 4.3 > 4.1 ? 'ba-duerme' : 'ba-ojo') : 'ba-espalda', h = { 'ba-espalda': 0.78, 'ba-salta': 0.8 }[n] ?? 0.62;
  pinta(n, o.x, y, o.z, h, { py: 0.5, al, emis: 0.75, esp: o.va && o.va.x < s.x ? -1 : 1, rot: 0.06 * sin(A * 1.3 + 1) }); if (random() < 0.14) parte({ x: o.x + (random() - 0.5) * 0.9, y: y + (random() - 0.5) * 0.4, z: o.z - 0.02, vy: 0.15, vida: 1, tam: 0.11, c: [0.8, 0.85, 1] });
  if (s.fase === 'paseo') tocables.push([o.x, y, o.z, 0.5, () => { if (A - o.mimo < 1) return; o.mimo = s.A; suena('uuh', 0.4, 0.5); son.brillo(); chispas(o.x, y + 0.5, o.z, 16, { c: [0.8, 0.88, 1] }); }]);
}
/** El caballito de mar de estrellas (orden AT): nada por el aire a su lado, aleteando; si lo acaricia da una voltereta, y si ella se queda quieta se duerme hecho un ovillo. */
function pintaCaballito(o) {
  const { A } = s, al = 0.96 * o.al, t = A - o.mimo, duerme = o.quieto > 12 && t > 4, y = (duerme ? 0.35 : 0.72) + o.y + 0.12 * sin(A * 1.9) + s.y * 0.5 + (t < 1.4 ? sin(t / 1.4 * PI) * 0.5 : 0); if (al < 0.02) return; pinta('punto', o.x, y + 0.45, o.z + 0.01, 1.3, { w: 1.3, py: 0.5, al: 0.3 * al, tin: [0.6, 0.68, 1] });
  const n = t < 1.4 ? 'cb-juega' : duerme ? 'cb-duerme' : o.quieto > 0.7 && A % 5 > 4.2 ? 'cb-alegre' : sin(A * 7) > 0 ? 'cb-abre' : 'cb-cierra'; pinta(n, o.x, y, o.z, { 'cb-juega': 0.72, 'cb-duerme': 0.66 }[n] ?? 0.9, { al, emis: 0.7, esp: (o.va ? o.va.x < s.x : o.x > s.x) ? -1 : 1, rot: 0.05 * sin(A * 1.3) });
  if (random() < 0.14) parte({ x: o.x + (random() - 0.5) * 0.6, y: y + random() * 0.8, z: o.z - 0.02, vy: 0.25, vida: 0.9, tam: 0.1, c: [0.8, 0.88, 1] });
  if (s.fase === 'paseo') tocables.push([o.x, y + 0.4, o.z, 0.5, () => { if (A - o.mimo < 1) return; o.mimo = s.A; suena('salta', 0.4, 1.4); son.brillo(); chispas(o.x, y + 0.5, o.z, 16, { c: [0.8, 0.88, 1] }); }]);
}
/** El fénix vuela a su lado, aleteando; quieta, se posa. */
function pintaFenix(o) {
  const { A } = s, al = 0.96 * o.al, t = A - o.mimo, quieto = o.quieto > 2, y = quieto ? 0 : 1.1 + o.y + 0.16 * sin(A * 3) + (t < 1.4 ? sin(t / 1.4 * PI) * 0.6 : 0); if (al < 0.02) return; pinta('punto', o.x, y + 0.5, o.z + 0.01, 1.8, { py: 0.5, emis: 1, al: 0.3 * al, tin: [1, 0.6, 0.25] });
  pinta(quieto ? (o.quieto > 12 ? 'fe-duerme' : 'fe-pie') : sin(A * 6) > 0 ? 'fe-vuela' : 'fe-abajo', o.x, y, o.z, quieto ? 0.78 : 0.95, { al, emis: 0.7, esp: o.va && o.va.x < s.x ? -1 : 1 }); if (random() < 0.16) parte({ x: o.x + (random() - 0.5) * 0.9, y: y + 0.3, z: o.z - 0.02, vy: -0.15, vida: 1, tam: 0.1, c: [1, 0.65, 0.3] });
  if (s.fase === 'paseo') tocables.push([o.x, y + 0.4, o.z, 0.5, () => { if (A - o.mimo < 1) return; o.mimo = s.A; suena('aleteo', 0.8); son.brillo(); chispas(o.x, y + 0.5, o.z, 16, { c: [1, 0.7, 0.3] }); }]);
}
/** El dragoncito de estrellas (orden AS): vuela a su lado de espaldas; quieta, se sienta, y se duerme si tarda. */
function pintaDragon(o) {
  const { A } = s, al = 0.96 * o.al, t = A - o.mimo, quieto = o.quieto > 2, y = quieto ? 0 : 1.05 + o.y + 0.16 * sin(A * 3) + (t < 1.4 ? sin(t / 1.4 * PI) * 0.6 : 0); if (al < 0.02) return; pinta('punto', o.x, y + 0.5, o.z + 0.01, 1.8, { py: 0.5, emis: 1, al: 0.3 * al, tin: [0.6, 0.7, 1] });
  pinta(o.va ? 'dr-corre' : quieto ? (o.quieto > 12 ? 'dr-duerme' : t < 2 ? 'dr-alegre' : 'dr-pie') : sin(A * 6) > 0 ? 'dr-v1' : 'dr-v2', o.x, y, o.z, quieto ? 0.8 : 0.95, { al, emis: 0.7, esp: o.va && o.va.x < s.x ? -1 : 1 }); if (random() < 0.14) parte({ x: o.x + (random() - 0.5) * 0.9, y: y + 0.3, z: o.z - 0.02, vy: 0.15, vida: 1, tam: 0.1, c: [0.8, 0.88, 1] });
  if (s.fase === 'paseo') tocables.push([o.x, y + 0.4, o.z, 0.5, () => { if (A - o.mimo < 1) return; o.mimo = s.A; suena('aleteo', 0.8); son.brillo(); chispas(o.x, y + 0.5, o.z, 16, { c: [0.8, 0.88, 1] }); }]);
}
