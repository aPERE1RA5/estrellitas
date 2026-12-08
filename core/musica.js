// Música de ambiente compuesta para la app y tocada con Web Audio (como los efectos):
// sin archivos, sin derechos de autor y sin conexión. Suena solo en el inicio, el mapa,
// el taller y «Jugamos en familia» (nunca mientras aprende), baja sola cuando habla la voz
// y se apaga despacio al irse a dormir. La familia la apaga o elige melodía por zona en Familia.
import { ajustes } from './ajustes.js';
import { contexto } from './sonidos.js';

/** Zonas con música: qué pantallas (clases de `.pantalla`) cuentan como cada una. */
export const ZONAS = {
  inicio: { nombre: 'Pantalla de inicio (y crear su personaje)', pantallas: ['bienvenida', 'crear-avatar'] },
  mapa: { nombre: 'Mapa', pantallas: ['inicio'] },
  taller: { nombre: 'Taller (pintar, colorear, construir)', pantallas: ['taller', 'pintar', 'colorear-libre', 'construir-libre', 'colorear-personaje'] },
  mesa: { nombre: 'Jugamos en familia', pantallas: ['en-familia'] },
};

/** Melodía elegida por defecto en cada zona. */
export const MUSICA_POR_DEFECTO = { inicio: 'cajita', mapa: 'paseo', taller: 'acuarela', mesa: 'fiesta' };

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

/** Melodía que suena en una zona según los ajustes (null = ninguna). */
export function melodiaDeZona(zona, aj = ajustes()) {
  if (!zona || aj.musica === false) return null;
  const id = { ...MUSICA_POR_DEFECTO, ...(aj.musicaZonas || {}) }[zona];
  return MELODIAS[id] ? id : null;
}

/** Zona de una pantalla según sus clases (null = sin música: aprender, álbum, Familia, dormir…). */
export function zonaDePantalla(clases) {
  for (const [zona, { pantallas }] of Object.entries(ZONAS)) if (pantallas.some((p) => clases.contains(p))) return zona;
  return null;
}

// --- Instrumentos: un oscilador (o dos) con envolvente. Suaves: nada estridente.
export function tocarNota(c, destino, { frec, t, dur, timbre, vol }) {
  const capas = {
    cajita: [['sine', 1, 1, 1.4], ['sine', 4, 0.12, 0.35]],
    campanita: [['sine', 1, 1, 1.8], ['sine', 2.76, 0.18, 0.6]],
    marimba: [['sine', 1, 1.7, 0.55], ['sine', 4, 0.25, 0.12]],
    pizzicato: [['triangle', 1, 1.8, 0.3]],
    flauta: [['triangle', 1, 0.55, null]],
    suave: [['sine', 1, 0.5, null]],
  }[timbre];
  for (const [tipo, mult, v, caida] of capas) {
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = tipo;
    osc.frequency.value = frec * mult;
    const pico = vol * v;
    g.gain.setValueAtTime(0.0001, t);
    // Con `caida`: golpe y se apaga solo (cajita, marimba…). Sin ella: sostenida mientras dura la nota.
    const ataque = caida ? 0.008 : 0.06;
    g.gain.exponentialRampToValueAtTime(pico, t + ataque);
    const fin = caida ? t + Math.min(caida, dur * 1.6 + 0.1) : t + Math.max(dur * 0.92, ataque + 0.05);
    if (caida) g.gain.exponentialRampToValueAtTime(0.0001, fin);
    else { g.gain.setValueAtTime(pico, fin - 0.04); g.gain.exponentialRampToValueAtTime(0.0001, fin + 0.15); }
    osc.connect(g).connect(destino);
    osc.start(t);
    osc.stop(fin + 0.2);
  }
}

const VOLUMEN_BASE = 0.22; // por debajo de los efectos y de la voz
const ATENUADA = 0.3; // mientras habla la voz, la música baja a un 30 %

let actual = null; // { id, salida, reloj, pistas }
let zonaActual = null;
let hablando = false;

const volumenObjetivo = () => VOLUMEN_BASE * (ajustes().volumenMusica ?? 0.5) * (hablando ? ATENUADA : 1);

function empezar(id) {
  const c = contexto();
  if (!c) return;
  const m = MELODIAS[id];
  const salida = c.createGain();
  const filtro = c.createBiquadFilter(); // quita los agudos ásperos
  filtro.type = 'lowpass';
  filtro.frequency.value = 3200;
  salida.gain.setValueAtTime(0.0001, c.currentTime);
  salida.gain.exponentialRampToValueAtTime(Math.max(volumenObjetivo(), 0.0001), c.currentTime + 1.2);
  salida.connect(filtro).connect(c.destination);
  const seg = 60 / m.bpm;
  const inicio = c.currentTime + 0.15;
  const pistas = [
    { notas: leerPartitura(m.voz), timbre: m.timbre, vol: 0.5, i: 0, t: inicio },
    { notas: leerPartitura(m.bajo), timbre: m.timbreBajo, vol: 0.38, i: 0, t: inicio },
  ];
  // Programa las notas un poco por delante (así no se entrecorta aunque el navegador vaya cargado).
  const programar = () => {
    const hasta = c.currentTime + 0.5;
    for (const p of pistas) {
      while (p.t < hasta) {
        const n = p.notas[p.i];
        if (n.frec) tocarNota(c, salida, { frec: n.frec, t: p.t, dur: n.dur * seg, timbre: p.timbre, vol: p.vol });
        p.t += n.dur * seg;
        p.i = (p.i + 1) % p.notas.length;
      }
    }
  };
  programar();
  actual = { id, salida, reloj: setInterval(programar, 120) };
  document.documentElement.dataset.musica = id; // lo que suena (para la prueba en navegador)
}

/** Para la música con un fundido (en segundos). */
export function pararMusica(fundido = 0.8) {
  if (!actual) return;
  const { salida, reloj } = actual;
  actual = null;
  clearInterval(reloj);
  document.documentElement.dataset.musica = '';
  const c = contexto();
  if (!c) return;
  const t = c.currentTime;
  salida.gain.cancelScheduledValues(t);
  salida.gain.setValueAtTime(Math.max(salida.gain.value, 0.0001), t);
  salida.gain.exponentialRampToValueAtTime(0.0001, t + fundido);
  setTimeout(() => salida.disconnect(), fundido * 1000 + 300);
}

/** Toca la melodía de una zona (o para la música si la zona no tiene). Si ya suena esa, sigue sin cortarse. */
export function musicaPara(zona, { fundido } = {}) {
  zonaActual = zona;
  const id = document.hidden ? null : melodiaDeZona(zona);
  if (actual?.id === id && !actual.prueba) return;
  pararMusica(fundido);
  if (id) empezar(id);
}

/** Escuchar una melodía desde Familia (sin zona). Devuelve si ha empezado a sonar. */
export function probarMelodia(id) {
  const sonaba = actual?.prueba && actual.id === id;
  pararMusica(0.3);
  if (sonaba || !MELODIAS[id]) return false;
  empezar(id);
  if (actual) actual.prueba = true;
  return true;
}

/** Vuelve a aplicar los ajustes (volumen, melodía o apagada) a lo que suena ahora. */
export function actualizarMusica() {
  if (actual?.prueba) return;
  if (actual && melodiaDeZona(zonaActual) === actual.id) {
    const c = contexto();
    actual.salida.gain.setTargetAtTime(Math.max(volumenObjetivo(), 0.0001), c.currentTime, 0.1);
  } else musicaPara(zonaActual);
}

/** La voz avisa al empezar y al terminar de hablar: la música baja para que se le entienda bien. */
export function atenuarMusica(si) {
  if (hablando === si) return;
  hablando = si;
  if (!actual) return;
  const c = contexto();
  actual.salida.gain.setTargetAtTime(Math.max(volumenObjetivo(), 0.0001), c.currentTime, si ? 0.08 : 0.4);
}

/** Cambia la música sola según la pantalla que se ve en `raiz` (y se calla si la app pasa a segundo plano). */
export function vigilarMusica(raiz) {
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
