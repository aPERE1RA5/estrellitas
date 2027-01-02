// Las barras de la mascota (como los tamagotchis de antes): comida, baño, pelo, juego y sueño bajan con las horas y se llenan al cuidarla.
// Lógica pura, aparte de core/cuidar.js porque el mapa la usa al arrancar.
//
// Nunca castigan: no bajan de MINIMO, no enferma, no se va, no se pierde ningún corazón y da igual pasar un día o un mes sin jugar.
//   estado/cuidados.gato.al = { come: <momento en que la barra estaba llena>, … }
const HORA = 3600e3;
/** Horas que tarda cada barra en pasar de llena a su mínimo. */
export const HORAS = { come: 6, pelota: 9, duerme: 14, cepillo: 24, bano: 36 };
export const MINIMO = 0.12;
/** Por debajo de esto lo pide (dibujo en un globo). */
export const BAJA = 0.35;
/** Cómo llega una mascota nueva: con ganas de comer, para que haya algo que hacer. */
const AL_LLEGAR = { come: 0.3, pelota: 0.5, duerme: 0.8, cepillo: 0.7, bano: 0.6 };
/** Jugar a la pelota da hambre y ensucia un poco. */
const GASTA = { pelota: { come: 0.12, bano: 0.15, cepillo: 0.12, duerme: 0.1 } };

const paso = (id) => (HORAS[id] * HORA) / (1 - MINIMO); // de 1 a 0, para que llegue a MINIMO en sus horas
const llenaEn = (id, nivel, ahora) => ahora - (1 - nivel) * paso(id);

/** Cuánto hay en una barra, de MINIMO a 1. Sin apuntar todavía, llena. */
export function nivel(c, id, ahora = Date.now()) {
  const t = c?.al?.[id];
  return Number.isFinite(t) ? Math.min(1, Math.max(MINIMO, 1 - (ahora - t) / paso(id))) : 1;
}
export const colorBarra = (n) => (n > 0.65 ? 'verde' : n > BAJA ? 'amarilla' : 'naranja');
/** Lo que más necesita ahora (la barra más baja), o null si todas van bien. */
export function quePide(c, ahora = Date.now()) {
  const [id, n] = Object.keys(HORAS).map((x) => [x, nivel(c, x, ahora)]).reduce((a, b) => (b[1] < a[1] ? b : a));
  return n <= BAJA ? id : null;
}
/** Sus barras el primer día. */
export const alLlegar = (ahora = Date.now()) => Object.fromEntries(Object.entries(AL_LLEGAR).map(([id, n]) => [id, llenaEn(id, n, ahora)]));
/** Las barras después de un cuidado: la suya, llena. */
export function trasCuidar(c, cual, ahora = Date.now()) {
  const al = { ...(c?.al || alLlegar(ahora)), [cual]: ahora };
  for (const [id, n] of Object.entries(GASTA[cual] || {})) al[id] = llenaEn(id, Math.max(MINIMO, nivel({ al }, id, ahora) - n), ahora);
  return al;
}
