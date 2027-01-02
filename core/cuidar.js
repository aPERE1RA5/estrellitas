// Cuidar a la mascota que ha comprado: darle de comer, bañarla, cepillarla, jugar a la pelota y acostarla (la pantalla es ui/cuidar.js).
//
// Sus barras bajan con las horas (core/barras.js) y pide lo que necesita, pero nunca enferma, ni se va, ni pierde nada si no se juega.
// Cada cuidado suma un corazón que no se pierde nunca. No da estrellas: las estrellas son para lo que aprende.
//   estado/cuidados = { gato: { come: 3, bano: 1, …, lazo: '🎀', al: { come: <ms>, … } } }
import * as bd from './db.js';
import { opcionDe } from './avatar.js';
import { alLlegar, trasCuidar } from './barras.js';

/** Lo que se puede hacer con ella, en el orden de los botones. */
export const CUIDADOS = [
  { id: 'come', icono: '🥣', nombre: 'Darle de comer' },
  { id: 'bano', icono: '🛁', nombre: 'Bañarla' },
  { id: 'cepillo', icono: '🪮', nombre: 'Peinarla' },
  { id: 'pelota', icono: '⚽', nombre: 'Jugar a la pelota' },
  { id: 'duerme', icono: '🌙', nombre: 'Acostarla' },
];

/** Qué come cada una de verdad (se aprende al darle de comer), su voz y dónde le queda el lazo (% de su imagen: izquierda, arriba). `pies`: cuánto aire deja su dibujo por debajo (%), para que la sombra quede a sus pies. */
export const MASCOTAS = {
  pajaro: { come: ['🌻', '🍒'], frase: 'Los pájaros comen semillas y fruta.', voz: 'pajaro', lazo: [66, 10], pies: 4 },
  hamster: { come: ['🥜', '🌽'], frase: 'Los hámsteres comen semillas y maíz.', voz: null, lazo: [50, 9] },
  perro: { come: ['🦴', '🍗'], frase: 'Los perros comen carne, y les encantan los huesos.', voz: 'perro', lazo: [42, 7] },
  gato: { come: ['🐟', '🍗'], frase: 'Los gatos comen pescado y carne.', voz: 'gato', lazo: [62, 12] },
  conejo: { come: ['🥕', '🥬'], frase: 'Los conejos comen zanahorias y hojas verdes.', voz: null, lazo: [42, 34] },
  tortuga: { come: ['🥬', '🍓'], frase: 'Las tortugas comen hojas verdes y fruta.', voz: null, lazo: [24, 9], pies: 12 },
};
/** Cosas que ningún animal debe comer: así no hay duda. */
export const NO_SE_COME = ['🍩', '🍕', '🧦', '🍭', '🍫', '⚽'];
export const LAZOS = ['🎀', '🌸', '👑'];
export const MAX_COMIDA = 5;

/** De «masc-gato» a «gato» (null si no lleva mascota). */
export const mascotaDe = (id) => { const v = opcionDe('mascota', id).valor; return MASCOTAS[v] ? v : null; };

/** Un rato de comer: cuántas quiere, de qué, y lo que hay en la bandeja (lo suyo y dos cosas que no se comen). Función pura. */
export function retoComida(mascota, azar = Math.random) {
  const m = MASCOTAS[mascota];
  const quiere = 2 + Math.floor(azar() * (MAX_COMIDA - 1)); // de 2 a 5
  const que = m.come[Math.floor(azar() * m.come.length)];
  const i = Math.floor(azar() * NO_SE_COME.length);
  return { quiere, que, no: [NO_SE_COME[i], NO_SE_COME[(i + 1 + Math.floor(azar() * (NO_SE_COME.length - 1))) % NO_SE_COME.length]] };
}

export const leerCuidados = async () => (await bd.leer('estado', 'cuidados')) || {};
const cambiar = (mascota, f) => bd.enSerie('estado/cuidados', async () => {
  const todo = await leerCuidados();
  const nuevo = { ...todo, [mascota]: f(todo[mascota] || {}) };
  await bd.escribir('estado', nuevo, 'cuidados');
  return nuevo[mascota];
});
export const anotarCuidado = (mascota, cual) => cambiar(mascota, (c) => ({ ...c, [cual]: (c[cual] || 0) + 1, al: trasCuidar(c, cual) }));
/** Las barras empiezan a contar la primera vez que se la ve. Devuelve los cuidados de todas. */
export async function estrenarBarras(mascotas) {
  let todo = await leerCuidados();
  for (const m of mascotas) if (!todo[m]?.al) todo = { ...todo, [m]: await cambiar(m, (c) => (c.al ? c : { ...c, al: alLlegar() })) };
  return todo;
}
export const ponerLazo = (mascota, lazo) => cambiar(mascota, (c) => ({ ...c, lazo }));
/** Corazones: uno por cada vez que la ha cuidado. Función pura. */
export const corazones = (c = {}) => CUIDADOS.reduce((n, x) => n + (c[x.id] || 0), 0);

export const FRASES_CUIDAR = {
  hola: '¿Qué hacemos con tu mascota?',
  pideCome: 'Tiene hambre. ¿Le das de comer?',
  pideBano: 'Está un poco sucia. ¿La bañas?',
  pideCepillo: 'Está despeinada. ¿La peinas?',
  pidePelota: 'Tiene ganas de jugar contigo.',
  pideDuerme: 'Tiene sueño. ¿La acuestas?',
  todoBien: 'Está muy contenta. ¡Qué bien la cuidas!',
  come: 'Tiene el cuenco preparado. Dale lo que le gusta, tantas veces como diga el número.',
  noSeCome: '¡Eso no lo comen los animales!',
  rico: '¡Qué rico! Ya no quiere más.',
  bano: 'Ha saltado en un charco. Frota las manchas con la esponja.',
  aclara: '¡Cuánta espuma! Ahora, toca la ducha.',
  limpia: '¡Qué limpita y qué bien huele!',
  cepillo: 'Pásale el cepillo de arriba abajo.',
  lazo: '¡Qué suave está! ¿Qué le ponemos en la cabeza?',
  guapa: '¡Está guapísima!',
  pelota: 'Toca el suelo y lánzale la pelota.',
  pelotaFin: '¡Qué bien juega contigo!',
  duerme: 'Ya tiene sueño. Apaga la luz.',
  dormida: 'Shhh. Duerme muy tranquila.',
  despierta: '¡Buenos días! Ha dormido muy bien.',
};

/** Las del cuarto, el estudio de fotos y las estrellas que se quedan en lo que compra. */
export const FRASES_CUARTO = {
  hola: 'Este es tu cuarto. Todo esto lo has ganado tú.',
  cielo: 'Todas estas estrellas las has ganado tú, y no se apagan nunca.',
  armario: '¿Qué te quieres poner?',
  sinMascota: 'Aquí dormirá tu mascota. Puedes elegir una en la tienda.',
  sinFoto: 'Aquí irá tu foto. ¿La hacemos?',
  comprado: '¡Ya es tuyo! Tus estrellas no se han ido: ahora brillan aquí.',
  estudio: 'Elige el sitio, la ropa y las pegatinas. Luego, toca la cámara.',
  foto: '¡Patata!',
  fotoHecha: '¡Qué foto tan bonita! Está guardada en tu álbum.',
  fotoNoGuardada: 'La foto no se ha podido guardar. Avisa a un mayor.',
  album: 'Mis fotos',
};

export const frasesCuidar = () => [...Object.values(FRASES_CUIDAR), ...Object.values(FRASES_CUARTO), ...Object.values(MASCOTAS).map((m) => m.frase), ...CUIDADOS.map((c) => c.nombre)];
