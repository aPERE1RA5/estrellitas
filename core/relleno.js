// Lógica pura (sin pantalla) para «Colorear mis personajes»: convertir una imagen en un dibujo de líneas y rellenar zonas.
// Todo trabaja sobre listas planas de píxeles, para poder probarlo sin navegador (tools/pruebas.mjs).

/**
 * Bordes de una imagen RGBA (ancho × alto): 1 donde el color cambia de golpe entre vecinos (contornos de las figuras,
 * ojos, ropa…) y 0 en el resto. `umbral`: más alto = menos líneas (valores útiles: 40 detallado, 70 normal, 110 simple).
 * `mascara` (opcional): 1 dentro del personaje; su silueta también se marca como borde.
 */
export function bordes(rgba, ancho, alto, umbral = 70, mascara = null, paso = 1) {
  const sal = new Uint8Array(ancho * alto);
  const px = (x, y, c) => rgba[((y * ancho) + x) * 4 + c];
  // `paso`: a qué distancia se comparan los vecinos (2 o 3 detecta también los bordes suaves de imágenes ampliadas).
  for (let y = paso; y < alto - paso; y++) {
    for (let x = paso; x < ancho - paso; x++) {
      let g = 0;
      for (let c = 0; c < 3; c++) {
        const d = Math.abs(px(x + paso, y, c) - px(x - paso, y, c)) + Math.abs(px(x, y + paso, c) - px(x, y - paso, c));
        if (d > g) g = d;
      }
      if (g > umbral) sal[y * ancho + x] = 1;
    }
  }
  if (mascara) {
    for (let y = 0; y < alto; y++) {
      for (let x = 0; x < ancho; x++) {
        const i = y * ancho + x;
        if (!mascara[i]) continue;
        const fuera = x === 0 || y === 0 || x === ancho - 1 || y === alto - 1
          || !mascara[i - 1] || !mascara[i + 1] || !mascara[i - ancho] || !mascara[i + ancho];
        if (fuera) sal[i] = 1;
      }
    }
  }
  return sal;
}

/** Hace más gruesa una marca (1 = marcado): `veces` píxeles hacia cada lado, solo donde `permitido` (o en todas partes). */
export function engordar(marca, ancho, alto, veces = 1, permitido = null) {
  let actual = marca;
  for (let k = 0; k < veces; k++) {
    const sig = new Uint8Array(actual);
    for (let y = 0; y < alto; y++) {
      for (let x = 0; x < ancho; x++) {
        const i = y * ancho + x;
        if (sig[i] || (permitido && !permitido[i])) continue;
        if ((x > 0 && actual[i - 1]) || (x < ancho - 1 && actual[i + 1]) || (y > 0 && actual[i - ancho]) || (y < alto - 1 && actual[i + ancho])) sig[i] = 1;
      }
    }
    actual = sig;
  }
  return actual;
}

/**
 * Relleno por inundación: la zona (1 = dentro) que contiene el punto (x, y) sin cruzar `barrera` (1 = línea o fuera del
 * personaje). Si el punto cae en una barrera, devuelve una zona vacía. Algoritmo de líneas (rápido para zonas grandes).
 */
export function rellenar(barrera, ancho, alto, x, y) {
  const zona = new Uint8Array(ancho * alto);
  if (x < 0 || y < 0 || x >= ancho || y >= alto || barrera[y * ancho + x]) return zona;
  const pila = [[x, y]];
  while (pila.length) {
    const [px, py] = pila.pop();
    let izq = px;
    while (izq > 0 && !barrera[py * ancho + izq - 1] && !zona[py * ancho + izq - 1]) izq--;
    let der = px;
    while (der < ancho - 1 && !barrera[py * ancho + der + 1] && !zona[py * ancho + der + 1]) der++;
    if (zona[py * ancho + px]) continue;
    for (let i = izq; i <= der; i++) zona[py * ancho + i] = 1;
    for (const ny of [py - 1, py + 1]) {
      if (ny < 0 || ny >= alto) continue;
      let dentro = false;
      for (let i = izq; i <= der; i++) {
        const libre = !barrera[ny * ancho + i] && !zona[ny * ancho + i];
        if (libre && !dentro) pila.push([i, ny]);
        dentro = libre;
      }
    }
  }
  return zona;
}

/** Número de píxeles marcados. */
export const contar = (marca) => marca.reduce((n, v) => n + (v ? 1 : 0), 0);

/**
 * Fondo exterior de una imagen RGBA sobre blanco: 1 en los píxeles casi blancos conectados con los bordes de la imagen
 * (así un personaje subido con fondo blanco, o recortado con su fondo transparente, queda bien separado; los blancos
 * de dentro —ojos, dientes— no cuentan). `umbral`: cuánto de blanco es «casi blanco» (0-255).
 */
export function fondoExterior(rgba, ancho, alto, umbral = 236) {
  const barrera = new Uint8Array(ancho * alto);
  for (let i = 0; i < ancho * alto; i++) {
    barrera[i] = rgba[i * 4] > umbral && rgba[i * 4 + 1] > umbral && rgba[i * 4 + 2] > umbral ? 0 : 1;
  }
  const fuera = new Uint8Array(ancho * alto);
  const semillas = [];
  for (let x = 0; x < ancho; x += 7) semillas.push([x, 0], [x, alto - 1]);
  for (let y = 0; y < alto; y += 7) semillas.push([0, y], [ancho - 1, y]);
  for (const [x, y] of semillas) {
    if (fuera[y * ancho + x] || barrera[y * ancho + x]) continue;
    const zona = rellenar(barrera, ancho, alto, x, y);
    for (let i = 0; i < zona.length; i++) if (zona[i]) fuera[i] = 1;
  }
  return fuera;
}
