// El Reino de las Estrellas Perdidas: aventura cooperativa con guardado (diseño en docs/disenos/). Aquí, la lógica: paradas, retos por
// nivel, frases y lo que se guarda (`estado/reino` = { hechas, prueba, aventuras }). El azar se le pasa, para poder probarlo.
// Cada parada son PRUEBAS retos seguidos, de dos tipos que se alternan y cada vez más difíciles; se guarda al ganar cada uno.
import * as bd from './db.js';

/** Las paradas en orden. `joya`: cuál de las 5 da (null = ninguna). `objeto`: lo que entra en la Mochila Real. */
export const PARADAS = [
  { id: 'jardin', nombre: 'El Jardín de las Flores', icono: '🌸', joya: 0, objeto: 'varita', color: '#ff9ec7' },
  { id: 'baile', nombre: 'El Baile de las Sombras', icono: '🎶', joya: null, objeto: 'zapatos', color: '#b79cf2' },
  { id: 'picnic', nombre: 'El Picnic del Unicornio', icono: '🦄', joya: 1, objeto: 'arcoiris', color: '#ffc27a' },
  { id: 'lago', nombre: 'El Lago de los Espejos', icono: '🪞', joya: 2, objeto: 'espejo', color: '#8fd3f4' },
  { id: 'torre', nombre: 'La Torre de la Llave', icono: '🧩', joya: 3, objeto: 'capa', color: '#ffe08a' },
  { id: 'dragon', nombre: 'El Dragón Bebé', icono: '🐲', joya: 4, objeto: null, color: '#9fe0b0' },
];
export const OBJETOS = {
  varita: 'La Varita de Flores', zapatos: 'Los Zapatitos Brillantes', arcoiris: 'El Arcoíris', espejo: 'El Espejo Mágico', capa: 'La Capa Real',
};
export const COLORES_JOYA = ['#ff6fa5', '#ffa63d', '#3fb6f0', '#ffd23f', '#4cc98a'];

/** Todo lo que se dice en el reino (sirve también para grabarlo: core/frases-app.js). */
export const FRASES = {
  bienvenida: '¡Os damos la bienvenida al Reino de las Estrellas Perdidas! Alguien ha perdido las cinco joyas mágicas. ¿Las buscamos juntos?',
  sigue: '¡Qué bien que habéis vuelto! Todo está guardado. ¡Seguimos la aventura!',
  otra: '¡Otra aventura! Las joyas se han vuelto a perder y los retos son nuevos.',
  mantener: 'Para empezar de nuevo, mantén el dedo en el botón.',
  camino: 'Toca el lugar que brilla.',
  cerrado: 'Todavía no hemos llegado ahí. Toca el lugar que brilla.',
  mochilaVacia: 'La Mochila Real está vacía. ¡Vamos a llenarla!',
  hecho: '¡Lo habéis conseguido!',
  joya: '¡Una joya mágica!',
  jardin: 'Las flores cantan. Escucha y tócalas en el mismo orden.',
  jardinOtra: '¡Muy bien! Ahora un poquito más, y le toca a quien te acompaña.',
  jardinRepite: 'Escucha otra vez.',
  prueba1: '¡Muy bien! Vamos con la segunda prueba.',
  prueba2: '¡Genial! Ahora, la tercera prueba.',
  prueba3: '¡Ya casi está! Queda la última prueba.',
  jardinBailan: 'Después de cantar, las flores cambian de sitio. Fíjate en su color.',
  baile: 'Cada cosa ha perdido su sombra. Llévala con la suya.',
  baileGiradas: 'Las sombras están bailando y se han dado la vuelta. ¿De quién es cada una?',
  baileMira: 'Mira bien todas las cosas. Cuando las recuerdes, toca el botón.',
  baileFalta: '¿Qué cosa ha desaparecido?',
  baileNo: 'Esa no es la que falta. Piensa otra vez.',
  picnic: 'El unicornio tiene hambre. Pon en la cesta lo que pide.',
  picnicNo: 'Eso no lo ha pedido. Mira su nube.',
  picnicBasta: 'De esa ya tiene suficiente.',
  picnicCifra: 'La nube dice cuántas frutas quiere. Ponlas en la cesta y toca el botón.',
  picnicEsconde: 'Mira bien lo que pide, porque la nube se va a esconder. Si se te olvida, tócala.',
  picnicMal: 'Casi. Mira la nube y cuenta otra vez.',
  picnicSaca: 'Para sacar una fruta, toca la cesta.',
  lago: 'Un espejo es diferente. ¿Cuál es?',
  lagoOtra: '¡Ese es! Ahora, otro.',
  lagoNo: 'Ese es igual que los demás. Mira despacio.',
  lagoPareja: 'Todos los espejos son diferentes, menos dos. Busca los dos iguales.',
  lagoParejaOtra: '¡Esos son! Ahora, otros dos iguales.',
  lagoParejaNo: 'Esos dos no son iguales. Mira despacio.',
  torre: 'La llave está rota en trozos. Toca cada trozo para girarlo.',
  torreGira: 'Este dibujo está roto en trozos. Toca cada trozo para girarlo.',
  torreCambia: 'Los trozos están cambiados de sitio. Toca dos para cambiarlos.',
  dragonLaberinto: 'El dragón bebé se ha perdido. Llévalo por el laberinto hasta el castillo.',
  dragonPista: 'Es por aquí.',
  dragonManos: 'Tocad las dos manos a la vez, una cada uno.',
  dragon: 'El dragón bebé está triste. ¡Hacedle cosquillas los dos a la vez!',
  dragonRie: '¡Se ríe! ¡Más cosquillas!',
  abreJardin: '¡La Varita de Flores! Abre las puertas del baile.',
  abreBaile: '¡Los Zapatitos Brillantes! Con ellos corremos hasta el bosque.',
  abrePicnic: '¡El Arcoíris! Será nuestro puente para cruzar el lago.',
  abreLago: '¡El Espejo Mágico! Ilumina la torre oscura.',
  abreTorre: '¡La Capa Real! Ya eres valiente para conocer al dragón.',
  abreDragon: '¡El dragón ya es nuestro amigo! Nos lleva volando al castillo.',
  castillo: '¡Hemos llegado al castillo! Las cinco joyas vuelven a la corona.',
  pegatina: '¡Y una pegatina de aventura para tu álbum!',
  final: '¡El reino vuelve a brillar! Lo habéis conseguido entre todos.',
};
/** Lo que se dice al ganar una parada (su objeto y el camino que abre). */
export const fraseAbre = (id) => FRASES[`abre${id[0].toUpperCase()}${id.slice(1)}`];
export const frasesReino = () => [...PARADAS.map((p) => p.nombre), 'El Castillo', ...Object.values(OBJETOS), ...Object.values(FRASES)];

export const NIVELES_REINO = 4;
/** Pruebas de cada parada: las que hay que ganar para llevarse su joya y abrir el camino. */
export const PRUEBAS = 4;
/** Cómo de difícil quiere la familia el Reino (Familia → Ajustes, ajuste `dificultadReino`). */
export const MODOS_REINO = { suave: 'Suave (sube despacio)', normal: 'Normal', dificil: 'Difícil (empieza más arriba)' };
/** Dificultad (1-7) de la prueba `k` (0-3) en el nivel de esta aventura: sube en cada prueba y en cada aventura. */
export function dificultadReino(nivel, k, modo = 'normal') {
  const n = Math.max(1, Math.min(NIVELES_REINO, nivel));
  const p = Math.max(0, Math.min(PRUEBAS - 1, k));
  if (modo === 'suave') return 1 + Math.floor((n - 1) / 2) + Math.floor(p / 2);
  return Math.min(7, n + p + (modo === 'dificil' ? 2 : 0));
}
/** Cada aventura terminada hace la siguiente un poco más difícil, hasta el nivel 4. */
export const nivelReino = (aventuras) => Math.min(NIVELES_REINO, 1 + aventuras);
export const joyasDe = (hechas) => PARADAS.slice(0, hechas).filter((p) => p.joya != null).length;
export const objetosDe = (hechas) => PARADAS.slice(0, hechas).map((p) => p.objeto).filter(Boolean);

const entero = (v, max) => (Number.isInteger(v) && v > 0 ? Math.min(v, max) : 0);
/** Estado válido a partir de lo guardado (o de nada). `prueba`: las ya ganadas de la parada que toca. */
export function sanear(g) {
  const hechas = entero(g?.hechas, PARADAS.length);
  return { hechas, prueba: hechas < PARADAS.length ? entero(g?.prueba, PRUEBAS - 1) : 0, aventuras: entero(g?.aventuras, 9999) };
}
export const leerReino = async () => sanear(await bd.leer('estado', 'reino'));
const cambiar = (como) => bd.enSerie('reino', async () => {
  const nuevo = sanear(como(await leerReino()));
  await bd.escribir('estado', nuevo, 'reino');
  return nuevo;
});
/** Ganar la prueba que tocaba de la parada `i`; con la última, la parada queda hecha (repetir una ya hecha no cambia nada). */
export const ganarPrueba = (i) => cambiar((e) => {
  if (i !== e.hechas) return e;
  return e.prueba + 1 < PRUEBAS ? { ...e, prueba: e.prueba + 1 } : { ...e, hechas: e.hechas + 1, prueba: 0 };
});
/** Las joyas ya están en la corona: una aventura más y todo listo para la siguiente. */
export const terminarAventura = () => cambiar((e) => (e.hechas === PARADAS.length ? { hechas: 0, prueba: 0, aventuras: e.aventuras + 1 } : e));
export const empezarDeNuevo = () => cambiar((e) => ({ ...e, hechas: 0, prueba: 0 }));

// --- Retos: cada vez, distintos.
const uno = (l, azar) => l[Math.floor(azar() * l.length)];
function varios(lista, n, azar) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}

export const COSAS_BAILE = ['zapato', 'corona', 'abanico', 'anillo', 'bolso', 'lazo', 'vestido', 'sombrero'];
/** Para «¿qué falta?» hay más cosas: siempre quedan algunas que no estaban, para tener que recordar. */
export const COSAS_FALTA = [...COSAS_BAILE, 'varita', 'espejo', 'mochila', 'capa'];
export const FRUTAS_PICNIC = ['🍓', '🍎', '🍌', '🍇', '🍐', '🍊', '🍒'];
const ESPEJOS = {
  otro: [['🦋', '🐞'], ['🌸', '🌷'], ['🦆', '🐸'], ['👑', '💎'], ['⭐', '🌙'], ['🐠', '🐢']],
  color: ['🌷', '🦋', '🎈', '👗', '🎀'],
  reves: ['🚲', '🐠', '🦆', '🐢', '🦄', '🐌', '🐘', '🐳'],
};
const PAREJAS_FACIL = ['🦋', '🐞', '🌸', '🌷', '🐸', '👑', '💎', '🌙', '🎈', '👗', '🎀', '🐢'];
const PAREJAS_DIFICIL = ['🐠', '🦆', '🐢', '🐌', '🐳', '🦜']; // cambian al darles la vuelta y al cambiarles el color
/** Dibujos de los puzles de la torre, uno por prueba. */
export const LAMINAS_TORRE = ['llave', 'castillo', 'unicornio', 'dragon'];

// Un reto por parada: `d` = dificultad (1-7), `k` = qué prueba de la parada es (0-3; las pares y las impares son de distinto tipo).
const RETOS = {
  // rondas: la melodía crece; nunca la misma flor tres veces seguidas. `cambian`: tras cantar, las flores cambian de sitio.
  jardin(d, k, azar) {
    const flores = d < 3 ? 4 : 5;
    const largos = [[3, 4], [3, 4], [4, 5], [4, 5], [4, 5], [5, 6], [5, 6]][d - 1];
    const melodia = [];
    while (melodia.length < largos.at(-1)) {
      const f = Math.floor(azar() * flores);
      if (f !== melodia.at(-1) || (f !== melodia.at(-2) && azar() < 0.3)) melodia.push(f);
    }
    const cambian = k % 2 === 1;
    return { tipo: 'melodia', flores, cambian, rondas: largos.map((l) => melodia.slice(0, l)), ordenes: largos.map(() => otroOrden(flores, azar)) };
  },
  baile(d, k, azar) {
    if (k % 2 === 0) {
      const cosas = varios(COSAS_BAILE, [5, 5, 6, 6, 7, 8, 8][d - 1], azar);
      const giros = cosas.map(() => (d < 3 ? 0 : uno([90, 180, 270], azar)));
      return { tipo: 'sombras', cosas, sombras: varios(cosas, cosas.length, azar), giros };
    }
    // Dos rondas de «¿qué falta?»: se elige entre la que falta y otras que no estaban.
    const n = [4, 5, 5, 6, 6, 7, 8][d - 1];
    return { tipo: 'falta', rondas: [n, n].map((c) => {
      const todas = varios(COSAS_FALTA, COSAS_FALTA.length, azar);
      const cosas = todas.slice(0, c);
      const falta = uno(cosas, azar);
      const quedan = cosas.filter((x) => x !== falta);
      return { cosas, falta, quedan: d < 4 ? quedan : varios(quedan, quedan.length, azar), opciones: varios([falta, ...todas.slice(c, c + (d < 3 ? 2 : 3))], 4, azar) };
    }) };
  },
  // `cifra`: la nube lleva el número en vez de los dibujos; `esconde`: la nube se tapa y hay que recordarla. En las dos, ella decide cuándo ya está.
  picnic(d, k, azar) {
    const cuantas = [[3, 2], [4, 3], [2, 4, 2], [3, 2, 4], [4, 3, 3], [3, 5, 2], [5, 2, 3]][d - 1];
    const frutas = varios(FRUTAS_PICNIC, FRUTAS_PICNIC.length, azar);
    const pedido = cuantas.map((c, i) => ({ fruta: frutas[i], cuantas: c }));
    const mesa = pedido.flatMap((p) => Array(p.cuantas + 1).fill(p.fruta));
    for (let i = cuantas.length; mesa.length < 14 && i < cuantas.length + 4; i++) mesa.push(frutas[i]);
    return { tipo: k ? 'cuenta' : 'dibujo', cifra: k === 1 || k === 3, esconde: k >= 2, pedido, mesa: varios(mesa, mesa.length, azar) };
  },
  lago(d, k, azar) {
    const espejos = d < 4 ? 8 : 12;
    if (k % 2 === 0) {
      const tipos = d < 3 ? ['otro', 'color', 'reves'] : ['color', 'reves', 'reves'];
      const usados = new Set();
      return { tipo: 'diferente', rondas: tipos.map((tipo) => {
        const libre = uno(ESPEJOS[tipo].filter((x) => !usados.has(x)), azar);
        usados.add(libre);
        const [igual, distinto] = tipo === 'otro' ? (azar() < 0.5 ? libre : [...libre].reverse()) : [libre, libre];
        return { tipo, espejos, igual, distinto, cual: Math.floor(azar() * espejos) };
      }) };
    }
    return { tipo: 'pareja', rondas: [0, 1].map(() => {
      const posibles = d < 3 ? PAREJAS_FACIL.map((e) => ({ e, como: '' })) : PAREJAS_DIFICIL.flatMap((e) => ['', 'color', 'reves'].map((como) => ({ e, como })));
      const todos = varios(posibles, espejos - 1, azar);
      const reflejos = varios([...todos, todos[0]], espejos, azar);
      return { espejos, reflejos, iguales: reflejos.flatMap((x, i) => (x === todos[0] ? [i] : [])) };
    }) };
  },
  // giros: cuartos de vuelta que le faltan a cada pieza (0 = ya está bien). orden[sitio] = trozo que hay en él.
  torre(d, k, azar) {
    const lado = d < (k % 2 ? 4 : 3) ? 3 : 4;
    const total = lado * lado;
    const todas = Array.from({ length: total }, (_, i) => i);
    const lamina = LAMINAS_TORRE[k];
    if (k % 2) return { tipo: 'cambiar', lado, lamina, orden: otroOrden(total, azar) };
    const mal = new Set(varios(todas, lado === 3 ? 6 + d : 10 + d, azar));
    return { tipo: 'girar', lado, lamina, giros: todas.map((i) => (mal.has(i) ? 1 + Math.floor(azar() * 3) : 0)) };
  },
  dragon(d, k, azar) {
    if (k % 2 === 0) return { tipo: 'laberinto', cols: [8, 9, 10, 11, 12, 13, 14][d - 1], filas: [6, 6, 7, 7, 8, 8, 9][d - 1] };
    // Parejas de manos, una a cada lado: hay que tocar las dos a la vez. Nunca la misma pareja dos veces seguidas.
    const manos = [];
    while (manos.length < 5 + d) {
      const par = [uno([0, 1, 2], azar), uno([3, 4, 5], azar)];
      if (par.join() !== manos.at(-1)?.join()) manos.push(par);
    }
    return { tipo: 'cosquillas', manos };
  },
};
/** Un orden de 0…n-1 en el que nada queda en su sitio (así siempre hay algo que hacer). */
function otroOrden(n, azar) {
  const a = varios(Array.from({ length: n }, (_, i) => i), n, azar);
  const orden = Array(n);
  a.forEach((x, i) => { orden[x] = a[(i + 1) % n]; });
  return orden;
}
/** El reto de la prueba `k` de una parada en el nivel de esta aventura. */
export const retoDe = (id, nivel, k = 0, azar = Math.random, modo = 'normal') => RETOS[id](dificultadReino(nivel, k, modo), k, azar);

/** Lugares del mapa en % (en horizontal; en vertical se cambian x e y): las 6 paradas y el castillo. */
export const SITIOS = [[9, 66], [22, 28], [36, 68], [51, 28], [64, 68], [77, 28], [90, 62]];
