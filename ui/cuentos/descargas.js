// Familia → Copias: los cuentos descargados y lo que ocupan, con un botón para borrar cada uno.
import { el, boton } from '../dom.js';
import { cuentosDescargados, borrarDescarga } from '../../core/cuentos.js';

const megas = (b) => (b < 100 * 1024 ? 'menos de 0,1 MB' : `${(b / 1048576).toFixed(1).replace('.', ',')} MB`);

export function seccionDescargas() {
  const lista = el('div.cuentos-descargados'), aviso = el('p.ayuda', { role: 'status' });
  const pintar = async () => {
    const hay = await cuentosDescargados();
    lista.replaceChildren(...(hay.length ? hay.map(({ cuento, bytes }) => {
      const b = boton('🗑️ Borrar', async () => {
        if (!confirm(`¿Borrar la descarga de «${cuento.nombre}»? Para volver a verlo hará falta internet.`)) return;
        b.disabled = true;
        try { await borrarDescarga(cuento); aviso.textContent = `Borrado «${cuento.nombre}». Se volverá a descargar al abrirlo.`; } catch { aviso.textContent = 'No se ha podido borrar.'; }
        await pintar();
      }, { clase: 'normal', etiqueta: `Borrar la descarga de ${cuento.nombre}` });
      return el('p', { 'data-descarga': cuento.id }, el('b', {}, cuento.nombre), ` · ${megas(bytes)} `, b);
    }) : [el('p', {}, 'No hay ningún cuento descargado.')]));
  };
  pintar().catch(() => { aviso.textContent = 'No se ha podido mirar lo descargado.'; });
  return el('section.tarjeta', {}, el('h2', {}, '📚 Cuentos descargados'),
    el('p.ayuda', {}, 'Cada cuento se descarga al abrirlo. Al borrarlo se libera sitio, pero no se pierde por dónde iba, ni sus pegatinas, ni vuestra voz.'), lista, aviso);
}
