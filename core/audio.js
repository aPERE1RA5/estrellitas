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
    const r = await fetch(`audio/${id}.mp3`);
    const tipo = r.headers.get('content-type') || '';
    if (!r.ok || tipo.includes('text/html')) throw new Error('no existe');
    const url = URL.createObjectURL(await r.blob());
    urls.set(id, url);
    return url;
  } catch {
    ausentes.add(id);
    return null;
  }
}

/** Corta lo que se esté diciendo. */
export function callar() {
  turno++;
  if (reproductor) {
    reproductor.pause();
    reproductor = null;
  }
  if ('speechSynthesis' in self) speechSynthesis.cancel();
  atenuarMusica(false);
}

/**
 * Dice una frase. Devuelve una promesa que se resuelve al terminar.
 * opciones: { audio: id explícito, idioma: 'es-ES' }
 */
export function decir(texto, opciones = {}) {
  if (!texto || !ajustes().voz) return Promise.resolve();
  callar();
  const miTurno = turno;
  let fin;
  fin = decirTurno(texto, opciones, miTurno, () => fin);
  ultima = fin;
  return fin;
}

// Fin de la última frase pedida. Si una frase se corta porque llega otra (un toque, la pregunta siguiente…), quien la esperaba
// (un juego que va a cambiar de pantalla) no sigue hasta que acabe la última: así la pantalla no cambia antes de que la voz termine
// y las voces de dos pantallas no se mezclan (nota 8 del modo prueba).
let ultima = null;

async function decirTurno(texto, { audio, idioma = 'es-ES' }, miTurno, miFin) {
  const url = ajustes().vozGrabada === false ? null : await urlGrabacion(audio || idAudio(texto));
  if (miTurno === turno) { // sigue siendo la última frase pedida
    atenuarMusica(true); // la música de fondo baja mientras habla
    await (url ? reproducir(url) : hablar(texto, idioma));
    if (miTurno === turno) {
      atenuarMusica(false);
      return;
    }
  }
  // Se pidió otra frase mientras tanto (o se cortó esta): esperar a la última (si no hay otra, no espera nada).
  while (ultima && ultima !== miFin()) {
    const u = ultima;
    await u;
    if (ultima === u) break;
  }
}

function reproducir(url) {
  return new Promise((resolver) => {
    const a = new Audio(url);
    a.volume = ajustes().volumen;
    reproductor = a;
    a.onended = a.onerror = a.onpause = () => resolver();
    a.play().catch(() => resolver());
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
