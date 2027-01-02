// Su estudio de fotos: elige el sitio, el vestido, la postura, la mascota, el compañero y pegatinas; los coloca con el dedo y hace la foto.
// Solo sale lo que es suyo (lo comprado y las pegatinas ganadas). La foto se guarda en la tablet (`foto/…`) y se ve en «Mis fotos» del álbum.
import { el, boton, animar, esperar } from './dom.js';
import { CATALOGO, imagenesDeOpcion } from '../core/avatar.js';
import { asegurarYo, asegurarMiniaturas, asegurarPegatinas, asegurarFondos, nuevaFoto, urlYo, urlFondo, urlIcono, urlPremio, IDS_FONDOS } from '../core/imagenes.js';
import { desbloqueados, avatarGuardado } from '../core/tienda.js';
import { coleccion, TODAS } from '../core/coleccion.js';
import { FRASES_CUARTO as F } from '../core/cuidar.js';
import { urlDeLook, urlDeReserva, miniaturaDeCapa, imagenDeCapa } from './yo.js';
import { urlIlustracion } from './ilustraciones.js';
import { avisarFalloGuardado } from './guardado.js';
import { esPalma } from './lapiz.js';
import { confeti, hayEfectos } from './efectos.js';
import { sonar } from '../core/sonidos.js';
import { decir, callar } from '../core/audio.js';

const ANCHO = 1200;
const ALTO = 800;
const TOPE_PEGATINAS = 14;

/** Sitios que dibuja la app (los hay aunque la familia no haya subido fondos): cielo, suelo y unos dibujos. */
const SITIOS = [
  { id: 'prado', icono: '🌼', cielo: ['#a8dcff', '#e9f8ff'], suelo: '#a5d977', cosas: [['☀️', 88, 14, 15], ['☁️', 20, 16, 17], ['☁️', 58, 10, 12], ['🌳', 12, 54, 26], ['🌼', 30, 86, 8], ['🌷', 72, 84, 9], ['🌼', 90, 90, 8]] },
  { id: 'playa', icono: '🏖️', cielo: ['#7fd3f7', '#d8f5ff'], mar: '#3fb4d8', suelo: '#fbe3ab', cosas: [['☀️', 12, 15, 15], ['⛵', 74, 48, 13], ['🌴', 92, 58, 26], ['🐚', 22, 90, 8], ['⭐', 64, 92, 7]] },
  { id: 'noche', icono: '🌙', cielo: ['#25235e', '#7669c4'], suelo: '#4a4285', cosas: [['🌙', 84, 17, 15], ['⭐', 14, 16, 7], ['⭐', 34, 28, 5], ['⭐', 52, 11, 6], ['⭐', 68, 32, 5], ['⭐', 92, 42, 5]] },
  { id: 'fiesta', icono: '🎉', cielo: ['#ffd3ea', '#fff1d6'], suelo: '#e8b8f0', cosas: [['🎈', 9, 24, 14], ['🎈', 92, 20, 14], ['🎉', 20, 84, 11], ['🎂', 86, 80, 16], ['🌈', 50, 18, 24]] },
];

const cargada = (src) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

/** Pinta el sitio en el lienzo (el mismo para verlo y para la foto). */
async function pintarSitio(g, sitio) {
  if (sitio.fondo) {
    const im = await cargada(sitio.fondo);
    if (!im) return;
    const k = Math.max(ANCHO / im.width, ALTO / im.height);
    g.drawImage(im, (ANCHO - im.width * k) / 2, (ALTO - im.height * k) / 2, im.width * k, im.height * k);
    return;
  }
  const dibujos = await Promise.all(sitio.cosas.map(([e]) => cargada(urlIlustracion(e) || '')));
  const c = g.createLinearGradient(0, 0, 0, ALTO * 0.7);
  c.addColorStop(0, sitio.cielo[0]);
  c.addColorStop(1, sitio.cielo[1]);
  g.fillStyle = c;
  g.fillRect(0, 0, ANCHO, ALTO);
  if (sitio.mar) { g.fillStyle = sitio.mar; g.fillRect(0, ALTO * 0.5, ANCHO, ALTO * 0.3); }
  g.fillStyle = sitio.suelo;
  g.beginPath();
  g.moveTo(0, ALTO * 0.7);
  g.quadraticCurveTo(ANCHO * 0.5, ALTO * 0.58, ANCHO, ALTO * 0.72);
  g.lineTo(ANCHO, ALTO);
  g.lineTo(0, ALTO);
  g.fill();
  sitio.cosas.forEach(([, x, y, t], i) => { const a = (t / 100) * ANCHO; if (dibujos[i]) g.drawImage(dibujos[i], (x / 100) * ANCHO - a / 2, (y / 100) * ALTO - a / 2, a, a); });
}

export async function pantallaEstudio(raiz, { volver, abrirFotos }) {
  const [tengo, avatar, col] = await Promise.all([desbloqueados(), avatarGuardado(), coleccion(), asegurarFondos(IDS_FONDOS), asegurarPegatinas()]);
  const mios = (capa) => CATALOGO[capa].opciones.filter((o) => tengo.has(o.id) && (capa === 'look' || o.archivo));
  await asegurarMiniaturas([...mios('look').map((o) => imagenesDeOpcion('look', o.id)[0]), ...[...mios('mascota'), ...mios('compania')].map((o) => o.archivo)]);
  const sitios = [...SITIOS, ...IDS_FONDOS.filter((id) => !['fin', 'repaso', 'dormir'].includes(id) && urlFondo(id)).map((id) => ({ id, fondo: urlFondo(id) }))];
  const pegatinas = TODAS.filter((x) => col.pegatinas.includes(x.id));

  let sitio = sitios[0];
  let look = CATALOGO.look.opciones.find((o) => o.id === avatar.look);
  let pose = 'pie';
  let elegida = null; // la pieza con sus botones

  const lienzo = el('canvas.foto-sitio', { width: ANCHO, height: ALTO });
  const marco = el('div.foto-marco', lienzo);
  const g = lienzo.getContext('2d');
  let turno = 0;
  async function ponSitio(s) {
    sitio = s;
    const mio = ++turno;
    const c = el('canvas', { width: ANCHO, height: ALTO });
    await pintarSitio(c.getContext('2d'), s);
    if (mio === turno) g.drawImage(c, 0, 0); // si ya ha elegido otro, este no se pinta
    marco.dataset.sitio = s.id;
  }

  // --- Piezas: { nodo, x, y (centro, %), t (ancho, % del ancho), tipo }
  const piezas = [];
  const colocar = (z) => Object.assign(z.nodo.style, { left: `${z.x}%`, top: `${z.y}%`, width: `${z.t}%`, scale: z.gira ? '-1 1' : '' });
  const marcar = (z) => { elegida = z; piezas.forEach((o) => o.nodo.classList.toggle('elegida', o === z)); mandos.hidden = !z; };
  function pieza(tipo, src, { x, y, t }) {
    const nodo = el('img.pieza-foto', { src, alt: '', draggable: 'false', 'data-tipo': tipo });
    const z = { tipo, nodo, x, y, t, gira: false };
    piezas.push(z);
    marco.append(nodo);
    colocar(z);
    nodo.addEventListener('pointerdown', (ev) => {
      if (esPalma(ev)) return;
      ev.preventDefault();
      try { nodo.setPointerCapture(ev.pointerId); } catch { /* ya se levantó */ }
      marcar(z);
      const r = marco.getBoundingClientRect();
      const [dx, dy] = [ev.clientX - (z.x / 100) * r.width, ev.clientY - (z.y / 100) * r.height];
      const mueve = (e) => {
        z.x = Math.max(0, Math.min(100, ((e.clientX - dx) / r.width) * 100));
        z.y = Math.max(0, Math.min(100, ((e.clientY - dy) / r.height) * 100));
        colocar(z);
      };
      const suelta = () => { nodo.removeEventListener('pointermove', mueve); nodo.removeEventListener('pointerup', suelta); nodo.removeEventListener('pointercancel', suelta); };
      nodo.addEventListener('pointermove', mueve);
      nodo.addEventListener('pointerup', suelta);
      nodo.addEventListener('pointercancel', suelta);
    });
    return z;
  }
  const quitar = (z) => { piezas.splice(piezas.indexOf(z), 1); z.nodo.remove(); if (elegida === z) marcar(null); };
  const deTipo = (tipo) => piezas.find((z) => z.tipo === tipo);
  /** La mascota o el compañero: uno de cada; tocar el que ya está lo quita. */
  async function ponCapa(capa, o, sitioInicial) {
    const antes = deTipo(capa);
    if (antes?.id === o.id) return quitar(antes);
    await asegurarYo([o.archivo]);
    const src = imagenDeCapa(capa, o.id) || urlIlustracion(o.icono);
    if (!src) return;
    if (antes) { antes.nodo.src = src; antes.id = o.id; return marcar(antes); }
    const z = pieza(capa, src, sitioInicial);
    z.id = o.id;
    marcar(z);
  }

  const tocarMando = (f) => () => { if (!elegida) return; sonar('toque'); f(elegida); };
  const mandos = el('div.foto-mandos', { hidden: true },
    boton('➖', tocarMando((z) => { z.t = Math.max(7, z.t * 0.85); colocar(z); }), { clase: 'redondo', etiqueta: 'Más pequeño' }),
    boton('➕', tocarMando((z) => { z.t = Math.min(85, z.t * 1.18); colocar(z); }), { clase: 'redondo', etiqueta: 'Más grande' }),
    boton('🔄', tocarMando((z) => { z.gira = !z.gira; colocar(z); }), { clase: 'redondo', etiqueta: 'Dar la vuelta' }),
    boton('🗑️', tocarMando((z) => quitar(z)), { clase: 'redondo', etiqueta: 'Quitar' }));
  lienzo.addEventListener('pointerdown', () => marcar(null));

  await asegurarYo(imagenesDeOpcion('look', look.id));
  const srcElla = () => urlDeLook(look, pose) || urlDeReserva(look);
  const ponElla = async () => {
    await asegurarYo(imagenesDeOpcion('look', look.id));
    const z = deTipo('ella');
    if (z) z.nodo.src = srcElla(); else marcar(pieza('ella', srcElla(), { x: 42, y: 58, t: 50 }));
  };
  await ponElla();
  marcar(null);
  for (const [capa, donde] of [['mascota', { x: 72, y: 76, t: 20 }], ['compania', { x: 20, y: 26, t: 17 }]]) {
    const o = CATALOGO[capa].opciones.find((x) => x.id === avatar[capa]);
    if (o?.archivo) await ponCapa(capa, o, donde);
  }
  marcar(null);

  // --- Lo que se elige, por apartados
  const estante = el('div.estante-foto');
  const ficha = (contenido, etiqueta, alTocar, dato) => { const b = boton(contenido, async () => { sonar('pop'); await alTocar(); pintarEstante(); }, { clase: 'ficha-foto', etiqueta }); b.dataset.cosa = dato; return b; };
  const img = (src) => el('img', { src, alt: '', draggable: 'false' });
  const de = (capa, o) => { const u = miniaturaDeCapa(capa, o.id); return u ? img(u) : o.icono; };
  const APARTADOS = [
    { id: 'sitio', icono: '🖼️', nombre: 'El sitio', fichas: () => sitios.map((s) => ficha(s.fondo ? img(s.fondo) : s.icono, 'Sitio', () => ponSitio(s), s.id)), puesta: () => sitio.id },
    { id: 'look', icono: '👗', nombre: 'La ropa', fichas: () => mios('look').map((o) => ficha(de('look', o), o.nombre, () => { look = o; return ponElla(); }, o.id)), puesta: () => look.id },
    { id: 'pose', icono: '🙌', nombre: 'La postura', fichas: () => ['pie', 'celebra', ...(look.valor === 'base' ? ['saluda', 'tobogan'].filter((p) => urlYo(p)) : [])].map((p) => ficha(img(urlDeLook(look, p) || urlDeReserva(look)), 'Postura', () => { pose = p; return ponElla(); }, p)), puesta: () => pose },
    { id: 'mascota', icono: '🐾', nombre: 'La mascota', fichas: () => mios('mascota').map((o) => ficha(de('mascota', o), o.nombre, () => ponCapa('mascota', o, { x: 72, y: 76, t: 20 }), o.id)), puesta: () => deTipo('mascota')?.id },
    { id: 'compania', icono: '🦋', nombre: 'El compañero', fichas: () => mios('compania').map((o) => ficha(de('compania', o), o.nombre, () => ponCapa('compania', o, { x: 20, y: 26, t: 17 }), o.id)), puesta: () => deTipo('compania')?.id },
    { id: 'pegatina', icono: '⭐', nombre: 'Las pegatinas', fichas: () => pegatinas.map((x) => ficha(urlIcono(`peg-${x.id}`) ? img(urlIcono(`peg-${x.id}`)) : x.emoji, x.nombre, async () => {
      const puestas = piezas.filter((z) => z.tipo === 'pegatina');
      if (puestas.length >= TOPE_PEGATINAS) quitar(puestas[0]);
      await asegurarYo([`peg-${x.id}`]);
      const src = urlPremio(`peg-${x.id}`) || urlIlustracion(x.emoji);
      if (src) marcar(pieza('pegatina', src, { x: 25 + Math.random() * 50, y: 20 + Math.random() * 30, t: 13 }));
    }, x.id)), puesta: () => null },
  ];
  const disponibles = APARTADOS.filter((a) => a.fichas().length);
  let actual = disponibles[0];
  const pestanas = el('nav.pestanas.pestanas-foto', ...disponibles.map((a) => {
    const b = boton(a.icono, () => { sonar('toque'); actual = a; pintarEstante(); estante.scrollLeft = 0; }, { clase: 'pestana', etiqueta: a.nombre });
    b.dataset.apartado = a.id;
    return b;
  }));
  function pintarEstante() {
    const [sx, sy] = [estante.scrollLeft, estante.scrollTop];
    estante.replaceChildren(...actual.fichas());
    estante.querySelectorAll('.ficha-foto').forEach((f) => f.classList.toggle('puesto', f.dataset.cosa === actual.puesta()));
    pestanas.querySelectorAll('.pestana').forEach((b) => b.classList.toggle('activa', b.dataset.apartado === actual.id));
    [estante.scrollLeft, estante.scrollTop] = [sx, sy];
  }

  let haciendo = false;
  async function foto() {
    if (haciendo) return;
    haciendo = true;
    marcar(null);
    decir(F.foto);
    await esperar(700);
    sonar('camara');
    if (hayEfectos()) animar(marco, 'clic'); // un velo blanco suave, nunca un destello de golpe
    const c = el('canvas', { width: ANCHO, height: ALTO });
    const k = c.getContext('2d');
    await pintarSitio(k, sitio);
    for (const z of piezas) {
      const im = z.nodo;
      await im.decode?.().catch(() => {});
      const w = (z.t / 100) * ANCHO;
      const h = w * (im.naturalHeight && im.naturalWidth ? im.naturalHeight / im.naturalWidth : 1);
      k.save();
      k.translate((z.x / 100) * ANCHO, (z.y / 100) * ALTO);
      if (z.gira) k.scale(-1, 1);
      k.drawImage(im, -w / 2, -h / 2, w, h);
      k.restore();
    }
    try {
      const blob = await new Promise((ok) => c.toBlob(ok, 'image/webp', 0.88));
      await nuevaFoto(blob);
    } catch (e) {
      console.error('No se pudo guardar la foto', e);
      avisarFalloGuardado('Para los mayores: la foto no se ha podido guardar. Mira si queda espacio libre en la tablet.');
      haciendo = false;
      return decir(F.fotoNoGuardada);
    }
    sonar('acierto');
    confeti(marco, { cantidad: 20 });
    const revelada = el('div.foto-revelada', { 'data-foto': 'si' }, el('div.foto-papel', c),
      el('div.acciones', boton('📸', () => { revelada.remove(); haciendo = false; }, { clase: 'grande', etiqueta: 'Otra foto' }),
        boton('📖', () => { callar(); abrirFotos(); }, { clase: 'grande verde', etiqueta: 'Ver mis fotos' })));
    pantalla.append(revelada);
    await decir(F.fotoHecha);
  }

  const pantalla = el('div.pantalla.estudio',
    el('header.barra', boton('⬅️', () => { callar(); volver(); }, { clase: 'redondo', etiqueta: 'Volver a mi cuarto' }), pestanas,
      boton('📸', foto, { clase: 'redondo verde disparar', etiqueta: 'Hacer la foto' })),
    el('main.estudio-cuerpo', el('div.foto-zona', marco, mandos), estante));
  raiz.replaceChildren(pantalla);
  pintarEstante();
  await ponSitio(sitio);
  decir(F.estudio);
}
