// El parchís («Jugamos en familia»): lógica pura. El tablero de toda la vida (68 casillas y un pasillo de 7 por color) con reglas suaves:
// se sale con cualquier número, se llega con el número exacto (si te pasas, rebotas) y la ficha comida solo rebota hasta el último seguro por el que pasó.
//
// El `progreso` de una ficha: 0 = en casa, 1…64 = casillas del camino (1 = su salida), 65…71 = su pasillo de color, 72 = la meta.
// El camino se repite cada 17 casillas, así que todos los jugadores se encuentran lo mismo, salgan de donde salgan.
export const PARCHIS = { casillas: 68, camino: 64, meta: 72 };
const SALIDA = [39, 22, 5, 56]; // casilla de salida de cada lado

/** Lados del tablero (0 arriba, 1 derecha, 2 abajo, 3 izquierda) según cuántos juegan: con dos, enfrente uno de otro. */
export const ladosParchis = (n) => (n === 2 ? [2, 0] : [2, 1, 0, 3].slice(0, n));

/** Número de la casilla (1…68) que es ese progreso para ese lado, o null si está en casa, en su pasillo o en la meta. */
export const casillaParchis = (lado, progreso) => (progreso >= 1 && progreso <= PARCHIS.camino ? ((SALIDA[lado] + progreso - 2) % PARCHIS.casillas) + 1 : null);

/** ¿Es un seguro (estrella)? Son las casillas 5, 12, 17, 22, 29, 34, 39, 46, 51, 56, 63 y 68: ahí nadie come a nadie. */
export const esSeguro = (casilla) => [5, 12, 0].includes(casilla % 17);
const seguroEn = (progreso) => progreso >= 1 && progreso <= PARCHIS.camino && esSeguro(casillaParchis(2, progreso));

/** Último seguro por el que pasó una ficha del camino: hasta ahí rebota si la comen (nunca vuelve a empezar). */
export function ultimoSeguro(progreso) {
  let p = progreso;
  while (p > 1 && !seguroEn(p)) p--;
  return p;
}

/** Fichas de un jugador que se pueden mover: todas las que no han llegado (salir de casa vale con cualquier número). */
export const movibles = (suyas) => suyas.flatMap((p, k) => (p < PARCHIS.meta ? [k] : []));

/**
 * Mover la ficha k del jugador j. No muta nada. `fichas`: [[progreso, progreso], …]; `lados`: el lado de cada jugador.
 * Devuelve { camino (progresos que pisa contando), rebota (se ha pasado de la meta), final, comidas: [{ j, k, a }], llega, gana, otra (un seis), fichas }.
 */
export function moverParchis(fichas, lados, j, k, dado) {
  const desde = fichas[j][k];
  const camino = [];
  // A la meta se llega con el número exacto: lo que sobra se vuelve atrás por el pasillo.
  const rebota = desde + dado > PARCHIS.meta;
  for (let n = 1; n <= dado; n++) camino.push(desde + n <= PARCHIS.meta ? desde + n : 2 * PARCHIS.meta - desde - n);
  const final = camino.at(-1);
  const nuevas = fichas.map((l) => [...l]);
  nuevas[j][k] = final;
  const comidas = [];
  const casilla = casillaParchis(lados[j], final);
  if (casilla && !esSeguro(casilla)) {
    fichas.forEach((suyas, otro) => otro !== j && suyas.forEach((p, i) => {
      if (casillaParchis(lados[otro], p) !== casilla) return;
      nuevas[otro][i] = ultimoSeguro(p);
      comidas.push({ j: otro, k: i, a: nuevas[otro][i] });
    }));
  }
  const gana = nuevas[j].every((p) => p === PARCHIS.meta);
  return { camino, final, comidas, rebota, llega: final === PARCHIS.meta, gana, otra: dado === 6 && !gana, fichas: nuevas };
}

/** Qué ficha mueve la tablet: «facil», cualquiera; «lista», la que más le conviene. */
export function jugadaParchis(fichas, lados, j, dado, nivel = 'facil', azar = Math.random) {
  const pueden = movibles(fichas[j]);
  if (nivel !== 'lista') return pueden[Math.floor(azar() * pueden.length)];
  const valor = (k) => {
    const m = moverParchis(fichas, lados, j, k, dado);
    return (m.llega ? 50 : 0) + m.comidas.length * 30 + (seguroEn(m.final) ? 10 : 0) - (seguroEn(fichas[j][k]) ? 6 : 0) + m.final / 10;
  };
  return pueden.reduce((a, b) => (valor(b) > valor(a) ? b : a));
}
