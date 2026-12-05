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

import elegir from './elegir.js';
import trazar from './trazar.js';
import contar from './contar.js';
import memoria from './memoria.js';
import laberinto from './laberinto.js';
import unirPuntos from './unir-puntos.js';
import clasificar from './clasificar.js';
import palabras from './palabras.js';
import globos from './globos.js';
import colorear from './colorear.js';
import construir from './construir.js';
import serie from './serie.js';
import sombras from './sombras.js';
import ruta from './ruta.js';
import calcular from './calcular.js';
import silabas from './silabas.js';
import lugar from './lugar.js';
import ordenar from './ordenar.js';
import intruso from './intruso.js';
import fabrica from './fabrica.js';
import escenas from './escenas.js';

export const JUEGOS = [elegir, globos, contar, memoria, clasificar, trazar, laberinto, unirPuntos, palabras, colorear, construir, serie, sombras, ruta, calcular, silabas, lugar, ordenar, intruso, fabrica, escenas];

export const juegoPorId = (id) => JUEGOS.find((j) => j.id === id);

/** Juegos disponibles para una asignatura, en el orden de su JSON. */
export function juegosDe(asignatura) {
  return (asignatura.juegos || [])
    .map(juegoPorId)
    .filter((j) => j && j.disponible && j.admite(asignatura));
}

/** Nombre corto y para qué sirve cada juego (se ve escrito en la pantalla de elegir juego, para los adultos). */
export const INFO_JUEGOS = {
  elegir: ['Elegir', 'Escucha la pregunta y toca la respuesta'],
  globos: ['Globos', 'Revienta los globos que piden'],
  contar: ['Contar', 'Pon en la cesta tantas cosas como pide'],
  memoria: ['Memoria', 'Encuentra las parejas de cartas'],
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
  escenas: ['Escenas', 'Busca la imagen: encima, debajo, cerca, lejos…'],
  fabrica: ['Fábrica de sílabas', 'Junta la consonante con la vocal: P + A = pa'],
};
