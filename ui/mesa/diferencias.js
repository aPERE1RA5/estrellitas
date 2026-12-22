// Encuentra las diferencias: dos láminas casi iguales. Se toca la diferencia en cualquiera de las dos y se rodea en ambas. Se juega en
// equipo, sin turnos: tres láminas por partida. Un toque en otro sitio solo hace «bup»; la bombilla señala una que falta.
import { el, boton, esperar, svg, aUnidades, barajar, animar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { NUMEROS } from '../../core/numeros.js';
import { svgEmoji } from '../ilustraciones.js';
import { confeti } from '../efectos.js';
import { TAMANO_LAMINA, elegirDiferencias, cosaCambiada, diferenciaTocada } from '../../core/diferencias.js';
import { pantallaJuego } from './comun.js';
import { ESCENAS as TODAS } from './diferencias-escenas.js';
import { asegurarYo, urlYo, IDS_ESCENAS } from '../../core/imagenes.js';

const LAMINAS = 3;

function dibujar(escena, dif) {
  const [ancho, alto] = TAMANO_LAMINA;
  const colores = Object.fromEntries(escena.partes.map((p) => [p.id, p.colores[dif.some((d) => d.id === p.id) ? 1 : 0]]));
  const fondo = svg('g');
  if (escena.imagen) fondo.append(svg('image', { href: escena.imagen, width: ancho, height: alto, preserveAspectRatio: 'xMidYMid slice' }));
  else fondo.innerHTML = escena.fondo(colores);
  return svg('svg', { viewBox: `0 0 ${ancho} ${alto}`, class: 'lamina-diferencias', role: 'img', 'aria-label': 'Lámina' }, fondo,
    ...escena.cosas.map((c) => cosaCambiada(c, dif)).filter(Boolean).map((c) => svgEmoji(c.e, c.x, c.y, c.t).nodo));
}

export default {
  id: 'diferencias',
  reglas: [
    'Los dos dibujos parecen iguales, pero hay cosas que cambian. Buscadlas entre todos.',
    'Cuando veas una, tócala en cualquiera de los dos dibujos.',
    'Si os atascáis, tocad la bombilla: os señala una.',
    'Hay tres dibujos. Al encontrarlas todas, ¡ganáis todos!',
  ],
  nombre: 'Las diferencias',
  icono: '🔍',
  min: 1,
  max: 4,
  maquina: false,
  opciones: [
    { id: 'cuantas', icono: '🔍', titulo: 'Diferencias', valores: [{ valor: 3, icono: '3', etiqueta: '3 diferencias' }, { valor: 4, icono: '4', etiqueta: '4 diferencias' }, { valor: 5, icono: '5', etiqueta: '5 diferencias' }] },
  ],

  async jugar(raiz, { opciones, comun, volver, terminar, azar = Math.random }) {
    await asegurarYo(IDS_ESCENAS);
    const estrellas = el('div.estrellas-diferencias');
    const pista = boton('💡', () => senalar(), { clase: 'redondo', etiqueta: 'Pista' });
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-diferencias', marcador: { nodo: estrellas }, volver, extra: pista });
    let dif = [];
    let encontradas = new Set();
    let laminas = [];
    let resuelta = null;

    const rodear = (d, clase) => laminas.map((l, n) => {
      const c = svg('circle', { cx: d.puntos[n][0], cy: d.puntos[n][1], r: Math.min(d.radio + 6, 62), class: clase });
      l.append(c);
      return c;
    });

    function senalar() {
      const d = dif.find((x) => !encontradas.has(x.id));
      if (!d || laminas[0].querySelector('.pista-diferencia')) return;
      sonar('toque');
      const aros = rodear(d, 'pista-diferencia');
      setTimeout(() => aros.forEach((a) => a.remove()), 3500);
    }

    function tocar(lamina, e) {
      const [x, y] = aUnidades(lamina, e);
      const d = diferenciaTocada(dif, encontradas, x, y);
      if (!d) {
        sonar('bup');
        const onda = svg('circle', { cx: x, cy: y, r: 16, class: 'onda-diferencia' });
        lamina.append(onda);
        setTimeout(() => onda.remove(), 450);
        return;
      }
      encontradas.add(d.id);
      laminas.forEach((l) => l.querySelectorAll('.pista-diferencia').forEach((a) => a.remove()));
      sonar('campana');
      const aros = rodear(d, 'aro-diferencia');
      aros.forEach((a) => confeti(a, { cantidad: 6, emojis: ['⭐', '✨'] }));
      const estrella = estrellas.children[encontradas.size - 1];
      estrella.classList.add('lograda');
      animar(estrella, 'salta');
      const voz = decir(NUMEROS[encontradas.size - 1]);
      if (encontradas.size === dif.length) voz.then(() => resuelta());
    }

    // Con el fondo dibujado de la familia no hay partes que cambien de color: las diferencias son solo de las cosas de encima.
    const escenas = barajar(TODAS).slice(0, LAMINAS).map((e) => (urlYo(`escena-${e.id}`) ? { ...e, imagen: urlYo(`escena-${e.id}`), partes: [] } : e));
    for (const [n, escena] of escenas.entries()) {
      dif = elegirDiferencias(escena, opciones.cuantas, azar);
      encontradas = new Set();
      laminas = [dibujar(escena, []), dibujar(escena, dif)];
      const acabada = new Promise((r) => { resuelta = r; });
      laminas.forEach((l) => l.addEventListener('pointerdown', (e) => tocar(l, e)));
      estrellas.replaceChildren(...dif.map(() => el('span.estrella-diferencia', '⭐')));
      zona.replaceChildren(...laminas);
      zona.dataset.escena = escena.id;
      zona.dataset.diferencias = JSON.stringify(dif); // lo usa la prueba automática
      decir(n ? comun.diferenciasOtro : comun.diferenciasIntro);
      await acabada;
      if (!vivo()) return;
      sonar('acierto');
      confeti(zona, { cantidad: 20 });
      await esperar(1300);
      if (!vivo()) return;
    }
    terminar({ equipo: true });
  },
};
