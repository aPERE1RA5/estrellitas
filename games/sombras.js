// Juego «sombras»: cada dibujo (un gato, un unicornio, un castillo…) se arrastra a su sombra negra.
//
// En cada ronda hay 3 sombras (de 3 a 5 según la dificultad adaptativa) y los dibujos están revueltos en la mesa.
// Al soltar un dibujo en su sombra, se queda encajado y se dice su nombre. Si se suelta en otra, vuelve a la mesa con un
// «casi» (sin castigo); tras dos intentos con el mismo dibujo, su sombra late en dorado. Un toque dice el nombre.
// Cada ítem es un dibujo: { "id": "gato", "sombra": true, "emoji": "🐱", "decir": "el gato" }. Funciona con cualquier emoji
// de la app, así que si la familia sube una foto con fondo transparente para ese dibujo, la sombra sale con su silueta.
//
// Configuración en la asignatura: "sombras": { "decir": "Pon cada uno en su sombra." }
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { sabido } from '../core/acierto.js';
import { urlIlustracion, urlIlustracionApp, tieneTransparencia } from '../ui/ilustraciones.js';
import { arrastrable, dentroDe } from '../ui/arrastrar.js';
import { hayEfectos, mover } from '../ui/efectos.js';
import { trocear } from './clasificar.js';

const DECIR = 'Pon cada uno en su sombra.';
const POR_RONDA = { 2: 3, 3: 4, 4: 5, 5: 6 };
const valida = (it) => it.sombra === true && !!it.emoji && !!it.decir;

export default {
  id: 'sombras',
  icono: '🌓',
  disponible: true,
  unicos: true,
  maxItems: 6,

  itemsValidos(asignatura) {
    return asignatura.items.filter(valida);
  },

  admite(asignatura) {
    return this.itemsValidos(asignatura).length >= 4;
  },

  admiteItems(asignatura, items) {
    return items.length >= 1 && new Set(items.map((i) => i.id)).size === items.length && items.every(valida);
  },

  frases(asignatura) {
    return [asignatura.sombras?.decir || DECIR, ...this.itemsValidos(asignatura).map((it) => it.decir)];
  },

  async jugar(ctx) {
    const items = [...new Map(ctx.items.map((i) => [i.id, i])).values()].filter(valida);
    if (!items.length) return [];
    // Un solo dibujo (repaso mezclado): se le ponen otros dos de compañía, que no cuentan como preguntas.
    const extra = items.length > 1 ? [] : barajar(this.itemsValidos(ctx.asignatura).filter((it) => it.id !== items[0].id)).slice(0, 2);
    const porRonda = POR_RONDA[ctx.opciones] ?? 3;
    const resultados = [];
    // Una foto sin recortar (fondo opaco) daría una sombra cuadrada: para la silueta se usa entonces el dibujo de la app.
    const opacas = new Set();
    await Promise.all([...items, ...extra].map(async (it) => {
      const u = urlIlustracion(it.emoji);
      if (u && u !== urlIlustracionApp(it.emoji) && !(await tieneTransparencia(u))) opacas.add(it.id);
    }));
    ctx.opacas = opacas;
    let desde = 0;
    for (const tam of items.length >= 2 ? trocear(items.length, porRonda) : [1]) {
      if (ctx.senal.aborted) break;
      const rs = await ronda(ctx, [...items.slice(desde, desde + tam), ...extra], new Set(extra));
      desde += tam;
      if (!rs) break;
      resultados.push(...rs);
    }
    return resultados;
  },
};

function ronda(ctx, grupo, compania) {
  const { asignatura, contenedor, comun, senal } = ctx;
  const visual = (it) => crearVisual({ tipo: 'emoji', valor: it.emoji });

  const silueta = (it) => {
    const app = ctx.opacas?.has(it.id) ? urlIlustracionApp(it.emoji) : null;
    return app ? el('span.visual', el('img', { src: app, alt: '', draggable: 'false' })) : visual(it);
  };
  const sombras = barajar(grupo).map((item) => {
    const nodo = el('div.sombra', el('div.silueta', silueta(item)));
    nodo.dataset.sombra = item.id; // lo usa la prueba automática
    return { item, nodo };
  });
  const piezas = barajar(grupo).map((item, k) => {
    const nodo = el('div.pieza.rebota', visual(item));
    nodo.dataset.dueno = item.id; // lo usa la prueba automática
    nodo.style.setProperty('--i', k);
    return { item, nodo };
  });

  const frase = asignatura.sombras?.decir || DECIR;
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });
  const zonaSombras = el('div.fila-sombras', sombras.map((s) => s.nodo));
  const pantalla = el('div.juego-sombras',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    zonaSombras,
    el('div.mesa-clasif', piezas.map((p) => p.nodo)));
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    const fallos = new Map();
    const confusiones = new Map();
    let colocadas = 0;
    let explicando = false;
    senal.addEventListener('abort', () => resolver(null), { once: true });

    function colocar(pieza, sombra) {
      sombra.nodo.classList.add('completa');
      sombra.nodo.querySelector('.silueta').replaceChildren(pieza.nodo);
      pieza.nodo.classList.add('colocada');
      sombras.forEach((s) => s.nodo.classList.remove('pista'));
      ctx.sonar('toque');
      ctx.decir(pieza.item.decir, { idioma: asignatura.idioma });
      if (++colocadas === piezas.length) terminar();
    }

    function equivocar(pieza, sombra) {
      const id = pieza.item.id;
      fallos.set(id, (fallos.get(id) || 0) + 1);
      confusiones.set(id, new Set([...(confusiones.get(id) || []), sombra.item.id]));
      ctx.sonar('casi');
      animar(pieza.nodo, 'casi');
      if (fallos.get(id) === 2) {
        explicar(pieza, sombras.find((s) => s.item.id === id));
      } else if (fallos.get(id) > 2) {
        sombras.find((s) => s.item.id === id).nodo.classList.add('pista');
        ctx.decir(azar(comun.pista));
      } else {
        ctx.decir(comun.sombrasCasi);
      }
    }

    // Tras el segundo fallo con un dibujo: una copia suya vuela hasta su sombra y se ve que encaja («tienen la misma forma»).
    async function explicar(pieza, sombra) {
      explicando = true;
      pieza.nodo.classList.add('pista');
      sombra.nodo.classList.add('pista');
      const hablado = ctx.decir(comun.sombrasMira);
      if (hayEfectos()) {
        const a = pieza.nodo.getBoundingClientRect();
        const b = sombra.nodo.querySelector('.silueta').getBoundingClientRect();
        const vuelo = el('div.vuelo', crearVisual({ tipo: 'emoji', valor: pieza.item.emoji }));
        Object.assign(vuelo.style, { left: `${a.left}px`, top: `${a.top}px`, width: `${a.width}px`, height: `${a.height}px` });
        document.body.append(vuelo);
        await esperar(350, senal);
        mover(vuelo, [{ translate: '0 0' }, { translate: `${b.left + b.width / 2 - a.left - a.width / 2}px ${b.top + b.height / 2 - a.top - a.height / 2}px` }],
          { duration: 1100, fill: 'forwards' });
        await esperar(1200, senal);
        vuelo.remove();
      }
      await hablado;
      pieza.nodo.classList.remove('pista');
      explicando = false;
    }

    for (const pieza of piezas) {
      arrastrable(pieza.nodo, {
        puede: () => !pieza.nodo.classList.contains('colocada'),
        alSoltar: (ev, { movido }) => {
          if (explicando) return;
          if (!movido) return ctx.decir(pieza.item.decir, { idioma: asignatura.idioma });
          const sombra = sombras.find((s) => !s.nodo.classList.contains('completa') && dentroDe(ev, s.nodo, 12));
          if (!sombra) return;
          if (sombra.item.id === pieza.item.id) colocar(pieza, sombra);
          else equivocar(pieza, sombra);
        },
      });
    }

    async function terminar() {
      ctx.sonar('acierto');
      ctx.celebrar?.(zonaSombras, { cantidad: 18 });
      await ctx.decir(azar(comun.acierto));
      await esperar(350, senal);
      const resultados = grupo.filter((item) => !compania.has(item)).map((item) => {
        const f = fallos.get(item.id) || 0;
        return { item: item.id, acierto: sabido(f, grupo.length), intentos: 1 + f, confusiones: [...(confusiones.get(item.id) || [])], modo: 'sombras' };
      });
      resultados.forEach((r) => ctx.alResultado(r));
      resolver(resultados);
    }

    hablar();
  });
}
