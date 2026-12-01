// Pantalla "Mis imágenes" (dentro de Familia, solo adultos).
// - Favoritos: dibujos que le gustan; salen para contar y como premio al terminar.
// - Por asignatura: cambiar el dibujo de la app (emoji) por uno propio en cada palabra.
import { el, boton } from './dom.js';
import { recortarImagen } from './recortar.js';
import {
  huecos, urlImagen, guardarImagen, borrarImagen, nuevoFavorito, clavesFavoritos,
} from '../core/imagenes.js';
import { sonar } from '../core/sonidos.js';

/** Abre el selector de fotos de la tablet (galería o cámara). */
function elegirArchivos({ varios = false } = {}) {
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
      ...secciones)));
}
