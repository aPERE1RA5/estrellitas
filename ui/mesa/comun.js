// Piezas comunes de «Jugamos en familia»: fichas de los jugadores, pantalla de «¿quién juega?», marcador de turnos,
// dado y final de partida (todos celebran; nadie pierde nada).
//
// Fichas: su personaje (avatar), las fotos de la familia (con su nombre: «le toca a papá»), los personajes subidos
// (tipo Disney) y unas fichas de la app (unicornio, gatito…). Cualquier jugador puede ser «la tablet» (🤖).
import { el, boton, esperar, animar } from '../dom.js';
import { dibujarAvatar } from '../yo.js';
import { clavesFamilia, clavesFavoritos, urlImagen, nombreImagen, urlIcono, idIconoOpcionMesa } from '../../core/imagenes.js';
import { rellenar, contraer } from '../../core/frases.js';
import { leer, escribir } from '../../core/db.js';
import { decir, callar } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { confeti, lluvia, hayEfectos } from '../efectos.js';

export const FICHAS_APP = [
  { id: 'robot', emoji: '🤖', nombre: 'Robotín' },
  { id: 'unicornio', emoji: '🦄', nombre: 'el unicornio' },
  { id: 'gato', emoji: '🐱', nombre: 'el gatito' },
  { id: 'perro', emoji: '🐶', nombre: 'el perrito' },
  { id: 'conejo', emoji: '🐰', nombre: 'el conejito' },
  { id: 'panda', emoji: '🐼', nombre: 'el panda' },
  { id: 'zorro', emoji: '🦊', nombre: 'el zorrito' },
  { id: 'rana', emoji: '🐸', nombre: 'la ranita' },
  { id: 'oso', emoji: '🐻', nombre: 'el osito' },
  { id: 'princesa', emoji: '👸', nombre: 'la princesa' },
  { id: 'hada', emoji: '🧚', nombre: 'el hada' },
  { id: 'dragon', emoji: '🐉', nombre: 'el dragón' },
  { id: 'pollito', emoji: '🐥', nombre: 'el pollito' },
];

/** Colores de cada jugador (bordes, fichas de tres en raya y cuatro en línea…). */
export const COLORES_JUGADOR = ['#ff7eb6', '#42a5f5', '#66bb6a', '#ffa726', '#ab47bc', '#26c6da'];

/** Título (texto para los mayores) de cada grupo de opciones al elegir jugadores. */
const TITULOS_OPCION = {
  modo: 'Cómo se juega', secreto: 'Personaje secreto', preguntas: 'Preguntas', bolas: 'Bolas', carton: 'Cartón', tamano: 'Tamaño del laberinto',
  cosas: 'Por el camino', caras: 'Fichas', cartas: 'Cartas', parejas: 'Parejas', piezas: 'Piezas',
};

/** Todas las fichas que se pueden elegir. */
export function fichasDisponibles(avatar) {
  const imagen = (clave, origen) => ({ id: clave, tipo: 'imagen', url: urlImagen(clave), nombre: nombreImagen(clave), origen });
  return [
    { id: 'avatar', tipo: 'avatar', avatar, nombre: '' },
    ...clavesFamilia().map((k) => imagen(k, 'familia')),
    ...clavesFavoritos().map((k) => imagen(k, 'personaje')),
    ...FICHAS_APP.map((f) => ({ ...f, tipo: 'emoji' })),
  ];
}

/** Dibujo de una ficha (para el marcador, el tablero, la pantalla de elegir…). */
export function dibujoFicha(ficha, clase = '') {
  const nodo = ficha.tipo === 'avatar' ? el('span.ficha-dibujo', { html: dibujarAvatar(ficha.avatar, { recorte: 'cabeza' }) })
    : ficha.tipo === 'imagen' ? el('span.ficha-dibujo', el('img', { src: ficha.url, alt: '', draggable: 'false' }))
      : urlIcono(`ficha-${ficha.id}`) ? el('span.ficha-dibujo', el('img', { src: urlIcono(`ficha-${ficha.id}`), alt: '', draggable: 'false' }))
        : el('span.ficha-dibujo.ficha-emoji', ficha.emoji);
  if (clase) nodo.classList.add(...clase.split(' '));
  return nodo;
}

/** Cómo se llama un jugador en voz alta (vacío si no tiene nombre). */
export const nombreJugador = (j) => j.ficha.nombre || (j.maquina ? 'la tablet' : '');

/** Frase del turno: «¡Te toca!» (su personaje), «Le toca a papá», o «¡Siguiente turno!». */
export function fraseTurno(j, comun) {
  if (j.ficha.tipo === 'avatar' && !j.maquina) return comun.mesaTuTurno;
  const nombre = nombreJugador(j);
  return nombre ? contraer(rellenar(comun.mesaTurno, { nombre })) : comun.mesaSiguiente;
}

/** Icono de un juego: la imagen de la familia, el dibujo propio en SVG o su emoji. */
export const iconoJuego = (j) => (urlIcono(`mesa-${j.id}`) ? el('span.icono-mesa.icono-imagen', el('img', { src: urlIcono(`mesa-${j.id}`), alt: '', draggable: 'false' }))
  : j.iconoSvg ? el('span.icono-mesa.icono-svg', { html: j.iconoSvg }) : el('span.icono-mesa', j.icono));
/** Icono de una opción: el dibujo de la familia si lo hay y, si no, su emoji o texto de siempre. */
const iconoOpcion = (icono) => {
  const id = idIconoOpcionMesa(icono);
  return id && urlIcono(id) ? el('span.icono-opcion.icono-imagen', el('img', { src: urlIcono(id), alt: '', draggable: 'false' })) : el('span.icono-opcion', String(icono));
};

// ------------------------------------------------------------------------------------------------ ¿Quién juega?

const CLAVE_GUARDADO = 'mesa'; // en «estado»: última elección de jugadores, nivel de la tablet y opciones de cada juego

async function leerGuardado() {
  try { return (await leer('estado', CLAVE_GUARDADO)) || {}; } catch { return {}; }
}

/**
 * Pantalla para elegir jugadores (de juego.min a juego.max), si alguno es la tablet y con qué nivel, y las opciones
 * del juego (p. ej. dominó con puntos o con dibujos). Llama a `empezar({ jugadores, nivel, opciones })`.
 */
export async function elegirJugadores(raiz, { juego, avatar, comun, volver, empezar }) {
  const fichas = fichasDisponibles(avatar);
  const porId = (id) => fichas.find((f) => f.id === id);
  const guardado = await leerGuardado();
  const usaMaquina = !!juego.maquina;
  let jugadores = (guardado.jugadores || [])
    .map((j) => ({ ficha: porId(j.ficha), maquina: usaMaquina && !!j.maquina }))
    .filter((j) => j.ficha);
  if (jugadores.length < juego.min) {
    jugadores = [{ ficha: porId('avatar'), maquina: false },
      usaMaquina ? { ficha: porId('robot'), maquina: true } : { ficha: fichas.find((f) => f.origen === 'familia') || porId('unicornio'), maquina: false }];
  }
  jugadores = jugadores.slice(0, juego.max);
  while (jugadores.length < juego.min) jugadores.push({ ficha: fichas.find((f) => !jugadores.some((j) => j.ficha === f)), maquina: false });
  let nivel = guardado.nivel || 'facil';
  const opciones = { ...Object.fromEntries((juego.opciones || []).map((o) => [o.id, o.defecto ?? o.valores[0].valor])), ...(guardado.opciones?.[juego.id] || {}) };
  for (const o of juego.opciones || []) if (!o.valores.some((v) => v.valor === opciones[o.id])) opciones[o.id] = o.valores[0].valor;

  const lista = el('div.mesa-jugadores');
  const zonaNivel = el('div.mesa-opcion');
  const zonaOpciones = el('div.mesa-opciones');

  function elegirFicha(i) {
    const capa = el('div.capa-fichas',
      el('div.panel-fichas',
        el('div.cabecera-fichas', boton('✖️', () => capa.remove(), { clase: 'redondo', etiqueta: 'Cerrar' })),
        el('div.rejilla-fichas', ...fichas.map((f) => {
          const b = boton(dibujoFicha(f), () => {
            sonar('toque');
            const otro = jugadores.findIndex((j) => j.ficha === f);
            if (otro >= 0 && otro !== i) jugadores[otro].ficha = jugadores[i].ficha; // se cambian las fichas
            jugadores[i].ficha = f;
            capa.remove();
            pintar();
          }, { clase: `ficha-opcion${jugadores[i].ficha === f ? ' elegido' : ''}`, etiqueta: f.nombre || f.id });
          b.dataset.ficha = f.id;
          return b;
        }))));
    raiz.querySelector('.pantalla')?.append(capa);
  }

  function pintar() {
    lista.replaceChildren(...[...jugadores.map((j, i) => {
      const tarjeta = el('div.jugador-tarjeta', { style: { '--color': COLORES_JUGADOR[i] } },
        boton(dibujoFicha(j.ficha), () => elegirFicha(i), { clase: 'ficha-grande', etiqueta: `Ficha del jugador ${i + 1}` }),
        usaMaquina ? boton([el('span.icono-opcion', j.maquina ? '🤖' : '👤'), el('span.texto-opcion', j.maquina ? 'Tablet' : 'Persona')], () => {
          sonar('toque');
          j.maquina = !j.maquina;
          pintar();
        }, { clase: `quien-juega${j.maquina ? ' maquina' : ''}`, etiqueta: j.maquina ? 'Juega la tablet' : 'Juega una persona' }) : null,
        jugadores.length > juego.min ? boton('✖️', () => { jugadores.splice(i, 1); pintar(); }, { clase: 'quitar-jugador', etiqueta: 'Quitar jugador' }) : null);
      tarjeta.dataset.jugador = i;
      return tarjeta;
    }), jugadores.length < juego.max ? boton('➕', () => {
      sonar('toque');
      jugadores.push({ ficha: fichas.find((f) => !jugadores.some((j) => j.ficha === f)) || fichas[0], maquina: false });
      pintar();
    }, { clase: 'anadir-jugador', etiqueta: 'Añadir jugador' }) : null].filter(Boolean));
    const hayMaquina = jugadores.some((j) => j.maquina) || !!juego.nivelSiempre?.(opciones);
    zonaNivel.replaceChildren(...(hayMaquina ? [
      el('span.mesa-etiqueta', el('span.icono-etiqueta', '🤖'), el('small', 'La tablet juega')),
      ...[['facil', '🐣', 'Fácil'], ['lista', '🦉', 'Muy bien']].map(([v, icono, et]) => {
        const b = boton([el('span.icono-opcion', icono), el('span.texto-opcion', et)], () => { nivel = v; sonar('toque'); decir(v === 'facil' ? 'La tablet juega fácil.' : 'La tablet juega muy bien.'); pintar(); },
          { clase: `opcion-mesa${nivel === v ? ' elegido' : ''}`, etiqueta: v === 'facil' ? 'La tablet juega fácil' : 'La tablet juega muy bien' });
        b.dataset.nivel = v;
        return b;
      })] : []));
    zonaOpciones.replaceChildren(...(juego.opciones || []).map((o) => el('div.mesa-opcion',
      el('span.mesa-etiqueta', el('span.icono-etiqueta', o.icono || ''), el('small', o.titulo || TITULOS_OPCION[o.id] || '')),
      ...o.valores.map((v) => {
        const b = boton([v.svg ? el('span.icono-svg', { html: v.svg }) : iconoOpcion(v.icono), el('span.texto-opcion', v.etiqueta)],
          () => { opciones[o.id] = v.valor; sonar('toque'); decir(v.ayuda || v.etiqueta); pintar(); },
          { clase: `opcion-mesa${opciones[o.id] === v.valor ? ' elegido' : ''}`, etiqueta: v.ayuda || v.etiqueta });
        b.dataset.opcion = `${o.id}=${v.valor}`;
        return b;
      }))));
  }

  pintar();
  // ▶️ va en la barra de arriba: siempre a la vista, tenga el juego las opciones que tenga.
  const empezarBoton = boton('▶️', async () => {
    sonar('estrella');
    try {
      await escribir('estado', {
        ...guardado,
        jugadores: jugadores.map((j) => ({ ficha: j.ficha.id, maquina: j.maquina })),
        nivel,
        opciones: { ...(guardado.opciones || {}), [juego.id]: opciones },
      }, CLAVE_GUARDADO);
    } catch { /* si no se puede guardar, se juega igual */ }
    empezar({ jugadores: jugadores.map((j, i) => ({ ...j, color: COLORES_JUGADOR[i] })), nivel, opciones });
  }, { clase: 'verde empezar-mesa', etiqueta: 'Empezar' });
  raiz.replaceChildren(el('div.pantalla.en-familia.mesa-elegir',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' }),
      el('h1.titulo-juego-mesa', iconoJuego(juego), ' ', juego.nombre), empezarBoton),
    el('main.mesa-preparar', lista, zonaNivel, zonaOpciones,
      juego.reglas ? el('details.reglas-mesa', {},
        el('summary', '📖 Reglas del juego'),
        el('ol', ...juego.reglas.map((r) => el('li', r))),
        boton('🔊 Escuchar las reglas', async () => { callar(); for (const r of juego.reglas) { if (!raiz.querySelector('.mesa-elegir')) break; await decir(r); } }, { clase: 'normal escuchar-reglas', etiqueta: 'Escuchar las reglas' })) : null)));
  decir(comun.mesaJugadores);
}

// ------------------------------------------------------------------------------------------------ Durante la partida

/** Marcador: las fichas de todos, la del turno más grande y brillante, con sus puntos debajo si el juego los usa. */
export function crearMarcador(jugadores) {
  const celdas = jugadores.map((j, i) => {
    const puntos = el('b.puntos-jugador');
    const c = el('div.marcador-jugador', { style: { '--color': j.color } }, dibujoFicha(j.ficha), j.maquina ? el('span.insignia-maquina', '🤖') : null, puntos);
    c.dataset.jugador = i;
    return { c, puntos };
  });
  return {
    nodo: el('div.marcador', ...celdas.map((x) => x.c)),
    turno(i) {
      celdas.forEach((x, k) => x.c.classList.toggle('turno', k === i));
      animar(celdas[i].c, 'salta');
    },
    puntos(i, texto) { celdas[i].puntos.textContent = texto; },
    nodoDe: (i) => celdas[i].c,
  };
}

/** Pantalla base de un juego de mesa: barra con volver y marcador, y la zona de juego. */
export function pantallaJuego(raiz, { clase, marcador, volver, extra }) {
  const zona = el(`main.mesa-zona.${clase}`);
  const pantalla = el('div.pantalla.en-familia.mesa-juego',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' }), marcador.nodo, extra || el('span.hueco-barra')),
    zona);
  raiz.replaceChildren(pantalla);
  return { pantalla, zona, vivo: () => pantalla.isConnected };
}

/**
 * Ayuda ❓ de un tablero: qué hace cada casilla con consecuencias. Tocar una la dice en voz alta (quien no lee, la oye).
 * `lista`: [{ icono, texto, imagen? (dibujo de la familia) }]. Devuelve { boton, cerrada() }: la partida espera a que se cierre.
 */
export function crearAyudaCasillas(lista, comun) {
  let espera = Promise.resolve();
  let soltar = null;
  const cerrar = (capa) => { callar(); capa.remove(); soltar?.(); soltar = null; };
  const abrir = () => {
    if (soltar) return;
    sonar('toque');
    espera = new Promise((r) => { soltar = r; });
    const capa = el('div.capa-fichas.ayuda-casillas',
      el('div.panel-fichas',
        el('div.cabecera-fichas', boton('✖️', () => cerrar(capa), { clase: 'redondo', etiqueta: 'Cerrar' })),
        el('div.lista-casillas', ...lista.map((c) => boton([
          c.imagen && urlIcono(c.imagen) ? el('span.icono-casilla.icono-imagen', el('img', { src: urlIcono(c.imagen), alt: '', draggable: 'false' })) : el('span.icono-casilla', c.icono),
          el('span.texto-casilla', c.texto),
        ], (ev) => { sonar('toque'); animar(ev.currentTarget, 'salta'); decir(c.texto); }, { clase: 'casilla-ayuda', etiqueta: c.texto })))));
    b.closest('.pantalla').append(capa);
    decir(comun.mesaCasillas);
  };
  const b = boton('❓', abrir, { clase: 'redondo ver-casillas', etiqueta: 'Qué hace cada casilla' });
  return { boton: b, cerrada: () => espera };
}

/** Anuncia el turno (voz y marcador). Devuelve la promesa de la voz. */
export function anunciarTurno(marcador, jugadores, i, comun) {
  marcador.turno(i);
  return decir(fraseTurno(jugadores[i], comun));
}

/** Pausa para que la tablet «piense» (se ve un globito en su ficha). */
export async function pensar(marcador, i, ms = 900) {
  const nodo = marcador.nodoDe(i);
  nodo.classList.add('pensando');
  await esperar(ms);
  nodo.classList.remove('pensando');
}

/** Dado grande: al tocarlo gira y devuelve el número (caras con puntos). */
const PUNTOS_DADO = {
  1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[25, 25], [50, 50], [75, 75]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]], 5: [[26, 26], [74, 26], [50, 50], [26, 74], [74, 74]],
  6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]],
};
export const caraDado = (n) => `<svg viewBox="0 0 100 100"><rect x="4" y="4" width="92" height="92" rx="20" fill="#fff" stroke="#d6cdf5" stroke-width="4"/>${
  (PUNTOS_DADO[n] || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#5b4bd6"/>`).join('')}</svg>`;

export function crearDado() {
  const nodo = el('button.dado', { type: 'button', 'aria-label': 'Dado', html: caraDado(6) });
  let activo = false;
  let alTocar = null;
  nodo.addEventListener('click', () => { if (activo && alTocar) alTocar(); });
  return {
    nodo,
    /** Espera a que lo toquen (o lo «toca» la tablet si es su turno) y devuelve el número. */
    tirar: (azar, { maquina = false } = {}) => new Promise((resolver) => {
      const lanzar = async () => {
        activo = false;
        nodo.classList.remove('esperando');
        sonar('pop');
        const n = 1 + Math.floor(azar() * 6);
        if (hayEfectos()) {
          nodo.classList.add('girando');
          for (let k = 0; k < 6; k++) {
            nodo.innerHTML = caraDado(1 + Math.floor(Math.random() * 6));
            await esperar(70);
          }
          nodo.classList.remove('girando');
        }
        nodo.innerHTML = caraDado(n);
        nodo.dataset.valor = n; // lo usa la prueba automática
        resolver(n);
      };
      if (maquina) { setTimeout(lanzar, 700); return; }
      activo = true;
      alTocar = lanzar;
      nodo.classList.add('esperando');
    }),
  };
}

// ------------------------------------------------------------------------------------------------ Final

/**
 * Final de partida: todos aplauden. Si hay ganadores, llevan corona; si es un juego de equipo, todos la llevan.
 * `equipo`: juego cooperativo (puzle, dibuja y adivina).
 */
export function finPartida(raiz, { jugadores, ganadores = [], equipo = false, comun, otraVez, menu, inicio, frase }) {
  const todos = equipo ? jugadores.map((_, i) => i) : ganadores;
  const texto = frase || (equipo ? comun.mesaEquipo
    : ganadores.length !== 1 ? comun.mesaEmpate
      : jugadores[ganadores[0]].ficha.tipo === 'avatar' && !jugadores[ganadores[0]].maquina ? comun.mesaGanasTu
        : jugadores[ganadores[0]].maquina && !jugadores[ganadores[0]].ficha.nombre ? comun.mesaGanaTablet
          : nombreJugador(jugadores[ganadores[0]]) ? rellenar(comun.mesaGana, { nombre: nombreJugador(jugadores[ganadores[0]]) }) : comun.mesaEmpate);
  const podio = el('div.podio-mesa', ...jugadores.map((j, i) => el(`div.podio-jugador${todos.includes(i) ? '.ganador' : ''}`,
    { style: { '--color': j.color } },
    todos.includes(i) ? el('span.corona-mesa', { 'aria-hidden': 'true' }, '👑') : null,
    dibujoFicha(j.ficha),
    el('span.aplauso', { 'aria-hidden': 'true' }, '👏'))));
  raiz.replaceChildren(el('div.pantalla.en-familia.mesa-fin',
    el('main.fin-mesa', podio,
      el('div.acciones-fin',
        boton('🔁', otraVez, { clase: 'grande verde', etiqueta: 'Otra partida' }),
        boton('🎲', menu, { clase: 'grande', etiqueta: 'Otros juegos' }),
        boton('🏠', inicio, { clase: 'grande', etiqueta: 'Inicio' })))));
  sonar('fin');
  if (hayEfectos()) {
    lluvia();
    setTimeout(() => confeti(podio, { cantidad: 24 }), 300);
  }
  decir(texto);
}
