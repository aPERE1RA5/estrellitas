// Familia → Temas de temporada → «Tus imágenes para los temas»: poner imágenes PROPIAS (de la tablet, nunca de GitHub) en lugar
// de los dibujos de la app en cada tema: los 6 decorados del mapa, lo que cae de ambiente y un personaje «de visita» junto a
// Estrellita. Si un hueco queda vacío se ve el dibujo cartoon de la app, así que un tema nunca queda a medias.
// Se guardan en el mismo almacén que «Mis imágenes» (clave tema/<tema>/<hueco>), recortadas y reducidas, y viajan en la copia de seguridad.
import { el, boton } from './dom.js';
import { recorteCentrado } from './recortar.js';
import { elegirArchivos } from './imagenes.js';
import { sprite } from './sprites.js';
import { APARIENCIA } from './temas.js';
import { urlImagen, guardarImagen, borrarImagen, claveTema } from '../core/imagenes.js';
import { TEMAS, IDS_TEMAS, temaActual } from '../core/temporadas.js';
import { sonar } from '../core/sonidos.js';

const NOMBRES_DECORADO = ['esquina de abajo a la izquierda', 'esquina de abajo a la derecha', 'esquina de arriba a la derecha',
  'esquina de arriba a la izquierda', 'abajo, en el centro', 'arriba'];

/** Los huecos de un tema: [{ id, etiqueta, previa (SVG de la app o texto) }]. */
export function huecosDeTema(tema) {
  const a = APARIENCIA[tema];
  return [
    ...a.deco.map((d, k) => ({ id: `deco-${k}`, etiqueta: `Decorado ${k + 1}: ${NOMBRES_DECORADO[k]}`, previa: sprite(d) })),
    { id: 'ambiente', etiqueta: 'Lo que cae despacio', previa: a.ambiente && a.ambiente !== 'confeti' && a.ambiente !== 'petalo' ? sprite(a.ambiente) : '' },
    { id: 'visita', etiqueta: 'Personaje de visita (junto a Estrellita)', previa: '' },
  ];
}

export function seccionImagenesTema({ alCambiar }) {
  let tema = temaActual() || 'navidad';
  const rejilla = el('div.rejilla-tema');
  const informe = el('p.ayuda');
  const selector = el('select.tema-editar', { onchange: (e) => { tema = e.target.value; pintar(); } },
    ...IDS_TEMAS.map((id) => el('option', { value: id, selected: id === tema }, `${TEMAS[id].icono} ${TEMAS[id].nombre}`)));

  async function guardar(hueco, archivo) {
    await guardarImagen(claveTema(tema, hueco), await recorteCentrado(archivo));
    sonar('compra');
  }

  function pintar() {
    rejilla.replaceChildren(...huecosDeTema(tema).map((h) => {
      const url = urlImagen(claveTema(tema, h.id));
      const b = boton(url ? el('img', { src: url, alt: '' }) : el('span', { html: h.previa || '➕' }), async () => {
        const [archivo] = await elegirArchivos();
        if (!archivo) return;
        try {
          await guardar(h.id, archivo);
        } catch {
          informe.textContent = 'No se ha podido usar esa imagen.';
        }
        pintar();
        alCambiar();
      }, { clase: `hueco${url ? ' con-imagen' : ''}`, etiqueta: h.etiqueta });
      if (url) {
        b.append(boton('↩️', async (e) => {
          e.stopPropagation();
          await borrarImagen(claveTema(tema, h.id));
          pintar();
          alCambiar();
        }, { clase: 'quitar', etiqueta: 'Volver al dibujo de la app' }));
      }
      const celda = el('div.hueco-tema', b, el('small', h.etiqueta));
      celda.dataset.hueco = h.id; // lo usa la prueba automática
      return celda;
    }));
  }

  // Varias de golpe: se reparten por los huecos que aún están vacíos, en orden (decorados 1 a 6, lo que cae y el personaje).
  async function rellenarVacios() {
    const archivos = await elegirArchivos({ varios: true });
    const libres = huecosDeTema(tema).filter((h) => !urlImagen(claveTema(tema, h.id)));
    let n = 0;
    for (const [k, archivo] of archivos.slice(0, libres.length).entries()) {
      try {
        await guardar(libres[k].id, archivo);
        n++;
      } catch { /* esa imagen no se pudo leer: se salta */ }
    }
    informe.textContent = n
      ? `✅ Se han puesto ${n} imágenes en los primeros huecos vacíos${archivos.length > libres.length ? ` (sobraban ${archivos.length - libres.length})` : ''}.`
      : 'No había huecos vacíos o no se pudo leer ninguna imagen.';
    pintar();
    alCambiar();
  }

  pintar();
  return el('details.tarjeta-interior.imagenes-tema',
    el('summary', el('b', 'Tus imágenes para los temas')),
    el('p.ayuda',
      'Cambia los dibujos de la app por imágenes vuestras (mejor PNG con fondo transparente). Toca un hueco para elegir una imagen de la tablet; '
      + '↩️ vuelve al dibujo de la app. Se guardan solo en esta tablet. Si un hueco queda vacío, se ve el dibujo de la app.'),
    el('label.ajuste', {}, 'Tema ', selector),
    rejilla,
    boton('Rellenar los huecos vacíos con varias imágenes', rellenarVacios, { clase: 'normal verde' }),
    informe);
}
