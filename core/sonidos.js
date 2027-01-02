// Efectos de sonido grabados de verdad (maderas, campanitas, arpa…; sonidos/efectos.json, hecho con tools/sones-app.py).
// Son suaves: el sonido de «casi» no es un error estridente. Se instalan con la app: funcionan sin conexión.
import { ajustes } from './ajustes.js';
import { cargarBanco, notaCercana } from './banco.js';

let ctx = null;

export function contexto() {
  if (!ctx) {
    const AC = self.AudioContext || self.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume().catch(() => {}); // parado por el navegador o por la tablet (una llamada, otra app)
  return ctx;
}

/** Llamar en el primer toque: los navegadores exigen un gesto para activar el audio. */
export function desbloquearSonido() {
  contexto();
}

let banco = null; // { nombre → grabación } cuando ya ha llegado
const turno = {}; // «toque-1», «toque-2»…: tomas que se turnan para que lo que suena a menudo no canse

/** Trae los efectos (al arrancar, en reposo). Mientras no llegan, la app va igual, en silencio. */
export async function prepararSonidos() {
  try { banco = await cargarBanco('efectos'); } catch (e) { console.warn('Efectos de sonido', e); }
}

function tocar(c, grabacion, { ritmo = 1, vol = 1, dur = null } = {}) {
  const f = c.createBufferSource();
  const g = c.createGain();
  f.buffer = grabacion;
  f.playbackRate.value = ritmo;
  g.gain.value = vol * ajustes().volumen;
  f.connect(g).connect(c.destination);
  f.start();
  if (dur) { // una nota más corta que su grabación: se apaga suave
    g.gain.setTargetAtTime(0, c.currentTime + dur, 0.12);
    f.stop(c.currentTime + dur + 0.8);
  }
}

function efecto(nombre) {
  const c = contexto();
  if (!c || !(nombre in NOMBRES_EFECTOS)) return;
  if (!banco) { // aún no han llegado: si llegan enseguida suena; un sonido tarde despistaría
    const pedido = Date.now();
    prepararSonidos().then(() => { if (banco && Date.now() - pedido < 400) efecto(nombre); });
    return;
  }
  const tomas = banco[nombre] ? [nombre] : Object.keys(banco).filter((k) => k.startsWith(`${nombre}-`));
  if (!tomas.length) return;
  turno[nombre] = ((turno[nombre] ?? -1) + 1) % tomas.length;
  try { tocar(c, banco[tomas[turno[nombre]]]); } catch (e) { console.warn('Sonido', nombre, e); }
}

export function sonar(nombre) {
  if (ajustes().sonidos) efecto(nombre);
}

/** Una nota suelta, como de campanita (las flores que cantan en el reino). */
export function sonarNota(frec, dur = 0.5) {
  if (!ajustes().sonidos) return;
  const c = contexto();
  const n = c && banco && notaCercana(banco, 'nota', frec);
  if (n) tocar(c, n.grabacion, { ritmo: n.ritmo, dur });
}

/** Efectos que se pueden oír uno a uno en Familia → Sonido y voz (nombre en la app → su clave). */
export const NOMBRES_EFECTOS = { toque: 'Toque', acierto: 'Acierto', casi: 'Casi', estrella: 'Estrella', fin: 'Fin de sesión', compra: 'Compra', pop: 'Pop', bup: 'Bup', campana: 'Campanita', muelle: 'Muelle', puaj: '¡Puaj!',
  come: 'Mordisco', agua: 'Agua', espuma: 'Burbujas', cepillo: 'Cepillo', camara: 'Cámara de fotos', gato: 'Gatito', perro: 'Perrito', pajaro: 'Pajarito' };

/** Suena un efecto aunque «Efectos de sonido» esté apagado (para probarlo desde Familia). */
export const probarEfecto = efecto;
