// Pantalla de inicio: el MAPA DE AVENTURA.
//
// Cada asignatura es un lugar del mapa, unidos por un camino. Debajo de cada lugar, cinco estrellitas se
// encienden según los temas que domina. Los lugares que aún no ha visitado están tapados por una nube que se
// aparta al tocarla: SE ABREN AL MOMENTO (condición de la familia), salvo las pocas asignaturas que piden haber
// ganado antes el nivel 2 de los juegos de otras (`requiere`, con 🔒; la familia lo pidió y puede apagarlo en Familia). Su personaje espera junto al lugar que se SUGIERE (el siguiente sin explorar o el que menos domina),
// pero puede tocar cualquier otro. El mapa está vivo: los decorados del tema y dos bichitos hacen una gracia al tocarlos,
// Estrellita reacciona al entrar en un lugar y el progreso se ve como farolillos que se encienden (todos = dominado).
// Al principio del camino está la fuente del repaso ✨; al final, el taller (pintar y construir) y «Jugamos en familia»
// (juegos de mesa). Arriba, el álbum.
import { el, boton, esperar, svg, animar, esClaro } from './dom.js';
import { crearVisual } from './visual.js';
import { hayEfectos } from './efectos.js';
import { dibujarAvatar } from './yo.js';
import { estrellas, avatarGuardado } from '../core/tienda.js';
import { coleccion } from '../core/coleccion.js';
import { urlIcono } from '../core/imagenes.js';
import { crearMascota, alegrar, estadoMascota } from './mascota.js';
import { sonar } from '../core/sonidos.js';
import { decir } from '../core/audio.js';
import { INFO_JUEGOS } from '../games/indice.js';
import { decoradosDelMapa, visitaDelMapa, imagenesDelTema } from './temas.js';

// Objetos con personalidad: un juguete junto a la isla de los lugares más usados que hace «lo suyo» mientras se mira el mapa
// (la noria gira, el tren va y viene…). Solo adorno: no se toca (el toque va al lugar) y se apaga con las animaciones.
/** El círculo de un lugar: su isla ilustrada de la familia (isla-<id>) o, si no hay, el círculo de color con su icono. */
function isla(id, visual) {
  const url = urlIcono(`isla-${id}`);
  if (!url) return el('span.isla', visual);
  return el('span.isla.con-imagen', el('img.isla-img', { src: url, alt: '', draggable: 'false' }));
}

const BICHOS = [['🦋', 'b1'], ['🐞', 'b2']];
export const JUGUETES = {
  vocales: ['🐝', 'zumba'],
  letras: ['✏️', 'escribe'],
  numeros: ['🎡', 'gira'],
  'silabas-lectura': ['🚂', 'va-y-viene'],
  logica: ['🦉', 'cabecea'],
  calculo: ['🧮', 'late'],
};

/** Dibujos que necesita el mapa, para dejarlos listos antes de abrirlo (ver prepararDibujos en ui/ilustraciones.js). */
export function dibujosDelMapa(asignaturas) {
  const deIsla = (id, icono) => urlIcono(`isla-${id}`) || (icono?.tipo === 'emoji' ? icono.valor : null);
  return ['⭐', '📖', '👪', '☁️', '🔒',
    deIsla('repaso', { tipo: 'emoji', valor: '✨' }), ...asignaturas.map((a) => deIsla(a.id, a.icono)),
    deIsla('taller', { tipo: 'emoji', valor: '🖍️' }), deIsla('mesa', { tipo: 'emoji', valor: '🎲' }), deIsla('reino', { tipo: 'emoji', valor: '🏰' }),
    ...asignaturas.map((a) => JUGUETES[a.id]?.[0]), ...BICHOS.map(([e]) => e), ...imagenesDelTema()].filter(Boolean);
}

/** Lugar sugerido (puro): el primero sin visitar; si no, el de menor porcentaje dominado. */
export function lugarSugerido(resumenes, bloqueadas = []) {
  const libres = resumenes.map((_, i) => i).filter((i) => !bloqueadas[i]);
  if (!libres.length) return -1;
  const sinVisitar = libres.find((i) => !resumenes[i].vistos);
  if (sinVisitar != null) return sinVisitar;
  return libres.reduce((mejor, i) => (resumenes[i].porcentaje < resumenes[mejor].porcentaje ? i : mejor), libres[0]);
}

/** Posiciones (en %) de n lugares en zigzag a lo largo del mapa (en horizontal, de izquierda a derecha;
 *  en vertical, de arriba abajo). Puro. */
export function posicionesMapa(n, horizontal) {
  return Array.from({ length: n }, (_, i) => {
    const avance = n > 1 ? 9 + (i * 82) / (n - 1) : 50;
    const lado = i % 2 ? 71 : 29;
    return horizontal ? [avance, lado] : [lado, avance];
  });
}

/** Camino suave (Catmull-Rom → Bézier) que pasa por los puntos. */
function caminoSuave(p) {
  if (p.length < 2) return '';
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[i - 1] || p[i], p[i], p[i + 1], p[i + 2] || p[i + 1]];
    const c1 = [b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6];
    const c2 = [c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return d;
}


export async function pantallaInicio(raiz, {
  asignaturas, resumenes = [], bloqueadas = [], abrirAsignatura, abrirRepaso, abrirAvatar, abrirFamilia, abrirAlbum, abrirTaller, abrirMesa, abrirReino, copiaPendiente = false,
  precargar = () => {},
}) {
  const [n, avatar, col] = await Promise.all([estrellas(), avatarGuardado(), coleccion()]);
  const sugerida = lugarSugerido(resumenes, bloqueadas);

  const lugares = [];
  const adornos = []; // lo que no se toca para jugar (juguetes, decorados, bichitos): se añade justo después de verse los lugares
  let mascota = null; // se crea más abajo; aquí solo se usa al tocar
  // Al entrar en un lugar: da un saltito y Estrellita se alegra (un instante, solo si hay animaciones).
  const entrar = (accion) => async (ev) => {
    const b = ev?.currentTarget;
    if (b) animar(b, 'pulsa-lugar');
    if (mascota) alegrar(mascota);
    if (hayEfectos()) await esperar(180);
    accion();
  };
  const repaso = boton(isla('repaso', crearVisual({ tipo: 'emoji', valor: '✨' })), entrar(abrirRepaso), {
    clase: 'lugar baldosa repaso', etiqueta: 'Repaso inteligente',
  });
  repaso.insertBefore(el('span.rotulo-lugar', 'Repaso'), null);
  lugares.push(repaso);

  asignaturas.forEach((a, i) => {
    const r = resumenes[i] || { vistos: 0, porcentaje: 0 };
    const encendidas = Math.round(r.porcentaje / 20);
    const dominado = r.porcentaje >= 100;
    const cierre = bloqueadas[i]; // { texto } si falta ganar los niveles de otra asignatura
    const nube = !r.vistos && !cierre ? el('span.nube', { 'aria-hidden': 'true' }, '☁️') : null;
    const b = boton([
      isla(a.id, crearVisual(a.icono || { tipo: 'texto', valor: a.titulo[0] })),
      el('span.rotulo-lugar', a.titulo),
      // Progreso dentro del propio mapa: una guirnalda de 5 farolillos que se encienden al dominar temas (todos = lugar dominado).
      el('span.farolillos', { 'aria-hidden': 'true' },
        ...Array.from({ length: 5 }, (_, k) => el(`span.farol${k < encendidas ? '.encendida' : ''}`, { style: { '--k': k } }))),
      nube,
      // El candado muestra con dibujos qué hay que ganar antes (sin depender de la voz ni de saber leer).
      cierre ? el('span.candado', { 'aria-hidden': 'true' }, '🔒',
        ...(cierre.iconos || []).map((ic) => el('span.falta', crearVisual(ic)))) : null,
    ], async () => {
      if (cierre) {
        // Cerrado hasta ganar los niveles de otra asignatura: se explica con voz, sin ningún aviso feo.
        sonar('toque');
        animar(b, 'ladea');
        if (mascota) estadoMascota(mascota, 'pensando', { volverA: 'idle', ms: 1600 });
        decir(cierre.texto);
        return;
      }
      precargar(a); // sus juegos se cargan mientras da el saltito (no después)
      animar(b, 'pulsa-lugar');
      if (mascota) alegrar(mascota);
      if (b.classList.contains('nublado')) {
        // La nube se aparta (nunca bloquea: se abre igual, solo es una pequeña sorpresa).
        b.classList.remove('nublado');
        b.classList.add('despejando');
        sonar('estrella');
        if (hayEfectos()) await esperar(220);
      } else if (hayEfectos()) await esperar(180);
      abrirAsignatura(a);
    }, { clase: `lugar baldosa${nube ? ' nublado' : ''}${cierre ? ' bloqueado' : ''}${dominado ? ' dominado' : ''}`, etiqueta: a.titulo });
    b.style.setProperty('--color', a.color || '#90caf9');
    if (!cierre) b.addEventListener('pointerdown', () => precargar(a), { passive: true }); // aún antes: al apoyar el dedo
    const juguete = JUGUETES[a.id];
    if (juguete) adornos.push(() => b.append(el(`span.juguete.j-${juguete[1]}`, { 'aria-hidden': 'true' }, crearVisual({ tipo: 'emoji', valor: juguete[0] }))));
    b.dataset.dominado = r.porcentaje; // lo usa la prueba automática
    if (i === sugerida) {
      b.classList.add('sugerida');
      b.append(el('span.pin-avatar', { 'aria-hidden': 'true', html: dibujarAvatar(avatar, { recorte: 'cabeza' }) }));
    }
    lugares.push(b);
  });

  const taller = boton([isla('taller', crearVisual({ tipo: 'emoji', valor: '🖍️' })), el('span.rotulo-lugar', 'Taller')], entrar(abrirTaller), {
    clase: 'lugar taller', etiqueta: 'Taller de pintar y construir',
  });
  lugares.push(taller);
  if (abrirMesa) {
    const mesa = boton([isla('mesa', crearVisual({ tipo: 'emoji', valor: '🎲' })), el('span.rotulo-lugar', 'En familia')], entrar(abrirMesa), {
      clase: 'lugar taller lugar-en-familia', etiqueta: 'Jugamos en familia',
    });
    lugares.push(mesa);
  }
  if (abrirReino) {
    lugares.push(boton([isla('reino', crearVisual({ tipo: 'emoji', valor: '🏰' })), el('span.rotulo-lugar', 'El Reino')], entrar(abrirReino), {
      clase: 'lugar taller lugar-reino-mapa', etiqueta: 'El Reino de las Estrellas Perdidas',
    }));
  }
  lugares.forEach((b, i) => b.style.setProperty('--i', i + 1));

  const camino = svg('svg', { class: 'camino-mapa', viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
  const mapa = el('main.mapa',
    camino,
    ...lugares);
  adornos.unshift(() => {
    const visita = visitaDelMapa();
    // Detrás de los lugares (van antes en el documento), como siempre.
    camino.after(...[
      ...decoradosDelMapa().map((d) => el('span.decorado', { 'aria-hidden': 'true', style: { left: `${d.x}%`, top: `${d.y}%`, '--s': d.s }, html: d.svg })),
      visita ? el('span.decorado.visita-tema', { 'aria-hidden': 'true', style: { left: `${visita.x}%`, top: `${visita.y}%`, '--s': visita.s }, html: visita.html }) : null,
      // Dos bichitos que pasean despacio por el mapa (por debajo de los lugares: nunca tapan un toque).
      ...(hayEfectos() ? BICHOS.map(([e, c]) => el(`span.bicho.${c}`, { 'aria-hidden': 'true' }, crearVisual({ tipo: 'emoji', valor: e }))) : []),
    ].filter(Boolean));
  });
  // Tocar un decorado o un bichito: hace una gracia corta, suena y Estrellita se ríe. No abre nada.
  const GRACIAS = ['gracia-brinca', 'gracia-gira', 'gracia-late'];
  mapa.addEventListener('pointerdown', (ev) => {
    const d = ev.target.closest?.('.decorado, .bicho');
    if (!d || ev.target.closest('.lugar')) return;
    const gracia = d.classList.contains('bicho') ? 'gracia-vuela' : GRACIAS[Math.floor(Math.random() * GRACIAS.length)];
    GRACIAS.concat('gracia-vuela').forEach((g) => d.classList.remove(g));
    animar(d, gracia);
    sonar('pop');
    if (mascota) alegrar(mascota);
  });

  function colocar() {
    const r = mapa.getBoundingClientRect();
    const horizontal = r.width >= r.height;
    const pos = posicionesMapa(lugares.length, horizontal);
    // Tamaño de cada lugar: que no choque con el siguiente de su fila ni con el de enfrente.
    const largoPx = horizontal ? r.width : r.height;
    const anchoPx = horizontal ? r.height : r.width;
    const paso = (largoPx * 0.82) / Math.max(lugares.length - 1, 1);
    const tam = Math.max(72, Math.min(2 * paso * 0.78, anchoPx * 0.42 * 0.78, 180));
    mapa.style.setProperty('--tam', `${Math.round(tam)}px`);
    // En vertical los lugares están muy seguidos: el nombre va al lado de fuera de la isla, no debajo (así no lo tapa el siguiente).
    mapa.classList.toggle('vertical', !horizontal);
    lugares.forEach((b, i) => {
      b.style.left = `${pos[i][0]}%`;
      b.style.top = `${pos[i][1]}%`;
      b.classList.toggle('lado-izq', !horizontal && pos[i][0] < 50);
      b.classList.toggle('lado-der', !horizontal && pos[i][0] >= 50);
    });
    camino.innerHTML = `<path class="camino-borde" d="${caminoSuave(pos)}"/><path class="camino-tierra" d="${caminoSuave(pos)}"/>`
      + `<path class="camino-puntos" d="${caminoSuave(pos)}"/>`;
  }

  // Estrellita saluda junto al contador; si se la toca, salta contenta.
  mascota = crearMascota({ estado: 'saluda', tam: '72px' });
  const rincon = el('div.rincon-mascota', mascota);
  rincon.addEventListener('click', () => {
    sonar('estrella');
    alegrar(mascota);
  });

  const album = boton(['📖', col.pegatinas.length ? el('span.globo-cuenta', {}, String(col.pegatinas.length)) : null],
    abrirAlbum, { clase: 'redondo album-boton', etiqueta: 'Mi álbum' });

  raiz.replaceChildren(el('div.pantalla.inicio',
    el('header.barra',
      boton(el('span.avatar-mini', { html: dibujarAvatar(avatar, { recorte: 'cabeza' }) }), abrirAvatar, { clase: 'redondo avatar-boton', etiqueta: 'Mi avatar' }),
      el('div.centro-barra', rincon, el('span.contador-estrellas', {}, '⭐ ', el('b', {}, String(n)))),
      el('div.derecha', album, boton(['👪', copiaPendiente ? el('span.punto-aviso', { 'aria-hidden': 'true' }) : null], abrirFamilia, { clase: 'redondo discreto', etiqueta: 'Familia (adultos)' }))),
    mapa));
  colocar();
  // Primero se pinta el mapa con sus lugares (ya se pueden tocar); en el fotograma siguiente, los adornos.
  requestAnimationFrame(() => setTimeout(() => { if (mapa.isConnected) adornos.forEach((poner) => poner()); }));
  const vigia = new ResizeObserver(() => colocar());
  vigia.observe(mapa);
  // Al cambiar de pantalla, el mapa desaparece del documento: se deja de vigilar.
  new MutationObserver((_, obs) => {
    if (!mapa.isConnected) { vigia.disconnect(); obs.disconnect(); }
  }).observe(raiz, { childList: true });
}

/**
 * Elegir juego. Cada juego tiene su propio nivel (se ve en su insignia): el que se le da bien sube, el que le cuesta se repite
 * hasta conseguirlo. Tocar la insignia cambia entre los niveles ya abiertos (volver a uno más fácil o repetir); los demás
 * se abren ganando `victorias` sesiones en el nivel más alto abierto de ese juego. El máximo lo marca la edad (Familia).
 */
export function pantallaElegirJuego(raiz, { asignatura, juegos, comun, niveles, victorias = 2, elegirNivel, elegir, volver, aprende }) {
  const pintarInsignia = (juego, insignia) => {
    const dif = niveles[juego.id];
    const repasando = dif.elegido < dif.desbloqueado || dif.elegido >= dif.maximo;
    const llenas = repasando ? victorias : Math.min(victorias, dif.ganadas?.[dif.elegido] || 0);
    insignia.replaceChildren(el('small', 'Nivel'), el('b', String(dif.elegido)),
      el('span.barra-nivel', { 'aria-hidden': 'true' }, ...Array.from({ length: victorias }, (_, k) => el('i', { class: k < llenas ? 'llena' : '' }))));
    insignia.dataset.nivel = dif.elegido; // lo usa la prueba automática
    insignia.dataset.abierto = dif.desbloqueado;
    insignia.setAttribute('aria-label', `Nivel ${dif.elegido} de ${juego.id}`);
  };
  const cambiarNivel = async (juego, insignia) => {
    const dif = niveles[juego.id];
    if (dif.desbloqueado < 2) {
      // Solo hay un nivel abierto: los demás se abren ganando.
      sonar('casi');
      animar(insignia, 'casi');
      decir(comun?.nivelBloqueado || '');
      return;
    }
    sonar('toque');
    const siguiente = dif.elegido >= dif.desbloqueado ? 1 : dif.elegido + 1; // da la vuelta por los niveles abiertos
    niveles[juego.id] = { ...dif, ...(await elegirNivel(juego.id, siguiente)), maximo: dif.maximo };
    pintarInsignia(juego, insignia);
  };
  raiz.replaceChildren(el('div.pantalla.elegir-juego',
    el('header.barra', boton('🏠', volver, { clase: 'redondo', etiqueta: 'Inicio' })),
    el(`main.baldosas${juegos.length > 5 ? '.dos-filas' : ''}`, { style: `--columnas:${Math.ceil(juegos.length / 2)}` },
      // «Aprende» (minilecciones con Estrellita) va primero: Aprende antes de Practica. Late mientras haya lecciones nuevas.
      // Es una franja a lo ancho (encima de los juegos): Estrellita, sus lecciones (✨ nueva, ⭐ vista) y una flecha a los juegos.
      aprende ? (() => {
        const b = boton([el('span.mascota-baldosa', crearMascota({ estado: aprende.nuevas ? 'saluda' : 'idle', tam: '100%' })),
          el('span.rotulo-juego', el('b', 'Aprende'), el('small', 'Estrellita lo explica antes de jugar')),
          el('span.lecciones-franja', { 'aria-hidden': 'true' }, ...(aprende.lecciones || []).map((l) =>
            el(`span.leccion-franja${l.nueva ? '.nueva' : ''}`, crearVisual(l.icono?.tipo === 'cantidad' ? { tipo: 'texto', valor: String(l.icono.valor) } : l.icono), el('i', l.nueva ? '✨' : '⭐'))))],
        aprende.abrir, { clase: `baldosa con-rotulo aprende franja-aprende${aprende.nuevas ? ' nueva' : ''}${esClaro(asignatura.color) ? ' claro' : ''}`, etiqueta: 'Aprende' });
        b.style.setProperty('--color', asignatura.color);
        b.dataset.aprende = aprende.nuevas; // lo usa la prueba automática
        return b;
      })() : null,
      ...juegos.map((j) => {
        const [nombre, ayuda] = INFO_JUEGOS[j.id] || [j.id, ''];
        const b = boton([crearVisual(urlIcono(`juego-${j.id}`) ? { tipo: 'imagen', valor: urlIcono(`juego-${j.id}`) } : { tipo: 'emoji', valor: j.icono }), el('span.rotulo-juego', el('b', nombre), el('small', ayuda))], () => elegir(j), { clase: `baldosa con-rotulo${esClaro(asignatura.color) ? ' claro' : ''}`, etiqueta: j.id });
        b.style.setProperty('--color', asignatura.color);
        const insignia = boton('', () => cambiarNivel(j, insignia), { clase: 'nivel-juego', etiqueta: 'Nivel' });
        pintarInsignia(j, insignia);
        return el('div.juego-nivel', b, insignia);
      }))));
  // La sugiere (sin obligar) mientras no haya visto ninguna lección de aquí; después, la baldosa solo late.
  if (aprende?.nuevas && aprende.nuevas === aprende.total) decir(comun?.aprendeSugerir || '');
}
