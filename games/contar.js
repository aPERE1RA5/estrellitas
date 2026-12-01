// Juego «contar»: arrastrar objetos a una cesta.
//
// Se dice, por ejemplo, «Pon cuatro fresas en la cesta». Ella arrastra (o toca) objetos
// hasta la cesta; cada uno que cae se cuenta en voz alta («uno, dos, tres…») y un número
// grande muestra cuántos hay. Cuando cree que ya están, pulsa ✓: así practica lo difícil,
// saber cuándo parar. Tocando un objeto de la cesta, vuelve a la mesa.
//
// Si no coincide, nunca se castiga:
//   1.er intento → se cuentan los de la cesta en voz alta y se dice si faltan o sobran.
//   2.º intento  → además aparece el número que se pedía.
//
// Se configura en el JSON de la asignatura con "contar":
//   "contar": { "objetos": [ { "emoji": "🍓", "uno": "una fresa", "varios": "fresas" } ] }
// Los ítems usan su campo "cantidad" (de 1 a 20). Si se han subido dibujos favoritos
// (Familia → Mis imágenes), a veces se cuenta con ellos.
import { el, boton, esperar, azar, animar } from '../ui/dom.js';
import { mover } from '../ui/efectos.js';
import { favoritos } from '../core/imagenes.js';
import { NUMEROS } from '../core/numeros.js';

const MAX = NUMEROS.length;
const FAVORITO = { uno: 'un dibujo', varios: 'dibujos' };

const valido = (it) => Number.isInteger(it.cantidad) && it.cantidad >= 1 && it.cantidad <= MAX;

export function fraseContar(item, objeto) {
  const nombre = item.decir || NUMEROS[item.cantidad - 1];
  return item.cantidad === 1 ? `Pon ${objeto.uno} en la cesta.` : `Pon ${nombre} ${objeto.varios} en la cesta.`;
}

export default {
  id: 'contar',
  icono: '🧺',
  disponible: true,

  /** Ítems con los que se puede jugar (los que tienen "cantidad"). */
  itemsValidos(asignatura) {
    return asignatura.items.filter(valido);
  },

  admite(asignatura) {
    return !!asignatura.contar?.objetos?.length && this.itemsValidos(asignatura).length >= 3;
  },

  admiteItems(asignatura, items) {
    return !!asignatura.contar?.objetos?.length && items.every(valido);
  },

  frases(asignatura) {
    const frases = [];
    const validos = this.itemsValidos(asignatura);
    for (const item of validos) {
      for (const objeto of [...asignatura.contar.objetos, FAVORITO]) frases.push(fraseContar(item, objeto));
    }
    const mayor = Math.max(0, ...validos.map((i) => i.cantidad));
    return [...frases, ...NUMEROS.slice(0, mayor)];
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
  const n = item.cantidad;

  // Objeto con el que se cuenta: un favorito (a veces) o uno del contenido.
  const favs = favoritos();
  const objeto = favs.length && Math.random() < 0.5
    ? { ...FAVORITO, imagen: azar(favs) }
    : azar(asignatura.contar.objetos);
  const frase = fraseContar(item, objeto);
  const hablar = () => ctx.decir(frase, { idioma: asignatura.idioma });

  // En la mesa hay algunos más de los pedidos (hay que saber parar).
  const total = Math.min(n + 3, 24);
  const tam = total <= 6 ? 120 : total <= 8 ? 104 : total <= 14 ? 80 : 68;

  const mesa = el('div.mesa');
  const contenidoCesta = el('div.cesta-contenido');
  const cuenta = el('span.cuenta', { 'aria-hidden': 'true' });
  const objetivo = el('span.objetivo', { hidden: true, 'aria-hidden': 'true' }, String(n));
  const cesta = el('div.cesta', cuenta, contenidoCesta, el('div.cesta-tejido'));
  let alConfirmar = () => {}; // se rellena dentro de la promesa, donde viven el estado y las ayudas
  const listo = boton('✓', () => alConfirmar(), { clase: 'grande verde', etiqueta: 'Ya está' });

  const pantalla = el('div.juego-contar',
    el('div.enunciado', boton('🔊', hablar, { clase: 'altavoz', etiqueta: 'Repetir' }), objetivo),
    el('div.contar-cuerpo', mesa, cesta),
    el('div.acciones', listo));
  pantalla.style.setProperty('--tam', `${tam}px`);
  pantalla.dataset.frase = frase; // para las notas del modo prueba
  pantalla.dataset.objetivo = String(n); // lo usa la prueba automática (tools/prueba-navegador.mjs)
  contenedor.replaceChildren(pantalla);

  return new Promise((resolver) => {
    let intentos = 0;
    let terminado = false;
    let bloqueado = false; // mientras se cuenta en voz alta no se mueve nada
    let soltado = null; // { obj, t }: el objeto que acaba de soltarse y cuándo (su clic inmediato no es un toque nuevo)
    senal.addEventListener('abort', () => resolver(null), { once: true });

    const enCesta = (obj) => obj.parentElement === contenidoCesta;
    const cuantos = () => contenidoCesta.children.length;

    function actualizarCuenta() {
      cuenta.textContent = cuantos() ? String(cuantos()) : '';
      cuenta.classList.toggle('vacia', !cuantos());
    }

    function ponerEnCesta(obj) {
      contenidoCesta.append(obj);
      obj.classList.add('en-cesta');
      ctx.sonar('toque');
      actualizarCuenta();
      // Cae a la cesta con un saltito; la cesta rebota y el número salta.
      mover(obj, [{ translate: '0 -40px', scale: '1.3' }, { translate: '0 0', scale: '1' }], { duration: 300 });
      animar(cesta, 'bota');
      animar(cuenta, 'salta');
      if (cuantos() <= MAX) ctx.decir(NUMEROS[cuantos() - 1], { idioma: asignatura.idioma });
    }

    function devolver(obj) {
      obj._hueco.append(obj);
      obj.classList.remove('en-cesta');
      ctx.sonar('toque');
      actualizarCuenta();
    }

    // Arrastrar con el dedo o con el lápiz (o solo tocar: también va a la cesta).
    function alPulsar(obj, e) {
      if (terminado || bloqueado || enCesta(obj)) return;
      e.preventDefault();
      obj.setPointerCapture(e.pointerId);
      const r = obj.getBoundingClientRect();
      const dx = e.clientX - r.left;
      const dy = e.clientY - r.top;
      const [x0, y0] = [e.clientX, e.clientY];
      let movido = false;
      obj.classList.add('arrastrando');
      Object.assign(obj.style, { width: `${r.width}px`, height: `${r.height}px`, left: `${r.left}px`, top: `${r.top}px` });

      const mover = (ev) => {
        movido ||= Math.hypot(ev.clientX - x0, ev.clientY - y0) > 8;
        obj.style.left = `${ev.clientX - dx}px`;
        obj.style.top = `${ev.clientY - dy}px`;
      };
      const soltar = (ev) => {
        obj.removeEventListener('pointermove', mover);
        obj.removeEventListener('pointerup', soltar);
        obj.removeEventListener('pointercancel', soltar);
        obj.classList.remove('arrastrando');
        obj.style.cssText = '';
        soltado = { obj, t: ev.timeStamp };
        const c = cesta.getBoundingClientRect();
        const dentro = ev.clientX >= c.left && ev.clientX <= c.right && ev.clientY >= c.top && ev.clientY <= c.bottom;
        if (dentro || !movido) ponerEnCesta(obj);
      };
      obj.addEventListener('pointermove', mover);
      obj.addEventListener('pointerup', soltar);
      obj.addEventListener('pointercancel', soltar);
    }

    for (let i = 0; i < total; i++) {
      const obj = objeto.imagen
        ? el('div.objeto.con-img', el('img', { src: objeto.imagen, alt: '', draggable: 'false' }))
        : el('div.objeto', objeto.emoji);
      const hueco = el('div.hueco-mesa', obj);
      obj._hueco = hueco;
      obj.addEventListener('pointerdown', (e) => alPulsar(obj, e));
      obj.addEventListener('click', (ev) => {
        // Un objeto de la cesta, al tocarlo, vuelve a la mesa. Se ignora solo el clic que el navegador
        // envía justo al soltar (llega en menos de 40 ms); un segundo toque, aunque sea rápido, sí cuenta.
        if (soltado?.obj === obj && ev.timeStamp - soltado.t < 40) return;
        if (enCesta(obj) && !terminado && !bloqueado) devolver(obj);
      });
      mesa.append(hueco);
    }
    actualizarCuenta();

    // Ayuda: se cuenta lo que hay en la cesta, señalándolo, y se dice si faltan o sobran.
    async function ayudar(dentro) {
      bloqueado = true;
      await ctx.decir(comun.contarCasi);
      const objetos = [...contenidoCesta.children];
      for (let i = 0; i < Math.min(objetos.length, MAX) && !senal.aborted; i++) {
        objetos[i].classList.add('contado');
        await ctx.decir(NUMEROS[i]);
      }
      objetos.forEach((o) => o.classList.remove('contado'));
      if (!senal.aborted) await ctx.decir(dentro < n ? comun.faltan : comun.sobran);
      if (intentos >= 2) {
        objetivo.hidden = false; // el número que se pedía
        if (!senal.aborted) await hablar();
      }
      bloqueado = false;
    }

    async function confirmar() {
      if (terminado || bloqueado) return;
      intentos++;
      const dentro = cuantos();
      if (dentro === n) {
        terminado = true;
        ctx.callar();
        ctx.sonar('acierto');
        cesta.classList.add('bien');
        ctx.celebrar?.(cesta, { cantidad: 20 });
        // Ola de saltitos por todos los objetos de la cesta.
        [...contenidoCesta.children].forEach((o, i) => {
          mover(o, [{ translate: '0 0' }, { translate: '0 -28px' }, { translate: '0 0' }], { duration: 500, delay: i * 60 });
        });
        await ctx.decir(azar(intentos === 1 ? comun.acierto : comun.aciertoTarde));
        await esperar(350, senal);
        resolver({ item: item.id, acierto: intentos === 1, intentos, confusiones: [], modo: 'contar' });
      } else {
        ctx.sonar('casi');
        await ayudar(dentro);
      }
    }

    alConfirmar = confirmar;
    hablar();
  });
}
