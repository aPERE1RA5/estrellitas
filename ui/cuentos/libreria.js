// La librería de «Jugamos en familia» → Cuentos: una estantería con todos los cuentos; se elige por su portada.
// Un cuento nuevo sale solo al añadirlo a CUENTOS (core/cuentos.js), con su portada vertical (3:4) en cuentos/<id>/tapa.webp.
import { el, boton } from '../dom.js';
import { cargarEstilos } from '../estilos.js';
import { decir, callar } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { CUENTOS, leerCuento, FRASES_CUENTOS as F } from '../../core/cuentos.js';

const ADORNOS = ['🧸', '👑', '🦉', '🌻']; // en los huecos de la estantería (no se tocan)

export async function pantallaLibreria(raiz, { volver, abrir }) {
  const [estados] = await Promise.all([Promise.all(CUENTOS.map(leerCuento)), cargarEstilos('cuentos')]);
  const libro = (cuento, i) => {
    const b = boton([el('img', { src: `cuentos/${cuento.id}/tapa.webp`, alt: '', draggable: 'false' }), el('b', cuento.nombre)], // el nombre se ve si la portada no llega (sin internet)
      () => { sonar('toque'); callar(); decir(cuento.nombre); abrir(cuento.id); }, { clase: 'libro-cuento', etiqueta: cuento.nombre });
    b.dataset.cuento = cuento.id;
    b.querySelector('img').onerror = (e) => e.target.remove();
    if (estados[i].escena > 0) b.append(el('span.marca-libro')); // empezado: el marcapáginas
    else if (estados[i].veces) b.append(el('span.leido-libro', '⭐'));
    return b;
  };
  const libros = CUENTOS.map(libro), estante = el('main.estanteria');
  // La estantería siempre llena: 3 por balda en horizontal y 2 en vertical; donde no hay libro, un adorno.
  const vertical = matchMedia('(orientation: portrait)');
  const colocar = () => {
    if (estante.parentNode && !estante.isConnected) return vertical.removeEventListener('change', colocar); // ya no está en pantalla
    const cols = vertical.matches ? 2 : 3, baldas = Math.max(vertical.matches ? 2 : 1, Math.ceil(libros.length / cols));
    estante.style.setProperty('--cols', cols);
    estante.style.setProperty('--baldas', Math.min(baldas, 2)); // con más de dos, se desplaza
    estante.replaceChildren(...Array.from({ length: cols * baldas }, (_, i) =>
      el('div.hueco-estante', libros[i] || el('span.adorno-estante', { 'aria-hidden': 'true' }, ADORNOS[(i - libros.length) % ADORNOS.length]))));
  };
  colocar();
  vertical.addEventListener('change', colocar);
  raiz.replaceChildren(el('div.pantalla.cuentos-libreria',
    el('header.barra', boton('⬅️', () => { sonar('toque'); callar(); volver(); }, { clase: 'redondo', etiqueta: 'Volver' })), estante));
  decir(F.libreria);
}
