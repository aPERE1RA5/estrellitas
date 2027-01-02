// Frases que dice la app fuera de los juegos de las asignaturas: pegatinas y páginas del álbum, trofeos, lugares cerrados, colores del
// taller y Jugamos en familia (turnos, opciones, reglas, preguntas). Sirve para grabarlas (tools/) y para la lista de Familia: no se
// carga al jugar. Lo que dependa de los nombres de la familia («Le toca a papá») no se puede grabar: lo dice la voz del navegador.
import { PAGINAS, PAGINA_AVENTURAS } from './coleccion.js';
import { TROFEOS } from './trofeos.js';
import { PREGUNTAS_ADIVINA } from './mesa.js';
import { frasesReino } from './reino.js';
import { frasesCuentos, PAGINA_CUENTOS } from './cuentos.js';
import { frasesCuidar } from './cuidar.js';
import { fraseCerrado, rellenar, contraer } from './frases.js';

/** Todos los grupos posibles (sin vacío) de una lista corta, en su orden. */
const grupos = (l) => l.reduce((r, x) => [...r, ...r.map((g) => [...g, x])], [[]]).filter((g) => g.length);

/** juegosMesa: módulos de Jugamos en familia; fichas: FICHAS_APP; colores: nombres de la paleta. Devuelve [{ texto, origen }]. */
export function frasesApp(asignaturas, comun, { juegosMesa = [], gruposMesa = [], fichas = [], colores = [] } = {}) {
  const f = [];
  const anadir = (origen, ...textos) => textos.filter(Boolean).forEach((texto) => f.push({ texto, origen }));
  anadir('Álbum', 'Mis personajes', 'Mi familia', 'Mis cuadros', 'Mis fotos', 'Mis misiones', 'Mis trofeos', ...[...PAGINAS, PAGINA_AVENTURAS, PAGINA_CUENTOS].flatMap((p) => [p.titulo, ...p.pegatinas.map((x) => x.nombre)]));
  const activas = asignaturas.filter((a) => a.estado === 'activa');
  anadir('Trofeos', ...activas.flatMap((a) => [...Object.values(TROFEOS).map((t) => `${t.nombre} de ${a.titulo}`),
    ...['trofeoMedalla', 'trofeoCopa'].filter((k) => comun[k]).map((k) => rellenar(comun[k], { asignatura: a.titulo }))]));
  const titulo = new Map(asignaturas.map((a) => [a.id, a.titulo]));
  anadir('Mapa', ...activas.flatMap((a) => grupos((a.requiere || []).map((id) => titulo.get(id))).map(fraseCerrado)));
  anadir('Taller', ...colores);
  anadir('El Reino de las Estrellas Perdidas', ...frasesReino());
  anadir('Su cuarto y su mascota', ...frasesCuidar());
  anadir('Cuentos', ...frasesCuentos());
  anadir('Jugamos en familia', ...gruposMesa, 'La tablet juega fácil.', 'La tablet juega muy bien.',
    ...['la tablet', ...fichas.map((x) => x.nombre)].map((nombre) => contraer(rellenar(comun.mesaTurno, { nombre }))),
    ...juegosMesa.flatMap((j) => [...(j.opciones || []).flatMap((o) => o.valores.map((v) => v.ayuda || v.etiqueta)), ...(j.reglas || []), ...(j.casillas || []).map((c) => c.texto)]),
    ...PREGUNTAS_ADIVINA.flatMap((q) => [q.pregunta, q.si, q.no]));
  return f;
}
