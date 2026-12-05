// Juego «lugar» (nociones espaciales): «Pon el gato encima de la caja». Se arrastra el animal al sitio que se pide:
// encima, debajo, dentro, a la izquierda o a la derecha de la caja.
//
// La caja está en el centro y a su alrededor hay cinco sitios de color suave (los cinco, siempre, para que no se adivine por
// descarte). Si se suelta en otro, vuelve con un «casi»; al segundo fallo, el animal va solo (volando) al sitio bueno mientras se
// dice dónde está y se queda ahí brillando. Un toque sobre el animal también lo lleva, para quien aún no arrastra bien.
// Cada ítem es una noción: { "id": "arriba", "decir": "arriba", "lugar": { "zona": "arriba", "frase": "encima de" } }
// Configuración en la asignatura: "lugar": { "animales": [ { "emoji": "🐱", "nombre": "el gato" } ], "ancla": "📦" }
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { trocear } from './clasificar.js';
import { crearVisual } from '../ui/visual.js';
import { arrastrable, dentroDe } from '../ui/arrastrar.js';
import { hayEfectos, mover } from '../ui/efectos.js';

const ZONAS = ['arriba', 'izquierda', 'dentro', 'derecha', 'abajo'];
const valida = (it) => ZONAS.includes(it.lugar?.zona) && !!it.lugar?.frase;
const NIVEL = { arriba: 2, abajo: 2, dentro: 2, izquierda: 3, derecha: 3 };
const MAX_NIVEL = { 2: 2, 3: 3, 4: 3, 5: 3 };
const PASOS_POR_NIVEL = { 2: 1, 3: 1, 4: 2, 5: 3 }; // cuántas cosas se piden a la vez
const fraseLugar = (animal, it) => `Pon ${animal.nombre} ${it.lugar.frase} la caja.`;

export default {
  id: 'lugar',
  icono: '📦',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura, { opciones } = {}) {
    return asignatura.items.filter((it) => valida(it) && (opciones == null || NIVEL[it.lugar.zona] <= (MAX_NIVEL[opciones] ?? 3)));
  },

  admite(asignatura) {
    return (asignatura.lugar?.animales?.length || 0) >= 3 && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.every(valida);
  },

  frases(asignatura) {
    const f = [];
    for (const it of asignatura.items.filter(valida)) for (const a of asignatura.lugar.animales) f.push(fraseLugar(a, it));
    return f;
  },

  async jugar(ctx) {
    const resultados = [];
    // Dificultad: en los niveles altos se piden varias cosas a la vez («pon el gato encima y el perro debajo»).
    const k = PASOS_POR_NIVEL[ctx.opciones] ?? 1;
    let desde = 0;
    for (const tam of trocear(ctx.items.length, k)) {
      if (ctx.senal.aborted) break;
      const rs = await ronda(ctx, ctx.items.slice(desde, desde + tam));
      desde += tam;
      if (!rs) break;
      for (const r of rs) {
        resultados.push(r);
        ctx.alResultado(r);
      }
    }
    return resultados;
  },
};

const unir = (partes) => (partes.length > 1 ? `${partes.slice(0, -1).join(', ')} y ${partes.at(-1)}` : partes[0]);

function ronda(ctx, grupo) {
  const { asignatura, contenedor, comun, senal } = ctx;
  const animales = barajar(asignatura.lugar.animales).slice(0, grupo.length);
  const ancla = asignatura.lugar.ancla || '📦';
  const frase = `Pon ${unir(grupo.map((it, k) => `${animales[k].nombre} ${it.lugar.frase} la caja`))}.`;
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });

  const sitios = Object.fromEntries(ZONAS.map((z) => {
    const s = el(`div.sitio-lugar.${z}`, z === 'dentro' ? el('div.caja-lugar', crearVisual({ tipo: 'emoji', valor: ancla })) : null);
    s.dataset.zona = z; // lo usa la prueba automática
    return [z, s];
  }));
  const piezas = grupo.map((it, k) => {
    const nodo = el('div.pieza-lugar', crearVisual({ tipo: 'emoji', valor: animales[k].emoji }));
    nodo.dataset.animal = animales[k].emoji;
    nodo.dataset.zona = it.lugar.zona; // lo usa la prueba automática
    return { item: it, animal: animales[k], nodo, fallos: 0, puesta: false };
  });
  const escena = el('div.escena-lugar', ...ZONAS.map((z) => sitios[z]));
  const pantalla = el('div.juego-lugar',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    escena,
    el('div.mesa-lugar', piezas.map((p) => p.nodo)));
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  pantalla.dataset.zona = grupo[0].lugar.zona; // lo usa la prueba automática
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let ocupado = false;
    senal.addEventListener('abort', () => resolver(null), { once: true });

    const resultado = (p) => ({ item: p.item.id, acierto: p.fallos <= 1, intentos: 1 + p.fallos, confusiones: [], modo: 'lugar' });

    async function ponerEn(p, { guiado = false } = {}) {
      ocupado = true;
      const destino = sitios[p.item.lugar.zona];
      if (guiado && hayEfectos()) {
        const a = p.nodo.getBoundingClientRect();
        const b = destino.getBoundingClientRect();
        mover(p.nodo, [{ translate: '0 0' }, { translate: `${b.left + b.width / 2 - a.left - a.width / 2}px ${b.top + b.height / 2 - a.top - a.height / 2}px` }],
          { duration: 1000, fill: 'forwards' });
        await esperar(1050, senal);
      }
      p.nodo.getAnimations?.().forEach((x) => x.cancel());
      destino.append(p.nodo);
      p.nodo.classList.add('puesta');
      destino.classList.add('ocupado');
      destino.classList.remove('pista');
      p.puesta = true;
      ocupado = false;
    }

    async function terminarSiToca() {
      if (piezas.some((p) => !p.puesta)) return;
      ctx.sonar('acierto');
      ctx.celebrar?.(escena, { cantidad: 16 });
      await ctx.decir(azar(comun.acierto));
      await esperar(350, senal);
      resolver(piezas.map(resultado));
    }

    async function acertar(p) {
      await ponerEn(p);
      ctx.sonar('toque');
      await terminarSiToca();
    }

    async function fallar(p) {
      p.fallos++;
      ctx.sonar('casi');
      animar(p.nodo, 'casi');
      if (p.fallos === 2) {
        ocupado = true;
        sitios[p.item.lugar.zona].classList.add('pista');
        await ctx.decir(comun.lugarMira);
        ocupado = false;
        await ponerEn(p, { guiado: true });
        await ctx.decir(`${p.animal.nombre[0].toUpperCase()}${p.animal.nombre.slice(1)} ${p.item.lugar.frase} la caja.`, { idioma: asignatura.idioma });
        ctx.sonar('toque');
        await esperar(400, senal);
        return terminarSiToca();
      }
      ctx.decir(comun.lugarCasi);
    }

    for (const p of piezas) {
      arrastrable(p.nodo, {
        puede: () => !ocupado && !p.puesta,
        alSoltar: (ev, { movido }) => {
          if (!movido) return ctx.decir(p.animal.nombre, { idioma: asignatura.idioma });
          const z = ZONAS.find((k) => dentroDe(ev, sitios[k], 6));
          if (!z) return;
          if (z === p.item.lugar.zona) acertar(p);
          else fallar(p);
        },
      });
    }
    hablar();
  });
}
