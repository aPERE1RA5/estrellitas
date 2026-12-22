// Los seis retos del reino. Cada uno: `async (zona, reto, ctx)`; termina cuando lo consiguen (o si se sale de la pantalla: `ctx.vivo()`).
// Nadie pierde: fallar es un sonido suave y un rebote; al segundo fallo, la respuesta brilla. `ctx.turno(k)` sugiere a quién le toca.
import { el, boton, esperar, animar } from '../dom.js';
import { arrastrable, dentroDe } from '../arrastrar.js';
import { hayEfectos, confeti } from '../efectos.js';
import { sonar, sonarNota } from '../../core/sonidos.js';
import { decir } from '../../core/audio.js';
import { nombreNumero } from '../../core/numeros.js';
import { FRASES } from '../../core/reino.js';
import { cosa, laminaLlave } from './dibujos.js';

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
  await decir(FRASES.jardin);
  for (const [r, notas] of reto.rondas.entries()) {
    if (r) await decir(FRASES.jardinOtra);
    ctx.turno(r);
    if (!ctx.vivo()) return;
    zona.dataset.melodia = notas.join(); // lo usa la prueba automática
    await melodia(notas);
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

/** 2. Cada cosa a su sombra: arrastrando o tocando la cosa y luego la sombra. */
async function baile(zona, reto, ctx) {
  const sombras = reto.sombras.map((id) => {
    const s = boton(cosa(id, 'en-sombra'), () => probar(s), { clase: 'sombra-reino', etiqueta: 'Sombra' });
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
      if (fallos >= PISTA_TRAS) sombras.forEach((x) => x.classList.toggle('pista', x.dataset.cosa === c.dataset.cosa));
      return;
    }
    s.replaceChildren(cosa(c.dataset.cosa));
    s.classList.add('lista');
    sombras.forEach((x) => x.classList.remove('pista'));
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
        const s = sombras.find((x) => dentroDe(ev, x, 24));
        elegir(c);
        if (s) probar(s, c);
      },
    });
    return c;
  });
  zona.append(el('div.fila-reino', ...sombras), el('div.fila-reino', ...cosas));
  ctx.turno(0);
  decir(FRASES.baile);
  await hasta(ctx, (r) => { ok = r; });
  await esperar(700);
}

/** 3. La cesta con lo que pide el unicornio en su nube. */
async function picnic(zona, reto, ctx) {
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
  decir(FRASES.picnic);
  await hasta(ctx, (r) => { ok = r; });
  if (!ctx.vivo()) return;
  unicornio.replaceChildren(cosa('unicornio-feliz'));
  animar(unicornio, 'salta-reino');
  sonar('acierto');
  await esperar(1300);
}

/** 4. Todos los espejos reflejan lo mismo menos uno. */
async function lago(zona, reto, ctx) {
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
      decir(r ? FRASES.lagoOtra : FRASES.lago);
    });
    zona.dataset.ronda = r + 1;
  }
}

/** 5. La lámina de la llave, en trozos girados: cada toque da un cuarto de vuelta. */
async function torre(zona, reto, ctx) {
  const lado = 300 / reto.lado;
  let bien = reto.giros.filter((g) => !g).length;
  const lamina = laminaLlave();
  let puzle = null;
  await hasta(ctx, (ok) => {
    const piezas = reto.giros.map((faltan, i) => {
      let giro = 360 - faltan * 90; // con `faltan` toques vuelve a su sitio
      const f = Math.floor(i / reto.lado);
      const dibujo = el('span.trozo', { html: `<svg viewBox="${(i % reto.lado) * lado} ${f * lado} ${lado} ${lado}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${lamina}</svg>` });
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
    decir(FRASES.torre);
  });
  if (!ctx.vivo()) return;
  puzle.classList.add('entera');
  sonar('acierto');
  await esperar(1300);
}

/** 6. Cosquillas entre los dos: dos plumas, una a cada lado. La barra de la risa solo sube. */
async function dragon(zona, reto, ctx) {
  let n = 0;
  let ok = null;
  let riendo = 0;
  const bicho = el('div.dragon-reino', cosa('dragon'), cosa('dragon-feliz', 'feliz'));
  const relleno = el('div.relleno-risa');
  const barra = el('div.barra-risa', relleno);
  const cosquilla = (nodo) => (e) => {
    e.preventDefault();
    if (!ok) return;
    n++;
    relleno.style.scale = `${Math.min(1, n / reto.cosquillas)} 1`;
    barra.dataset.n = n;
    sonar('pop');
    animar(nodo, 'cosquilla');
    animar(bicho, n % 2 ? 'se-rie-a' : 'se-rie-b');
    bicho.classList.add('rie');
    clearTimeout(riendo);
    if (n >= reto.cosquillas) { ok(); return; }
    if (n === Math.round(reto.cosquillas / 2)) decir(FRASES.dragonRie);
    riendo = setTimeout(() => bicho.classList.remove('rie'), 900);
  };
  // pointerdown, no click: los dos tocan a la vez y Chrome solo manda «click» del primer dedo.
  const pluma = (lado) => {
    const p = el(`button.boton.pluma-reino.${lado}`, { type: 'button', 'aria-label': 'Cosquillas' }, '✋');
    p.addEventListener('pointerdown', cosquilla(p));
    return p;
  };
  bicho.addEventListener('pointerdown', cosquilla(bicho));
  zona.append(barra, el('div.cosquillas-reino', pluma('izq'), bicho, pluma('der')));
  ctx.turno(null); // los dos a la vez
  decir(FRASES.dragon);
  await hasta(ctx, (r) => { ok = r; });
  ok = null;
  if (!ctx.vivo()) return;
  sonar('acierto');
  if (hayEfectos()) confeti(bicho);
  await esperar(1400);
}

export const JUGAR = { jardin, baile, picnic, lago, torre, dragon };
