// El final del Palacio: la persecución de la bola (vista de frente) y el tobogán al bosque. Va detrás de palacio-tramos.js.
// La bola rueda de verdad: cada punto del círculo es un punto de una esfera que gira, y de ahí sale qué trozo del dibujo se ve.
const BOLA = prog(`precision highp float;attribute vec2 q;varying vec2 v;varying float d;uniform vec3 pos;uniform float r;${CURVA}void main(){v=q*2.-1.;gl_Position=mira(pos,v*r);d=gl_Position.w;}`,
  `precision highp float;varying vec2 v;varying float d;uniform sampler2D t;uniform float g;${LUZ}${LUZ_N}void main(){float k=dot(v,v),z=sqrt(max(0.,1.-k)),c=cos(g),s=sin(g);vec3 n=vec3(v.x,v.y*c-z*s,v.y*s+z*c);vec3 w=pow(abs(n),vec3(5.));w/=w.x+w.y+w.z;vec3 a=w.z*texture2D(t,vec2(.5+n.x*.47,.5-n.y*.47)).rgb+w.x*texture2D(t,.5+n.zy*.47).rgb+w.y*texture2D(t,.5+n.xz*.47).rgb;float al=smoothstep(1.,.975,k),l=dot(a,vec3(.33));gl_FragColor=vec4(a*luzN(d,vec3(v,-z))*(.62+.45*z),1.)*al;}`);
PINTA.bola = (o) => { pinta('sombra', o.x, 0, o.z - 1, 2.4, { w: 6, py: 0.5, plano: true, al: 1 }); pon(BOLA); gl.uniform3f(BOLA.u('pos'), o.x, o.r + (o.bote || 0), o.z); gl.uniform1f(BOLA.u('r'), o.r); gl.uniform1f(BOLA.u('g'), o.gira || 0); gl.bindTexture(gl.TEXTURE_2D, T.bola.t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); pon(DIBUJO); const { A } = s; if (o.polvo !== 0) for (const l of [-1, 1]) pinta('polvo', o.x + l * 2 + 0.1 * sin(A * 9), -0.15, o.z - 0.6, 1.5 + 0.2 * sin(A * 7 + l), { esp: l, al: 0.8 * (o.polvo ?? 1) }); };
// Lo que hay que esquivar: a lo ancho, se salta; a un lado, se rodea
/** El suelo roto de pared a pared. */
PINTA.grieta = (o) => { for (const x of [-2.5, 0, 2.5]) pinta('agujero', x, 0.004 * (x ? 1 : 2), o.z, 2.9, { w: 3.1, py: 0.5, plano: true, emis: 0.45, esp: x > 0 ? -1 : 1 }); };
PINTA.estorbo = (o) => { if (o.id === 'agujero') { pinta('agujero', o.x, 0, o.z, 1.7, { w: 1.7, py: 0.5, plano: true, emis: 0.45 }); return; } if (o.ancho) { pinta('sombra', 0, 0, o.z, 0.8, { w: 4.6, py: 0.5, plano: true }); if (o.id === 'maleta') for (const l of [-1, 0, 1]) pinta('maleta', l * 1.6, -0.04, o.z - l * 0.02, 0.85, { esp: l || 1, emis: 0.38 }); else pinta('alfombra', 0, -0.05, o.z, 0.85, { w: 5, emis: 0.38 }); return; } const h = { jarron: 1.25, libros: 0.95, sillon: 1.35 }[o.id]; sombra(o.x, o.z, 0.7); pinta(o.id, o.x, -0.03, o.z, h, { emis: 0.38, rot: o.dado ? 0.9 * su(0, 0.4, s.A - o.dado) * (o.x < 0 ? 1 : -1) : 0 }); };
/** Ella de frente: corre, salta, da la voltereta o se queda plana. */
function deFrente() {
  const h = s.h, { A } = s, x = s.x, z = s.z, H = 1.62, t = A - s.giro, p = h.plana ? A - h.plana : -1; if (!E) { princesa(); return; } const o = { lejos: 0, emis: 0.4 };
  sombra(x, z, 0.5 * (1 - lim(s.y) * 0.4), 0.9); if (p >= 0) { const k = p < 1.1 ? 0.16 : mez(0.16, 1, su(1.1, 1.4, p)) * (1 + 0.12 * sin(p * 22) * su(2.2, 1.3, p)); pinta('ella-mareada', x, 0, z, H * k, { ...o, w: H * T['ella-mareada'].a * (k < 0.5 ? 1.7 : 1), rot: p > 1.4 ? 0.1 * sin(p * 18) * su(2.3, 1.5, p) : 0 }); return; }
  if (t < 0.75) { pinta('ella-vuela', x, 0.75 + sin(t / 0.75 * PI) * 0.4, z, H * 0.93, { ...o, py: 0.5, rot: -su(0, 1, t / 0.75) * 2 * PI }); return; } if (s.y > 0.08) { pinta('ella-vuela', x, s.y - 0.05, z, H * 0.93, { ...o, rot: 0.05 * sin(A * 6) }); return; }
  if (h.quieta) { pinta('ella-sorpresa', x, 0, z, H, o); return; } const f = s.paso, n = floor(f / PI) % 2; pinta(n ? 'ella-corre1' : 'ella-corre2', x, abs(sin(f)) * 0.13, z, H, { ...o, rot: 0.03 * sin(f) - (s.meta - s.x) * 0.1 });
}
const HUYE = { facil: { v: 3.5, cada: 17, dobles: 0 }, normal: { v: 4.3, cada: 15, dobles: 0.3 }, dificil: { v: 4.9, cada: 13.5, dobles: 0.6 } }, DESDE = 218, HASTA = 24;
async function actoBola(v, nivel) {
  const N = HUYE[nivel], L = []; let antes = '';
  for (let z = DESDE - 22, i = 0; z > HASTA + 10; z -= N.cada, i++) { // se alternan: saltar, rodear…
    const c = i % 3 === 0 ? 'salta' : 'lado', id = baraja(c === 'salta' ? ['maleta', 'alfombra'] : ['jarron', 'libros', 'sillon', 'agujero']).find((q) => q !== antes); antes = id; if (c === 'salta') { L.push({ t: 'estorbo', id, ancho: 1, x: 0, z }); for (const [d, y] of [[-1.2, 0.9], [0, 1.5], [1.2, 0.9]]) L.push({ t: 'estrella', x: 0, z: z + d, y }); continue; }
    const l = baraja([-1.25, 0, 1.25]), n = random() < N.dobles ? 2 : 1; l.slice(0, n).forEach((x, k) => L.push({ t: 'estorbo', id: k ? 'jarron' : id, x, z })); for (let k = 0; k < 3; k++) L.push({ t: 'estrella', x: l[2], z: z + (k - 1) * 1.3, y: 0.55 });
  }
  // a mitad, el suelo está roto de lado a lado: solo se pasa con los zapatitos
  const gr = { t: 'grieta', z: 128, x: 0 }; for (let i = L.length; i--;) if (abs(L[i].z - gr.z) < 13) L.splice(i, 1); L.push(gr);
  const M = []; for (let z = HASTA - 14, i = 0; z < DESDE + 40; z += 6.5, i++) M.push({ t: 'vela', x: i % 2 ? 2.75 : -2.75, z, on: 0.01, luz: 1 }, ...(i % 3 ? [] : [{ t: 'tela', x: i % 2 ? -2.3 : 2.3, y: 3.3, z: z + 2 }]));
  if (!await monta(v, /^(bola|polvo|maleta|alfombra|jarron|libros|sillon|agujero|pen-senala|ella-)/, { z: DESDE, acto: 'bola', tinta: [0.2, 0.18, 0.2], brinco: 5.7, cosas: [...L, ...M] })) return; await preparaElla();
  const b = { t: 'bola', x: 0, z: DESDE + 30, r: 2.15, gira: 0 }, h = s.h = { dist: 7, v: N.v, veces: 0, plana: 0, quieta: true, guarda: DESDE, avisos: 0, cam: 6.2, camY: 1.1, bola: b, ruido: 0, corre: false }; s.cosas.push(b); s.frente = deFrente; s.spot = null; s.x = 0; const una = s;
  s.alAvanzar = (dt) => {
    const { A } = s, d0 = s.z, q = s.fase === 'huye' && !h.plana; h.cam = mez(h.cam, s.fase === 'huye' ? (HH > W ? 7.6 : 9.4) : 6.4, 1 - exp(-dt * 1.6)); h.camY = mez(h.camY, s.fase === 'huye' ? 2.6 : 1.25, 1 - exp(-dt * 1.6));
    if (q) {
      s.vel = mez(s.vel, h.v, 1 - exp(-dt * 4)); s.z -= s.vel * dt; s.paso += dt * s.vel * 2.3; s.meta = lim(s.quiso, -1.6, 1.6); s.x += (s.meta - s.x) * (1 - exp(-dt * 6.5)); if (s.y > 0 || s.vy > 0) { s.vy -= 11.5 * dt; s.y = max(0, s.y + s.vy * dt); if (s.y === 0) { s.vy = 0; son.cae(); } }
      h.dist = min(7, h.dist + dt * 0.18); let salto = false; const dg = s.z - gr.z;
      if (dg > 0 && dg < 9 && !gr.va) { gr.va = 1; for (const o of s.cosas) if (o.t === 'estorbo' && o.z > gr.z) o.dado ||= -9; gesto('zapatos', vivo, { voz: 'bo5', tope: 4.2, corta: () => s.z - gr.z < 3.6, fuera: () => s !== una || h.plana }).then((si) => { gr.va = si ? 2 : 0; }); }
      if (gr.va === 2 && dg < 2.9) { gr.va = 3; for (let k = 0; k < 6; k++) s.cosas.push({ t: 'estrella', x: 0, z: s.z - 0.7 - k * 0.8, y: [1.6, 2.3, 2.7, 2.7, 2.3, 1.6][k] }); s.vy = 7.2; s.y = 0.03; s.giro = -9; son.salta(); suena('silbido', 0.5, 1.5); chispas(s.x, 0.2, s.z, 22); } if (gr.va === 3 && s.y > 0.2) parte({ x: s.x + (random() - 0.5) * 0.5, y: s.y + 0.1, z: s.z, vida: 0.6, tam: 0.18 });
      if (gr.va === 3 && b.z < gr.z + 0.8) { gr.va = 4; s.tiembla = A; son.plof(); son.temblor(); h.dist = 8.5; suma(3); chispas(0, 0.4, gr.z, 20, { tex: 'punto', c: [0.75, 0.7, 0.62], tam: 0.25 }); }
      for (const o of s.cosas) {
        const d = s.z - o.z; if (d > 9 || d < -2) continue;
        if (o.t === 'estrella' && !o.ya && abs(d) < 0.5 && abs(o.x - s.x) < 0.75 && abs(o.y - s.y - 0.55) < 0.85) { o.ya = 1; suma(1); son.estrella(s.n); chispas(o.x, o.y + 0.2, o.z, 7); }
        if (o.t !== 'estorbo') continue; if (o.ancho && d > 0 && d < 6.5) { salto = true; if (!o.dicho && d < 5.6 && h.avisos < 3) { o.dicho = 1; h.avisos++; di('bo2'); } }
        if (!o.dado && d < 0.35 && d > -0.5 && s.y < (o.ancho ? 0.42 : o.id === 'agujero' ? 0.1 : 0.8) && (o.ancho || abs(o.x - s.x) < (o.id === 'agujero' ? 0.62 : 0.72))) { o.dado = A; s.giro = A; h.dist -= 2.6; pierde(1); son.tropiezo(); son.plof(); chispas(s.x, 0.7, s.z, 14); }
      }
      $('salta').hidden = false; $('salta').classList.toggle('late', salto && s.y === 0); if (s.z < h.guarda - 65) h.guarda = s.z; if (s.z < 150 && !h.prisa) { h.prisa = 1; di('pen-prisa'); } if (s.z < 80 && !h.casi) { h.casi = 1; di('bo4'); }
      if (h.dist < 1.9) { h.plana = A; h.veces++; pierde(2); s.cosas = s.cosas.filter((o) => (o.t !== 'estorbo' && o.t !== 'estrella') || abs(o.z - s.z) > 3); /* que se la vea */ s.y = s.vy = 0; s.giro = -9; s.tiembla = A; son.plof(); son.temblor(); chispas(s.x, 0.4, s.z, 22, { tex: 'punto', c: [0.75, 0.7, 0.62], tam: 0.25 }); }
    } else $('salta').hidden = true;
    if (h.rueda || q) { const o = b.z; b.z = h.plana ? b.z + dt * max(0, 3 * (A - h.plana - 0.2)) : h.rueda && !q ? b.z : mez(b.z, s.z + h.dist, 1 - exp(-dt * (q ? 7 : 1))); b.gira -= (o - b.z) / b.r; b.bote = 0.06 * abs(sin(A * 8)); b.x = mez(b.x, s.x * 0.35, 1 - exp(-dt)); if (A > h.ruido) { h.ruido = A + 0.36; son.rueda(lim((14 - (b.z - s.z)) / 12)); } }
    for (const p of s.parts) { p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; } s.parts = s.parts.filter((p) => p.t < p.vida);
    const t = A - s.tiembla, k = QUIETO ? 0 : max(0, 1 - t / 0.9) ** 2 * 0.16 + 0.012 * (h.rueda || q ? 1 : 0); s.camara = { x: s.x * 0.45 + k * sin(A * 47), y: h.camY + k * sin(A * 39), z: s.z - h.cam, p: (h.camY - 1.05) * 0.075 - (HH > W ? 0.06 : 0) }; return true;
  };
  destapa(); $('salta').hidden = true;
  // 🎬 Penumbra empuja la bola
  await escena(v, async (e) => {
    const pe = { t: 'adorno', id: 'pen-senala', x: 1.75, y: 0, z: DESDE + 3.6, h: 2.4, emis: 0.25 }; s.cosas.push(pe); b.z = DESDE + 8; b.polvo = 0; son.trueno(); s.rayo = s.A; await e.espera(0.6); await e.di('pen-corre'); s.tiembla = s.A; son.temblor(); b.polvo = 1; h.rueda = 1; s.susto = s.A; e.va(b, { z: DESDE + 6.6, gira: b.gira - 0.8 }, 1.5).catch(() => {}); await e.espera(0.7); await e.espera(0.8); son.fuu(); for (let i = 0; i < 14; i++) parte({ x: 1.75 + random() - 0.5, y: 0.4 + random() * 2, z: DESDE + 3.5, vx: random() - 0.5, vy: 0.5, vida: 1, tam: 0.7, tex: 'punto', c: [0.4, 0.3, 0.55] }); pe.al = 0;
  }); if (!sigue(v)) return; s.cosas = s.cosas.filter((o) => o.id !== 'pen-senala'); b.polvo = 1; h.rueda = 1; b.z = DESDE + 6.6; h.quieta = false; h.dist = 7; s.fase = 'huye'; s.quiso = 0; manda('bo1');
  while (true) {
    await hasta(() => s.z < HASTA || (h.plana && s.A > h.plana + 0.9), v); if (!sigue(v)) return; if (s.z < HASTA) break;
    await di('bo3'); await hasta(() => s.A > h.plana + 2.6, v); if (!sigue(v)) return; await tapa(); if (!sigue(v)) return; s.z = min(DESDE, h.guarda + 6); for (const o of s.cosas) { if (o.t === 'estorbo') o.dado = 0; } s.cosas = s.cosas.filter((o) => o.t !== 'estorbo' || o.z < s.z - 12 || o.z > s.z + 1); h.dist = 8; b.z = s.z + 8; h.plana = 0; if (s.z > gr.z) gr.va = 0; s.vel = 0; h.v = max(N.v * 0.66, h.v * 0.86); s.quiso = s.x = 0; $('velo').classList.remove('va');
  }
  s.fase = 'cine'; mision = null; suma(10); await tapa();
}
/** Los dibujos de ella de frente (solo hacen falta en el final). */
async function preparaElla() { await Promise.all(Object.entries(DATOS.img).filter(([n]) => /^ella-(corre|vuela|mareada)/.test(n) && !T[n]).map(async ([n, u]) => { const i = new Image(); i.src = suImagen(n, u); await i.decode(); textura(n, i); })); }

// --- 🎬 El tobogán y el bosque
const OJOS_BOSQUE = [[655, 372], [790, 345], [742, 402], [570, 372], [868, 330], [640, 330], [820, 420], [205, 420], [700, 355], [905, 400]];
const cineLamina = (lamina, dibuja, o = {}) => ({ ...cine(), lamina, dibuja, al: 1, ...o });
async function actoTobogan(v) {
  let saltada = false;
  if (!await monta(v, /^(raton-gorra|agujero|bola|polvo|ella-)/, { z: 101, acto: 'tobogan', tinta: [0.08, 0.075, 0.09] })) return; await preparaElla(); if (!sigue(v)) return;
  s.fondo = () => {}; s.pt = { total: 0, velas: [] }; s.clara = 0.7; s.marco = { ancho: 3.1, alto: 2.6, y: 2.5, p: 0.2 }; const r = { t: 'adorno', id: 'raton-gorra', x: 3.9, y: 0, z: PARED - 0.9, h: 1.25, esp: 1, emis: 0.2, sombra: 0.5 }, ag = { t: 'adorno2', x: 0, z: PARED - 1.7, h: 0.01 }; s.cosas.push(r, ag); s.sola = true; s.tope = PARED - 1.7; destapa(); $('salta').hidden = true;
  await escena(v, async (e) => {
    await e.espera(1.9); s.sola = false; s.susto = s.A; await e.di('bo5'); for (let i = 0; i < 3; i++) { son.rueda(0.3 + i * 0.3); s.tiembla = s.A - 0.5; await e.espera(0.35); }
    son.brinco(); r.bota = 6; await e.va(r, { x: 1.75 }, 0.7); r.bota = 0; await e.di('ra-agarra'); son.clonc(); son.crujido(); await e.va(ag, { h: 2 }, 0.45);
    s.sinElla = true; const ca = { t: 'adorno', id: E ? 'ella-salta' : 'cuerpo', x: 0, y: 0.1, z: PARED - 1.72, h: 1.4, emis: 0.3, lejos: 0 }; s.cosas.push(ca); son.salta(); await e.va(ca, { y: 0.7 }, 0.3); son.caida(); e.di('ra-rie').catch(() => {}); await e.va(ca, { y: -1.7, h: 0.9 }, 0.55); s.cosas = s.cosas.filter((o) => o !== ca); await e.va(ag, { h: 0.01 }, 0.3);
    const b = { t: 'bola', x: 0, z: PARED - 5, r: 1.9, gira: 0 }; s.cosas.push(b); son.rueda(1); await e.va(b, { z: PARED - 1.6, gira: -1.8 }, 0.6, true); s.tiembla = s.A; son.temblor(); son.portazo(); chispas(0, 2, PARED - 1.8, 30, { tex: 'punto', c: [0.75, 0.7, 0.62], tam: 0.3 }); await e.di('pen-escapa'); await e.espera(0.3); await e.di('pen-esconde'); await e.espera(0.4);
  }); if (!sigue(v)) return; await tapa();
  if (await bajaTobogan(v)) saltada = true; if (!sigue(v)) return; if (!await monta(v, /^(bosque|cielo|ella-)/, { acto: 'bosque', fase: 'cine', vacio: false, cine: cineLamina('bosque', () => {}, { al: 0 }) })) return;
  $('mandos').hidden = true; document.body.classList.add('cine'); $('pasa').hidden = false; let pasa = saltada; $('pasa').onclick = () => { pasa = true; hablando?.(); }; $('velo').className = ''; const ya = (t) => { const fin = s.A + t; return hasta(() => pasa || s.A >= fin, v); };
  // sale volando delante de la luna y cae en las hojas
  const bo = s.cine = cineLamina('bosque', (f) => {
    const { A } = s; for (const [i, [x, y]] of OJOS_BOSQUE.entries()) { const k = lim(f.nojos - i); if (k > 0) ojitos((l) => { const g = (A + i * 0.7) % 3.4 > 3.25 ? 0.1 : 1; trozo('punto', x + l, y, 15 * g, { w: 13, py: 0.5, al: k, emis: 1, tin: [1, 0.88, 0.3] }); trozo('punto', x + l, y, 6 * g, { w: 5, py: 0.5, al: k, tin: [0, 0, 0.03] }); }, 1, 6.5); }
    if (f.eh > 1) trozo(f.cara, f.ex, f.ey, f.eh, { rot: f.erot, py: f.cara === 'ella-vuela' ? 0.5 : 0, emis: 1 }); if (quien() && f.cara === 'ella-sorpresa') { const [n, h] = ANIMALES[quien()].mira; trozo('punto', f.ex - 78, f.ey - 30, 130, { py: 0.5, emis: 1, al: 0.4, tin: [0.6, 0.75, 1] }); trozo(n, f.ex - 78, f.ey + 4, h, { emis: 1, rot: 0.02 * sin(A * 2) }); } for (const h of f.humo) { const q = h.t / h.vida; trozo('chispa', h.x, h.y + 60 * q * q, h.tam, { py: 0.5, al: 1 - q, tin: h.c, emis: 1, rot: h.x + q * 6 }); }
  }, { x: 330, y: 300, z: 2.3, nojos: 0, cara: E ? 'ella-vuela' : 'cuerpo', ex: 312, ey: 275, eh: 0, erot: 0, al: 0 }); lleva2({ al: 1 }, 0.4);
  if (!pasa) { await ya(0.7); son.salta(); son.tobogan(); bo.eh = 34; lleva2({ x: 640, y: 210, z: 1.7 }, 1.5); await Promise.race([lleva2({ ex: 640, ey: 165, eh: 96, erot: 0.3 }, 1.3), ya(1.3)]); son.brillo(); await Promise.race([lleva2({ ex: 705, ey: 140, eh: 104, erot: -0.1 }, 2.3, true), ya(2.3)]); lleva2({ x: 610, y: 420, z: 1.5 }, 0.9); await Promise.race([lleva2({ ex: 600, ey: 470, eh: 92, erot: 5.9 }, 0.75), ya(0.75)]); }
  if (!sigue(v)) return; son.plof(); bo.eh = 0; for (let i = 0; i < 46; i++) bo.humo.push({ x: 600 + (random() - 0.5) * 130, y: 470 - random() * 30, vx: (random() - 0.5) * 150, vy: -30 - random() * 120, t: 0, vida: 0.8 + random() * 0.9, tam: 9 + random() * 12, c: [[0.85, 0.42, 0.15], [0.7, 0.3, 0.12], [0.9, 0.6, 0.25]][i % 3] });
  Object.assign(bo, { x: 610, y: 420, z: 1.5 }); await ya(1.1); if (!sigue(v)) return; Object.assign(bo, { cara: E ? 'ella-mareada' : 'cuerpo', ex: 600, ey: 482, erot: 0 }); son.brinco(); lleva2({ eh: 104 }, 0.3); await ya(1.6); if (!sigue(v)) return; await cielo(v); if (!sigue(v)) return; document.body.classList.add('cine'); $('velo').className = ''; bo.cara = E ? 'ella-sorpresa' : 'cuerpo'; await ya(0.8); lleva2({ z: 1.05, y: 330, x: 640 }, 5); for (let i = 1; i <= OJOS_BOSQUE.length; i += i < 3 ? 1 : 2) { if (pasa) break; son.ojos(); lleva2({ nojos: i }, 0.25); await ya(i < 3 ? 1.1 : 0.45); } bo.nojos = OJOS_BOSQUE.length; pasa = false; await di('fi1'); await ya(1.4); if (!sigue(v)) return; await tapa(); document.body.classList.remove('cine'); $('pasa').hidden = true; s.cine = null; s.vacio = true;
}
PINTA.adorno2 = (o) => pinta('agujero', o.x, 0, o.z, o.h, { w: o.h, py: 0.5, plano: true, emis: 0.2 });
const ACTOS = [actoPuerta, actoGaleria, actoSombras, actoTunel, actoFalta, actoFantasmas, actoLetra, actoArmadura, actoBaile, actoBola, actoTobogan];
