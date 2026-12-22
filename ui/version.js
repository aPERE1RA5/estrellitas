// Familia → Ajustes: ¿está ya en la tablet lo último que se ha fusionado?
import { el, boton } from './dom.js';
import { estadoVersion, leerVersion, traerVersion } from '../core/version.js';

const cual = (v) => (v.pr ? `PR #${v.pr}` : `versión ${v.version}`);
const cuando = (v) => (v.fecha ? new Date(v.fecha).toLocaleString('es-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : '');
const ficha = (rotulo, v) => el('p.version-ficha', {}, `${rotulo}: `, el('b', {}, cual(v)), v.titulo ? ` · ${v.titulo}` : '',
  el('small', {}, [cuando(v) && `Publicada el ${cuando(v)}`, `código ${v.version}`].filter(Boolean).join(' · ')));

const FRASES = {
  local: () => 'ℹ️ Esta copia de la app no está publicada: no tiene número de versión.',
  reiniciar: () => '🔄 La versión nueva ya está descargada. Reinicia la app para usarla.',
  'sin-conexion': () => '📶 No se ha podido mirar cuál es la última (¿hay internet?).',
  'al-dia': (i) => `✅ Tienes la última versión publicada (${cual(i)}).`,
  nueva: (i, p) => `⬇️ Hay una versión más nueva (${cual(p)}) que esta tablet aún no tiene.`,
};

export function seccionVersion() {
  const cuerpo = el('div.version-estado', { 'aria-live': 'polite' }, el('p', {}, 'Mirando…'));
  const reiniciar = () => location.reload();

  async function mirar() {
    delete cuerpo.dataset.estado;
    cuerpo.replaceChildren(el('p', {}, 'Mirando…'));
    const [instalada, publicada] = await Promise.all([leerVersion(), leerVersion({ red: true })]);
    const estado = estadoVersion({ instalada, publicada, reiniciar: document.documentElement.dataset.versionNueva === 'si' });
    cuerpo.dataset.estado = estado; // lo usa la prueba automática
    cuerpo.replaceChildren(...[
      el('p.version-frase', {}, FRASES[estado](instalada, publicada)),
      instalada ? ficha(estado === 'reiniciar' ? 'Descargada' : 'En esta tablet', instalada) : null,
      estado === 'nueva' ? ficha('Última publicada', publicada) : null,
      el('div.acciones-familia', {},
        estado === 'nueva' ? boton('⬇️ Actualizar ahora', actualizar, { clase: 'normal verde' }) : null,
        estado === 'reiniciar' ? boton('🔄 Reiniciar la app', reiniciar, { clase: 'normal verde' }) : null,
        boton('Volver a mirar', mirar, { clase: 'normal' })),
    ].filter(Boolean));
  }

  async function actualizar() {
    cuerpo.replaceChildren(el('p', {}, 'Descargando la versión nueva… La app se reiniciará sola.'));
    if (await traerVersion()) return reiniciar();
    cuerpo.replaceChildren(el('p', {}, 'Aún no ha entrado. Cierra la app del todo, vuelve a abrirla con internet y mira aquí otra vez.'),
      boton('Volver a mirar', mirar, { clase: 'normal' }));
  }

  mirar();
  return el('section.tarjeta.version-app', {}, el('h2', {}, '📦 Versión de la app'), cuerpo,
    el('p.ayuda', {}, 'Compara el número con el del último PR que hayas fusionado. Después de fusionar, GitHub tarda unos 10 minutos en probarlo y publicarlo. '
      + 'Si a la media hora aquí sigue saliendo como última publicada la anterior, es que la publicación ha fallado: coméntaselo a Claude.'));
}
