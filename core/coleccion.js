// Colección de pegatinas (el álbum): animales, cosas del reino, de cocina y de belleza.
//
// Se consiguen APRENDIENDO, nunca por rapidez ni por jugar muchas horas:
//   - una pegatina por cada tema (ítem) que llega a dominar (caja 3 del repaso),
//   - y una por cada 3 sesiones terminadas (premia practicar).
// Como mucho se entregan MAX_POR_SESION al terminar una sesión; si hay más, esperan a la siguiente.
// No se pierden nunca. Las estrellas siguen siendo para el avatar: son cosas distintas.
//
// Se guarda en el almacén «estado» con la clave «coleccion»:
//   { pegatinas: ['gato', …], sesiones: 7, dominadosPremiados: 4, pendientes: 1 }
// La parte de cálculo es pura (sin base de datos) para poder probarla.
import * as bd from './db.js';

export const SESIONES_POR_PEGATINA = 3;
export const MAX_POR_SESION = 2;

// Ids estables (son lo que se guarda): no cambiar un id existente. Se pueden añadir más al final de cada página.
export const PAGINAS = [
  {
    id: 'reino', icono: '👑', titulo: 'El reino',
    pegatinas: [
      ['princesa', '👸', 'la princesa'], ['principe', '🤴', 'el príncipe'], ['castillo', '🏰', 'el castillo'],
      ['corona', '👑', 'la corona'], ['unicornio', '🦄', 'el unicornio'], ['hada', '🧚', 'el hada'],
      ['varita', '🪄', 'la varita mágica'], ['diamante', '💎', 'el diamante'], ['dragon', '🐉', 'el dragón'],
      ['arcoiris', '🌈', 'el arcoíris'], ['sirena', '🧜‍♀️', 'la sirena'], ['tiovivo', '🎠', 'el tiovivo'],
      ['estrella', '⭐', 'la estrella'], ['luna', '🌙', 'la luna'], ['escudo', '🛡️', 'el escudo'], ['osito', '🧸', 'el osito de peluche'],
      ['globo', '🎈', 'el globo'], ['regalo', '🎁', 'el regalo'], ['campana', '🔔', 'la campana'], ['cohete', '🚀', 'el cohete'],
    ],
  },
  {
    id: 'animales', icono: '🐾', titulo: 'Los animales',
    pegatinas: [
      ['gato', '🐱', 'el gato'], ['perro', '🐶', 'el perro'], ['conejo', '🐰', 'el conejo'], ['zorro', '🦊', 'el zorro'],
      ['panda', '🐼', 'el panda'], ['koala', '🐨', 'el koala'], ['leon', '🦁', 'el león'], ['tigre', '🐯', 'el tigre'],
      ['rana', '🐸', 'la rana'], ['pinguino', '🐧', 'el pingüino'], ['mariposa', '🦋', 'la mariposa'], ['abeja', '🐝', 'la abeja'],
      ['delfin', '🐬', 'el delfín'], ['tortuga', '🐢', 'la tortuga'], ['pollito', '🐥', 'el pollito'], ['jirafa', '🦒', 'la jirafa'],
      ['elefante', '🐘', 'el elefante'], ['cebra', '🦓', 'la cebra'], ['vaca', '🐮', 'la vaca'], ['cerdito', '🐷', 'el cerdito'],
      ['oveja', '🐑', 'la oveja'], ['pato', '🦆', 'el pato'], ['pulpo', '🐙', 'el pulpo'], ['ballena', '🐳', 'la ballena'],
      ['buho', '🦉', 'el búho'], ['mariquita', '🐞', 'la mariquita'], ['loro', '🦜', 'el loro'], ['erizo', '🦔', 'el erizo'],
    ],
  },
  {
    id: 'cocina', icono: '🧁', titulo: 'La cocina',
    pegatinas: [
      ['magdalena', '🧁', 'la magdalena'], ['tarta', '🍰', 'la tarta'], ['galleta', '🍪', 'la galleta'], ['donut', '🍩', 'el dónut'],
      ['fresa', '🍓', 'la fresa'], ['pizza', '🍕', 'la pizza'], ['helado', '🍦', 'el helado'], ['tortitas', '🥞', 'las tortitas'],
      ['chocolate', '🍫', 'el chocolate'], ['sandia', '🍉', 'la sandía'], ['piruleta', '🍭', 'la piruleta'], ['cereza', '🍒', 'las cerezas'],
      ['manzana', '🍎', 'la manzana'], ['platano', '🍌', 'el plátano'], ['uvas', '🍇', 'las uvas'], ['zanahoria', '🥕', 'la zanahoria'],
      ['queso', '🧀', 'el queso'], ['pan', '🍞', 'el pan'], ['miel', '🍯', 'la miel'], ['leche', '🥛', 'la leche'],
    ],
  },
  {
    id: 'belleza', icono: '💄', titulo: 'El salón de belleza',
    pegatinas: [
      ['pintalabios', '💄', 'el pintalabios'], ['unas', '💅', 'las uñas pintadas'], ['lazo', '🎀', 'el lazo'], ['vestido', '👗', 'el vestido'],
      ['zapato', '👠', 'el zapato'], ['anillo', '💍', 'el anillo'], ['espejo', '🪞', 'el espejo'], ['flor', '🌸', 'la flor'],
      ['sombrero', '👒', 'el sombrero'], ['bolso', '👜', 'el bolso'], ['peine', '🪮', 'el peine'], ['tulipan', '🌷', 'el tulipán'],
      ['jabon', '🧼', 'el jabón'], ['bufanda', '🧣', 'la bufanda'], ['ballet', '🩰', 'las zapatillas de ballet'], ['reloj', '⌚', 'el reloj'],
      ['gafas', '👓', 'las gafas'], ['guantes', '🧤', 'los guantes'], ['margarita', '🌼', 'la margarita'], ['rosa', '🌹', 'la rosa'],
    ],
  },
].map((p) => ({ ...p, pegatinas: p.pegatinas.map(([id, emoji, nombre]) => ({ id, emoji, nombre, pagina: p.id })) }));

/**
 * Pegatinas de aventura: una por cada aventura terminada en El Reino de las Estrellas Perdidas, en este orden. No salen en las sesiones ni se
 * guardan aparte: cuáles tiene se sabe por las aventuras de `estado/reino` (así también cuentan las terminadas antes de existir esta página).
 */
export const PAGINA_AVENTURAS = {
  id: 'aventuras', icono: '🏰', titulo: 'Mis aventuras',
  pegatinas: [
    ['🌷', 'las flores que cantan'], ['👠', 'los zapatitos brillantes'], ['🧺', 'el picnic del bosque'], ['🌈', 'el puente de arcoíris'],
    ['🪞', 'el espejo mágico'], ['🦄', 'el unicornio contento'], ['🐉', 'el dragón que se ríe'], ['💎', 'las cinco joyas mágicas'],
    ['👑', 'la corona del reino'], ['👸', 'la princesa valiente'], ['🎉', 'la fiesta del castillo'], ['🌟', 'la gran estrella del reino'],
  ].map(([emoji, nombre], i) => ({ id: `aventura-${i + 1}`, emoji, nombre, pagina: 'aventuras' })),
};
export const pegatinasDeAventura = (aventuras) => PAGINA_AVENTURAS.pegatinas.slice(0, aventuras);
/** La que se gana al terminar la aventura número `n` (null cuando ya las tiene todas). */
export const pegatinaDeAventura = (n) => PAGINA_AVENTURAS.pegatinas[n - 1] || null;

export const TODAS = PAGINAS.flatMap((p) => p.pegatinas);
export const pegatinaPorId = (id) => TODAS.find((x) => x.id === id);

export const estadoNuevo = () => ({ pegatinas: [], sesiones: 0, dominadosPremiados: null, pendientes: 0, personajes: [] });

/**
 * Cuántas pegatinas tocan al terminar una sesión (puro). Devuelve { estado, nuevas }.
 * `dominados` = ítems dominados ahora mismo (en total). La primera vez solo se apunta la cifra
 * (lo dominado antes de existir el álbum no se premia de golpe: se dan 2 de bienvenida).
 */
export function calcularPremios(anterior, { dominados }) {
  const e = { ...estadoNuevo(), ...anterior };
  let ganadas = e.pendientes;
  if (e.dominadosPremiados == null) {
    e.dominadosPremiados = dominados;
    ganadas += 2; // bienvenida al álbum
  } else if (dominados > e.dominadosPremiados) {
    ganadas += dominados - e.dominadosPremiados;
    e.dominadosPremiados = dominados;
  }
  e.sesiones += 1;
  if (e.sesiones % SESIONES_POR_PEGATINA === 0) ganadas += 1;
  const quedan = TODAS.length - e.pegatinas.length;
  const nuevas = Math.min(ganadas, MAX_POR_SESION, quedan);
  e.pendientes = Math.min(ganadas - nuevas, quedan - nuevas);
  return { estado: e, nuevas };
}

/**
 * Personajes (los favoritos que la familia ha subido) que ya se han ganado, solo los que aún existen. Puro.
 * Se gana uno al terminar cada sesión (`premioPersonaje`); aparecen en el álbum y se colorean en el taller.
 */
export function personajesGanados(estado, clavesFavoritos) {
  const hay = new Set(clavesFavoritos);
  return (estado.personajes || []).filter((k) => hay.has(k));
}

/** Elige el próximo personaje aún no ganado (o null si no queda ninguno). Puro. */
export function elegirPersonaje(estado, clavesFavoritos, azar = Math.random) {
  const ya = new Set(estado.personajes || []);
  const libres = clavesFavoritos.filter((k) => !ya.has(k));
  return libres.length ? libres[Math.floor(azar() * libres.length)] : null;
}

/**
 * El personaje que sale al terminar una sesión (puro): uno nuevo cada vez mientras quede alguno y, después, uno de los suyos.
 * El que se enseña está SIEMPRE entre los ganados: si sale en la fiesta, ella lo busca luego en el álbum y en el taller.
 */
export function premioPersonaje(estado, clavesFavoritos, azar = Math.random) {
  const nuevo = elegirPersonaje(estado, clavesFavoritos, azar);
  if (nuevo) return { estado: { ...estado, personajes: [...(estado.personajes || []), nuevo] }, clave: nuevo, nuevo: true };
  const suyos = personajesGanados(estado, clavesFavoritos);
  return { estado, clave: suyos.length ? suyos[Math.floor(azar() * suyos.length)] : null, nuevo: false };
}

/** Elige `n` pegatinas que aún no tiene, repartiendo entre páginas (puro; `azar` para probarlo). */
export function elegirPegatinas(tengo, n, azar = Math.random) {
  const res = [];
  const ya = new Set(tengo);
  for (let k = 0; k < n; k++) {
    // La página con menos pegatinas conseguidas (en proporción), para que el álbum crezca parejo.
    const paginas = PAGINAS
      .map((p) => ({ p, libres: p.pegatinas.filter((x) => !ya.has(x.id)) }))
      .filter((x) => x.libres.length)
      .sort((a, b) => (b.libres.length / b.p.pegatinas.length) - (a.libres.length / a.p.pegatinas.length) || azar() - 0.5);
    if (!paginas.length) break;
    const { libres } = paginas[0];
    const elegida = libres[Math.floor(azar() * libres.length)];
    ya.add(elegida.id);
    res.push(elegida);
  }
  return res;
}

// --- Con base de datos ---

export async function coleccion() {
  return { ...estadoNuevo(), ...((await bd.leer('estado', 'coleccion')) || {}) };
}

/** Al terminar una sesión: guarda y devuelve las pegatinas nuevas (puede ser una lista vacía) y el personaje que sale (`nuevo` o ya suyo). */
export async function premiarSesion({ dominados, favoritos = [] }) {
  const { estado, nuevas } = calcularPremios(await coleccion(), { dominados });
  const elegidas = elegirPegatinas(estado.pegatinas, nuevas);
  estado.pegatinas = [...estado.pegatinas, ...elegidas.map((x) => x.id)];
  const premio = premioPersonaje(estado, favoritos);
  await bd.escribir('estado', premio.estado, 'coleccion');
  return { pegatinas: elegidas, personaje: premio.clave, personajeNuevo: premio.nuevo };
}
