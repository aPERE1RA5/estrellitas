// Hundir la flota, pensado para pequeños: un mar con pocos barcos (de 1, 2 o 3 casillas) que se esconden y se buscan.
// Se toca un sitio del mar: «¡Agua!» o «¡Un barco!» (y quien encuentra un barco vuelve a tirar). Gana quien encuentra todos primero.
// Dos maneras: «Duelo» (cada uno esconde sus barcos y busca los del otro; la tablet puede ser uno de los dos) y «Juntos contra la
// tablet» (los dos jugadores son un equipo: esconden una flota y buscan la de la tablet mientras ella busca la suya).
import { el, boton, esperar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { asegurarMiniaturas, urlIcono, IDS_FLOTA } from '../../core/imagenes.js';
import { FLOTAS, casillasDeBarco, flotaAlAzar, disparo, flotaHundida, tiroDeLaTablet } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, pensar, dibujoFicha } from './comun.js';
import { confeti, hayEfectos } from '../efectos.js';

// ------------------------------------------------------------------------------------------------ Dibujos

/** Un barco de `largo` casillas visto desde arriba (proa a la derecha; así gira bien), o de pie si `vertical`. */
export function barcoSvg(largo, vertical = false) {
  const L = largo * 100;
  const color = { 1: ['#ffca28', '#f9a825'], 2: ['#ff9800', '#e65100'], 3: ['#ab47bc', '#6a1b9a'] }[Math.min(largo, 3)];
  const casco = `<path d="M10 20 H${L - 42} Q${L - 4} 50 ${L - 42} 80 H10 Q2 50 10 20Z" fill="${color[0]}" stroke="${color[1]}" stroke-width="5" stroke-linejoin="round"/>`
    + `<path d="M22 32 H${L - 46} Q${L - 20} 50 ${L - 46} 68 H22Z" fill="#fff3e0" opacity="0.85"/>`;
  const ventanas = Array.from({ length: largo }, (_, k) => `<circle cx="${52 + k * 100}" cy="50" r="15" fill="#fff" stroke="#546e7a" stroke-width="4"/><circle cx="${52 + k * 100}" cy="50" r="7" fill="#4fc3f7"/>`).join('');
  const bandera = `<line x1="${L / 2}" y1="50" x2="${L / 2}" y2="14" stroke="#5d4037" stroke-width="4" stroke-linecap="round"/><path d="M${L / 2} 14 l22 8 l-22 8Z" fill="#f06292" stroke="#c2185b" stroke-width="2"/>`;
  const dibujo = `${casco}${ventanas}${largo > 1 ? bandera : ''}`;
  return vertical
    ? `<svg viewBox="0 0 100 ${L}" aria-hidden="true"><g transform="rotate(90) translate(0,-100)">${dibujo}</g></svg>`
    : `<svg viewBox="0 0 ${L} 100" aria-hidden="true">${dibujo}</svg>`;
}

const GOTA = '<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M50 12 C50 12 22 46 22 64 A28 28 0 0 0 78 64 C78 46 50 12 50 12Z" fill="#4fc3f7" stroke="#0288d1" stroke-width="5"/>'
  + '<path d="M38 62 A14 14 0 0 0 50 76" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/></svg>';

/** Lo que se ve en una casilla ya probada: gota (agua) o un barquito (barco encontrado). */
function marca(resultado) {
  if (resultado === 'agua') {
    return urlIcono('flota-agua') ? el('img.marca', { src: urlIcono('flota-agua'), alt: '', draggable: 'false' }) : el('span.marca', { html: GOTA });
  }
  return urlIcono('flota-tocado') ? el('img.marca', { src: urlIcono('flota-tocado'), alt: '', draggable: 'false' })
    : el('span.marca', { html: barcoSvg(1) });
}

/** El dibujo de un barco para un botón: el de la familia, en sus proporciones, o el de la app. */
function dibujoBarco(largo, vertical = false) {
  const url = urlIcono(`flota-barco-${largo}`);
  return url
    ? el(`span.dibujo-barco.de-familia${vertical ? '.vertical' : ''}`, { style: { '--largo': largo } }, el('img', { src: url, alt: '', draggable: 'false' }))
    : el('span.dibujo-barco', { html: barcoSvg(largo, vertical) });
}

/** El barco entero sobre sus casillas (a juego con la rejilla): su dibujo de la familia si lo hay, o el de la app. */
function barcoPuesto(lado, barco, clase = '') {
  const vertical = barco.celdas.length > 1 && barco.celdas[1] - barco.celdas[0] === lado;
  const f = Math.floor(barco.celdas[0] / lado) + 1;
  const c = (barco.celdas[0] % lado) + 1;
  const largo = barco.celdas.length;
  const url = urlIcono(`flota-barco-${Math.min(largo, 3)}`);
  const nodo = el(`div.barco-puesto.de-${largo}${clase}${vertical ? '.vertical' : ''}`, { style: { gridRow: `${f} / span ${vertical ? largo : 1}`, gridColumn: `${c} / span ${vertical ? 1 : largo}` } },
    url ? el('img', { src: url, alt: '', draggable: 'false' }) : el('span.dibujo-barco', { html: barcoSvg(largo, vertical) }));
  nodo.dataset.largo = largo;
  nodo.dataset.celdas = barco.celdas.join('-');
  return nodo;
}

// ------------------------------------------------------------------------------------------------ El mar

/**
 * Un mar de lado × lado casillas. `alTocar(i)` se llama al tocar una casilla (si hay jugada que esperar). `verBarcos`: dibuja
 * los barcos (el propio mar); si no, solo aparecen al encontrarlos enteros.
 */
function crearMar(lado, { barcos = [], verBarcos = false, alTocar, mini = false, etiqueta = 'Mar' }) {
  const casillas = Array.from({ length: lado * lado }, (_, i) => {
    const b = boton('', () => alTocar?.(i), { clase: 'casilla-mar', etiqueta: `${etiqueta}: fila ${Math.floor(i / lado) + 1}, columna ${(i % lado) + 1}` });
    b.dataset.casilla = i;
    if (mini || !alTocar) b.tabIndex = -1;
    return b;
  });
  const capa = el('div.capa-barcos');
  const nodo = el(`div.mar-flota${mini ? '.mini' : ''}`, { style: { '--lado': lado } }, ...casillas, capa);
  nodo.dataset.lado = lado;
  if (verBarcos) barcos.forEach((b) => capa.append(barcoPuesto(lado, b)));
  return {
    nodo,
    casillas,
    /** Anota un disparo ya hecho: gota, barquito o (si se hunde) el barco entero. */
    marcar(i, resultado, barco) {
      const b = casillas[i];
      b.classList.add('probada', resultado === 'agua' ? 'agua' : 'barco');
      b.replaceChildren(marca(resultado));
      b.disabled = true;
      if (resultado === 'hundido' && barco) {
        barco.celdas.forEach((x) => casillas[x].classList.add('hundida'));
        if (!verBarcos) capa.append(barcoPuesto(lado, barco, '.hundido'));
        else capa.querySelectorAll('.barco-puesto').forEach((n) => { if (n.dataset.celdas === barco.celdas.join('-')) n.classList.add('hundido'); });
      }
    },
    quitarBarcos() { capa.replaceChildren(); },
    ponerBarcos(lista) { capa.replaceChildren(...lista.map((x) => barcoPuesto(lado, x))); },
    activa(si) { nodo.classList.toggle('esperando', si); },
  };
}

// ------------------------------------------------------------------------------------------------ Esconder los barcos

/** Pantalla para esconder los barcos: toca un barco de la bandeja y luego un sitio del mar. Devuelve la flota colocada. */
function esconder(zona, { lado, largos, comun, vivo }) {
  return new Promise((resolver) => {
    let barcos = []; // { id, largo, celdas }
    let elegido = 0; // índice (en `largos`) del barco que se va a poner
    let vertical = false;
    const mar = crearMar(lado, { alTocar: (i) => tocar(i), etiqueta: 'Tu mar' });
    mar.activa(true);
    const bandeja = el('div.bandeja-barcos');
    const girar = boton('', () => { vertical = !vertical; sonar('toque'); pintar(); }, { clase: 'normal girar-barco', etiqueta: 'Girar el barco' });
    const azar = boton('🎲', () => { barcos = flotaAlAzar(lado).map((b, id) => ({ ...b, id })); elegido = -1; sonar('toque'); pintar(); }, { clase: 'normal', etiqueta: 'Barcos al azar' });
    const listo = boton('✅', () => {
      if (barcos.length < largos.length) { decir(comun.flotaListo); return; }
      sonar('estrella');
      resolver(barcos.map(({ largo, celdas }) => ({ largo, celdas })));
    }, { clase: 'grande verde listo-flota', etiqueta: 'Ya están escondidos' });

    const ocupadas = (menos = -1) => new Set(barcos.filter((b) => b.id !== menos).flatMap((b) => b.celdas));
    const siguiente = () => largos.findIndex((_, id) => !barcos.some((b) => b.id === id));

    function tocar(i) {
      if (!vivo()) return;
      const encima = barcos.find((b) => b.celdas.includes(i));
      if (encima) { // tocar un barco ya puesto lo recoge, para ponerlo en otro sitio
        elegido = encima.id;
        vertical = encima.celdas.length > 1 && encima.celdas[1] - encima.celdas[0] === lado;
        barcos = barcos.filter((b) => b !== encima);
        sonar('toque');
        pintar();
        return;
      }
      if (elegido < 0 || elegido >= largos.length) return;
      const largo = largos[elegido];
      const sin = ocupadas(elegido);
      let celdas = casillasDeBarco(lado, sin, i, largo, vertical);
      if (!celdas) { // si no cabe así, se prueba girado (y se queda girado)
        celdas = casillasDeBarco(lado, sin, i, largo, !vertical);
        if (celdas) vertical = !vertical;
      }
      if (!celdas) { sonar('casi'); decir(comun.flotaNoCabe); return; }
      barcos = barcos.filter((b) => b.id !== elegido);
      barcos.push({ id: elegido, largo, celdas });
      sonar('toque');
      elegido = siguiente();
      pintar();
    }

    function pintar() {
      mar.ponerBarcos(barcos);
      bandeja.replaceChildren(...largos.map((largo, id) => {
        const puesto = barcos.some((b) => b.id === id);
        const b = boton(dibujoBarco(largo), () => { elegido = id; sonar('toque'); pintar(); },
          { clase: `barco-bandeja${elegido === id ? ' elegido' : ''}${puesto ? ' puesto' : ''}`, etiqueta: `Barco de ${largo} casillas` });
        b.dataset.largo = largo;
        return b;
      }));
      girar.replaceChildren(dibujoBarco(2, vertical));
      girar.dataset.vertical = vertical ? '1' : '0';
      listo.classList.toggle('apagado', barcos.length < largos.length);
      zona.dataset.puestos = barcos.length;
    }
    pintar();
    zona.replaceChildren(el('div.campo-flota.esconder', el('div.mar-marco', mar.nodo), el('div.panel-flota', bandeja, el('div.fila-flota', girar, azar), listo)));
    decir(comun.flotaEsconde);
  });
}

// ------------------------------------------------------------------------------------------------ El juego

export default {
  id: 'flota',
  reglas: [
    "Hay un mar con barcos escondidos. Cada barco ocupa una, dos o tres casillas seguidas.",
    "Por turnos se toca un sitio del mar. Si hay un barco, se ve un barquito: ¡y se tira otra vez! Si no, sale una gota de agua.",
    "Cuando se encuentran todas las casillas de un barco, ¡hundido!",
    "Gana quien encuentre antes todos los barcos del otro. En «Juntos contra la tablet», los dos jugadores forman un equipo.",
  ],
  nombre: 'Hundir la flota',
  icono: '⛵',
  min: 2,
  max: 2,
  maquina: true,
  /** En «juntos» siempre hay una tablet rival: se pregunta cómo juega aunque ninguno de los dos jugadores lo sea. */
  nivelSiempre: (opciones) => opciones.modo === 'equipo',
  opciones: [
    { id: 'modo', icono: '⚔️', valores: [
      { valor: 'duelo', icono: '⚔️', etiqueta: 'Duelo: cada uno con sus barcos' },
      { valor: 'equipo', icono: '🤝', etiqueta: 'Juntos contra la tablet' },
    ] },
    { id: 'tamano', icono: '🐥', titulo: 'Mar', valores: [
      { valor: 4, icono: '🐣', etiqueta: 'Pequeño: 3 barcos' },
      { valor: 5, icono: '🐥', etiqueta: 'Mediano: 4 barcos' },
      { valor: 6, icono: '🦉', etiqueta: 'Grande: 6 barcos' },
    ], defecto: 4 },
  ],

  async jugar(raiz, { jugadores, nivel, opciones, comun, volver, terminar, azar = Math.random }) {
    const lado = [4, 5, 6].includes(Number(opciones.tamano)) ? Number(opciones.tamano) : 4;
    const largos = FLOTAS[lado];
    const equipo = opciones.modo === 'equipo';
    const marcador = crearMarcador(jugadores);
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-flota', marcador, volver });
    zona.dataset.modo = equipo ? 'equipo' : 'duelo';
    await asegurarMiniaturas(IDS_FLOTA);
    if (!vivo()) return;
    const sinTurno = () => marcador.nodo.querySelectorAll('.turno').forEach((x) => x.classList.remove('turno'));

    // 1. Cada lado esconde su flota. lados[k]: { barcos, tiros } (los tiros son los que recibe ese mar).
    const personas = jugadores.filter((j) => !j.maquina).length;
    const lados = [];
    await decir(equipo ? comun.flotaEquipo : comun.flotaDuelo);
    if (equipo) {
      lados[0] = { barcos: await esconder(zona, { lado, largos, comun, vivo }), tiros: new Set() };
      lados[1] = { barcos: flotaAlAzar(lado, azar), tiros: new Set() };
    } else {
      for (let t = 0; t < 2 && vivo(); t++) {
        if (jugadores[t].maquina) { lados[t] = { barcos: flotaAlAzar(lado, azar), tiros: new Set() }; continue; }
        if (personas > 1) { // pasa la tablet: los demás, sin mirar
          marcador.turno(t);
          await new Promise((r) => {
            zona.replaceChildren(el('div.tapa-flota', dibujoFicha(jugadores[t].ficha, 'grande'),
              boton('▶️', () => { sonar('toque'); r(); }, { clase: 'grande verde', etiqueta: 'Esconder mis barcos' })));
            decir(comun.flotaPasa);
          });
        }
        lados[t] = { barcos: await esconder(zona, { lado, largos, comun, vivo }), tiros: new Set() };
      }
    }
    if (!vivo()) return;

    // 2. Los mares: el que se busca (grande) y, en «juntos», el nuestro (pequeño, para ver lo que encuentra la tablet).
    let esperando = null;
    const alTocar = (i) => { const r = esperando; if (r) { esperando = null; r(i); } };
    const mares = lados.map((l, k) => crearMar(lado, equipo
      ? (k === 0 ? { barcos: l.barcos, verBarcos: true, mini: true, etiqueta: 'Nuestro mar' } : { alTocar, etiqueta: 'Mar de la tablet' })
      : { alTocar, etiqueta: `Mar de ${k + 1}` }));
    const ciclo = equipo ? [0, 't', 1, 't'] : [0, 1];
    const hecho = (k, i) => lados[k].tiros.has(i);
    const pintarCampo = (objetivo) => {
      const hijos = [el('div.mar-marco', mares[objetivo].nodo)];
      if (equipo) hijos.push(el('div.mar-lateral', el('span.rotulo-mar', { 'aria-hidden': 'true' }, '⛵'), mares[0].nodo));
      zona.replaceChildren(el('div.campo-flota.buscar', ...hijos));
    };
    await decir(comun.flotaBusca);

    let k = 0;
    let repite = false;
    while (vivo()) {
      const q = ciclo[k % ciclo.length];
      const objetivo = equipo ? (q === 't' ? 0 : 1) : 1 - q;
      const tablet = q === 't' || jugadores[q].maquina;
      zona.dataset.turno = q === 't' ? 'tablet' : String(q);
      pintarCampo(objetivo);
      if (q === 't') sinTurno(); else marcador.turno(q);
      if (!repite) {
        if (q === 't') await decir(comun.mesaTurno.replace('{nombre}', 'la tablet'));
        else await anunciarTurno(marcador, jugadores, q, comun);
      }
      repite = false;
      if (!vivo()) return;

      let i;
      if (tablet) {
        if (q === 't') await esperar(900); else await pensar(marcador, q, 900);
        const tocadas = lados[objetivo].barcos.flatMap((b) => b.celdas.filter((x) => hecho(objetivo, x) && !b.celdas.every((y) => hecho(objetivo, y))));
        i = tiroDeLaTablet(lado, lados[objetivo].tiros, tocadas, nivel, azar);
      } else {
        mares[objetivo].activa(true);
        i = await new Promise((r) => { esperando = r; });
        mares[objetivo].activa(false);
      }
      if (!vivo()) return;

      const { resultado, barco } = disparo(lados[objetivo].barcos, lados[objetivo].tiros, i);
      lados[objetivo].tiros.add(i);
      mares[objetivo].marcar(i, resultado, barco);
      if (resultado === 'agua') {
        sonar('casi');
        await decir(comun.flotaAgua);
      } else {
        sonar('acierto');
        if (resultado === 'hundido' && hayEfectos()) confeti(mares[objetivo].casillas[i], { cantidad: 16 });
        if (flotaHundida(lados[objetivo].barcos, lados[objetivo].tiros)) {
          await decir(comun.flotaHundido);
          await esperar(900);
          if (!vivo()) return;
          if (equipo) terminar(q === 't' ? { ganadores: [], frase: comun.flotaTabletGana } : { ganadores: [0, 1], equipo: true });
          else terminar({ ganadores: [q] });
          return;
        }
        await decir(resultado === 'hundido' ? comun.flotaHundido : comun.flotaTocado);
        repite = true; // quien encuentra un barco, tira otra vez
        await decir(comun.flotaOtra);
        await esperar(300);
        continue;
      }
      await esperar(500);
      k++;
    }
  },
};
