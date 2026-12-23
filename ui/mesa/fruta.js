// Atrapa la fruta: del centro caen frutas hacia cada jugador, que las toca para llenar su cesta (una rejilla de diez: se ve cuántas
// lleva y cuántas faltan). El arcoíris vale por dos; con la bota y el calcetín hay que esperar unos segundos sin tocar nada (no se pierde
// ninguna fruta). La que se escapa no pasa nada. Las frutas van más rápido según se llena la cesta.
import { el, esperar, animar } from '../dom.js';
import { sonar } from '../../core/sonidos.js';
import { confeti, hayEfectos } from '../efectos.js';
import { siguienteFruta, jugadorConVentaja, tiempoDe, ritmoFruta, VELOCIDAD_FRUTA, despisteTablet, PAUSA_FRUTA, VALOR_FRUTA, COLUMNAS_FRUTA, reflejoTablet } from '../../core/reflejos.js';
import { pantallaDividida, preparados, alTocar, volar, sacudir } from './dividida.js';
import { asegurarMiniaturas, urlIcono } from '../../core/imagenes.js';

const CALCETIN = `<svg viewBox="0 0 100 100" aria-hidden="true"><path d="M34 10 H64 V52 Q64 60 72 64 L84 70 Q94 78 84 88 Q78 93 66 90 L42 80 Q32 74 34 60Z" fill="#cfe3c0" stroke="#7a9a6a" stroke-width="4" stroke-linejoin="round"/>
  <path d="M34 22 H64 M34 34 H64" stroke="#7a9a6a" stroke-width="6"/><circle cx="50" cy="62" r="5" fill="#9b7b52" opacity=".7"/><circle cx="70" cy="78" r="6" fill="#9b7b52" opacity=".7"/>
  <path d="M10 34 q8 -8 0 -16 M20 40 q8 -8 0 -16" fill="none" stroke="#9ccc65" stroke-width="4" stroke-linecap="round"/></svg>`;

export default {
  id: 'fruta',
  reglas: [
    'Poned la tablet tumbada entre los dos: las frutas caen del centro hacia cada uno.',
    'Toca las frutas de tu mitad para meterlas en tu cesta. El arcoíris vale por dos.',
    'Cuidado con la bota y el calcetín sucio, ¡puaj!: si los tocas, te quedas unos segundos sin poder atrapar nada.',
    'Las frutas caen cada vez más rápido. Antes de empezar se elige la velocidad.',
    'En duelo gana quien llena antes su cesta. Juntos, llenáis la barra del centro entre los dos.',
    'Con ventaja, las frutas de la más pequeña caen más despacio y las del otro jugador, más rápido.',
  ],
  nombre: 'Atrapa la fruta',
  icono: '🍓',
  min: 2,
  max: 2,
  maquina: true,
  opciones: [
    { id: 'velocidad', icono: '⏳', titulo: 'Velocidad', defecto: 'rapida', valores: [{ valor: 'tranquila', icono: '🐢', etiqueta: 'Tranquila' }, { valor: 'rapida', icono: '🐰', etiqueta: 'Rápida' }, { valor: 'veloz', icono: '🚀', etiqueta: 'Muy rápida' }] },
    { id: 'modo', icono: '🎲', valores: [{ valor: 'duelo', icono: '⚔️', etiqueta: 'Duelo' }, { valor: 'juntos', icono: '🤝', etiqueta: 'Juntos' }] },
    { id: 'ventaja', icono: '🐣', titulo: 'Ventaja', valores: [{ valor: 'no', icono: '👪', etiqueta: 'Los dos igual' }, { valor: 'si', icono: '🐣', etiqueta: 'Más fácil para la pequeña' }] },
    { id: 'meta', icono: '🧺', titulo: 'Cesta', valores: [{ valor: 20, icono: '20', etiqueta: '20 frutas' }, { valor: 30, icono: '30', etiqueta: '30 frutas' }] },
  ],

  async jugar(raiz, { jugadores, nivel, opciones, comun, volver, terminar, azar = Math.random }) {
    await asegurarMiniaturas(['fruta-bota', 'fruta-calcetin']);
    const juntos = opciones.modo === 'juntos';
    const { meta } = opciones;
    const { zona, lados, vivo, barra } = pantallaDividida(raiz, { clase: 'juego-fruta', jugadores, volver });
    const ventaja = opciones.ventaja === 'si' ? jugadorConVentaja(jugadores) : -1;
    const lleva = [0, 0];
    const enPausa = [false, false];
    let jugando = false;
    const cestas = lados.map((lado) => {
      const huecos = Array.from({ length: meta }, () => el('span.hueco-cesta'));
      const nodo = el(`div.cesta-fruta.de-${meta}`, ...huecos);
      lado.lateral.append(nodo);
      return { nodo, huecos };
    });
    if (juntos) barra(0);

    function atrapar(i, pieza, cosa) {
      if (!jugando || !pieza.isConnected || pieza.dataset.tocada || enPausa[i]) return;
      pieza.dataset.tocada = 'si';
      const valor = VALOR_FRUTA[cosa.tipo];
      if (!valor) {
        sonar('puaj');
        sacudir(cestas[i].nodo);
        pausar(i, pieza);
        return;
      }
      sonar(cosa.tipo === 'arcoiris' ? 'estrella' : 'pop');
      const primero = cestas[i].huecos[Math.min(lleva[i], meta - 1)];
      volar(pieza, primero, lados[i].girado);
      for (let k = 0; k < valor; k++) {
        const hueco = cestas[i].huecos[lleva[i]++];
        if (!hueco) continue; // juntos, uno puede atrapar más de las que caben en su cesta: cuentan en la barra
        hueco.classList.add('lleno');
        hueco.append(cosa.emoji);
        animar(hueco, 'salta');
      }
      pieza.remove();
      if (juntos) barra((lleva[0] + lleva[1]) / (meta * 2));
      if (juntos ? lleva[0] + lleva[1] >= meta * 2 : lleva[i] >= meta) acabar(i);
    }

    /** Ha tocado una bota o un calcetín: su mitad se para unos segundos y la barra enseña cuánto falta. */
    async function pausar(i, pieza) {
      const ms = tiempoDe(PAUSA_FRUTA, i, ventaja);
      const queda = el('div.queda-pausa');
      const aviso = el('div.pausa-fruta', el('div.cosa-pausa', ...[...pieza.childNodes].map((n) => n.cloneNode(true))), el('div.barra-pausa', queda));
      pieza.remove();
      enPausa[i] = true;
      lados[i].campo.append(aviso);
      lados[i].nodo.classList.add('en-pausa');
      queda.animate([{ scale: '1 1' }, { scale: '0 1' }], { duration: ms, fill: 'forwards' });
      await esperar(ms);
      enPausa[i] = false;
      aviso.remove();
      lados[i].nodo.classList.remove('en-pausa');
      if (jugando && vivo()) sonar('campana');
    }

    async function caer(i) {
      const { campo } = lados[i];
      // Cada columna es una caja de verdad: en la tablet la posición horizontal de cada fruta (`left` en %) no se aplicaba y caían todas por el borde.
      const calles = Array.from({ length: COLUMNAS_FRUTA }, () => el('div.calle-fruta'));
      campo.append(...calles);
      let columna = -1;
      while (jugando && vivo()) {
        const cosa = siguienteFruta(columna, azar);
        const { cae: dura, cada } = ritmoFruta(i, ventaja, juntos ? (lleva[0] + lleva[1]) / (meta * 2) : lleva[i] / meta, azar, opciones.velocidad);
        columna = cosa.columna;
        const pieza = el('button.fruta', { type: 'button', 'aria-label': cosa.tipo });
        const propia = !VALOR_FRUTA[cosa.tipo] && urlIcono(`fruta-${cosa.tipo}`);
        if (propia) pieza.append(el('img', { src: propia, alt: '', draggable: 'false' }));
        else if (cosa.emoji) pieza.append(cosa.emoji);
        else pieza.innerHTML = CALCETIN;
        pieza.dataset.tipo = cosa.tipo;
        alTocar(pieza, () => atrapar(i, pieza, cosa));
        calles[columna].append(pieza);
        const recorrido = Math.max(0, campo.clientHeight - pieza.offsetHeight);
        // Sin animaciones, la fruta aparece quieta en un sitio y se queda el mismo tiempo.
        if (hayEfectos()) pieza.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${recorrido}px)` }], { duration: dura, easing: 'linear', fill: 'forwards' });
        else pieza.style.marginTop = `${Math.round(azar() * recorrido)}px`;
        setTimeout(() => pieza.remove(), dura);
        if (jugadores[i].maquina) {
          const ms = reflejoTablet(nivel, VALOR_FRUTA[cosa.tipo] || (despisteTablet(nivel, azar) ? 1 : 0), azar);
          if (ms != null) setTimeout(() => atrapar(i, pieza, cosa), ms * Math.min(1, VELOCIDAD_FRUTA[opciones.velocidad])); // con prisa, la tablet también se da prisa
        }
        await esperar(cada);
      }
    }

    async function acabar(i) {
      jugando = false;
      zona.classList.add('acabado');
      confeti(cestas[i].nodo, { cantidad: 18, emojis: ['🍎', '🍓', '🍌', '⭐'] });
      await esperar(1000);
      if (vivo()) terminar(juntos ? { equipo: true } : { ganadores: [i] });
    }

    await preparados(comun, comun.frutaIntro);
    if (!vivo()) return;
    jugando = true;
    zona.dataset.jugando = 'si';
    caer(0);
    caer(1);
  },
};
