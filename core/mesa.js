// Juegos de mesa en familia («Jugamos en familia»): lógica pura, sin pantalla, para poder probarla en Node.
//
// Son juegos libres, como pintar: no dan estrellas, no guardan progreso y nadie pierde nada. Se juega por turnos
// entre 2 y 4 jugadores (personas o la tablet). La tablet tiene dos maneras de jugar: «facil» (se equivoca a menudo
// y deja ganar) y «lista» (juega bien, pero sin ser perfecta). Todas las funciones con azar reciben `azar()`.

const elegirUno = (lista, azar) => lista[Math.floor(azar() * lista.length)];


// ------------------------------------------------------------------------------------------------ Escaleras y toboganes

/**
 * Tableros de recorrido (escaleras y toboganes, la oca): cada casilla especial dice qué pasa al caer en ella.
 * `tipo` solo sirve para dibujarla y decir la frase; lo que cambia el juego es: `a` (a dónde lleva), `otra` (se tira de
 * nuevo) y `turnos` (cuántos turnos se descansa). Los castigos son suaves: retroceder un poco o descansar un turno.
 */
const salto = (tipo, a, otra = false) => ({ tipo, a, otra });
const descansa = (tipo, turnos = 1) => ({ tipo, turnos });

/** Escaleras y toboganes: 48 casillas (8 por fila, en zigzag) con premios 🎁🚀 y pequeños tropiezos 🌧️💤. */
export const ESCALERAS = {
  casillas: 48,
  exacta: true,
  cols: 8,
  especiales: {
    // Repartidos para que ninguna escalera se cruce con un tobogán y los dibujos de las demás casillas queden a la vista.
    3: salto('escalera', 16), 4: salto('escalera', 18), 17: salto('escalera', 31), 25: salto('escalera', 43), 27: salto('escalera', 44),
    22: salto('tobogan', 6), 26: salto('tobogan', 9), 28: salto('tobogan', 13), 35: salto('tobogan', 19), 46: salto('tobogan', 33),
    5: salto('avanza', 8), 29: salto('avanza', 32), 12: { tipo: 'otra', otra: true }, 36: { tipo: 'otra', otra: true }, 40: { tipo: 'otra', otra: true },
    10: salto('retrocede', 8), 45: salto('retrocede', 43), 7: descansa('pierde'), 42: descansa('pierde'),
  },
};

/** La oca: 63 casillas (62 en espiral y el jardín en el centro). Para ganar hay que llegar al jardín con el número exacto: si te pasas, rebotas y vuelves atrás lo que te sobra (y si caes en una casilla mala, te toca). */
const OCAS = [5, 9, 14, 18, 23, 27, 32, 36, 41, 45, 50, 54, 59];
export const OCA = {
  casillas: 63,
  exacta: true,
  especiales: {
    ...Object.fromEntries(OCAS.map((n, i) => [n, salto('oca', OCAS[i + 1] ?? 63, true)])),
    6: salto('puente', 12, true), 26: salto('dados', 53, true), 53: salto('dados', 26, true),
    19: descansa('posada'), 31: descansa('pozo'), 52: descansa('carcel', 2),
    42: salto('laberinto', 30), 58: salto('dragon', 40),
  },
};

/** Fila y columna (desde abajo a la izquierda) de la casilla n (1…casillas), en zigzag como en el juego de la oca. */
export function posCasilla(n, cols = ESCALERAS.cols) {
  const fila = Math.floor((n - 1) / cols);
  const k = (n - 1) % cols;
  return { fila, col: fila % 2 === 0 ? k : cols - 1 - k };
}

/**
 * Mover una ficha desde `pos` (0 = fuera, en la salida) tantas casillas como el dado. En un tablero `exacta` hay que
 * llegar a la meta con el número justo: si se pasa, rebota y vuelve atrás lo que sobra. Devuelve { camino: casillas que pisa, efecto: la casilla especial en
 * la que cae (o null), salto: a dónde la lleva (o null), final, gana, otra: tira otra vez, pierde: turnos que descansa }.
 * El efecto se aplica una sola vez (donde se llega no se vuelve a aplicar nada).
 */
export function moverTablero(pos, dado, tablero = ESCALERAS) {
  const camino = [];
  let llegada = Math.min(pos + dado, tablero.casillas);
  let rebota = false;
  if (tablero.exacta && pos + dado > tablero.casillas) {
    // Con el número exacto: se llega a la meta y lo que sobra se vuelve atrás (rebote).
    rebota = true;
    for (let c = pos + 1; c <= tablero.casillas; c++) camino.push(c);
    const sobra = pos + dado - tablero.casillas;
    for (let k = 1; k <= sobra; k++) camino.push(tablero.casillas - k);
    llegada = tablero.casillas - sobra;
  } else {
    for (let c = pos + 1; c <= llegada; c++) camino.push(c);
  }
  const efecto = llegada < tablero.casillas ? tablero.especiales[llegada] ?? null : null;
  const salto = efecto?.a ?? null;
  const final = Math.min(salto ?? llegada, tablero.casillas);
  return { camino, efecto, salto, final, rebota, gana: final >= tablero.casillas, otra: !!efecto?.otra, pierde: efecto?.turnos ?? 0 };
}
export const moverEscaleras = moverTablero;

// ------------------------------------------------------------------------------------------------ Tres en raya

export const LINEAS_TRES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];

/** Quién ha hecho tres en raya en el tablero (9 casillas: null o el número del jugador): { jugador, linea } o null. */
export function ganadorTres(t) {
  for (const l of LINEAS_TRES) {
    const [a, b, c] = l;
    if (t[a] != null && t[a] === t[b] && t[a] === t[c]) return { jugador: t[a], linea: l };
  }
  return null;
}

export const libresDe = (t) => t.flatMap((v, i) => (v == null ? [i] : []));

/** Casilla que completa una raya de `j` (o -1). */
function remate(t, j) {
  for (const l of LINEAS_TRES) {
    const mias = l.filter((i) => t[i] === j).length;
    const libre = l.find((i) => t[i] == null);
    if (mias === 2 && libre !== undefined) return libre;
  }
  return -1;
}

/**
 * Jugada de la tablet. «lista»: gana si puede, tapa si el otro va a ganar, luego el centro, una esquina o lo que quede.
 * «facil»: a veces no ve la raya (ni la suya ni la del otro) y juega al azar.
 */
export function jugadaTres(t, yo, otro, nivel = 'facil', azar = Math.random) {
  const libres = libresDe(t);
  if (!libres.length) return -1;
  const ve = (prob) => nivel === 'lista' || azar() < prob;
  const gano = remate(t, yo);
  if (gano >= 0 && ve(0.6)) return gano;
  const tapo = remate(t, otro);
  if (tapo >= 0 && ve(0.35)) return tapo;
  if (nivel === 'lista') {
    if (t[4] == null) return 4;
    const esquinas = [0, 2, 6, 8].filter((i) => t[i] == null);
    if (esquinas.length) return elegirUno(esquinas, azar);
  }
  return elegirUno(libres, azar);
}

// ------------------------------------------------------------------------------------------------ Cuatro en línea

export const CUATRO = { cols: 7, filas: 6 };

/** Deja caer una ficha en la columna: devuelve { tablero, fila } (fila -1 si la columna está llena). Fila 0 = arriba. */
export function soltarCuatro(t, col, j, { cols, filas } = CUATRO) {
  for (let f = filas - 1; f >= 0; f--) {
    if (t[f * cols + col] == null) {
      const nuevo = [...t];
      nuevo[f * cols + col] = j;
      return { tablero: nuevo, fila: f };
    }
  }
  return { tablero: t, fila: -1 };
}

export const columnasLibres = (t, { cols } = CUATRO) => Array.from({ length: cols }, (_, c) => c).filter((c) => t[c] == null);

/** ¿Alguien ha hecho cuatro en línea? { jugador, linea: [índices] } o null. */
export function ganadorCuatro(t, { cols, filas } = CUATRO) {
  const dirs = [[1, 0], [0, 1], [1, 1], [1, -1]];
  for (let f = 0; f < filas; f++) {
    for (let c = 0; c < cols; c++) {
      const j = t[f * cols + c];
      if (j == null) continue;
      for (const [dc, df] of dirs) {
        const linea = [];
        for (let k = 0; k < 4; k++) {
          const x = c + dc * k;
          const y = f + df * k;
          if (x < 0 || y < 0 || x >= cols || y >= filas || t[y * cols + x] !== j) break;
          linea.push(y * cols + x);
        }
        if (linea.length === 4) return { jugador: j, linea };
      }
    }
  }
  return null;
}

/** Columna en la que `j` ganaría al momento (o -1). */
function columnaGanadora(t, j, dim) {
  return columnasLibres(t, dim).find((c) => ganadorCuatro(soltarCuatro(t, c, j, dim).tablero, dim)?.jugador === j) ?? -1;
}

/**
 * Jugada de la tablet. «lista»: gana si puede, tapa al otro, no deja una columna que le regale la victoria y prefiere
 * el centro. «facil»: ve sus jugadas y las del otro solo a veces, y si no, juega al azar.
 */
export function jugadaCuatro(t, yo, otro, nivel = 'facil', azar = Math.random, dim = CUATRO) {
  const libres = columnasLibres(t, dim);
  if (!libres.length) return -1;
  const ve = (prob) => nivel === 'lista' || azar() < prob;
  const gano = columnaGanadora(t, yo, dim);
  if (gano >= 0 && ve(0.6)) return gano;
  const tapo = columnaGanadora(t, otro, dim);
  if (tapo >= 0 && ve(0.4)) return tapo;
  if (nivel !== 'lista') return elegirUno(libres, azar);
  // No jugar donde el otro ganaría justo encima.
  const seguras = libres.filter((c) => columnaGanadora(soltarCuatro(t, c, yo, dim).tablero, otro, dim) < 0);
  const opciones = seguras.length ? seguras : libres;
  const centro = (dim.cols - 1) / 2;
  const mejor = Math.min(...opciones.map((c) => Math.abs(c - centro)));
  return elegirUno(opciones.filter((c) => Math.abs(c - centro) === mejor || azar() < 0.25), azar);
}

// ------------------------------------------------------------------------------------------------ Memoria por turnos

/**
 * La tablet elige carta. `cartas`: [{ par, hecha }]; `memoria`: Map índice → par de las cartas que recuerda haber visto;
 * `primera`: la carta que ya ha dado la vuelta en este turno (o null). Si recuerda una pareja, la usa.
 */
export function eleccionMemoria(cartas, memoria, primera = null, azar = Math.random) {
  const disponibles = cartas.flatMap((c, i) => (c.hecha || i === primera ? [] : [i]));
  if (!disponibles.length) return -1;
  const recordadas = disponibles.filter((i) => memoria.has(i));
  const nuevas = disponibles.filter((i) => !memoria.has(i));
  if (primera == null) {
    for (const i of recordadas) {
      if (recordadas.some((k) => k !== i && memoria.get(k) === memoria.get(i))) return i;
    }
    return elegirUno(nuevas.length ? nuevas : disponibles, azar);
  }
  const par = cartas[primera].par;
  const sabida = recordadas.find((i) => memoria.get(i) === par);
  if (sabida !== undefined) return sabida;
  return elegirUno(nuevas.length ? nuevas : disponibles, azar);
}

/** Lo que recuerda la tablet según su nivel: probabilidad de acordarse de una carta que ha visto. */
export const RECUERDO_MEMORIA = { facil: 0.35, lista: 0.8 };

// ------------------------------------------------------------------------------------------------ Dominó

/** Fichas del dominó con valores de 0 a `max` (con max 5: 21 fichas). Cada ficha: [a, b] con a <= b. */
export function fichasDomino(max = 5) {
  const res = [];
  for (let a = 0; a <= max; a++) for (let b = a; b <= max; b++) res.push([a, b]);
  return res;
}

/** Cuántas fichas recibe cada jugador según cuántos son. */
export const FICHAS_POR_JUGADOR = { 2: 6, 3: 5, 4: 4 };

export function repartirDomino(fichas, jugadores, azar = Math.random) {
  const mezcla = [...fichas].sort(() => azar() - 0.5);
  const n = FICHAS_POR_JUGADOR[jugadores] || 5;
  const manos = Array.from({ length: jugadores }, (_, j) => mezcla.slice(j * n, (j + 1) * n));
  return { manos, pozo: mezcla.slice(jugadores * n) };
}

/** Los dos números libres de la fila de fichas (la cadena va de izquierda a derecha; cada ficha ya orientada). */
export const extremosDomino = (cadena) => (cadena.length ? [cadena[0][0], cadena.at(-1)[1]] : null);

/** Por qué lados encaja una ficha: ['izq', 'der'] (con la mesa vacía, en cualquiera: ['der']). */
export function encajesDomino(ficha, cadena) {
  const ext = extremosDomino(cadena);
  if (!ext) return ['der'];
  const lados = [];
  if (ficha.includes(ext[0])) lados.push('izq');
  if (ficha.includes(ext[1])) lados.push('der');
  return lados;
}

/** Pone la ficha en ese lado, girándola si hace falta. Devuelve la cadena nueva. */
export function colocarDomino(cadena, ficha, lado) {
  const ext = extremosDomino(cadena);
  if (!ext) return [[...ficha]];
  const [a, b] = ficha;
  if (lado === 'izq') return [b === ext[0] ? [a, b] : [b, a], ...cadena];
  return [...cadena, a === ext[1] ? [a, b] : [b, a]];
}

/** Jugada de la tablet: { indice, lado } de una ficha de su mano que encaja, o null. «lista» prefiere soltar las dobles y las altas. */
export function jugadaDomino(mano, cadena, nivel = 'facil', azar = Math.random) {
  const posibles = mano.flatMap((f, i) => encajesDomino(f, cadena).map((lado) => ({ indice: i, lado })));
  if (!posibles.length) return null;
  if (nivel !== 'lista') return elegirUno(posibles, azar);
  const peso = ({ indice }) => (mano[indice][0] === mano[indice][1] ? 100 : 0) + mano[indice][0] + mano[indice][1];
  return posibles.reduce((m, p) => (peso(p) > peso(m) ? p : m));
}

/** ¿Nadie puede poner y el pozo está vacío? (entonces gana quien tenga menos fichas). */
export const dominoCerrado = (manos, cadena, pozo) => !pozo.length && manos.every((m) => m.every((f) => !encajesDomino(f, cadena).length));

// ------------------------------------------------------------------------------------------------ Bingo

/** Un cartón por jugador con `tam` casillas distintas de `valores`; los cartones no son iguales entre sí. */
export function cartonesBingo(jugadores, valores, tam = 6, azar = Math.random) {
  const res = [];
  while (res.length < jugadores) {
    // Cada cartón sale ordenado como la lista de bolas (los números de menor a mayor, como en el bingo de verdad).
    const carton = [...valores].sort(() => azar() - 0.5).slice(0, tam).sort((a, b) => valores.indexOf(a) - valores.indexOf(b));
    const clave = [...carton].sort().join();
    if (res.some((c) => [...c].sort().join() === clave) && valores.length > tam) continue;
    res.push(carton);
  }
  return res;
}

/** La siguiente bola: un valor que todavía no ha salido (o undefined si ya salieron todos). */
export function siguienteBola(valores, cantadas, azar = Math.random) {
  const quedan = valores.filter((v) => !cantadas.includes(v));
  return quedan.length ? elegirUno(quedan, azar) : undefined;
}

/** Las líneas de un cartón: sus filas (de `columnas` casillas cada una). */
export function lineasBingo(carton, columnas = 3) {
  const filas = [];
  for (let i = 0; i < carton.length; i += columnas) filas.push(carton.slice(i, i + columnas));
  return filas;
}

/** La primera línea completa de un cartón (su número de fila), o -1 si todavía no hay ninguna. */
export const lineaCompleta = (carton, marcadas, columnas = 3) =>
  lineasBingo(carton, columnas).findIndex((fila) => fila.every((v) => marcadas.includes(v)));

export const cartonLleno = (carton, marcadas) => carton.every((v) => marcadas.includes(v));

// ------------------------------------------------------------------------------------------------ Adivina quién

/** Los personajes del tablero (se dibujan con el avatar de la app). Rasgos: pelo, largo, niña/niño, complemento y piel. */
export const PERSONAJES_ADIVINA = [
  { id: 'p1', pelo: 'rubio', largo: true, nina: true, comp: 'corona', piel: 'piel-1', ropa: 'ropa-princesa' },
  { id: 'p2', pelo: 'rubio', largo: false, nina: false, comp: 'gafas', piel: 'piel-2', ropa: 'ropa-azul' },
  { id: 'p3', pelo: 'castano', largo: true, nina: true, comp: 'lazo', piel: 'piel-3', ropa: 'ropa-vestido' },
  { id: 'p4', pelo: 'castano', largo: false, nina: false, comp: 'sombrero', piel: 'piel-4', ropa: 'ropa-verde' },
  { id: 'p5', pelo: 'negro', largo: true, nina: true, comp: 'gafas', piel: 'piel-5', ropa: 'ropa-amarilla' },
  { id: 'p6', pelo: 'negro', largo: false, nina: false, comp: 'corona', piel: 'piel-2', ropa: 'ropa-capa' },
  { id: 'p7', pelo: 'pelirrojo', largo: true, nina: true, comp: 'sombrero', piel: 'piel-1', ropa: 'ropa-rayas' },
  { id: 'p8', pelo: 'pelirrojo', largo: false, nina: false, comp: 'ninguno', piel: 'piel-3', ropa: 'ropa-roja' },
  { id: 'p9', pelo: 'rubio', largo: true, nina: true, comp: 'ninguno', piel: 'piel-4', ropa: 'ropa-rosa' },
  { id: 'p10', pelo: 'castano', largo: true, nina: true, comp: 'gafas', piel: 'piel-5', ropa: 'ropa-estrella' },
  { id: 'p11', pelo: 'negro', largo: false, nina: true, comp: 'lazo', piel: 'piel-1', ropa: 'ropa-pintora' },
  { id: 'p12', pelo: 'pelirrojo', largo: true, nina: true, comp: 'corona', piel: 'piel-2', ropa: 'ropa-hada' },
  // Del 13 al 24: solo salen en el tablero grande (6 o más preguntas).
  { id: 'p13', pelo: 'rubio', largo: false, nina: false, comp: 'corona', piel: 'piel-3', ropa: 'ropa-capa' },
  { id: 'p14', pelo: 'castano', largo: false, nina: false, comp: 'gafas', piel: 'piel-1', ropa: 'ropa-azul' },
  { id: 'p15', pelo: 'negro', largo: false, nina: false, comp: 'sombrero', piel: 'piel-5', ropa: 'ropa-verde' },
  { id: 'p16', pelo: 'pelirrojo', largo: false, nina: false, comp: 'gafas', piel: 'piel-4', ropa: 'ropa-rayas' },
  { id: 'p17', pelo: 'rubio', largo: false, nina: false, comp: 'sombrero', piel: 'piel-2', ropa: 'ropa-roja' },
  { id: 'p18', pelo: 'castano', largo: false, nina: false, comp: 'ninguno', piel: 'piel-3', ropa: 'ropa-estrella' },
  { id: 'p19', pelo: 'negro', largo: false, nina: false, comp: 'ninguno', piel: 'piel-1', ropa: 'ropa-amarilla' },
  { id: 'p20', pelo: 'pelirrojo', largo: false, nina: false, comp: 'corona', piel: 'piel-5', ropa: 'ropa-azul' },
  { id: 'p21', pelo: 'rubio', largo: true, nina: true, comp: 'lazo', piel: 'piel-4', ropa: 'ropa-vestido' },
  { id: 'p22', pelo: 'castano', largo: true, nina: true, comp: 'corona', piel: 'piel-2', ropa: 'ropa-princesa' },
  { id: 'p23', pelo: 'negro', largo: true, nina: true, comp: 'ninguno', piel: 'piel-3', ropa: 'ropa-rosa' },
  { id: 'p24', pelo: 'pelirrojo', largo: true, nina: true, comp: 'gafas', piel: 'piel-1', ropa: 'ropa-hada' },
];

/** Los personajes que hay en el tablero: 12 con pocas preguntas (4) y 24 con más; así las preguntas bastan en proporción. */
export const personajesAdivina = (preguntas) => PERSONAJES_ADIVINA.slice(0, preguntas <= 4 ? 12 : 24);

/** Preguntas que se pueden hacer (se tocan como iconos y la app las dice en voz alta). */
export const PREGUNTAS_ADIVINA = [
  { id: 'nina', pregunta: '¿Es una niña?', si: 'Sí, es una niña.', no: 'No, es un niño.', cumple: (p) => p.nina },
  { id: 'gafas', pregunta: '¿Lleva gafas?', si: 'Sí, lleva gafas.', no: 'No, no lleva gafas.', cumple: (p) => p.comp === 'gafas' },
  { id: 'corona', pregunta: '¿Lleva corona?', si: 'Sí, lleva corona.', no: 'No, no lleva corona.', cumple: (p) => p.comp === 'corona' },
  { id: 'sombrero', pregunta: '¿Lleva sombrero?', si: 'Sí, lleva sombrero.', no: 'No, no lleva sombrero.', cumple: (p) => p.comp === 'sombrero' },
  { id: 'lazo', pregunta: '¿Lleva un lazo?', si: 'Sí, lleva un lazo.', no: 'No, no lleva lazo.', cumple: (p) => p.comp === 'lazo' },
  { id: 'largo', pregunta: '¿Tiene el pelo largo?', si: 'Sí, tiene el pelo largo.', no: 'No, tiene el pelo corto.', cumple: (p) => p.largo },
  { id: 'rubio', pregunta: '¿Tiene el pelo rubio?', si: 'Sí, es rubio.', no: 'No, no es rubio.', cumple: (p) => p.pelo === 'rubio' },
  { id: 'castano', pregunta: '¿Tiene el pelo castaño?', si: 'Sí, tiene el pelo castaño.', no: 'No, no es castaño.', cumple: (p) => p.pelo === 'castano' },
  { id: 'negro', pregunta: '¿Tiene el pelo negro?', si: 'Sí, tiene el pelo negro.', no: 'No, no tiene el pelo negro.', cumple: (p) => p.pelo === 'negro' },
  { id: 'pelirrojo', pregunta: '¿Es pelirrojo?', si: 'Sí, es pelirrojo.', no: 'No, no es pelirrojo.', cumple: (p) => p.pelo === 'pelirrojo' },
  // Color de piel (se dibuja como una carita de ese color).
  { id: 'piel-clara', pregunta: '¿Tiene la piel clara?', si: 'Sí, tiene la piel clara.', no: 'No, no tiene la piel clara.', cumple: (p) => ['piel-1', 'piel-2'].includes(p.piel) },
  { id: 'piel-media', pregunta: '¿Tiene la piel morenita?', si: 'Sí, tiene la piel morenita.', no: 'No, no tiene la piel morenita.', cumple: (p) => p.piel === 'piel-3' },
  { id: 'piel-oscura', pregunta: '¿Tiene la piel oscura?', si: 'Sí, tiene la piel oscura.', no: 'No, no tiene la piel oscura.', cumple: (p) => ['piel-4', 'piel-5'].includes(p.piel) },
];


/** Quedan en pie los que dan la misma respuesta que el secreto. */
export function filtrarAdivina(candidatos, pregunta, respuesta) {
  return candidatos.filter((p) => !!pregunta.cumple(p) === !!respuesta);
}

/**
 * Pregunta de la tablet: «lista» elige la que parte a los que quedan más por la mitad; «facil», cualquiera que sirva
 * para algo. Devuelve null si ninguna pregunta separa a los que quedan (entonces toca adivinar).
 */
export function mejorPregunta(candidatos, hechas = [], nivel = 'facil', azar = Math.random) {
  const utiles = PREGUNTAS_ADIVINA.filter((q) => !hechas.includes(q.id)).filter((q) => {
    const n = candidatos.filter(q.cumple).length;
    return n > 0 && n < candidatos.length;
  });
  if (!utiles.length) return null;
  if (nivel !== 'lista') return elegirUno(utiles, azar);
  const mitad = candidatos.length / 2;
  return utiles.reduce((m, q) => (Math.abs(candidatos.filter(q.cumple).length - mitad) < Math.abs(candidatos.filter(m.cumple).length - mitad) ? q : m));
}

// ------------------------------------------------------------------------------------------------ Carrera de laberintos

/** Casillas a las que se llega desde `desde` con hasta `pasos` pasos: Map casilla → pasos. `vecinos(c)` da las abiertas. */
export function alcanzables(vecinos, desde, pasos) {
  const dist = new Map([[desde, 0]]);
  const cola = [desde];
  for (let k = 0; k < cola.length; k++) {
    const c = cola[k];
    if (dist.get(c) >= pasos) continue;
    for (const v of vecinos(c)) {
      if (!dist.has(v)) {
        dist.set(v, dist.get(c) + 1);
        cola.push(v);
      }
    }
  }
  dist.delete(desde);
  return dist;
}

/** Salidas en las esquinas (hasta 4 jugadores) y el tesoro en el centro. */
export function salidasLaberinto(cols, filas) {
  return [0, cols * filas - 1, cols - 1, (filas - 1) * cols];
}
export const centroLaberinto = (cols, filas) => Math.floor(filas / 2) * cols + Math.floor(cols / 2);

/**
 * Jugada de la tablet en la carrera: a qué casilla va con `pasos`. «lista» avanza todo lo que puede por el camino al
 * tesoro; «facil» a veces se despista y va a otra casilla cualquiera de las que alcanza.
 */
export function jugadaCarrera(camino, alcance, nivel = 'facil', azar = Math.random) {
  // camino: casillas desde la ficha hasta el tesoro (incluida la de la ficha).
  const pasos = Math.max(...alcance.values(), 0);
  const destino = camino[Math.min(pasos, camino.length - 1)];
  if (nivel === 'lista' || azar() < 0.55) return destino;
  return elegirUno([...alcance.keys()], azar);
}

// ------------------------------------------------------------------------------------------------ Puzle en equipo

/** Piezas de un puzle de lado × lado: [{ id, fila, col }]. */
export function piezasPuzle(lado) {
  return Array.from({ length: lado * lado }, (_, i) => ({ id: i, fila: Math.floor(i / lado), col: i % lado }));
}

/** Posición del fondo (en %) que enseña la parte de la imagen de esa pieza. */
export const fondoPieza = ({ fila, col }, lado) => (lado > 1
  ? [(col * 100) / (lado - 1), (fila * 100) / (lado - 1)]
  : [0, 0]);

// ------------------------------------------------------------------------------------------------ Turnos y ganadores

/** Siguiente jugador (en orden, dando la vuelta). */
export const siguienteTurno = (actual, jugadores) => (actual + 1) % jugadores;

/**
 * Qué frase de `comun.json` se dice al acabar. Con una sola corona nunca es empate, aunque la ficha que gana no tenga nombre
 * (una foto o un personaje subidos sin ponérselo).
 */
export function fraseFinal({ jugadores, ganadores = [], equipo = false }) {
  if (equipo) return 'mesaEquipo';
  if (ganadores.length !== 1) return 'mesaEmpate';
  const { ficha, maquina } = jugadores[ganadores[0]];
  if (ficha.tipo === 'avatar' && !maquina) return 'mesaGanasTu';
  if (ficha.nombre) return 'mesaGana';
  return maquina ? 'mesaGanaTablet' : 'mesaGanaCorona';
}

/** Índices de quienes tienen más puntos (puede haber empate). */
export function ganadoresPorPuntos(puntos) {
  const max = Math.max(...puntos);
  return puntos.flatMap((p, i) => (p === max ? [i] : []));
}

/** Índices de quienes tienen menos fichas (dominó cerrado). */
export function ganadoresPorMenos(cuantas) {
  const min = Math.min(...cuantas);
  return cuantas.flatMap((p, i) => (p === min ? [i] : []));
}

// ------------------------------------------------------------------------------------------------ Hundir la flota

/** Barcos de cada tamaño de mar (lado → largos): pocos y cortos, para que se entienda enseguida. 1 = patito, 2 = barquito, 3 = velero. */
export const FLOTAS = { 4: [2, 2, 1], 5: [3, 2, 2, 1], 6: [3, 3, 2, 2, 1, 1] };

/** Casillas (índices fila×lado+col) que ocuparía un barco de `largo` desde `inicio`, o null si se sale del mar o pisa otro barco. */
export function casillasDeBarco(lado, ocupadas, inicio, largo, vertical) {
  const f = Math.floor(inicio / lado);
  const c = inicio % lado;
  if (vertical ? f + largo > lado : c + largo > lado) return null;
  const celdas = Array.from({ length: largo }, (_, k) => (vertical ? inicio + k * lado : inicio + k));
  return celdas.some((x) => ocupadas.has(x)) ? null : celdas;
}

/** Una flota al azar: [{ largo, celdas }] sin que se pisen. */
export function flotaAlAzar(lado, azar = Math.random, largos = FLOTAS[lado]) {
  for (let intento = 0; intento < 200; intento++) {
    const ocupadas = new Set();
    const barcos = [];
    let bien = true;
    for (const largo of largos) {
      let celdas = null;
      for (let k = 0; k < 60 && !celdas; k++) {
        celdas = casillasDeBarco(lado, ocupadas, Math.floor(azar() * lado * lado), largo, azar() < 0.5);
      }
      if (!celdas) { bien = false; break; }
      celdas.forEach((x) => ocupadas.add(x));
      barcos.push({ largo, celdas });
    }
    if (bien) return barcos;
  }
  throw new Error('no cabe la flota');
}

/** Lo que pasa al tirar a una casilla: { resultado: 'agua' | 'tocado' | 'hundido', barco } (los tiros ya hechos están en `tiros`, un Set). */
export function disparo(barcos, tiros, casilla) {
  const barco = barcos.find((b) => b.celdas.includes(casilla));
  if (!barco) return { resultado: 'agua', barco: null };
  const entero = barco.celdas.every((x) => x === casilla || tiros.has(x));
  return { resultado: entero ? 'hundido' : 'tocado', barco };
}

/** ¿Están todos los barcos hundidos? */
export const flotaHundida = (barcos, tiros) => barcos.every((b) => b.celdas.every((x) => tiros.has(x)));

/**
 * Dónde tira la tablet. `tiros`: casillas ya probadas; `tocadas`: casillas con barco encontrado cuyo barco aún no está hundido.
 * «facil»: cualquier casilla nueva. «lista»: si hay un barco empezado, prueba al lado; si no, casillas en damero (así no se salta barcos).
 */
export function tiroDeLaTablet(lado, tiros, tocadas, nivel, azar = Math.random) {
  const libres = Array.from({ length: lado * lado }, (_, i) => i).filter((i) => !tiros.has(i));
  const elige = (lista) => lista[Math.floor(azar() * lista.length)];
  if (nivel !== 'lista') return elige(libres);
  const vecinos = (i) => {
    const f = Math.floor(i / lado);
    const c = i % lado;
    return [f > 0 ? i - lado : -1, f < lado - 1 ? i + lado : -1, c > 0 ? i - 1 : -1, c < lado - 1 ? i + 1 : -1].filter((x) => x >= 0);
  };
  const alLado = libres.filter((i) => tocadas.some((t) => vecinos(t).includes(i)));
  if (alLado.length) return elige(alLado);
  const damero = libres.filter((i) => (Math.floor(i / lado) + (i % lado)) % 2 === 0);
  return elige(damero.length ? damero : libres);
}
