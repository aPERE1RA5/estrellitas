// Juego «muñeco» (cuerpo humano): completa el muñeco arrastrando cada pieza a su hueco (músculos, huesos u órganos).
//
// El muñeco tiene los huecos vacíos y, al lado, las piezas revueltas. Al soltar una en su hueco se queda y se dice su nombre; en otro
// hueco vuelve con un «casi» (sin castigo). Tras el segundo error con una pieza, ella y su hueco brillan; al tercero va sola.
// Niveles (`ctx.opciones` 2 a 5): más piezas; el hueco lleva el color de su pieza solo en el primero; y en los dos últimos la voz pide
// una pieza por su nombre («Pon el bíceps») y solo esa se puede mover.
// Cada ítem de la asignatura es una pieza: { "id": "biceps", "figura": "musculos", "decir": "el bíceps", … } (figuras en ui/cuerpo.js).
// Los pares (los dos bíceps) son dos piezas con el mismo nombre y valen en cualquiera de sus huecos. Un ítem cuenta cuando están todas colocadas.
// Configuración en la asignatura: "muneco": { "decir": "Pon cada pieza en su sitio." }
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { sabido } from '../core/acierto.js';
import { arrastrable } from '../ui/arrastrar.js';
import { crearFigura, crearPieza, parteLlena, FIGURAS, IDS_FIGURAS } from '../ui/cuerpo.js';
import { asegurarYo, urlYo } from '../core/imagenes.js';

const DECIR = 'Pon cada pieza en su sitio.';
const PIEZAS_POR_NIVEL = { 2: 2, 3: 3, 4: 4, 5: 6 }; // el cuerpo es `suave` (ver opcionesDeNivel): sus niveles 1 y 2 son 2 piezas
const valida = (it) => !!FIGURAS[it.figura]?.piezas[it.id] && !!it.decir;
export const fraseMuneco = (it) => `Pon ${it.decir} en su sitio.`;

export default {
  id: 'muneco',
  icono: '🧍',
  disponible: true,
  unicos: true,
  maxItems: 7,
  itemsPara: (opciones) => PIEZAS_POR_NIVEL[opciones] ?? 4,

  /** Sin opciones: todas las piezas (para listas y comprobaciones). Con opciones (una sesión): las de UNA figura al azar. */
  itemsValidos(asignatura, { opciones } = {}) {
    const todas = asignatura.items.filter(valida);
    if (opciones == null) return todas;
    const figuras = IDS_FIGURAS.filter((f) => todas.filter((it) => it.figura === f).length >= 3);
    const f = azar(figuras);
    return f ? todas.filter((it) => it.figura === f) : todas;
  },

  admite(asignatura) {
    return !!asignatura.muneco && IDS_FIGURAS.some((f) => asignatura.items.filter((it) => valida(it) && it.figura === f).length >= 3);
  },

  admiteItems(asignatura, items) {
    return items.length >= 2 && items.every(valida) && new Set(items.map((i) => i.figura)).size === 1;
  },

  frases(asignatura) {
    return [asignatura.muneco?.decir || DECIR, ...asignatura.items.filter(valida).flatMap((it) => [it.decir, fraseMuneco(it)])];
  },

  async jugar(ctx) {
    const todos = [...new Map(ctx.items.map((i) => [i.id, i])).values()].filter(valida);
    if (todos.length < 2) return [];
    // Un muñeco por sesión: el de la figura con más piezas pedidas.
    const figura = IDS_FIGURAS.map((f) => [f, todos.filter((i) => i.figura === f)]).sort((a, b) => b[1].length - a[1].length)[0];
    await asegurarYo([`cuerpo-${figura[0]}`]);
    const r = await ronda(ctx, figura[0], figura[1]);
    return r || [];
  },
};

function ronda(ctx, figura, grupo) {
  const { asignatura, contenedor, comun, senal } = ctx;
  const nivelAlto = (ctx.opciones || 3) >= 4; // la voz pide cada pieza por su nombre
  const sinColor = (ctx.opciones || 3) >= 3; // el hueco ya no lleva el color de su pieza
  const skin = urlYo(`cuerpo-${figura}`);
  const { nodo: svgFigura, huecos } = crearFigura(figura, { ayuda: sinColor ? 'contorno' : 'color' });
  const piezas = [];
  for (const item of grupo) {
    FIGURAS[figura].piezas[item.id].partes.forEach((_, k) => {
      const nodo = el('div.pieza-cuerpo-caja.rebota', crearPieza(figura, item.id, k, { skin }));
      nodo.dataset.pieza = item.id; // lo usa la prueba automática
      nodo.style.setProperty('--i', piezas.length);
      piezas.push({ item, k, nodo, puesta: false });
    });
  }
  const figuraCaja = el('div.figura-caja', svgFigura);
  const bandeja = el('div.bandeja-cuerpo', barajar(piezas).map((p) => p.nodo));
  const frase = asignatura.muneco?.decir || DECIR;
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });
  const pantalla = el('div.juego-muneco', el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    el('div.mesa-muneco', figuraCaja, bandeja));
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  pantalla.dataset.figura = figura;
  contenedor.replaceChildren(pantalla);

  // Las piezas sueltas se ven del tamaño del muñeco (como mínimo 64 px en su lado menor).
  const medir = () => {
    const alto = svgFigura.getBoundingClientRect().height;
    const k = alto && FIGURAS[figura].vista[3] ? alto / FIGURAS[figura].vista[3] : 1.4;
    for (const p of piezas) {
      const sv = p.nodo.firstChild;
      const [w, h] = [Number(sv.dataset.ancho), Number(sv.dataset.alto)];
      const s = Math.min(3.2, Math.max(k, 64 / Math.min(w, h)));
      // Una pieza muy fina (la columna) sigue siendo fácil de coger: la caja mide 64 px como mínimo y el dibujo queda centrado.
      p.nodo.style.width = `${Math.max(64, Math.round(w * s))}px`;
      p.nodo.style.height = `${Math.max(64, Math.round(h * s))}px`;
    }
  };
  requestAnimationFrame(medir);

  return new Promise((resolver) => {
    const fallos = new Map();
    const confusiones = new Map();
    const pendientes = new Set(grupo.map((i) => i.id));
    let turno = null; // en los niveles altos: el ítem que se pide ahora
    let ocupado = false;
    senal.addEventListener('abort', () => resolver(null), { once: true });

    const huecoLibre = (item) => huecos.find((h) => h.id === item.id && !h.lleno);
    const faltan = (item) => piezas.filter((p) => p.item.id === item.id && !p.puesta).length;

    function pedir() {
      if (!nivelAlto) return;
      turno = barajar(grupo.filter((i) => pendientes.has(i.id)))[0] || null;
      for (const p of piezas) p.nodo.classList.toggle('apagada', !!turno && p.item.id !== turno.id && !p.puesta);
      if (turno) ctx.decir(fraseMuneco(turno), { idioma: asignatura.idioma });
    }

    function colocar(pieza, hueco) {
      hueco.lleno = true;
      pieza.puesta = true;
      hueco.nodo.classList.add('lleno');
      svgFigura.append(...parteLlena(figura, pieza.item.id, hueco.k, { skin }));
      pieza.nodo.remove();
      huecos.forEach((h) => h.nodo.classList.remove('pista'));
      ctx.sonar('toque');
      ctx.decir(pieza.item.decir, { idioma: asignatura.idioma });
      if (!faltan(pieza.item)) {
        pendientes.delete(pieza.item.id);
        const f = fallos.get(pieza.item.id) || 0;
        const r = { item: pieza.item.id, acierto: sabido(f, grupo.length), intentos: 1 + f, confusiones: [...(confusiones.get(pieza.item.id) || [])], modo: 'muneco' };
        ctx.alResultado(r);
        resultados.push(r);
        if (!pendientes.size) return terminar();
        if (nivelAlto) pedir();
      }
    }
    const resultados = [];

    async function equivocar(pieza, hueco) {
      const id = pieza.item.id;
      fallos.set(id, (fallos.get(id) || 0) + 1);
      confusiones.set(id, new Set([...(confusiones.get(id) || []), hueco.id]));
      ctx.sonar('casi');
      animar(pieza.nodo, 'casi');
      const n = fallos.get(id);
      const buena = huecoLibre(pieza.item);
      if (n === 2 && buena) {
        pieza.nodo.classList.add('pista');
        buena.nodo.classList.add('pista');
        ctx.decir(comun.munecoMira, { idioma: asignatura.idioma });
      } else if (n >= 3 && buena) {
        ocupado = true;
        buena.nodo.classList.add('pista');
        await ctx.decir(comun.munecoMira, { idioma: asignatura.idioma });
        await esperar(500, senal);
        pieza.nodo.classList.remove('pista');
        colocar(pieza, buena);
        ocupado = false;
      } else {
        ctx.decir(comun.munecoCasi, { idioma: asignatura.idioma });
      }
    }

    // El hueco libre más cercano al dedo (o al lápiz), si está a pocos píxeles.
    function huecoCerca(ev) {
      let mejor = null;
      for (const h of huecos) {
        if (h.lleno) continue;
        const r = h.nodo.getBoundingClientRect();
        const dx = Math.max(r.left - ev.clientX, 0, ev.clientX - r.right);
        const dy = Math.max(r.top - ev.clientY, 0, ev.clientY - r.bottom);
        const d = Math.hypot(dx, dy);
        const centro = Math.hypot(ev.clientX - (r.left + r.right) / 2, ev.clientY - (r.top + r.bottom) / 2);
        if (d <= 18 && (!mejor || d < mejor.d || (d === mejor.d && centro < mejor.centro))) mejor = { h, d, centro };
      }
      return mejor?.h || null;
    }

    for (const pieza of piezas) {
      arrastrable(pieza.nodo, {
        puede: () => !ocupado && !pieza.puesta && !pieza.nodo.classList.contains('apagada'),
        alSoltar: (ev, { movido }) => {
          if (ocupado || pieza.puesta) return;
          if (!movido) return ctx.decir(pieza.item.decir, { idioma: asignatura.idioma });
          const hueco = huecoCerca(ev);
          if (!hueco) return;
          if (hueco.id === pieza.item.id) colocar(pieza, hueco);
          else equivocar(pieza, hueco);
        },
      });
      // Una pieza apagada (no es la que se pide) solo repite la petición.
      pieza.nodo.addEventListener('pointerdown', () => {
        if (pieza.nodo.classList.contains('apagada') && turno) ctx.decir(fraseMuneco(turno), { idioma: asignatura.idioma });
      });
    }

    async function terminar() {
      ctx.sonar('acierto');
      ctx.celebrar?.(figuraCaja, { cantidad: 18 });
      await ctx.decir(azar(comun.acierto));
      await esperar(350, senal);
      resolver(resultados);
    }

    if (nivelAlto) pedir();
    else hablar();
  });
}
