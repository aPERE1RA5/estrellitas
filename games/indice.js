// Registro de juegos. Cada juego es un módulo con esta interfaz común:
//
//   export default {
//     id: 'elegir',             // el mismo id que aparece en "juegos" del JSON
//     icono: '👆',              // se muestra si una asignatura tiene varios juegos
//     disponible: true,         // false mientras esté sin hacer
//     admite(asignatura) {...}, // ¿tiene la asignatura lo que este juego necesita?
//     async jugar(ctx) {...},   // juega y devuelve los resultados por ítem
//     frases(asignatura) {...}, // (opcional) frases que dirá, para la lista de grabaciones
//     itemsValidos(asignatura, { opciones }) {...}, // (opcional) ítems con los que puede jugar (si no, todos);
//                                    `opciones` es el nivel de dificultad (2 a 4) por si filtra por dificultad
//     admiteItems(asignatura, items) {...}, // (opcional) ¿sirve para estos ítems? (repaso mezclado)
//     (resultado.neutro: true = lo resolvió, pero no dice si lo sabe: no da estrella, no baja en el repaso y no impide ganar)
//     unicos: true, maxItems: 6,  // (opcional) cada ítem una sola vez y como máximo 6 por sesión
//   }
//
// ctx (lo prepara ui/sesion.js):
//   contenedor   elemento donde dibujar el juego
//   asignatura   el JSON de la asignatura
//   items        ítems que hay que preguntar (ya elegidos por el repaso adaptativo)
//   comun        frases comunes (content/comun.json)
//   decir(texto, {idioma})  dice una frase (grabación o voz del navegador); devuelve promesa
//   callar()     corta la voz
//   sonar(nombre) efecto: 'toque' | 'acierto' | 'casi' | 'estrella' | 'fin'
//   senal        AbortSignal: se activa si se sale de la sesión a mitad
//   alResultado(resultado)  llamar en cuanto se termine cada ítem
//
// resultado = { item: 'a', acierto: true /* a la primera */, intentos: 1, confusiones: ['e'] }
// jugar() devuelve la lista de resultados (puede ser más corta si se sale antes).

// Cada juego se descarga y se lee SOLO cuando hace falta (al abrir una asignatura, un repaso o Familia):
// el mapa arranca sin los ~170 KB de los juegos. Un juego nuevo: añádelo aquí con su import().
const CARGADORES = {
  elegir: () => import('./elegir.js'),
  globos: () => import('./globos.js'),
  contar: () => import('./contar.js'),
  memoria: () => import('./memoria.js'),
  unir: () => import('./unir.js'),
  clasificar: () => import('./clasificar.js'),
  trazar: () => import('./trazar.js'),
  laberinto: () => import('./laberinto.js'),
  'unir-puntos': () => import('./unir-puntos.js'),
  palabras: () => import('./palabras.js'),
  colorear: () => import('./colorear.js'),
  construir: () => import('./construir.js'),
  serie: () => import('./serie.js'),
  sombras: () => import('./sombras.js'),
  ruta: () => import('./ruta.js'),
  calcular: () => import('./calcular.js'),
  silabas: () => import('./silabas.js'),
  lugar: () => import('./lugar.js'),
  ordenar: () => import('./ordenar.js'),
  intruso: () => import('./intruso.js'),
  fabrica: () => import('./fabrica.js'),
  escenas: () => import('./escenas.js'),
  busca: () => import('./busca.js'),
  muneco: () => import('./muneco.js'),
  cara: () => import('./cara.js'),
};
export const IDS_JUEGOS = Object.keys(CARGADORES);

const cargados = new Map(); // id -> módulo del juego
const pendientes = new Map(); // id -> promesa de carga

/** Juegos ya cargados, en el orden de CARGADORES (se completa con cargarJuegos). */
export let JUEGOS = [];

/** Carga los juegos con esos ids (todos si no se dice): hay que esperarla antes de juegosDe/juegoPorId. */
export async function cargarJuegos(ids = IDS_JUEGOS) {
  await Promise.all([...new Set(ids)].filter((id) => CARGADORES[id] && !cargados.has(id)).map((id) => {
    if (!pendientes.has(id)) pendientes.set(id, CARGADORES[id]().then((m) => { cargados.set(id, m.default); }));
    return pendientes.get(id);
  }));
  JUEGOS = IDS_JUEGOS.filter((id) => cargados.has(id)).map((id) => cargados.get(id));
  return JUEGOS;
}

/** Carga los juegos que pueden hacer falta para estas asignaturas. */
export const cargarJuegosDe = (asignaturas) => cargarJuegos(asignaturas.flatMap((a) => a.juegos || []));

/** ¿Tiene la asignatura algún juego conocido? (para el mapa, sin cargar los juegos; comprobar.mjs asegura que alguno la admite) */
export const tieneJuegos = (asignatura) => (asignatura.juegos || []).some((id) => CARGADORES[id]);

export const juegoPorId = (id) => cargados.get(id);

/** Juegos disponibles para una asignatura, en el orden de su JSON (solo los ya cargados: antes, cargarJuegosDe). */
export function juegosDe(asignatura) {
  return (asignatura.juegos || [])
    .map(juegoPorId)
    .filter((j) => j && j.disponible && j.admite(asignatura));
}

/** ¿Hay algún juego que pueda preguntar este ítem él solo? (repaso mezclado; con los juegos ya cargados) */
export const sePuedePreguntar = (asignatura, item) => juegosDe(asignatura).some((j) => (j.admiteItems ? j.admiteItems(asignatura, [item])
  : !j.itemsValidos || j.itemsValidos(asignatura).some((it) => it.id === item.id)));

/** Nombre corto y para qué sirve cada juego (se ve escrito en la pantalla de elegir juego, para los adultos). */
export const INFO_JUEGOS = {
  elegir: ['Elegir', 'Escucha la pregunta y toca la respuesta'],
  globos: ['Globos', 'Revienta los globos que piden'],
  contar: ['Contar', 'Pon en la cesta tantas cosas como pide'],
  memoria: ['Memoria', 'Encuentra las parejas de cartas'],
  unir: ['Unir', 'Une cada letra o número con su pareja'],
  clasificar: ['Clasificar', 'Arrastra cada dibujo a su caja'],
  trazar: ['Trazar', 'Sigue el camino con el dedo o el S Pen'],
  laberinto: ['Laberinto', 'Lleva al personaje hasta la meta'],
  'unir-puntos': ['Unir puntos', 'Une los puntos en orden y descubre el dibujo'],
  palabras: ['Palabras', 'Forma la palabra con las letras'],
  colorear: ['Colorear', 'Pinta cada parte del color que piden'],
  construir: ['Construir', 'Haz torres con bloques'],
  serie: ['Series', '¿Qué viene después? Sigue el patrón'],
  sombras: ['Sombras', 'Arrastra cada dibujo a su sombra'],
  ruta: ['Ruta', 'Dile con flechas el camino a la princesa'],
  calcular: ['Calcular', 'Sumar, restar y comparar con dibujos'],
  silabas: ['Sílabas', 'Palmea las sílabas de la palabra'],
  lugar: ['Lugar', 'Pon el animal encima, debajo, dentro…'],
  ordenar: ['Ordenar', 'Ordena por tamaño'],
  intruso: ['Intruso', '¿Cuál sobra? Busca el distinto'],
  muneco: ['Muñeco', 'Pon cada pieza del cuerpo en su hueco'],
  cara: ['Caritas', 'Monta la carita de cada emoción'],
  busca: ['Busca', 'Toca el animal que está encima, debajo, dentro…'],
  escenas: ['Escenas', 'Busca la imagen: encima, debajo, cerca, lejos…'],
  fabrica: ['Fábrica de sílabas', 'Junta la consonante con la vocal: P + A = pa'],
};
