// Ver algo en grande encima de todo (una pegatina, una foto, un cuadro): se cierra tocando en cualquier sitio.
import { el, boton, animar } from './dom.js';

export function ampliar(contenido, nombre) {
  const cierre = () => capa.remove();
  const capa = el('div.ampliado-album', { role: 'dialog', 'aria-label': nombre || 'Imagen ampliada' },
    el('div.ampliado-marco', contenido),
    boton('✖️', cierre, { clase: 'redondo grande', etiqueta: 'Cerrar' }));
  capa.addEventListener('click', cierre);
  document.body.append(capa);
  animar(capa.firstChild, 'salta');
}
