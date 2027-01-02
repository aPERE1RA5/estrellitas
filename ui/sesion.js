// Ejecuta una sesión corta (unas 5 preguntas): barra superior, juego y pantalla final.
import { el, boton, esperar, azar, animar } from './dom.js';
import { cargarEstilos } from './estilos.js';
import { confeti, lluvia, hayEfectos } from './efectos.js';
import { TROFEOS } from '../core/trofeos.js';
import { rellenar } from '../core/frases.js';
import { crearMascota } from './mascota.js';
import { crearVisual } from './visual.js';
import { aplicarFondo } from './fondos.js';
import { asegurarFondos, asegurarPegatinas, urlPremio, urlIcono, asegurarYo, IDS_CUERPO, IDS_CARAS } from '../core/imagenes.js';
import { dibujarAvatar, imagenDeCapa } from './yo.js';
import { juegosDe, juegoPorId, cargarJuegosDe } from '../games/indice.js';
import { decir, callar } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';
import { registrar, mapa, idRegistro } from '../core/progreso.js';
import { dificultadDe, opcionesDeNivel, actualizarNivel, esVictoria, VICTORIAS_PARA_SUBIR } from '../core/dificultad.js';
import { avisarFalloGuardado } from './guardado.js';
import { sumarEstrellas, estrellas, alCambiarEstrellas, avatarGuardado } from '../core/tienda.js';

/**
 * plan: [{ asignatura, item }] (los de una misma asignatura, seguidos)
 * Devuelve { resultados, ganadas, completa }
 */
export async function ejecutarSesion(raiz, { plan, juegoId, comun, alSalir, presentacion }) {
  // Los juegos y sus estilos se descargan al usarlos (no están en el arranque).
  await Promise.all([cargarJuegosDe(plan.map((p) => p.asignatura)), cargarEstilos('juegos'),
    plan.some((p) => /^cuerpo-/.test(p.asignatura.id)) ? cargarEstilos('cuerpo') : null, // los dibujos del cuerpo y las caritas, solo si hacen falta
    plan.some((p) => /^cuerpo-/.test(p.asignatura.id)) ? asegurarYo([...IDS_CUERPO.map((f) => `cuerpo-${f}`), ...IDS_CARAS.map((c) => `cara-${c}`)]) : null]);
  const temas = new Set(plan.map((p) => p.asignatura.id));
  const fondo = temas.size === 1 ? [...temas][0] : 'repaso';
  await asegurarFondos([fondo]);
  aplicarFondo(fondo); // repaso mezclado: su propio fondo
  const control = new AbortController();
  const senal = control.signal;

  const puntos = plan.map(() => el('span.punto'));
  const contador = el('span.contador-estrellas', {}, '⭐ ', el('b', {}, String(await estrellas())));
  const quitarOyente = alCambiarEstrellas((n) => {
    contador.querySelector('b').textContent = n;
    animar(contador, 'salta');
  });
  // Su personaje, en la barra, celebra con ella y se anima si falla (nunca se enfada).
  const avatar = await avatarGuardado();
  const companero = el('span.avatar-companero', { html: dibujarAvatar(avatar, { recorte: 'cabeza' }) });
  // Su mascota la espera al lado y salta con ella cuando acierta (si falla, no hace nada: solo está).
  const deMascota = imagenDeCapa('mascota', avatar.mascota);
  const mascota = deMascota ? el('img.mascota-companera', { src: deMascota, alt: '', draggable: 'false' }) : null;
  const reaccionar = (tipo) => { animar(companero, tipo === 'bien' ? 'salta' : 'ladea'); if (mascota && tipo === 'bien') animar(mascota, 'brinca'); };
  const sonarYReaccionar = (nombre) => {
    sonar(nombre);
    if (nombre === 'acierto') reaccionar('bien');
    else if (nombre === 'casi') reaccionar('casi');
  };
  const celebrar = (origen, opciones) => {
    confeti(origen, opciones);
    reaccionar('bien');
  };
  const salir = boton('🏠', () => {
    control.abort();
    callar();
    alSalir();
  }, { clase: 'redondo', etiqueta: 'Inicio' });

  // Nivel del juego y cuánto falta para el siguiente (se gana el nivel con VICTORIAS_PARA_SUBIR sesiones ganadas).
  const nivelSesion = el('div.nivel-sesion', { hidden: true });
  const pintarNivel = (dif) => {
    const repasando = dif.elegido < dif.desbloqueado || dif.elegido >= dif.maximo; // nivel ya superado (o el último): barra llena
    const llenas = repasando ? VICTORIAS_PARA_SUBIR : Math.min(VICTORIAS_PARA_SUBIR, dif.ganadas?.[dif.elegido] || 0);
    nivelSesion.hidden = false;
    nivelSesion.dataset.nivel = dif.elegido;
    nivelSesion.dataset.llenas = llenas;
    nivelSesion.replaceChildren(el('b', {}, `Nivel ${dif.elegido}`),
      el('span.barra-nivel', { 'aria-hidden': 'true' }, ...Array.from({ length: VICTORIAS_PARA_SUBIR }, (_, k) => el('i', { class: k < llenas ? 'llena' : '' }))));
  };

  const zona = el('main.zona-juego');
  raiz.replaceChildren(el('div.pantalla.sesion',
    el('header.barra', salir, nivelSesion, el('div.puntos', puntos), el('div.derecha', el('span.equipo', companero, mascota), contador)),
    zona));

  const resultados = [];
  let ganadas = 0;
  let victoria = false; // ¿ganó la sesión (en el último grupo jugado) sin pedir pistas?
  let nivel = null; // nivel del juego jugado (último grupo): { asignatura, juegoId, antes, despues }
  puntos[0]?.classList.add('actual');

  let asignaturaActual = plan[0]?.asignatura;
  const alResultado = (r) => {
    if (r.omitido) return; // no se ha llegado a preguntar
    const i = resultados.length;
    resultados.push(r);
    puntos[i]?.classList.remove('actual');
    puntos[i]?.classList.add(r.acierto ? 'estrella' : 'hecho');
    puntos[i + 1]?.classList.add('actual');
    // El resultado dice de qué ítem es: así un juego puede resolverlos en cualquier orden (memoria).
    if (!r.neutro) {
      registrar({ asignatura: asignaturaActual.id, item: r.item || plan[i]?.item.id, acierto: r.acierto, confusiones: r.confusiones })
        .catch((e) => { console.error('No se pudo guardar el progreso', e); avisarFalloGuardado(); });
    }
    if (r.acierto) {
      ganadas++;
      sumarEstrellas(1).catch((e) => { console.error('No se pudieron guardar las estrellas', e); avisarFalloGuardado(); });
      sonar('estrella');
      estrellaVoladora(zona, contador);
    }
  };

  try {
    const regs = await mapa();
    if (presentacion?.texto) await decir(presentacion.texto, { idioma: presentacion.idioma });
    // Jugar por grupos de la misma asignatura.
    let i = 0;
    while (i < plan.length && !senal.aborted) {
      const asignatura = plan[i].asignatura;
      asignaturaActual = asignatura;
      let j = i;
      while (j < plan.length && plan[j].asignatura === asignatura) j++;
      let itemsGrupo = plan.slice(i, j).map((p) => p.item);
      let conPista = false; // si pidió una pista (💡) en este grupo, no cuenta como victoria para subir de nivel
      // Si no se ha elegido juego (repaso mezclado), uno al azar de los que sirven para estos ítems.
      const admite = (jg, items) => !jg.admiteItems || jg.admiteItems(asignatura, items);
      const sirven = juegosDe(asignatura).filter((jg) => admite(jg, itemsGrupo));
      let juego = (juegoId && juegoPorId(juegoId)) || azar(sirven);
      if (!juego) {
        // Ítems de varios tipos (p. ej. series y rutas en «Lógica»): se juega primero con el juego que sirve
        // para el primero y todos los que le siguen de su mismo tipo; los demás vienen en la vuelta siguiente.
        juego = azar(juegosDe(asignatura).filter((jg) => admite(jg, [itemsGrupo[0]])));
        if (juego) {
          let n = 1;
          while (n < itemsGrupo.length && admite(juego, [itemsGrupo[n]])) n++;
          itemsGrupo = itemsGrupo.slice(0, n);
          j = i + n;
        }
      }
      if (!juego) { // no debería pasar (planRepaso solo elige lo que se puede preguntar): se salta esa pregunta y se sigue con las demás
        i++;
        continue;
      }
      // Lo que suele confundir cada ítem, de más a menos veces (solo lectura para el juego).
      const confusionesDe = (itemId) => {
        const reg = regs.get(idRegistro(asignatura.id, itemId));
        return Object.entries(reg?.confusiones || {}).sort((a, b) => b[1] - a[1]).map(([id]) => id);
      };
      const difJuego = await dificultadDe(asignatura.id, juego.id);
      pintarNivel(difJuego);
      let resultadosGrupo = [];
      try {
        resultadosGrupo = (await juego.jugar({
          contenedor: zona,
          asignatura,
          items: itemsGrupo,
          comun,
          decir,
          callar,
          sonar: sonarYReaccionar,
          celebrar, // celebrar(elemento, { cantidad }): confeti desde ese elemento
          marcarPista: () => { conPista = true; }, // los juegos la llaman cuando se pide una pista a demanda (💡)
          senal,
          alResultado,
          opciones: opcionesDeNivel(difJuego.elegido, !!asignatura.suave),
          confusionesDe,
          elegido: !!juegoId, // ha elegido ella el juego (false: repaso mezclado, con pocas preguntas de cada cosa)
        })) || [];
      } catch (e) {
        // Un fallo dentro de un juego nunca debe dejarla en una pantalla parada: se apunta y la sesión sigue.
        if (!senal.aborted) setTimeout(() => { throw e; });
      }
      if (!senal.aborted) {
        // Hay niveles con menos de 3 cosas que preguntar: ahí basta con las que tenga (en el repaso mezclado, no).
        const minimo = juegoId ? Math.min(3, plan.length) : 3;
        victoria = !conPista && esVictoria(resultadosGrupo, minimo);
        const r = await actualizarNivel(asignatura.id, resultadosGrupo, { conPista, juego: juego.id, minimo });
        nivel = { asignatura: asignatura.id, juegoId: juego.id, antes: difJuego, despues: r.reg };
        pintarNivel(r.reg);
      }
      i = j;
    }
  } finally {
    quitarOyente();
  }
  // Termina siempre bien: con las preguntas que se hayan podido hacer (si no ha salido ella con 🏠).
  if (!senal.aborted) puntos.slice(resultados.length).forEach((p) => p.remove());
  return { resultados, ganadas, victoria, nivel, completa: !senal.aborted };
}

function estrellaVoladora(zona, destino) {
  const estrella = el('div.estrella-vuela', {}, '⭐');
  const z = zona.getBoundingClientRect();
  const d = destino.getBoundingClientRect();
  estrella.style.left = `${z.left + z.width / 2}px`;
  estrella.style.top = `${z.top + z.height / 2}px`;
  estrella.style.setProperty('--dx', `${d.left + d.width / 2 - (z.left + z.width / 2)}px`);
  estrella.style.setProperty('--dy', `${d.top + d.height / 2 - (z.top + z.height / 2)}px`);
  document.body.append(estrella);
  estrella.addEventListener('animationend', () => estrella.remove());
  setTimeout(() => estrella.remove(), 2000);
}

/**
 * Celebración especial al ganar un trofeo de una asignatura (🏅 todos los niveles, 🏆 todo dominado): por encima del final,
 * con el trofeo grande y el icono de la asignatura, confeti y voz. Se cierra con ✅ (o sola al acabar de hablar si no la toca).
 * trofeos: [{ tipo: 'medalla' | 'copa', titulo, icono, color }]. Devuelve una promesa que se cumple al cerrarse.
 */
export function celebrarTrofeos(trofeos, comun, { abrirAlbum } = {}) {
  return new Promise((cerrado) => {
    let k = 0;
    const capa = el('div.celebracion-trofeo', { role: 'dialog', 'aria-label': 'Trofeo nuevo' });
    document.body.append(capa);
    const siguiente = async () => {
      if (k >= trofeos.length) { capa.remove(); cerrado(); return; }
      const t = trofeos[k++];
      const info = TROFEOS[t.tipo];
      const trofeo = el(`div.trofeo-grande.${t.tipo}`, { style: { '--color': t.color || '#ffc928' }, 'data-trofeo': t.tipo },
        el('span.rayos', { 'aria-hidden': 'true' }),
        el('span.trofeo-icono', {}, urlPremio(`trofeo-${t.tipo}`) ? el('img.prem-img', { src: urlPremio(`trofeo-${t.tipo}`), alt: '' }) : info.icono),
        el('span.trofeo-asignatura', {}, crearVisual(t.icono || { tipo: 'emoji', valor: '⭐' })));
      capa.replaceChildren(el('div.trofeo-caja',
        trofeo,
        el('div.mascota-trofeo', crearMascota({ estado: 'celebra', tam: 'clamp(90px, 18vmin, 170px)' })),
        el('div.acciones',
          abrirAlbum ? boton('📖', () => { capa.remove(); cerrado(); abrirAlbum('trofeos'); }, { clase: 'grande', etiqueta: 'Ver mis trofeos' }) : null,
          boton('✅', siguiente, { clase: 'grande verde latiendo', etiqueta: 'Seguir' }))));
      sonar('fin');
      if (hayEfectos()) { confeti(trofeo, { cantidad: 40 }); lluvia({ cantidad: 30, emojis: [info.icono, '⭐', '✨', '🌟'] }); }
      await decir(rellenar(comun[info.frase] || '', { asignatura: t.titulo }));
      if (capa.isConnected) decir(comun.trofeoSeguir);
    };
    siguiente();
  });
}

/** Pantalla de final de sesión: celebra lo conseguido. */
export async function pantallaFin(raiz, { ganadas, avatarSVG, favorito, personajeNuevo = false, premio, pegatinas = [], progreso, siguiente, comun, otraVez, inicio, abrirAlbum, trofeos = [] }) {
  await Promise.all([asegurarFondos(['fin']), asegurarPegatinas(pegatinas.map((x) => x.id))]);
  aplicarFondo('fin');
  const estrellasGanadas = el('div.ganadas');
  // Premio al que se acerca: se ve puesto en el personaje, con una fila de estrellas
  // (llenas = las que tiene). Si ya le alcanza, aparece el regalo 🎁 para canjearlo.
  const bloquePremio = premio && el(`div.premio${premio.puedeCanjear ? '.listo' : ''}`,
    el('span.avatar-mini.premio-vista', { html: premio.svg }),
    // Un premio barato se cuenta en estrellas; uno caro (decenas) sería un muro de estrellas: se muestra como barra que se llena.
    premio.precio <= 12
      ? el('div.progreso-premio', { 'aria-hidden': 'true' },
        ...Array.from({ length: premio.precio }, (_, i) => el('span', {}, i < premio.saldo ? '⭐' : '☆')))
      : el('div.progreso-premio.barra', { 'aria-hidden': 'true' },
        el('i', { style: { width: `${Math.min(100, Math.round(100 * premio.saldo / premio.precio))}%` } }),
        el('span', {}, '⭐')),
    premio.puedeCanjear
      ? boton(urlPremio('regalo-cerrado') ? el('img.prem-img', { src: urlPremio('regalo-cerrado'), alt: '' }) : '🎁', premio.canjear, { clase: 'grande verde latiendo', etiqueta: 'Canjear premio' })
      : null);
  raiz.replaceChildren(el('div.pantalla.fin',
    el('div.fin-premio',
      el('div.avatar-grande.baila', { html: avatarSVG }),
      // El personaje que acaba de ganar (o, si ya los tiene todos, uno de los suyos), junto al avatar.
      favorito ? el(`div.favorito-premio.salta${personajeNuevo ? '.nuevo' : ''}`, el('img', { src: favorito, alt: '' })) : null,
      el('div.mascota-fin', crearMascota({ estado: 'celebra', tam: 'clamp(110px, 22vmin, 220px)' }))),
    estrellasGanadas,
    // Pegatinas nuevas para el álbum (por dominar temas o por practicar): al tocarlas se abre el álbum.
    pegatinas.length ? el('div.pegatinas-nuevas',
      ...pegatinas.map((x, i) => {
        const b = boton(urlIcono(`peg-${x.id}`) ? el('img.prem-img', { src: urlIcono(`peg-${x.id}`), alt: '' }) : x.emoji, () => abrirAlbum?.(x.pagina), { clase: 'pegatina-nueva', etiqueta: `Pegatina nueva: ${x.nombre}` });
        b.style.setProperty('--i', i);
        return b;
      })) : null,
    bloquePremio,
    // Progreso de la asignatura: nivel (con aviso si sube), estrellitas de lo dominado y qué falta para el siguiente nivel.
    progreso ? el(`div.progreso-fin${progreso.sube ? '.sube' : ''}`,
      el('span.isla-fin', progreso.icono),
      el('div.nivel-fin', { 'aria-hidden': 'true' },
        el('b', {}, `Nivel ${progreso.nivel}`),
        el('span.pasos-nivel', ...Array.from({ length: progreso.maximo || 3 }, (_, k) => el(`span${k + 1 <= progreso.nivel ? '.activo' : ''}`, {}, '●'))),
        progreso.sube ? el('em', {}, `¡Nivel ${progreso.nuevo} desbloqueado!`) : null),
      el('div.estrellas-lugar.grande', { 'aria-hidden': 'true' }, ...Array.from({ length: 5 }, (_, k) => el(`span${k < Math.round(progreso.porcentaje / 20) ? '.encendida' : ''}`, {}, '⭐')))) : null,
    el('div.acciones',
      siguiente ? boton(siguiente.nivel ? ['➡️', el('b.num-nivel', {}, String(siguiente.nivel))] : '➡️', siguiente.alPulsar, { clase: 'grande verde', etiqueta: siguiente.nivel ? `Siguiente nivel: ${siguiente.nivel}` : `Siguiente juego: ${siguiente.nombre}` }) : null,
      otraVez ? boton('🔁', otraVez, { clase: siguiente ? 'grande' : 'grande verde', etiqueta: 'Otra vez' }) : null,
      boton('🏠', inicio, { clase: 'grande', etiqueta: 'Inicio' }))));
  // Un trofeo nuevo (asignatura entera ganada o dominada) se celebra antes que nada, por encima del final.
  const trofeoCerrado = trofeos.length ? celebrarTrofeos(trofeos, comun, { abrirAlbum }) : null;
  if (!trofeoCerrado) {
    sonar('fin');
    confeti(raiz.querySelector('.avatar-grande'), { cantidad: 26 });
    lluvia();
  }
  (async () => {
    if (trofeoCerrado) await trofeoCerrado;
    if (!raiz.querySelector('.pantalla.fin')) return; // se fue al álbum desde el trofeo
    await decir(azar(comun.fin));
    if (pegatinas.length) {
      await decir(azar(comun.pegatinaNueva));
      for (const x of pegatinas) await decir(x.nombre);
    }
    if (personajeNuevo) await decir(comun.personajeNuevo);
    if (progreso?.sube) await decir(comun.nivelSube);
    if (premio?.puedeCanjear) await decir(comun.canjear);
  })();
  for (let i = 0; i < ganadas; i++) {
    await esperar(220);
    estrellasGanadas.append(el('span.estrella-fin', {}, '⭐'));
    sonar('toque');
  }
  if (!ganadas) estrellasGanadas.append(el('span.estrella-fin', {}, '😊'));
}
