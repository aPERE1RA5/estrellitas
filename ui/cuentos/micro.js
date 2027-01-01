// Soplar de verdad en los cuentos: escucha lo fuerte que suena el micrófono mientras le toca soplar. No se graba ni se manda nada, y se apaga en cuanto acaba.
// Solo si la familia lo ha encendido en Familia → Sonido y voz (ahí se pide el permiso, una vez).
const PIDE = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } };
export const hayMicro = () => !!globalThis.navigator?.mediaDevices?.getUserMedia;
/** Pide el permiso y lo suelta enseguida. Devuelve si se puede usar. */
export async function pidePermiso() { try { (await navigator.mediaDevices.getUserMedia(PIDE)).getTracks().forEach((t) => t.stop()); return true; } catch { return false; } }
/** Lo fuerte del soplido, de 0 a 1, a partir de las muestras: un soplo es ruido grave y seguido; una palabra suelta casi no cuenta. */
export function fuerzaDeSoplo(m) {
  let s = 0, bajo = 0, y = 0; for (const v of m) { s += v * v; y += (v - y) * 0.06; bajo += y * y; }
  const n = m.length || 1, r = Math.sqrt(s / n), g = Math.sqrt(bajo / n); return Math.max(0, Math.min(1, (0.4 * r + 1.6 * g - 0.035) / 0.16));
}
export async function abreMicro(ac) {
  const flujo = await navigator.mediaDevices.getUserMedia(PIDE), f = ac.createMediaStreamSource(flujo), a = ac.createAnalyser(); a.fftSize = 1024; f.connect(a); const m = new Float32Array(a.fftSize);
  return { fuerza: () => { a.getFloatTimeDomainData(m); return fuerzaDeSoplo(m); }, cierra: () => { f.disconnect(); flujo.getTracks().forEach((t) => t.stop()); } };
}
