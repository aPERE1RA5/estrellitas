// Juego «lugar» (nociones espaciales): «Pon el gato encima de la caja». Se arrastra el animal al sitio que se pide:
// encima, debajo, dentro, a la izquierda o a la derecha de la caja.
//
// La caja está en el centro y a su alrededor hay cinco sitios de color suave (los cinco, siempre, para que no se adivine por
// descarte). Si se suelta en otro, vuelve con un «casi»; al segundo fallo, el animal va solo (volando) al sitio bueno mientras se
// dice dónde está y se queda ahí brillando. Un toque sobre el animal también lo lleva, para quien aún no arrastra bien.
// Cada ítem es una noción: { "id": "arriba", "decir": "arriba", "lugar": { "zona": "arriba", "frase": "encima de" } }
// Configuración en la asignatura: "lugar": { "animales": [ { "emoji": "🐱", "nombre": "el gato" } ], "ancla": "📦" }
import { el, boton, esperar, azar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { arrastrable, dentroDe } from '../ui/arrastrar.js';
import { hayEfectos, mover } from '../ui/efectos.js';

const ZONAS = ['arriba', 'izquierda', 'dentro', 'derecha', 'abajo'];
const valida = (it) => ZONAS.includes(it.lugar?.zona) && !!it.lugar?.frase;
const NIVEL = { arriba: 2, abajo: 2, dentro: 2, izquierda: 3, derecha: 3 };
const MAX_NIVEL = { 2: 2, 3: 3, 4: 3, 5: 3 };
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
  const animal = azar(asignatura.lugar.animales);
  const ancla = asignatura.lugar.ancla || '📦';
  const zona = item.lugar.zona;
  const frase = fraseLugar(animal, item);
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });

  const sitios = Object.fromEntries(ZONAS.map((z) => {
    const s = el(`div.sitio-lugar.${z}`, z === 'dentro' ? el('div.caja-lugar', crearVisual({ tipo: 'emoji', valor: ancla })) : null);
    s.dataset.zona = z; // lo usa la prueba automática
    return [z, s];
  }));
  const pieza = el('div.pieza-lugar', crearVisual({ tipo: 'emoji', valor: animal.emoji }));
  pieza.dataset.animal = animal.emoji;
  const escena = el('div.escena-lugar', ...ZONAS.map((z) => sitios[z]));
  const pantalla = el('div.juego-lugar',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    escena,
    el('div.mesa-lugar', pieza));
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  pantalla.dataset.zona = zona; // lo usa la prueba automática
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let fallos = 0;
    let ocupado = false;
    senal.addEventListener('abort', () => resolver(null), { once: true });

    async function ponerEn(z, { guiado = false } = {}) {
      ocupado = true;
      const destino = sitios[z];
      if (guiado && hayEfectos()) {
        const a = pieza.getBoundingClientRect();
        const b = destino.getBoundingClientRect();
        mover(pieza, [{ translate: '0 0' }, { translate: `${b.left + b.width / 2 - a.left - a.width / 2}px ${b.top + b.height / 2 - a.top - a.height / 2}px` }],
          { duration: 1000, fill: 'forwards' });
        await esperar(1050, senal);
      }
      pieza.getAnimations?.().forEach((x) => x.cancel());
      destino.append(pieza);
      pieza.classList.add('puesta');
      destino.classList.add('ocupado');
      ocupado = false;
    }

    async function acertar() {
      await ponerEn(zona);
      ctx.sonar('acierto');
      ctx.celebrar?.(escena, { cantidad: 16 });
      await ctx.decir(azar(comun.acierto));
      await esperar(350, senal);
      resolver({ item: item.id, acierto: fallos <= 1, intentos: 1 + fallos, confusiones: [], modo: 'lugar' });
    }

    async function fallar() {
      fallos++;
      ctx.sonar('casi');
      animar(pieza, 'casi');
      if (fallos === 2) {
        ocupado = true;
        sitios[zona].classList.add('pista');
        await ctx.decir(comun.lugarMira);
        ocupado = false;
        await ponerEn(zona, { guiado: true });
        await ctx.decir(frase, { idioma: asignatura.idioma });
        ctx.sonar('acierto');
        await esperar(500, senal);
        return resolver({ item: item.id, acierto: false, intentos: 1 + fallos, confusiones: [], modo: 'lugar' });
      }
      ctx.decir(comun.lugarCasi);
    }

    arrastrable(pieza, {
      puede: () => !ocupado && !pieza.classList.contains('puesta'),
      alSoltar: (ev, { movido }) => {
        if (!movido) return ctx.decir(animal.nombre, { idioma: asignatura.idioma });
        const z = ZONAS.find((k) => dentroDe(ev, sitios[k], 6));
        if (!z) return;
        if (z === zona) acertar();
        else fallar();
      },
    });
    hablar();
  });
}
