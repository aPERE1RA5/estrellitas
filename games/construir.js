// Juego «construir» con bloques. Dos modos (según "construir": { "modo": … } en el JSON de la asignatura):
//
//  - "torre" (números): «Construye una torre de cinco bloques». Cada bloque que pone se cuenta en voz alta.
//    Cuando cree que ya está, toca ✅. Si faltan o sobran se le dice con calma (puede tocar el de arriba para
//    quitarlo); al segundo intento aparecen los huecos de la torre como guía y se cuentan juntos.
//  - "copiar" (colores): a la izquierda hay una torre modelo; hay que construir una igual, de abajo arriba.
//    Un bloque de otro color no se queda («Mira el modelo: ahora va el rojo»); al segundo intento, el bloque del
//    modelo y el de la bandeja laten en dorado. La dificultad adaptativa hace el modelo más alto.
//
// Los bloques se arrastran con el dedo o el S Pen, o se tocan (van solos a la torre).
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { rellenar } from '../core/frases.js';
import { NUMEROS } from '../core/numeros.js';
import { crearObra, crearPieza, crearBloque, columnaBajo, FORMAS_BLOQUE } from '../ui/bloques.js';
import { trocear } from './clasificar.js';

const COLORES_TORRE = ['#e53935', '#fdd835', '#1e88e5', '#43a047', '#fb8c00', '#ba68c8'];
const ALTURA_MODELO = { 2: 3, 3: 4, 4: 5, 5: 6 };
const FRASES = {
  torre: 'Construye una torre de {decir} bloques.',
  torreUno: 'Construye una torre de un bloque.',
  copiar: 'Construye una torre igual que esta.',
  copiarCasi: 'Mira la torre: ahora va el {decir}.',
};
const nombreNumero = (n) => NUMEROS[n - 1] ?? String(n);
const modoDe = (asignatura) => asignatura.construir?.modo;
const paraTorre = (it) => Number.isInteger(it.cantidad) && it.cantidad >= 1 && it.cantidad <= 10;
const paraCopiar = (it) => !!it.color && !!it.decir;

export default {
  id: 'construir',
  icono: '🧱',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura) {
    if (modoDe(asignatura) === 'torre') return asignatura.items.filter(paraTorre);
    if (modoDe(asignatura) === 'copiar') return asignatura.items.filter(paraCopiar);
    return [];
  },

  admite(asignatura) {
    return this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.every(modoDe(asignatura) === 'torre' ? paraTorre : paraCopiar);
  },

  frases(asignatura) {
    const f = asignatura.construir || {};
    if (modoDe(asignatura) === 'torre') {
      return [FRASES.torreUno, ...this.itemsValidos(asignatura).map((it) => rellenar(f.decir || FRASES.torre, it)), ...NUMEROS.slice(0, 10)];
    }
    return [f.decir || FRASES.copiar, ...this.itemsValidos(asignatura).flatMap((it) => [it.decir, rellenar(FRASES.copiarCasi, it)])];
  },

  async jugar(ctx) {
    const resultados = [];
    if (modoDe(ctx.asignatura) === 'torre') {
      for (const item of ctx.items) {
        if (ctx.senal.aborted) break;
        const r = await rondaTorre(ctx, item);
        if (!r) break;
        resultados.push(r);
        ctx.alResultado(r);
      }
      return resultados;
    }
    const items = [...new Map(ctx.items.map((i) => [i.id, i])).values()].filter(paraCopiar);
    let desde = 0;
    for (const tam of trocear(items.length, 3)) {
      if (ctx.senal.aborted) break;
      const rs = await rondaCopiar(ctx, items.slice(desde, desde + tam));
      desde += tam;
      if (!rs) break;
      resultados.push(...rs);
    }
    return resultados;
  },
};

/** Bandeja de piezas para soltar en la obra (una por tipo). */
function bandeja(tipos, soltar) {
  return el('div.bandeja-bloques', ...tipos.map((t, k) => {
    const p = crearPieza(t, soltar);
    p.classList.add('rebota');
    p.style.setProperty('--i', k);
    return p;
  }));
}

function rondaTorre(ctx, item) {
  const { asignatura, contenedor, comun, senal } = ctx;
  const n = item.cantidad;
  const frase = n === 1 ? FRASES.torreUno : rellenar(asignatura.construir?.decir || FRASES.torre, item);
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });

  return new Promise((resolver) => {
    let fallos = 0;
    senal.addEventListener('abort', () => resolver(null), { once: true });
    const obra = crearObra({
      columnas: 1,
      alto: Math.max(n, 6) + 1,
      alTocarBloque: (b) => {
        // Tocar el bloque de arriba lo quita (para cuando sobran).
        if (b !== obra.columnas[0].lastElementChild) return;
        b.remove();
        ctx.sonar('toque');
        contar();
      },
    });
    const guia = el('div.guia-torre', ...Array.from({ length: n }, () => el('span')));
    obra.columnas[0].before(guia);
    const contar = () => {
      const h = obra.alturas()[0];
      pantalla.dataset.altura = h; // lo usa la prueba automática
      return h;
    };
    const poner = (tipo) => {
      if (contar() >= 10) return false;
      const b = obra.ponerBloque(0, tipo);
      b.classList.add('cae');
      ctx.sonar('toque');
      ctx.decir(nombreNumero(contar()));
      return true;
    };
    const tipos = COLORES_TORRE.map((color, k) => ({ color, forma: k === COLORES_TORRE.length - 1 ? 'tejado' : 'cubo' }));
    const soltar = (tipo, ev, { movido }) => {
      if (!movido || columnaBajo(ev, obra.columnas) === 0) poner(tipo);
    };
    const listo = boton('✅', comprobar, { clase: 'grande verde listo-torre', etiqueta: 'Ya está' });
    const pantalla = el('div.juego-construir',
      el('div.enunciado', el('span.objetivo-torre', {}, String(n)), boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
      el('div.zona-obra', obra.nodo),
      el('div.pie-construir', bandeja(tipos, soltar), listo));
    pantalla.dataset.frase = frase; // para las notas del modo prueba
    pantalla.dataset.objetivo = n;
    contenedor.replaceChildren(pantalla);
    contar();

    async function comprobar() {
      const h = contar();
      if (h === n) {
        listo.disabled = true;
        ctx.sonar('acierto');
        ctx.celebrar?.(obra.nodo, { cantidad: 18 });
        await ctx.decir(azar(comun.acierto));
        await esperar(300, senal);
        return resolver({ item: item.id, acierto: fallos === 0, intentos: 1 + fallos, confusiones: [], modo: 'construir' });
      }
      fallos++;
      ctx.sonar('casi');
      animar(obra.nodo, 'ladea');
      if (fallos >= 2) {
        // Ayuda: aparecen los huecos de la torre y se cuentan juntos.
        guia.classList.add('visible');
        await ctx.decir(h < n ? comun.faltan : comun.sobran);
        for (let k = 1; k <= n && !senal.aborted; k++) {
          guia.children[k - 1].classList.add('cuenta');
          await ctx.decir(nombreNumero(k));
        }
      } else {
        await ctx.decir(h < n ? comun.faltan : comun.sobran);
      }
    }

    hablar();
  });
}

function rondaCopiar(ctx, grupo) {
  const { asignatura, contenedor, comun, senal } = ctx;
  const altura = Math.max(grupo.length, ALTURA_MODELO[ctx.opciones] ?? 4);
  // Modelo: cada color del grupo al menos una vez; el resto, repetidos al azar; sin dos iguales seguidos si se puede.
  const colores = [...grupo];
  while (colores.length < altura) colores.push(azar(grupo));
  let modelo = barajar(colores);
  for (let i = 0; i < 6 && modelo.some((c, k) => k && c === modelo[k - 1]) && grupo.length > 1; i++) modelo = barajar(colores);
  const forma = (k) => (k === altura - 1 ? azar(['tejado', 'arco', 'cubo']) : azar(['cubo', 'cubo', 'ventana']));
  const formas = modelo.map((_, k) => forma(k));
  const tipoDe = (it, k) => ({ id: it.id, color: it.color, forma: formas[k] });
  const otros = barajar(asignatura.items.filter((it) => paraCopiar(it) && !grupo.includes(it))).slice(0, Math.max(1, (ctx.opciones ?? 3) - 1));
  const frase = asignatura.construir?.decir || FRASES.copiar;
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });

  return new Promise((resolver) => {
    const fallos = new Map();
    const confusiones = new Map();
    senal.addEventListener('abort', () => resolver(null), { once: true });

    const torreModelo = el('div.torre-modelo', ...modelo.map((it, k) => crearBloque(tipoDe(it, k))));
    const obra = crearObra({ columnas: 1, alto: altura + 1 });
    const siguiente = () => obra.alturas()[0];
    // La bandeja tiene un bloque de cada color (con la forma que toca ahora).
    const piezas = barajar([...grupo, ...otros]);
    const zonaBandeja = el('div.pie-construir');
    const pintarBandeja = () => {
      const k = siguiente();
      zonaBandeja.replaceChildren(bandeja(piezas.map((it) => ({ id: it.id, color: it.color, forma: formas[k] || 'cubo' })), soltar));
      [...torreModelo.children].forEach((b, i) => b.classList.toggle('toca', i === k));
    };

    async function soltar(tipo, ev, { movido }, pieza) {
      if (movido && columnaBajo(ev, obra.columnas) !== 0) return;
      const k = siguiente();
      const quiere = modelo[k];
      if (!quiere) return;
      if (tipo.id !== quiere.id) {
        fallos.set(quiere.id, (fallos.get(quiere.id) || 0) + 1);
        confusiones.set(quiere.id, new Set([...(confusiones.get(quiere.id) || []), tipo.id]));
        ctx.sonar('casi');
        animar(pieza, 'casi');
        if (fallos.get(quiere.id) >= 2) {
          torreModelo.children[k].classList.add('pista');
          zonaBandeja.querySelector(`[data-color="${quiere.id}"]`)?.classList.add('pista');
          ctx.decir(azar(comun.pista));
        } else {
          ctx.decir(rellenar(FRASES.copiarCasi, quiere), { idioma: asignatura.idioma });
        }
        return;
      }
      const b = obra.ponerBloque(0, tipoDe(quiere, k));
      b.classList.add('cae');
      torreModelo.children[k].classList.remove('pista');
      ctx.sonar('toque');
      ctx.decir(quiere.decir, { idioma: asignatura.idioma });
      if (siguiente() < altura) return pintarBandeja();
      [...torreModelo.children].forEach((x) => x.classList.remove('toca'));
      zonaBandeja.replaceChildren();
      ctx.sonar('acierto');
      ctx.celebrar?.(obra.nodo, { cantidad: 20 });
      await ctx.decir(azar(comun.acierto));
      await esperar(350, senal);
      const rs = grupo.map((it) => {
        const f = fallos.get(it.id) || 0;
        return { item: it.id, acierto: f === 0, intentos: 1 + f, confusiones: [...(confusiones.get(it.id) || [])], modo: 'construir' };
      });
      rs.forEach((r) => ctx.alResultado(r));
      resolver(rs);
    }

    const pantalla = el('div.juego-construir.copiar',
      el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
      el('div.zona-obra', el('div.modelo-obra', torreModelo, el('div.suelo-obra')), el('span.flecha-copiar', { 'aria-hidden': 'true' }, '➡️'), obra.nodo),
      zonaBandeja);
    pantalla.dataset.frase = frase; // para las notas del modo prueba
    pantalla.dataset.modelo = modelo.map((it) => it.id).join(','); // lo usa la prueba automática
    contenedor.replaceChildren(pantalla);
    pintarBandeja();
    hablar();
  });
}

export { FORMAS_BLOQUE };
