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
// Opcional, "relleno": parejas de cartas iguales que se añaden cuando el nivel pide más parejas de las que tiene la asignatura
// (solo hay 5 vocales). No son preguntas: no dan estrella ni cambian el progreso.
//   "relleno": { "campo": "forma" }                              las de los ítems sin cartas propias que tengan ese campo
//   "relleno": { "textos": [{ "texto": "M", "decir": "eme" }] }   letras u otros textos
//
// El azar también cuenta: tardar en encontrar una pareja no quiere decir que no la sepa. Por eso una pareja que costó se da por
// resuelta («neutro»): no lleva estrella, pero tampoco baja en el repaso ni impide ganar el nivel.
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { favoritos, fotosFamilia as fotosDeLaFamilia } from '../core/imagenes.js';
import { crearVisual, dorsoCarta } from '../ui/visual.js';
import { visualDe } from './elegir.js';

// Parejas por sesión según la dificultad (nivel 1 a 4): pocas al empezar y muchas solo en los niveles altos (en casa juega con 15 y se le da bien).
export const PAREJAS_POR_NIVEL = { 2: 4, 3: 6, 4: 10, 5: 15 };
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

/** Maneras de jugar de una asignatura: la suya de siempre, otras (`memoria.modos`: palabras, sílabas…) y, salvo `sinImagenes`, parejas de imágenes iguales. */
export function modosDe(asignatura) {
  const cfg = asignatura.memoria;
  if (!cfg) return [];
  const lista = [];
  if (cfg.etiqueta) lista.push({ id: 'normal', nombre: cfg.etiqueta.nombre, a: cfg.a, b: cfg.b });
  for (const m of cfg.modos || []) lista.push(m);
  if (cfg.etiqueta && !cfg.sinImagenes) lista.push({ id: 'imagenes', nombre: 'Imágenes' });
  return lista;
}

/** La asignatura con la configuración de una manera de jugar (para reutilizar `cartasDe`). */
function conModo(asignatura, modo) {
  if (!modo || !modo.a) return asignatura;
  return { ...asignatura, memoria: { ...asignatura.memoria, a: modo.a, b: modo.b } };
}

/** Pantalla previa: ¿con qué quiere jugar? Devuelve el id de la manera elegida o null. */
function elegirModo(ctx, modos) {
  const { contenedor, comun, senal, asignatura } = ctx;
  const gato = { tipo: 'emoji', valor: '🐱' };
  const colores = ['#7e8bff', '#f48fb1', '#4db6ac', '#ffb74d'];
  return new Promise((resolver) => {
    const opcion = (modo, k) => {
      // Cada opción enseña un ejemplo de sus dos cartas (A y A, o S y un sol; dos gatitos…): se distingue sin leer.
      const ejemplo = ctx.items.map((it) => cartasDe(conModo(asignatura, modo), it)).find(Boolean);
      const muestra = modo.id === 'imagenes' ? [gato, gato] : (ejemplo ? ejemplo.map((c) => c.visual) : []);
      const cartas = muestra.map((v) => el('span.mini-carta', crearVisual(v)));
      const b = boton([el('span.mini-cartas', ...cartas), el('b', modo.nombre)], () => { ctx.sonar('toque'); resolver(modo.id); }, { clase: 'opcion-memoria', etiqueta: modo.nombre });
      b.dataset.modo = modo.id; // lo usa la prueba automática
      b.style.setProperty('--color', colores[k % colores.length]);
      return b;
    };
    contenedor.replaceChildren(el('div.menu-memoria',
      el('div.enunciado', boton('🔊', () => ctx.decir(comun.memoriaElige), { clase: 'altavoz', etiqueta: 'Repetir' })),
      el('div.opciones-memoria', ...modos.map(opcion))));
    senal.addEventListener('abort', () => resolver(null), { once: true });
    ctx.decir(comun.memoriaElige);
  });
}

/** Parejas de relleno de una asignatura: [{ item: { id }, visual, decir }] (las dos cartas son iguales). Pura. */
export function rellenoDe(asignatura) {
  const cfg = asignatura.memoria?.relleno;
  if (!cfg) return [];
  if (cfg.textos) return cfg.textos.map((t) => ({ item: { id: `relleno-${t.texto}` }, visual: { tipo: 'texto', valor: t.texto }, decir: t.decir }));
  return asignatura.items.filter((it) => !cartasDe(asignatura, it) && it[cfg.campo] != null)
    .map((it) => ({ item: { id: `relleno-${it.id}` }, visual: visualDe(cfg.campo, it, undefined, { asignatura: asignatura.id }), decir: it.decir }))
    .filter((r) => r.visual);
}

/** Las dos cartas de un ítem, o null si le falta algo. `ejemplo` solo si se usa «ejemplo.…». */
export function cartasDe(asignatura, item, ejemplo = item.ejemplos?.[0], extra = {}) {
  const cfg = asignatura.memoria;
  if (!cfg) return null;
  const e = { asignatura: asignatura.id, ...extra };
  // «inicial»: la primera letra de la palabra del ítem (en «Primeras palabras»: la S y el sol).
  const inicial = inicialDe(item);
  const a = cartaDe(cfg.a, item, ejemplo, e, inicial);
  const b = cartaDe(cfg.b, item, ejemplo, e, inicial);
  if (!a || !b) return null;
  // Cada carta dice lo que se ve: la letra, o el dibujo (con la palabra de su ejemplo o del propio ítem).
  const decirDe = (ruta) => (ruta === 'inicial' ? inicial.toLowerCase()
    : ruta === 'silaba' ? primeraSilaba(item)
    : ruta.startsWith('ejemplo') ? (ejemplo?.palabra || item.decir || item.id) : (item.decir || item.id));
  return [{ visual: a, decir: decirDe(cfg.a) }, { visual: b, decir: decirDe(cfg.b) }];
}

// Además de los campos de «elegir»: «inicial» (la primera letra), «silaba» (la primera sílaba) y «minuscula» (la palabra en minúsculas).
function cartaDe(ruta, item, ejemplo, extra, inicial) {
  if (ruta === 'inicial') return inicial ? { tipo: 'texto', valor: inicial } : null;
  if (ruta === 'silaba') return primeraSilaba(item) ? { tipo: 'texto', valor: primeraSilaba(item).toUpperCase() } : null;
  if (ruta === 'minuscula') return item.texto ? { tipo: 'texto', valor: String(item.texto).toLowerCase() } : null;
  return visualDe(ruta, item, ejemplo, extra);
}

/** Primera sílaba de la palabra de un ítem, o '' si no tiene. */
function primeraSilaba(item) {
  return String(item.silabas?.[0] || '').toLowerCase();
}

/** Primera letra (mayúscula) de la palabra de un ítem, o '' si no tiene. */
function inicialDe(item) {
  return String(item.texto || '').trim().charAt(0).toUpperCase();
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

  /** Ítems que no pueden jugar juntos comparten clave (en «Letras» de Primeras palabras: la inicial). */
  claveUnica: (asignatura, item) => (asignatura.memoria?.a === 'inicial' ? inicialDe(item) : item.id),
  admiteItems(asignatura, items) {
    const iniciales = asignatura.memoria?.a === 'inicial';
    return items.length >= 2 && new Set(items.map((i) => i.id)).size === items.length
      && (!iniciales || new Set(items.map(inicialDe)).size === items.length) // dos palabras con la misma inicial se confundirían
      && items.every((it) => cartasDe(asignatura, it));
  },

  frases(asignatura) {
    const frases = [];
    const maneras = [asignatura, ...(asignatura.memoria?.modos || []).map((m) => conModo(asignatura, m))];
    for (const asig of maneras) {
      for (const it of this.itemsValidos(asignatura)) {
        for (const ej of it.ejemplos?.length ? it.ejemplos : [undefined]) {
          frases.push(...(cartasDe(asig, it, ej)?.map((c) => c.decir) || []));
        }
      }
    }
    frases.push(...rellenoDe(asignatura).map((r) => r.decir));
    return frases;
  },

  async jugar(ctx) {
    const { asignatura, contenedor, comun, senal } = ctx;
    let items = [...new Map(ctx.items.map((i) => [i.id, i])).values()]
      .filter((it) => cartasDe(asignatura, it));
    // Con letra + dibujo de la palabra, cada inicial sale una sola vez (si no, la S valdría para el sol y para el sapo).
    if (asignatura.memoria.a === 'inicial') items = [...new Map(items.map((i) => [inicialDe(i), i])).values()];
    if (items.length < 2) return [];

    // Si la asignatura lo permite (números, letras, colores), primero elige: la suya de siempre o parejas de imágenes iguales.
    let asigJuego = asignatura;
    const modos = modosDe(asignatura);
    const modo = modos.length > 1 ? await elegirModo(ctx, modos) : 'normal';
    if (!modo) return [];
    const manera = modos.find((m) => m.id === modo);
    // Otra manera (palabras, sílabas…): sus propias cartas; dos palabras con la misma sílaba inicial se confundirían.
    if (manera?.a) {
      const asig = conModo(asignatura, manera);
      items = items.filter((it) => cartasDe(asig, it));
      if (manera.a === 'silaba') items = [...new Map(items.map((i) => [primeraSilaba(i), i])).values()];
      if (items.length < 2) return [];
      asigJuego = asig;
    }
    const fotosFamilia = [...fotosDeLaFamilia(), ...favoritos()]; // fotos de la familia y personajes
    const extra = {
      contar: azar(fotosFamilia.length && Math.random() < 0.4
        ? [{ imagen: azar(fotosFamilia) }] : [{ emoji: azar(asignatura.emojisContar || ['⭐']) }]),
    };
    const relleno = ctx.elegido && modo === 'normal' ? barajar(rellenoDe(asignatura)).slice(0, Math.max(0, (PAREJAS_POR_NIVEL[ctx.opciones] ?? 0) - items.length)) : [];
    const cartas = modo === 'imagenes' ? cartasImagenes(asignatura, items, fotosFamilia) : barajar(items.flatMap((item) => {
      const ejemplo = item.ejemplos?.length ? azar(item.ejemplos) : undefined;
      return cartasDe(asigJuego, item, ejemplo, extra).map((c) => ({ ...c, item }));
    }).concat(relleno.flatMap((r) => [{ ...r }, { ...r }])));
    const parejas = cartas.length / 2;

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
      let encontradas = 0;
      let abiertas = [];
      let bloqueado = false;
      let seguidos = 0; // fallos seguidos (para la ayuda)
      let avisos = 0;
      senal.addEventListener('abort', () => resolver(resultados), { once: true });

      const voltear = (carta, arriba) => carta.el.classList.toggle('volteada', arriba);

      for (const carta of cartas) {
        carta.el = el('button.carta', { type: 'button', 'aria-label': 'Carta' },
          el('span.carta-interior',
            el('span.cara.dorso', { 'aria-hidden': 'true' }, dorsoCarta()),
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
          if (items.includes(a.item)) { // las de relleno no son preguntas
            const r = { item: a.item.id, acierto: intentos <= 2, neutro: intentos > 2, intentos, confusiones: [], modo: 'memoria' };
            resultados.push(r);
            ctx.alResultado(r);
          }
          if (++encontradas === parejas) {
            await ctx.decir(azar(comun.pareja));
            await esperar(300, senal);
            return resolver(resultados);
          }
          // Se puede seguir jugando mientras suena la felicitación (no hay que esperar a la voz).
          bloqueado = false;
          ctx.decir(azar(comun.pareja));
          return;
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
        const pendientes = cartas.filter((c) => !c.hecha);
        if (!pendientes.length || senal.aborted) return;
        const elegida = azar(pendientes).item.id;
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
