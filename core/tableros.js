// Geometría de los tableros de «Jugamos en familia» (la oca y el parchís): solo cuentas, sin pantalla, para poder probarlas en Node.

// ------------------------------------------------------------------------------------------------ La oca: camino en espiral

/**
 * El camino de la oca: una cinta de ancho `w` que da dos vueltas y media hacia dentro en un tablero de `ancho` × `alto`, partida en `n`
 * casillas igual de largas. Empieza abajo a la izquierda y va hacia la derecha, como en el tablero de toda la vida.
 * Devuelve { casillas: [{ centro: [x, y], borde: [[x, y], …], esquina: [x, y] }], salida: [x, y], dentro: { x, y, ancho, alto }, fin: x donde acaba la última }.
 */
export function espiralOca({ ancho, alto, w, n = 62 }) {
  const m = w / 2;
  const [xl, xr, yt, yb] = [m, ancho - m, m, alto - m];
  const [R, r] = [1.9 * w, 0.9 * w]; // esquinas de la vuelta de fuera y de la de dentro
  const tramos = [];
  const recta = (a, b) => tramos.push({ largo: Math.hypot(b[0] - a[0], b[1] - a[1]), en: (t) => ({ p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], g: Math.atan2(b[1] - a[1], b[0] - a[0]) }) });
  // Todas las curvas giran hacia el mismo lado (a la izquierda del que camina): desde el ángulo g, un cuarto de vuelta.
  const curva = (cx, cy, radio, g) => tramos.push({ largo: (radio * Math.PI) / 2, en: (t) => { const a = g - (Math.PI / 2) * t; return { p: [cx - radio * Math.sin(a), cy + radio * Math.cos(a)], g: a }; } });
  const x0 = xl + 1.55 * w; // antes está la salida
  recta([x0, yb], [xr - R, yb]);
  curva(xr - R, yb - R, R, 0);
  recta([xr, yb - R], [xr, yt + R]);
  curva(xr - R, yt + R, R, -Math.PI / 2);
  recta([xr - R, yt], [xl + R, yt]);
  curva(xl + R, yt + R, R, -Math.PI);
  recta([xl, yt + R], [xl, yb - w - R]);
  curva(xl + R, yb - w - R, R, -1.5 * Math.PI);
  recta([xl + R, yb - w], [xr - w - r, yb - w]);
  curva(xr - w - r, yb - w - r, r, 0);
  recta([xr - w, yb - w - r], [xr - w, yt + w + r]);
  curva(xr - w - r, yt + w + r, r, -Math.PI / 2);
  recta([xr - w - r, yt + w], [xl + w + r, yt + w]);
  curva(xl + w + r, yt + w + r, r, -Math.PI);
  recta([xl + w, yt + w + r], [xl + w, yb - 2 * w - r]);
  curva(xl + w + r, yb - 2 * w - r, r, -1.5 * Math.PI);
  const fin = xl + w + r + (xr - xl - 3 * w - r) * 0.45;
  recta([xl + w + r, yb - 2 * w], [fin, yb - 2 * w]);

  const total = tramos.reduce((s, t) => s + t.largo, 0);
  const en = (s) => {
    let resto = Math.max(0, Math.min(total, s));
    for (const [i, t] of tramos.entries()) {
      if (resto <= t.largo || i === tramos.length - 1) return t.en(Math.min(1, resto / t.largo));
      resto -= t.largo;
    }
    return null;
  };
  // Punto a `d` del centro de la cinta (positivo = hacia fuera del tablero).
  const lado = (s, d) => { const { p, g } = en(s); return [p[0] - Math.sin(g) * d, p[1] + Math.cos(g) * d]; };
  const paso = total / n;
  const casillas = Array.from({ length: n }, (_, i) => {
    const [a, b] = [i * paso, (i + 1) * paso];
    const cortes = [0, 1, 2, 3, 4, 5, 6].map((k) => a + ((b - a) * k) / 6);
    return { centro: en((a + b) / 2).p, borde: [...cortes.map((s) => lado(s, m)), ...cortes.reverse().map((s) => lado(s, -m))], esquina: lado(a + paso * 0.24, m - w * 0.2) };
  });
  return { casillas, salida: [xl + w * 0.2, yb], dentro: { x: 2 * w, y: 2 * w, ancho: ancho - 4 * w, alto: alto - 5 * w }, fin, paso };
}

// ------------------------------------------------------------------------------------------------ El parchís: la cruz

/** El tablero de parchís es un cuadrado de 900; cada brazo tiene tres calles de 100 y ocho filas de casillas. */
export const LADO_PARCHIS = 900;
const FILA = 345 / 8;

/** Rectángulo { x, y, ancho, alto } de una casilla del camino (1…68, como en el tablero de verdad: la 1 abajo, y se sube). */
export function rectParchis(casilla) {
  // Cada brazo es igual al de abajo pero girado: 60…67 (calle izquierda, hacia fuera), 68 (el centro del borde) y 1…8 (calle derecha, hacia dentro).
  const giro = Math.floor(((casilla + 8) % 68) / 17); // 0 abajo, 1 derecha, 2 arriba, 3 izquierda
  const k = (casilla + 8) % 17; // 0…7 calle izquierda hacia fuera, 8 el centro, 9…16 calle derecha hacia dentro
  const fila = k < 8 ? k : k === 8 ? 7 : 16 - k; // 0 = junto al centro del tablero
  const calle = k < 8 ? 0 : k === 8 ? 1 : 2;
  return girar({ x: 300 + calle * 100, y: 555 + fila * FILA, ancho: 100, alto: FILA }, giro);
}
/** Esquinas de una casilla del camino: las que se tocan en los rincones de la cruz (8 y 9, 25 y 26…) van cortadas en diagonal. */
export function esquinasParchis(casilla) {
  const k = (casilla + 8) % 17;
  if (k !== 0 && k !== 16) {
    const { x, y, ancho, alto } = rectParchis(casilla);
    return [[x, y], [x + ancho, y], [x + ancho, y + alto], [x, y + alto]];
  }
  const [y, f] = [555, 555 + FILA];
  const puntos = k === 16 ? [[500, y], [555, y], [f, f], [500, f]] : [[400, y], [345, y], [900 - f, f], [400, f]];
  let giro = Math.floor(((casilla + 8) % 68) / 17);
  let p = puntos;
  for (; giro > 0; giro--) p = p.map(([a, b]) => [b, LADO_PARCHIS - a]);
  return p;
}
/** Dónde se pone la ficha en una casilla: el centro de sus esquinas. */
export const centroParchis = (casilla) => esquinasParchis(casilla).reduce(([x, y], [a, b]) => [x + a / 4, y + b / 4], [0, 0]);
/** Rectángulo de la casilla k (1…7) del pasillo de color de un lado del tablero (0 arriba, 1 derecha, 2 abajo, 3 izquierda). */
export const rectPasillo = (lado, k) => girar({ x: 400, y: 555 + (7 - k) * FILA, ancho: 100, alto: FILA }, GIRO[lado]);

const GIRO = [2, 1, 0, 3];
/** Un cuarto de vuelta en contra del reloj por cada `veces` (de abajo a la derecha, arriba y a la izquierda). */
function girar({ x, y, ancho, alto }, veces) {
  let c = { x, y, ancho, alto };
  for (let i = 0; i < veces; i++) c = { x: c.y, y: LADO_PARCHIS - c.x - c.ancho, ancho: c.alto, alto: c.ancho };
  return c;
}
/** Centro del círculo de la casa de cada lado: la que está junto a su casilla de salida. */
export const CASAS_PARCHIS = [[150, 150], [750, 150], [750, 750], [150, 750]];
/** Centro del triángulo de la meta de cada lado. */
export const METAS_PARCHIS = [[450, 385], [515, 450], [450, 515], [385, 450]];
