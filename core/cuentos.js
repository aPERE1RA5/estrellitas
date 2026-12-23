// Cuentos animados: el texto de cada cuento, dónde se quedó y los dos juegos del final. Sin pantallas (están en ui/cuentos/).
// Las frases van numeradas desde 1: ese número es el de su voz (cuentos/<id>/voz/<n>.mp3) y el del archivo que graba la familia.
import * as bd from './db.js';

function barajarCon(lista, azar) {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(azar() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; }
  return l;
}

/** Semitonos que se le suben o bajan a la voz de quien graba, según quién habla (la narradora no se toca). */
export const TONOS = { Narradora: 0, Caperucita: 1.5, Mamá: 0.5, Abuela: -1, Cazador: -1.8, Lobo: -2.5, Pequeño: 3, Mediano: 2, Mayor: 1 };

// [quién lo dice, qué dice, segundos de pausa después]
const CAPERUCITA = [
  ['Narradora', 'Había una vez una niña que siempre llevaba una capa roja con capucha. Por eso, todos la llamaban Caperucita Roja.', 0.7],
  ['Narradora', 'Un día, su mamá la llamó.', 0.6],
  ['Mamá', 'Caperucita, la abuelita está malita. ¿Le llevas esta cesta?', 0.5],
  ['Narradora', '¿La ayudas? Mete en la cesta el pan, la miel y las manzanas.', 0.9],
  ['Mamá', 'Y recuerda: ve siempre por el camino, y no te pares a hablar con desconocidos.', 0.5],
  ['Caperucita', '¡Sí, mamá! ¡Te lo prometo!', 1.0],
  ['Narradora', 'La abuelita vivía al otro lado del bosque.', 0.6],
  ['Narradora', 'Lleva a Caperucita por el camino, pasito a pasito.', 0.8],
  ['Narradora', 'Los pájaros cantaban, y el sol brillaba entre las hojas.', 0.6],
  ['Narradora', 'Pero, de pronto, los pájaros se callaron.', 1.2],
  ['Narradora', 'Algo se movía entre los arbustos. ¿Qué será?', 0.9],
  ['Narradora', '¡Era el lobo! Un lobo grande, con los dientes muy largos.', 0.6],
  ['Lobo', 'Buenos días, Caperucita. ¿Adónde vas tan solita?', 0.6],
  ['Narradora', 'Caperucita se olvidó de lo que le había dicho su mamá.', 0.5],
  ['Caperucita', 'Voy a ver a mi abuelita, que vive al final del camino.', 0.6],
  ['Lobo', 'Qué niña tan buena. ¿Y por qué no le llevas unas flores?', 0.7],
  ['Narradora', 'Y el lobo sonrió, enseñando todos los dientes.', 1.1],
  ['Narradora', 'Caperucita salió del camino, y empezó a coger flores.', 0.7],
  ['Narradora', 'Coge tú también. Necesita cinco flores.', 0.8],
  ['Caperucita', '¡Qué bonitas! ¡A la abuelita le van a encantar!', 0.8],
  ['Narradora', 'Mientras tanto, el lobo corría y corría, por el camino más corto.', 1.1],
  ['Narradora', 'El lobo llegó el primero a la casita. Llama a la puerta. Toc, toc, toc.', 0.7],
  ['Abuela', '¿Quién es?', 0.7],
  ['Lobo', 'Soy yo, abuelita. Soy Caperucita.', 0.7],
  ['Abuela', 'Pasa, bonita. La puerta está abierta.', 0.9],
  ['Narradora', 'El lobo entró, dio un salto muy grande, y...', 0.5],
  ['Narradora', '¡Ñam! ¡Se tragó a la abuelita enterita!', 1.0],
  ['Narradora', 'Después se puso su gorro y sus gafas, se metió en la cama, y esperó.', 1.1],
  ['Narradora', 'Caperucita llegó a la casita, y empujó la puerta, muy despacio.', 0.6],
  ['Narradora', 'Todo estaba oscuro. En la cama había alguien, tapado hasta la nariz.', 1.1],
  ['Caperucita', 'Abuelita, ¡qué orejas tan grandes tienes!', 0.6],
  ['Lobo', 'Son para oírte mejor, cariño.', 0.7],
  ['Caperucita', '¡Y qué ojos tan grandes tienes!', 0.6],
  ['Lobo', 'Son para verte mejor.', 0.9],
  ['Caperucita', 'Abuelita, ¡qué boca tan grande tienes!', 1.6],
  ['Lobo', '¡Es para comerte mejor!', 0.9],
  ['Narradora', '¡Ñam! De un solo bocado, el lobo se tragó también a Caperucita.', 1.4],
  ['Narradora', 'Con la barriga muy llena, salió de la casa, se tumbó en la hierba, y se quedó dormido.', 1.2],
  ['Narradora', '¡Hay que pedir ayuda! Toca la campana, muy fuerte.', 0.8],
  ['Cazador', '¡Ya voy! ¿Qué son esos ronquidos? ¡Pero si es el lobo!', 0.6],
  ['Narradora', 'La barriga del lobo se movía. ¡Había alguien dentro!', 0.7],
  ['Narradora', 'El cazador cogió unas tijeras muy grandes. Y, con cuidado, ris, ras, ris, ras, abrió la barriga.', 0.8],
  ['Narradora', '¡Salió Caperucita! ¡Y salió la abuelita! ¡Enteritas las dos!', 0.7],
  ['Cazador', 'Chsss. Ahora, vamos a llenarle la barriga de piedras.', 0.7],
  ['Narradora', 'Mete tú las piedras. Vamos a contar hasta seis.', 0.8],
  ['Narradora', 'La abuelita cosió la barriga, y todos se escondieron.', 0.7],
  ['Lobo', '¡Ay, cuánto me pesa la barriga!', 0.8],
  ['Narradora', 'Clonc, clonc, clonc, sonaban las piedras. El lobo casi no podía andar.', 0.7],
  ['Narradora', 'Se fue despacito, muy despacito, y nunca más volvió a comerse a nadie.', 1.1],
  ['Abuela', '¡Qué susto, mi niña! Ven, dame un abrazo.', 0.6],
  ['Caperucita', 'Abuelita, ya no me saldré del camino, ni hablaré con desconocidos.', 0.6],
  ['Narradora', 'Reparte tú la merienda. Pan con miel para todos.', 0.8],
  ['Narradora', 'Y juntos merendaron, y rieron, hasta que se hizo de noche.', 1.0],
  ['Narradora', 'Y colorín, colorado, este cuento se ha acabado.', 0.5],
  ['Narradora', '¡Uno!', 0.2],
  ['Narradora', '¡Dos!', 0.2],
  ['Narradora', '¡Tres!', 0.2],
  ['Narradora', '¡Cuatro!', 0.2],
  ['Narradora', '¡Cinco!', 0.2],
  ['Narradora', '¡Y seis!', 0.2],
];

const CERDITOS = [
  ['Narradora', 'Había una vez tres cerditos que vivían con su mamá: el pequeño, el mediano y el mayor.', 0.6],
  ['Narradora', 'Un día, llegó la hora de hacer cada uno su propia casa.', 0.6],
  ['Mamá', 'Haced una casa muy fuerte. ¡Y cuidado con el lobo!', 0.7],
  ['Narradora', 'Dale a cada uno su bolsa: la pequeña, la mediana y la grande.', 0.8],
  ['Mayor', '¡Adiós, mamá! ¡Tendremos cuidado!', 0.9],
  ['Narradora', 'El cerdito pequeño solo pensaba en jugar. Hizo su casa de paja, porque era lo más rápido.', 0.6],
  ['Narradora', 'Ayúdale tú. Pon la paja en la casa.', 0.8],
  ['Pequeño', '¡Ya está! ¡Qué fácil! ¡Me voy a jugar!', 0.9],
  ['Narradora', 'El mediano hizo su casa de madera. Tardó un poco más, pero no mucho.', 0.6],
  ['Narradora', 'Toca los clavos con el martillo. Toc, toc, toc.', 0.8],
  ['Mediano', '¡Terminada! ¡Espérame, hermanito, que voy a jugar!', 0.9],
  ['Narradora', 'El mayor hizo su casa de ladrillos. Trabajó un día, y otro día, y otro más.', 0.6],
  ['Mediano', '¡Ven a jugar! ¡Tardas mucho!', 0.6],
  ['Mayor', 'Primero voy a terminar mi casa. ¡Quiero que sea muy fuerte!', 0.6],
  ['Narradora', 'Ponle tú los ladrillos que faltan. Vamos a contar hasta ocho.', 0.8],
  ['Narradora', 'Pero, entre los árboles, alguien los estaba mirando...', 1.2],
  ['Narradora', '¡Era el lobo! Y tenía muchísima hambre.', 0.7],
  ['Lobo', 'Cerdito, cerdito, ¡déjame entrar!', 0.8],
  ['Pequeño', '¡No, no y no! ¡No te voy a abrir!', 0.7],
  ['Lobo', 'Pues soplaré, y soplaré, ¡y tu casa tiraré!', 0.8],
  ['Narradora', 'El lobo cogió aire. Tócale la barriga, y verás.', 0.6],
  ['Narradora', '¡Fuuuuu! ¡La casa de paja salió volando!', 0.9],
  ['Narradora', 'Y el cerdito pequeño corrió, y corrió, a casa de su hermano.', 1],
  ['Narradora', '¡Que viene el lobo! Deprisa, cierra las ventanas.', 0.7],
  ['Lobo', 'Cerditos, cerditos, ¡dejadme entrar!', 0.7],
  ['Mediano', '¡No, no y no! ¡No te vamos a abrir!', 0.6],
  ['Lobo', 'Pues soplaré, y soplaré, ¡y vuestra casa tiraré!', 0.6],
  ['Narradora', 'Sopló una vez, y la casa tembló. Sopló otra vez, y...', 0.2],
  ['Narradora', '¡Cataplum! ¡La casa de madera se cayó!', 1],
  ['Narradora', '¡Corred, cerditos, corred! Llévalos por el camino, hasta la casa de ladrillos.', 0.6],
  ['Pequeño', '¡Abre, hermano, abre! ¡Que nos come el lobo!', 0.6],
  ['Mayor', '¡Entrad, deprisa! Aquí no os pasará nada.', 0.6],
  ['Narradora', 'Y la puerta se cerró. ¡Pum!', 0.9],
  ['Lobo', 'Pues soplaré, y soplaré, ¡y esta casa también la tiraré!', 0.7],
  ['Narradora', 'Ayúdale a coger aire. ¡A ver qué pasa!', 0.6],
  ['Narradora', 'Sopló, y sopló, y volvió a soplar. Pero la casa no se movió ni un poquito.', 0.8],
  ['Narradora', 'El lobo se puso rojo, como un tomate. ¡Ya no le quedaba aire!', 0.9],
  ['Lobo', 'Pues entraré... por la chimenea.', 1],
  ['Mediano', '¡Está en el tejado! ¿Qué hacemos?', 0.6],
  ['Mayor', 'Tengo una idea. ¡Vamos a hacer sopa!', 0.7],
  ['Narradora', 'Echa tú las verduras en la olla: la zanahoria, la patata y la calabaza.', 0.8],
  ['Narradora', 'El lobo bajaba, muy despacito, por la chimenea. Y entonces...', 0.5],
  ['Narradora', '¡Chof! ¡Se cayó de culo en la sopa!', 0.9],
  ['Lobo', '¡Ay, ay, ay! ¡Cómo quema mi cola!', 0.8],
  ['Narradora', 'Salió corriendo, muy lejos, muy lejos, y nunca más volvió.', 1.1],
  ['Pequeño', '¡Gracias, hermano! ¡Tu casa es la más fuerte del mundo!', 0.6],
  ['Mayor', 'Ahora es la casa de los tres.', 0.6],
  ['Narradora', '¡Vamos a hacer una fiesta! Enciende tú los farolillos.', 0.6],
  ['Narradora', 'Mamá vino a verlos, y todos bailaron hasta muy tarde.', 0.9],
  ['Narradora', 'Y colorín, colorado, este cuento se ha acabado.', 0.6],
  ['Narradora', '¡Uno!', 0.2],
  ['Narradora', '¡Dos!', 0.2],
  ['Narradora', '¡Tres!', 0.2],
  ['Narradora', '¡Cuatro!', 0.2],
  ['Narradora', '¡Cinco!', 0.2],
  ['Narradora', '¡Seis!', 0.2],
  ['Narradora', '¡Siete!', 0.2],
  ['Narradora', '¡Y ocho!', 0.2],
];

export const CUENTOS = [
  { id: 'caperucita', nombre: 'Caperucita Roja', frases: CAPERUCITA, escenas: 10, minis: 8, modulo: () => import('../ui/cuentos/caperucita.js'),
    solas: [55, 56, 57, 58, 59, 60], // las que siguen solas aunque lea ella: se dicen mientras juega (contar las piedras)
    iconos: ['mini-1', 'mini-6', 'mini-8', 'cara-lobo', 'cara-abuela', 'cara-caperucita'], // los de los dos juegos del final
    caras: { Caperucita: 'caperucita', Mamá: 'mama', Abuela: 'abuela', Lobo: 'lobo', Cazador: 'cazador' },
    pegatinas: ['Caperucita Roja', 'Caperucita y la abuelita', 'el cazador valiente'] },
  { id: 'cerditos', nombre: 'Los tres cerditos', frases: CERDITOS, escenas: 10, minis: 8, modulo: () => import('../ui/cuentos/cerditos.js'),
    solas: [51, 52, 53, 54, 55, 56, 57, 58], // contar los ladrillos
    iconos: ['mini-1', 'mini-4', 'mini-8', 'cara-lobo', 'cara-pequeno', 'cara-mayor'],
    caras: { Pequeño: 'pequeno', Mediano: 'mediano', Mayor: 'mayor', Mamá: 'mama', Lobo: 'lobo' },
    pegatinas: ['el cerdito pequeño', 'el cerdito mediano', 'el cerdito mayor'] },
];
/**
 * Pegatinas de los cuentos: la primera, al contarlo entero; la segunda y la tercera, al contarlo otra vez. Son sus propios personajes (cuentos/<id>/peg-<n>.webp, tools/cuentos/pegatinas.py). No se
 * guardan aparte: salen de las veces que lo ha acabado (`estado/cuentos`), así que cuentan también las de antes. No cambies su orden.
 */
export const PAGINA_CUENTOS = { id: 'cuentos', icono: '📚', titulo: 'Mis cuentos',
  pegatinas: CUENTOS.flatMap((c) => c.pegatinas.map((nombre, i) => ({ id: `cuento-${c.id}-${i + 1}`, emoji: '📖', nombre, pagina: 'cuentos', imagen: `cuentos/${c.id}/peg-${i + 1}.webp` }))) };
/** La que se gana al acabar el cuento por vez número `veces` (null si ya las tiene todas). */
export const pegatinaDeCuento = (cuento, veces) => (veces >= 1 && PAGINA_CUENTOS.pegatinas.find((x) => x.id === `cuento-${cuento.id}-${veces}`)) || null;
export const pegatinasDeCuentos = async () => (await Promise.all(CUENTOS.map(async (c) => { const { veces } = await leerCuento(c); return c.pegatinas.map((_, i) => pegatinaDeCuento(c, i + 1)).slice(0, veces); }))).flat();
export const cuentoPorId = (id) => CUENTOS.find((c) => c.id === id);

/** { 1: { q, t, p }, … }, como las usa el motor. */
export const frasesDe = (cuento) => Object.fromEntries(cuento.frases.map(([q, t, p], i) => [i + 1, { q, t, p, sola: cuento.solas.includes(i + 1) }]));

/** La palabra sin signos («¡Ñam!» → «ñam»): es lo que se oye al tocarla. */
export const palabraLimpia = (p) => p.toLowerCase().replace(/[^\p{L}\d]+/gu, '');
/** Todas las palabras del cuento, sin repetir (se graban sueltas, para poder tocarlas al leer). */
export const palabrasDe = (cuento) => [...new Set(cuento.frases.flatMap(([, t]) => t.split(/[^\p{L}\d]+/u).map(palabraLimpia)).filter(Boolean))].sort();

export const FRASES_CUENTOS = {
  libreria: '¿Qué cuento quieres?',
  hola: 'Toca la oreja para escuchar el cuento, o el libro para leerlo.',
  seguir: 'Seguimos por donde lo dejamos.',
  final: '¡Qué bien contado! ¿Quieres jugar con el cuento?',
  escuchar: 'Escuchar',
  leer: 'Leer',
  paginas: '¿Qué página quieres?',
  faltan: 'Te quedan páginas por descubrir. ¡Toca una que brille!',
  pegatina: '¡Una pegatina del cuento para tu álbum!',
  ordenar: '¿Qué pasó primero? Toca los dibujos en orden.',
  ordenarCasi: 'Casi. Eso pasó un poco después.',
  ordenarBien: '¡Muy bien! Así fue el cuento.',
  quien: '¿Quién lo dijo? Escucha y toca.',
  quienCasi: 'Casi. Escucha otra vez.',
  quienBien: '¡Has reconocido todas las voces!',
  fallo: 'El cuento no se ha podido abrir. La primera vez hace falta internet.',
};
export const frasesCuentos = () => [...CUENTOS.map((c) => c.nombre), ...Object.values(FRASES_CUENTOS), ...CUENTOS.flatMap((c) => Object.keys(c.caras)), ...CUENTOS.flatMap(palabrasDe)];

// --- Dónde se quedó: { <id>: { escena (la que toca, desde 0), veces (entero), vistas (las ya contadas de esta vez) } }
// Se puede ir a cualquier página; el cuento cuenta como acabado cuando se han visto todas, en el orden que sea.
function limpio(cuento, g) {
  const escena = Math.min(cuento.escenas - 1, Math.max(0, Math.floor(Number(g?.escena)) || 0));
  const vistas = Array.isArray(g?.vistas) ? [...new Set(g.vistas)].filter((n) => Number.isInteger(n) && n >= 0 && n < cuento.escenas).sort((a, b) => a - b)
    : Array.from({ length: escena }, (_, n) => n); // guardado antes de poder ir a una página: vio las anteriores
  return { escena, veces: Math.max(0, Math.floor(Number(g?.veces)) || 0), vistas };
}
export const leerCuento = async (cuento) => limpio(cuento, (await bd.leer('estado', 'cuentos'))?.[cuento.id]);
/** Apunta que la escena `n` (desde 0) ha acabado: toca la siguiente y, si ya las ha visto todas, un cuento entero más. Devuelve cómo queda. */
export function avanzar(cuento, e, n) {
  const vistas = [...new Set([...e.vistas, n])].sort((a, b) => a - b), escena = (n + 1) % cuento.escenas;
  return vistas.length >= cuento.escenas ? { escena, veces: e.veces + 1, vistas: [] } : { ...e, escena, vistas };
}
export const guardarCuento = (cuento, cambio) => bd.enSerie('cuentos', async () => {
  const todos = (await bd.leer('estado', 'cuentos')) || {}, nuevo = limpio(cuento, cambio(limpio(cuento, todos[cuento.id])));
  await bd.escribir('estado', { ...todos, [cuento.id]: nuevo }, 'cuentos');
  return nuevo;
});

// --- Juegos del final
/** Ordenar: `cuantas` láminas del cuento. `orden`, como pasaron; `mesa`, revueltas (nunca ya en orden). */
export function retoOrdenar(cuento, cuantas, azar = Math.random) {
  const orden = barajarCon(Array.from({ length: cuento.minis }, (_, i) => i + 1), azar).slice(0, cuantas).sort((a, b) => a - b);
  let mesa = barajarCon(orden, azar);
  if (mesa.every((x, i) => x === orden[i])) mesa = [...orden.slice(1), orden[0]];
  return { orden, mesa };
}
/** ¿Quién lo dijo?: frases de personajes distintos mientras se pueda, cada una con tres caras (la buena, una vez). */
export function retoQuien(cuento, cuantas, azar = Math.random) {
  const quienes = Object.keys(cuento.caras), usadas = new Set(), preguntas = [];
  while (preguntas.length < cuantas) {
    for (const q of barajarCon(quienes, azar)) {
      if (preguntas.length >= cuantas) break;
      const libres = cuento.frases.map(([w], i) => [w, i + 1]).filter(([w, n]) => w === q && !usadas.has(n));
      if (!libres.length) continue;
      const n = libres[Math.floor(azar() * libres.length)][1];
      usadas.add(n);
      preguntas.push({ frase: n, quien: q, caras: barajarCon([q, ...barajarCon(quienes.filter((x) => x !== q), azar).slice(0, 2)], azar) });
    }
  }
  return preguntas;
}

// --- La voz de la familia (se queda en la tablet, como las fotos)
export const PREFIJO_VOZ = 'voz/';
export const claveVoz = (cuento, n) => `${PREFIJO_VOZ}${cuento.id}/${n}`;
/** Número de la frase según el nombre del archivo («7.m4a», «frase 07.mp3»); null si no lo dice claro. */
export function fraseDeArchivo(cuento, nombre) {
  const numeros = nombre.replace(/\.[a-z0-9]{2,4}$/i, '').match(/\d+/g) || [], n = Number(numeros[0]);
  return numeros.length === 1 && n >= 1 && n <= cuento.frases.length ? n : null;
}
export const vocesDe = async (cuento) => new Map((await bd.leerVarios('imagenes', cuento.frases.map((_, i) => claveVoz(cuento, i + 1)))).filter((r) => r?.blob).map((r) => [Number(r.clave.split('/').pop()), r.blob]));
export const guardarVoz = (cuento, n, blob) => bd.escribir('imagenes', { clave: claveVoz(cuento, n), blob, fecha: new Date().toISOString() });
export const borrarVoz = (cuento, n) => bd.borrar('imagenes', claveVoz(cuento, n));
