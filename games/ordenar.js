// Juego «ordenar»: poner por tamaño (seriación), de más pequeño a más grande o al revés.
//
// Hay 3, 4 o 5 dibujos iguales de distinto tamaño, revueltos en la mesa, y una fila de huecos. Se arrastran (o se tocan) a los
// huecos; en cada hueco solo cabe el que toca. Si se coloca otro, vuelve con un «casi». Al segundo fallo se enseña: los dibujos
// se colocan solos en orden, y se dice «pequeño… mediano… grande» (o al revés) mientras cada uno se ilumina.
// Cada ítem: { "id": "orden-3-menor", "ordenar": { "n": 3, "sentido": "menor" } } («menor»: del pequeño al grande; «mayor»: al revés).
// La dificultad adaptativa sube de 3 a 5 dibujos. Configuración: "ordenar": { "objetos": ["🐻","🦆","🧁"…], "decir": {…} }
import { el, boton, esperar, azar, barajar, animar } from '../ui/dom.js';
import { crearVisual } from '../ui/visual.js';
import { arrastrable, dentroDe } from '../ui/arrastrar.js';

const valida = (it) => [3, 4, 5].includes(it.ordenar?.n) && ['menor', 'mayor'].includes(it.ordenar?.sentido);
const NIVEL = { 3: 2, 4: 3, 5: 4 };
const ESCALAS = { 3: [0.55, 0.9, 1.3], 4: [0.5, 0.75, 1.02, 1.3], 5: [0.45, 0.65, 0.85, 1.07, 1.3] };
const FRASES = {
  menor: 'Ordénalos del más pequeño al más grande.',
  mayor: 'Ordénalos del más grande al más pequeño.',
};
const PALABRAS = { 3: ['pequeño', 'mediano', 'grande'], 4: ['muy pequeño', 'pequeño', 'grande', 'muy grande'], 5: ['muy pequeño', 'pequeño', 'mediano', 'grande', 'muy grande'] };

export default {
  id: 'ordenar',
  icono: '📏',
  disponible: true,
  unicos: true,
  maxItems: 5,

  itemsValidos(asignatura, { opciones } = {}) {
    return asignatura.items.filter((it) => valida(it) && (opciones == null || NIVEL[it.ordenar.n] <= opciones));
  },

  admite(asignatura) {
    return (asignatura.ordenar?.objetos?.length || 0) >= 3 && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return items.every(valida);
  },

  frases() {
    return [...Object.values(FRASES), ...new Set(Object.values(PALABRAS).flat())];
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
  const { n, sentido } = item.ordenar;
  const objeto = azar(asignatura.ordenar.objetos);
  const escalas = ESCALAS[n];
  const palabras = PALABRAS[n];
  // Orden correcto de izquierda a derecha, según el sentido: lista de «rangos» (0 = el más pequeño).
  const orden = sentido === 'menor' ? [...Array(n).keys()] : [...Array(n).keys()].reverse();

  const huecos = orden.map((rango, k) => {
    const h = el('div.hueco-orden', { style: { '--k': k } });
    h.dataset.rango = rango; // lo usa la prueba automática
    return h;
  });
  const piezas = barajar([...Array(n).keys()]).map((rango, k) => {
    const p = el('div.pieza-orden.rebota', { style: { '--t': escalas[rango], '--i': k } }, crearVisual({ tipo: 'emoji', valor: objeto }));
    p.dataset.rango = rango; // lo usa la prueba automática
    return p;
  });

  const frase = FRASES[sentido];
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });
  const pantalla = el('div.juego-ordenar',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' })),
    el('div.fila-orden', huecos),
    el('div.mesa-orden', piezas));
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let fallos = 0;
    let colocadas = 0;
    let ocupado = false;
    senal.addEventListener('abort', () => resolver(null), { once: true });
    const siguiente = () => huecos.find((h) => !h.classList.contains('lleno'));

    function poner(pieza, hueco) {
      hueco.append(pieza);
      hueco.classList.add('lleno');
      pieza.classList.add('puesta');
      pieza.classList.remove('pista');
      huecos.forEach((h) => h.classList.remove('pista'));
      ctx.sonar('toque');
      ctx.decir(palabras[Number(pieza.dataset.rango)]);
      if (++colocadas === n) terminar();
    }

    async function explicar() {
      ocupado = true;
      pantalla.classList.add('explicando');
      await ctx.decir(comun.ordenarMira);
      // Cada hueco libre, de izquierda a derecha, recibe su dibujo mientras se dice su tamaño.
      for (const hueco of huecos.filter((h) => !h.classList.contains('lleno'))) {
        if (senal.aborted) return;
        const rango = Number(hueco.dataset.rango);
        const pieza = piezas.find((p) => p.dataset.rango === String(rango) && !p.classList.contains('puesta'));
        if (!pieza) continue;
        hueco.append(pieza);
        hueco.classList.add('lleno');
        pieza.classList.add('puesta', 'pista');
        colocadas++;
        ctx.sonar('toque');
        await ctx.decir(palabras[rango]);
        pieza.classList.remove('pista');
      }
      pantalla.classList.remove('explicando');
      ocupado = false;
      await terminar(false);
    }

    function equivocar(pieza) {
      fallos++;
      ctx.sonar('casi');
      animar(pieza, 'casi');
      if (fallos === 2) return explicar();
      if (fallos > 2) {
        const h = siguiente();
        h?.classList.add('pista');
        piezas.filter((p) => !p.classList.contains('puesta') && p.dataset.rango === h?.dataset.rango).forEach((p) => p.classList.add('pista'));
      }
      ctx.decir(comun.ordenarCasi);
    }

    async function terminar(bien = true) {
      ctx.sonar('acierto');
      ctx.celebrar?.(pantalla.querySelector('.fila-orden'), { cantidad: 16 });
      await ctx.decir(azar(comun.acierto));
      await esperar(350, senal);
      resolver({ item: item.id, acierto: bien && fallos <= 1, intentos: 1 + fallos, confusiones: [], modo: 'ordenar' });
    }

    function intentar(pieza, hueco) {
      if (ocupado || !hueco) return;
      if (hueco.dataset.rango === pieza.dataset.rango) poner(pieza, hueco);
      else equivocar(pieza);
    }

    for (const pieza of piezas) {
      arrastrable(pieza, {
        puede: () => !ocupado && !pieza.classList.contains('puesta'),
        alSoltar: (ev, { movido }) => {
          if (ocupado) return;
          // Un toque: va al siguiente hueco libre. Arrastrando: al hueco donde se suelte (el siguiente en orden).
          if (!movido) return intentar(pieza, siguiente());
          const sitio = huecos.find((h) => !h.classList.contains('lleno') && dentroDe(ev, h, 16));
          if (sitio) intentar(pieza, sitio);
        },
      });
    }
    hablar();
  });
}
