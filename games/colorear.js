// Juego «colorear»: pintar las partes de un dibujo del color que se pide («Pinta la puerta de color rojo»).
//
// Se elige un color de la paleta (se dice su nombre) y se toca la parte del dibujo. La parte que se pide late
// suavemente para que sepa dónde es; las demás partes se pueden pintar libremente, como en un cuaderno.
// Si la parte pedida se toca con otro color, no se pinta y se explica («Ese es el azul. ¡Busca el rojo!»);
// al segundo intento, el color bueno late en dorado. Nunca se borra nada ni se castiga.
// Cada ítem es un color (con su campo "color"); en cada dibujo se piden hasta 3 colores.
// La dificultad adaptativa pone más o menos colores de más en la paleta.
// Configuración opcional en la asignatura: "colorear": { "decir": "Pinta {parte} de color {decir}." }
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { rellenar } from '../core/frases.js';
import { LAMINAS, partesConNombreUnico } from '../ui/laminas.js';
import { crearLamina, crearPaleta } from '../ui/colorear.js';
import { trocear } from './clasificar.js';

const POR_LAMINA = 3;
const FRASE = 'Pinta {parte} de color {decir}.';
const conColor = (asignatura) => asignatura.items.filter((it) => it.color && it.decir);
const enEspanol = (asignatura) => !asignatura.idioma || asignatura.idioma.startsWith('es');

export const fraseColorear = (asignatura, parte, item) => rellenar(asignatura.colorear?.decir || FRASE, { ...item, parte: parte.nombre });

export default {
  id: 'colorear',
  icono: '🖍️',
  disponible: true,
  unicos: true,
  maxItems: 6,

  itemsValidos(asignatura) {
    return conColor(asignatura);
  },

  admite(asignatura) {
    return enEspanol(asignatura) && conColor(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.every((it) => it.color && it.decir);
  },

  frases(asignatura) {
    const frases = new Set();
    for (const lamina of LAMINAS) {
      for (const parte of partesConNombreUnico(lamina)) {
        for (const it of conColor(asignatura)) frases.add(fraseColorear(asignatura, parte, it));
      }
    }
    for (const it of conColor(asignatura)) frases.add(it.decir);
    return [...frases];
  },

  async jugar(ctx) {
    const items = [...new Map(ctx.items.map((i) => [i.id, i])).values()].filter((it) => it.color);
    const resultados = [];
    let desde = 0;
    for (const tam of trocear(items.length, POR_LAMINA)) {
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
  const lamina = azar(LAMINAS.filter((l) => partesConNombreUnico(l).length >= grupo.length));
  const objetivos = barajar(partesConNombreUnico(lamina)).slice(0, grupo.length).map((parte, k) => ({ parte, item: grupo[k] }));

  // Paleta: los colores pedidos y algunos más (según la dificultad).
  const extra = Math.max(1, (ctx.opciones ?? 3) - 1);
  const otros = barajar(conColor(asignatura).filter((it) => !grupo.includes(it))).slice(0, extra);
  const colores = barajar([...grupo, ...otros]).map((it) => ({ id: it.id, color: it.color, nombre: it.decir }));

  let elegido = null;
  let actual = 0;
  const fallos = new Map();
  const confusiones = new Map();
  const hechos = [];

  return new Promise((resolver) => {
    senal.addEventListener('abort', () => resolver(null), { once: true });

    const { lienzo, partes, pintar } = crearLamina(lamina, { alTocar });
    const paleta = crearPaleta(colores, (c) => {
      elegido = c;
      ctx.sonar('toque');
      ctx.decir(c.nombre, { idioma: asignatura.idioma });
    });
    const objetivo = () => objetivos[actual];
    const frase = () => fraseColorear(asignatura, objetivo().parte, objetivo().item);
    const hablar = () => objetivo() && ctx.decir(frase(), { idioma: asignatura.idioma });
    const pantalla = el('div.juego-colorear',
      el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
      el('div.zona-trazo', lienzo),
      paleta.nodo);
    contenedor.replaceChildren(pantalla);

    function pedir() {
      partes.forEach((n) => n.classList.remove('objetivo'));
      const o = objetivo();
      partes.get(o.parte.id).classList.add('objetivo');
      pantalla.dataset.frase = frase(); // para las notas del modo prueba
      pantalla.dataset.pedida = o.parte.id; // lo usa la prueba automática
      pantalla.dataset.color = o.item.id;
      hablar();
    }

    async function alTocar(parte, ev, nodo) {
      if (senal.aborted || actual >= objetivos.length) return;
      if (!elegido) {
        ctx.decir(comun.colorearElige);
        animar(paleta.nodo, 'bota');
        return;
      }
      const o = objetivo();
      if (parte.id !== o.parte.id) {
        // Otra parte: se pinta libremente (es un cuaderno de colorear).
        pintar(parte.id, elegido.color);
        ctx.sonar('toque');
        return;
      }
      if (elegido.id !== o.item.id) {
        const id = o.item.id;
        fallos.set(id, (fallos.get(id) || 0) + 1);
        confusiones.set(id, new Set([...(confusiones.get(id) || []), elegido.id]));
        ctx.sonar('casi');
        animar(nodo, 'casi');
        if (fallos.get(id) >= 2) {
          paleta.botones.get(id)?.classList.add('pista');
          ctx.decir(azar(comun.pista));
        } else {
          ctx.decir(rellenar(comun.colorearCasi, { elegido: elegido.nombre, decir: o.item.decir }));
        }
        return;
      }
      // ¡Bien!
      pintar(parte.id, elegido.color);
      nodo.classList.remove('objetivo');
      paleta.botones.forEach((b) => b.classList.remove('pista'));
      ctx.sonar('acierto');
      ctx.celebrar?.(nodo, { cantidad: 10 });
      const f = fallos.get(o.item.id) || 0;
      const r = {
        item: o.item.id, acierto: f === 0, intentos: 1 + f, confusiones: [...(confusiones.get(o.item.id) || [])], modo: 'colorear',
      };
      actual++;
      hechos.push(r);
      ctx.alResultado(r);
      await ctx.decir(azar(comun.acierto));
      if (senal.aborted) return;
      if (actual < objetivos.length) return pedir();
      ctx.celebrar?.(lienzo, { cantidad: 20 });
      await esperar(1100, senal);
      resolver(hechos);
    }

    pedir();
  });
}
