// La librería de «Jugamos en familia» → Cuentos: una estantería con todos los cuentos; se elige por su portada.
// Un cuento nuevo sale solo al añadirlo a CUENTOS (core/cuentos.js), con su portada vertical (3:4) en cuentos/<id>/tapa.webp.
import { el, boton } from '../dom.js';
import { cargarEstilos } from '../estilos.js';
import { decir, callar } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { hayEfectos } from '../efectos.js';
import { CUENTOS, leerCuento, FRASES_CUENTOS as F } from '../../core/cuentos.js';

const ADORNOS = ['🧸', '👑', '🦉', '🌻']; // en los huecos de la estantería (no se tocan)

const POR_PAGINA = 6; // dos baldas de tres en horizontal, tres de dos en vertical

export async function pantallaLibreria(raiz, { volver, abrir, cuentos = CUENTOS }) {
  const [leidos] = await Promise.all([Promise.all(cuentos.map(leerCuento)), cargarEstilos('cuentos')]);
  // El que tiene a medias, el primero; los demás no se mueven de sitio (los encuentra de memoria).
  const orden = cuentos.map((c, i) => [c, leidos[i]]).sort(([, x], [, y]) => (y.escena > 0) - (x.escena > 0)), estados = orden.map(([, e]) => e);
  const libro = (cuento, i) => {
    const b = boton([el('img', { src: `cuentos/${cuento.id}/tapa.webp`, alt: '', draggable: 'false' }), el('b', cuento.nombre)], // el nombre se ve si la portada no llega (sin internet)
      () => { sonar('toque'); callar(); decir(cuento.nombre); abrir(cuento.id); }, { clase: 'libro-cuento', etiqueta: cuento.nombre });
    b.dataset.cuento = cuento.id;
    b.querySelector('img').onerror = (e) => e.target.remove();
    if (estados[i].escena > 0) b.append(el('span.marca-libro')); // empezado: el marcapáginas
    else if (estados[i].veces) b.append(el('span.leido-libro', '⭐'));
    return b;
  };
  const libros = orden.map(([c], i) => libro(c, i)), estante = el('main.estanteria');
  // Baldas siempre llenas: donde no hay libro, un adorno. Con más de seis, páginas que se pasan de lado (flechas o el dedo) y asoma la siguiente.
  const vertical = matchMedia('(orientation: portrait)'), paginas = Math.ceil(libros.length / POR_PAGINA);
  const pasar = (d) => estante.scrollBy({ left: d * (estante.firstChild?.offsetWidth || 0), behavior: hayEfectos() ? 'smooth' : 'auto' });
  const flecha = (d, icono, etiqueta) => boton(icono, () => { sonar('toque'); pasar(d); }, { clase: `redondo pasa-balda ${d < 0 ? 'atras' : 'alante'}`, etiqueta });
  const flechas = paginas > 1 ? [flecha(-1, '◀️', 'Cuentos anteriores'), flecha(1, '▶️', 'Más cuentos')] : [];
  const mirar = () => { if (flechas.length) { flechas[0].hidden = estante.scrollLeft < 8; flechas[1].hidden = estante.scrollLeft > estante.scrollWidth - estante.clientWidth - 8; } };
  const colocar = () => {
    if (estante.parentNode && !estante.isConnected) return vertical.removeEventListener('change', colocar); // ya no está en pantalla
    const cols = vertical.matches ? 2 : 3, max = POR_PAGINA / cols;
    const baldas = paginas > 1 ? max : Math.max(vertical.matches ? 2 : 1, Math.ceil(libros.length / cols));
    estante.style.setProperty('--cols', cols);
    estante.style.setProperty('--baldas', baldas);
    estante.classList.toggle('varias', paginas > 1);
    estante.replaceChildren(...Array.from({ length: paginas }, (_, p) => el('div.pagina-estante', ...Array.from({ length: cols * baldas }, (_x, k) => {
      const i = p * POR_PAGINA + k;
      return el('div.hueco-estante', libros[i] || el('span.adorno-estante', { 'aria-hidden': 'true' }, ADORNOS[(i - libros.length) % ADORNOS.length]));
    }))));
    requestAnimationFrame(mirar);
  };
  estante.addEventListener('scroll', mirar, { passive: true });
  colocar();
  vertical.addEventListener('change', colocar);
  raiz.replaceChildren(el('div.pantalla.cuentos-libreria',
    el('header.barra', boton('⬅️', () => { sonar('toque'); callar(); volver(); }, { clase: 'redondo', etiqueta: 'Volver' })), estante, ...flechas));
  decir(F.libreria);
}
