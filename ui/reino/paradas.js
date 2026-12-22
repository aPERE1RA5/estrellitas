// Los retos del reino (dos tipos por parada). Cada uno: `async (zona, reto, ctx)`; termina cuando lo consiguen (o si se sale de la pantalla:
// `ctx.vivo()`). Nadie pierde: fallar es un sonido suave y un rebote; al segundo fallo, la respuesta brilla. `ctx.turno(k)` sugiere a quién
// le toca; `ctx.explicar(frase)` dice qué hay que hacer (y es lo que repite el sol).
import { el, boton, esperar, animar } from '../dom.js';
import { arrastrable, dentroDe } from '../arrastrar.js';
import { hayEfectos, confeti, mover } from '../efectos.js';
import { cargarEstilos } from '../estilos.js';
import { sonar, sonarNota } from '../../core/sonidos.js';
import { decir } from '../../core/audio.js';
import { nombreNumero } from '../../core/numeros.js';
import { FRASES } from '../../core/reino.js';
import { cosa, lamina, urlDragon, telonReino } from './dibujos.js';
import juegoLaberinto from '../../games/laberinto.js';

const NOTAS = [523, 659, 784, 988, 1175];
const PISTA_TRAS = 2;

/** Se resuelve cuando se cumple, o al salir de la pantalla. */
const hasta = (ctx, preparar) => new Promise((ok) => { ctx.alSalir(ok); preparar(ok); });

function rebote(nodo) {
  sonar('bup');
  animar(nodo, 'rebota');
}

/** 1. Las flores tocan una melodía que crece; se repite tocándolas. */
async function jardin(zona, reto, ctx) {
  const flores = Array.from({ length: reto.flores }, (_, i) => {
    const b = boton(cosa(`flor-${i + 1}`), () => ctx.tocar?.(i), { clase: 'flor-reino', etiqueta: `Flor ${i + 1}` });
    b.dataset.flor = i;
    return b;
  });
  zona.append(el(`div.flores-reino.de-${reto.flores}`, ...flores));
  // Cambiar de sitio: cada flor va andando hasta el nuevo (sin mover los botones del documento).
  const cambiarSitios = (orden) => {
    const antes = flores.map((f) => f.getBoundingClientRect());
    flores.forEach((f, i) => { f.style.order = orden[i]; });
    flores.forEach((f, i) => {
      const b = f.getBoundingClientRect();
      mover(f, [{ translate: `${antes[i].left - b.left}px ${antes[i].top - b.top}px` }, { translate: '0 0' }], { duration: 700, easing: 'ease-in-out' });
    });
    sonar('pop');
  };
  const cantar = async (i, ms = 480) => {
    flores[i].classList.add('canta');
    sonarNota(NOTAS[i], ms / 1000);
    await esperar(ms);
    flores[i].classList.remove('canta');
  };
  const melodia = async (notas, despacio) => {
    zona.classList.add('escuchando');
    for (const i of notas) {
      if (!ctx.vivo()) return;
      await cantar(i, despacio ? 800 : 520);
      await esperar(140);
    }
    zona.classList.remove('escuchando');
  };
  ctx.repetirAyuda = null;
  await ctx.explicar(FRASES.jardin);
  if (reto.cambian && ctx.vivo()) await decir(FRASES.jardinBailan);
  for (const [r, notas] of reto.rondas.entries()) {
    if (r) await decir(FRASES.jardinOtra);
    ctx.turno(r);
    if (!ctx.vivo()) return;
    zona.dataset.melodia = notas.join(); // lo usa la prueba automática
    await melodia(notas);
    if (reto.cambian && ctx.vivo()) cambiarSitios(reto.ordenes[r]);
    let k = 0;
    let fallos = 0;
    let ocupado = false;
    const guia = () => flores.forEach((f, i) => f.classList.toggle('pista', fallos >= PISTA_TRAS && i === notas[k]));
    await hasta(ctx, (ok) => {
      const repetir = async () => {
        ocupado = true;
        await decir(FRASES.jardinRepite);
        await melodia(notas, true);
        k = 0;
        ocupado = false;
        guia();
      };
      ctx.repetirAyuda = () => { if (!ocupado) repetir(); };
      ctx.tocar = async (i) => {
        if (ocupado) return;
        if (i !== notas[k]) {
          fallos++;
          ocupado = true;
          rebote(flores[i]);
          await esperar(500);
          return repetir();
        }
        cantar(i, 320);
        k++;
        guia();
        if (k === notas.length) { ocupado = true; ctx.tocar = null; await esperar(450); ok(); }
      };
    });
    flores.forEach((f) => f.classList.remove('pista'));
    ctx.repetirAyuda = null;
    if (!ctx.vivo()) return;
    sonar('acierto');
    zona.dataset.ronda = r + 1;
    await esperar(500);
  }
}

/** 2. Cada cosa a su sombra (que puede estar girada): arrastrando o tocando la cosa y luego la sombra. */
async function sombras(zona, reto, ctx) {
  const marcos = reto.sombras.map((id) => {
    const negra = cosa(id, 'en-sombra');
    negra.style.rotate = `${reto.giros[reto.cosas.indexOf(id)]}deg`;
    const s = boton(negra, () => probar(s), { clase: 'sombra-reino', etiqueta: 'Sombra' });
    s.dataset.cosa = id;
    return s;
  });
  let elegida = null;
  let faltan = reto.cosas.length;
  let ok = null;
  let fallos = 0;
  const elegir = (c) => { elegida?.classList.remove('elegida'); elegida = c; c?.classList.add('elegida'); };
  function probar(s, c = elegida) {
    if (!c || s.classList.contains('lista')) return;
    if (s.dataset.cosa !== c.dataset.cosa) {
      fallos++;
      rebote(c);
      if (fallos >= PISTA_TRAS) marcos.forEach((x) => x.classList.toggle('pista', x.dataset.cosa === c.dataset.cosa));
      return;
    }
    s.replaceChildren(cosa(c.dataset.cosa));
    s.classList.add('lista');
    marcos.forEach((x) => x.classList.remove('pista'));
    fallos = 0;
    elegir(null);
    c.classList.add('usada');
    sonar('acierto');
    if (hayEfectos()) confeti(s, { cantidad: 8 });
    ctx.turno(reto.cosas.length - --faltan);
    if (!faltan) ok();
  }
  const cosas = reto.cosas.map((id) => {
    const c = el('button.boton.cosa-reino', { type: 'button', 'aria-label': id }, cosa(id));
    c.dataset.cosa = id;
    arrastrable(c, {
      puede: () => !c.classList.contains('usada'),
      alSoltar(ev, { movido }) {
        if (!movido) { sonar('toque'); elegir(c); return; }
        const s = marcos.find((x) => dentroDe(ev, x, 24));
        elegir(c);
        if (s) probar(s, c);
      },
    });
    return c;
  });
  const n = reto.cosas.length;
  zona.append(...[marcos, cosas].map((l) => el(`div.fila-reino${n > 5 ? '.muchas' : ''}`, { style: { '--n': n } }, ...l)));
  ctx.turno(0);
  ctx.explicar(reto.giros.some(Boolean) ? FRASES.baileGiradas : FRASES.baile);
  await hasta(ctx, (r) => { ok = r; });
  await esperar(700);
}

/** 2b. «¿Qué falta?»: se miran las cosas el rato que quieran; baja el telón y una desaparece. */
async function falta(zona, reto, ctx) {
  for (const [r, ronda] of reto.rondas.entries()) {
    if (!ctx.vivo()) return;
    const escenario = el('div.escenario-reino', ...ronda.cosas.map((id) => el('div.en-escena', cosa(id))));
    const telon = el('div.telon-reino', { 'aria-hidden': 'true' });
    if (telonReino()) telon.style.background = telonReino();
    const abajo = el('div.fila-reino');
    zona.replaceChildren(el('div.teatro-reino', escenario, telon), abajo);
    zona.dataset.falta = ronda.falta; // lo usa la prueba automática
    ctx.turno(r);
    ctx.explicar(FRASES.baileMira);
    await hasta(ctx, (ok) => abajo.append(boton('✅', ok, { clase: 'ya-reino', etiqueta: 'Ya las recuerdo' })));
    if (!ctx.vivo()) return;
    sonar('toque');
    abajo.replaceChildren();
    telon.classList.add('bajado');
    await esperar(900);
    if (!ctx.vivo()) return;
    escenario.replaceChildren(...ronda.quedan.map((id) => el('div.en-escena', cosa(id))), el('div.en-escena.hueco-escena', '❓'));
    telon.classList.remove('bajado');
    ctx.explicar(FRASES.baileFalta);
    let fallos = 0;
    await hasta(ctx, (ok) => {
      let hecho = false;
      const opciones = ronda.opciones.map((id) => {
        const b = boton(cosa(id), async () => {
          if (hecho) return;
          if (id !== ronda.falta) {
            rebote(b);
            decir(FRASES.baileNo);
            if (++fallos >= PISTA_TRAS) opciones[ronda.opciones.indexOf(ronda.falta)].classList.add('pista');
            return;
          }
          hecho = true;
          b.classList.add('usada');
          escenario.lastChild.replaceChildren(cosa(id));
          escenario.lastChild.classList.remove('hueco-escena');
          sonar('acierto');
          if (hayEfectos()) confeti(escenario.lastChild, { cantidad: 10 });
          await esperar(1100);
          ok();
        }, { clase: 'cosa-reino', etiqueta: id });
        b.dataset.opcion = id;
        return b;
      });
      abajo.replaceChildren(...opciones);
    });
    zona.dataset.ronda = r + 1;
  }
}

/** 3. La cesta con lo que pide el unicornio en su nube. */
async function pideDibujo(zona, reto, ctx) {
  const puestas = reto.pedido.map(() => 0);
  const huecos = reto.pedido.map((p) => Array.from({ length: p.cuantas }, () => el('span.fruta-pedida', p.fruta)));
  const unicornio = el('div.unicornio-reino', cosa('unicornio'));
  const cesta = el('div.cesta-reino', el('span.asa-cesta', '🧺'), el('div.dentro-cesta'));
  let fallos = 0;
  let ok = null;
  let frutas = [];
  const total = reto.pedido.reduce((s, p) => s + p.cuantas, 0);
  const llevar = () => puestas.reduce((s, n) => s + n, 0);
  function poner(f) {
    const i = reto.pedido.findIndex((p) => p.fruta === f.dataset.fruta);
    if (i < 0 || puestas[i] >= reto.pedido[i].cuantas) {
      fallos++;
      rebote(f);
      decir(i < 0 ? FRASES.picnicNo : FRASES.picnicBasta);
      if (fallos >= PISTA_TRAS) pista();
      return;
    }
    huecos[i][puestas[i]++].classList.add('puesta');
    f.classList.add('usada');
    cesta.lastChild.append(el('span', f.dataset.fruta));
    sonar('pop');
    animar(cesta, 'salta-reino');
    decir(nombreNumero(puestas[i]));
    frutas.forEach((x) => x.classList.remove('pista'));
    ctx.turno(llevar());
    if (llevar() === total) ok();
  }
  const pista = () => frutas.forEach((x) => {
    const i = reto.pedido.findIndex((p) => p.fruta === x.dataset.fruta);
    x.classList.toggle('pista', !x.classList.contains('usada') && i >= 0 && puestas[i] < reto.pedido[i].cuantas);
  });
  frutas = reto.mesa.map((fruta) => {
    const f = el('button.boton.fruta-reino', { type: 'button', 'aria-label': 'Fruta' }, fruta);
    f.dataset.fruta = fruta;
    arrastrable(f, { puede: () => ok && llevar() < total && !f.classList.contains('usada'), alSoltar: (ev, { movido }) => { if (!movido || dentroDe(ev, cesta, 40)) poner(f); } });
    return f;
  });
  zona.append(el('div.pide-reino', unicornio, el('div.nube-reino', ...huecos.map((h) => el('div', ...h))), cesta), el('div.mantel-reino', ...frutas));
  ctx.turno(0);
  ctx.explicar(FRASES.picnic);
  await hasta(ctx, (r) => { ok = r; });
  if (!ctx.vivo()) return;
  unicornio.replaceChildren(cosa('unicornio-feliz'));
  animar(unicornio, 'salta-reino');
  sonar('acierto');
  await esperar(1300);
}

/** 3b. La nube lleva números, o se esconde: ella cuenta, decide cuándo están todas y toca ✅. Tocar la cesta saca la última. */
async function pideCuenta(zona, reto, ctx) {
  const unicornio = el('div.unicornio-reino', cosa('unicornio'));
  const dentro = el('div.dentro-cesta');
  const llevadas = []; // botones de fruta, en el orden en que han entrado
  let fallos = 0;
  let ok = null;
  let tapada = 0;
  const cuantas = (fruta) => llevadas.filter((f) => f.dataset.fruta === fruta).length;
  const nube = boton([
    el('div.pedido-nube', ...reto.pedido.map((p) => el('div', reto.cifra ? [el('b.cifra-nube', String(p.cuantas)), el('span', p.fruta)]
      : Array.from({ length: p.cuantas }, () => el('span', p.fruta))))),
    el('span.duda-nube', '❓'),
  ], () => asomar(), { clase: 'nube-reino', etiqueta: 'Lo que pide' });
  const tapar = () => { if (reto.esconde) nube.classList.add('tapada'); };
  /** Mirar otra vez la nube: siempre se puede; se vuelve a tapar sola. */
  function asomar(ms = 3500) {
    if (!reto.esconde || !ok) return;
    nube.classList.remove('tapada');
    clearTimeout(tapada);
    tapada = setTimeout(tapar, ms);
  }
  ctx.alSalir(() => clearTimeout(tapada));
  const pintar = () => dentro.replaceChildren(...llevadas.map((f) => el('span', f.dataset.fruta)));
  const cesta = boton([el('span.asa-cesta', '🧺'), dentro], () => {
    const f = ok && llevadas.pop();
    if (!f) return;
    f.classList.remove('usada');
    sonar('bup');
    pintar();
  }, { clase: 'cesta-reino', etiqueta: 'Sacar una fruta de la cesta' });
  const frutas = reto.mesa.map((fruta) => {
    const f = el('button.boton.fruta-reino', { type: 'button', 'aria-label': 'Fruta' }, fruta);
    f.dataset.fruta = fruta;
    arrastrable(f, { puede: () => ok && !f.classList.contains('usada'), alSoltar: (ev, { movido }) => { if (!movido || dentroDe(ev, cesta, 40)) poner(f); } });
    return f;
  });
  function poner(f) {
    clearTimeout(tapada);
    tapar();
    llevadas.push(f);
    f.classList.remove('pista');
    f.classList.add('usada');
    pintar();
    sonar('pop');
    animar(cesta, 'salta-reino');
    decir(nombreNumero(cuantas(f.dataset.fruta)));
    ctx.turno(llevadas.length);
  }
  function comprobar() {
    if (!ok) return;
    const falla = reto.pedido.some((p) => cuantas(p.fruta) !== p.cuantas) || llevadas.length !== reto.pedido.reduce((s, p) => s + p.cuantas, 0);
    if (!falla) { ok(); return; }
    fallos++;
    rebote(unicornio);
    asomar(6000);
    const sobra = llevadas.some((f) => cuantas(f.dataset.fruta) > (reto.pedido.find((p) => p.fruta === f.dataset.fruta)?.cuantas || 0));
    decir(FRASES.picnicMal).then(() => { if (sobra && ctx.vivo()) decir(FRASES.picnicSaca); });
    if (fallos < PISTA_TRAS) return;
    // Ayuda: salen de la cesta las que sobran y brillan las que faltan.
    for (let i = llevadas.length - 1; i >= 0; i--) {
      const { fruta } = llevadas[i].dataset;
      if (cuantas(fruta) > (reto.pedido.find((p) => p.fruta === fruta)?.cuantas || 0)) llevadas.splice(i, 1)[0].classList.remove('usada');
    }
    pintar();
    for (const p of reto.pedido) {
      frutas.filter((f) => f.dataset.fruta === p.fruta && !f.classList.contains('usada')).slice(0, p.cuantas - cuantas(p.fruta)).forEach((f) => f.classList.add('pista'));
    }
  }
  const ya = boton('✅', comprobar, { clase: 'ya-reino', etiqueta: 'Ya está' });
  zona.append(el('div.pide-reino', unicornio, nube, cesta, ya), el('div.mantel-reino', ...frutas));
  zona.dataset.pedido = JSON.stringify(reto.pedido); // lo usa la prueba automática
  ctx.turno(0);
  ctx.explicar(reto.esconde ? FRASES.picnicEsconde : FRASES.picnicCifra);
  await hasta(ctx, (r) => { ok = r; });
  ok = null;
  if (!ctx.vivo()) return;
  clearTimeout(tapada);
  nube.classList.remove('tapada');
  unicornio.replaceChildren(cosa('unicornio-feliz'));
  animar(unicornio, 'salta-reino');
  sonar('acierto');
  await esperar(1300);
}

/** 4. Todos los espejos reflejan lo mismo menos uno. */
async function diferente(zona, reto, ctx) {
  for (const [r, ronda] of reto.rondas.entries()) {
    if (!ctx.vivo()) return;
    let fallos = 0;
    await hasta(ctx, (ok) => {
      let hecho = false;
      const espejos = Array.from({ length: ronda.espejos }, (_, i) => {
        const raro = i === ronda.cual;
        const b = boton(el(`span.reflejo${raro && ronda.tipo !== 'otro' ? `.${ronda.tipo}` : ''}`, raro ? ronda.distinto : ronda.igual), async () => {
          if (hecho) return;
          if (!raro) {
            fallos++;
            rebote(b);
            decir(FRASES.lagoNo);
            if (fallos >= PISTA_TRAS) espejos[ronda.cual].classList.add('pista');
            return;
          }
          hecho = true;
          b.classList.remove('pista');
          b.classList.add('hallado');
          sonar('acierto');
          if (hayEfectos()) confeti(b, { cantidad: 10 });
          await esperar(1000);
          ok();
        }, { clase: 'espejo-reino', etiqueta: 'Espejo' });
        if (raro) b.dataset.raro = ''; // lo usa la prueba automática
        return b;
      });
      zona.replaceChildren(el(`div.espejos-reino.de-${ronda.espejos}`, ...espejos));
      ctx.turno(r);
      if (r) decir(FRASES.lagoOtra); else ctx.explicar(FRASES.lago);
    });
    zona.dataset.ronda = r + 1;
  }
}

/** 4b. Todos los espejos son diferentes menos dos: se tocan los dos iguales. */
async function pareja(zona, reto, ctx) {
  for (const [r, ronda] of reto.rondas.entries()) {
    if (!ctx.vivo()) return;
    let fallos = 0;
    await hasta(ctx, (ok) => {
      let primero = null;
      let hecho = false;
      const espejos = ronda.reflejos.map(({ e, como }, i) => {
        const b = boton(el(`span.reflejo${como ? `.${como}` : ''}`, e), async () => {
          if (hecho) return;
          if (primero == null || primero === i) {
            primero = primero === i ? null : i;
            b.classList.toggle('elegida', primero === i);
            sonar('toque');
            return;
          }
          const otro = espejos[primero];
          const bien = ronda.iguales.includes(i) && ronda.iguales.includes(primero);
          otro.classList.remove('elegida');
          primero = null;
          if (!bien) {
            fallos++;
            rebote(b);
            animar(otro, 'rebota');
            decir(FRASES.lagoParejaNo);
            if (fallos >= PISTA_TRAS + 1) ronda.iguales.forEach((x) => espejos[x].classList.add('pista'));
            return;
          }
          hecho = true;
          for (const x of [b, otro]) {
            x.classList.remove('pista');
            x.classList.add('hallado');
            if (hayEfectos()) confeti(x, { cantidad: 8 });
          }
          sonar('acierto');
          await esperar(1100);
          ok();
        }, { clase: 'espejo-reino', etiqueta: 'Espejo' });
        if (ronda.iguales.includes(i)) b.dataset.igual = ''; // lo usa la prueba automática
        return b;
      });
      zona.replaceChildren(el(`div.espejos-reino.de-${ronda.espejos}`, ...espejos));
      ctx.turno(r);
      if (r) decir(FRASES.lagoParejaOtra); else ctx.explicar(FRASES.lagoPareja);
    });
    zona.dataset.ronda = r + 1;
  }
}

/** 5. La lámina de la llave, en trozos girados: cada toque da un cuarto de vuelta. */
async function girar(zona, reto, ctx) {
  const lado = 300 / reto.lado;
  let bien = reto.giros.filter((g) => !g).length;
  const dibujada = lamina(reto.lamina);
  let puzle = null;
  await hasta(ctx, (ok) => {
    const piezas = reto.giros.map((faltan, i) => {
      let giro = 360 - faltan * 90; // con `faltan` toques vuelve a su sitio
      const f = Math.floor(i / reto.lado);
      const dibujo = el('span.trozo', { html: `<svg viewBox="${(i % reto.lado) * lado} ${f * lado} ${lado} ${lado}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${dibujada}</svg>` });
      dibujo.style.rotate = `${giro}deg`;
      const p = boton(dibujo, () => {
        if (p.classList.contains('lista') || !faltan) return;
        giro += 90;
        faltan--;
        p.dataset.faltan = faltan;
        dibujo.style.rotate = `${giro}deg`;
        sonar('toque');
        if (faltan) return;
        p.classList.add('lista');
        sonar('estrella');
        ctx.turno(++bien);
        if (bien === reto.giros.length) ok();
      }, { clase: `pieza-reino${faltan ? '' : ' lista'}`, etiqueta: 'Trozo de la llave' });
      p.dataset.faltan = faltan;
      return p;
    });
    puzle = el('div.puzle-reino', { style: { '--lado': reto.lado } }, ...piezas);
    zona.append(puzle);
    ctx.turno(bien);
    ctx.explicar(reto.lamina === 'llave' ? FRASES.torre : FRASES.torreGira);
  });
  if (!ctx.vivo()) return;
  puzle.classList.add('entera');
  sonar('acierto');
  await esperar(1300);
}

/** 5b. Los trozos están cambiados de sitio: se tocan dos y se cambian. Los que ya están bien se quedan. Al lado, el modelo. */
async function cambiar(zona, reto, ctx) {
  const lado = 300 / reto.lado;
  const dibujada = lamina(reto.lamina);
  const orden = [...reto.orden];
  const svgDe = (vista) => `<svg viewBox="${vista}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${dibujada}</svg>`;
  const trozos = orden.map((_, i) => el('span.trozo', { html: svgDe(`${(i % reto.lado) * lado} ${Math.floor(i / reto.lado) * lado} ${lado} ${lado}`) }));
  let puzle = null;
  let elegido = null;
  await hasta(ctx, (ok) => {
    let cambios = 0;
    const sitios = orden.map((_, i) => boton([], () => {
      if (orden[i] === i) return;
      if (elegido == null || elegido === i) {
        elegido = elegido === i ? null : i;
        sitios[i].classList.toggle('elegida', elegido === i);
        sonar('toque');
        return;
      }
      const j = elegido;
      elegido = null;
      sitios[j].classList.remove('elegida');
      [orden[i], orden[j]] = [orden[j], orden[i]];
      pintar();
      const bien = [i, j].filter((x) => orden[x] === x).length;
      sonar(bien ? 'estrella' : 'pop');
      ctx.turno(++cambios);
      if (orden.every((x, y) => x === y)) ok();
    }, { clase: 'pieza-reino', etiqueta: 'Trozo del dibujo' }));
    function pintar() {
      sitios.forEach((b, i) => {
        if (b.firstChild !== trozos[orden[i]]) b.append(trozos[orden[i]]);
        b.dataset.trozo = orden[i]; // lo usa la prueba automática
        b.classList.toggle('lista', orden[i] === i);
      });
    }
    pintar();
    puzle = el('div.puzle-reino', { style: { '--lado': reto.lado } }, ...sitios);
    zona.append(el('div.puzle-y-modelo', el('div.modelo-reino', { 'aria-hidden': 'true', html: svgDe('0 0 300 300') }), puzle));
    ctx.turno(0);
    ctx.explicar(FRASES.torreCambia);
  });
  if (!ctx.vivo()) return;
  puzle.classList.add('entera');
  sonar('acierto');
  await esperar(1300);
}

/** 6. El dragón se ha perdido: un laberinto de verdad (el mismo juego de Trazos), más grande en cada prueba. */
async function laberinto(zona, reto, ctx) {
  await cargarEstilos('juegos');
  if (!ctx.vivo()) return;
  const control = new AbortController();
  ctx.alSalir(() => control.abort());
  ctx.turno(null);
  const frase = FRASES.dragonLaberinto;
  ctx.frase = frase;
  const jugando = juegoLaberinto.jugar({
    items: [{ id: 'dragon', laberinto: { cols: reto.cols - 1, filas: reto.filas - 1 } }], // el nivel 3 del juego le añade una casilla
    opciones: 3,
    asignatura: { laberinto: { parejas: [{ personaje: '🐲', meta: '🏰', frase }] } },
    comun: { pista: FRASES.dragonPista, acierto: [FRASES.hecho], aciertoTarde: [FRASES.hecho] },
    contenedor: zona,
    senal: control.signal,
    decir,
    sonar,
    celebrar: (nodo, o) => { if (hayEfectos()) confeti(nodo, o); },
    alResultado() {},
  });
  // El dragón del laberinto es el mismo del reino (el de la familia o el de la app), no el del emoji.
  const ficha = zona.querySelector('image.ficha');
  ficha?.setAttribute('href', urlDragon());
  ficha?.setAttribute('preserveAspectRatio', 'xMidYMid meet');
  await jugando;
}

/** 6b. Cosquillas entre los dos: se encienden dos manos, una a cada lado, y hay que tocarlas a la vez. */
const MANOS = [[12, 16], [4, 52], [14, 88], [88, 16], [96, 52], [86, 88]]; // sitio de cada una, en % del dragón
const A_LA_VEZ_MS = 900; // margen: no hace falta que sea exacto
async function cosquillas(zona, reto, ctx) {
  let n = 0;
  let ok = null;
  let riendo = 0;
  let fallos = 0;
  const bicho = el('div.dragon-reino', cosa('dragon'), cosa('dragon-feliz', 'feliz'));
  const relleno = el('div.relleno-risa');
  const barra = el('div.barra-risa', relleno);
  const cuando = MANOS.map(() => -Infinity); // hasta cuándo vale cada mano (mientras se aprieta, siempre)
  const manos = MANOS.map(([x, y], i) => {
    const m = el(`button.boton.mano-reino${i > 2 ? '.der' : ''}`, { type: 'button', 'aria-label': 'Cosquillas' }, el('span', '✋'));
    m.style.left = `${x}%`;
    m.style.top = `${y}%`;
    m.dataset.mano = i;
    // pointerdown, no click: los dos tocan a la vez y Chrome solo manda «click» del primer dedo.
    m.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!ok || !reto.manos[n]?.includes(i)) return;
      cuando[i] = Infinity;
      m.classList.add('apretada');
      sonar('pop');
      const [a, b] = reto.manos[n];
      const ahora = performance.now();
      if (cuando[a] >= ahora && cuando[b] >= ahora) reir();
    });
    const soltar = () => {
      if (cuando[i] !== Infinity) return;
      cuando[i] = performance.now() + A_LA_VEZ_MS;
      m.classList.remove('apretada');
      if (++fallos % 6 === 0) decir(FRASES.dragonManos);
    };
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) m.addEventListener(t, soltar);
    return m;
  });
  const encender = () => {
    manos.forEach((m, i) => m.classList.toggle('encendida', !!reto.manos[n]?.includes(i)));
    zona.dataset.manos = reto.manos[n]?.join() || ''; // lo usa la prueba automática
  };
  function reir() {
    n++;
    fallos = 0;
    cuando.fill(-Infinity);
    manos.forEach((m) => m.classList.remove('apretada'));
    relleno.style.scale = `${n / reto.manos.length} 1`;
    sonar('acierto');
    animar(bicho, n % 2 ? 'se-rie-a' : 'se-rie-b');
    bicho.classList.add('rie');
    clearTimeout(riendo);
    encender();
    if (n >= reto.manos.length) { ok(); return; }
    if (n === Math.round(reto.manos.length / 2)) decir(FRASES.dragonRie);
    riendo = setTimeout(() => bicho.classList.remove('rie'), 900);
  }
  bicho.append(...manos);
  zona.append(barra, bicho);
  encender();
  ctx.turno(null); // los dos a la vez
  ctx.explicar(FRASES.dragon).then(() => { if (ctx.vivo() && !n) decir(FRASES.dragonManos); });
  await hasta(ctx, (r) => { ok = r; });
  ok = null;
  if (!ctx.vivo()) return;
  if (hayEfectos()) confeti(bicho);
  await esperar(1400);
}

const segunTipo = (tipos) => (zona, reto, ctx) => tipos[reto.tipo](zona, reto, ctx);
export const JUGAR = {
  jardin,
  baile: segunTipo({ sombras, falta }),
  picnic: segunTipo({ dibujo: pideDibujo, cuenta: pideCuenta }),
  lago: segunTipo({ diferente, pareja }),
  torre: segunTipo({ girar, cambiar }),
  dragon: segunTipo({ laberinto, cosquillas }),
};
