// Temas de temporada: la app cambia de apariencia según la época del año (lógica pura, con pruebas).
//
//   Septiembre            → colegio       Del 1 de dic. al 6 de ene. → navidad
//   Octubre y noviembre   → otono         Del 7 de ene. a febrero    → invierno
//   24 oct. – 1 nov.      → halloween     Marzo a mayo               → primavera
//   Carnaval (cambia cada año, se calcula con la Pascua) → carnaval   Junio a agosto → verano
// Prioridad: halloween y carnaval ganan al tema del mes. En Familia se puede dejar «automático», fijar un tema, no usar
// ninguno, o apagar los temas de Navidad, Halloween o Carnaval. Es solo APARIENCIA: no cambia progreso ni recompensas.
// El dibujo de cada tema (decorados, mascota, fondos) está en ui/temas.js; aquí solo hay cuál toca y qué partículas usa.

export const TEMAS = {
  colegio: { nombre: 'Vuelta al cole', icono: '🎒', particulas: ['⭐', '✏️', '🍎', '📚', '🎒'] },
  otono: { nombre: 'Otoño', icono: '🍂', particulas: ['🍂', '🍁', '🍄', '🌰', '⭐'] },
  halloween: { nombre: 'Halloween', icono: '🎃', particulas: ['🎃', '👻', '🦇', '🍬', '⭐'] },
  navidad: { nombre: 'Navidad', icono: '🎄', particulas: ['❄️', '⭐', '🎄', '🎁', '🔔'] },
  invierno: { nombre: 'Invierno', icono: '⛄', particulas: ['❄️', '⛄', '🧣', '🧤', '⭐'] },
  carnaval: { nombre: 'Carnaval', icono: '🎭', particulas: ['🎭', '🎉', '🎈', '🎊', '✨'] },
  primavera: { nombre: 'Primavera', icono: '🌸', particulas: ['🌸', '🌷', '🦋', '🐝', '🌼'] },
  verano: { nombre: 'Verano', icono: '🏖️', particulas: ['☀️', '🍦', '🐚', '🌴', '⭐'] },
};
export const IDS_TEMAS = Object.keys(TEMAS);
/** Temas que la familia puede querer apagar (por costumbres o gustos). */
export const TEMAS_OPCIONALES = ['navidad', 'halloween', 'carnaval'];

/** Domingo de Pascua de un año (algoritmo gregoriano anónimo): { mes (1-12), dia }. */
export function pascua(anio) {
  const a = anio % 19;
  const b = Math.floor(anio / 100);
  const c = anio % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return { mes, dia };
}

const dia = (anio, mes, d) => Date.UTC(anio, mes - 1, d) / 86400000;

/** Carnaval: de la semana anterior al martes de carnaval (53 a 47 días antes de Pascua). */
export function esCarnaval(anio, mes, d) {
  const p = pascua(anio);
  const antes = dia(anio, p.mes, p.dia) - dia(anio, mes, d);
  return antes >= 47 && antes <= 53;
}

/** El tema «del mes» (sin Halloween ni Carnaval). */
function delMes(mes, d) {
  if (mes === 12 || (mes === 1 && d <= 6)) return 'navidad';
  if (mes === 1 || mes === 2) return 'invierno';
  if (mes >= 3 && mes <= 5) return 'primavera';
  if (mes >= 6 && mes <= 8) return 'verano';
  if (mes === 9) return 'colegio';
  return 'otono';
}

/**
 * Qué tema toca. `fecha`: Date. `ajustes`: { tema: 'auto' | 'ninguno' | id, temasDesactivados: [ids] }.
 * Devuelve el id del tema o null (sin tema).
 */
export function temaPara(fecha, { tema = 'auto', temasDesactivados = [] } = {}) {
  if (tema === 'ninguno') return null;
  if (IDS_TEMAS.includes(tema)) return tema; // fijado a mano: gana a todo
  const anio = fecha.getFullYear();
  const mes = fecha.getMonth() + 1;
  const d = fecha.getDate();
  let id = delMes(mes, d);
  if ((mes === 10 && d >= 24) || (mes === 11 && d === 1)) id = 'halloween';
  else if (esCarnaval(anio, mes, d)) id = 'carnaval';
  // Si ese tema está apagado en Familia, se usa el del mes (y sin Navidad, el de invierno).
  if (temasDesactivados.includes(id)) id = id === 'navidad' ? 'invierno' : delMes(mes, d);
  return id;
}

// Tema que se está usando ahora (lo fija ui/temas.js al aplicarlo; lo leen los efectos y la mascota).
let actual = null;
export const temaActual = () => actual;
export const fijarTema = (id) => { actual = IDS_TEMAS.includes(id) ? id : null; };
/** Emojis de los destellos y confeti del tema actual, o null si no hay tema. */
export const particulasTema = () => (actual ? TEMAS[actual].particulas : null);
