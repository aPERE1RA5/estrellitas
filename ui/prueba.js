// Interfaz del modo prueba (solo adultos): franja visible, notas y herramientas en Familia.
import { el, boton } from './dom.js';
import {
  enPrueba, activarModoPrueba, anotar, notas, borrarNotas, notasComoTexto, adelantarDia, borrarDatosPrueba,
} from '../core/modo-prueba.js';
import { ajustes, guardarAjustes } from '../core/ajustes.js';
import { sumarEstrellas } from '../core/tienda.js';

let version = '?';

/** Qué se ve ahora mismo (se guarda con cada nota). */
function contexto() {
  const pantalla = document.querySelector('#app > .pantalla');
  const nombre = pantalla ? [...pantalla.classList].filter((c) => c !== 'pantalla').join(' ') : '?';
  return {
    pantalla: nombre,
    pregunta: document.querySelector('.juego-elegir')?.dataset.frase,
    tamano: `${innerWidth}×${innerHeight} ${innerWidth > innerHeight ? 'horizontal' : 'vertical'}`,
  };
}

function dialogoNota() {
  const ctx = contexto(); // la pantalla de debajo, antes de abrir el diálogo
  const texto = el('textarea.nota-texto', { rows: 5, placeholder: '¿Qué has visto? Un fallo, algo confuso, una idea…' });
  const capa = el('div.dialogo-nota', { role: 'dialog', 'aria-label': 'Nueva nota' },
    el('div.tarjeta',
      el('h2', {}, '📝 Nota de prueba'),
      el('p.ayuda', {}, `Se guarda con la pantalla actual (${ctx.pantalla}${ctx.pregunta ? `, «${ctx.pregunta}»` : ''}).`),
      texto,
      el('div.acciones-familia',
        boton('Guardar nota', async () => {
          if (texto.value.trim()) await anotar(texto.value.trim(), ctx);
          capa.remove();
        }, { clase: 'normal verde' }),
        boton('Cancelar', () => capa.remove(), { clase: 'normal' }))));
  document.body.append(capa);
  texto.focus();
}

/** Prepara el modo prueba al arrancar la app (franja, errores automáticos, ver respuesta). */
export async function iniciarModoPrueba() {
  if (!enPrueba()) return;
  document.body.classList.add('modo-prueba');
  document.body.classList.toggle('ver-respuesta', !!ajustes().verRespuesta);
  try {
    version = (await (await fetch('version.json', { cache: 'no-store' })).json()).version;
  } catch {
    version = 'local';
  }
  document.body.append(el('div.franja-prueba',
    el('span', {}, '🧪 Prueba'),
    boton('📝', dialogoNota, { clase: 'redondo', etiqueta: 'Anotar' })));
  // Los errores técnicos se apuntan solos.
  // Una versión nueva mezclada con la vieja se arregla sola (la app se recarga): no es un fallo que apuntar.
  const mezcla = (m) => /does not provide an export named|dynamically imported module|Importing a module script failed/i.test(m || '');
  const apuntarError = (m) => mezcla(m) ? null : anotar(`⚠️ Error automático: ${m}`, contexto()).catch(() => {});
  addEventListener('error', (e) => apuntarError(e.message));
  addEventListener('unhandledrejection', (e) => apuntarError(e.reason?.message || String(e.reason)));
}

/** Tarjeta de Familia: entrar/salir del modo prueba, herramientas y notas. */
export async function seccionModoPrueba({ recargar, irDormir }) {
  if (!enPrueba()) {
    return el('section.tarjeta',
      el('h2', {}, '🧪 Modo prueba'),
      el('p.ayuda', {}, 'Para probar la app tú: usa datos aparte (su progreso, estrellas e imágenes no se tocan), '
        + 'tiene herramientas para probar rápido y un botón 📝 para apuntar fallos o ideas en cualquier pantalla.'),
      boton('Entrar en modo prueba', () => {
        activarModoPrueba(true);
        recargar();
      }, { clase: 'normal' }));
  }

  const lista = await notas();
  const listaNotas = el('ol.lista-notas', {}, ...lista.map((n) =>
    el('li', {}, el('span', {}, n.texto), el('small', {}, ` (${n.pantalla}${n.pregunta ? ` · «${n.pregunta}»` : ''})`))));
  const resultado = el('p.ayuda');
  const verRespuesta = el('label.ajuste', {},
    el('input', {
      type: 'checkbox', checked: !!ajustes().verRespuesta,
      onchange: async (e) => {
        await guardarAjustes({ verRespuesta: e.target.checked });
        document.body.classList.toggle('ver-respuesta', e.target.checked);
      },
    }),
    'Marcar la respuesta correcta (borde verde discontinuo)');

  return el('section.tarjeta.prueba-activa',
    el('h2', {}, '🧪 Modo prueba activado'),
    el('p.ayuda', {}, 'Estás usando datos de prueba. Lo que hagas aquí no afecta a los datos de tu hija.'),
    verRespuesta,
    el('div.acciones-familia',
      boton('Darme 50 ⭐', async () => { await sumarEstrellas(50); resultado.textContent = '50 estrellas añadidas.'; }, { clase: 'normal' }),
      boton('Ver pantalla de «a dormir»', irDormir, { clase: 'normal' }),
      boton('Ver la celebración de un trofeo', async () => {
        const [{ celebrarTrofeos }, { cargarComun }] = await Promise.all([import('./sesion.js'), import('../core/contenido.js')]);
        await celebrarTrofeos([{ tipo: 'medalla', titulo: 'Letras', icono: { tipo: 'emoji', valor: '🔤' }, color: '#ff8fab' }, { tipo: 'copa', titulo: 'Letras', icono: { tipo: 'emoji', valor: '🔤' }, color: '#ff8fab' }], await cargarComun());
      }, { clase: 'normal' }),
      boton('Adelantar un día', async () => {
        await adelantarDia();
        resultado.textContent = 'Hecho: el repaso y el tiempo de juego se comportan como si fuera mañana.';
      }, { clase: 'normal' })),
    resultado,
    el('h3.titulo-curso', {}, `Notas (${lista.length})`),
    lista.length ? listaNotas : el('p.ayuda', {}, 'Aún no hay notas. Usa el botón 📝 de la esquina en cualquier pantalla.'),
    el('div.acciones-familia',
      boton('Copiar notas', async () => {
        const texto = notasComoTexto(lista, version);
        try {
          await navigator.clipboard.writeText(texto);
          resultado.textContent = 'Notas copiadas: pégalas en la conversación con Claude.';
        } catch {
          // Si el navegador no deja copiar, se muestran para seleccionarlas a mano.
          resultado.replaceChildren(el('textarea.nota-texto', { rows: 8, readonly: true }, texto));
        }
      }, { clase: 'normal verde' }),
      boton('Borrar notas', async () => { if (confirm('¿Borrar todas las notas?')) { await borrarNotas(); recargar(); } }, { clase: 'normal' })),
    el('div.acciones-familia',
      boton('Empezar la prueba de cero', async () => {
        if (!confirm('¿Borrar todos los datos de prueba, también las notas? (Los de tu hija no se tocan.)')) return;
        await borrarDatosPrueba();
        recargar();
      }, { clase: 'normal peligro' }),
      boton('Salir del modo prueba', () => {
        activarModoPrueba(false);
        recargar();
      }, { clase: 'normal' })));
}
