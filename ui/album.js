// El álbum: las pegatinas que va consiguiendo (ver core/coleccion.js) y sus cuadros del taller.
// Una página por tema (el reino, los animales, la cocina, el salón de belleza) y «Mis cuadros».
// Lo que aún no tiene se ve como una silueta: nunca como algo perdido o bloqueado.
import { el, boton, animar } from './dom.js';
import { crearVisual } from './visual.js';
import { PAGINAS, coleccion, personajesGanados } from '../core/coleccion.js';
import { clavesCuadros, clavesFavoritos, urlImagen } from '../core/imagenes.js';
import { decir } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';

/** Ver una pegatina, personaje o cuadro en grande: se cierra tocando en cualquier sitio. */
function ampliar(contenido, nombre) {
  const cierre = () => capa.remove();
  const capa = el('div.ampliado-album', { role: 'dialog', 'aria-label': nombre || 'Imagen ampliada' },
    el('div.ampliado-marco', contenido),
    boton('✖️', cierre, { clase: 'redondo grande', etiqueta: 'Cerrar' }));
  capa.addEventListener('click', cierre);
  document.body.append(capa);
  animar(capa.firstChild, 'salta');
}

export async function pantallaAlbum(raiz, { comun, volver, pagina: inicial }) {
  const estadoColeccion = await coleccion();
  const tengo = new Set(estadoColeccion.pegatinas);
  const favs = clavesFavoritos();
  const ganados = new Set(personajesGanados(estadoColeccion, favs));
  const cuadros = clavesCuadros();
  const paginas = [...PAGINAS];
  if (favs.length) paginas.push({ id: 'personajes', icono: '🦸', titulo: 'Mis personajes' });
  if (cuadros.length) paginas.push({ id: 'cuadros', icono: '🖼️', titulo: 'Mis cuadros' });
  let actual = paginas.find((p) => p.id === inicial) || paginas[0];

  const hoja = el('main.hoja-album');
  const pestanas = el('nav.pestanas-album');

  function pintar() {
    pestanas.replaceChildren(...paginas.map((p) => {
      const conseguidas = p.id === 'personajes' ? ganados.size : p.pegatinas ? p.pegatinas.filter((x) => tengo.has(x.id)).length : cuadros.length;
      const b = boton([p.icono, el('small', {}, p.pegatinas ? `${conseguidas}/${p.pegatinas.length}` : p.id === 'personajes' ? `${conseguidas}/${favs.length}` : String(conseguidas))], () => {
        sonar('toque');
        actual = p;
        pintar();
        decir(p.titulo);
      }, { clase: `pestana${p === actual ? ' activa' : ''}`, etiqueta: p.titulo });
      b.dataset.pagina = p.id;
      return b;
    }));
    if (actual.id === 'personajes') {
      hoja.replaceChildren(el('div.rejilla-album.personajes',
        ...favs.map((k, i) => {
          const tiene = ganados.has(k);
          const t = el(`div.personaje-album${tiene ? '' : '.vacia'}.rebota`, { style: { '--i': i } }, el('img', { src: urlImagen(k), alt: '' }));
          if (tiene) t.dataset.personaje = k; // lo usa la prueba automática
          t.addEventListener('click', () => { if (tiene) { sonar('estrella'); ampliar(el('img', { src: urlImagen(k), alt: '' })); } else { animar(t, 'ladea'); decir(comun.albumFalta); } });
          return t;
        })));
      return;
    }
    if (actual.id === 'cuadros') {
      hoja.replaceChildren(el('div.rejilla-album.cuadros',
        ...cuadros.map((k, i) => {
          const c = el('div.cuadro.rebota', { style: { '--i': i } }, el('img', { src: urlImagen(k), alt: '' }));
          c.addEventListener('click', () => { sonar('estrella'); ampliar(el('img', { src: urlImagen(k), alt: '' })); });
          return c;
        })));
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
          ampliar(crearVisual({ tipo: 'emoji', valor: x.emoji }), x.nombre);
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
