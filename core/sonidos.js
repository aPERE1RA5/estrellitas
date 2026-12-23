// Efectos de sonido sintetizados con Web Audio: no necesitan archivos
// y funcionan sin conexión. Son suaves: el sonido de "casi" no es un error estridente.
import { ajustes } from './ajustes.js';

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

function nota(c, { frec, inicio = 0, dur = 0.15, tipo = 'sine', vol = 0.3, hasta }) {
  const t = c.currentTime + inicio;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = tipo;
  osc.frequency.setValueAtTime(frec, t);
  if (hasta) osc.frequency.exponentialRampToValueAtTime(hasta, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol * ajustes().volumen, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g).connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

const EFECTOS = {
  toque: (c) => nota(c, { frec: 660, dur: 0.06, tipo: 'triangle', vol: 0.15 }),
  acierto: (c) =>
    [523, 659, 784, 1047].forEach((f, i) => nota(c, { frec: f, inicio: i * 0.08, dur: 0.18, tipo: 'triangle' })),
  casi: (c) => {
    nota(c, { frec: 440, dur: 0.18, tipo: 'sine', vol: 0.2 });
    nota(c, { frec: 392, inicio: 0.16, dur: 0.25, tipo: 'sine', vol: 0.2 });
  },
  estrella: (c) =>
    [1319, 1568, 2093].forEach((f, i) => nota(c, { frec: f, inicio: i * 0.05, dur: 0.12, tipo: 'sine', vol: 0.15 })),
  fin: (c) =>
    [523, 659, 784, 659, 784, 1047].forEach((f, i) =>
      nota(c, { frec: f, inicio: i * 0.12, dur: i === 5 ? 0.5 : 0.14, tipo: 'triangle', vol: 0.25 })),
  compra: (c) => nota(c, { frec: 400, hasta: 1200, dur: 0.3, tipo: 'sine', vol: 0.25 }),
  // «Pop» de un globo: un golpecito agudo que cae rápido.
  pop: (c) => {
    nota(c, { frec: 900, hasta: 180, dur: 0.09, tipo: 'square', vol: 0.12 });
    nota(c, { frec: 1500, hasta: 300, dur: 0.06, tipo: 'triangle', vol: 0.12 });
  },
  // Juegos en familia: un «bup» suave (ahí no es), campanita (¡una diferencia!), muelle (la ficha rebota) y «puaj» (un calcetín).
  bup: (c) => nota(c, { frec: 220, hasta: 150, dur: 0.14, tipo: 'sine', vol: 0.25 }),
  campana: (c) => [1568, 3136, 2349].forEach((f, i) => nota(c, { frec: f, dur: 0.7 - i * 0.2, tipo: 'sine', vol: 0.16 - i * 0.05 })),
  muelle: (c) => [0, 0.14, 0.27, 0.38].forEach((t, i) => nota(c, { frec: 180 + i * 50, hasta: 620 + i * 70, inicio: t, dur: 0.13, tipo: 'triangle', vol: 0.24 - i * 0.04 })),
  puaj: (c) => {
    nota(c, { frec: 300, hasta: 120, dur: 0.28, tipo: 'sawtooth', vol: 0.1 });
    nota(c, { frec: 160, hasta: 90, inicio: 0.2, dur: 0.3, tipo: 'sawtooth', vol: 0.1 });
  },
};

export function sonar(nombre) {
  if (!ajustes().sonidos) return;
  const c = contexto();
  if (!c || !EFECTOS[nombre]) return;
  try {
    EFECTOS[nombre](c);
  } catch (e) {
    console.warn('Sonido', nombre, e);
  }
}

/** Una nota suelta, como de campanita (las flores que cantan en el reino). */
export function sonarNota(frec, dur = 0.5) {
  if (!ajustes().sonidos) return;
  const c = contexto();
  if (!c) return;
  nota(c, { frec, dur, tipo: 'triangle', vol: 0.3 });
  nota(c, { frec: frec * 2, dur: dur * 0.7, tipo: 'sine', vol: 0.1 });
}

/** Efectos que se pueden oír uno a uno en Familia → Sonido y voz (nombre en la app → su clave). */
export const NOMBRES_EFECTOS = { toque: 'Toque', acierto: 'Acierto', casi: 'Casi', estrella: 'Estrella', fin: 'Fin de sesión', compra: 'Compra', pop: 'Pop', bup: 'Bup', campana: 'Campanita', muelle: 'Muelle', puaj: '¡Puaj!' };

/** Suena un efecto aunque «Efectos de sonido» esté apagado (para probarlo desde Familia). */
export function probarEfecto(nombre) {
  const c = contexto();
  if (!c || !EFECTOS[nombre]) return;
  try { EFECTOS[nombre](c); } catch (e) { console.warn('Sonido', nombre, e); }
}
