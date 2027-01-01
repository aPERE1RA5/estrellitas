// Pantalla "Familia" (para adultos): progreso, lo que más cuesta, ajustes,
// frases para grabar y copia de seguridad. Protegida con un pequeño reto.
import { hayMicro, pidePermiso } from './cuentos/micro.js';
import { el, boton } from './dom.js';
import { mapa, resumenAsignatura, masDificiles } from '../core/progreso.js';
import * as bd from '../core/db.js';
import { ajustes, guardarAjustes } from '../core/ajustes.js';
import { descargarCopia, compartirCopia, puedeCompartir, copiasDisponibles, revisarCopia, importar, borrarTodo, diasDesdeUltimaCopia, DIAS_AVISO_COPIA } from '../core/copia.js';
import { todasDificultades, ganadoDeTodas, faltaParaMedalla, masCercaDeTrofeo, NIVELES } from '../core/dificultad.js';
import { minutosHoy, segundosHoy, restante, darMasTiempo } from '../core/tiempo.js';
import { frasesAprende, leccionesDe, leccionesVistas } from '../core/lecciones.js';
import { crearVisual } from './visual.js';
import { todasLasFrases } from '../core/frases.js';
import { decir, hayGrabacion, listarVoces } from '../core/audio.js';
import { NOMBRES_EFECTOS, probarEfecto } from '../core/sonidos.js';
import { esActiva } from '../core/contenido.js';
import { cargarJuegos, INFO_JUEGOS } from '../games/indice.js';
import { trofeos as leerTrofeos, trofeosDe, TROFEOS } from '../core/trofeos.js';
import { seccionModoPrueba } from './prueba.js';
import { creditosIlustraciones } from './ilustraciones.js';
import { enPrueba } from '../core/modo-prueba.js';
import { TEMAS, IDS_TEMAS, TEMAS_OPCIONALES, temaActual } from '../core/temporadas.js';
import { aplicarTema } from './temas.js';
import { aplicarFondo } from './fondos.js';
import { MODOS_REINO } from '../core/reino.js';
import { ZONAS, MELODIAS, MUSICA_POR_DEFECTO, MINUTOS_MUSICA, probarMelodia, pararMusica, actualizarMusica } from '../core/musica.js';
import { clavesCanciones, nuevaCancion, borrarImagen, nombreImagen } from '../core/imagenes.js';
import { cargarEstilos } from './estilos.js';
import { seccionVersion } from './version.js';
import { seccionSemana } from './semana.js';
import { crearMisiones } from './misiones.js';
import { seccionVocesCuento } from './cuentos/voces.js';
import { seccionDescargas } from './cuentos/descargas.js';
import { leerDiario } from '../core/diario.js';
import { estadoPartidaReal, reactivarSaludoReal } from '../core/tienda.js';

await cargarEstilos('adultos'); // sus estilos se descargan con la pantalla (no en el arranque)

/** Reto para adultos: una multiplicación con teclado numérico. */
export function retoAdulto(raiz, { superado, volver }) {
  const a = 3 + Math.floor(Math.random() * 7);
  const b = 3 + Math.floor(Math.random() * 7);
  let respuesta = '';
  let fallos = 0;
  const pantallaNum = el('div.reto-respuesta', {}, '_');
  const teclas = [1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, '✓'].map((t) =>
    boton(String(t), () => pulsar(t), { clase: 'tecla' }));

  function pulsar(t) {
    if (t === '⌫') respuesta = respuesta.slice(0, -1);
    else if (t === '✓') {
      if (Number(respuesta) === a * b) return superado();
      fallos++;
      respuesta = '';
      if (fallos >= 3) return volver();
    } else if (respuesta.length < 3) respuesta += t;
    pantallaNum.textContent = respuesta || '_';
  }

  raiz.replaceChildren(el('div.pantalla.reto',
    el('header.barra', boton('🏠', volver, { clase: 'redondo', etiqueta: 'Inicio' })),
    el('main.reto-cuerpo',
      el('p.reto-texto', {}, 'Zona para adultos'),
      el('p.reto-pregunta', {}, `¿Cuánto es ${a} × ${b}?`),
      pantallaNum,
      el('div.teclado', teclas))));
}

export async function pantallaFamilia(raiz, { asignaturas, cursos = [], comun, volver, recargar, irDormir, abrirImagenes, abrirMesa, verIntroduccion }) {
  const [regs, nivelesAsig, diasCopia, hayImagenes] = await Promise.all([mapa(), todasDificultades(asignaturas.filter(esActiva)), diasDesdeUltimaCopia(), bd.contar('imagenes').then((n) => n > 0)]);
  const activas = asignaturas.filter(esActiva);
  const [misTrofeos, vistas, ganado, diario, misiones] = await Promise.all([leerTrofeos(), leccionesVistas(), ganadoDeTodas(activas), leerDiario(), crearMisiones({ comun, asignaturas: activas })]);
  const porId = new Map(asignaturas.map((a) => [a.id, a]));

  const textoItem = (asigId, itemId) => {
    const it = porId.get(asigId)?.items.find((i) => i.id === itemId);
    return it ? (it.texto || it.emoji || it.decir || it.id) : itemId;
  };

  // --- Progreso por asignatura: cada una plegada en su barra (al tocarla, el detalle) y, arriba, la que tiene más cerca un trofeo.
  const filas = new Map(activas.map((a) => [a.id, filaProgreso(a)]));
  const cerca = masCercaDeTrofeo(activas.flatMap((a) => pendientesDe(a)));
  const abrirFila = (id) => {
    const fila = filas.get(id);
    fila.open = true;
    fila.scrollIntoView({ block: 'center' });
  };
  const progreso = el('section.tarjeta',
    el('h2', {}, 'Progreso'),
    el('p.ayuda', {}, 'Porcentaje de ítems dominados: acertados a la primera en repasos de al menos 3 días distintos, sin fallos entre medias.'),
    el('p.ayuda', {}, '🏅 Medalla: ganar el último nivel de su edad en todos los juegos de la asignatura.', el('br'), '🏆 Copa: dominar todos sus temas.'),
    cerca ? el('div.mas-cerca', { 'data-cerca': `${cerca.id}/${cerca.tipo}` },
      el('span.falta-icono', {}, TROFEOS[cerca.tipo].icono),
      el('span', {}, 'Lo que tiene más cerca: ', el('b', {}, `${TROFEOS[cerca.tipo].nombre} de ${porId.get(cerca.id).titulo}`), ` (${cerca.hechos} de ${cerca.total} ${cerca.tipo === 'medalla' ? 'juegos' : 'temas'})`),
      boton('Ver', () => abrirFila(cerca.id), { clase: 'normal', etiqueta: 'Ver lo que tiene más cerca' })) : null,
    ...cursos.filter((c) => activas.some((a) => a.curso === c.id)).flatMap((c) => [
      el('h3.titulo-curso', {}, c.titulo),
      ...activas.filter((a) => a.curso === c.id).map((a) => filas.get(a.id)),
    ]));

  function filaProgreso(a) {
    const r = resumenAsignatura(a, regs);
    return el('details.fila-progreso', { 'data-asignatura': a.id },
      el('summary', {}, el('div.fila-titulo', {}, el('span', {}, a.titulo, ' ', ...trofeosDe(misTrofeos, a.id).filter((t) => t.ganado).map((t) => el('span.trofeo-familia', { title: TROFEOS[t.tipo].nombre }, TROFEOS[t.tipo].icono))), el('b', {}, `${r.porcentaje} %`)),
      el('div.barra-progreso', {}, el('span', { style: { width: `${r.porcentaje}%`, background: a.color } }))),
      el('small', {}, `${r.dominados} de ${r.total} dominados · ${r.vistos} vistos` +
        (r.acierto != null ? ` · ${r.acierto} % a la primera` : '') +
        ` · nivel ${nivelesAsig[a.id].elegido} (abierto hasta el ${nivelesAsig[a.id].desbloqueado} de ${nivelesAsig[a.id].maximo})`),
      filaTrofeos(a, r),
      filaLecciones(a));
  }

  /** Los trofeos que aún no tiene de esa asignatura, con lo que lleva hecho: [{ id, tipo, hechos, total }]. */
  function pendientesDe(a) {
    const r = resumenAsignatura(a, regs);
    const m = faltaParaMedalla(ganado[a.id]);
    const cuenta = { medalla: [m.ganados, m.total], copa: [r.dominados, r.total] };
    return trofeosDe(misTrofeos, a.id).filter((t) => !t.ganado).map((t) => ({ id: a.id, tipo: t.tipo, hechos: cuenta[t.tipo][0], total: cuenta[t.tipo][1] }));
  }

  /** Cuánto le falta para cada trofeo de la asignatura que aún no tiene. */
  function filaTrofeos(a, r) {
    const tiene = Object.fromEntries(trofeosDe(misTrofeos, a.id).map((t) => [t.tipo, t.ganado]));
    const linea = (tipo, hechos, total, texto) => el('div.falta-trofeo', { 'data-falta': `${a.id}/${tipo}` },
      el('span.falta-icono', {}, TROFEOS[tipo].icono),
      el('span.falta-barra', { 'aria-hidden': 'true' }, el('i', { style: { width: `${total ? Math.round((100 * hechos) / total) : 0}%` } })),
      el('small', {}, texto));
    const m = faltaParaMedalla(ganado[a.id]);
    const nombres = m.faltan.map((f) => `${INFO_JUEGOS[f.juego]?.[0] || f.juego} (va por el ${f.nivel})`);
    const pendientes = !m.ganados && m.faltan.length > 1 && m.faltan.every((f) => f.nivel === m.faltan[0].nivel) ? `Todos van por el nivel ${m.faltan[0].nivel}.`
      : `Le ${m.faltan.length === 1 ? 'falta' : 'faltan'}: ${nombres.join(', ')}.`;
    const lineas = [
      tiene.medalla ? null : linea('medalla', m.ganados, m.total, m.faltan.length
        ? `Nivel ${m.nivel} ganado en ${m.ganados} de ${m.total} juegos. ${pendientes}`
        : 'Lo tiene todo ganado: la recibirá al terminar la próxima sesión.'),
      tiene.copa ? null : linea('copa', r.dominados, r.total, r.dominados < r.total
        ? `Le ${r.total - r.dominados === 1 ? 'falta 1 tema' : `faltan ${r.total - r.dominados} temas`} por dominar.`
        : 'Lo domina todo: la recibirá al terminar la próxima sesión.'),
    ].filter(Boolean);
    return lineas.length ? el('div.faltan-trofeos', ...lineas) : null;
  }

  /** Minilecciones «Aprende»: cuáles ha visto y cuántas veces (✨ = aún no). */
  function filaLecciones(a) {
    const lecciones = leccionesDe(a);
    if (!lecciones.length) return null;
    const veces = lecciones.map((l) => vistas[`${a.id}/${l.id}`] || 0);
    return el('div.lecciones-familia', { 'data-lecciones': a.id },
      el('small', {}, `Aprende: ${veces.filter(Boolean).length} de ${lecciones.length} lecciones vistas`),
      ...lecciones.map((l, i) => el(`span.leccion-familia${veces[i] ? '' : '.sin-ver'}`, { title: veces[i] ? `Vista ${veces[i]} ${veces[i] === 1 ? 'vez' : 'veces'}` : 'Aún no la ha visto' },
        crearVisual(l.icono), el('b', {}, veces[i] ? `×${veces[i]}` : '✨'))));
  }

  // --- Aviso de copia de seguridad (si nunca se ha hecho o hace más de un mes)
  const avisoCopia = copiasDisponibles() && (regs.size || hayImagenes) && (diasCopia == null || diasCopia > DIAS_AVISO_COPIA)
    ? el('section.tarjeta.aviso',
        el('h2', {}, '💾 Haz una copia de seguridad'),
        el('p.ayuda', {}, diasCopia == null
          ? 'Todavía no has guardado ninguna copia. Si se borran los datos del navegador, se perdería su progreso.'
          : `La última copia es de hace ${diasCopia} días.`),
        boton('Exportar copia ahora', async () => { await descargarCopia(); avisoCopia.remove(); }, { clase: 'normal verde' }))
    : null;

  // --- Tiempo de juego
  const textoHoy = el('p.ayuda');
  const pintarHoy = () => {
    const quedan = restante();
    textoHoy.textContent = `Hoy ha jugado ${minutosHoy()} min` +
      (Number.isFinite(quedan) ? ` · le quedan ${Math.ceil(quedan / 60)} min` : ' · sin límite');
  };
  pintarHoy();
  const selectorMinutos = el('select', {
    onchange: async (e) => { await guardarAjustes({ minutosDiarios: Number(e.target.value) }); pintarHoy(); },
  }, ...[10, 15, 20, 30, 45, 60, 0].map((n) =>
    el('option', { value: n, selected: (ajustes().minutosDiarios ?? 15) === n }, n ? `${n} minutos` : 'Sin límite')));
  const selectorLimite = (clave, texto) => el('label.ajuste', {}, `${texto} `, el('select', {
    onchange: (e) => guardarAjustes({ [clave]: e.target.value === 'si' }),
  }, el('option', { value: 'no', selected: ajustes()[clave] === false }, 'Sin límite'), el('option', { value: 'si', selected: ajustes()[clave] !== false }, 'Con el límite del día')));
  const tiempo = el('section.tarjeta',
    el('h2', {}, '⏰ Tiempo de juego'),
    el('p.ayuda', {}, 'Al llegar al límite, termina la sesión que esté haciendo y las estrellitas «se van a dormir» hasta mañana.'),
    el('label.ajuste', {}, 'Límite al día ', selectorMinutos),
    selectorLimite('limiteFamilia', '🎲 Jugamos en familia (juegos, el Reino y los cuentos)'),
    selectorLimite('limiteTaller', '🎨 Taller'),
    el('p.ayuda', {}, 'Lo que esté sin límite no gasta minutos, y se puede seguir abriendo desde la pantalla de «a dormir» cuando se acabe el tiempo de lo demás. También si está sola.'),
    textoHoy,
    boton('Dar 10 minutos más hoy', async () => { await darMasTiempo(10); pintarHoy(); }, { clase: 'normal' }));

  // --- Lo que más cuesta
  const dificiles = masDificiles(regs);
  const cuesta = el('section.tarjeta',
    el('h2', {}, 'Lo que más cuesta'),
    dificiles.length
      ? el('ul.lista-dificiles', {}, ...dificiles.map((r) => {
          const confusiones = Object.entries(r.confusiones || {}).sort((x, y) => y[1] - x[1]).slice(0, 3)
            .map(([id]) => textoItem(r.asignatura, id));
          return el('li', {},
            el('span.item-dificil', {}, textoItem(r.asignatura, r.item)),
            el('span', {}, `${porId.get(r.asignatura)?.titulo || r.asignatura} · ${r.fallos} fallos de ${r.aciertos + r.fallos}` +
              (confusiones.length ? ` · lo confunde con ${confusiones.join(', ')}` : '')));
        }))
      : el('p.ayuda', {}, 'Todavía no hay datos suficientes.'));

  // A un lado, la semana y lo que más cuesta; al otro, el progreso de siempre.
  const semana = el('div.columna-familia', {}, seccionSemana({ asignaturas: activas, diario, regs, segundosHoy: segundosHoy(), misiones }), misiones.tarjeta, cuesta);

  // --- Ajustes
  const aj = ajustes();
  const casilla = (clave, texto, alCambiar) => el('label.ajuste', {},
    el('input', {
      type: 'checkbox', checked: aj[clave] !== false,
      onchange: (e) => { guardarAjustes({ [clave]: e.target.checked }); alCambiar?.(e.target.checked); },
    }),
    texto);
  const deslizador = (clave, texto, min, max, paso) => el('label.ajuste', {}, texto,
    el('input', { type: 'range', min, max, step: paso, value: aj[clave], onchange: (e) => guardarAjustes({ [clave]: Number(e.target.value) }) }));
  const selectorPreguntas = el('select', { onchange: (e) => guardarAjustes({ preguntasPorSesion: Number(e.target.value) }) },
    ...[3, 5, 8, 10].map((n) => el('option', { value: n, selected: aj.preguntasPorSesion === n }, String(n))));
  const cursosConContenido = cursos.filter((c) => activas.some((a) => a.curso === c.id));
  const selectorCurso = el('select', { onchange: (e) => guardarAjustes({ curso: e.target.value }) },
    ...cursosConContenido.map((c) => el('option', { value: c.id, selected: (aj.curso || cursosConContenido[0]?.id) === c.id }, c.titulo)));
  // Voces en español de la tablet, de mejor a peor (se cargan de forma asíncrona).
  // La primera es la voz natural grabada con Piper (audio/); las demás son las del navegador (solo para frases sin grabación o si se prefiere otra).
  const selectorVoz = el('select', {
    'data-voz': '',
    onchange: (e) => {
      const v = e.target.value;
      guardarAjustes(v === '__grabada' ? { vozGrabada: true } : { vozGrabada: false, vozNombre: v || null });
    },
  });
  const pintarVoces = () => {
    const grabada = ajustes().vozGrabada !== false;
    selectorVoz.replaceChildren(
      el('option', { value: '__grabada', selected: grabada }, '🎙️ Voz natural de la app (grabada)'),
      el('option', { value: '', selected: !grabada && !ajustes().vozNombre }, 'Voz del navegador: automática (la mejor)'),
      ...listarVoces('es-ES').map((v) =>
        el('option', { value: v.voiceURI, selected: !grabada && ajustes().vozNombre === v.voiceURI }, `Voz del navegador: ${v.name} (${v.lang})`)));
  };
  pintarVoces();
  if ('speechSynthesis' in self) speechSynthesis.addEventListener('voiceschanged', pintarVoces);
  // --- Temas de temporada (apariencia según el mes; no cambian el progreso)
  const textoTema = el('p.ayuda');
  const pintarTema = () => {
    const id = temaActual();
    textoTema.textContent = id ? `Ahora se ve: ${TEMAS[id].icono} ${TEMAS[id].nombre}.` : 'Ahora no hay ningún tema.';
  };
  const reaplicarTema = () => { aplicarTema(); aplicarFondo('base'); pintarTema(); };
  pintarTema();
  const selectorTema = el('select', { onchange: async (e) => { await guardarAjustes({ tema: e.target.value }); reaplicarTema(); } },
    el('option', { value: 'auto', selected: (aj.tema || 'auto') === 'auto' }, 'Automático (según la fecha)'),
    el('option', { value: 'ninguno', selected: aj.tema === 'ninguno' }, 'Ninguno'),
    ...IDS_TEMAS.map((id) => el('option', { value: id, selected: aj.tema === id }, `Ver siempre: ${TEMAS[id].nombre}`)));
  const interruptorTema = (id) => el('label.ajuste', {},
    el('input', {
      type: 'checkbox', checked: !(aj.temasDesactivados || []).includes(id),
      onchange: async (e) => {
        const off = new Set(ajustes().temasDesactivados || []);
        if (e.target.checked) off.delete(id); else off.add(id);
        await guardarAjustes({ temasDesactivados: [...off] });
        reaplicarTema();
      },
    }),
    `Usar el tema de ${TEMAS[id].nombre}`);
  const temasUI = el('section.tarjeta',
    el('h2', {}, '🎨 Temas de temporada'),
    el('p.ayuda', {}, 'La app cambia sola de apariencia según la época: vuelta al cole, otoño, Halloween, Navidad, invierno, Carnaval, primavera y verano. '
      + 'Solo cambia cómo se ve (fondos, decorados y Estrellita): el progreso y las recompensas no cambian.'),
    el('label.ajuste', {}, 'Tema ', selectorTema),
    ...TEMAS_OPCIONALES.map(interruptorTema),
    textoTema,
    el('p.ayuda', {}, 'Para poner vuestras propias imágenes en los temas (decorados, lo que cae y el personaje de visita): Mis imágenes → 🎄 Temas de temporada.'));

  // --- Soplar de verdad en los cuentos: el permiso del micrófono se pide aquí, para que a ella no le salga ningún aviso
  const textoSoplar = el('p.ayuda', { role: 'status' });
  const soplarUI = !hayMicro() ? null : el('section.tarjeta',
    el('h2', {}, '🍃 Soplar de verdad'),
    el('p.ayuda', {}, 'En Los tres cerditos, el lobo sopla cuando ella sopla delante de la tablet. El micrófono solo se enciende en ese momento, no se graba nada y nada sale de la tablet. Apagado, se sopla con el dedo.'),
    el('label.ajuste', {}, el('input', { type: 'checkbox', 'data-soplar': '', checked: aj.soplarDeVerdad === true, onchange: async (e) => {
      const c = e.target; const si = c.checked && await pidePermiso(); if (c.checked && !si) textoSoplar.textContent = 'La tablet no ha dado permiso para usar el micrófono. Se cambia en Chrome, en los ajustes del sitio.'; else textoSoplar.textContent = '';
      c.checked = si; await guardarAjustes({ soplarDeVerdad: si });
    } }), 'Usar el micrófono para soplar'),
    textoSoplar);

  // --- Música de ambiente (compuesta para la app; nunca suena mientras aprende) y canciones propias
  const zonasMusica = { ...MUSICA_POR_DEFECTO, ...(aj.musicaZonas || {}) };
  const selectoresZona = [];
  const opcionesZona = (zona) => [
    el('option', { value: 'temporada', selected: zonasMusica[zona] === 'temporada' }, '🗓️ Según el tema de temporada'),
    ...Object.entries(MELODIAS).map(([id, m]) => el('option', { value: id, selected: zonasMusica[zona] === id }, `${m.icono} ${m.nombre}`)),
    ...clavesCanciones().map((k) => el('option', { value: k, selected: zonasMusica[zona] === k }, `🎵 ${nombreImagen(k) || 'Canción'}`)),
    el('option', { value: 'ninguna', selected: zonasMusica[zona] === 'ninguna' }, '🔇 Sin música'),
  ];
  const selectorZona = (zona) => {
    const sel = el('select', {
      'data-zona': zona,
      onchange: async (e) => {
        zonasMusica[zona] = e.target.value;
        await guardarAjustes({ musicaZonas: { ...(ajustes().musicaZonas || {}), [zona]: e.target.value } });
        pararMusica(0.3);
      },
    }, ...opcionesZona(zona));
    selectoresZona.push([zona, sel]);
    return el('label.ajuste.zona-musica', {}, `${ZONAS[zona].nombre} `, sel);
  };
  const repintarZonas = () => selectoresZona.forEach(([zona, sel]) => sel.replaceChildren(...opcionesZona(zona)));
  const botonesEscuchar = [];
  const botonEscuchar = (id, texto) => {
    const b = boton(`▶️ ${texto}`, () => {
      const suena = probarMelodia(id);
      botonesEscuchar.forEach((x) => x.classList.remove('sonando'));
      b.classList.toggle('sonando', suena);
    }, { clase: 'normal escuchar-melodia', etiqueta: `Escuchar ${texto}` });
    b.dataset.melodia = id;
    botonesEscuchar.push(b);
    return b;
  };
  // Canciones propias: se guardan en la tablet como las imágenes (base real, copia de seguridad) y nunca van al repositorio.
  const listaCanciones = el('div.lista-canciones');
  const pintarCanciones = () => {
    listaCanciones.replaceChildren(...(clavesCanciones().length
      ? clavesCanciones().map((k) => el('div.cancion', { 'data-cancion': k },
          botonEscuchar(k, `🎵 ${nombreImagen(k) || 'Canción'}`),
          boton('🗑️', async () => {
            if (!confirm(`¿Quitar «${nombreImagen(k) || 'la canción'}» de la tablet?`)) return;
            pararMusica(0.3);
            await borrarImagen(k);
            pintarCanciones();
            repintarZonas();
          }, { clase: 'mini', etiqueta: 'Quitar la canción' })))
      : [el('p.ayuda', {}, 'Todavía no hay canciones vuestras.')]));
  };
  pintarCanciones();
  const entradaCanciones = el('input', {
    type: 'file', accept: 'audio/*', multiple: true, hidden: true, 'data-subir-canciones': '',
    onchange: async (e) => {
      for (const archivo of e.target.files) {
        if (archivo.size > 20 * 1024 * 1024 && !confirm(`«${archivo.name}» pesa ${Math.round(archivo.size / 1048576)} MB: ocupará eso en la tablet y en las copias. ¿Añadirla igualmente?`)) continue;
        await nuevaCancion(archivo, archivo.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim());
      }
      e.target.value = '';
      pintarCanciones();
      repintarZonas();
    },
  });
  const vocesCuentoUI = seccionVocesCuento();
  const musicaUI = el('section.tarjeta.ajustes-musica',
    el('h2', {}, '🎵 Música'),
    el('p.ayuda', {}, 'Melodías suaves compuestas para la app (sin derechos de autor ni descargas), o vuestras canciones. Suenan solo en la pantalla '
      + 'de inicio, el mapa, el taller y «Jugamos en familia»; nunca mientras aprende. Bajan solas cuando habla la voz, descansan tras unos minutos '
      + 'sonando (vuelven al cambiar de sitio) y se apagan despacio al acabarse el tiempo del día.'),
    casilla('musica', 'Música de ambiente', () => actualizarMusica()),
    el('label.ajuste', {}, 'Volumen de la música',
      el('input', { type: 'range', min: 0.1, max: 1, step: 0.1, value: aj.volumenMusica ?? 0.5, onchange: async (e) => { await guardarAjustes({ volumenMusica: Number(e.target.value) }); actualizarMusica(); } })),
    el('label.ajuste', {}, 'Descansa tras sonar ',
      el('select', { 'data-minutos-musica': '', onchange: async (e) => { await guardarAjustes({ minutosMusica: Number(e.target.value) }); actualizarMusica(); } },
        ...MINUTOS_MUSICA.map((n) => el('option', { value: n, selected: (aj.minutosMusica ?? 5) === n }, n ? `${n} minutos seguidos` : 'Nunca (suena sin parar)')))),
    el('h3', {}, 'Qué suena en cada sitio'),
    el('p.ayuda', {}, '«Según el tema de temporada»: copos de nieve en Navidad e invierno, calabazas en Halloween, hojas en otoño, playa en verano…'),
    ...Object.keys(ZONAS).map(selectorZona),
    el('h3', {}, 'Escuchar las melodías (otra vez para parar)'),
    el('div.acciones-familia', Object.entries(MELODIAS).map(([id, m]) => botonEscuchar(id, `${m.icono} ${m.nombre}`))),
    el('h3', {}, 'Vuestras canciones'),
    el('p.ayuda', {}, 'Archivos de música de la tablet (mp3, m4a…). Se quedan solo en esta tablet y entran en la copia de seguridad. '
      + 'Después, elegid en qué sitio suena cada una (arriba).'),
    listaCanciones,
    boton('➕ Añadir canciones', () => entradaCanciones.click(), { clase: 'normal verde' }),
    entradaCanciones);

  const ajustesUI = el('section.tarjeta',
    el('h2', {}, 'Ajustes'),
    el('label.ajuste', {}, 'Curso ', selectorCurso),
    casilla('bloqueos', 'Abrir Sílabas, Palabras y Sumas solo al ganar el nivel 2 de los juegos de Vocales, Letras y Números'),
    bd.MODO_PRUEBA ? casilla('simularBloqueos', 'Modo prueba: ver los candados como los ve ella (si no, todo abierto)') : null,
    // Abrir a mano una sola asignatura cerrada (por ejemplo, si ya sabe sumar).
    ...activas.filter((a) => (a.requiere || []).length).map((a) => el('label.ajuste', {},
      el('input', {
        type: 'checkbox', checked: (aj.abiertas || []).includes(a.id),
        onchange: async (e) => {
          const lista = new Set(ajustes().abiertas || []);
          if (e.target.checked) lista.add(a.id); else lista.delete(a.id);
          await guardarAjustes({ abiertas: [...lista] });
        },
      }),
      `Abrir ya «${a.titulo}»`)),
    casilla('animaciones', 'Animaciones y efectos (confeti, destellos…)',
      (si) => document.body.classList.toggle('sin-animaciones', !si)),
    el('label.ajuste', {}, 'Preguntas por sesión ', selectorPreguntas),
    el('label.ajuste', {}, 'El Reino de las Estrellas Perdidas ', el('select', { 'data-reino': '', onchange: (e) => guardarAjustes({ dificultadReino: e.target.value }) },
      ...Object.entries(MODOS_REINO).map(([id, texto]) => el('option', { value: id, selected: (aj.dificultadReino || 'normal') === id }, texto)))),
    el('label.ajuste', {}, 'Dificultad máxima (según la edad) ', el('select', { onchange: (e) => guardarAjustes({ nivelMaximo: Number(e.target.value) }) },
      ...Array.from({ length: NIVELES }, (_, k) => el('option', { value: k + 1, selected: (aj.nivelMaximo ?? NIVELES) === k + 1 },
        `Nivel ${k + 1}${k + 1 === 3 ? ' (previsto para 4-5 años)' : k + 1 === 4 ? ' (reto extra, por si le va muy bien)' : ''}`)))));

  const vozUI = el('section.tarjeta',
    el('h2', {}, '🗣️ Voz y efectos'),
    casilla('sonidos', 'Efectos de sonido'),
    casilla('voz', 'Voz'),
    el('label.ajuste', {}, 'Voz en español ', selectorVoz),
    deslizador('velocidadVoz', 'Velocidad de la voz del navegador (la grabada no cambia)', 0.6, 1.2, 0.05),
    deslizador('volumen', 'Volumen de la voz y los efectos', 0, 1, 0.1),
    boton('Probar voz', () => decir('¡Hola! ¿A qué jugamos?'), { clase: 'normal' }),
    el('h3', {}, 'Escuchar cada efecto'),
    el('div.acciones-familia', Object.entries(NOMBRES_EFECTOS).map(([id, nombre]) =>
      boton(`🔔 ${nombre}`, () => probarEfecto(id), { clase: 'normal', etiqueta: `Escuchar el efecto ${nombre}` }))));

  // --- Frases para grabar
  const frases = todasLasFrases(asignaturas, comun, await cargarJuegos(), [frasesAprende]); // (Familia: todos los juegos, para la lista de frases)
  const listaFrases = el('ol.lista-frases');
  const detalles = el('details.tarjeta', {
    ontoggle: async (e) => {
      if (!e.target.open || listaFrases.childElementCount) return;
      for (const f of frases) {
        const marca = el('span.marca', {}, '…');
        listaFrases.append(el('li', {},
          marca,
          el('code', {}, `${f.id}.mp3`),
          el('span', {}, ` ${f.texto} `),
          el('small', {}, `(${f.origen})`),
          boton('▶️', () => decir(f.texto, { idioma: f.idioma, audio: f.id }), { clase: 'mini', etiqueta: 'Escuchar' })));
        hayGrabacion(f.id).then((si) => (marca.textContent = si ? '✅' : '⬜'));
      }
    },
  },
  el('summary', {}, el('h2', {}, `Frases para grabar (${frases.length})`)),
  el('p.ayuda', {}, '✅ = ya hay grabación en /audio. ⬜ = se usa la voz del navegador. Ver docs/GRABAR-AUDIO.md.'),
  listaFrases);

  // --- Copia de seguridad
  const entradaArchivo = el('input', {
    type: 'file', accept: 'application/json,.json', hidden: true,
    onchange: async (e) => {
      const archivo = e.target.files[0];
      if (!archivo) return;
      try {
        const datos = JSON.parse(await archivo.text().catch(() => ''));
        const c = revisarCopia(datos);
        const dia = c.fecha ? new Date(c.fecha).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }) : 'fecha desconocida';
        if (!confirm(`Esta copia es del ${dia}: ${c.progreso.length} ítems de progreso, ${c.estrellas} estrellas${c.imagenes == null ? '' : ` y ${c.imagenes} imágenes`}.\n\n`
          + `Sustituirá TODO lo que hay ahora en la tablet (${regs.size} ítems de progreso). ¿Seguir?`)) { e.target.value = ''; return; }
        const r = await importar(datos);
        alert(`Copia importada: ${r.progreso} ítems de progreso` + (r.imagenes != null ? ` y ${r.imagenes} imágenes.` : '.'));
        recargar();
      } catch (err) {
        alert(`No se ha importado nada (lo que había sigue igual): ${err instanceof SyntaxError ? 'el archivo no es una copia o está dañado.' : err.message}`);
        e.target.value = '';
      }
    },
  });
  const copia = el('section.tarjeta',
    el('h2', {}, 'Copia de seguridad'),
    el('p.ayuda', {}, 'Los datos y las imágenes solo se guardan en esta tablet. Exporta una copia de vez en cuando (incluye las imágenes).'),
    copiasDisponibles() ? null : el('p.ayuda.copias-en-prueba', {}, '🧪 En modo prueba no se pueden hacer ni importar copias: serían de la partida de prueba y se perderían las imágenes de verdad. Sal del modo prueba para usarlas.'),
    el('div.acciones-familia',
      copiasDisponibles() && puedeCompartir() ? boton('📤 Enviar copia (correo, nube…)', async () => { if (!(await compartirCopia())) await descargarCopia(); }, { clase: 'normal verde' }) : null,
      copiasDisponibles() ? boton('Exportar copia', () => descargarCopia(), { clase: 'normal' }) : null,
      copiasDisponibles() ? boton('Importar copia', () => entradaArchivo.click(), { clase: 'normal' }) : null,
      boton('Borrar progreso', async () => {
        if (!confirm('¿Borrar todo el progreso, las estrellas y el avatar? Los ajustes y las imágenes se conservan.')) return;
        if (!confirm('Esta acción no se puede deshacer. ¿Seguro?')) return;
        await borrarTodo();
        recargar();
      }, { clase: 'normal peligro' })),
    entradaArchivo);

  const imagenes = el('section.tarjeta',
    el('h2', {}, '🖼️ Mis imágenes'),
    el('p.ayuda', {}, 'Por apartados, según para qué sirve cada imagen: personajes (tipo Disney), fotos de la familia, fotos para los dibujos de la app, temas de temporada y sus cuadros. Se quedan solo en esta tablet.'),
    boton('Abrir mis imágenes', abrirImagenes, { clase: 'normal verde' }));

  // Jugamos en familia: botón siempre a mano en la cabecera (juegos de mesa; no cuentan en el tiempo diario
  // y se abren aunque se haya acabado el de hoy).
  const mesa = boton('🎲 Jugar en familia', abrirMesa, { clase: 'normal verde abrir-mesa', etiqueta: 'Jugar en familia' });

  const prueba = await seccionModoPrueba({ recargar, irDormir });
  // La primera vez de ella: ¿ha empezado ya la partida real? ¿vio la introducción? En modo prueba, se puede ver tal cual la vería.
  const real = await estadoPartidaReal();
  const estadoIntro = el('p.ayuda');
  const botonReactivar = boton('🔁 Que la vea otra vez al empezar', async () => {
    await reactivarSaludoReal();
    Object.assign(real, { saludoHecho: false });
    pintarEstadoIntro();
  }, { clase: 'normal' });
  function pintarEstadoIntro() {
    estadoIntro.textContent = real.saludoHecho
      ? `✅ En la partida real de ella la introducción YA está hecha: al pulsar Empezar irá directa al mapa. Ejercicios jugados en la partida real: ${real.ejercicios}.`
        + (real.ejercicios === 0 ? ' (Ninguno: si fue sin querer, puedes reactivarla.)' : '')
      : `⏳ En la partida real de ella la introducción NO se ha visto todavía: la verá la primera vez que pulse Empezar. Ejercicios jugados en la partida real: ${real.ejercicios}.`;
    botonReactivar.hidden = !real.saludoHecho;
  }
  pintarEstadoIntro();
  const primeraVez = el('section.tarjeta.primera-vez',
    el('h2', {}, '👧 La primera vez de ella'),
    estadoIntro,
    enPrueba() ? el('p.ayuda', {}, 'Aquí puedes ver la introducción (el saludo y la explicación de la tienda) tal como la verá ella. No cambia nada de su partida.') : null,
    enPrueba() && verIntroduccion ? boton('👀 Ver la introducción', () => verIntroduccion(), { clase: 'normal verde', etiqueta: 'Ver la introducción' }) : null,
    botonReactivar);

  const cred = creditosIlustraciones();
  const creditos = cred.length
    ? el('details.tarjeta', el('summary', el('h2', {}, 'Créditos de las ilustraciones')),
        el('p.ayuda', {}, 'Los dibujos que sustituyen a los emojis son de colecciones libres y están dentro de la app (no se descargan de internet).'),
        el('ul', {}, ...cred.map((c) => el('li', {}, `${c.nombre} · ${c.autor} · licencia ${c.licencia} · ${c.cuantos} dibujos`))))
    : null;

  const preparadas = asignaturas.filter((a) => !esActiva(a));
  const pendientes = preparadas.length
    ? el('section.tarjeta', el('h2', {}, 'Asignaturas preparadas (aún ocultas)'),
        el('p.ayuda', {}, preparadas.map((a) => a.titulo).join(' · ')))
    : null;

  // --- Pestañas: así no hay que recorrer una pantalla larguísima. Lo urgente (modo prueba activo, aviso de copia y
  // Jugar en familia) queda siempre arriba. Se recuerda la última pestaña mientras la app esté abierta.
  const PESTANAS = [
    ['progreso', '📊 Progreso', [semana, progreso]],
    ['tiempo', '⏰ Tiempo', [tiempo]],
    ['sonido', '🔊 Sonido y voz', [musicaUI, vozUI, vocesCuentoUI, soplarUI, detalles]],
    ['imagenes', '🖼️ Imágenes y temas', [imagenes, temasUI]],
    ['copias', '💾 Copias', [copia, seccionDescargas()]],
    ['ajustes', '⚙️ Ajustes', [seccionVersion(), primeraVez, ajustesUI, enPrueba() ? null : prueba, creditos, pendientes]],
  ];
  let elegida = PESTANAS[0][0];
  try { elegida = sessionStorage.getItem('familia-pestana') || elegida; } catch { /* sin almacenamiento: la primera */ }
  if (!PESTANAS.some(([id]) => id === elegida)) elegida = PESTANAS[0][0];
  const paneles = PESTANAS.map(([id, , secciones]) => el('div.panel-familia', { 'data-panel': id, hidden: id !== elegida }, ...secciones.filter(Boolean)));
  const botonesPestana = PESTANAS.map(([id, texto]) => {
    const b = boton(texto, () => mostrar(id), { clase: 'normal pestana-familia', etiqueta: texto.replace(/^\S+\s/, '') });
    b.dataset.pestana = id;
    b.setAttribute('role', 'tab');
    return b;
  });
  function mostrar(id) {
    elegida = id;
    try { sessionStorage.setItem('familia-pestana', id); } catch { /* da igual */ }
    paneles.forEach((pn) => { pn.hidden = pn.dataset.panel !== id; });
    botonesPestana.forEach((b) => { b.classList.toggle('elegida', b.dataset.pestana === id); b.setAttribute('aria-selected', String(b.dataset.pestana === id)); });
    cuerpo.scrollTop = 0;
  }
  const cuerpo = el('main.familia-cuerpo', enPrueba() ? prueba : null, avisoCopia, ...paneles);

  raiz.replaceChildren(el('div.pantalla.familia',
    el('header.barra', boton('🏠', volver, { clase: 'redondo', etiqueta: 'Inicio' }), el('h1', {}, 'Familia'), mesa),
    el('nav.pestanas-familia', { role: 'tablist' }, botonesPestana),
    cuerpo));
  mostrar(elegida);
}
