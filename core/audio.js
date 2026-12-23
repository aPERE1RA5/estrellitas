// Voz: reproduce /audio/<id>.mp3 si existe; si no, usa la voz del navegador.
//
// Al publicar, el workflow genera audio/lista.txt con la lista de grabaciones (compacta: ver leerLista en frases.js),
// así la app sabe cuáles existen sin pedir archivos que no están.
// En local, sin ese índice, se prueba a descargar el archivo y se recuerda si falta.
import { ajustes } from './ajustes.js';
import { idAudio, leerLista } from './frases.js';
import { atenuarMusica } from './musica.js';

let indice = null; // Set de ids disponibles, o null si no hay índice
const urls = new Map(); // id -> objectURL ya descargado
const ausentes = new Set();
let reproductor = null;
let turno = 0; // para cancelar frases anteriores

export async function iniciarAudio() {
  try {
    const r = await fetch('audio/lista.txt');
    const tipo = r.headers.get('content-type') || '';
    if (r.ok && !tipo.includes('text/html')) indice = new Set(leerLista(await r.text()));
  } catch {
    indice = null;
  }
  // Las voces del navegador se cargan de forma asíncrona.
  if ('speechSynthesis' in self) speechSynthesis.getVoices();
}

/** ¿Hay grabación para este id? (true/false; sin índice, lo comprueba descargando) */
export async function hayGrabacion(id) {
  if (indice) return indice.has(id);
  return !!(await urlGrabacion(id));
}

async function urlGrabacion(id) {
  if (urls.has(id)) return urls.get(id);
  if (ausentes.has(id) || (indice && !indice.has(id))) return null;
  try {
    // Se descarga con fetch (y no directamente con <audio>) para que funcione
    // bien con la caché del service worker también en Safari/iPad.
    const r = await fetch(`audio/${id}.mp3`, { signal: AbortSignal.timeout(5000) }); // si no llega, no se espera para siempre
    const tipo = r.headers.get('content-type') || '';
    if (r.status === 404 || (r.ok && tipo.includes('text/html'))) ausentes.add(id); // no existe de verdad: no se vuelve a pedir
    if (!r.ok || tipo.includes('text/html')) return null;
    const url = URL.createObjectURL(await r.blob());
    urls.set(id, url);
    return url;
  } catch {
    return null; // sin conexión un momento: esta vez la dice la voz del navegador y otra vez se intentará
  }
}

/** Corta lo que se esté diciendo. */
export function callar() {
  turno++;
  pendiente++; // lo que esperaba su turno se descarta
  if (reproductor) {
    reproductor.pause();
    reproductor = null;
  }
  acabarFrase?.();
  if ('speechSynthesis' in self) speechSynthesis.cancel();
  atenuarMusica(false);
}

/**
 * Dice una frase. Devuelve una promesa que se resuelve al terminar.
 * opciones: { audio: id explícito, idioma: 'es-ES' }
 */
export function decir(texto, opciones = {}) {
  if (!texto || !ajustes().voz) return Promise.resolve();
  // Una frase que está sonando NO se corta sola porque llegue otra (la pantalla que cambia, el juego que sigue…): la nueva espera su turno.
  // Solo se corta si ella ha tocado la pantalla desde que empezó (está actuando) o con callar() (salir de la pantalla).
  if (sonando && !tocado) return encolar(texto, opciones);
  return decirYa(texto, opciones);
}

let sonando = false; // hay una frase sonando ahora mismo
let finSonando = null; // promesa que se resuelve cuando acaba (o se corta)
let tocado = false; // ella ha tocado la pantalla desde que empezó la frase
let pendiente = 0; // número de la última frase en espera (solo vale la última)
if (typeof addEventListener === 'function') addEventListener('pointerdown', () => { tocado = true; }, true);

function encolar(texto, opciones) {
  const mia = ++pendiente;
  const p = (async () => {
    await finSonando;
    if (mia === pendiente) return decirYa(texto, opciones);
    while (ultima && ultima !== p) { // la sustituyó otra frase más reciente: espera a esa
      const u = ultima;
      await u;
      if (ultima === u) break;
    }
  })();
  ultima = p;
  return p;
}

function decirYa(texto, opciones) {
  callar();
  const miTurno = turno;
  // Desde que se pide ya cuenta como «sonando» (así una segunda frase pedida enseguida espera, en vez de cortarla).
  let acabada;
  const mia = new Promise((r) => { acabada = r; });
  sonando = true;
  tocado = false;
  finSonando = mia;
  const soltar = () => { if (finSonando === mia) sonando = false; acabada(); };
  let fin;
  fin = decirTurno(texto, opciones, miTurno, () => fin, soltar);
  ultima = fin;
  return fin;
}

// Fin de la última frase pedida. Si una frase se corta porque llega otra (un toque, la pregunta siguiente…), quien la esperaba
// (un juego que va a cambiar de pantalla) no sigue hasta que acabe la última: así la pantalla no cambia antes de que la voz termine
// y las voces de dos pantallas no se mezclan (nota 8 del modo prueba).
let ultima = null;

async function decirTurno(texto, { audio, idioma = 'es-ES' }, miTurno, miFin, soltar) {
  const url = ajustes().vozGrabada === false ? null : await urlGrabacion(audio || idAudio(texto));
  if (miTurno === turno) { // sigue siendo la última frase pedida
    atenuarMusica(true); // la música de fondo baja mientras habla
    await (url ? reproducir(url) : hablar(texto, idioma));
    soltar();
    if (miTurno === turno) {
      atenuarMusica(false);
      return;
    }
  }
  soltar();
  // Se pidió otra frase mientras tanto (o se cortó esta): esperar a la última (si no hay otra, no espera nada).
  while (ultima && ultima !== miFin()) {
    const u = ultima;
    await u;
    if (ultima === u) break;
  }
}

// Un solo reproductor para todas las frases: Chrome tiene un tope de reproductores a la vez y, con uno nuevo por frase, en una partida
// larga (la oca cuenta cada casilla) llegaba a él y la voz se callaba.
let altavoz = null;
const PARADA_MS = 3000; // una grabación que no avanza en este tiempo se da por terminada: quien la espera (un juego) nunca se queda bloqueado

let acabarFrase = null; // da por terminada la frase que suena (y suelta a quien la espera)

function reproducir(url) {
  return new Promise((resolver) => {
    acabarFrase?.();
    const a = (altavoz ||= new Audio());
    const acabar = () => {
      if (acabarFrase !== acabar) return;
      acabarFrase = null;
      clearInterval(vigia);
      if (reproductor === a) reproductor = null;
      resolver();
    };
    acabarFrase = acabar;
    reproductor = a;
    a.src = url;
    a.volume = ajustes().volumen;
    // Los avisos llegan un poco después: el de la frase anterior (mismo reproductor) no cuenta para esta.
    a.onended = () => { if (a.ended) acabar(); };
    a.onpause = () => { if (a.paused) acabar(); };
    a.onerror = () => { if (a.error) acabar(); };
    let [punto, desde] = [-1, performance.now()];
    const vigia = setInterval(() => {
      if (a.currentTime !== punto) { punto = a.currentTime; desde = performance.now(); return; }
      if (performance.now() - desde < PARADA_MS) return;
      altavoz = null; // se ha quedado parado: la frase siguiente estrena reproductor
      a.pause();
      acabar();
    }, 500);
    a.play().catch(acabar);
  });
}

const normalizarIdioma = (lang) => lang.replace('_', '-');

/** Voces del navegador para un idioma ("es" = cualquier español), de mejor a peor. */
export function listarVoces(idioma = 'es-ES') {
  if (!('speechSynthesis' in self)) return [];
  const base = idioma.slice(0, 2);
  const puntos = (v) => {
    const lang = normalizarIdioma(v.lang);
    let p = 0;
    if (lang === idioma) p += 4; // español de España antes que otros
    if (v.localService) p += 2; // funciona sin conexión
    if (/enhanced|premium|neural|natural|mejorad/i.test(v.name)) p += 3; // voces de más calidad
    if (/google|samsung/i.test(v.name)) p += 1; // las habituales en la Galaxy Tab
    return p;
  };
  return speechSynthesis.getVoices()
    .filter((v) => normalizarIdioma(v.lang).startsWith(base))
    .sort((a, b) => puntos(b) - puntos(a));
}

function elegirVoz(idioma) {
  const voces = listarVoces(idioma);
  // La voz elegida en Familia (solo para español: el inglés usa su propia voz).
  const elegida = idioma.startsWith('es') && ajustes().vozNombre;
  return (elegida && voces.find((v) => v.voiceURI === elegida)) || voces[0] || null;
}

function hablar(texto, idioma) {
  if (!('speechSynthesis' in self)) return Promise.resolve();
  return new Promise((resolver) => {
    const u = new SpeechSynthesisUtterance(texto);
    u.lang = idioma;
    const voz = elegirVoz(idioma);
    if (voz) u.voice = voz;
    u.rate = ajustes().velocidadVoz;
    u.pitch = 1.1;
    u.volume = 1;
    // Algunos navegadores no disparan "onend": se pone un tope de tiempo.
    const tope = setTimeout(resolver, 1500 + texto.length * 120);
    u.onend = u.onerror = () => {
      clearTimeout(tope);
      resolver();
    };
    speechSynthesis.speak(u);
  });
}
