// Juego «busca» (nociones espaciales): «Toca el animal que está encima de la caja».
//
// La caja está en el centro y varios animales están a su alrededor (arriba, abajo, a la izquierda, a la derecha, dentro).
// Hay que tocar el que está donde dice la voz. A más nivel, más animales (2 a 5). Complementa a «lugar» (colocar el animal)
// y a «escenas» (elegir la imagen): aquí se mira UNA escena y se señala una parte.
// Usa los ítems de la asignatura con "escena.grupo" «a» (arriba, abajo, dentro, izquierda, derecha), «b» (cerca, lejos) o «f» (fuera, que solo se compara con dentro) y los animales y la caja de "lugar".
// Si se toca otro: «casi» (sin castigo); al segundo fallo el bueno late en dorado y se dice la frase.
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { rivalesDe } from './escenas.js';
import { sabido } from '../core/acierto.js';

// Dónde se pone el animal de cada ítem alrededor de la caja ([x, y] en %).
// Grupo «a»: la caja en el centro. Grupo «b» (cerca y lejos): la caja en una esquina, un animal pegado y otro al otro lado.
const SITIOS = { arriba: [50, 14], abajo: [50, 86], izquierda: [14, 50], derecha: [86, 50], dentro: [50, 52], fuera: [86, 74], cerca: [40, 70], lejos: [88, 88] };
const ANIMALES_POR_NIVEL = { 2: 2, 3: 3, 4: 4, 5: 5 };
const valida = (it) => !!SITIOS[it.id] && ['a', 'b', 'f'].includes(it.escena?.grupo) && !!it.escena.frase;

export const fraseBusca = (it) => `Toca el animal que está ${it.escena.frase} la caja.`;
export const fraseBuscaDicha = (it) => `Está ${it.escena.frase} la caja.`;

export default {
  id: 'busca',
  icono: '👀',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura) {
    return asignatura.items.filter(valida);
  },

  admite(asignatura) {
    return (asignatura.lugar?.animales?.length || 0) >= 5 && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.every(valida);
  },

  frases(asignatura) {
    return this.itemsValidos(asignatura).flatMap((it) => [fraseBusca(it), fraseBuscaDicha(it)]);
  },

  async jugar(ctx) {
    const resultados = [];
    for (const item of ctx.items) {
      if (ctx.senal.aborted) break;
      const r = await ronda(ctx, item);
      if (!r) break;
      resultados.push(r);
      ctx.alResultado(r);
    }
    return resultados;
  },
};

function ronda(ctx, item) {
  const { asignatura, contenedor, comun, senal } = ctx;
  const validos = [item, ...rivalesDe(asignatura, item).filter(valida)]; // cerca y lejos no se mezclan con derecha
  const cuantos = Math.min(validos.length, ANIMALES_POR_NIVEL[ctx.opciones] ?? 3);
  const sitios = barajar([item, ...barajar(validos.filter((o) => o.id !== item.id)).slice(0, cuantos - 1)]);
  const animales = barajar(asignatura.lugar.animales);
  const caja = el(`span.busca-caja${item.escena.grupo === 'b' ? '.esquina' : ''}`, crearVisual({ tipo: 'emoji', valor: asignatura.lugar.ancla || '📦' }));

  let elegir = () => {};
  const botones = sitios.map((it, k) => {
    const [x, y] = SITIOS[it.id];
    const b = boton(crearVisual({ tipo: 'emoji', valor: animales[k % animales.length].emoji }), () => elegir(it, b),
      { clase: 'busca-animal', etiqueta: 'Animal' });
    b.style.cssText = `left:${x}%;top:${y}%`;
    b.dataset.sitio = it.id; // lo usa la prueba automática
    if (it.id === 'dentro') b.classList.add('dentro');
    return b;
  });
  const frase = fraseBusca(item);
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });
  const pantalla = el('div.juego-busca',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    el('div.busca-escena', caja, ...botones));
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  pantalla.dataset.sitio = item.id;
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let fallos = 0;
    let ocupado = false;
    const confusiones = new Set();
    senal.addEventListener('abort', () => resolver(null), { once: true });

    elegir = async (it, b) => {
      if (ocupado) return;
      ocupado = true;
      if (it.id === item.id) {
        b.classList.add('correcta');
        ctx.sonar('acierto');
        ctx.celebrar?.(b, { cantidad: 14 });
        await ctx.decir(fraseBuscaDicha(item), { idioma: asignatura.idioma });
        await ctx.decir(azar(comun.acierto));
        await esperar(350, senal);
        return resolver({ item: item.id, acierto: sabido(fallos, cuantos), intentos: 1 + fallos, confusiones: [...confusiones], modo: 'busca' });
      }
      fallos++;
      confusiones.add(it.id);
      ctx.sonar('casi');
      animar(b, 'casi');
      if (fallos >= 2) {
        botones.find((x) => x.dataset.sitio === item.id).classList.add('pista');
        await ctx.decir(comun.lugarMira);
        await ctx.decir(fraseBuscaDicha(item), { idioma: asignatura.idioma });
        await esperar(500, senal);
        return resolver({ item: item.id, acierto: false, intentos: 1 + fallos, confusiones: [...confusiones], modo: 'busca' });
      }
      ocupado = false;
      ctx.decir(comun.lugarCasi);
    };

    hablar();
  });
}
