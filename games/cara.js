// Juego «cara» (emociones): monta la carita que piden con tres piezas: cejas, ojos y boca.
//
// La voz dice «Haz una cara triste». La cara está vacía y, al lado, hay tres filas de piezas (cejas, ojos y boca). Se toca una de cada
// fila y se ve cómo queda. Cuando están las tres: si todas valen, ¡bien!; si no, las que no valen se quitan con un «casi» (sin castigo)
// y las buenas se quedan. Tras el segundo error brillan las piezas buenas; al tercero se ponen solas.
// Niveles (`ctx.opciones` 2 a 5): más piezas entre las que elegir en cada fila.
// Cada ítem es una emoción con su carita: { "id": "triste", "carita": "triste", "decir": "triste", … } (piezas en ui/cuerpo.js).
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { crearCara, EMOCIONES_CARA, SLOTS_CARA, trozosDe, variantesCara } from '../ui/cuerpo.js';
import { asegurarYo, IDS_CARAS } from '../core/imagenes.js';

const valida = (it) => !!EMOCIONES_CARA[it.id] && !!it.carita;
export const fraseCara = (it) => `Haz una cara ${it.carita}.`;

export default {
  id: 'cara',
  icono: '😀',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura) {
    return asignatura.items.filter(valida);
  },

  admite(asignatura) {
    return !!asignatura.cara && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.length >= 1 && items.every(valida);
  },

  frases(asignatura) {
    return this.itemsValidos(asignatura).flatMap((it) => [fraseCara(it), it.decir]);
  },

  async jugar(ctx) {
    const resultados = [];
    await asegurarYo(IDS_CARAS.map((id) => `cara-${id}`));
    for (const item of ctx.items.filter(valida)) {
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
  const buena = trozosDe(item.id);
  const cuantas = Math.min(ctx.opciones || 3, 5);
  const elegido = {}; // slot -> variante puesta
  const fijas = new Set(); // slots ya acertados (no se quitan)
  let ponerEn = () => {}; // lo define la ronda (los botones se crean antes)
  const botones = {};
  const cabeza = el('div.cara-grande');
  const pintar = () => cabeza.replaceChildren(crearCara(elegido));
  const filas = SLOTS_CARA.map((slot) => {
    const variantes = variantesCara(slot);
    const opciones = barajar([buena[slot], ...barajar(variantes.filter((v) => v !== buena[slot])).slice(0, cuantas - 1)]);
    botones[slot] = opciones.map((v) => {
      const b = boton(crearCara({ [slot]: v }), () => ponerEn(slot, v), { clase: 'trozo-opcion', etiqueta: slot });
      b.dataset.slot = slot;
      b.dataset.variante = v;
      b.dataset.bueno = v === buena[slot] ? 'si' : 'no'; // lo usa la prueba automática
      return b;
    });
    return el('div.fila-trozos', { 'data-slot': slot }, botones[slot]);
  });
  const frase = fraseCara(item);
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });
  const pantalla = el('div.juego-cara', el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' }),
      // En los niveles bajos se ve la emoción que piden (quien no lee no tiene otra pista que la voz).
      (ctx.opciones || 3) <= 3 && item.emoji ? el('span.modelo-cara', crearVisual({ tipo: 'emoji', valor: item.emoji })) : null),
    el('div.mesa-cara', cabeza, el('div.filas-trozos', filas)));
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  pantalla.dataset.cara = item.id;
  contenedor.replaceChildren(pantalla);
  pintar();

  return new Promise((resolver) => {
    let fallos = 0;
    let ocupado = false;
    const confusiones = new Set();
    senal.addEventListener('abort', () => resolver(null), { once: true });

    function marcar(slot) {
      for (const b of botones[slot]) b.classList.toggle('elegida', b.dataset.variante === elegido[slot]);
    }

    ponerEn = poner;
    async function poner(slot, variante) {
      if (ocupado || fijas.has(slot)) return;
      ctx.sonar('toque');
      elegido[slot] = variante;
      marcar(slot);
      pintar();
      if (!SLOTS_CARA.every((s) => elegido[s])) return;
      ocupado = true;
      await comprobar();
      ocupado = false;
    }

    async function comprobar() {
      const mal = SLOTS_CARA.filter((s) => elegido[s] !== buena[s]);
      if (!mal.length) {
        ctx.sonar('acierto');
        ctx.celebrar?.(cabeza, { cantidad: 18 });
        await ctx.decir(`${item.decir[0].toUpperCase()}${item.decir.slice(1)}.`, { idioma: asignatura.idioma });
        await ctx.decir(azar(comun.acierto));
        await esperar(350, senal);
        return resolver({ item: item.id, acierto: fallos <= 1, intentos: 1 + fallos, confusiones: [...confusiones], modo: 'cara' });
      }
      fallos++;
      for (const s of mal) confusiones.add(`${s}:${elegido[s]}`);
      for (const s of SLOTS_CARA) if (!mal.includes(s)) fijas.add(s);
      ctx.sonar('casi');
      animar(cabeza, 'casi');
      await esperar(900, senal);
      if (fallos >= 3) {
        // Se ponen solas las que faltan, y se sigue.
        for (const s of mal) { elegido[s] = buena[s]; marcar(s); }
        pintar();
        await ctx.decir(comun.caraMira, { idioma: asignatura.idioma });
        await esperar(500, senal);
        return comprobar();
      }
      for (const s of mal) { delete elegido[s]; marcar(s); }
      pintar();
      if (fallos === 2) {
        for (const s of mal) botones[s].find((b) => b.dataset.bueno === 'si').classList.add('pista');
        ctx.decir(comun.caraMira, { idioma: asignatura.idioma });
      } else {
        ctx.decir(comun.caraCasi, { idioma: asignatura.idioma });
      }
    }

    hablar();
  });
}
