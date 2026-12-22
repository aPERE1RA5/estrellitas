// El Reino de las Estrellas Perdidas: aventura cooperativa con guardado (diseño en docs/disenos/). Aquí, la lógica: paradas, retos por
// nivel, frases y lo que se guarda (`estado/reino` = { hechas, aventuras }). El azar se le pasa, para poder probarlo.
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
  baile: 'Cada cosa ha perdido su sombra. Llévala con la suya.',
  picnic: 'El unicornio tiene hambre. Pon en la cesta lo que pide.',
  picnicNo: 'Eso no lo ha pedido. Mira su nube.',
  picnicBasta: 'De esa ya tiene suficiente.',
  lago: 'Un espejo es diferente. ¿Cuál es?',
  lagoOtra: '¡Ese es! Ahora, otro.',
  lagoNo: 'Ese es igual que los demás. Mira despacio.',
  torre: 'La llave está rota en trozos. Toca cada trozo para girarlo.',
  dragon: 'El dragón bebé está triste. ¡Hacedle cosquillas los dos a la vez!',
  dragonRie: '¡Se ríe! ¡Más cosquillas!',
  abreJardin: '¡La Varita de Flores! Abre las puertas del baile.',
  abreBaile: '¡Los Zapatitos Brillantes! Con ellos corremos hasta el bosque.',
  abrePicnic: '¡El Arcoíris! Será nuestro puente para cruzar el lago.',
  abreLago: '¡El Espejo Mágico! Ilumina la torre oscura.',
  abreTorre: '¡La Capa Real! Ya eres valiente para conocer al dragón.',
  abreDragon: '¡El dragón ya es nuestro amigo! Nos lleva volando al castillo.',
  castillo: '¡Hemos llegado al castillo! Las cinco joyas vuelven a la corona.',
  final: '¡El reino vuelve a brillar! Lo habéis conseguido entre todos.',
};
/** Lo que se dice al ganar una parada (su objeto y el camino que abre). */
export const fraseAbre = (id) => FRASES[`abre${id[0].toUpperCase()}${id.slice(1)}`];
export const frasesReino = () => [...PARADAS.map((p) => p.nombre), 'El Castillo', ...Object.values(OBJETOS), ...Object.values(FRASES)];

export const NIVELES_REINO = 4;
/** Cada aventura terminada hace la siguiente un poco más difícil, hasta el nivel 4. */
export const nivelReino = (aventuras) => Math.min(NIVELES_REINO, 1 + aventuras);
export const joyasDe = (hechas) => PARADAS.slice(0, hechas).filter((p) => p.joya != null).length;
export const objetosDe = (hechas) => PARADAS.slice(0, hechas).map((p) => p.objeto).filter(Boolean);

const entero = (v, max) => (Number.isInteger(v) && v > 0 ? Math.min(v, max) : 0);
/** Estado válido a partir de lo guardado (o de nada). */
export const sanear = (g) => ({ hechas: entero(g?.hechas, PARADAS.length), aventuras: entero(g?.aventuras, 9999) });
export const leerReino = async () => sanear(await bd.leer('estado', 'reino'));
const cambiar = (como) => bd.enSerie('reino', async () => {
  const nuevo = sanear(como(await leerReino()));
  await bd.escribir('estado', nuevo, 'reino');
  return nuevo;
});
/** Ganar la parada `i`: solo avanza si era la que tocaba (repetir una ya hecha no cambia nada). */
export const ganarParada = (i) => cambiar((e) => (i === e.hechas ? { ...e, hechas: e.hechas + 1 } : e));
/** Las joyas ya están en la corona: una aventura más y todo listo para la siguiente. */
export const terminarAventura = () => cambiar((e) => (e.hechas === PARADAS.length ? { hechas: 0, aventuras: e.aventuras + 1 } : e));
export const empezarDeNuevo = () => cambiar((e) => ({ ...e, hechas: 0 }));

// --- Retos: cada vez, distintos.
const uno = (l, azar) => l[Math.floor(azar() * l.length)];
function varios(lista, n, azar) {
  const a = [...lista];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, n);
}

export const COSAS_BAILE = ['zapato', 'corona', 'abanico', 'anillo', 'bolso', 'lazo', 'vestido', 'sombrero'];
export const FRUTAS_PICNIC = ['🍓', '🍎', '🍌', '🍇', '🍐', '🍊', '🍒'];
const ESPEJOS = {
  otro: [['🦋', '🐞'], ['🌸', '🌷'], ['🦆', '🐸'], ['👑', '💎'], ['⭐', '🌙'], ['🐠', '🐢']],
  color: ['🌷', '🦋', '🎈', '👗', '🎀'],
  reves: ['🚲', '🐠', '🦆', '🐢', '🦄'],
};

const RETOS = {
  // rondas: la melodía crece; nunca la misma flor tres veces seguidas.
  jardin(n, azar) {
    const flores = [4, 4, 5, 5][n - 1];
    const largos = [[2, 3], [3, 4], [3, 4], [4, 5]][n - 1];
    const melodia = [];
    while (melodia.length < largos.at(-1)) {
      const f = Math.floor(azar() * flores);
      if (f !== melodia.at(-1) || (f !== melodia.at(-2) && azar() < 0.3)) melodia.push(f);
    }
    return { flores, rondas: largos.map((l) => melodia.slice(0, l)) };
  },
  baile(n, azar) {
    const cosas = n === 1 ? COSAS_BAILE.slice(0, 3) : varios(COSAS_BAILE, [3, 4, 5, 5][n - 1], azar);
    return { cosas: varios(cosas, cosas.length, azar), sombras: varios(cosas, cosas.length, azar) };
  },
  picnic(n, azar) {
    const frutas = n === 1 ? ['🍓', ...varios(FRUTAS_PICNIC.slice(1), 2, azar)] : varios(FRUTAS_PICNIC, 4, azar);
    const cuantas = [[3], [2, 3], [3, 4], [5, 5]][n - 1];
    const pedido = cuantas.map((c, i) => ({ fruta: frutas[i], cuantas: c }));
    const mesa = [...pedido.flatMap((p) => Array(p.cuantas + (n === 4 ? 0 : 1)).fill(p.fruta)), ...frutas.slice(cuantas.length).flatMap((f) => (n === 4 ? [f] : [f, f]))];
    return { pedido, mesa: varios(mesa, mesa.length, azar) };
  },
  lago(n, azar) {
    const tipos = [['otro', 'otro'], ['otro', 'color'], ['color', 'reves'], ['color', 'reves', 'reves']][n - 1];
    const espejos = n < 3 ? 6 : 8;
    const usados = new Set();
    return { rondas: tipos.map((tipo) => {
      const libre = uno(ESPEJOS[tipo].filter((x) => !usados.has(x)), azar);
      usados.add(libre);
      const [igual, distinto] = tipo === 'otro' ? (azar() < 0.5 ? libre : [...libre].reverse()) : [libre, libre];
      return { tipo, espejos, igual, distinto, cual: Math.floor(azar() * espejos) };
    }) };
  },
  // giros: cuartos de vuelta que le faltan a cada pieza (0 = ya está bien; siempre queda alguna por girar).
  torre(n, azar) {
    const lado = n === 1 ? 2 : 3;
    const total = lado * lado;
    const mal = new Set(varios(Array.from({ length: total }, (_, i) => i), [4, 5, 7, 9][n - 1], azar));
    return { lado, giros: Array.from({ length: total }, (_, i) => (mal.has(i) ? 1 + Math.floor(azar() * 3) : 0)) };
  },
  dragon: (n) => ({ cosquillas: [20, 26, 32, 36][n - 1] }),
};
export const retoDe = (id, nivel, azar = Math.random) => RETOS[id](Math.max(1, Math.min(NIVELES_REINO, nivel)), azar);

/** Lugares del mapa en % (en horizontal; en vertical se cambian x e y): las 6 paradas y el castillo. */
export const SITIOS = [[9, 66], [22, 28], [36, 68], [51, 28], [64, 68], [77, 28], [90, 62]];
