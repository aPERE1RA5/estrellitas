// Pantalla "Mis imágenes" (dentro de Familia, solo adultos).
// - Favoritos: dibujos que le gustan; salen para contar y como premio al terminar.
// - Por asignatura: cambiar el dibujo de la app (emoji) por uno propio en cada palabra.
import { el, boton } from './dom.js';
import { recortarImagen, recorteCentrado } from './recortar.js';
import { urlIlustracion } from './ilustraciones.js';
import {
  huecos, urlImagen, guardarImagen, borrarImagen, nuevoFavorito, clavesFavoritos,
  dibujosDelContenido, dibujoPorNombre, claveDibujo,
} from '../core/imagenes.js';
import { sonar } from '../core/sonidos.js';

/** Abre el selector de fotos de la tablet (galería o cámara). */
export function elegirArchivos({ varios = false } = {}) {
  return new Promise((resolver) => {
    const entrada = el('input', { type: 'file', accept: 'image/*', multiple: varios, hidden: true });
    entrada.addEventListener('change', () => {
      resolver([...entrada.files]);
      entrada.remove();
    });
    // Si se cierra sin elegir, algunos navegadores no avisan: no pasa nada, la promesa queda sin usar.
    document.body.append(entrada);
    entrada.click();
  });
}

async function recortarYGuardar(archivo, guardar) {
  try {
    const blob = await recortarImagen(archivo);
    if (!blob) return false;
    await guardar(blob);
    sonar('compra');
    return true;
  } catch (e) {
    alert(e.message || 'No se pudo usar esa imagen.');
    return false;
  }
}

export function pantallaImagenes(raiz, { asignaturas, volver }) {
  const favoritos = el('div.rejilla-imagenes');
  const asigConHuecos = asignaturas.filter((a) => huecos(a).length);

  function pintarFavoritos() {
    favoritos.replaceChildren(
      boton('➕', async () => {
        for (const archivo of await elegirArchivos({ varios: true })) {
          await recortarYGuardar(archivo, nuevoFavorito);
        }
        pintarFavoritos();
      }, { clase: 'hueco anadir', etiqueta: 'Añadir favoritos' }),
      ...clavesFavoritos().map((clave) =>
        el('div.hueco.con-imagen',
          el('img', { src: urlImagen(clave), alt: '' }),
          boton('🗑️', async () => {
            if (!confirm('¿Quitar este favorito?')) return;
            await borrarImagen(clave);
            pintarFavoritos();
          }, { clase: 'quitar', etiqueta: 'Quitar' }))));
  }

  function tarjetaHueco(h, alCambiar) {
    const contenedor = el('div.hueco-celda');
    const pintar = () => {
      const url = urlImagen(h.clave);
      const b = boton(
        url ? el('img', { src: url, alt: '' }) : el('span.v-emoji', h.emoji),
        async () => {
          const [archivo] = await elegirArchivos();
          if (archivo && (await recortarYGuardar(archivo, (blob) => guardarImagen(h.clave, blob)))) {
            pintar();
            alCambiar();
          }
        },
        { clase: `hueco${url ? ' con-imagen' : ''}`, etiqueta: `Imagen para ${h.etiqueta}` });
      if (url) {
        b.append(boton('↩️', async (e) => {
          e.stopPropagation();
          await borrarImagen(h.clave);
          pintar();
          alCambiar();
        }, { clase: 'quitar', etiqueta: 'Volver al dibujo de la app' }));
      }
      contenedor.replaceChildren(b, el('small', h.etiqueta));
    };
    pintar();
    return contenedor;
  }

  // Fotos que sustituyen a un dibujo en TODA la app (todas las asignaturas y juegos donde sale).
  const dibujos = dibujosDelContenido(asignaturas).sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const rejillaDibujos = el('div.rejilla-imagenes');
  const informe = el('p.ayuda.informe-fotos');
  const contadorDibujos = el('span.ayuda');
  const contarDibujos = () => {
    contadorDibujos.textContent = ` · ${dibujos.filter((d) => urlImagen(claveDibujo(d.emoji))).length} de ${dibujos.length} con foto`;
  };

  function tarjetaDibujo(d) {
    const contenedor = el('div.hueco-celda');
    contenedor.dataset.dibujo = claveDibujo(d.emoji); // lo usa la prueba automática (dibujo/1f353…)
    const pintar = () => {
      const propia = urlImagen(claveDibujo(d.emoji));
      const url = propia || urlIlustracion(d.emoji);
      const b = boton(
        url ? el('img', { src: url, alt: '' }) : el('span.v-emoji', d.emoji),
        async () => {
          const [archivo] = await elegirArchivos();
          if (archivo && (await recortarYGuardar(archivo, (blob) => guardarImagen(claveDibujo(d.emoji), blob)))) {
            pintar();
            contarDibujos();
          }
        },
        { clase: `hueco sin-ilustrar${propia ? ' con-imagen' : ''}`, etiqueta: `Foto para ${d.nombre}` });
      if (propia) {
        b.append(boton('↩️', async (e) => {
          e.stopPropagation();
          await borrarImagen(claveDibujo(d.emoji));
          pintar();
          contarDibujos();
        }, { clase: 'quitar', etiqueta: 'Volver al dibujo de la app' }));
      }
      contenedor.replaceChildren(b, el('small', d.nombre || d.emoji));
    };
    pintar();
    return contenedor;
  }

  // Cada archivo va donde mejor encaja: si se llama como un dibujo de la app (gato.jpg), sustituye a ese dibujo en
  // todos los juegos; si no (un personaje, una foto cualquiera), pasa a Favoritos (premio al terminar, contar, sellos de pintar).
  async function variasPorNombre() {
    const archivos = await elegirArchivos({ varios: true });
    const puestas = [];
    const favs = [];
    const fallidas = [];
    for (const archivo of archivos) {
      try {
        const blob = await recorteCentrado(archivo);
        const d = dibujoPorNombre(dibujos, archivo.name);
        if (d) {
          await guardarImagen(claveDibujo(d.emoji), blob);
          puestas.push(d.nombre);
        } else {
          await nuevoFavorito(blob);
          favs.push(archivo.name.replace(/\.[^.]+$/, ''));
        }
      } catch {
        fallidas.push(archivo.name);
      }
    }
    if (puestas.length || favs.length) sonar('compra');
    informe.textContent = [
      puestas.length ? `✅ Sustituyen a su dibujo en toda la app (${puestas.length}): ${puestas.join(', ')}.` : '',
      favs.length ? `⭐ A Favoritos (${favs.length}): ${favs.join(', ')}. Salen como premio al terminar, al contar y como sellos al pintar.` : '',
      fallidas.length ? `❔ No se han podido leer (${fallidas.length}): ${fallidas.join(', ')}.` : '',
    ].filter(Boolean).join(' ');
    if (rejillaDibujos.childElementCount) rejillaDibujos.replaceChildren(...dibujos.map(tarjetaDibujo));
    pintarFavoritos();
    contarDibujos();
  }
  contarDibujos();

  const seccionDibujos = el('section.tarjeta.fotos-app',
    el('h2', '📷 Fotos para toda la app'),
    el('p.ayuda',
      'Cambia cualquier dibujo por una foto vuestra (un juguete, una fruta, un animal…): saldrá en todos los juegos donde aparezca. ',
      'Para poner muchas de golpe, elígelas todas: las que se llamen como un dibujo («gato.jpg», «fresa.jpg», «corona.jpg») lo sustituyen en todos los juegos; ',
      'las demás (personajes, fotos sueltas) pasan a ⭐ Favoritos. Las que tienen fondo transparente se ajustan enteras; el resto se recorta por el centro.'),
    boton('📷 Añadir varias imágenes', variasPorNombre, { clase: 'normal verde anadir-varias' }),
    informe,
    el('details', {
      ontoggle: (e) => {
        if (e.target.open && !rejillaDibujos.childElementCount) rejillaDibujos.append(...dibujos.map(tarjetaDibujo));
      },
    }, el('summary', el('b', 'Ver todos los dibujos'), contadorDibujos), rejillaDibujos));

  const secciones = asigConHuecos.map((a) => {
    const lista = huecos(a);
    const contador = el('span.ayuda');
    const contar = () => {
      contador.textContent = ` · ${lista.filter((h) => urlImagen(h.clave)).length} de ${lista.length} con imagen propia`;
    };
    contar();
    const rejilla = el('div.rejilla-imagenes');
    const detalles = el('details.tarjeta', {
      ontoggle: (e) => {
        if (e.target.open && !rejilla.childElementCount) rejilla.append(...lista.map((h) => tarjetaHueco(h, contar)));
      },
    },
    el('summary', el('h2', `${a.titulo}${a.estado !== 'activa' ? ' (preparada)' : ''}`), contador),
    rejilla);
    return detalles;
  });

  pintarFavoritos();
  raiz.replaceChildren(el('div.pantalla.familia.imagenes',
    el('header.barra', boton('⬅️', volver, { clase: 'redondo', etiqueta: 'Volver' }), el('h1', 'Mis imágenes')),
    el('main.familia-cuerpo.una-columna',
      el('section.tarjeta',
        el('h2', 'Cómo funciona'),
        el('p.ayuda',
          'Toca un dibujo para cambiarlo por una foto de la tablet (galería o cámara). Después encuádralo con los dedos ',
          'y pulsa ✓. Si es la foto de un dibujo en papel, ✨ se activa solo y deja el papel blanco (púlsalo para quitarlo o ponerlo). ',
          'Las imágenes se guardan solo en esta tablet y se recortan y reducen automáticamente. ',
          'Donde no pongas ninguna, se usa el dibujo de la app.')),
      el('section.tarjeta',
        el('h2', '⭐ Favoritos'),
        el('p.ayuda', 'Dibujos que le encantan: aparecen para contar en los números y como premio al terminar cada sesión.'),
        favoritos),
      seccionDibujos,
      el('p.ayuda.subtitulo-adulto', el('b', 'Solo en un sitio concreto'), ' (por asignatura): la foto se usa solo en esa pregunta.'),
      ...secciones)));
}
