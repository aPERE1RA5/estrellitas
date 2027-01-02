// Ella: su ilustración (imágenes que sube la familia desde la tablet, apartado yo/…; nunca en el repositorio).
// `dibujarAvatar(config, { pose, recorte, acompanantes })` devuelve siempre algo que dibujar (texto HTML):
// su look con la mascota a un lado y el compañero que flota; si falta la imagen del look, un dibujo sencillo de reserva.
import { urlYo, urlYoMini } from '../core/imagenes.js';
import { AVATAR_INICIAL, opcionDe } from '../core/avatar.js';

// Las imágenes se guardan en un cuadrado de 512×512 con la figura entera y centrada.
const RECORTES = {
  cabeza: '106 10 300 300', // cabeza y hombros (círculos pequeños: mapa, barra)
  entera: '0 0 512 512',
};

/** Clave (id sin «yo/») de la imagen de ese look en esa pose, con las alternativas por si falta. */
function candidatas(look, pose) {
  const pie = look.pie;
  if (look.valor === 'base') {
    // Su look de siempre tiene más poses.
    const extra = { celebra: ['look-base-celebra'], saluda: ['saluda'], duerme: ['duerme'], mochila: ['mochila', 'saluda'], tobogan: ['tobogan', 'look-base-celebra'] };
    return [...(extra[pose] || []), pie];
  }
  return pose === 'celebra' ? [look.celebra, pie] : [pie];
}

/** URL de la imagen de ese look en esa pose, o null si la familia aún no la ha subido. */
export function urlDeLook(look, pose = 'pie') {
  for (const c of candidatas(look, pose)) {
    const u = urlYo(c);
    if (u) return u;
  }
  return null;
}

const urlDe = (capa, id) => {
  const o = opcionDe(capa, id);
  return o.archivo ? urlYo(o.archivo) : null;
};

/** ¿Hay imagen suya para este look (de pie)? Sin ella se ve el dibujo de reserva. */
export const tieneImagen = (config = AVATAR_INICIAL) => !!urlDeLook(opcionDe('look', config.look));

function reserva(look, recorte) {
  // Un dibujo sencillo (una estrella con cara y el icono del look) para cuando aún no se ha subido su ilustración.
  return `<svg viewBox="${RECORTES[recorte]}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${look.nombre}" class="reserva-yo">`
    + '<path d="M256 40l61 124 137 20-99 97 23 136-122-65-122 65 23-136-99-97 137-20z" fill="#ffd23f" stroke="#3a2f4d" stroke-width="10" stroke-linejoin="round"/>'
    + '<circle cx="222" cy="236" r="12" fill="#3a2f4d"/><circle cx="290" cy="236" r="12" fill="#3a2f4d"/>'
    + '<path d="M222 276q34 32 68 0" fill="none" stroke="#3a2f4d" stroke-width="10" stroke-linecap="round"/>'
    + (look.valor === 'base' ? '</svg>' : `<text x="256" y="450" font-size="110" text-anchor="middle">${look.icono}</text></svg>`);
}

/** El dibujo de reserva como imagen suelta (para el estudio de fotos). */
export const urlDeReserva = (look) => `data:image/svg+xml,${encodeURIComponent(reserva(look, 'entera').replace('<svg ', '<svg width="512" height="512" '))}`;

/**
 * Su avatar: `config` = { look, mascota, compania } (ids de core/avatar.js).
 * pose: 'pie' | 'celebra' | 'saluda' | 'duerme' | 'mochila' | 'tobogan'. recorte: 'entera' | 'cabeza' (la cabeza no lleva acompañantes).
 * El compañero se mueve (flota) con CSS en su caja HTML: nada se anima dentro del SVG (ver «Rendimiento» en CLAUDE.md).
 */
export function dibujarAvatar(config = AVATAR_INICIAL, { pose = 'pie', recorte = 'entera', acompanantes = true } = {}) {
  const look = opcionDe('look', config.look);
  const url = urlDeLook(look, pose);
  const svg = url
    ? `<svg viewBox="${RECORTES[recorte]}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ella"><image href="${url}" x="0" y="0" width="512" height="512"/></svg>`
    : reserva(look, recorte);
  if (recorte !== 'entera' || !acompanantes) return svg;
  const masc = urlDe('mascota', config.mascota);
  const comp = urlDe('compania', config.compania);
  if (!masc && !comp) return svg;
  return `<span class="avatar-composicion">${svg}`
    + (masc ? `<img class="av-mascota" src="${masc}" alt="" draggable="false" decoding="async">` : '')
    + (comp ? `<img class="av-compania" src="${comp}" alt="" draggable="false" decoding="async">` : '')
    + '</span>';
}

/** Solo la mascota o el compañero (para las miniaturas de la tienda): su imagen, o null. */
export const imagenDeCapa = (capa, id) => (capa === 'look' ? urlDeLook(opcionDe('look', id)) : urlDe(capa, id));


/** Imagen pequeña (miniatura de 256 px) de una opción de la tienda; si aún no existe, la grande. */
export function miniaturaDeCapa(capa, id) {
  const o = opcionDe(capa, id);
  const archivo = capa === 'look' ? (o.valor === 'base' ? 'pie' : o.pie) : o.archivo;
  return (archivo && urlYoMini(archivo)) || imagenDeCapa(capa, id);
}
