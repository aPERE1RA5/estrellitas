// Cuidar a la mascota: comer, bañarse, peinarse, jugar a la pelota y dormir (datos y frases, en core/cuidar.js).
// Todo es para pasarlo bien: no hay fallos y se puede salir en cualquier momento. Las barras de los botones dicen qué le hace falta (core/barras.js). Cada cuidado terminado suma un corazón.
import { el, boton, animar, esperar, barajar } from './dom.js';
import { CATALOGO } from '../core/avatar.js';
import { asegurarYo, asegurarMiniaturas, urlYo, urlYoMini, POSTURAS_MASCOTA } from '../core/imagenes.js';
import { CUIDADOS, MASCOTAS, LAZOS, FRASES_CUIDAR as F, retoComida, estrenarBarras, anotarCuidado, ponerLazo, corazones } from '../core/cuidar.js';
import { nivel, colorBarra, quePide } from '../core/barras.js';
import { nombreNumero } from '../core/numeros.js';
import { confeti, mover, hayEfectos } from './efectos.js';
import { arrastrable, dentroDe } from './arrastrar.js';
import { mueble, asegurarMuebles } from './cuarto.js';
import { esPalma } from './lapiz.js';
import { sonar } from '../core/sonidos.js';
import { decir, callar } from '../core/audio.js';

const MANCHAS = [[36, 46], [62, 62], [44, 74], [66, 40], [30, 64]]; // % de su imagen

export async function pantallaCuidar(raiz, { mascota, volver }) {
  const datos = MASCOTAS[mascota];
  const opcion = CATALOGO.mascota.opciones.find((o) => o.valor === mascota);
  await Promise.all([asegurarYo([opcion.archivo, ...POSTURAS_MASCOTA.map(([p]) => `${opcion.archivo}-${p}`)]), asegurarMiniaturas([opcion.archivo]), asegurarMuebles()]);
  let mios = (await estrenarBarras([mascota]))[mascota] || {};
  let control = new AbortController(); // lo que se está haciendo ahora: al cambiar de cuidado o salir, se corta

  const figura = el('div.cuida-figura');
  const lazo = el('span.lazo', { style: { left: `${datos.lazo[0]}%`, top: `${datos.lazo[1]}%` } }, mios.lazo || '');
  const encima = el('div.cuida-encima'); // manchas, espuma…: pegado a su cuerpo
  const estado = el('div.cuida-estado', { 'aria-hidden': 'true' }); // cómo está: manchas si le toca baño y un globo con lo que pide
  const bicho = el('div.cuida-mascota', figura, estado, lazo, encima);
  bicho.style.setProperty('--pies', datos.pies || 0);
  /** Su dibujo en esa postura; si la familia no la ha subido, el de siempre. */
  const postura = (p) => {
    const u = urlYo(`${opcion.archivo}-${p}`) || urlYo(opcion.archivo) || urlYoMini(opcion.archivo);
    bicho.dataset.postura = p || 'normal';
    lazo.hidden = !!(p && urlYo(`${opcion.archivo}-${p}`)); // en otra postura la cabeza está en otro sitio
    figura.replaceChildren(u ? el('img', { src: u, alt: opcion.nombre, draggable: 'false' }) : el('span.icono-opcion', {}, opcion.icono));
  };
  postura();

  const suelo = el('div.cuida-suelo', bicho);
  const mesa = el('div.cuida-mesa'); // lo de cada cuidado (bandeja, ducha, lazos)
  const cuenta = el('b', {}, String(corazones(mios)));
  const marcador = el('span.contador-estrellas.corazones-total', {}, '❤️ ', cuenta);
  const botones = CUIDADOS.map((c) => {
    const b = boton(c.icono, () => empezar(c.id), { clase: 'cuidado', etiqueta: c.nombre });
    b.dataset.cuidado = c.id;
    b.append(el('span.medidor', { 'aria-hidden': 'true' }, el('i')));
    return b;
  });
  /** Las barras de ahora mismo y lo que se le nota. */
  const pintarBarras = () => {
    const pide = quePide(mios);
    for (const b of botones) {
      const n = nivel(mios, b.dataset.cuidado);
      b.dataset.barra = colorBarra(n);
      b.style.setProperty('--nivel', n.toFixed(3));
      b.classList.toggle('pedido', b.dataset.cuidado === pide);
    }
    estado.dataset.pide = pide || '';
    estado.replaceChildren(
      ...(colorBarra(nivel(mios, 'bano')) === 'naranja' ? MANCHAS.slice(1, 4).map(([x, y], i) => el('span.mancha', { style: { left: `${x}%`, top: `${y}%`, '--r': `${i * 70}deg` } })) : []),
      ...(pide ? [el('span.globo-pide', {}, CUIDADOS.find((c) => c.id === pide).icono)] : []));
  };
  pintarBarras();
  const pantalla = el('div.pantalla.cuidar',
    el('header.barra',
      boton('⬅️', () => { control.abort(); callar(); volver(); }, { clase: 'redondo', etiqueta: 'Volver a mi cuarto' }),
      el('nav.cuidados', ...botones), marcador),
    el('main.cuida-escena', suelo, mesa, el('div.noche', { 'aria-hidden': 'true' })));
  raiz.replaceChildren(pantalla);
  const reloj = setInterval(() => { if (!pantalla.isConnected) clearInterval(reloj); else pintarBarras(); }, 30000);

  const contenta = () => {
    sonar(datos.voz || 'estrella');
    animar(bicho, 'brinca');
  };
  figura.addEventListener('click', () => { if (!pantalla.dataset.haciendo) { contenta(); confeti(bicho, { cantidad: 6, emojis: ['❤️', '💖'] }); } });

  function limpiar() {
    control.abort();
    control = new AbortController();
    mesa.replaceChildren();
    mesa.className = 'cuida-mesa';
    encima.replaceChildren();
    suelo.querySelectorAll('.pelota, .cuenco, .manta').forEach((x) => x.remove());
    pantalla.classList.remove('de-noche');
    bicho.style.left = '';
    bicho.classList.remove('dormida');
    delete pantalla.dataset.haciendo;
    postura();
    return control.signal;
  }

  async function empezar(id) {
    callar();
    sonar('toque');
    const senal = limpiar();
    pantalla.dataset.haciendo = id;
    botones.forEach((b) => b.classList.toggle('activo', b.dataset.cuidado === id));
    await HACER[id](senal);
  }

  /** Terminado: corazón nuevo y vuelta a elegir. */
  async function hecho(id, senal, frase) {
    if (senal.aborted) return;
    try { mios = await anotarCuidado(mascota, id); } catch (e) { console.error(e); }
    if (senal.aborted) return;
    cuenta.textContent = corazones(mios);
    pintarBarras();
    animar(marcador, 'salta');
    sonar('acierto');
    postura('feliz');
    animar(bicho, 'brinca');
    confeti(bicho, { cantidad: 16, emojis: ['❤️', '💖', '✨'] });
    delete pantalla.dataset.haciendo;
    pantalla.dataset.hecho = id; // lo usa la prueba automática
    botones.forEach((b) => b.classList.remove('activo'));
    await decir(frase);
    await esperar(600, senal);
    if (!senal.aborted) { mesa.replaceChildren(); encima.replaceChildren(); suelo.querySelectorAll('.cuenco').forEach((x) => x.remove()); postura(); }
  }

  /** Frotar por encima de ella: llama a `al(x, y)` (% de su imagen) cada pocos píxeles. */
  function frotar(senal, herramienta, al) {
    const t = el('span.herramienta', { 'aria-hidden': 'true' }, herramienta);
    mesa.append(t);
    let [ax, ay] = [null, null];
    const pon = (ev) => {
      const r = mesa.getBoundingClientRect();
      t.style.left = `${ev.clientX - r.left}px`;
      t.style.top = `${ev.clientY - r.top}px`;
      if (ax !== null && Math.hypot(ev.clientX - ax, ev.clientY - ay) < 26) return;
      [ax, ay] = [ev.clientX, ev.clientY];
      const c = figura.getBoundingClientRect();
      const [x, y] = [((ev.clientX - c.left) / c.width) * 100, ((ev.clientY - c.top) / c.height) * 100];
      if (x > -6 && x < 106 && y > -6 && y < 106) al(x, y);
    };
    // Al acabar de frotar se deja de escuchar: si no, la mesa seguiría quedándose con el dedo y los botones que salen después no responderían.
    const fin = new AbortController();
    senal.addEventListener('abort', () => fin.abort(), { once: true });
    mesa.classList.add('frotando');
    mesa.addEventListener('pointerdown', (ev) => { if (!esPalma(ev)) { ax = null; try { mesa.setPointerCapture(ev.pointerId); } catch { /* ya se levantó */ } pon(ev); } }, { signal: fin.signal });
    mesa.addEventListener('pointermove', (ev) => { if (ev.buttons && !esPalma(ev)) pon(ev); }, { signal: fin.signal });
    return () => { fin.abort(); mesa.classList.remove('frotando'); t.remove(); };
  }

  const HACER = {
    /** Arrastra (o toca) lo que come, tantas veces como dice el número; se cuenta en voz alta. */
    async come(senal) {
      const reto = retoComida(mascota);
      let dados = 0;
      const plato = el('div.cuenco', { 'aria-hidden': 'true' }, mueble('cuenco', () => el('span.cuenco-dibujo')));
      const pide = el('div.pide', {}, el('b', {}, String(reto.quiere)), el('span.pide-fila', ...Array.from({ length: reto.quiere }, () => el('span.hueco-comida', {}, reto.que))));
      suelo.append(plato);
      const dar = async (ficha, que) => {
        if (senal.aborted || dados >= reto.quiere) return;
        if (que !== reto.que) {
          sonar('casi');
          animar(bicho, 'ladea');
          decir(F.noSeCome);
          return;
        }
        pide.querySelectorAll('.hueco-comida')[dados].classList.add('comida');
        dados++;
        sonar('come');
        postura('come');
        animar(bicho, 'mastica');
        ficha.classList.add('gastada');
        setTimeout(() => ficha.classList.remove('gastada'), 380);
        decir(nombreNumero(dados));
        if (dados === reto.quiere) {
          await esperar(900, senal);
          if (senal.aborted) return;
          bandeja.remove();
          await hecho('come', senal, F.rico);
          if (!senal.aborted) await decir(datos.frase); // y qué come de verdad ese animal
        }
      };
      const bandeja = el('div.bandeja', ...barajar([reto.que, ...reto.no]).map((e) => {
        const ficha = el('button.comida-ficha', { type: 'button', 'aria-label': e === reto.que ? 'Comida' : 'Otra cosa', 'data-buena': e === reto.que ? 'si' : null }, e);
        arrastrable(ficha, { puede: () => !senal.aborted && dados < reto.quiere, alSoltar: (ev, { movido }) => { if (!movido || dentroDe(ev, bicho, 50) || dentroDe(ev, plato, 40)) dar(ficha, e); } });
        return ficha;
      }));
      mesa.append(pide, bandeja);
      await decir(F.come);
    },

    /** Frota las manchas con la esponja (salen pompas) y luego la ducha. */
    async bano(senal) {
      postura('bano');
      const manchas = MANCHAS.map(([x, y], i) => el('span.mancha', { style: { left: `${x}%`, top: `${y}%`, '--r': `${i * 70}deg` }, 'data-x': x, 'data-y': y }));
      encima.append(...manchas);
      let aclarando = false;
      const pompas = []; // repartidas: nunca dos en el mismo sitio
      const quitar = frotar(senal, '🧽', (x, y) => {
        if (pompas.length < 60 && pompas.every(([px, py]) => Math.hypot(px - x, py - y) > 8) && pompas.push([x, y])) encima.append(el('span.pompa', { style: { left: `${x}%`, top: `${y}%`, '--t': `${0.7 + Math.random() * 0.8}` } }));
        sonar('espuma');
        for (const m of manchas) if (m.isConnected && Math.hypot(m.dataset.x - x, m.dataset.y - y) < 17) { m.classList.add('fuera'); m.addEventListener('transitionend', () => m.remove(), { once: true }); setTimeout(() => m.remove(), 500); m.dataset.x = 999; }
        if (!aclarando && manchas.every((m) => m.dataset.x === '999')) { aclarando = true; quitar(); ducha(); }
      });
      async function ducha() {
        const b = boton('🚿', async () => {
          b.remove();
          sonar('agua');
          encima.append(...Array.from({ length: 14 }, (_, i) => el('span.gota', { style: { left: `${6 + i * 6.6}%`, '--k': i % 5 } })));
          encima.querySelectorAll('.pompa').forEach((x) => x.classList.add('fuera'));
          await esperar(600, senal);
          sonar('agua');
          await esperar(900, senal);
          if (senal.aborted) return;
          encima.replaceChildren();
          hecho('bano', senal, F.limpia);
        }, { clase: 'grande verde ducha', etiqueta: 'Ducha' });
        mesa.append(b);
        await decir(F.aclara);
      }
      await decir(F.bano);
    },

    /** Pasadas de cepillo (se llenan seis brillos) y un adorno para la cabeza, que se queda puesto. */
    async cepillo(senal) {
      const brillos = el('div.brillos', ...Array.from({ length: 6 }, () => el('i', {}, '✨')));
      mesa.append(brillos);
      let pasadas = 0;
      let listo = false;
      const quitar = frotar(senal, '🪮', (x, y) => {
        if (listo) return;
        pasadas++;
        if (pasadas % 3 === 1) sonar('cepillo');
        const b = el('span.brillito', { style: { left: `${x}%`, top: `${y}%` } }, '✨');
        encima.append(b);
        setTimeout(() => b.remove(), 700);
        brillos.children[Math.min(5, Math.floor(pasadas / 4))].classList.toggle('lleno', true);
        if (pasadas < 24) return;
        listo = true;
        quitar();
        elegirLazo();
      });
      async function elegirLazo() {
        sonar('estrella');
        mesa.replaceChildren(el('div.bandeja', ...LAZOS.map((l) => {
          const b = boton(l, async () => {
            if (b.disabled) return;
            mesa.querySelectorAll('button').forEach((x) => { x.disabled = true; });
            postura();
            lazo.textContent = l;
            animar(lazo, 'brinca');
            await ponerLazo(mascota, l).catch((e) => console.error(e));
            await esperar(300, senal);
            if (!senal.aborted) { mesa.replaceChildren(); hecho('cepillo', senal, F.guapa); }
          }, { clase: 'comida-ficha lazo-opcion', etiqueta: 'Adorno' });
          return b;
        })));
        await decir(F.lazo);
      }
      await decir(F.cepillo);
    },

    /** Toca el suelo: la pelota va allí, ella corre a por ella y se cuentan las veces (hasta cinco). */
    async pelota(senal) {
      const pelota = el('span.pelota', { 'aria-hidden': 'true' }, '⚽');
      suelo.append(pelota);
      let [px, mx, veces, ocupada] = [82, 50, 0, false]; // % del suelo
      pelota.style.left = `${px}%`;
      suelo.addEventListener('pointerdown', async (ev) => {
        if (ocupada || veces >= 5 || esPalma(ev)) return;
        ocupada = true;
        const r = suelo.getBoundingClientRect();
        const x = Math.max(9, Math.min(91, ((ev.clientX - r.left) / r.width) * 100));
        const salto = ((px - x) / 100) * r.width;
        sonar('muelle');
        pelota.style.left = `${x}%`;
        mover(pelota, [{ translate: `calc(-50% + ${salto}px) 0`, rotate: '0deg' }, { translate: `calc(-50% + ${salto / 2}px) -170px`, rotate: '360deg', easing: 'ease-in' }, { translate: '-50% 0', rotate: '720deg', offset: 0.8 }, { translate: '-50% -34px', offset: 0.9 }, { translate: '-50% 0' }], { duration: 850 });
        px = x;
        await esperar(450, senal);
        if (senal.aborted) return;
        const meta = Math.max(16, Math.min(84, x + (x > mx ? -11 : 11)));
        const corre = ((mx - meta) / 100) * r.width;
        postura('corre');
        figura.style.scale = urlYo(`${opcion.archivo}-corre`) && corre > 0 ? '-1 1' : '';
        bicho.style.left = `${meta}%`;
        mover(bicho, [0, 1, 2, 3, 4].map((k) => ({ translate: `calc(-50% + ${corre * (1 - k / 4)}px) ${k % 2 ? -34 : 0}px` })), { duration: 800, easing: 'linear' });
        mx = meta;
        await esperar(hayEfectos() ? 800 : 60, senal);
        if (senal.aborted) return;
        figura.style.scale = '';
        postura('feliz');
        contenta();
        veces++;
        decir(nombreNumero(veces));
        if (veces === 5) {
          await esperar(900, senal);
          if (senal.aborted) return;
          pelota.remove();
          bicho.style.left = '';
          return hecho('pelota', senal, F.pelotaFin);
        }
        ocupada = false;
      }, { signal: senal });
      await decir(F.pelota);
    },

    /** Apaga la luz: se hace de noche, se duerme en su camita y, al tocarla (o sola, al rato), se despierta contenta. */
    async duerme(senal) {
      const luz = boton('💡', async () => {
        luz.remove();
        sonar('toque');
        pantalla.classList.add('de-noche');
        postura('duerme');
        bicho.classList.add('dormida');
        if (!urlYo(`${opcion.archivo}-duerme`)) encima.append(el('span.manta'));
        encima.append(...[0, 1, 2].map((k) => el('span.zeta', { style: { '--k': k } }, '💤')));
        await decir(F.dormida);
        const despertar = new Promise((ok) => { bicho.addEventListener('click', ok, { once: true, signal: senal }); });
        await Promise.race([despertar, esperar(9000, senal)]);
        if (senal.aborted) return;
        pantalla.classList.remove('de-noche');
        bicho.classList.remove('dormida');
        encima.replaceChildren();
        hecho('duerme', senal, F.despierta);
      }, { clase: 'grande luz', etiqueta: 'Apagar la luz' });
      mesa.append(luz);
      await decir(F.duerme);
    },
  };
  contenta();
  const pide = quePide(mios);
  decir(pide ? F[`pide${pide[0].toUpperCase()}${pide.slice(1)}`] : CUIDADOS.every((c) => colorBarra(nivel(mios, c.id)) === 'verde') ? F.todoBien : F.hola);
}
