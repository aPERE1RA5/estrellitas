// Juego «clasificar»: arrastrar cada dibujo a su caja (la de su letra, la de su color…).
//
// Cada ronda tiene 2 o 3 cajas (según la dificultad adaptativa) y dos dibujos por caja. Se arrastra con el
// dedo o el S Pen (o se toca el dibujo para oír su nombre). Si va a la caja correcta se queda dentro y se
// dice su nombre; si no, vuelve a la mesa sin ningún castigo («ahí no va, prueba en otra caja»). Tras
// dos intentos con el mismo dibujo, la caja correcta late en dorado. Lo que confunde se apunta (para el repaso).
//
// Cada ítem de la asignatura es una caja; sus dibujos son los "ejemplos" del ítem (con "emoji").
// Configuración en el JSON de la asignatura:
//   "clasificar": { "caja": "texto", "objeto": "ejemplo.emoji", "decir": "Mete cada dibujo en la caja de su letra." }
//   - "caja": qué se ve en la caja (visual: "texto", "color"…), "objeto": qué se arrastra.
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { sabido } from '../core/acierto.js';
import { arrastrable, dentroDe } from '../ui/arrastrar.js';
import { visualDe } from './elegir.js';

const POR_CAJA = 2; // dibujos por caja

/** Parte n cajas en rondas de k (nunca queda una ronda con una sola caja): trocear(5, 3) → [3, 2]. */
export function trocear(n, k) {
  const tam = [];
  for (let resto = n; resto > 0; resto -= k) tam.push(Math.min(k, resto));
  if (tam.length > 1 && tam.at(-1) === 1) {
    tam.pop();
    if (tam.at(-1) > 2) {
      tam[tam.length - 1]--;
      tam.push(2);
    } else {
      tam[tam.length - 1]++;
    }
  }
  return tam;
}

const emojisDe = (item) => (item.ejemplos || []).filter((e) => e.emoji);
const cajaValida = (asignatura, item) => !!asignatura.clasificar
  && !!visualDe(asignatura.clasificar.caja, item, undefined, { asignatura: asignatura.id })
  && emojisDe(item).length >= POR_CAJA;

export default {
  id: 'clasificar',
  icono: '📦',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura) {
    return asignatura.items.filter((it) => cajaValida(asignatura, it));
  },

  admite(asignatura) {
    return this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.length >= 2 && new Set(items.map((i) => i.id)).size === items.length
      && items.every((it) => cajaValida(asignatura, it));
  },

  frases(asignatura) {
    const frases = [asignatura.clasificar.decir];
    for (const it of this.itemsValidos(asignatura)) frases.push(...emojisDe(it).map((e) => e.palabra).filter(Boolean));
    return frases;
  },

  async jugar(ctx) {
    const { asignatura } = ctx;
    const items = [...new Map(ctx.items.map((i) => [i.id, i])).values()].filter((it) => cajaValida(asignatura, it));
    const cajasPorRonda = Math.min(3, Math.max(2, ctx.opciones ?? 2));
    const resultados = [];
    let desde = 0;
    for (const tam of items.length >= 2 ? trocear(items.length, cajasPorRonda) : []) {
      if (ctx.senal.aborted) break;
      const rs = await ronda(ctx, items.slice(desde, desde + tam));
      desde += tam;
      if (!rs) break;
      resultados.push(...rs);
    }
    return resultados;
  },
};

function ronda(ctx, grupo) {
  const { asignatura, contenedor, comun, senal } = ctx;
  const cfg = asignatura.clasificar;
  const extra = { asignatura: asignatura.id };

  const cajas = grupo.map((item) => {
    const contenido = el('div.contenido-caja');
    const nodo = el('div.caja-clasif', el('div.etiqueta-caja', crearVisual(visualDe(cfg.caja, item, undefined, extra))), contenido);
    nodo.dataset.caja = item.id; // lo usa la prueba automática
    // Tocar el nombre de la caja lo dice en voz alta («be», «rojo»…): así se sabe qué categoría es cada una.
    nodo.querySelector('.etiqueta-caja').addEventListener('click', () => {
      ctx.sonar('toque');
      animar(nodo, 'pulso');
      if (item.decir) ctx.decir(item.decir, { idioma: asignatura.idioma });
    });
    return { item, nodo, contenido };
  });

  const piezas = barajar(grupo.flatMap((item) => barajar(emojisDe(item)).slice(0, POR_CAJA).map((ejemplo) => {
    const nodo = el('div.pieza', crearVisual(visualDe(cfg.objeto, item, ejemplo, extra)));
    nodo.dataset.dueno = item.id; // lo usa la prueba automática
    return { item, ejemplo, nodo };
  })));

  piezas.forEach((p, k) => {
    p.nodo.classList.add('rebota');
    p.nodo.style.setProperty('--i', k);
  });
  const hablar = () => ctx.decir(cfg.decir, { idioma: asignatura.idioma });
  const zonaCajas = el('div.cajas-clasif', cajas.map((c) => c.nodo));
  const mesa = el('div.mesa-clasif', piezas.map((p) => p.nodo));
  const pantalla = el('div.juego-clasificar',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    zonaCajas, mesa);
  pantalla.dataset.frase = cfg.decir; // para las notas del modo prueba
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    const fallos = new Map(); // ítem → veces que se llevó un dibujo suyo a una caja equivocada
    const confusiones = new Map(); // ítem → cajas con las que lo confundió
    let colocadas = 0;
    senal.addEventListener('abort', () => resolver(null), { once: true });

    function colocar(pieza, caja) {
      caja.contenido.append(pieza.nodo);
      pieza.nodo.classList.add('colocada');
      ctx.sonar('toque');
      if (pieza.ejemplo.palabra) ctx.decir(pieza.ejemplo.palabra, { idioma: asignatura.idioma });
      cajas.forEach((c) => c.nodo.classList.remove('pista'));
      if (++colocadas === piezas.length) terminar();
    }

    function equivocar(pieza, caja) {
      const id = pieza.item.id;
      fallos.set(id, (fallos.get(id) || 0) + 1);
      confusiones.set(id, new Set([...(confusiones.get(id) || []), caja.item.id]));
      ctx.sonar('casi');
      animar(pieza.nodo, 'casi');
      if (fallos.get(id) >= 2) {
        // Ayuda: su caja late en dorado.
        cajas.find((c) => c.item.id === id).nodo.classList.add('pista');
        ctx.decir(comun.pista);
      } else {
        ctx.decir(comun.clasificarCasi);
      }
    }

    function alSoltar(pieza, ev, { movido }) {
      if (!movido) {
        if (pieza.ejemplo.palabra) ctx.decir(pieza.ejemplo.palabra, { idioma: asignatura.idioma });
        return;
      }
      const caja = cajas.find((c) => dentroDe(ev, c.nodo, 10));
      if (!caja) return; // lo ha soltado fuera: se queda en la mesa
      if (caja.item.id === pieza.item.id) colocar(pieza, caja);
      else equivocar(pieza, caja);
    }

    for (const pieza of piezas) {
      arrastrable(pieza.nodo, {
        puede: () => !pieza.nodo.classList.contains('colocada'),
        alSoltar: (ev, o) => alSoltar(pieza, ev, o),
      });
    }

    async function terminar() {
      ctx.sonar('acierto');
      ctx.celebrar?.(zonaCajas, { cantidad: 20 });
      await ctx.decir(azar(comun.acierto));
      await esperar(350, senal);
      const resultados = grupo.map((item) => {
        const f = fallos.get(item.id) || 0;
        return {
          item: item.id, acierto: sabido(f, cajas.length), intentos: 1 + f, confusiones: [...(confusiones.get(item.id) || [])], modo: 'clasificar',
        };
      });
      resultados.forEach((r) => ctx.alResultado(r));
      resolver(resultados);
    }

    hablar();
  });
}
