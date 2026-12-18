// Nombres de los números (para contar en voz alta). El índice 0 es el «uno».
export const NUMEROS = [
  'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez',
  'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte',
];

const DECENAS = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const VEINTI = ['veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];

/** Cómo se dice un número del 1 al 100 en voz alta («treinta y cuatro»). */
export function nombreNumero(n) {
  if (!Number.isInteger(n) || n < 1 || n > 100) return String(n);
  if (n <= 20) return NUMEROS[n - 1];
  if (n === 100) return 'cien';
  if (n < 30) return VEINTI[n - 20];
  const d = Math.floor(n / 10);
  return n % 10 ? `${DECENAS[d]} y ${NUMEROS[(n % 10) - 1]}` : DECENAS[d];
}

/** El abecedario español, con cómo se dice cada letra en voz alta. */
export const ABECEDARIO = [
  ['A', 'a'], ['B', 'be'], ['C', 'ce'], ['D', 'de'], ['E', 'e'], ['F', 'efe'], ['G', 'ge'], ['H', 'hache'],
  ['I', 'i'], ['J', 'jota'], ['K', 'ka'], ['L', 'ele'], ['M', 'eme'], ['N', 'ene'], ['Ñ', 'eñe'], ['O', 'o'],
  ['P', 'pe'], ['Q', 'cu'], ['R', 'erre'], ['S', 'ese'], ['T', 'te'], ['U', 'u'], ['V', 'uve'], ['W', 'uve doble'],
  ['X', 'equis'], ['Y', 'ye'], ['Z', 'zeta'],
].map(([letra, decir]) => ({ letra, decir }));

/** Cómo se dice una letra (en mayúscula) en voz alta. */
export const nombreDeLetra = (letra) => ABECEDARIO.find((l) => l.letra === letra)?.decir || letra.toLowerCase();
