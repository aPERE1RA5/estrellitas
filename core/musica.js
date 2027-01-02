// Música de ambiente compuesta para la app y tocada con instrumentos grabados de verdad (caja de música, marimba, flauta, arpa…;
// sonidos/musica.json, hecho con tools/sones-app.py), sin derechos de autor y sin conexión. Suena solo en el inicio, el mapa,
// el taller y «Jugamos en familia» (nunca mientras aprende), baja sola cuando habla la voz,
// descansa tras unos minutos sonando (ajuste `minutosMusica`) y se apaga despacio al irse a dormir.
// En Familia → Sonido y voz se apaga o se elige por zona: una melodía, «según el tema de temporada»
// o una canción propia de la familia (guardada en la tablet como las imágenes: claves cancion/…).
import { ajustes } from './ajustes.js';
import { contexto } from './sonidos.js';
import { cargarBanco, notaCercana } from './banco.js';
import { temaActual } from './temporadas.js';
import { urlImagen, nombreImagen, PREFIJO_CANCION } from './imagenes.js';

/** Zonas con música: qué pantallas (clases de `.pantalla`) cuentan como cada una. */
export const ZONAS = {
  inicio: { nombre: 'Pantalla de inicio (y primer saludo)', pantallas: ['bienvenida', 'saludo'] },
  mapa: { nombre: 'Mapa', pantallas: ['inicio', 'reino-inicio', 'reino-mapa', 'cuento-inicio', 'cuentos-libreria', 'cuarto', 'cuidar', 'estudio'] },
  taller: { nombre: 'Taller (pintar, colorear, construir)', pantallas: ['taller', 'pintar', 'colorear-libre', 'construir-libre', 'colorear-personaje'] },
  mesa: { nombre: 'Jugamos en familia', pantallas: ['en-familia'] },
};

/** Melodía elegida por defecto en cada zona. */
export const MUSICA_POR_DEFECTO = { inicio: 'cajita', mapa: 'temporada', taller: 'acuarela', mesa: 'fiesta' };

/** Con «según el tema de temporada»: qué melodía va con cada tema (sin tema, la de paseo). */
export const MUSICA_TEMPORADA = {
  colegio: 'paseo', otono: 'hojas', halloween: 'calabazas', navidad: 'copos',
  invierno: 'copos', carnaval: 'fiesta', primavera: 'cajita', verano: 'playa',
};
export const SIN_TEMA = 'paseo';

/** Minutos seguidos que suena antes de descansar (hasta cambiar de sitio). 0 = no descansa. */
export const MINUTOS_MUSICA = [2, 5, 10, 0];

// Melodías propias. Cada nota es «NOTA/duración» en tiempos (negras); «-» es silencio.
// La voz y el bajo de cada melodía duran lo mismo (hay prueba) y se repiten en bucle.
export const MELODIAS = {
  cajita: {
    nombre: 'Caja de música', icono: '🎁', bpm: 96, timbre: 'cajita', timbreBajo: 'suave',
    voz: 'E5/1 G5/1 C6/1 B5/2 G5/1 A5/1 C6/1 E6/1 A5/2 F5/1 G5/1 E5/1 C5/1 D5/2 G5/1 F5/1.5 E5/.5 D5/1 C5/3 '
      + 'A5/1 C6/1 A5/1 G5/2 E5/1 F5/1 A5/1 D6/1 B5/2 G5/1 C6/1 G5/1 E5/1 A5/1 E5/1 C5/1 F5/1 D5/1 B4/1 C5/2 -/1',
    bajo: 'C3/3 G2/3 A2/3 F2/3 C3/3 G2/3 F2/1.5 G2/1.5 C3/3 F2/3 C3/3 D3/3 G2/3 C3/3 A2/3 F2/1.5 G2/1.5 C3/3',
  },
  paseo: {
    nombre: 'Paseo por el mapa', icono: '🗺️', bpm: 104, timbre: 'marimba', timbreBajo: 'pizzicato',
    voz: 'G4/.5 B4/.5 D5/1 B4/.5 D5/.5 G5/1 E5/1 C5/.5 E5/.5 G5/2 D5/.5 B4/.5 G4/1 B4/1 D5/1 A4/1 F#4/.5 A4/.5 D5/2 '
      + 'G4/.5 B4/.5 D5/1 G5/1 B5/1 A5/1 G5/.5 E5/.5 C5/2 D5/1 F#5/1 A5/.5 F#5/.5 D5/1 G5/2 -/2 '
      + 'E5/1 G5/1 B5/2 A5/.5 G5/.5 E5/1 C5/2 D5/1 B4/1 G4/2 A4/.5 B4/.5 C5/1 D5/2 '
      + 'E5/.5 F#5/.5 G5/1 E5/2 C5/.5 D5/.5 E5/1 G5/2 F#5/1 E5/1 D5/1 A4/1 G4/2 -/2',
    bajo: 'G2/2 D3/2 C3/2 G2/2 G2/2 D3/2 D3/2 A2/2 G2/2 D3/2 C3/2 G2/2 D3/2 A2/2 G2/2 D3/2 '
      + 'E2/2 B2/2 C3/2 G2/2 G2/2 D3/2 D3/2 A2/2 E2/2 B2/2 C3/2 G2/2 D3/2 A2/2 G2/2 D3/2',
  },
  acuarela: {
    nombre: 'Acuarela (tranquila)', icono: '🎨', bpm: 76, timbre: 'flauta', timbreBajo: 'suave',
    voz: 'A4/2 C5/1 F5/1 E5/2 D5/2 D5/1 C5/1 Bb4/2 C5/3 -/1 F5/2 A5/1 G5/1 E5/2 C5/2 D5/1 F5/1 E5/1 G5/1 F5/3 -/1 '
      + 'D5/1 F5/1 Bb5/2 A5/2 F5/2 G5/1 Bb5/1 D5/2 C5/2 E5/1 G5/1 F5/2 A5/1 F5/1 D5/2 F5/2 Bb4/1 D5/1 C5/1 E5/1 F5/3 -/1',
    bajo: 'F2/4 D2/4 Bb2/4 C3/4 F2/4 A2/4 Bb2/2 C3/2 F2/4 Bb2/4 F2/4 G2/4 C3/4 D3/4 Bb2/4 G2/2 C3/2 F2/4',
  },
  fiesta: {
    nombre: 'Fiesta en familia', icono: '🎉', bpm: 120, timbre: 'pizzicato', timbreBajo: 'pizzicato',
    voz: 'F#5/.5 A5/.5 F#5/.5 D5/.5 A4/1 D5/1 G5/.5 B5/.5 G5/.5 D5/.5 B4/1 G5/1 F#5/.5 E5/.5 D5/.5 E5/.5 F#5/1 A5/1 E5/1 C#5/.5 E5/.5 A5/2 '
      + 'F#5/.5 A5/.5 F#5/.5 D5/.5 A4/1 D5/1 B5/.5 A5/.5 G5/.5 B5/.5 D6/2 C#6/.5 B5/.5 A5/.5 G5/.5 E5/1 C#5/1 D5/1 A4/.5 F#4/.5 D4/1 -/1 '
      + 'D5/.5 D5/.5 G5/1 B5/1 G5/1 F#5/.5 F#5/.5 A5/1 D6/2 B5/.5 A5/.5 F#5/.5 D5/.5 B4/2 C#5/.5 E5/.5 A5/1 E5/1 C#5/1 '
      + 'B4/.5 D5/.5 G5/.5 B5/.5 D6/1 B5/1 A5/.5 F#5/.5 D5/.5 F#5/.5 A5/2 G5/.5 F#5/.5 E5/.5 C#5/.5 A4/1 C#5/1 D5/2 -/2',
    bajo: 'D3/1 A2/1 D3/1 A2/1 G2/1 D3/1 G2/1 D3/1 D3/1 A2/1 D3/1 A2/1 A2/1 E3/1 A2/1 E3/1 '
      + 'D3/1 A2/1 D3/1 A2/1 G2/1 D3/1 G2/1 D3/1 A2/1 E3/1 A2/1 E3/1 D3/1 A2/1 D3/1 A2/1 '
      + 'G2/1 D3/1 G2/1 D3/1 D3/1 A2/1 D3/1 A2/1 B2/1 F#3/1 B2/1 F#3/1 A2/1 E3/1 A2/1 E3/1 '
      + 'G2/1 D3/1 G2/1 D3/1 D3/1 A2/1 D3/1 A2/1 A2/1 E3/1 A2/1 E3/1 D3/1 A2/1 D3/1 A2/1',
  },
  estrellas: {
    nombre: 'Noche de estrellas (muy tranquila)', icono: '🌙', bpm: 72, timbre: 'cajita', timbreBajo: 'suave',
    voz: 'E5/1 A5/1 C6/1 B5/1 A5/2 F5/2 G5/1 E5/1 C5/1 E5/1 D5/3 -/1 C5/1 E5/1 A5/2 C6/1 A5/1 F5/2 G5/1 B5/1 D6/1 B5/1 A5/3 -/1 '
      + 'A5/1 C6/1 F6/2 E6/2 C6/1 G5/1 B5/1 D6/1 G5/2 A5/1 C6/1 E5/2 F5/1 A5/1 C6/1 A5/1 G5/2 E5/2 D5/1 G5/1 B4/2 A4/3 -/1',
    bajo: 'A2/4 F2/4 C3/4 G2/4 A2/4 F2/4 G2/4 A2/4 F2/4 C3/4 G2/4 A2/4 F2/4 C3/4 G2/4 A2/4',
  },
  copos: {
    nombre: 'Copos de nieve (campanitas)', icono: '❄️', bpm: 92, timbre: 'campanita', timbreBajo: 'suave',
    voz: 'C#6/1 E6/1 C#6/1 B5/2 G#5/1 A5/1 C#6/1 F#5/1 F#5/2 A5/1 E5/1 A5/1 C#6/1 B5/1 G#5/1 E5/1 F#5/1.5 G#5/.5 B5/1 A5/3 '
      + 'A5/1 F#5/1 D5/1 E5/1 A5/1 C#6/1 B5/1 G#5/1 E5/1 C#6/2 A5/1 D6/1 C#6/1 A5/1 C#6/1 B5/1 A5/1 G#5/1 B5/1 E6/1 A5/2 -/1',
    bajo: 'A2/3 E2/3 F#2/3 D2/3 A2/3 E2/3 D2/1.5 E2/1.5 A2/3 D2/3 A2/3 E2/3 A2/3 D2/3 A2/3 E2/3 A2/3',
  },
  calabazas: {
    nombre: 'Calabazas traviesas (Halloween)', icono: '🎃', bpm: 112, timbre: 'pizzicato', timbreBajo: 'pizzicato',
    voz: 'A4/.5 C5/.5 E5/.5 C5/.5 A4/1 -/1 E5/.5 D5/.5 C5/.5 B4/.5 A4/2 D5/.5 F5/.5 A5/.5 F5/.5 D5/1 -/1 E5/.5 G#5/.5 B5/.5 G#5/.5 E5/2 '
      + 'A5/.5 E5/.5 C5/.5 E5/.5 A5/1 C6/1 A5/.5 F5/.5 C5/.5 F5/.5 A5/2 G#5/.5 B5/.5 E5/.5 G#5/.5 B4/1 D5/1 C5/1 B4/.5 A4/2 -/.5 '
      + 'F5/1 A5/.5 F5/.5 C5/2 E5/1 G5/.5 E5/.5 C5/2 D5/.5 E5/.5 F5/.5 A5/.5 D6/2 B5/.5 A5/.5 G#5/.5 F5/.5 E5/2 '
      + 'A4/.5 C5/.5 E5/.5 A5/.5 C6/1 A5/1 F5/.5 E5/.5 D5/.5 F5/.5 A5/2 G#5/.5 F5/.5 E5/.5 D5/.5 B4/2 A4/2 -/2',
    bajo: 'A2/1 E3/1 A2/1 E3/1 A2/1 E3/1 A2/1 E3/1 D3/1 A2/1 D3/1 A2/1 E2/1 B2/1 E2/1 B2/1 '
      + 'A2/1 E3/1 A2/1 E3/1 F2/1 C3/1 F2/1 C3/1 E2/1 B2/1 E2/1 B2/1 A2/1 E3/1 A2/1 E3/1 '
      + 'F2/1 C3/1 F2/1 C3/1 C3/1 G2/1 C3/1 G2/1 D3/1 A2/1 D3/1 A2/1 E2/1 B2/1 E2/1 B2/1 '
      + 'A2/1 E3/1 A2/1 E3/1 D3/1 A2/1 D3/1 A2/1 E2/1 B2/1 E2/1 B2/1 A2/1 E3/1 A2/1 E3/1',
  },
  playa: {
    nombre: 'Día de playa (verano)', icono: '🏖️', bpm: 108, timbre: 'marimba', timbreBajo: 'pizzicato',
    voz: 'C5/.5 F5/1 A5/.5 C6/1 A5/1 Bb5/.5 A5/.5 F5/1 D5/2 E5/.5 G5/1 C6/.5 Bb5/1 G5/1 A5/2 F5/1 -/1 '
      + 'F5/.5 A5/1 C6/.5 F6/1 C6/1 D6/.5 C6/.5 Bb5/1 F5/2 G5/.5 E5/1 C5/.5 E5/1 G5/1 F5/2 -/2 '
      + 'D5/.5 F5/1 A5/.5 D6/2 D6/.5 C6/.5 Bb5/1 F5/2 A5/.5 C6/1 A5/.5 F5/2 E5/.5 G5/1 C6/.5 G5/2 '
      + 'F5/.5 A5/1 D6/.5 A5/2 Bb5/.5 A5/.5 G5/.5 F5/.5 D5/2 C5/.5 E5/.5 G5/.5 Bb5/.5 C6/2 A5/1 F5/1 -/2',
    bajo: 'F2/1.5 C3/.5 F2/1 C3/1 Bb2/1.5 F2/.5 Bb2/1 F2/1 C3/1.5 G2/.5 C3/1 G2/1 F2/1.5 C3/.5 F2/1 C3/1 '
      + 'F2/1.5 C3/.5 F2/1 C3/1 Bb2/1.5 F2/.5 Bb2/1 F2/1 C3/1.5 G2/.5 C3/1 G2/1 F2/1.5 C3/.5 F2/1 C3/1 '
      + 'D3/1.5 A2/.5 D3/1 A2/1 Bb2/1.5 F2/.5 Bb2/1 F2/1 F2/1.5 C3/.5 F2/1 C3/1 C3/1.5 G2/.5 C3/1 G2/1 '
      + 'D3/1.5 A2/.5 D3/1 A2/1 Bb2/1.5 F2/.5 Bb2/1 F2/1 C3/1.5 G2/.5 C3/1 G2/1 F2/1.5 C3/.5 F2/1 C3/1',
  },
  hojas: {
    nombre: 'Hojas que caen (otoño)', icono: '🍂', bpm: 84, timbre: 'flauta', timbreBajo: 'suave',
    voz: 'F#5/2 A5/1 E5/2 C#5/1 D5/1 F#5/1 B5/1 B5/2 G5/1 A5/1 F#5/1 D5/1 G5/2 E5/1 C#5/1 E5/1 A5/1 D5/3 '
      + 'D5/1 G5/1 B5/1 A5/2 F#5/1 G5/1 B5/1 E5/1 E5/2 C#5/1 D5/1 F#5/1 B5/1 B5/1 A5/1 G5/1 E5/1 G5/1 C#5/1 D5/3',
    bajo: 'D3/3 A2/3 B2/3 G2/3 D3/3 E2/3 A2/3 D3/3 G2/3 D3/3 E2/3 A2/3 B2/3 G2/3 A2/3 D3/3',
  },
};

const SEMITONOS = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };

/** «A4» → 440; «C#5», «Bb4»… → su frecuencia (afinación de 440 Hz). */
export function frecuencia(nota) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(nota);
  if (!m) throw new Error(`Nota no válida: ${nota}`);
  const semis = SEMITONOS[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (Number(m[3]) - 4) * 12;
  return 440 * 2 ** (semis / 12);
}

/** «E5/1 -/.5 …» → [{ frec, dur }] (frec null = silencio). */
export function leerPartitura(texto) {
  return texto.trim().split(/\s+/).map((t) => {
    const [n, d] = t.split('/');
    const dur = Number(d);
    if (!(dur > 0)) throw new Error(`Duración no válida: ${t}`);
    return { frec: n === '-' ? null : frecuencia(n), dur };
  });
}

/** Duración de una vuelta de la melodía, en tiempos (negras). */
export const tiemposDe = (texto) => leerPartitura(texto).reduce((s, n) => s + n.dur, 0);

export const esCancion = (id) => typeof id === 'string' && id.startsWith(PREFIJO_CANCION);
/** ¿Se puede tocar? (una melodía de la app o una canción propia que siga en la tablet) */
const existe = (id, hayCancion) => !!MELODIAS[id] || (esCancion(id) && hayCancion(id));

/**
 * Qué suena en una zona según los ajustes (null = nada). «temporada» = la melodía del tema de ahora.
 * Si la canción propia elegida se ha borrado, suena la melodía por defecto de esa zona.
 */
export function melodiaDeZona(zona, aj = ajustes(), { tema = temaActual(), hayCancion = (id) => !!urlImagen(id) } = {}) {
  if (!zona || aj.musica === false) return null;
  const resolver = (id) => (id === 'temporada' ? (MUSICA_TEMPORADA[tema] || SIN_TEMA) : id);
  const elegida = { ...MUSICA_POR_DEFECTO, ...(aj.musicaZonas || {}) }[zona];
  if (elegida === 'ninguna') return null;
  const id = resolver(elegida);
  return existe(id, hayCancion) ? id : resolver(MUSICA_POR_DEFECTO[zona]);
}


/** Zona de una pantalla según sus clases (null = sin música: aprender, álbum, Familia, dormir…). */
export function zonaDePantalla(clases) {
  for (const [zona, { pantallas }] of Object.entries(ZONAS)) if (pantallas.some((p) => clases.contains(p))) return zona;
  return null;
}

// --- Instrumentos: unas pocas notas grabadas de cada uno; las demás salen de la más cercana, un poco más deprisa o más despacio.
const FUERZA = { cajita: 4.2, campanita: 4.2, marimba: 5.5, pizzicato: 3.5, flauta: 3, suave: 5.5 }; // todos se oyen parecido
const SE_CORTA = { flauta: 0.09, suave: 0.35 }; // al acabar la nota se apagan en estos segundos; los demás se apagan solos
export function tocarNota(c, destino, banco, { frec, t, dur, timbre, vol }) {
  const n = notaCercana(banco, timbre, frec);
  if (!n) return;
  const f = c.createBufferSource();
  const g = c.createGain();
  f.buffer = n.grabacion;
  f.playbackRate.value = n.ritmo;
  g.gain.setValueAtTime(vol * FUERZA[timbre], t);
  f.connect(g).connect(destino);
  f.start(t);
  if (SE_CORTA[timbre]) {
    g.gain.setTargetAtTime(0, t + dur * 0.95, SE_CORTA[timbre]);
    f.stop(t + dur + SE_CORTA[timbre] * 6);
  }
}

const VOLUMEN_BASE = 0.22; // melodías de la app: por debajo de los efectos y de la voz
const VOLUMEN_CANCION = 0.6; // las canciones grabadas suenan más fuertes: se bajan
const ATENUADA = 0.3; // mientras habla la voz, la música baja a un 30 %

let antesDeCargar = async () => {}; // lo pone app.js: nada de pedir archivos mientras se pinta la portada o se instala una versión nueva
let actual = null; // { id, cancion, salida | audio, reloj, prueba, descanso }
let zonaActual = null;
let descansando = null; // zona en la que la música ya ha descansado (vuelve al cambiar de sitio)
let hablando = false;

const volumenDe = (m) => (m?.cancion ? VOLUMEN_CANCION : VOLUMEN_BASE) * (ajustes().volumenMusica ?? 0.5) * (hablando ? ATENUADA : 1);

/** Lleva el volumen de lo que suena a `objetivo` en unos `seg` segundos. */
function fundir(m, objetivo, seg) {
  if (m.cancion) {
    clearInterval(m.fundido);
    const desde = m.audio.volume;
    const pasos = Math.max(1, Math.round(seg * 20));
    let k = 0;
    m.fundido = setInterval(() => {
      k++;
      m.audio.volume = Math.min(1, Math.max(0, desde + ((objetivo - desde) * k) / pasos));
      if (k >= pasos) clearInterval(m.fundido);
    }, 50);
    return;
  }
  const c = contexto();
  m.salida.gain.cancelScheduledValues(c.currentTime);
  m.salida.gain.setValueAtTime(Math.max(m.salida.gain.value, 0.0001), c.currentTime);
  m.salida.gain.exponentialRampToValueAtTime(Math.max(objetivo, 0.0001), c.currentTime + seg);
}

/** Pone en marcha una melodía: programa sus notas un poco por delante (así no se entrecorta aunque el navegador vaya cargado). */
export function programador(c, id, destino, banco, inicio) {
  const m = MELODIAS[id];
  const seg = 60 / m.bpm;
  const pistas = [
    { notas: leerPartitura(m.voz), timbre: m.timbre, vol: 0.5 },
    { notas: leerPartitura(m.bajo), timbre: m.timbreBajo, vol: 0.38 },
  ].map((p) => ({ ...p, i: 0, t: inicio, tiempo: 0 }));
  return (hasta) => {
    for (const p of pistas) {
      while (p.t < hasta) {
        const n = p.notas[p.i];
        // Como quien toca de verdad: las notas que caen a contratiempo, un poco más flojas.
        const acento = Number.isInteger(p.tiempo) ? 1 : 0.8;
        if (n.frec) tocarNota(c, destino, banco, { frec: n.frec, t: p.t, dur: n.dur * seg, timbre: p.timbre, vol: p.vol * acento });
        p.t += n.dur * seg;
        p.tiempo += n.dur;
        p.i = (p.i + 1) % p.notas.length;
      }
    }
  };
}

function empezarMelodia(id) {
  const c = contexto();
  if (!c) return null;
  const salida = c.createGain();
  salida.gain.setValueAtTime(0.0001, c.currentTime);
  salida.connect(c.destination);
  const m = { id, salida };
  // La primera vez hay que esperar a que lleguen los instrumentos. Si no llegan (sin conexión), no hay música: la app sigue igual.
  antesDeCargar().then(() => cargarBanco('musica')).then((banco) => {
    if (m.parada) return;
    const programar = programador(c, id, salida, banco, c.currentTime + 0.15);
    programar(c.currentTime + 0.5);
    m.reloj = setInterval(() => programar(c.currentTime + 0.5), 120);
  }).catch((e) => console.warn('Música', e));
  return m;
}

function empezarCancion(id) {
  const url = urlImagen(id);
  if (!url) return null;
  const audio = new Audio(url);
  audio.loop = true;
  audio.volume = 0;
  audio.play().catch(() => {}); // sin un toque antes, el navegador puede no dejarla sonar todavía
  return { id, cancion: true, audio };
}

function empezar(id, { prueba = false } = {}) {
  const m = esCancion(id) ? empezarCancion(id) : empezarMelodia(id);
  if (!m) return;
  m.prueba = prueba;
  actual = m;
  fundir(m, volumenDe(m), 1.2);
  document.documentElement.dataset.musica = id; // lo que suena (para la prueba en navegador)
  // Descanso: tras unos minutos seguidos, se apaga despacio hasta que cambie de sitio (no se hace pesada).
  const minutos = ajustes().minutosMusica ?? 5;
  if (!prueba && minutos > 0) {
    m.descanso = setTimeout(() => {
      descansando = zonaActual;
      pararMusica(4);
    }, minutos * 60000);
  }
}

/** Para la música con un fundido (en segundos). */
export function pararMusica(fundido = 0.8) {
  if (!actual) return;
  const m = actual;
  actual = null;
  m.parada = true;
  clearInterval(m.reloj);
  clearTimeout(m.descanso);
  document.documentElement.dataset.musica = '';
  fundir(m, 0, fundido);
  setTimeout(() => {
    if (m.cancion) { clearInterval(m.fundido); m.audio.pause(); m.audio.removeAttribute('src'); } else m.salida.disconnect();
  }, fundido * 1000 + 300);
}

/** Toca lo de una zona (o para la música si no tiene). Si ya suena eso mismo, sigue sin cortarse. */
export function musicaPara(zona, { fundido } = {}) {
  if (zona !== zonaActual) descansando = null; // al cambiar de sitio, la música vuelve
  zonaActual = zona;
  const id = document.hidden || descansando === zona ? null : melodiaDeZona(zona);
  if (actual?.id === id && !actual.prueba) return;
  pararMusica(fundido);
  if (id) empezar(id);
}

/** Escuchar una melodía o canción desde Familia (sin zona). Otra vez la misma: para. Devuelve si suena. */
export function probarMelodia(id) {
  const sonaba = actual?.prueba && actual.id === id;
  pararMusica(0.3);
  if (sonaba || !existe(id, (x) => !!urlImagen(x))) return false;
  empezar(id, { prueba: true });
  return !!actual;
}

/** Vuelve a aplicar los ajustes (volumen, melodía o apagada) a lo que suena ahora. */
export function actualizarMusica() {
  if (actual?.prueba) return;
  if (actual && melodiaDeZona(zonaActual) === actual.id) fundir(actual, volumenDe(actual), 0.3);
  else musicaPara(zonaActual);
}

/** La voz avisa al empezar y al terminar de hablar: la música baja para que se le entienda bien. */
export function atenuarMusica(si) {
  if (hablando === si) return;
  hablando = si;
  if (actual) fundir(actual, volumenDe(actual), si ? 0.15 : 0.8);
}

/** Cambia la música sola según la pantalla que se ve en `raiz` (y se calla si la app pasa a segundo plano). */
export function vigilarMusica(raiz, { antes = antesDeCargar } = {}) {
  antesDeCargar = antes;
  const revisar = () => {
    const pantalla = raiz.firstElementChild;
    const zona = pantalla ? zonaDePantalla(pantalla.classList) : null;
    // Al irse a dormir, la música se apaga despacio.
    musicaPara(zona, { fundido: pantalla?.classList.contains('dormir') ? 3 : 0.8 });
  };
  new MutationObserver(revisar).observe(raiz, { childList: true });
  document.addEventListener('visibilitychange', () => musicaPara(zonaActual));
  revisar();
}
