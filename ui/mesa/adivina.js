// Adivina quién: la tablet (o una persona, en secreto) elige un personaje. Por turnos, cada jugador toca una pregunta
// (¿lleva gafas?, ¿tiene el pelo rubio?…); la app contesta y TUMBA a los que no encajan, explicándolo: así se ve
// cómo cada respuesta descarta personajes (razonar por descarte). En su turno, también se puede tocar a un personaje
// para adivinar. La tablet, si juega, pregunta lo que mejor parte el grupo (nivel «lista») o cualquier cosa útil.
import { el, boton, esperar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { asegurarMiniaturas, urlIcono, IDS_ADIVINA } from '../../core/imagenes.js';
import { dibujarPersonaje } from './personajes.js';
import { personajesAdivina, PREGUNTAS_ADIVINA, filtrarAdivina, mejorPregunta, siguienteTurno } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, pensar } from './comun.js';
import { confeti } from '../efectos.js';

const COLOR_PELO = { rubio: '#e8c068', castano: '#6b4226', negro: '#2b2222', pelirrojo: '#c8572b' };

/** Los rasgos del personaje, en el formato de ./personajes.js. */
export const avatarDe = (p) => ({
  piel: p.piel, peloEstilo: p.largo ? 'pelo-largo' : 'pelo-corto', peloColor: `color-${p.pelo}`, ropa: p.ropa, complemento: `comp-${p.comp}`,
});

/** Icono de cada pregunta: un emoji o una cabecita con el pelo de ese color. */
function iconoPregunta(q) {
  // Gafas y sombrero, dibujados igual que en los personajes (para que se reconozcan).
  const propios = {
    gafas: '<svg viewBox="60 70 80 44"><g stroke="#333" stroke-width="4" fill="rgba(160,200,255,0.35)"><circle cx="84" cy="92" r="14"/><circle cx="116" cy="92" r="14"/></g><line x1="98" y1="91" x2="102" y2="91" stroke="#333" stroke-width="4"/></svg>',
    sombrero: '<svg viewBox="36 4 128 58"><rect x="66" y="10" width="68" height="38" rx="10" fill="#8d6e63"/><rect x="66" y="34" width="68" height="8" fill="#ffca28"/><ellipse cx="100" cy="48" rx="60" ry="10" fill="#795548"/></svg>',
  }[q.id];
  if (propios) return el('span.icono-pregunta', { html: propios });
  const PIEL = { 'piel-clara': '#ffe0c7', 'piel-media': '#d9a37a', 'piel-oscura': '#7d4e31' };
  if (PIEL[q.id]) return el('span.icono-pregunta', { html: `<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="${PIEL[q.id]}" stroke="#0002" stroke-width="3"/><circle cx="36" cy="44" r="5" fill="#333"/><circle cx="64" cy="44" r="5" fill="#333"/><path d="M34 62 Q50 76 66 62" stroke="#333" stroke-width="5" fill="none" stroke-linecap="round"/></svg>` });
  if (q.id === 'nina') {
    return el('span.icono-pregunta', { html: '<svg viewBox="0 0 100 100"><path d="M14 98 Q18 72 50 72 Q82 72 86 98Z" fill="#f06292"/><circle cx="50" cy="46" r="26" fill="#f5c9a3"/><path d="M22 50 Q18 14 50 14 Q82 14 78 50 Q66 28 50 30 Q34 28 22 50Z" fill="#e8c068"/><circle cx="20" cy="54" r="9" fill="#e8c068"/><circle cx="80" cy="54" r="9" fill="#e8c068"/><path d="M62 16 L82 6 L82 28Z M62 16 L42 6 L42 28Z" fill="#ec407a"/><circle cx="62" cy="16" r="6" fill="#d81b60"/><circle cx="41" cy="52" r="3.5" fill="#333"/><circle cx="59" cy="52" r="3.5" fill="#333"/><path d="M42 62 Q50 69 58 62" stroke="#333" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>' });
  }
  const emoji = { corona: '👑', lazo: '🎀' }[q.id];
  if (emoji) return el('span.icono-pregunta', emoji);
  if (q.id === 'largo') {
    return el('span.icono-pregunta', { html: '<svg viewBox="0 0 100 100"><path d="M20 55 Q18 12 50 12 Q82 12 80 55 L84 95 L16 95 Z" fill="#8d6e63"/><circle cx="50" cy="52" r="24" fill="#f5c9a3"/><path d="M26 46 Q30 24 50 24 Q70 24 74 46 Q60 34 50 36 Q40 34 26 46Z" fill="#8d6e63"/></svg>' });
  }
  return el('span.icono-pregunta', { html: `<svg viewBox="0 0 100 100"><circle cx="50" cy="56" r="26" fill="#f5c9a3"/><path d="M22 54 Q20 18 50 18 Q80 18 78 54 Q66 34 50 36 Q34 34 22 54Z" fill="${COLOR_PELO[q.id]}"/></svg>` });
}

export default {
  id: 'adivina',
  reglas: [
    "Hay 12 personajes con 4 preguntas y 24 con 6 u 8. Cada jugador (o la tablet) tiene un personaje secreto que hay que adivinar.",
    "Por turnos se hace una pregunta, por ejemplo «¿lleva gafas?» o «¿tiene la piel clara?». La respuesta es ✅ sí o ➖ no.",
    "Cada jugador tiene pocas preguntas (las estrellas ⭐ que se ven): cuando se acaban, solo se puede adivinar tocando a un personaje.",
    "Los personajes que no encajan se tumban.",
    "En «Duelo», cada uno elige el suyo en secreto y adivina el del siguiente jugador. Si se acierta, ¡todos celebran!",
  ],
  nombre: 'Adivina quién',
  icono: '🕵️',
  min: 1,
  max: 4,
  maquina: true,
  opciones: [
    { id: 'modo', icono: '⚔️', valores: [
      { valor: 'juntos', icono: '👪', etiqueta: 'Todos juntos: un personaje secreto' },
      { valor: 'duelo', icono: '⚔️', etiqueta: 'Duelo: cada uno elige el suyo en secreto' },
    ] },
    { id: 'secreto', icono: '🤫', valores: [
      { valor: 'tablet', icono: '🤖', etiqueta: 'La tablet elige el personaje secreto' },
      { valor: 'persona', icono: '🙈', etiqueta: 'Una persona elige el personaje secreto' },
    ] },
    { id: 'preguntas', icono: '❓', valores: [
      { valor: 6, icono: '6', etiqueta: '6 preguntas para cada uno' },
      { valor: 4, icono: '4', etiqueta: '4 preguntas para cada uno' },
      { valor: 8, icono: '8', etiqueta: '8 preguntas para cada uno' },
    ] },
  ],

  async jugar(raiz, { jugadores, nivel, opciones, comun, volver, terminar, azar = Math.random }) {
    await asegurarMiniaturas(IDS_ADIVINA);
    const n = jugadores.length;
    const duelo = opciones.modo === 'duelo' && n >= 2; // en duelo, cada jugador tiene su secreto y su propio tablero
    const limite = Number(opciones.preguntas) || 6;
    const marcador = crearMarcador(jugadores);
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-adivina', marcador, volver });
    let esperando = null;
    const PERSONAJES = personajesAdivina(limite);
    const cartas = PERSONAJES.map((p) => {
      const b = el('button.personaje-adivina', { type: 'button', 'aria-label': 'Personaje', html: urlIcono(`adivina-${p.id}`) ? '' : dibujarPersonaje(avatarDe(p)) });
      if (urlIcono(`adivina-${p.id}`)) b.append(el('img.adivina-img', { src: urlIcono(`adivina-${p.id}`), alt: '', draggable: 'false' }));
      b.dataset.personaje = p.id;
      b.addEventListener('click', () => esperando?.({ tipo: 'personaje', p }));
      return { p, b };
    });
    const rejilla = el(`div.rejilla-adivina.de-${PERSONAJES.length}`, ...cartas.map((c) => c.b));
    const elegirUnoAlAzar = () => PERSONAJES[Math.floor(azar() * PERSONAJES.length)];

    // Un tablero por jugador (en duelo) o uno para todos: personajes tumbados y preguntas ya hechas.
    const tableros = Array.from({ length: duelo ? n : 1 }, () => ({ tumbados: new Set(), hechas: new Map() }));
    const gastadas = jugadores.map(() => 0); // preguntas que lleva cada uno
    const tableroDe = (t) => tableros[duelo ? t : 0];
    const objetivoDe = (t) => (duelo ? (t + 1) % n : 0); // en duelo, cada uno adivina el secreto del siguiente
    const secretos = [];

    // 1. Los secretos.
    const elegirSecreto = (t) => {
      const tapa = el('div.tapa-secreto', el('span.icono-tapa', '🙈'),
        boton('👀', () => { tapa.remove(); sonar('toque'); }, { clase: 'grande verde', etiqueta: 'Ver los personajes para elegir' }));
      zona.replaceChildren(el('div.elegir-secreto', rejilla, tapa));
      return new Promise((r) => { esperando = (x) => x.tipo === 'personaje' && r(x.p); });
    };
    if (duelo) {
      decir(comun.adivinaDuelo);
      for (let t = 0; t < n && vivo(); t++) {
        if (jugadores[t].maquina) { secretos[t] = elegirUnoAlAzar(); continue; }
        await anunciarTurno(marcador, jugadores, t, comun);
        await decir(comun.adivinaPasa);
        secretos[t] = await elegirSecreto(t);
        esperando = null;
        sonar('estrella');
      }
      if (!vivo()) return;
    } else if (opciones.secreto === 'persona') {
      decir(comun.adivinaPersona);
      secretos[0] = await elegirSecreto(0);
      esperando = null;
      sonar('estrella');
      if (!vivo()) return;
    } else {
      secretos[0] = elegirUnoAlAzar();
    }

    // 2. El tablero: personajes, preguntas y las preguntas que le quedan a quien juega.
    const contador = el('div.contador-preguntas', { 'aria-hidden': 'true' });
    const botones = new Map(PREGUNTAS_ADIVINA.map((q) => {
      const b = boton([iconoPregunta(q), el('span.respuesta')], () => esperando?.({ tipo: 'pregunta', q }), { clase: 'pregunta-adivina', etiqueta: q.pregunta });
      b.dataset.pregunta = q.id;
      return [q.id, b];
    }));
    zona.replaceChildren(rejilla, el('div.lado-adivina', contador, el('div.preguntas-adivina', ...botones.values())));
    const quedan = (t) => limite - gastadas[t];
    /** Muestra el tablero de quien juega (sus tumbados y sus preguntas) y cuántas preguntas le quedan. */
    const pintarTurno = (t) => {
      const tb = tableroDe(t);
      for (const c of cartas) c.b.classList.toggle('tumbado', tb.tumbados.has(c.p.id));
      for (const q of PREGUNTAS_ADIVINA) {
        const b = botones.get(q.id);
        const r = tb.hechas.get(q.id);
        b.classList.toggle('hecha', r !== undefined);
        b.classList.toggle('si', r === true);
        b.classList.toggle('no', r === false);
        b.querySelector('.respuesta').textContent = r === undefined ? '' : r ? '✅' : '➖';
      }
      contador.replaceChildren(...Array.from({ length: limite }, (_, i) => el('span', i < quedan(t) ? '⭐' : '☆')));
      zona.classList.toggle('sin-preguntas', quedan(t) <= 0);
      zona.dataset.secreto = secretos[objetivoDe(t)].id; // lo usa la prueba automática
    };
    const enPie = (t) => cartas.filter((c) => !tableroDe(t).tumbados.has(c.p.id));

    await decir(duelo || opciones.secreto === 'persona' ? comun.adivinaPregunta : comun.adivinaIntro);
    let turno = 0;
    let repite = false;
    let explicadas = 0;
    while (vivo()) {
      pintarTurno(turno);
      if (!repite) await anunciarTurno(marcador, jugadores, turno, comun);
      repite = false;
      const tb = tableroDe(turno);
      const secreto = secretos[objetivoDe(turno)];
      if (quedan(turno) <= 0 && enPie(turno).length > 1) await decir(comun.adivinaSinPreguntas);
      let accion;
      if (jugadores[turno].maquina) {
        await pensar(marcador, turno, 1000);
        const posibles = enPie(turno).map((c) => c.p);
        const q = posibles.length > 1 && quedan(turno) > 0 ? mejorPregunta(posibles, [...tb.hechas.keys()], nivel, azar) : null;
        accion = q ? { tipo: 'pregunta', q } : { tipo: 'personaje', p: posibles[Math.floor(azar() * posibles.length)] };
      } else {
        zona.classList.add('esperando');
        accion = await new Promise((r) => {
          esperando = (x) => {
            if (x.tipo === 'pregunta' && (tb.hechas.has(x.q.id) || quedan(turno) <= 0)) return;
            if (x.tipo === 'personaje' && tb.tumbados.has(x.p.id)) return;
            r(x);
          };
        });
        zona.classList.remove('esperando');
      }
      esperando = null;
      if (!vivo()) return;

      if (accion.tipo === 'personaje') {
        const carta = cartas.find((c) => c.p === accion.p);
        if (accion.p === secreto) {
          carta.b.classList.add('acertado');
          sonar('acierto');
          confeti(carta.b, { cantidad: 22 });
          await decir(comun.adivinaEs);
          await esperar(600);
          if (vivo()) terminar({ ganadores: [turno] });
          return;
        }
        tb.tumbados.add(accion.p.id);
        carta.b.classList.add('tumbado');
        sonar('casi');
        await decir(comun.adivinaNoEs);
      } else {
        const { q } = accion;
        const si = !!q.cumple(secreto);
        tb.hechas.set(q.id, si);
        gastadas[turno]++;
        const b = botones.get(q.id);
        b.classList.add('hecha', si ? 'si' : 'no');
        b.querySelector('.respuesta').textContent = si ? '✅' : '➖';
        b.classList.add('preguntando');
        contador.replaceChildren(...Array.from({ length: limite }, (_, i) => el('span', i < quedan(turno) ? '⭐' : '☆')));
        await decir(q.pregunta);
        await decir(si ? q.si : q.no);
        b.classList.remove('preguntando');
        const fuera = cartas.filter((c) => !tb.tumbados.has(c.p.id) && !filtrarAdivina([c.p], q, si).length);
        if (fuera.length) {
          if (explicadas++ < 2) decir(comun.adivinaTumbar);
          for (const c of fuera) {
            tb.tumbados.add(c.p.id);
            c.b.classList.add('tumbado');
            sonar('toque');
            await esperar(180);
          }
        }
        if (enPie(turno).length === 1) {
          await decir(comun.adivinaUno);
          repite = true; // quien lo ha descubierto, lo adivina
          continue;
        }
      }
      await esperar(500);
      turno = siguienteTurno(turno, n);
    }
  },
};
