// Juego «memoria» de parejas: dar la vuelta a las cartas y encontrar cada pareja.
//
// Cada pareja une dos formas de ver lo mismo: una letra y su dibujo, un número y su
// cantidad, un color y algo de ese color… Al girar una carta se dice su nombre en voz alta.
// Nunca se castiga: si no son pareja, se vuelven a tapar y a seguir buscando. Si lleva varios
// fallos seguidos, se asoma una pareja un momento (ayuda). El juego dura una sesión corta:
// cada pareja encontrada cuenta como un ítem (y da estrella si la encontró sin dar muchas vueltas).
//
// Se configura en el JSON de la asignatura con "memoria": qué se ve en cada carta de la pareja
// (con los mismos nombres que los visuales de «elegir»):
//   "memoria": { "a": "texto", "b": "ejemplo.emoji" }
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { favoritos, fotosFamilia as fotosDeLaFamilia } from '../core/imagenes.js';
import { crearVisual } from '../ui/visual.js';
import { visualDe } from './elegir.js';

// Parejas por sesión según la dificultad (nivel 1 a 4): en casa juega con 15 y se le da bien, así que se empieza con bastantes.
const PAREJAS_POR_NIVEL = { 2: 10, 3: 12, 4: 15, 5: 18 };
const DIBUJOS_EXTRA = ['🍓', '🧁', '🍪', '👑', '🎀', '🐰', '🌸', '💎', '🦄', '🐱', '🐶', '⭐', '🍎', '🐥'];

/**
 * Cartas del modo «imágenes»: parejas de IMÁGENES IGUALES (dibujos de la app y, si hay, fotos de la familia subidas en
 * Favoritos), sin números. Cada pareja cuenta para un ítem de la sesión (el progreso se guarda igual). Puro salvo `azarFn`.
 */
export function cartasImagenes(asignatura, items, fotos = [], azarFn = Math.random) {
  const baraja = (l) => [...l].sort(() => azarFn() - 0.5);
  const nombres = new Map();
  for (const it of asignatura.items || []) for (const e of it.ejemplos || []) if (e.emoji && e.palabra) nombres.set(e.emoji, e.palabra);
  for (const o of asignatura.contar?.objetos || []) nombres.set(o.emoji, o.uno);
  const dibujos = [...new Set([
    ...(asignatura.emojisContar || []), ...(asignatura.items || []).flatMap((it) => (it.ejemplos || []).map((e) => e.emoji)),
    ...DIBUJOS_EXTRA].filter(Boolean))];
  const nFotos = Math.min(fotos.length, Math.ceil(items.length / 2));
  const elegidas = [
    ...baraja(fotos).slice(0, nFotos).map((url) => ({ visual: { tipo: 'imagen', valor: url, clave: `foto:${url}` }, decir: '' })),
    ...baraja(dibujos).slice(0, items.length - nFotos).map((e) => ({ visual: { tipo: 'emoji', valor: e }, decir: nombres.get(e) || '' })),
  ];
  return baraja(items.flatMap((item, k) => [elegidas[k], elegidas[k]].map((c) => ({ ...c, item }))));
}

/** Pantalla previa: ¿con qué quiere jugar? (números/letras/colores o imágenes). Devuelve 'normal', 'imagenes' o null. */
function elegirModo(ctx) {
  const { contenedor, comun, senal, asignatura } = ctx;
  const et = asignatura.memoria.etiqueta;
  return new Promise((resolver) => {
    const opcion = (modo, icono, nombre) => {
      const b = boton([el('span.icono-modo', icono), el('b', nombre)], () => { ctx.sonar('toque'); resolver(modo); }, { clase: 'baldosa opcion-memoria', etiqueta: nombre });
      b.dataset.modo = modo; // lo usa la prueba automática
      b.style.setProperty('--color', modo === 'normal' ? '#7e8bff' : '#f48fb1');
      return b;
    };
    contenedor.replaceChildren(el('div.menu-memoria',
      el('div.enunciado', boton('🔊', () => ctx.decir(comun.memoriaElige), { clase: 'altavoz', etiqueta: 'Repetir' })),
      el('div.baldosas', opcion('normal', et.icono, et.nombre), opcion('imagenes', '🖼️', 'Imágenes'))));
    senal.addEventListener('abort', () => resolver(null), { once: true });
    ctx.decir(comun.memoriaElige);
  });
}

/** Las dos cartas de un ítem, o null si le falta algo. `ejemplo` solo si se usa «ejemplo.…». */
function cartasDe(asignatura, item, ejemplo = item.ejemplos?.[0], extra = {}) {
  const cfg = asignatura.memoria;
  if (!cfg) return null;
  const e = { asignatura: asignatura.id, ...extra };
  const a = visualDe(cfg.a, item, ejemplo, e);
  const b = visualDe(cfg.b, item, ejemplo, e);
  if (!a || !b) return null;
  return [
    { visual: a, decir: item.decir || item.id },
    { visual: b, decir: ejemplo?.palabra || item.decir || item.id },
  ];
}

export default {
  id: 'memoria',
  icono: '🃏',
  disponible: true,
  unicos: true, // cada ítem sale una sola vez (si no, habría parejas repetidas)
  itemsPara: (opciones) => PAREJAS_POR_NIVEL[opciones] ?? 10,

  itemsValidos(asignatura) {
    return asignatura.items.filter((it) => cartasDe(asignatura, it));
  },

  admite(asignatura) {
    return !!asignatura.memoria && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.length >= 2 && new Set(items.map((i) => i.id)).size === items.length
      && items.every((it) => cartasDe(asignatura, it));
  },

  frases(asignatura) {
    const frases = [];
    for (const it of this.itemsValidos(asignatura)) {
      for (const ej of it.ejemplos?.length ? it.ejemplos : [undefined]) {
        frases.push(...(cartasDe(asignatura, it, ej)?.map((c) => c.decir) || []));
      }
    }
    return frases;
  },

  async jugar(ctx) {
    const { asignatura, contenedor, comun, senal } = ctx;
    const items = [...new Map(ctx.items.map((i) => [i.id, i])).values()]
      .filter((it) => cartasDe(asignatura, it));
    if (items.length < 2) return [];

    // Si la asignatura lo permite (números, letras, colores), primero elige: la suya de siempre o parejas de imágenes iguales.
    const modo = asignatura.memoria.etiqueta ? await elegirModo(ctx) : 'normal';
    if (!modo) return [];
    const fotosFamilia = [...fotosDeLaFamilia(), ...favoritos()]; // fotos de la familia y personajes
    const extra = {
      contar: azar(fotosFamilia.length && Math.random() < 0.4
        ? [{ imagen: azar(fotosFamilia) }] : [{ emoji: azar(asignatura.emojisContar || ['⭐']) }]),
    };
    const cartas = modo === 'imagenes' ? cartasImagenes(asignatura, items, fotosFamilia) : barajar(items.flatMap((item) => {
      const ejemplo = item.ejemplos?.length ? azar(item.ejemplos) : undefined;
      return cartasDe(asignatura, item, ejemplo, extra).map((c) => ({ ...c, item }));
    }));

    // Tablero: filas y columnas según cuántas cartas hay (en vertical, más estrecho).
    const filas = cartas.length <= 10 ? 2 : cartas.length <= 18 ? 3 : cartas.length <= 28 ? 4 : 5;
    const cols = Math.ceil(cartas.length / filas);
    const colsV = cartas.length <= 6 ? 2 : cartas.length <= 16 ? 3 : cartas.length <= 30 ? 4 : 5;
    const filasV = Math.ceil(cartas.length / colsV);
    const tablero = el('div.tablero');
    tablero.style.setProperty('--cols', cols);
    tablero.style.setProperty('--filas', filas);
    tablero.style.setProperty('--cols-v', colsV);
    tablero.style.setProperty('--filas-v', filasV);
    const pantalla = el('div.juego-memoria', tablero);
    pantalla.dataset.frase = comun.memoriaIntro; // para las notas del modo prueba
    contenedor.replaceChildren(pantalla);

    const resultados = [];
    return new Promise((resolver) => {
      const fallos = new Map(); // ítem -> veces que una carta suya no era pareja
      let abiertas = [];
      let bloqueado = false;
      let seguidos = 0; // fallos seguidos (para la ayuda)
      let avisos = 0;
      senal.addEventListener('abort', () => resolver(resultados), { once: true });

      const voltear = (carta, arriba) => carta.el.classList.toggle('volteada', arriba);

      for (const carta of cartas) {
        carta.el = el('button.carta', { type: 'button', 'aria-label': 'Carta' },
          el('span.carta-interior',
            el('span.cara.dorso', { 'aria-hidden': 'true' }, '⭐'),
            el('span.cara.frente', crearVisual(carta.visual))));
        carta.el.dataset.par = carta.item.id; // lo usa la prueba automática
        carta.el.classList.add('rebota');
        carta.el.style.setProperty('--i', tablero.childElementCount);
        carta.el.addEventListener('click', () => alPulsar(carta));
        tablero.append(carta.el);
      }

      async function alPulsar(carta) {
        if (bloqueado || senal.aborted || carta.hecha || abiertas.includes(carta)) return;
        voltear(carta, true);
        ctx.sonar('toque');
        abiertas.push(carta);
        ctx.decir(carta.decir, { idioma: asignatura.idioma });
        if (abiertas.length < 2) return;

        bloqueado = true;
        const [a, b] = abiertas;
        abiertas = [];
        if (a.item.id === b.item.id) {
          seguidos = 0;
          a.hecha = b.hecha = true;
          a.el.classList.add('pareja');
          b.el.classList.add('pareja');
          ctx.celebrar?.(a.el, { cantidad: 6 });
          ctx.celebrar?.(b.el, { cantidad: 6 });
          await esperar(500, senal);
          ctx.sonar('acierto');
          const intentos = 1 + (fallos.get(a.item.id) || 0);
          const r = { item: a.item.id, acierto: intentos <= 2, intentos, confusiones: [], modo: 'memoria' };
          resultados.push(r);
          ctx.alResultado(r);
          await ctx.decir(azar(comun.pareja));
          if (resultados.length === items.length) {
            await esperar(300, senal);
            return resolver(resultados);
          }
        } else {
          // No son pareja: se vuelven a tapar con calma (nunca como un error).
          seguidos++;
          for (const c of [a, b]) fallos.set(c.item.id, (fallos.get(c.item.id) || 0) + 1);
          ctx.sonar('casi');
          await esperar(1300, senal);
          voltear(a, false);
          voltear(b, false);
          if (avisos++ % 3 === 0) ctx.decir(comun.memoriaCasi);
          if (seguidos >= 3) await ayuda();
        }
        bloqueado = false;
      }

      // Ayuda: se asoma una pareja que aún no se ha encontrado.
      async function ayuda() {
        seguidos = 0;
        const pendientes = items.filter((it) => !cartas.find((c) => c.item.id === it.id && c.hecha));
        if (!pendientes.length || senal.aborted) return;
        const elegida = azar(pendientes).id;
        const par = cartas.filter((c) => c.item.id === elegida);
        for (const c of par) {
          voltear(c, true);
          animar(c.el, 'asoma');
        }
        await esperar(1600, senal);
        par.forEach((c) => voltear(c, false));
        await esperar(350, senal);
      }

      ctx.decir(comun.memoriaIntro);
    });
  },
};
