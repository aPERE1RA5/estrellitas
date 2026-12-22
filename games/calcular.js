// Juego «calcular»: sumar, restar y comparar cantidades con material (pasteles, fresas, galletas…), sin símbolos al principio.
//
// Tres clases de ítem (campo "calculo"):
//   { "op": "+", "a": 2, "b": 1 }   «Hay dos y uno más. ¿Cuántos hay en total?»  → se elige el número
//   { "op": "-", "a": 4, "b": 1 }   «Hay cuatro y se comen uno. ¿Cuántos quedan?» → se elige el número
//   { "op": "=", "a": 3, "b": 5 }   «¿Dónde hay más?» → se toca el montón con más
// Material manipulativo primero: los dibujos se ven y se cuentan; el número es solo la respuesta.
// Si falla dos veces, se enseña la solución animada y contada en voz alta: los montones se juntan (o se van, o se emparejan)
// y cada dibujo se ilumina al decir su número. Nunca se castiga. La dificultad adaptativa elige los cálculos más fáciles
// al principio (nivel 2: hasta 3 en total; nivel 3: hasta 6; nivel 4: hasta 10) y cuántos números hay para elegir.
// Configuración en la asignatura: "calcular": { "objetos": ["🧁","🍓","🍪","🍩"] }
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { sabido } from '../core/acierto.js';
import { NUMEROS } from '../core/numeros.js';

const MAX_POR_NIVEL = { 2: 3, 3: 6, 4: 10, 5: 20 };
const n = (k) => NUMEROS[k - 1] ?? String(k);
const valida = (it) => {
  const c = it.calculo;
  if (!c || !(c.a >= 1) || !(c.b >= 1)) return false;
  if (c.op === '+') return c.a + c.b <= 10;
  if (c.op === '-') return c.a > c.b && c.a <= 10;
  return c.op === '=' && c.a !== c.b && c.a <= 10 && c.b <= 10;
};
/** «Tamaño» del cálculo para el nivel: lo más grande que hay que manejar. */
const tamano = (c) => (c.op === '+' ? c.a + c.b : Math.max(c.a, c.b));

export const fraseCalculo = (c) => {
  if (c.op === '+') return `Hay ${n(c.a)} y ${n(c.b)} más. ¿Cuántos hay en total?`;
  if (c.op === '-') return `Hay ${n(c.a)} y se comen ${n(c.b)}. ¿Cuántos quedan?`;
  return '¿Dónde hay más?';
};
export const fraseComen = (c) => `Se comen ${n(c.b)}.`;
export const fraseMas = (c) => `Hay más aquí: ${n(Math.max(c.a, c.b))}.`;
export const resultado = (c) => (c.op === '+' ? c.a + c.b : c.a - c.b);

export default {
  id: 'calcular',
  icono: '➕',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura, { opciones } = {}) {
    const max = MAX_POR_NIVEL[opciones] ?? Infinity;
    return asignatura.items.filter((it) => valida(it) && tamano(it.calculo) <= max);
  },

  admite(asignatura) {
    return (asignatura.calcular?.objetos?.length || 0) >= 3 && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.every(valida);
  },

  frases(asignatura) {
    const f = new Set(['¿Dónde hay más?']);
    for (const it of this.itemsValidos(asignatura)) {
      f.add(fraseCalculo(it.calculo));
      if (it.calculo.op === '-') f.add(fraseComen(it.calculo));
      if (it.calculo.op === '=') f.add(fraseMas(it.calculo));
      if (it.calculo.op !== '=') f.add(n(resultado(it.calculo)));
    }
    for (let k = 1; k <= 10; k++) f.add(n(k));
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
  const c = item.calculo;
  const objeto = azar(asignatura.calcular.objetos);
  const dibujo = () => el('span.objeto-calc', crearVisual({ tipo: 'emoji', valor: objeto }));
  const grupo = (k, clase = '') => {
    const g = el(`div.grupo-calc${clase}`, Array.from({ length: k }, dibujo));
    g.dataset.cantidad = k;
    return g;
  };
  const frase = fraseCalculo(c);
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });

  const A = grupo(c.a);
  // Restar: solo se ve el montón que hay; los que «se comen» desaparecen delante de ella (un segundo montón con ➖ confundía: parecía sumar).
  const B = c.op === '-' ? null : grupo(c.b);
  const signo = c.op === '=' || c.op === '-' ? null : el('span.signo-calc', '➕');
  const escena = el('div.escena-calc', A, signo, B);
  if (c.op === '=') escena.classList.add('comparar');
  const zonaRespuesta = el('div.respuestas-calc');
  const pantalla = el('div.juego-calcular',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    escena, zonaRespuesta);
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  pantalla.dataset.operacion = c.op;
  pantalla.dataset.correcta = c.op === '=' ? (c.a > c.b ? 'a' : 'b') : String(resultado(c)); // lo usa la prueba automática
  contenedor.replaceChildren(pantalla);

  // Opciones de respuesta
  const nOpc = Math.min(4, Math.max(2, ctx.opciones ?? 2));
  const correcta = c.op === '=' ? null : resultado(c);
  let numeros = [];
  if (correcta != null) {
    const cerca = [correcta - 1, correcta + 1, correcta - 2, correcta + 2, correcta + 3].filter((x) => x >= 0 && x <= 10 && x !== correcta);
    numeros = barajar([correcta, ...barajar(cerca).slice(0, nOpc - 1)]);
  }

  return new Promise((resolver) => {
    let fallos = 0;
    let explicando = false;
    let explicado = false;
    senal.addEventListener('abort', () => resolver(null), { once: true });

    // Restar: «Hay cuatro» → se comen uno (se ven desaparecer) → «¿Cuántos quedan?». Hasta entonces no se puede responder.
    async function presentarResta() {
      explicando = true;
      pantalla.classList.add('explicando');
      await ctx.decir(n(c.a));
      if (senal.aborted) return;
      const quitar = [...A.querySelectorAll('.objeto-calc')].slice(-c.b);
      const dicho = ctx.decir(fraseComen(c));
      await esperar(500, senal);
      quitar.forEach((o) => o.classList.add('comido'));
      await dicho;
      await esperar(300, senal);
      quitar.forEach((o) => o.remove());
      await ctx.decir(comun.calcularCuantosQuedan);
      pantalla.classList.remove('explicando');
      explicando = false;
    }

    async function contar(grupoNodo, desde = 0) {
      const objs = [...grupoNodo.querySelectorAll('.objeto-calc')];
      let k = desde;
      for (const o of objs) {
        o.classList.add('cuenta');
        ctx.sonar('toque');
        await ctx.decir(n(++k));
        o.classList.remove('cuenta');
        if (senal.aborted) return k;
      }
      return k;
    }

    // Segundo fallo: se enseña con los propios dibujos y se cuenta en voz alta.
    async function explicar() {
      explicando = true;
      pantalla.classList.add('explicando');
      if (c.op === '+') {
        await ctx.decir(comun.calcularJuntar);
        A.append(...B.children); // todos en un mismo montón
        signo?.remove();
        B.remove();
        await esperar(500, senal);
        await contar(A);
      } else if (c.op === '-') {
        await ctx.decir(comun.calcularQuedan);
        await contar(A);
      } else {
        await ctx.decir(comun.calcularContar);
        await contar(A);
        await contar(B);
        (c.a > c.b ? A : B).classList.add('mas');
        await ctx.decir(fraseMas(c));
      }
      pantalla.classList.remove('explicando');
      explicando = false;
    }

    async function responder(valor, nodo) {
      if (explicando) return;
      const bien = c.op === '=' ? valor === (c.a > c.b ? 'a' : 'b') : valor === correcta;
      if (bien) {
        ctx.sonar('acierto');
        ctx.celebrar?.(pantalla.querySelector('.escena-calc'), { cantidad: 16 });
        if (c.op !== '=') await ctx.decir(n(correcta));
        await ctx.decir(azar(comun.acierto));
        await esperar(350, senal);
        return resolver({ item: item.id, acierto: sabido(fallos, c.op === '=' ? 2 : numeros.length), intentos: 1 + fallos, confusiones: [], modo: 'calcular' });
      }
      fallos++;
      ctx.sonar('casi');
      animar(nodo, 'casi');
      if (!explicado) { explicado = true; await explicar(); } // la explicación sale ya tras el primer fallo
      else {
        ctx.decir(c.op === '=' ? comun.calcularCasiMas : comun.calcularCasi);
        const buena = c.op === '=' ? (c.a > c.b ? A : B) : zonaRespuesta.querySelector(`[data-valor="${correcta}"]`);
        buena?.classList.add('pista');
      }
    }

    // Ayuda a demanda (sin contar como fallo): el 💡 explica con los dibujos, y se puede contar tocándolos uno a uno.
    const ayuda = boton('💡', async () => { ctx.marcarPista?.(); if (!explicando) { explicado = true; await explicar(); } }, { clase: 'altavoz', etiqueta: 'Ayuda: contarlos' });
    pantalla.querySelector('.enunciado').append(ayuda);
    let toques = 0;
    let reinicio = null;
    escena.addEventListener('click', (e) => {
      const o = e.target.closest('.objeto-calc');
      if (!o || explicando) return;
      clearTimeout(reinicio);
      o.classList.add('cuenta');
      setTimeout(() => o.classList.remove('cuenta'), 450);
      ctx.sonar('toque');
      ctx.decir(n(++toques));
      reinicio = setTimeout(() => { toques = 0; }, 2500);
    });
    if (c.op === '=') {
      // Se toca el montón con más.
      for (const [letra, g] of [['a', A], ['b', B]]) {
        g.classList.add('tocable');
        g.dataset.monton = letra; // lo usa la prueba automática
        g.addEventListener('click', () => responder(letra, g));
      }
    } else {
      for (const v of numeros) {
        const b = boton(String(v), () => responder(v, b), { clase: 'numero-calc', etiqueta: String(v) });
        b.dataset.valor = v; // lo usa la prueba automática
        zonaRespuesta.append(b);
      }
    }
    if (c.op === '-') presentarResta();
    else hablar();
  });
}
