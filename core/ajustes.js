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
  limiteFamilia: false, // ¿Jugamos en familia (juegos, el Reino y los cuentos) gasta el tiempo del día? false = sin límite
  limiteTaller: true, // ¿el taller gasta el tiempo del día? false = sin límite
  vozGrabada: true, // usar las grabaciones naturales de audio/ (false = siempre la voz del navegador)
  vozNombre: null, // voz elegida en Familia (null = la mejor automática)
  curso: null, // id del curso actual (null = el primero con contenido)
  abiertas: [], // asignaturas con `requiere` que la familia ha abierto a mano (Familia → Ajustes)
  bloqueos: true, // algunas asignaturas se abren al ganar todos los niveles de otras (p. ej. las sílabas tras las vocales y las letras)
  simularBloqueos: false, // solo en modo prueba: ver las asignaturas cerradas como las ve la niña (por defecto, abiertas para poder probarlo todo)
  nivelMaximo: 4, // dificultad máxima (1 a 4) según la edad; los niveles altos se abren ganando los anteriores
  soplarDeVerdad: false, // cuentos: soplar con el micrófono (se enciende en Familia, que es donde se pide el permiso; no se graba nada)
  dificultadReino: 'normal', // El Reino de las Estrellas Perdidas: 'suave', 'normal' o 'dificil' (core/reino.js)
  tema: 'auto', // tema de temporada: 'auto' (según la fecha), 'ninguno' o el id de un tema fijo
  temasDesactivados: [],
  musica: true, // música de ambiente en el inicio, el mapa, el taller y los juegos en familia (nunca mientras aprende)
  volumenMusica: 0.5, // 0 – 1
  minutosMusica: 5, // minutos seguidos que suena antes de descansar hasta cambiar de sitio (0 = no descansa)
  musicaZonas: {}, // melodía por zona ({ mapa: 'paseo', taller: 'ninguna'… }); lo que falta, la de MUSICA_POR_DEFECTO // temas de temporada que la familia no quiere (p. ej. ['halloween'])
};

let actuales = { ...AJUSTES_POR_DEFECTO };

export async function cargarAjustes() {
  const guardados = await bd.leer('estado', 'ajustes');
  // En modo prueba no hay límite de tiempo salvo que el adulto lo ponga (para poder probarlo todo).
  // El límite diario de la prueba se guarda aparte (en la base de prueba) para no quitar el límite real.
  const delLimite = bd.MODO_PRUEBA ? { minutosDiarios: (await bd.leer('estado', 'limitePrueba')) ?? 0 } : {};
  actuales = { ...AJUSTES_POR_DEFECTO, ...(guardados || {}), ...delLimite };
  return actuales;
}

export function ajustes() {
  return actuales;
}

export async function guardarAjustes(cambios) {
  actuales = { ...actuales, ...cambios };
  if (bd.MODO_PRUEBA && 'minutosDiarios' in cambios) await bd.escribir('estado', cambios.minutosDiarios, 'limitePrueba');
  const { minutosDiarios: _prueba, ...resto } = actuales;
  const real = bd.MODO_PRUEBA ? { ...resto, minutosDiarios: (await bd.leer('estado', 'ajustes'))?.minutosDiarios ?? AJUSTES_POR_DEFECTO.minutosDiarios } : actuales;
  await bd.escribir('estado', real, 'ajustes');
  return actuales;
}
