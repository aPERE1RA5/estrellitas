// El Reino de las Estrellas Perdidas: pantalla de inicio, mapa del cuento, paradas y castillo. La lógica está en core/reino.js, los
// retos en paradas.js y los dibujos en dibujos.js. Se guarda al ganar cada parada: salir a medias nunca pierde nada.
import { el, boton, esperar, svg, animar } from '../dom.js';
import { cargarEstilos } from '../estilos.js';
import { dibujarAvatar } from '../yo.js';
import { avisarFalloGuardado } from '../guardado.js';
import { hayEfectos, confeti, lluvia, mover } from '../efectos.js';
import { decir, callar } from '../../core/audio.js';
import { sonar, sonarNota } from '../../core/sonidos.js';
import { ajustes } from '../../core/ajustes.js';
import { pegatinaDeAventura } from '../../core/coleccion.js';
import { crearVisual } from '../visual.js';
import { asegurarYo, asegurarMiniaturas, urlPremio, IDS_REINO, IDS_FONDOS_REINO } from '../../core/imagenes.js';
import {
  PARADAS, OBJETOS, FRASES, SITIOS, COLORES_JOYA, fraseAbre, joyasDe, objetosDe, nivelReino, retoDe,
  PRUEBAS, leerReino, ganarPrueba, terminarAventura, empezarDeNuevo,
} from '../../core/reino.js';
import { cosa, princesa, fondoReino } from './dibujos.js';
import { JUGAR } from './paradas.js';

const PAISAJE = {
  inicio: ['#cdb9ff', '#ffdcec', '#a9dcbb'], mapa: ['#bfe3ff', '#ffeaf3', '#a9dcbb'], jardin: ['#c4ecff', '#fff0f6', '#9ad9a6'], baile: ['#9d8be0', '#f3c8ea', '#c9a7e8'],
  picnic: ['#bfe8ff', '#fff6d8', '#a5dc9c'], lago: ['#b6d8ff', '#e6f4ff', '#7fc4e8'], torre: ['#8f86cf', '#ffd2c2', '#a99bc9'], dragon: ['#ffd9b0', '#fff0da', '#c5b59a'], castillo: ['#a48cf0', '#ffd6ea', '#b8dfae'],
};
const MANTENER_MS = 1300;
const GRANDES = /princesa|unicornio|dragon|llave|castillo|telon/; // lo que se ve grande usa la imagen entera; el resto, su miniatura

export async function pantallaReino(raiz, { avatar, volver, agotado = () => false }) {
  await Promise.all([
    cargarEstilos('reino'),
    asegurarYo([...IDS_REINO.filter((i) => GRANDES.test(i)), ...IDS_FONDOS_REINO, 'look-princesa-pie']),
    asegurarMiniaturas(IDS_REINO.filter((i) => !GRANDES.test(i) || i.startsWith('reino-parada'))),
  ]);
  let estado = await leerReino();
  let ayuda = null; // lo que repite el sol
  let salir = () => {};
  const guardar = async (que) => {
    try { estado = await que(); } catch { avisarFalloGuardado(); }
  };

  /** Pantalla con la barra de siempre: volver, las 5 joyas y el sol (repite lo que hay que hacer). */
  function montar(id, { clase = '', atras, turnos = false }, ...dentro) {
    salir(); // cierra lo que estuviera esperando la pantalla anterior
    const esperando = [];
    const llevas = joyasDe(estado.hechas);
    const joyas = COLORES_JOYA.map((_, i) => el(`span.hueco-joya${i < llevas ? '.ganada' : ''}`, cosa(`joya-${i + 1}`)));
    const medallas = turnos ? [el('span.medalla', { html: dibujarAvatar(avatar, { recorte: 'cabeza' }) }), el('span.medalla', '👪')] : [];
    const guardado = el('span.guardado-reino', { 'aria-hidden': 'true' }, '⭐');
    const pantalla = el(`div.pantalla.reino.reino-${id}${clase}`,
      el('header.barra',
        boton('⬅️', () => { sonar('toque'); atras(); }, { clase: 'redondo', etiqueta: 'Volver' }),
        medallas.length ? el('div.medallas', ...medallas) : null,
        el('div.joyas-reino', { 'data-joyas': llevas }, ...joyas),
        el('div.sol-y-guardado', guardado, boton('☀️', () => ayuda?.(), { clase: 'redondo sol-reino', etiqueta: 'Escuchar otra vez' }))),
      ...dentro);
    pantalla.style.background = fondoReino(id, PAISAJE[id]);
    raiz.replaceChildren(pantalla);
    const estaPantalla = () => { while (esperando.length) esperando.pop()(); };
    salir = estaPantalla;
    return {
      pantalla,
      joyas,
      vivo: () => pantalla.isConnected,
      alSalir: (f) => esperando.push(f),
      /** A quién le toca: par, la princesa; impar, quien la acompaña; null, los dos. Solo lo sugiere. */
      turno(k) { medallas.forEach((m, i) => m.classList.toggle('toca', k == null || k % 2 === i)); },
      avisarGuardado() { animar(guardado, 'se-guarda'); },
    };
  }
  const irse = () => { salir(); callar(); volver(); };

  // --- Inicio
  function inicio(saluda = true) {
    const aMedias = estado.hechas > 0 || estado.prueba > 0;
    const jugar = boton([princesa(estado.hechas), el('span.play-reino', '▶️')], () => { sonar('estrella'); mapa(); }, { clase: 'jugar-reino', etiqueta: aMedias ? 'Continuar' : 'Jugar' });
    const coronas = el('div.coronas-reino', { 'aria-label': `Aventuras terminadas: ${estado.aventuras}` },
      ...Array.from({ length: Math.min(estado.aventuras, 8) }, () => cosa('corona')), estado.aventuras > 8 ? el('b', String(estado.aventuras)) : null);
    let nueva = null;
    if (aMedias) {
      // Empezar de nuevo borra la aventura a medias: hay que mantener el dedo (un toque suelto solo lo explica).
      nueva = boton([el('span.llenar-reino'), el('span', '🔄')], null, { clase: 'nueva-reino', etiqueta: 'Nueva aventura: mantener pulsado' });
      let t = 0;
      const soltar = () => { if (!t) return; clearTimeout(t); t = 0; nueva.classList.remove('llenando'); decir(FRASES.mantener); };
      nueva.addEventListener('pointerdown', () => {
        nueva.classList.add('llenando');
        t = setTimeout(async () => { t = 0; await guardar(empezarDeNuevo); sonar('compra'); inicio(false); decir(FRASES.bienvenida); }, MANTENER_MS);
      });
      for (const e of ['pointerup', 'pointercancel', 'pointerleave']) nueva.addEventListener(e, soltar);
    }
    const p = montar('inicio', { atras: irse }, el('main.inicio-reino', coronas, jugar, nueva));
    p.pantalla.dataset.hechas = estado.hechas; // lo usa la prueba automática
    const saludo = aMedias ? FRASES.sigue : estado.aventuras ? FRASES.otra : FRASES.bienvenida;
    ayuda = () => decir(saludo);
    if (saluda) ayuda();
  }

  // --- Mapa del cuento. `desde`: la parada recién ganada (la princesa anda desde allí hasta la siguiente).
  async function mapa(desde = null) {
    if (agotado()) return irse(); // todo está guardado: se sigue otro día
    const { hechas } = estado;
    const enCastillo = hechas === PARADAS.length;
    const lugares = [...PARADAS, { id: 'castillo', nombre: 'El Castillo', color: '#d9c4ff' }].map((l, i) => {
      const como = i < hechas ? 'hecha' : i === hechas ? 'toca' : 'lejos';
      const b = boton([cosa(`parada-${l.id}`), i < hechas ? el('span.hecha-reino', '⭐') : null, como === 'toca' && estado.prueba ? pasosReino(estado.prueba) : null], () => {
        if (como === 'lejos') { rebotar(b); decir(FRASES.cerrado); return; }
        sonar('estrella');
        animar(b, 'salta-reino');
        if (l.id === 'castillo') castillo(); else parada(i);
      }, { clase: `lugar-reino ${como}`, etiqueta: l.nombre });
      b.style.setProperty('--color', l.color);
      b.dataset.parada = l.id;
      return b;
    });
    const rebotar = (b) => { sonar('bup'); animar(b, 'rebota'); };
    const ella = el('div.ella-reino', princesa(hechas));
    const camino = svg('svg', { class: 'camino-reino', viewBox: '0 0 100 100', preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    const puente = el(`span.puente-reino${hechas >= 3 ? '.puesto' : ''}`, { 'aria-hidden': 'true' }, cosa('arcoiris'));
    const cuerpo = el('main.mapa-reino', camino, puente, ...lugares, ella);

    // La Mochila Real: se abre y enseña lo ganado; tocar un objeto dice su nombre.
    const tiene = objetosDe(hechas);
    const dentro = el('div.dentro-mochila', { hidden: true }, ...Object.keys(OBJETOS).map((o) => {
      const si = tiene.includes(o);
      const b = boton(cosa(o), () => { if (si) { sonar('estrella'); animar(b, 'salta-reino'); decir(OBJETOS[o]); } }, { clase: `objeto-reino${si ? '' : ' falta'}`, etiqueta: OBJETOS[o] });
      return b;
    }));
    const mochila = boton([cosa('mochila'), tiene.length ? el('span.globo-cuenta', String(tiene.length)) : null], () => {
      sonar('toque');
      dentro.hidden = !dentro.hidden;
      if (!dentro.hidden && !tiene.length) decir(FRASES.mochilaVacia);
    }, { clase: 'boton-mochila', etiqueta: 'Mochila Real' });

    const p = montar('mapa', { atras: () => inicio(false) }, cuerpo, el('footer.pie-reino', mochila, dentro));
    p.pantalla.dataset.hechas = hechas;
    ayuda = () => decir(FRASES.camino);

    const colocar = () => {
      const horizontal = cuerpo.clientWidth >= cuerpo.clientHeight;
      const pos = SITIOS.map(([x, y]) => (horizontal ? [x, y] : [y, x]));
      cuerpo.classList.toggle('de-pie', !horizontal);
      lugares.forEach((b, i) => { b.style.left = `${pos[i][0]}%`; b.style.top = `${pos[i][1]}%`; });
      ella.style.left = `${pos[hechas][0]}%`;
      ella.style.top = `${pos[hechas][1]}%`;
      puente.style.left = `${(pos[2][0] + pos[3][0]) / 2}%`;
      puente.style.top = `${(pos[2][1] + pos[3][1]) / 2}%`;
      const d = pos.map(([x, y], i) => (i ? (horizontal ? `C${(pos[i - 1][0] + x) / 2} ${pos[i - 1][1]} ${(pos[i - 1][0] + x) / 2} ${y} ${x} ${y}` : `C${pos[i - 1][0]} ${(pos[i - 1][1] + y) / 2} ${x} ${(pos[i - 1][1] + y) / 2} ${x} ${y}`) : `M${x} ${y}`)).join('');
      camino.innerHTML = `<path class="borde" d="${d}"/><path class="tierra" d="${d}"/>`;
    };
    colocar();
    const vigia = new ResizeObserver(colocar);
    vigia.observe(cuerpo);
    p.alSalir(() => vigia.disconnect());

    if (desde == null) { ayuda(); return; }
    p.avisarGuardado();
    const [a, b] = [lugares[desde].getBoundingClientRect(), lugares[hechas].getBoundingClientRect()];
    mover(ella, [{ translate: `${a.left - b.left}px ${a.top - b.top}px` }, { translate: '0 0' }], { duration: hechas >= 2 ? 1100 : 1700, easing: 'ease-in-out' });
    if (desde === 2) animar(puente, 'aparece-puente');
    if (enCastillo) decir(FRASES.camino); // el dragón ya la ha llevado volando
  }

  /** Las pruebas de una parada, como estrellitas: ganadas, la de ahora y las que faltan. */
  const pasosReino = (ganadas) => el('div.pruebas-reino', { 'aria-label': `Prueba ${Math.min(ganadas + 1, PRUEBAS)} de ${PRUEBAS}`, 'data-ganadas': ganadas },
    ...Array.from({ length: PRUEBAS }, (_, k) => el(`span${k < ganadas ? '.ganada' : k === ganadas ? '.ahora' : ''}`, '⭐')));

  // --- Una parada: sus pruebas seguidas, cada una más difícil. Se guarda al ganar cada una: se puede dejar a medias y seguir otro día.
  async function parada(i) {
    const { id } = PARADAS[i];
    const nueva = i === estado.hechas;
    let ganadas = nueva ? estado.prueba : 0;
    const hueco = el('div.hueco-zona');
    const p = montar(id, { atras: () => { callar(); mapa(); }, turnos: true, clase: '.en-parada' }, hueco);
    let ctx = {};
    ayuda = () => (ctx.repetirAyuda ? ctx.repetirAyuda() : decir(ctx.frase || FRASES[id]));
    while (ganadas < PRUEBAS) {
      const zona = el('main.zona-reino', { 'data-prueba': ganadas });
      hueco.replaceChildren(pasosReino(ganadas), zona);
      ctx = { vivo: p.vivo, alSalir: p.alSalir, turno: p.turno, repetirAyuda: null, explicar(frase) { this.frase = frase; return decir(frase); } };
      await JUGAR[id](zona, retoDe(id, nivelReino(estado.aventuras), ganadas, Math.random, ajustes().dificultadReino), ctx);
      if (!p.vivo()) return;
      ganadas++;
      if (nueva) {
        await guardar(() => ganarPrueba(i));
        p.avisarGuardado();
      }
      if (ganadas === PRUEBAS) break;
      if (agotado()) { irse(); return; } // lo ganado está guardado
      const pasos = pasosReino(ganadas);
      hueco.firstChild.replaceWith(pasos);
      animar(pasos.children[ganadas - 1], 'salta-reino');
      sonar('estrella');
      if (hayEfectos()) confeti(pasos.children[ganadas - 1], { cantidad: 10 });
      ctx.repetirAyuda = null;
      await decir(FRASES[`prueba${ganadas}`]);
      if (!p.vivo()) return;
    }
    premio(i, nueva);
  }

  // --- Lo que se gana: la joya, el objeto y la princesa con él puesto.
  async function premio(i, nueva) {
    const { id, joya, objeto } = PARADAS[i];
    const seguir = boton('➡️', () => mapa(nueva ? i : null), { clase: 'redondo seguir-reino', etiqueta: 'Seguir' });
    const cosas = [joya != null ? cosa(`joya-${joya + 1}`) : null, objeto ? cosa(objeto) : null].filter(Boolean).map((c) => el('div.ganado-reino', c));
    if (id === 'dragon') cosas.push(el('div.ganado-reino.amigo', cosa('dragon-feliz')));
    const p = montar(id, { atras: () => { callar(); mapa(nueva ? i : null); }, clase: '.en-premio' },
      el('main.premio-reino', el('div.ella-grande', princesa(estado.hechas)), el('div.ganados-reino', ...cosas), seguir));
    p.pantalla.dataset.premio = id;
    p.avisarGuardado();
    sonar('fin');
    if (hayEfectos()) confeti(p.pantalla.querySelector('.ella-grande'));
    ayuda = async () => {
      decir(nueva ? fraseAbre(id) : FRASES.hecho);
    };
    await decir(joya != null && nueva ? FRASES.joya : FRASES.hecho);
    if (p.vivo() && nueva) ayuda();
  }

  // --- Castillo: las joyas vuelan a la corona, fiesta y otra aventura.
  async function castillo() {
    const corona = el('div.corona-final', cosa('corona'));
    const ella = el('div.ella-grande', princesa(6));
    const otra = boton('🔄', () => inicio(), { clase: 'redondo seguir-reino', etiqueta: 'Otra aventura' });
    otra.hidden = true;
    const p = montar('castillo', { atras: () => { callar(); inicio(false); } },
      el('main.castillo-reino', el('div.torres-reino', cosa('castillo')), el('div.fiesta-reino', cosa('unicornio-feliz'), el('div.centro-fiesta', corona, ella), cosa('dragon-feliz')), otra));
    const antes = estado.aventuras;
    await guardar(terminarAventura); // antes de la fiesta: si se cierra la app ahora, no se pierde
    ayuda = () => decir(FRASES.final);
    await decir(FRASES.castillo);
    for (const [i, j] of p.joyas.entries()) {
      if (!p.vivo()) return;
      const [a, b] = [j.getBoundingClientRect(), corona.getBoundingClientRect()];
      mover(j, [{ translate: '0 0', scale: 1 }, { translate: `${b.left + b.width / 2 - a.left - a.width / 2}px ${b.top + b.height / 2 - a.top - a.height / 2}px`, scale: 0.7 }], { duration: 650, easing: 'ease-in-out' });
      await esperar(620);
      j.classList.remove('ganada');
      sonarNota([523, 587, 659, 784, 1047][i]);
      animar(corona, 'salta-reino');
    }
    if (!p.vivo()) return;
    ella.replaceChildren(princesa(6, true));
    corona.classList.add('puesta');
    p.pantalla.classList.add('de-fiesta');
    p.avisarGuardado();
    sonar('fin');
    if (hayEfectos()) lluvia();
    otra.hidden = false;
    // Su pegatina de aventura (sale de las aventuras guardadas: no se puede perder). Si no se ha guardado, no se celebra.
    const peg = estado.aventuras > antes ? pegatinaDeAventura(estado.aventuras) : null;
    if (peg) await asegurarYo([`peg-${peg.id}`]);
    await decir(FRASES.final);
    if (!peg || !p.vivo()) return;
    const url = urlPremio(`peg-${peg.id}`);
    const premioPeg = boton(url ? el('img.prem-img', { src: url, alt: '' }) : crearVisual({ tipo: 'emoji', valor: peg.emoji }), () => { sonar('estrella'); animar(premioPeg, 'salta-reino'); decir(peg.nombre); },
      { clase: 'pegatina-aventura', etiqueta: peg.nombre });
    premioPeg.dataset.pegatina = peg.id; // lo usa la prueba automática
    otra.after(premioPeg);
    sonar('compra');
    if (hayEfectos()) confeti(premioPeg, { cantidad: 14 });
    ayuda = () => decir(peg.nombre);
    await decir(FRASES.pegatina);
    if (p.vivo()) decir(peg.nombre);
  }

  inicio();
}
