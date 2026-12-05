// Juego «sílabas»: palmear las sílabas de una palabra (conciencia fonológica, base de la lectura).
//
// Se ve el dibujo (una mariposa, un gato…) y se dice su nombre. Hay un botón grande 👏: se pulsa una vez por cada sílaba
// (ma-ri-po-sa = 4) y se confirma con ✅. Cada palmada suena y hace saltar un 👏 en la fila. Si no coincide: «casi, vamos a
// escucharla despacito» y se repite la palabra; tras el segundo fallo se enseña: la palabra se parte en bloques, cada bloque se
// ilumina y se dice a la vez que aparece su palmada, y al final se dice cuántas tiene. Después ella lo palmea.
// Cada ítem es una palabra con sus sílabas: { "id": "gato", "decir": "gato", "emoji": "🐱", "silabas": ["ga","to"] }
import { el, boton, esperar, azar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { NUMEROS } from '../core/numeros.js';

const valida = (it) => Array.isArray(it.silabas) && it.silabas.length >= 1 && it.silabas.length <= 5 && !!it.emoji && !!it.decir;
const MAX_POR_NIVEL = { 2: 2, 3: 3, 4: 5, 5: 9 }; // dificultad adaptativa: primero palabras cortas (1-2 sílabas)

export const fraseCuantas = (it) => `${NUMEROS[it.silabas.length - 1]}.`;

export default {
  id: 'silabas',
  icono: '👏',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura, { opciones } = {}) {
    const max = MAX_POR_NIVEL[opciones] ?? Infinity;
    return asignatura.items.filter((it) => valida(it) && it.silabas.length <= max);
  },

  admite(asignatura) {
    return this.itemsValidos(asignatura).length >= 5;
  },

  admiteItems(asignatura, items) {
    return items.every(valida);
  },

  frases(asignatura) {
    const f = new Set();
    for (const it of asignatura.items.filter(valida)) {
      f.add(it.decir);
      it.silabas.forEach((s) => f.add(s));
    }
    NUMEROS.slice(0, 5).forEach((x) => f.add(x));
    return [...f];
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
  const total = item.silabas.length;
  const hablar = () => ctx.decir(item.decir, { idioma: asignatura.idioma }).then(() => ctx.decir(comun.silabasIntro));
  let pulsar = () => {}; // se definen dentro de la promesa (necesitan resolver)
  let comprobar = () => {};
  const palmadas = el('div.palmadas');
  const bloques = el('div.bloques-silabas', item.silabas.map((s) => el('span.bloque-silaba', s.toUpperCase())));
  const palmear = boton('👏', () => pulsar(), { clase: 'boton-palmada', etiqueta: 'Palmada' });
  const listo = boton('✅', () => comprobar(), { clase: 'grande verde', etiqueta: 'Ya está' });
  const pantalla = el('div.juego-silabas',
    el('div.enunciado', el('div.estimulo', crearVisual({ tipo: 'emoji', valor: item.emoji })), boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    bloques, palmadas,
    el('div.mandos-silabas', palmear, listo));
  pantalla.dataset.frase = `${item.decir}. ${comun.silabasIntro}`; // para las notas del modo prueba
  pantalla.dataset.silabas = total; // lo usa la prueba automática
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let cuenta = 0;
    let fallos = 0;
    let ocupado = false;
    senal.addEventListener('abort', () => resolver(null), { once: true });

    const pintar = () => {
      palmadas.replaceChildren(...Array.from({ length: cuenta }, () => el('span.palmada', '👏')));
      pantalla.dataset.cuenta = cuenta;
    };
    pulsar = () => {
      if (ocupado || cuenta >= 8) return;
      cuenta++;
      ctx.sonar('toque');
      pintar();
      animar(palmear, 'salta');
    };

    async function explicar() {
      ocupado = true;
      pantalla.classList.add('explicando');
      cuenta = 0;
      pintar();
      await ctx.decir(item.decir, { idioma: asignatura.idioma });
      for (const [k, b] of [...bloques.children].entries()) {
        if (senal.aborted) return;
        b.classList.add('suena');
        cuenta = k + 1;
        pintar();
        ctx.sonar('toque');
        await ctx.decir(item.silabas[k], { idioma: asignatura.idioma });
        b.classList.remove('suena');
      }
      await ctx.decir(`${NUMEROS[total - 1]}.`);
      cuenta = 0;
      pintar();
      pantalla.classList.remove('explicando');
      ocupado = false;
    }

    comprobar = async () => {
      if (ocupado) return;
      if (cuenta === total) {
        ocupado = true;
        ctx.sonar('acierto');
        ctx.celebrar?.(palmadas, { cantidad: 14 });
        await ctx.decir(azar(comun.acierto));
        await esperar(350, senal);
        return resolver({ item: item.id, acierto: fallos <= 1, intentos: 1 + fallos, confusiones: [], modo: 'silabas' });
      }
      fallos++;
      ctx.sonar('casi');
      animar(palmadas, 'ladea');
      cuenta = 0;
      pintar();
      if (fallos === 2) await explicar();
      else {
        await ctx.decir(comun.silabasCasi);
        await ctx.decir(item.decir, { idioma: asignatura.idioma });
      }
    };

    hablar();
  });
}
