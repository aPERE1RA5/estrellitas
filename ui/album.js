// El álbum: las pegatinas que va consiguiendo (ver core/coleccion.js) y sus cuadros del taller.
// Una página por tema (el reino, los animales, la cocina, el salón de belleza) y «Mis cuadros».
// Lo que aún no tiene se ve como una silueta: nunca como algo perdido o bloqueado.
import { el, boton, animar } from './dom.js';
import { crearVisual } from './visual.js';
import { prepararDibujos } from './ilustraciones.js';
import { PAGINAS, PAGINA_AVENTURAS, pegatinasDeAventura, coleccion, personajesGanados } from '../core/coleccion.js';
import { TROFEOS, trofeos as leerTrofeos, trofeosDe } from '../core/trofeos.js';
import { clavesCuadros, clavesFotos, asegurarFotosSuyas, clavesFavoritos, clavesFamilia, nombreImagen, urlImagen, urlPremio, urlIcono, asegurarYo } from '../core/imagenes.js';
import { PAGINA_CUENTOS, pegatinasDeCuentos } from '../core/cuentos.js';
import { leerReino } from '../core/reino.js';
import { leerMisiones, asegurarFotos } from '../core/misiones.js';
import { imagenMision } from './misiones.js';
import { ampliar } from './ampliar.js';
import { decir } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';

/** La ilustración de la familia para ese id (<img>) o, si no hay, el emoji de siempre. */
const dibujoPegatina = (x) => (x.imagen ? el('img.prem-img', { src: x.imagen, alt: '', draggable: 'false' }) : imagenOEmoji(`peg-${x.id}`, x.emoji)); // las de los cuentos llevan su propio dibujo
const imagenOEmoji = (id, emoji) => (urlIcono(id) ? el('img.prem-img', { src: urlIcono(id), alt: '', draggable: 'false' }) : emoji);

/** Dibujos del álbum, los de la primera página delante, para dejarlos listos en los ratos libres. */
export const dibujosDelAlbum = (paginas = PAGINAS) => [...PAGINAS.map((p) => p.icono), ...paginas.flatMap((p) => p.pegatinas.map((x) => x.imagen || urlIcono(`peg-${x.id}`) || x.emoji))];

export async function pantallaAlbum(raiz, { comun, volver, pagina: inicial, asignaturas = [] }) {
  const estadoColeccion = await coleccion();
  const misTrofeos = await leerTrofeos();
  const deAventura = pegatinasDeAventura((await leerReino()).aventuras);
  const deCuentos = await pegatinasDeCuentos();
  const tengo = new Set([...estadoColeccion.pegatinas, ...deCuentos.map((x) => x.id), ...deAventura.map((x) => x.id)]);
  const favs = clavesFavoritos();
  const ganados = new Set(personajesGanados(estadoColeccion, favs));
  const cuadros = clavesCuadros();
  await asegurarFotosSuyas();
  const fotos = clavesFotos(); // las de su estudio
  const familia = clavesFamilia();
  const misiones = (await leerMisiones()).reverse(); // la última, la primera
  await asegurarFotos(misiones);
  const paginas = [...PAGINAS];
  if (deAventura.length) paginas.push(PAGINA_AVENTURAS); // aparece con la primera aventura terminada
  if (deCuentos.length) paginas.push(PAGINA_CUENTOS); // y esta, con el primer cuento entero
  if (favs.length) paginas.push({ id: 'personajes', icono: '🦸', titulo: 'Mis personajes' });
  if (familia.length) paginas.push({ id: 'familia', icono: '👪', titulo: 'Mi familia' });
  if (cuadros.length) paginas.push({ id: 'cuadros', icono: '🖼️', titulo: 'Mis cuadros' });
  if (fotos.length) paginas.push({ id: 'fotos', icono: '📸', titulo: 'Mis fotos' });
  if (misiones.length) paginas.push({ id: 'misiones', icono: '📷', titulo: 'Mis misiones' });
  // Trofeos: la página aparece con el primero (medalla o copa de una asignatura).
  if (Object.keys(misTrofeos).length) paginas.push({ id: 'trofeos', icono: '🏆', titulo: 'Mis trofeos' });
  let actual = paginas.find((p) => p.id === inicial) || paginas[0];

  const hoja = el('main.hoja-album');
  const pestanas = el('nav.pestanas-album');

  function pintar() {
    pestanas.replaceChildren(...paginas.map((p) => {
      const conseguidas = p.id === 'personajes' ? ganados.size : p.id === 'familia' ? familia.length : p.id === 'misiones' ? misiones.length : p.id === 'fotos' ? fotos.length : p.pegatinas ? p.pegatinas.filter((x) => tengo.has(x.id)).length : p.id === 'trofeos' ? Object.keys(misTrofeos).length : cuadros.length;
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
        // Los conseguidos van seguidos al principio (y los que faltan, en silueta, detrás).
        ...[...favs.filter((k) => ganados.has(k)), ...favs.filter((k) => !ganados.has(k))].map((k, i) => {
          const tiene = ganados.has(k);
          const t = el(`div.personaje-album${tiene ? '' : '.vacia'}.rebota`, { style: { '--i': i } }, el('img', { src: urlImagen(k), alt: '' }));
          if (tiene) t.dataset.personaje = k; // lo usa la prueba automática
          t.addEventListener('click', () => { if (tiene) { sonar('estrella'); ampliar(el('img', { src: urlImagen(k), alt: '' })); } else { animar(t, 'ladea'); decir(comun.albumFalta); } });
          return t;
        })));
      return;
    }
    if (actual.id === 'familia') {
      // Las fotos de la familia (las que sube Familia → Mis imágenes): se ven en grande y se dice quién es.
      hoja.replaceChildren(el('div.rejilla-album.familia-album',
        ...familia.map((k, i) => {
          const nombre = nombreImagen(k);
          const t = el('button.persona-album.rebota', { type: 'button', style: { '--i': i }, 'aria-label': nombre || 'Familia' },
            el('img', { src: urlImagen(k), alt: '', decoding: 'async' }),
            nombre ? el('span.nombre-persona', {}, nombre) : null);
          t.dataset.persona = k; // lo usa la prueba automática
          t.addEventListener('click', () => {
            sonar('estrella');
            ampliar(el('div.persona-grande', el('img', { src: urlImagen(k), alt: '' }), nombre ? el('b', {}, nombre) : null), nombre);
            if (nombre) decir(nombre);
          });
          return t;
        })));
      return;
    }
    if (actual.id === 'trofeos') {
      hoja.replaceChildren(el('div.estanteria-trofeos',
        ...asignaturas.map((a, i) => el('div.balda-trofeo.rebota', { style: { '--i': i, '--color': a.color || '#ffc928' }, 'data-asignatura': a.id },
          el('span.balda-asignatura', {}, crearVisual(a.icono || { tipo: 'emoji', valor: '⭐' })),
          ...trofeosDe(misTrofeos, a.id).map(({ tipo, ganado }) => {
            const b = boton(imagenOEmoji(`trofeo-${tipo}`, TROFEOS[tipo].icono), () => {
              if (!ganado) { animar(b, 'ladea'); decir(comun.albumFalta); return; }
              sonar('estrella');
              decir(`${TROFEOS[tipo].nombre} de ${a.titulo}`);
            }, { clase: `trofeo-balda${ganado ? ' ganado' : ' vacia'}`, etiqueta: ganado ? `${TROFEOS[tipo].nombre} de ${a.titulo}` : 'Trofeo por conseguir' });
            if (ganado) b.dataset.trofeo = `${a.id}/${tipo}`;
            return b;
          })))));
      return;
    }
    if (actual.id === 'misiones') {
      // Lo que ha hecho en casa, sin pantalla (lo marcan los mayores en Familia → Progreso).
      hoja.replaceChildren(el('div.rejilla-album.cuadros',
        ...misiones.map((m, i) => {
          const b = el('button.mision-album.rebota', { type: 'button', style: { '--i': Math.min(i, 12) }, 'aria-label': m.texto, 'data-mision': m.id }, imagenMision(m));
          b.addEventListener('click', () => { sonar('estrella'); ampliar(el('div.mision-grande', {}, imagenMision(m)), m.texto); decir(comun.misionAlbum); });
          return b;
        })));
      return;
    }
    if (actual.id === 'fotos') {
      hoja.replaceChildren(el('div.rejilla-album.cuadros.fotos-suyas',
        ...fotos.map((k, i) => {
          const c = el('button.foto-papel.rebota', { type: 'button', 'aria-label': 'Foto', 'data-foto': k, style: { '--i': Math.min(i, 12) } }, el('img', { src: urlImagen(k), alt: '', loading: 'lazy', decoding: 'async' }));
          c.addEventListener('click', () => { sonar('estrella'); ampliar(el('img', { src: urlImagen(k), alt: '' })); });
          return c;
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
          const v = el('button.pegatina.vacia', { type: 'button', 'aria-label': 'Pegatina por conseguir' }, dibujoPegatina(x));
          v.addEventListener('click', () => {
            animar(v, 'ladea');
            decir(comun.albumFalta);
          });
          return v;
        }
        const b = boton(dibujoPegatina(x), async () => {
          sonar('estrella');
          if (!x.imagen) await asegurarYo([`peg-${x.id}`]); // en grande: la imagen completa (la rejilla usa su miniatura)
          const grande = x.imagen || urlPremio(`peg-${x.id}`);
          ampliar(grande ? el('img.prem-img.grande', { src: grande, alt: '' }) : crearVisual({ tipo: 'emoji', valor: x.emoji }), x.nombre);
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
  prepararDibujos(dibujosDelAlbum(paginas.filter((p) => p.pegatinas))); // las demás páginas, mientras mira esta
  decir(comun.album);
}
