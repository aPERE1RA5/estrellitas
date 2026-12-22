// Familia → Progreso: los últimos 7 días (qué ha practicado, qué conviene repasar) e ideas para seguir fuera de la pantalla.
import { el, boton } from './dom.js';
import { resumenSemana, hoy } from '../core/diario.js';
import { ideasPara, nombreTema } from '../core/ideas.js';

const conFecha = (fecha) => new Date(`${fecha}T12:00:00`);
const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;

export function seccionSemana({ asignaturas, diario, regs, segundosHoy, misiones }) {
  const porId = new Map(asignaturas.map((a) => [a.id, a]));
  const fecha = hoy();
  const r = resumenSemana({ diario, regs, fecha, segundosHoy });
  // Lo que ya no existe (o está oculto) no se nombra.
  const temas = (ids, tope = 8) => {
    const nombres = ids.map((id) => {
      const [asig, item] = id.split('/');
      const it = porId.get(asig)?.items.find((i) => i.id === item);
      return it && nombreTema(porId.get(asig), it);
    }).filter(Boolean);
    const unicos = [...new Set(nombres)];
    return unicos.slice(0, tope).join(', ') + (unicos.length > tope ? ` y ${unicos.length - tope} más` : '');
  };
  const linea = (icono, rotulo, texto) => (texto ? el('li', {}, el('span.semana-icono', { 'aria-hidden': 'true' }, icono), el('span', {}, el('b', {}, `${rotulo}: `), texto)) : null);

  const mayor = Math.max(10, ...r.dias.map((d) => d.minutos));
  const barras = el('div.semana-dias', { role: 'img', 'aria-label': `Minutos de cada día: ${r.dias.map((d) => d.minutos).join(', ')}` },
    ...r.dias.map((d) => el(`div.semana-dia${d.fecha === fecha ? '.hoy' : ''}`, {},
      el('small', {}, d.minutos ? `${d.minutos}′` : ''),
      el('i', { style: { height: `${Math.round((56 * d.minutos) / mayor)}px` } }),
      el('span', {}, d.fecha === fecha ? 'hoy' : conFecha(d.fecha).toLocaleDateString('es-ES', { weekday: 'short' })))));

  const primero = Object.keys(diario).sort()[0];
  const desde = primero || fecha;
  const incompleta = desde > r.dias[0].fecha;

  // Tres ideas; cambian cada semana y con «Otras ideas».
  let vuelta = Math.floor(conFecha(fecha).getTime() / (7 * 864e5));
  const lista = el('ul.semana-ideas');
  const pintarIdeas = () => lista.replaceChildren(...ideasPara(r, asignaturas, vuelta, 3, misiones.hechas()).map((i) =>
    el('li', { 'data-idea': i.asignatura }, el('span.semana-icono', { 'aria-hidden': 'true' }, i.icono),
      el('div', {}, i.texto, el('small', {}, porId.get(i.asignatura).titulo), misiones.botones(i)))));
  pintarIdeas();

  return el('section.tarjeta.semana', {},
    el('h2', {}, '🗓️ Los últimos 7 días'),
    r.diasJugados ? barras : null,
    el('p.semana-frase', {}, r.diasJugados
      ? `Ha jugado ${plural(r.diasJugados, 'día', 'días')}, ${plural(r.minutos, 'minuto', 'minutos')} en total. `
        + (r.preguntas ? `${plural(r.preguntas, 'pregunta', 'preguntas')}, ${r.aLaPrimera} a la primera.` : '')
      : 'Aún no hay nada apuntado.'),
    incompleta ? el('p.ayuda', {}, `Este resumen empieza a contar el ${conFecha(desde).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })}.`) : null,
    el('ul.semana-lista', {},
      linea('📚', 'Ha practicado', r.asignaturas.filter((a) => porId.has(a.id)).map((a) => porId.get(a.id).titulo).join(', ')),
      linea('✨', 'Ha visto por primera vez', temas(r.nuevos)),
      linea('⭐', 'Ya domina', temas(r.dominados)),
      linea('💪', 'Conviene repasar', temas(r.refuerzo))),
    el('h3', {}, 'Para practicar sin pantalla'),
    lista,
    boton('Otras ideas', () => { vuelta++; pintarIdeas(); }, { clase: 'normal', etiqueta: 'Otras ideas' }));
}
