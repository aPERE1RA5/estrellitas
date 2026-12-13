// «Mi personaje»: la ilustración de la niña (imágenes que sube la familia desde la tablet, apartado yo/…; nunca en el repositorio).
// Devuelve un SVG (texto) para poner donde antes iba el avatar de dibujos, o null si esa pose no está subida
// (entonces el llamador usa su avatar de siempre).
import { urlYo } from '../core/imagenes.js';

// Las imágenes se guardan en un cuadrado de 512×512 con la figura entera y centrada.
const RECORTES = {
  cabeza: '106 10 300 300', // cabeza y hombros (círculos pequeños: mapa, barra)
  entera: '0 0 512 512',
};

export function dibujarYo(pose = 'pie', recorte = 'entera') {
  const url = urlYo(pose);
  if (!url) return null;
  return `<svg viewBox="${RECORTES[recorte]}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ella">`
    + `<image href="${url}" x="0" y="0" width="512" height="512"/></svg>`;
}
