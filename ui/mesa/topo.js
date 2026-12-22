// El topo: cada jugador tiene su jardín con agujeros y toca los topos que asoman. El del gorro de fiesta vale 2; la nube dormida
// solo duerme el jardín un segundo (no quita puntos). En duelo hay un reloj (la barra del centro); en «juntos» no: se llena entre los dos.
import { el, esperar, animar } from '../dom.js';
import { sonar } from '../../core/sonidos.js';
import { confeti } from '../efectos.js';
import { ganadoresPorPuntos } from '../../core/mesa.js';
import { siguienteTopo, jugadorConVentaja, tiempoDe, TIEMPO_TOPO, PUNTOS_TOPO, META_TOPO_JUNTOS, reflejoTablet } from '../../core/reflejos.js';
import { pantallaDividida, preparados, alTocar } from './dividida.js';
import { asegurarMiniaturas, urlIcono } from '../../core/imagenes.js';

const cuerpo = (gorro = '') => `<svg viewBox="0 0 100 100" aria-hidden="true">${gorro}
  <path d="M16 104 V56 a34 34 0 0 1 68 0 V104Z" fill="#9c6b4e"/><ellipse cx="50" cy="80" rx="22" ry="24" fill="#d9ae8c"/>
  <circle cx="37" cy="48" r="7" fill="#fff"/><circle cx="63" cy="48" r="7" fill="#fff"/><circle cx="38" cy="49" r="4" fill="#3b2a22"/><circle cx="62" cy="49" r="4" fill="#3b2a22"/>
  <ellipse cx="50" cy="60" rx="9" ry="7" fill="#ff8fab"/><path d="M42 69 Q50 77 58 69" fill="none" stroke="#5d3a28" stroke-width="3" stroke-linecap="round"/>
  <circle cx="28" cy="62" r="5" fill="#ffb3a7" opacity=".7"/><circle cx="72" cy="62" r="5" fill="#ffb3a7" opacity=".7"/>
  <ellipse cx="20" cy="86" rx="9" ry="7" fill="#e7bd9c"/><ellipse cx="80" cy="86" rx="9" ry="7" fill="#e7bd9c"/></svg>`;
const DIBUJOS = {
  topo: cuerpo(),
  fiesta: cuerpo('<path d="M32 30 L50 0 L68 30Z" fill="#ffd54f"/><path d="M38 20 L62 20 L65 26 L35 26Z" fill="#ff7eb6"/><circle cx="50" cy="3" r="6" fill="#7e8bff"/>'),
  nube: `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#b9bfd3"><circle cx="30" cy="64" r="20"/><circle cx="54" cy="50" r="26"/><circle cx="74" cy="66" r="18"/><rect x="26" y="62" width="50" height="24" rx="12"/></g>
    <path d="M36 60 q6 6 12 0 M56 60 q6 6 12 0" fill="none" stroke="#5a607a" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="52" cy="73" rx="5" ry="4" fill="#5a607a"/>
    <text x="80" y="34" font-size="22" font-weight="900" fill="#7e8bff">z</text><text x="70" y="20" font-size="15" font-weight="900" fill="#7e8bff">z</text></svg>`,
};

const ARCHIVO = { topo: 'topo-normal', fiesta: 'topo-fiesta', nube: 'topo-nube' }; // con los dibujos de la familia, si están subidos
const dibujo = (tipo) => (urlIcono(ARCHIVO[tipo]) ? `<img src="${urlIcono(ARCHIVO[tipo])}" alt="" draggable="false">` : DIBUJOS[tipo]);

export default {
  id: 'topo',
  reglas: [
    'Poned la tablet tumbada entre los dos: cada uno juega en su mitad.',
    'Cuando asome un topo, tócalo: vale un punto. El del gorro de fiesta vale dos.',
    'Si tocas la nube dormida, tu jardín se duerme un segundo, pero no pierdes puntos.',
    'En duelo, cuando se acaba la barra del centro gana quien más puntos tiene. Juntos, llenáis la barra entre los dos.',
    'Con ventaja, los topos de la más pequeña se quedan más tiempo fuera y los del otro jugador son más rápidos.',
  ],
  nombre: 'El topo',
  icono: '🐹',
  iconoSvg: DIBUJOS.fiesta,
  min: 2,
  max: 2,
  maquina: true,
  opciones: [
    { id: 'modo', icono: '🎲', valores: [{ valor: 'duelo', icono: '⚔️', etiqueta: 'Duelo' }, { valor: 'juntos', icono: '🤝', etiqueta: 'Juntos' }] },
    { id: 'ventaja', icono: '🐣', titulo: 'Ventaja', valores: [{ valor: 'no', icono: '👪', etiqueta: 'Los dos igual' }, { valor: 'si', icono: '🐣', etiqueta: 'Más fácil para la pequeña' }] },
    { id: 'agujeros', icono: '🕳️', titulo: 'Agujeros', defecto: 6, valores: [{ valor: 4, icono: '4', etiqueta: '4 agujeros' }, { valor: 6, icono: '6', etiqueta: '6 agujeros' }] },
    { id: 'tiempo', icono: '⏳', titulo: 'Tiempo (duelo)', valores: [{ valor: 45, icono: '45', etiqueta: '45 segundos' }, { valor: 60, icono: '60', etiqueta: 'Un minuto' }] },
  ],

  async jugar(raiz, { jugadores, nivel, opciones, comun, volver, terminar, azar = Math.random }) {
    await asegurarMiniaturas(Object.values(ARCHIVO));
    const juntos = opciones.modo === 'juntos';
    const { zona, lados, vivo, barra } = pantallaDividida(raiz, { clase: 'juego-topo', jugadores, volver });
    const ventaja = opciones.ventaja === 'si' ? jugadorConVentaja(jugadores) : -1;
    const puntos = [0, 0];
    let jugando = false;
    barra(juntos ? 0 : 1);

    const jardines = lados.map((lado, i) => {
      const marcador = el('b.puntos-mitad', '0');
      lado.lateral.append(marcador);
      const agujeros = Array.from({ length: opciones.agujeros }, (_, k) => {
        const topo = el('span.topo');
        const nodo = el('button.agujero', { type: 'button', 'aria-label': `Agujero ${k + 1}` }, el('span.tierra'), el('span.ventana-topo', topo), el('span.cesped'));
        const a = { nodo, topo, tipo: null, turno: 0 };
        alTocar(nodo, () => tocar(i, a));
        return a;
      });
      lado.campo.style.setProperty('--cols', opciones.agujeros / 2);
      lado.campo.append(...agujeros.map((a) => a.nodo));
      return { agujeros, marcador, dormido: false };
    });

    function esconder(a) {
      a.tipo = null;
      a.nodo.classList.remove('fuera');
      delete a.nodo.dataset.tipo;
    }

    function tocar(i, a) {
      const jardin = jardines[i];
      if (!jugando || jardin.dormido || !a.tipo) return;
      const { tipo } = a;
      esconder(a);
      if (tipo === 'nube') {
        sonar('bup');
        jardin.dormido = true;
        lados[i].nodo.classList.add('dormida');
        setTimeout(() => { jardin.dormido = false; lados[i].nodo.classList.remove('dormida'); }, 1000);
        return;
      }
      puntos[i] += PUNTOS_TOPO[tipo];
      jardin.marcador.textContent = puntos[i];
      animar(jardin.marcador, 'salta');
      sonar(tipo === 'fiesta' ? 'estrella' : 'pop');
      confeti(a.nodo, { cantidad: tipo === 'fiesta' ? 10 : 5, emojis: ['⭐', '✨', '🌟'] });
      if (juntos) {
        barra((puntos[0] + puntos[1]) / META_TOPO_JUNTOS);
        if (puntos[0] + puntos[1] >= META_TOPO_JUNTOS) acabar();
      }
    }

    // En cada jardín asoman topos por dos caminos independientes: como mucho, dos a la vez.
    async function asomar(i) {
      const { agujeros } = jardines[i];
      while (jugando && vivo()) {
        await esperar(350 + azar() * 650);
        if (!jugando || !vivo()) return;
        const { agujero, tipo } = siguienteTopo(agujeros.length, agujeros.flatMap((a, k) => (a.tipo ? [k] : [])), azar);
        if (agujero < 0) continue;
        const a = agujeros[agujero];
        const mio = ++a.turno;
        a.tipo = tipo;
        a.topo.innerHTML = dibujo(tipo);
        a.nodo.dataset.tipo = tipo;
        a.nodo.classList.add('fuera');
        const sigue = () => a.turno === mio && a.tipo;
        if (jugadores[i].maquina) {
          const ms = reflejoTablet(nivel, PUNTOS_TOPO[tipo], azar);
          if (ms != null) setTimeout(() => { if (sigue()) tocar(i, a); }, ms);
        }
        const hasta = performance.now() + tiempoDe(TIEMPO_TOPO, i, ventaja);
        while (sigue() && vivo() && performance.now() < hasta) await esperar(60);
        if (sigue()) esconder(a);
      }
    }

    async function acabar() {
      if (!jugando) return;
      jugando = false;
      jardines.forEach((j) => j.agujeros.forEach(esconder));
      zona.classList.add('acabado');
      await esperar(900);
      if (vivo()) terminar(juntos ? { equipo: true } : { ganadores: ganadoresPorPuntos(puntos) });
    }

    await preparados(comun, comun.topoIntro);
    if (!vivo()) return;
    jugando = true;
    zona.dataset.jugando = 'si';
    [0, 1, 0, 1].forEach((i) => asomar(i));
    if (juntos) return;
    let queda = opciones.tiempo;
    while (jugando && vivo() && queda > 0) {
      await esperar(250);
      if (document.visibilityState === 'visible') queda -= 0.25; // si se apaga la pantalla, el reloj espera
      barra(queda / opciones.tiempo);
    }
    if (vivo()) acabar();
  },
};
