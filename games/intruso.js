// Juego «intruso»: ¿cuál sobra? Se ven 4, 5 o 6 dibujos; todos son de la misma familia (animales, frutas, vehículos…) menos uno.
//
// Se toca el que sobra. Si se toca uno de los demás, «casi»; al segundo fallo se enseña: los que van juntos se rodean con un
// círculo y se dice qué son («todos son animales»), y el que sobra se aparta con un «este no». Después lo toca ella.
// Es clasificar al revés: pensar en lo que tienen en común. La dificultad adaptativa sube de 4 a 6 dibujos.
// Cada ítem es una ronda; los dibujos salen al azar de los grupos de la asignatura:
//   "intruso": { "grupos": [ { "id": "granja", "todos": "Todos son animales.", "este": "Este no es un animal.", "elementos": ["🐶","🐱","🐰","🐥","🐷"] }, … ] }
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';

const valida = (it) => it.intruso === true;
export const fraseIntruso = '¿Cuál es el que sobra?';
export const fraseTodos = (g) => g.todos;
export const fraseEste = (g) => g.este;

export default {
  id: 'intruso',
  icono: '🧐',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura) {
    return asignatura.items.filter(valida);
  },

  admite(asignatura) {
    const gs = asignatura.intruso?.grupos || [];
    return gs.length >= 3 && gs.every((g) => g.elementos?.length >= 5 && g.todos && g.este) && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.every(valida);
  },

  frases(asignatura) {
    const gs = asignatura.intruso?.grupos || [];
    return [fraseIntruso, ...gs.flatMap((g) => [fraseTodos(g), fraseEste(g)])];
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
  const grupos = asignatura.intruso.grupos;
  const total = Math.min(6, Math.max(4, (ctx.opciones ?? 2) + 2));
  const principal = azar(grupos);
  const otro = azar(grupos.filter((g) => g !== principal));
  const parecidos = barajar(principal.elementos).slice(0, total - 1);
  const sobra = azar(otro.elementos);
  const celdas = barajar([...parecidos.map((e) => ({ e, intruso: false })), { e: sobra, intruso: true }]).map((d, k) => {
    const c = el('button.celda-intruso.rebota', { type: 'button', 'aria-label': 'Dibujo', style: { '--i': k } }, crearVisual({ tipo: 'emoji', valor: d.e }));
    if (d.intruso) c.dataset.intruso = '1'; // lo usa la prueba automática
    return { c, ...d };
  });

  const hablar = () => ctx.decir(fraseIntruso, { idioma: asignatura.idioma });
  const pantalla = el('div.juego-intruso',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    el('div.rejilla-intruso', celdas.map((x) => x.c)));
  pantalla.dataset.frase = fraseIntruso; // para las notas del modo prueba
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let fallos = 0;
    let ocupado = false;
    senal.addEventListener('abort', () => resolver(null), { once: true });

    async function explicar() {
      ocupado = true;
      pantalla.classList.add('explicando');
      celdas.filter((x) => !x.intruso).forEach((x) => x.c.classList.add('juntos'));
      await ctx.decir(comun.intrusoMira);
      await ctx.decir(fraseTodos(principal));
      celdas.find((x) => x.intruso).c.classList.add('sobra', 'pista');
      await ctx.decir(fraseEste(principal));
      pantalla.classList.remove('explicando');
      ocupado = false;
    }

    for (const x of celdas) {
      x.c.addEventListener('click', async () => {
        if (ocupado) return;
        if (x.intruso) {
          ocupado = true;
          ctx.sonar('acierto');
          ctx.celebrar?.(x.c, { cantidad: 14 });
          await ctx.decir(azar(comun.acierto));
          await esperar(350, senal);
          return resolver({ item: item.id, acierto: fallos <= 1, intentos: 1 + fallos, confusiones: [], modo: 'intruso' });
        }
        fallos++;
        ctx.sonar('casi');
        animar(x.c, 'casi');
        if (fallos === 2) await explicar();
        else ctx.decir(comun.intrusoCasi);
      });
    }
    hablar();
  });
}
