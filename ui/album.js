// El álbum: las pegatinas que va consiguiendo (ver core/coleccion.js) y sus cuadros del taller.
// Una página por tema (el reino, los animales, la cocina, el salón de belleza) y «Mis cuadros».
// Lo que aún no tiene se ve como una silueta: nunca como algo perdido o bloqueado.
import { el, boton, animar } from './dom.js';
import { PAGINAS } from '../core/coleccion.js';
import { coleccion } from '../core/coleccion.js';
import { clavesCuadros, urlImagen } from '../core/imagenes.js';
import { decir } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';

export async function pantallaAlbum(raiz, { comun, volver, pagina: inicial }) {
  const tengo = new Set((await coleccion()).pegatinas);
  const cuadros = clavesCuadros();
  const paginas = [...PAGINAS];
  if (cuadros.length) paginas.push({ id: 'cuadros', icono: '🖼️', titulo: 'Mis cuadros' });
  let actual = paginas.find((p) => p.id === inicial) || paginas[0];

  const hoja = el('main.hoja-album');
  const pestanas = el('nav.pestanas-album');

  function pintar() {
    pestanas.replaceChildren(...paginas.map((p) => {
      const conseguidas = p.pegatinas ? p.pegatinas.filter((x) => tengo.has(x.id)).length : cuadros.length;
      const b = boton([p.icono, el('small', {}, p.pegatinas ? `${conseguidas}/${p.pegatinas.length}` : String(conseguidas))], () => {
        sonar('toque');
        actual = p;
        pintar();
        decir(p.titulo);
      }, { clase: `pestana${p === actual ? ' activa' : ''}`, etiqueta: p.titulo });
      b.dataset.pagina = p.id;
      return b;
    }));
    if (actual.id === 'cuadros') {
      hoja.replaceChildren(el('div.rejilla-album.cuadros',
        ...cuadros.map((k, i) => el('div.cuadro.rebota', { style: { '--i': i } }, el('img', { src: urlImagen(k), alt: '' })))));
      return;
    }
    hoja.replaceChildren(el('div.rejilla-album',
      ...actual.pegatinas.map((x, i) => {
        if (!tengo.has(x.id)) {
          const v = el('button.pegatina.vacia', { type: 'button', 'aria-label': 'Pegatina por conseguir' }, x.emoji);
          v.addEventListener('click', () => {
            animar(v, 'ladea');
            decir(comun.albumFalta);
          });
          return v;
        }
        const b = boton(x.emoji, () => {
          sonar('estrella');
          animar(b, 'salta');
          decir(x.nombre);
        }, { clase: 'pegatina rebota', etiqueta: x.nombre });
        b.style.setProperty('--i', i);
        b.dataset.pegatina = x.id; // lo usa la prueba automática
        return b;
      })));
  }

  raiz.replaceChildren(el('div.pantalla.album',
    el('header.barra', boton('🏠', volver, { clase: 'redondo', etiqueta: 'Inicio' }), pestanas),
    hoja));
  pintar();
  decir(comun.album);
}
