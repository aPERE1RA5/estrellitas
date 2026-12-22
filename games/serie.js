// Juego «serie» (patrones): ¿qué viene después? Una fila de dibujos que se repiten (🍓🍌🍓🍌…) con el último hueco vacío;
// se arrastra (o se toca) al hueco el dibujo que sigue la serie.
//
// Cada ítem es un patrón: { "id": "aab", "serie": { "patron": "AAB", "nivel": 2 } }. Cada letra del patrón es un dibujo
// distinto, elegido al azar de uno de los conjuntos de la asignatura (frutas, animales, reino…), así que nunca sale igual.
// La dificultad adaptativa decide qué patrones salen (el «nivel» del ítem no supera el de la niña), cuántas opciones hay
// (de 2 a 4) y, en el nivel más alto, cuántos huecos (2 en lugar de 1).
// Si se falla, se dice «casi»; al segundo fallo, el dibujo bueno y el hueco laten en dorado. Nunca se castiga.
//
// Configuración en la asignatura: "serie": { "decir": "¿Qué viene después?", "conjuntos": [ ["🍓","🍌","🍇",…], … ] }
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { sabido } from '../core/acierto.js';
import { arrastrable, dentroDe } from '../ui/arrastrar.js';

const DECIR = '¿Qué viene después?';
const valida = (it) => /^[ABC]{2,5}$/.test(it.serie?.patron || '');
const nivelDe = (it) => it.serie?.nivel || 2;

/**
 * Letras de la fila: el patrón repetido hasta tener al menos dos vueltas más una letra (puro, con pruebas).
 * serieDe('AB') → ['A','B','A','B','A']; serieDe('AAB') → ['A','A','B','A','A','B','A'].
 */
export function serieDe(patron) {
  const total = Math.max(5, patron.length * 2 + 1);
  return Array.from({ length: total }, (_, k) => patron[k % patron.length]);
}

/** Letras distintas de un patrón, en orden de aparición. */
export const letrasDe = (patron) => [...new Set(patron)];

export default {
  id: 'serie',
  icono: '🔁',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura, { opciones } = {}) {
    return asignatura.items.filter((it) => valida(it) && (opciones == null || nivelDe(it) <= opciones));
  },

  admite(asignatura) {
    return (asignatura.serie?.conjuntos || []).some((c) => c.length >= 6) && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.every(valida);
  },

  frases(asignatura) {
    return [asignatura.serie?.decir || DECIR];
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
  const patron = item.serie.patron;
  const letras = letrasDe(patron);
  const conjunto = azar(asignatura.serie.conjuntos.filter((c) => c.length >= 6));
  const elegidos = barajar(conjunto);
  const dibujo = Object.fromEntries(letras.map((l, k) => [l, elegidos[k]]));
  const secuencia = serieDe(patron).map((l) => dibujo[l]);
  const huecosN = ctx.opciones >= 4 && patron.length >= 3 ? 2 : 1;
  const nOpciones = Math.min(5, Math.max(2, ctx.opciones ?? 2));

  // Opciones: primero las demás letras del patrón (para distinguir bien), luego dibujos de fuera.
  const necesarios = new Set(secuencia.slice(-huecosN));
  const resto = [...letras.map((l) => dibujo[l]).filter((d) => !necesarios.has(d)), ...elegidos.slice(letras.length)];
  const opciones = barajar([...necesarios, ...resto.slice(0, Math.max(0, nOpciones - necesarios.size))]);

  const celdas = secuencia.map((d, k) => {
    const hueco = k >= secuencia.length - huecosN;
    const c = el(`div.celda-serie${hueco ? '.hueco-serie' : ''}`, hueco ? null : crearVisual({ tipo: 'emoji', valor: d }));
    if (hueco) c.dataset.esperado = d; // lo usa la prueba automática
    return c;
  });
  const huecos = celdas.filter((c) => c.classList.contains('hueco-serie'));
  const fichas = opciones.map((d, k) => {
    const f = el('div.ficha-serie.rebota', crearVisual({ tipo: 'emoji', valor: d }));
    f.dataset.elemento = d; // lo usa la prueba automática
    f.style.setProperty('--i', k);
    return f;
  });

  const frase = asignatura.serie.decir || DECIR;
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });
  const pantalla = el('div.juego-serie',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    el('div.fila-serie', celdas),
    el('div.opciones-serie', fichas));
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  pantalla.dataset.patron = patron;
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let fallos = 0;
    let explicando = false;
    senal.addEventListener('abort', () => resolver(null), { once: true });
    const siguienteHueco = () => huecos.find((h) => !h.classList.contains('lleno'));

    function poner(ficha, hueco) {
      hueco.classList.add('lleno');
      hueco.classList.remove('pista');
      hueco.querySelector('.fantasma')?.remove();
      hueco.replaceChildren(crearVisual({ tipo: 'emoji', valor: ficha.dataset.elemento }));
      fichas.forEach((f) => f.classList.remove('pista'));
      ctx.sonar('toque');
      animar(hueco, 'salta');
      if (!siguienteHueco()) terminar();
    }

    function equivocar(ficha) {
      fallos++;
      ctx.sonar('casi');
      animar(ficha, 'casi');
      if (fallos === 2) {
        explicar();
      } else if (fallos > 2) {
        marcarPista();
        ctx.decir(azar(comun.pista));
      } else {
        ctx.decir(comun.serieCasi);
      }
    }

    function marcarPista() {
      const hueco = siguienteHueco();
      hueco?.classList.add('pista');
      fichas.filter((f) => f.dataset.elemento === hueco?.dataset.esperado).forEach((f) => f.classList.add('pista'));
    }

    // Tras el segundo fallo se enseña el patrón: cada vuelta de la serie se ilumina una tras otra y el hueco
    // muestra, en transparente, lo que le toca. Después ella lo coloca.
    async function explicar() {
      explicando = true;
      await ctx.decir(comun.serieMira);
      const n = patron.length;
      for (let u = 0; u * n < secuencia.length && !senal.aborted; u++) {
        celdas.forEach((c) => c.classList.remove('resalta'));
        celdas.slice(u * n, u * n + n).forEach((c) => c.classList.add('resalta'));
        ctx.sonar('toque');
        await esperar(800, senal);
      }
      celdas.forEach((c) => c.classList.remove('resalta'));
      const hueco = siguienteHueco();
      if (hueco && !senal.aborted) {
        hueco.append(el('span.fantasma', crearVisual({ tipo: 'emoji', valor: hueco.dataset.esperado })));
        marcarPista();
        await ctx.decir(comun.serieAqui);
      }
      explicando = false;
    }

    function colocar(ficha, hueco) {
      if (explicando) return;
      if (ficha.dataset.elemento === hueco.dataset.esperado) poner(ficha, hueco);
      else equivocar(ficha);
    }

    for (const ficha of fichas) {
      arrastrable(ficha, {
        alSoltar: (ev, { movido }) => {
          const libre = siguienteHueco();
          if (!libre) return;
          // Un toque sin arrastrar: va solo al primer hueco libre. Arrastrando, se suelta sobre un hueco (el siguiente).
          if (!movido || dentroDe(ev, libre, 24)) colocar(ficha, libre);
        },
      });
    }

    async function terminar() {
      ctx.sonar('acierto');
      ctx.celebrar?.(pantalla.querySelector('.fila-serie'), { cantidad: 16 });
      await ctx.decir(azar(comun.acierto));
      await esperar(350, senal);
      resolver({ item: item.id, acierto: sabido(fallos, opciones.length), intentos: 1 + fallos, confusiones: [], modo: 'serie' });
    }

    hablar();
  });
}
