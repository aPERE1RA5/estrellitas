// Ajustes de la app (se cambian desde la pantalla Familia).
import * as bd from './db.js';

export const AJUSTES_POR_DEFECTO = {
  sonidos: true, // efectos de sonido
  voz: true, // frases habladas (grabaciones o voz del navegador)
  velocidadVoz: 0.9, // 0.6 – 1.2
  volumen: 0.8, // 0 – 1, para efectos y grabaciones
  preguntasPorSesion: 5,
  animaciones: true, // animaciones y efectos (confeti, destellos…); se apagan en Familia
  minutosDiarios: 15, // límite de juego al día (0 = sin límite)
  vozNombre: null, // voz elegida en Familia (null = la mejor automática)
  curso: null, // id del curso actual (null = el primero con contenido)
  abiertas: [], // asignaturas con `requiere` que la familia ha abierto a mano (Familia → Ajustes)
  bloqueos: true, // algunas asignaturas se abren al ganar todos los niveles de otras (p. ej. las sílabas tras las vocales y las letras)
  nivelMaximo: 4, // dificultad máxima (1 a 4) según la edad; los niveles altos se abren ganando los anteriores
  tema: 'auto', // tema de temporada: 'auto' (según la fecha), 'ninguno' o el id de un tema fijo
  temasDesactivados: [], // temas de temporada que la familia no quiere (p. ej. ['halloween'])
};

let actuales = { ...AJUSTES_POR_DEFECTO };

export async function cargarAjustes() {
  const guardados = await bd.leer('estado', 'ajustes');
  // En modo prueba no hay límite de tiempo salvo que el adulto lo ponga (para poder probarlo todo).
  const porDefecto = bd.MODO_PRUEBA ? { ...AJUSTES_POR_DEFECTO, minutosDiarios: 0 } : AJUSTES_POR_DEFECTO;
  actuales = { ...porDefecto, ...(guardados || {}) };
  return actuales;
}

export function ajustes() {
  return actuales;
}

export async function guardarAjustes(cambios) {
  actuales = { ...actuales, ...cambios };
  await bd.escribir('estado', actuales, 'ajustes');
  return actuales;
}
