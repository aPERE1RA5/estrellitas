// Geometría sencilla para los juegos de trazar y de unir puntos. Funciones puras (se prueban en Node).
// Los puntos son [x, y] en una caja de 0 a 100.

export const distancia = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

/** Longitud de una polilínea. */
export function longitud(puntos) {
  let total = 0;
  for (let i = 1; i < puntos.length; i++) total += distancia(puntos[i - 1], puntos[i]);
  return total;
}

/** Reparte los puntos de una polilínea a intervalos iguales (`paso`), para seguirla con fluidez. */
export function remuestrear(puntos, paso = 1) {
  if (puntos.length < 2) return puntos.map((p) => [...p]);
  const res = [[...puntos[0]]];
  let desde = [...puntos[0]];
  let resto = paso;
  for (let i = 1; i < puntos.length; i++) {
    const hasta = puntos[i];
    let d = distancia(desde, hasta);
    while (d >= resto) {
      const t = resto / d;
      desde = [desde[0] + (hasta[0] - desde[0]) * t, desde[1] + (hasta[1] - desde[1]) * t];
      res.push(desde);
      d = distancia(desde, hasta);
      resto = paso;
    }
    resto -= d;
    desde = [...hasta];
  }
  const ultimo = puntos.at(-1);
  if (distancia(res.at(-1), ultimo) > paso * 0.3) res.push([...ultimo]);
  return res;
}

/**
 * Seguir un trazo con el dedo o el lápiz. `i` es hasta dónde se ha llegado.
 * Se mira solo cerca de `i` (la «ventana»): así no se puede saltar a otra parte del dibujo
 * que pase cerca (en una espiral, un bucle o una cruz).
 * Devuelve { dentro, indice }: `dentro` = el punto q está dentro del camino; `indice` = nuevo progreso (nunca retrocede).
 */
export function seguir(trazo, i, q, tolerancia, ventana = 18) {
  let dentro = false;
  let indice = i;
  const desde = Math.max(0, i - ventana);
  const hasta = Math.min(trazo.length - 1, i + ventana);
  for (let j = desde; j <= hasta; j++) {
    if (distancia(trazo[j], q) <= tolerancia) {
      dentro = true;
      if (j > indice) indice = j;
    }
  }
  return { dentro, indice };
}

/** Índice del punto de la lista más cercano a q dentro del radio, o -1. */
export function puntoCercano(puntos, q, radio) {
  let mejor = -1;
  let mejorD = radio;
  puntos.forEach((p, k) => {
    const d = distancia(p, q);
    if (d <= mejorD) {
      mejor = k;
      mejorD = d;
    }
  });
  return mejor;
}

/** Centro (media) de una lista de puntos. */
export function centro(puntos) {
  const n = puntos.length || 1;
  return [puntos.reduce((s, p) => s + p[0], 0) / n, puntos.reduce((s, p) => s + p[1], 0) / n];
}
