// Familia → Progreso: marcar como hecha una idea para casa (con foto o sin ella) y la lista de misiones hechas.
// Ella las ve en su álbum, en «Mis misiones» (ui/album.js).
import { el, boton, elegirArchivos } from './dom.js';
import { crearVisual } from './visual.js';
import { ampliar } from './ampliar.js';
import { lluvia } from './efectos.js';
import { avisarFalloGuardado } from './guardado.js';
import { hoy } from '../core/diario.js';
import { leerMisiones, nuevaMision, ponerFoto, borrarMision, fotoMision, asegurarFotos, hechasEn } from '../core/misiones.js';
import { decir } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';

const DIAS_SIN_REPETIR = 30; // una idea hecha no vuelve a proponerse en este tiempo (si quedan otras)
const conFecha = (f) => new Date(`${f}T12:00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });

/** Foto de la misión o, si no hay, su icono. */
export const imagenMision = (m) => (fotoMision(m.id)
  ? el('img', { src: fotoMision(m.id), alt: '', loading: 'lazy', decoding: 'async', draggable: 'false' })
  : crearVisual({ tipo: 'emoji', valor: m.icono }));

/** Pide una foto (cámara o galería) y la deja entera, a un tamaño razonable. null si no se puede leer. */
async function pedirFoto() {
  const [archivo] = await elegirArchivos();
  if (!archivo) return null;
  try {
    const { fotoEntera } = await import('./recortar.js');
    return await fotoEntera(archivo);
  } catch (e) {
    console.warn('Foto de la misión', e);
    alert('No se ha podido abrir esa foto. Prueba con otra.');
    return null;
  }
}

/** { tarjeta, botones(idea) -> nodos para una idea, hechas() -> textos que no conviene repetir } */
export async function crearMisiones({ comun, asignaturas }) {
  const titulos = new Map(asignaturas.map((a) => [a.id, a.titulo]));
  let misiones = await leerMisiones();
  await asegurarFotos(misiones);
  let ocupado = false; // un doble toque no la guarda dos veces

  const lista = el('ul.misiones-lista');
  const cuenta = el('summary', {});
  const plegado = el('details.misiones-hechas', {}, cuenta, lista);
  const semana = el('p.ayuda', {});

  function pintar() {
    const n = misiones.length;
    const estaSemana = hechasEn(misiones, hoy(), 7).length;
    semana.textContent = n ? `En los últimos 7 días: ${estaSemana}. Ella las ve en su álbum, en «Mis misiones».`
      : 'Cuando hagáis una de las ideas de arriba, marcadla. Con foto o sin ella, la verá en su álbum, en «Mis misiones». Las fotos no salen de la tablet.';
    plegado.hidden = !n;
    cuenta.textContent = `Ver las hechas (${n})`;
    lista.replaceChildren(...[...misiones].reverse().map((m) => el('li', { 'data-mision': m.id },
      el('span.mision-mini', {}, imagenMision(m)),
      el('span.mision-texto', {}, m.texto, el('small', {}, [conFecha(m.fecha), titulos.get(m.asignatura)].filter(Boolean).join(' · '))),
      boton('📷', () => conCuidado(async () => {
        const foto = await pedirFoto();
        if (!foto) return;
        await ponerFoto(m.id, foto);
        pintar();
      }), { clase: 'normal', etiqueta: fotoMision(m.id) ? 'Cambiar la foto' : 'Añadir una foto' }),
      boton('🗑️', () => conCuidado(async () => {
        if (!confirm(`¿Borrar esta misión${fotoMision(m.id) ? ' y su foto' : ''}?`)) return;
        await borrarMision(m.id);
        misiones = await leerMisiones();
        pintar();
      }), { clase: 'normal', etiqueta: 'Borrar la misión' }))));
  }

  async function conCuidado(tarea) {
    try {
      await tarea();
    } catch (e) {
      console.error('Misiones', e);
      avisarFalloGuardado('La misión no se ha podido guardar. Mira si queda espacio libre en la tablet.');
    }
  }

  /** La guarda y la celebra en grande, para enseñársela a ella. Devuelve si se ha guardado. */
  async function guardar(datos) {
    if (ocupado) return false;
    ocupado = true;
    let hecha = false;
    await conCuidado(async () => {
      const m = await nuevaMision(datos);
      hecha = true;
      misiones = [...misiones, m];
      pintar();
      ampliar(el('div.mision-grande', {}, imagenMision(m)), 'Misión conseguida');
      sonar('fin');
      lluvia();
      decir(comun.misionHecha);
    });
    ocupado = false;
    return hecha;
  }

  function botones(idea) {
    const caja = el('div.mision-botones');
    const marcar = async (foto) => {
      if (await guardar({ ...idea, foto })) caja.replaceChildren(el('b.mision-ok', {}, '✅ ¡Hecha!'));
    };
    caja.append(
      boton('📷 Hecha, con foto', async () => { const foto = await pedirFoto(); if (foto) await marcar(foto); }, { clase: 'normal', etiqueta: 'Hecha, con foto' }),
      boton('✅ Hecha', () => marcar(null), { clase: 'normal', etiqueta: 'Hecha' }));
    return caja;
  }

  pintar();
  const tarjeta = el('section.tarjeta.misiones', {},
    el('h2', {}, '🏠 Misiones en casa'), semana, plegado,
    boton('📷 Otra cosa que ha hecho', async () => {
      const foto = await pedirFoto();
      if (!foto) return;
      const texto = prompt('¿Qué ha hecho? (opcional; solo lo veis los mayores)');
      await guardar({ icono: '⭐', texto: texto?.trim().slice(0, 120) || 'Algo que ha hecho en casa', foto });
    }, { clase: 'normal', etiqueta: 'Otra cosa que ha hecho' }));
  return { tarjeta, botones, hechas: () => new Set(hechasEn(misiones, hoy(), DIAS_SIN_REPETIR).map((m) => m.texto)) };
}
