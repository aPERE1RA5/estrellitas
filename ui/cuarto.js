// Su cuarto: aquí vive todo lo que se ha comprado (pedido por la familia: se desanimaba al ver gastadas sus estrellas).
//
// El armario con sus vestidos (tocar uno se lo pone), sus mascotas en sus camitas (tocar una abre «cuidar», ui/cuidar.js), los compañeros
// flotando, su última foto en la pared y una ventana con un cielo que tiene UNA estrella por cada una que ha ganado: comprar no quita ninguna.
// Los muebles son dibujos de la app; si la familia sube `cuarto-armario`, `cuarto-cama`, `cuarto-marco` o `fondo-cuarto`, se ven los suyos.
import { el, boton, animar } from './dom.js';
import { CATALOGO, imagenesDelAvatarPuesto, imagenesDeOpcion } from '../core/avatar.js';
import { asegurarYo, asegurarMiniaturas, asegurarFotosSuyas, clavesFotos, urlImagen, urlYo, COSAS_CUARTO } from '../core/imagenes.js';
import { estrellas, estrellasGanadas, desbloqueados, avatarGuardado, guardarAvatar } from '../core/tienda.js';
import { MASCOTAS, FRASES_CUARTO, estrenarBarras, CUIDADOS, corazones } from '../core/cuidar.js';
import { quePide } from '../core/barras.js';
import { dibujarAvatar, miniaturaDeCapa } from './yo.js';
import { confeti } from './efectos.js';
import { sonar } from '../core/sonidos.js';
import { decir, callar } from '../core/audio.js';

/** Un mueble: la imagen de la familia o, si no la hay, lo que dibuja la app. */
export const mueble = (cosa, reserva) => (urlYo(`cuarto-${cosa}`) ? el('img.mueble-img', { src: urlYo(`cuarto-${cosa}`), alt: '', draggable: 'false' }) : reserva());
export const asegurarMuebles = () => asegurarYo(COSAS_CUARTO.map(([c]) => `cuarto-${c}`));

/** El cielo de la ventana: una estrella por cada una que ha ganado, siempre en el mismo sitio (hasta 900; más no caben). */
function pintarCielo(lienzo, n) {
  const g = lienzo.getContext('2d');
  const { width: w, height: h } = lienzo;
  const noche = g.createLinearGradient(0, 0, 0, h);
  noche.addColorStop(0, '#2b2a6b');
  noche.addColorStop(1, '#7a6bc4');
  g.fillStyle = noche;
  g.fillRect(0, 0, w, h);
  const total = Math.min(n, 900);
  const k = total < 60 ? 1.5 : total < 250 ? 1.1 : 0.8;
  for (let i = 0; i < total; i++) {
    const suerte = (s) => { const v = Math.sin((i + 1) * s) * 43758.5453; return v - Math.floor(v); }; // siempre la misma para cada estrella
    const x = suerte(12.9898) * w;
    const y = suerte(78.233) * h;
    const r = (2.6 + suerte(3.77) * 4) * k;
    g.fillStyle = i % 4 ? '#ffe27a' : '#fff6cf';
    g.beginPath();
    for (let j = 0; j < 10; j++) {
      const a = (j * Math.PI) / 5 - Math.PI / 2;
      const q = j % 2 ? r * 0.48 : r;
      g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q);
    }
    g.fill();
  }
}

export async function pantallaCuarto(raiz, { volver, abrirTienda, abrirCuidar, abrirEstudio, abrirFotos }) {
  let avatar = await avatarGuardado();
  const [tengo, saldo, ganadas] = await Promise.all([desbloqueados(), estrellas(), estrellasGanadas(), asegurarMuebles(), asegurarFotosSuyas()]);
  const mios = (capa) => CATALOGO[capa].opciones.filter((o) => tengo.has(o.id) && (capa === 'look' || o.archivo));
  const [looks, mascotas, companias] = [mios('look'), mios('mascota'), mios('compania')];
  const cuidados = await estrenarBarras(mascotas.map((o) => o.valor));
  await Promise.all([asegurarYo(imagenesDelAvatarPuesto(avatar)),
    asegurarMiniaturas([...looks.map((o) => imagenesDeOpcion('look', o.id)[0]), ...[...mascotas, ...companias].map((o) => o.archivo)])]);

  const ella = el('button.cuarto-ella', { type: 'button', 'aria-label': 'Yo' });
  const pintarElla = (pose = 'pie') => { ella.innerHTML = dibujarAvatar(avatar, { pose, acompanantes: false }); };
  pintarElla();
  ella.addEventListener('click', () => {
    sonar('estrella');
    pintarElla('celebra');
    animar(ella, 'salta');
    setTimeout(() => pintarElla(), 1400);
  });

  const guardar = (cambio) => { avatar = { ...avatar, ...cambio }; return guardarAvatar(avatar).catch((e) => console.error(e)); };
  /** El valor de lo comprado, en dorado: sus estrellas están ahí. */
  const valor = (o) => (o.precio ? el('span.precio.brilla', { 'aria-hidden': 'true' }, `🌟${o.precio}`) : null);
  const dibujo = (capa, o) => {
    const u = miniaturaDeCapa(capa, o.id);
    return u ? el('img', { src: u, alt: '', draggable: 'false' }) : el('span.icono-opcion', {}, o.icono);
  };

  const armario = el('div.cuarto-armario', { 'aria-label': 'Armario' }, el('div.perchero', ...looks.map((o) => {
    const b = boton(dibujo('look', o), async () => {
      armario.querySelectorAll('.puesto').forEach((x) => x.classList.remove('puesto'));
      b.classList.add('puesto');
      await guardar({ look: o.id });
      await asegurarYo(imagenesDelAvatarPuesto(avatar));
      sonar('pop');
      pintarElla('celebra');
      animar(ella, 'salta');
      confeti(ella, { cantidad: 10, emojis: ['✨', '⭐'] });
      setTimeout(() => pintarElla(), 1400);
    }, { clase: `percha${avatar.look === o.id ? ' puesto' : ''}`, etiqueta: o.nombre });
    b.dataset.look = o.id;
    const v = valor(o);
    if (v) b.append(v);
    return b;
  })));
  if (urlYo('cuarto-armario')) armario.style.setProperty('--armario', `url("${urlYo('cuarto-armario')}")`);

  const cielo = el('canvas', { width: 420, height: 280 });
  pintarCielo(cielo, ganadas);
  const ventana = boton([cielo, ...[[22, 30], [64, 22], [44, 62], [82, 58]].map(([x, y], i) => el('i.parpadeo', { 'aria-hidden': 'true', style: { left: `${x}%`, top: `${y}%`, '--k': i } })),
    el('span.cuantas', {}, '🌟 ', el('b', {}, String(ganadas)))], () => {
    sonar('estrella');
    confeti(ventana, { cantidad: 14, emojis: ['⭐', '🌟', '✨'] });
    decir(FRASES_CUARTO.cielo);
  }, { clase: 'cuarto-ventana', etiqueta: 'Mis estrellas' });
  ventana.dataset.ganadas = ganadas; // lo usa la prueba automática

  const ultima = clavesFotos()[0];
  const marco = boton([ultima ? el('img', { src: urlImagen(ultima), alt: '' }) : el('span.icono-opcion', {}, '📷')], () => {
    sonar('toque');
    if (ultima) abrirFotos(); else { decir(FRASES_CUARTO.sinFoto); abrirEstudio(); }
  }, { clase: `cuarto-marco${ultima ? ' con-foto' : ''}`, etiqueta: 'Mis fotos' });

  const camitas = el('div.cuarto-camitas', { 'data-cuantas': mascotas.length }, ...mascotas.map((o) => {
    const c = cuidados[o.valor] || {};
    const pide = quePide(c);
    const b = boton([mueble('cama', () => el('span.camita')), dibujo('mascota', o),
      pide ? el('span.globo-pide', { 'aria-hidden': 'true', 'data-pide': pide }, CUIDADOS.find((x) => x.id === pide).icono) : null,
      c.lazo ? el('span.lazo', { style: { left: `${MASCOTAS[o.valor].lazo[0]}%`, top: `${MASCOTAS[o.valor].lazo[1]}%` } }, c.lazo) : null,
      corazones(c) ? el('span.corazones', {}, '❤️ ', String(corazones(c))) : null], async () => {
      sonar(MASCOTAS[o.valor].voz || 'pop');
      animar(b, 'brinca');
      if (avatar.mascota !== o.id) await guardar({ mascota: o.id }); // la que toca es la que va con ella
      abrirCuidar(o.valor);
    }, { clase: `cuarto-mascota${avatar.mascota === o.id ? ' puesto' : ''}`, etiqueta: o.nombre });
    b.dataset.mascota = o.valor;
    return b;
  }));
  if (!mascotas.length) {
    camitas.append(boton([mueble('cama', () => el('span.camita'))], () => { sonar('toque'); decir(FRASES_CUARTO.sinMascota); abrirTienda('mascota'); }, { clase: 'cuarto-mascota vacia', etiqueta: 'La camita' }));
  }

  const aire = el('div.cuarto-aire', ...companias.map((o, i) => {
    const b = boton(dibujo('compania', o), async () => {
      const puesto = avatar.compania === o.id;
      await guardar({ compania: puesto ? 'compa-ninguno' : o.id });
      aire.querySelectorAll('.puesto').forEach((x) => x.classList.remove('puesto'));
      if (!puesto) b.classList.add('puesto');
      sonar('pop');
      animar(b, 'brinca');
    }, { clase: `cuarto-compa${avatar.compania === o.id ? ' puesto' : ''}`, etiqueta: o.nombre });
    b.style.setProperty('--i', i);
    return b;
  }));

  const fondo = urlYo('fondo-cuarto');
  raiz.replaceChildren(el('div.pantalla.cuarto',
    el('header.barra',
      boton('🏠', () => { callar(); volver(); }, { clase: 'redondo', etiqueta: 'Inicio' }),
      el('div.derecha',
        boton(mueble('camara', () => '📸'), () => { sonar('toque'); abrirEstudio(); }, { clase: 'redondo', etiqueta: 'Hacer una foto' }),
        boton('🛍️', () => { sonar('toque'); abrirTienda(); }, { clase: 'redondo', etiqueta: 'Mi avatar' }),
        el('span.contador-estrellas', {}, '⭐ ', el('b', {}, String(saldo))))),
    el(`main.cuarto-escena${fondo ? '.con-fondo' : ''}`, fondo ? { style: { backgroundImage: `url("${fondo}")` } } : {},
      el('span.alfombra', { 'aria-hidden': 'true' }), ventana, marco, armario, aire, camitas, ella)));
  decir(FRASES_CUARTO.hola);
}
