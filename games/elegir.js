// Juego "elegir": se dice una pregunta y hay que tocar la opción correcta.
//
// Se configura en el JSON de la asignatura con "elegir":
//   "elegir": {
//     "opciones": 3,
//     "modos": [
//       { "id": "donde", "decir": "¿Dónde está la {decir}?", "opcion": "texto" },
//       { "id": "empieza", "decir": "¿Con qué letra empieza {ejemplo.palabra}?",
//         "estimulo": "ejemplo.emoji", "opcion": "texto" }
//     ]
//   }
// - "decir": frase que se dice; {campo} se sustituye por el campo del ítem
//   y {ejemplo.campo} por un ejemplo al azar del ítem.
// - "estimulo" (opcional): qué se enseña grande arriba.
// - "opcion": qué se enseña en cada botón.
//   Ambos son "texto" | "emoji" | "color" | "forma" | "cantidad", o "ejemplo.<campo>".
// Un modo solo se usa con los ítems que tienen todos los campos que nombra.

import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { rellenar, leerRuta } from '../core/frases.js';
import { urlImagen, claveItem, claveEjemplo, favoritos } from '../core/imagenes.js';

const TIPO_DE_CAMPO = { palabra: 'texto', texto: 'texto', emoji: 'emoji', color: 'color', forma: 'forma', cantidad: 'cantidad' };

/**
 * Convierte una ruta del JSON ("texto", "ejemplo.emoji"…) en un visual.
 * Si la familia ha subido un dibujo para ese emoji, se usa el dibujo;
 * si no, el emoji de la app.
 * extra: { asignatura (id), contar: { emoji } | { imagen } }
 */
export function visualDe(ruta, item, ejemplo, extra = {}) {
  if (!ruta) return null;
  const partes = ruta.split('.');
  const deEjemplo = partes[0] === 'ejemplo';
  const fuente = deEjemplo ? ejemplo : item;
  const campo = partes.at(-1);
  const valor = fuente?.[campo];
  if (valor == null || valor === '') return null;
  if (campo === 'emoji' && extra.asignatura) {
    const url = urlImagen(deEjemplo ? claveEjemplo(extra.asignatura, item.id, ejemplo) : claveItem(extra.asignatura, item.id));
    if (url) return { tipo: 'imagen', valor: url, clave: `emoji:${valor}` };
  }
  const v = { tipo: TIPO_DE_CAMPO[campo] || 'texto', valor };
  if (v.tipo === 'cantidad') Object.assign(v, extra.contar || { emoji: '⭐' });
  return v;
}

const camposPlantilla = (plantilla) => [...plantilla.matchAll(/\{([\w.]+)\}/g)].map((m) => m[1]);

function usaEjemplo(modo) {
  return [modo.decir, modo.estimulo || '', modo.opcion].some((t) => t.includes('ejemplo.'));
}

/** ¿Se puede usar este modo con este ítem? */
export function modoValido(modo, item) {
  const ejemplo = item.ejemplos?.[0];
  if (usaEjemplo(modo) && !ejemplo) return false;
  const datos = { ...item, ejemplo };
  if (camposPlantilla(modo.decir).some((c) => leerRuta(datos, c) == null)) return false;
  if (modo.estimulo && !visualDe(modo.estimulo, item, ejemplo)) return false;
  return !!visualDe(modo.opcion, item, ejemplo);
}

// Dos opciones no pueden verse iguales (un dibujo propio cuenta como su emoji).
const clave = (v) => v.clave || `${v.tipo}:${v.valor}`;

export default {
  id: 'elegir',
  icono: '👆',
  disponible: true,

  admite(asignatura) {
    const modos = asignatura.elegir?.modos || [];
    return modos.some((m) => asignatura.items.filter((it) => modoValido(m, it)).length >= 2);
  },

  /** Todas las frases que puede decir este juego con esta asignatura (para grabarlas). */
  frases(asignatura) {
    const frases = [];
    for (const modo of asignatura.elegir?.modos || []) {
      for (const item of asignatura.items) {
        if (!modoValido(modo, item)) continue;
        const ejemplos = usaEjemplo(modo) ? item.ejemplos : [undefined];
        for (const ejemplo of ejemplos) frases.push(rellenar(modo.decir, { ...item, ejemplo }));
      }
    }
    return frases;
  },

  async jugar(ctx) {
    const resultados = [];
    for (const item of ctx.items) {
      if (ctx.senal.aborted) break;
      const r = await pregunta(ctx, item);
      if (!r) break;
      resultados.push(r);
      ctx.alResultado(r);
    }
    return resultados;
  },
};

async function pregunta(ctx, item) {
  const { asignatura, contenedor, comun, senal } = ctx;
  const config = asignatura.elegir;

  // 1. Elegir un modo válido para el ítem (y que tenga al menos un distractor).
  const candidatos = config.modos
    .filter((m) => modoValido(m, item))
    .map((m) => ({ m, otros: asignatura.items.filter((o) => o.id !== item.id && modoValido(m, o)) }))
    .filter((x) => x.otros.length);
  if (!candidatos.length) return { item: item.id, acierto: true, intentos: 0, confusiones: [], omitido: true };
  const { m: modo, otros } = azar(candidatos);

  const ejemplo = item.ejemplos?.length ? azar(item.ejemplos) : undefined;
  // Para contar: a veces con sus dibujos favoritos, si hay; si no, con emojis.
  const favs = favoritos();
  const contar = favs.length && Math.random() < 0.6
    ? { imagen: azar(favs) }
    : { emoji: item.emojiContar || (asignatura.emojisContar ? azar(asignatura.emojisContar) : '⭐') };
  const extra = { asignatura: asignatura.id, contar };

  // 2. Opciones: la correcta y distractores distintos a la vista.
  const correcta = { item, visual: visualDe(modo.opcion, item, ejemplo, extra) };
  const usados = new Set([clave(correcta.visual)]);
  const opciones = [correcta];
  const total = Math.min(modo.opciones || config.opciones || 3, otros.length + 1);
  for (const o of barajar(otros)) {
    if (opciones.length >= total) break;
    const ej = o.ejemplos?.length ? azar(o.ejemplos) : undefined;
    const v = visualDe(modo.opcion, o, ej, extra);
    if (!v || usados.has(clave(v))) continue;
    usados.add(clave(v));
    opciones.push({ item: o, visual: v });
  }

  // 3. Dibujar.
  const frase = rellenar(modo.decir, { ...item, ejemplo });
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });
  const altavoz = boton('🔊', () => hablar(), { clase: 'altavoz', etiqueta: 'Repetir' });
  const estimulo = modo.estimulo ? visualDe(modo.estimulo, item, ejemplo, extra) : null;

  const zonaOpciones = el(`div.opciones.n${opciones.length}`);
  const pantalla = el('div.juego-elegir',
    el('div.enunciado', estimulo ? el('div.estimulo', crearVisual(estimulo)) : null, altavoz),
    zonaOpciones);
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let intentos = 0;
    let terminado = false;
    const confusiones = [];
    senal.addEventListener('abort', () => resolver(null), { once: true });

    for (const op of barajar(opciones)) {
      const b = boton(crearVisual(op.visual), async () => {
        if (terminado || b.classList.contains('descartada')) return;
        intentos++;
        if (op === correcta) {
          terminado = true;
          ctx.callar();
          ctx.sonar('acierto');
          b.classList.add('bien');
          zonaOpciones.classList.add('resuelto');
          await ctx.decir(azar(intentos === 1 ? comun.acierto : comun.aciertoTarde));
          await esperar(350, senal);
          resolver({ item: item.id, acierto: intentos === 1, intentos, confusiones, modo: modo.id });
        } else {
          // Nunca castiga: la opción se aparta con suavidad y se anima a seguir.
          ctx.sonar('casi');
          animar(b, 'casi');
          b.classList.add('descartada');
          if (!confusiones.includes(op.item.id)) confusiones.push(op.item.id);
          await ctx.decir(azar(comun.casi));
          if (!terminado && !senal.aborted) hablar();
        }
      }, { clase: 'opcion' });
      zonaOpciones.append(b);
    }
    animar(pantalla, 'entra');
    hablar();
  });
}
