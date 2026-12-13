// Catálogo del avatar: ella misma (su ilustración, que sube la familia desde la tablet) con looks completos,
// una mascota que la acompaña y un compañero que flota a su lado. Aquí solo hay datos: el dibujo está en ui/yo.js.
// Las imágenes de cada elemento se llaman como dice `archivo` (ver core/imagenes.js, POSES_YO) y nunca van al repositorio.
//
// Para añadir un look nuevo: una línea en LOOKS y dos imágenes (look-<id>-pie.png y look-<id>-celebra.png).
// Los ids (look-…, masc-…, compa-…) se guardan en la tablet al comprarlos: no se cambian.

// precio en estrellas (0 = gratis). Se gana 1 estrella por acertar a la primera.
const LOOKS = [
  { id: 'base', nombre: 'Como siempre', icono: '🧒', precio: 0 },
  { id: 'princesa', nombre: 'Princesa', icono: '👸', precio: 90 },
  { id: 'hada', nombre: 'Hada', icono: '🧚', precio: 100 },
  { id: 'astronauta', nombre: 'Astronauta', icono: '👩‍🚀', precio: 110 },
  { id: 'pirata', nombre: 'Pirata', icono: '🏴‍☠️', precio: 100 },
  { id: 'cocinera', nombre: 'Cocinera', icono: '👩‍🍳', precio: 80 },
  { id: 'pintora', nombre: 'Pintora', icono: '🎨', precio: 80 },
  { id: 'bailarina', nombre: 'Bailarina', icono: '🩰', precio: 100 },
  { id: 'sirena', nombre: 'Sirena', icono: '🧜‍♀️', precio: 120 },
  { id: 'conejita', nombre: 'Conejita', icono: '🐰', precio: 90 },
  { id: 'unicornio', nombre: 'Unicornio', icono: '🦄', precio: 130 },
  { id: 'invierno', nombre: 'Invierno', icono: '⛄', precio: 90 },
  { id: 'superheroina', nombre: 'Superheroína', icono: '🦸‍♀️', precio: 140 },
];

const MASCOTAS = [
  { id: 'pajaro', nombre: 'Pajarito', icono: '🐦', precio: 100 },
  { id: 'hamster', nombre: 'Hámster', icono: '🐹', precio: 100 },
  { id: 'perro', nombre: 'Perrito', icono: '🐶', precio: 120 },
  { id: 'gato', nombre: 'Gatito', icono: '🐱', precio: 120 },
  { id: 'conejo', nombre: 'Conejito', icono: '🐰', precio: 130 },
  { id: 'tortuga', nombre: 'Tortuga', icono: '🐢', precio: 140 },
];

const COMPANIAS = [
  { id: 'mariposa', nombre: 'Mariposa', icono: '🦋', precio: 90 },
  { id: 'hada', nombre: 'Hadita', icono: '🧚', precio: 110 },
  { id: 'globo', nombre: 'Globo', icono: '🎈', precio: 80 },
  { id: 'nube', nombre: 'Nubecita', icono: '☁️', precio: 80 },
  { id: 'dragon', nombre: 'Dragoncito', icono: '🐲', precio: 130 },
  { id: 'pajaro', nombre: 'Pájaro de la estrella', icono: '⭐', precio: 110 },
];

const con = (prefijo, lista, ninguno, extra) => [
  ...(ninguno ? [{ id: prefijo === 'masc' ? 'masc-ninguna' : `${prefijo}-ninguno`, valor: 'ninguno', nombre: ninguno, icono: '🚫', precio: 0 }] : []),
  ...lista.map((o) => ({ id: `${prefijo}-${o.id}`, valor: o.id, nombre: o.nombre, icono: o.icono, precio: o.precio, ...extra(o) })),
];

export const CATALOGO = {
  look: {
    icono: '👗',
    nombre: 'Looks',
    opciones: con('look', LOOKS, null, (o) => ({
      pie: o.id === 'base' ? 'pie' : `look-${o.id}-pie`,
      celebra: `look-${o.id}-celebra`,
    })),
  },
  mascota: {
    icono: '🐾',
    nombre: 'Mascotas',
    opciones: con('masc', MASCOTAS, 'Sin mascota', (o) => ({ archivo: `mascota-${o.id}` })),
  },
  compania: {
    icono: '✨',
    nombre: 'Compañeros',
    opciones: con('compa', COMPANIAS, 'Sin compañero', (o) => ({ archivo: `comp-${o.id}` })),
  },
};
// Los ids que ya existían en la primera versión de la tienda se conservan donde coinciden (masc-pajaro…); el resto no se usa.

export const CAPAS = Object.keys(CATALOGO);

export const AVATAR_INICIAL = {
  look: 'look-base',
  mascota: 'masc-ninguna',
  compania: 'compa-ninguno',
};

/** La opción con ese id en esa capa (o la primera, la gratuita). */
export const opcionDe = (capa, id) => CATALOGO[capa].opciones.find((o) => o.id === id) || CATALOGO[capa].opciones[0];

/** Un avatar guardado (posiblemente antiguo o con ids que ya no existen) convertido en uno válido. */
export function avatarValido(guardado = {}) {
  const r = {};
  for (const capa of CAPAS) r[capa] = opcionDe(capa, guardado?.[capa] ?? AVATAR_INICIAL[capa]).id;
  return r;
}

/** Ids de imagen (sin «yo/») que hacen falta para dibujar un elemento suelto: su look en cada pose, su mascota o su compañero. */
export function imagenesDeOpcion(capa, id) {
  const o = opcionDe(capa, id);
  if (capa === 'look') return o.valor === 'base' ? ['pie', 'look-base-celebra', 'saluda', 'duerme', 'mochila', 'tobogan'] : [o.pie, o.celebra];
  return o.archivo ? [o.archivo] : [];
}

/** Las imágenes que hacen falta para dibujar este avatar entero (siempre incluye las de su look de siempre: portada y «a dormir»). */
export function imagenesDelAvatarPuesto(config = AVATAR_INICIAL) {
  const c = avatarValido(config);
  return [...new Set([...imagenesDeOpcion('look', 'look-base'), ...CAPAS.flatMap((capa) => imagenesDeOpcion(capa, c[capa]))])];
}

/** Nombres de archivo (sin extensión) que reconoce «Añadir varias» en Mi personaje, con su grupo y su nombre. */
export function imagenesDelAvatar() {
  const lista = [];
  for (const o of CATALOGO.look.opciones.filter((l) => l.valor !== 'base')) {
    lista.push({ id: o.pie, grupo: 'looks', icono: o.icono, nombre: `${o.nombre} · de pie`, uso: 'mapa, barra de juegos, Mi avatar' });
    lista.push({ id: o.celebra, grupo: 'looks', icono: o.icono, nombre: `${o.nombre} · celebra`, uso: 'final de sesión, trofeos, compras' });
  }
  for (const o of CATALOGO.mascota.opciones) if (o.archivo) lista.push({ id: o.archivo, grupo: 'mascotas', icono: o.icono, nombre: o.nombre, uso: 'a su lado' });
  for (const o of CATALOGO.compania.opciones) if (o.archivo) lista.push({ id: o.archivo, grupo: 'companias', icono: o.icono, nombre: o.nombre, uso: 'flota a su lado' });
  return lista;
}
