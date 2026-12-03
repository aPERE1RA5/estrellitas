// Adivina quién: la tablet (o una persona, en secreto) elige un personaje. Por turnos, cada jugador toca una pregunta
// (¿lleva gafas?, ¿tiene el pelo rubio?…); la app contesta y TUMBA a los que no encajan, explicándolo: así se ve
// cómo cada respuesta descarta personajes (razonar por descarte). En su turno, también se puede tocar a un personaje
// para adivinar. La tablet, si juega, pregunta lo que mejor parte el grupo (nivel «lista») o cualquier cosa útil.
import { el, boton, esperar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { dibujarAvatar } from '../../core/avatar.js';
import { PERSONAJES_ADIVINA, PREGUNTAS_ADIVINA, filtrarAdivina, mejorPregunta, siguienteTurno } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, pensar } from './comun.js';
import { confeti } from '../efectos.js';

const COLOR_PELO = { rubio: '#e8c068', castano: '#6b4226', negro: '#2b2222', pelirrojo: '#c8572b' };

/** El avatar de la app con los rasgos del personaje. */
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
    "Cada jugador (o la tablet) piensa en un personaje secreto de los 12 que hay.",
    "Por turnos se hace una pregunta, por ejemplo «¿lleva gafas?». La respuesta es ✅ sí o ➖ no.",
    "Los personajes que no encajan se tumban.",
    "Cuando se sabe quién es, se toca ese personaje. Si se acierta, ¡todos celebran!",
  ],
  nombre: 'Adivina quién',
  icono: '🕵️',
  min: 1,
  max: 4,
  maquina: true,
  opciones: [
    { id: 'secreto', icono: '🤫', valores: [
      { valor: 'tablet', icono: '🤖', etiqueta: 'La tablet elige el personaje secreto' },
      { valor: 'persona', icono: '🙈', etiqueta: 'Una persona elige el personaje secreto' },
    ] },
  ],

  async jugar(raiz, { jugadores, nivel, opciones, comun, volver, terminar, azar = Math.random }) {
    const marcador = crearMarcador(jugadores);
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-adivina', marcador, volver });
    let esperando = null;
    const cartas = PERSONAJES_ADIVINA.map((p) => {
      const b = el('button.personaje-adivina', { type: 'button', 'aria-label': 'Personaje', html: dibujarAvatar(avatarDe(p)) });
      b.dataset.personaje = p.id;
      b.addEventListener('click', () => esperando?.({ tipo: 'personaje', p }));
      return { p, b };
    });
    const rejilla = el('div.rejilla-adivina', ...cartas.map((c) => c.b));

    // 1. El secreto.
    let secreto;
    if (opciones.secreto === 'persona') {
      const tapa = el('div.tapa-secreto', el('span.icono-tapa', '🙈'),
        boton('👀', () => { tapa.remove(); sonar('toque'); }, { clase: 'grande verde', etiqueta: 'Ver los personajes para elegir' }));
      zona.replaceChildren(el('div.elegir-secreto', rejilla, tapa));
      decir(comun.adivinaPersona);
      secreto = await new Promise((r) => { esperando = (x) => x.tipo === 'personaje' && r(x.p); });
      esperando = null;
      sonar('estrella');
      if (!vivo()) return;
    } else {
      secreto = PERSONAJES_ADIVINA[Math.floor(azar() * PERSONAJES_ADIVINA.length)];
    }
    zona.dataset.secreto = secreto.id; // lo usa la prueba automática

    // 2. El tablero: personajes y preguntas.
    const hechas = [];
    const botones = new Map(PREGUNTAS_ADIVINA.map((q) => {
      const b = boton([iconoPregunta(q), el('span.respuesta')], () => esperando?.({ tipo: 'pregunta', q }), { clase: 'pregunta-adivina', etiqueta: q.pregunta });
      b.dataset.pregunta = q.id;
      return [q.id, b];
    }));
    zona.replaceChildren(rejilla, el('div.preguntas-adivina', ...botones.values()));
    const enPie = () => cartas.filter((c) => !c.b.classList.contains('tumbado'));
    let explicadas = 0;

    await decir(opciones.secreto === 'persona' ? comun.adivinaPregunta : comun.adivinaIntro);
    let turno = 0;
    let repite = false;
    while (vivo()) {
      if (!repite) await anunciarTurno(marcador, jugadores, turno, comun);
      repite = false;
      let accion;
      if (jugadores[turno].maquina) {
        await pensar(marcador, turno, 1000);
        const quedan = enPie().map((c) => c.p);
        const q = quedan.length > 1 ? mejorPregunta(quedan, hechas, nivel, azar) : null;
        accion = q ? { tipo: 'pregunta', q } : { tipo: 'personaje', p: quedan[Math.floor(azar() * quedan.length)] };
      } else {
        zona.classList.add('esperando');
        accion = await new Promise((r) => {
          esperando = (x) => {
            if (x.tipo === 'pregunta' && hechas.includes(x.q.id)) return;
            if (x.tipo === 'personaje' && cartas.find((c) => c.p === x.p).b.classList.contains('tumbado')) return;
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
        carta.b.classList.add('tumbado');
        sonar('casi');
        await decir(comun.adivinaNoEs);
      } else {
        const { q } = accion;
        const si = !!q.cumple(secreto);
        hechas.push(q.id);
        const b = botones.get(q.id);
        b.classList.add('hecha', si ? 'si' : 'no');
        b.querySelector('.respuesta').textContent = si ? '✅' : '➖';
        b.classList.add('preguntando');
        await decir(q.pregunta);
        await decir(si ? q.si : q.no);
        b.classList.remove('preguntando');
        const fuera = cartas.filter((c) => !c.b.classList.contains('tumbado') && !filtrarAdivina([c.p], q, si).length);
        if (fuera.length) {
          if (explicadas++ < 2) decir(comun.adivinaTumbar);
          for (const c of fuera) {
            c.b.classList.add('tumbado');
            sonar('toque');
            await esperar(180);
          }
        }
        if (enPie().length === 1) {
          await decir(comun.adivinaUno);
          repite = true; // quien lo ha descubierto, lo adivina
          continue;
        }
      }
      await esperar(500);
      turno = siguienteTurno(turno, jugadores.length);
    }
  },
};
