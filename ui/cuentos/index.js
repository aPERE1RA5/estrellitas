// Un cuento animado: portada (escuchar o leer), el cuento con su pausa y los dos juegos del final. El motor está en motor.js, las escenas
// en <id>.js, los textos en core/cuentos.js y las láminas y la voz en cuentos/<id>/ (se descargan al abrirlo, nunca al instalar la app).
import { el, boton, esperar, animar } from '../dom.js';
import { cargarEstilos } from '../estilos.js';
import { avisarFalloGuardado } from '../guardado.js';
import { hayEfectos, confeti, lluvia, mover } from '../efectos.js';
import { decir, callar } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { ajustes } from '../../core/ajustes.js';
import { cuentoPorId, frasesDe, palabraLimpia, leerCuento, guardarCuento, avanzar, vocesDe, retoOrdenar, retoQuien, pegatinaDeCuento, archivoPeg, archivoPagina, FRASES_CUENTOS as F, TONOS } from '../../core/cuentos.js';
import { crearMotor } from './motor.js';
import { abreMicro, hayMicro } from './micro.js';

export { pantallaLibreria } from './libreria.js';

const RONDAS_ORDENAR = [3, 4, 5]; // láminas de cada ronda
const PREGUNTAS_QUIEN = 5;

export async function pantallaCuento(raiz, { id, volver, agotado = () => false, sinInstalar = async () => {} }) {
  const cuento = cuentoPorId(id), base = `cuentos/${id}/`, frases = frasesDe(cuento);
  const [, , propias] = await Promise.all([cargarEstilos('cuentos'), cargarEstilos('juegos'), vocesDe(cuento).catch(() => new Map())]);
  let estado = await leerCuento(cuento);
  let modoLeer = false; // cómo se abre la página que elija: como la última vez
  let cerrar = () => {}; // lo que haya que parar al dejar la pantalla actual
  const poner = (pantalla, alCerrar = () => {}) => { cerrar(); cerrar = alCerrar; raiz.replaceChildren(pantalla); return pantalla; };
  const irse = () => { cerrar(); callar(); volver(); };
  const dibujo = (n, alt = '') => el('img', { src: `${base}${n}.webp`, alt, draggable: 'false' });
  const atras = (f) => boton('⬅️', () => { sonar('toque'); f(); }, { clase: 'redondo', etiqueta: 'Volver' });

  // --- Portada
  function portada(frase = F.hola) {
    const empezado = estado.escena > 0;
    const modo = (icono, clase, etiqueta, leer) => boton(icono, () => contar(leer), { clase: `modo-cuento ${clase}`, etiqueta });
    const p = poner(el('div.pantalla.cuento-inicio',
      el('header.barra', atras(irse), boton('🖼️', () => paginas(), { clase: 'redondo', etiqueta: 'Elegir página' }),
        empezado ? boton('🔁', async () => { await guarda((e) => ({ ...e, escena: 0, vistas: [] })); portada(); }, { clase: 'redondo', etiqueta: 'Desde el principio' }) : null),
      el('main.portada-cuento',
        el('div.caja-tapa', el('div.tapa-cuento', dibujo('tapa', cuento.nombre))), // entera, sin estirarla ni recortarla
        el('div.modos-cuento', modo('👂', 'escuchar', empezado ? 'Seguir escuchando' : 'Escuchar el cuento', false), modo('📖', 'leer', empezado ? 'Seguir leyendo' : 'Leer el cuento', true)),
        estado.veces ? el('div.juegos-cuento',
          boton(cuento.iconos.slice(0, 3).map((n) => dibujo(n)), ordenar, { clase: 'juego-cuento', etiqueta: 'Ordenar el cuento' }),
          boton(cuento.iconos.slice(3).map((n) => dibujo(n)), quien, { clase: 'juego-cuento caras', etiqueta: '¿Quién lo dijo?' })) : null)));
    p.style.setProperty('--fondo-tapa', `url("${new URL(`${base}tapa-fondo.webp`, document.baseURI)}")`); // sus colores, borrosos
    p.dataset.escena = estado.escena;
    decir(empezado && frase === F.hola ? F.seguir : frase);
  }

  // --- Las páginas: todas a la vista y todas se pueden abrir. Arriba, si se escucha o se lee; las ya vistas, con su ✔.
  function paginas({ faltan = false } = {}) {
    sonar('toque');
    const frase = faltan ? F.faltan : F.paginas;
    const elige = (icono, clase, etiqueta, leer) => {
      const b = boton(icono, () => { sonar('toque'); modoLeer = leer; marcar(); decir(etiqueta); }, { clase: `redondo elige-modo ${clase}`, etiqueta });
      b.dataset.leer = leer;
      return b;
    };
    const modos = [elige('👂', 'escuchar', F.escuchar, false), elige('📖', 'leer', F.leer, true)];
    const marcar = () => modos.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.leer === String(modoLeer))));
    marcar();
    poner(el('div.pantalla.cuento-paginas',
      el('header.barra', atras(() => portada()), el('div.modos-pagina', modos), boton('🔊', () => decir(frase), { clase: 'redondo', etiqueta: 'Escuchar otra vez' })),
      el(`main.rejilla-paginas${cuento.escenas > 12 ? '.larga' : ''}`, Array.from({ length: cuento.escenas }, (_, n) => {
        const vista = estado.vistas.includes(n);
        const b = boton([dibujo(archivoPagina(cuento, n + 1)), el('b', String(n + 1)), vista ? el('span.vista-pagina', '✔') : null],
          async () => { await guarda((e) => ({ ...e, escena: n })); contar(modoLeer); }, { clase: `pagina-cuento${faltan && !vista ? ' pista-cuento' : ''}`, etiqueta: `Página ${n + 1}` });
        b.dataset.pagina = n;
        return b;
      }))));
    decir(frase);
  }
  const guarda = async (cambio) => { try { estado = await guardarCuento(cuento, cambio); } catch { avisarFalloGuardado(); } };

  // --- El cuento
  async function contar(leer) {
    callar();
    sonar('toque');
    modoLeer = leer;
    const antes = estado.veces;
    const lienzo = el('div.lienzo-cuento'), carga = el('div.carga-cuento', { 'aria-label': 'Cargando' }, el('span', '📖'));
    let motor = null, vivo = true, i = estado.escena;
    const pausa = el('div.pausa-cuento', { hidden: true },
      boton('🏠', () => { sonar('toque'); portada(); }, { clase: 'redondo', etiqueta: 'Salir del cuento' }),
      boton('▶️', () => parar(false), { clase: 'redondo seguir', etiqueta: 'Seguir' }),
      boton('🔁', () => contarDesde(i), { clase: 'redondo', etiqueta: 'Repetir esta página' }));
    const parar = (si) => { if (!motor || !vivo) return; motor.pausa(si); pausa.hidden = !si; };
    const oculta = () => { if (document.hidden) parar(true); };
    const p = poner(el(`div.pantalla.cuento${leer ? '.leyendo' : ''}`, lienzo, carga, boton(el('span', '❚❚'), () => parar(true), { clase: 'redondo pausar-cuento', etiqueta: 'Pausa' }), pausa),
      () => { vivo = false; document.removeEventListener('visibilitychange', oculta); motor?.fin(); });
    document.addEventListener('visibilitychange', oculta);
    const contarDesde = async (n) => { await guarda((e) => ({ ...e, escena: n })); contar(leer); };
    try {
      const [{ ESCENAS }, cajas] = await Promise.all([cuento.modulo(), fetch(`${base}${cuento.cajas || 'cajas.json'}`).then((r) => { if (!r.ok) throw new Error('sin cuento'); return r.json(); })]);
      if (!vivo) return;
      const a = ajustes();
      motor = crearMotor({ raiz: lienzo, cajas, frases, leer, tonos: TONOS, calma: !hayEfectos(), volumen: a.volumen, efectos: a.sonidos, micro: a.soplarDeVerdad && hayMicro() ? abreMicro : null,
        url: (n) => `${base}${n}.webp`,
        voz: async (n) => {
          if (!a.voz) return null;
          if (propias.has(n)) return { datos: await propias.get(n).arrayBuffer(), propia: true };
          const r = await fetch(`${base}voz/${n}.mp3`);
          if (!r.ok) throw new Error(`sin voz ${n}`);
          return { datos: await r.arrayBuffer() };
        },
        alPalabra: (w) => decir(palabraLimpia(w)) });
      p.motor = motor; // lo usa la prueba automática
      guardarElResto(ESCENAS, leer, () => vivo);
      for (; i < ESCENAS.length; i++) {
        const [escena, ns] = ESCENAS[i], sigue = ESCENAS[i + 1];
        carga.hidden = false;
        await motor.prepara(escena, ns);
        if (!vivo) return;
        carga.hidden = true;
        p.dataset.escena = i;
        if (sigue) motor.prepara(...sigue).catch(() => {}); // si ahora falla, se vuelve a pedir al llegar
        motor.fijaCamara(...escena.camara);
        await motor.cuenta(escena, ns);
        if (!vivo) return;
        motor.olvida(escena, ns, sigue?.[0]);
        await guarda((e) => avanzar(cuento, e, i));
      }
      if (vivo) final(estado.veces > antes ? pegatinaDeCuento(cuento, estado.veces) : null);
    } catch (e) {
      if (!vivo) return;
      console.warn('El cuento no se ha podido abrir:', e);
      falla(leer);
    }
  }
  /** Con el cuento ya empezado, el resto se va guardando en la tablet: otro día se abre sin internet. Lo que ya ha grabado la familia no se descarga. */
  async function guardarElResto(escenas, leer, sigue) {
    if (!navigator.serviceWorker?.controller) return;
    const de = async ([e]) => { const o = await e.en3d?.().catch(() => null); return o ? [...o.imgs, o.archivo, `${o.archivo}.json`] : e.imgs; }; // con la casa en 3D, sus archivos en lugar de los de siempre
    const todo = [...new Set((await Promise.all(escenas.map(de))).flat())].concat(Array.from({ length: cuento.escenas }, (_, k) => archivoPagina(cuento, k + 1)), cuento.pegatinas.map((_, k) => archivoPeg(cuento, k))).map((n) => (n.endsWith('.json') ? n : `${n}.webp`)).concat(Object.keys(frases).filter((n) => !propias.has(+n)).map((n) => `voz/${n}.mp3`));
    for (const f of todo) {
      await esperar(120);
      await sinInstalar();
      if (!sigue()) return;
      await fetch(base + f).then((r) => r.arrayBuffer()).catch(() => {});
    }
  }
  function falla(leer) {
    poner(el('div.pantalla.cuento-inicio.sin-cuento', el('header.barra', atras(irse)), el('main.portada-cuento', boton('🔄', () => contar(leer), { clase: 'modo-cuento', etiqueta: 'Probar otra vez' }))));
    decir(F.fallo);
  }
  async function final(pegatina) {
    // Ha ido directa a las últimas páginas y nunca lo ha visto entero: se le enseñan las que faltan.
    if (!estado.veces) return agotado() ? irse() : paginas({ faltan: true });
    if (pegatina) await regalar(pegatina);
    else { sonar('fin'); lluvia(); }
    if (agotado()) return irse(); // el cuento empezado se acaba siempre; los juegos, otro día
    portada(F.final);
  }
  /** La pegatina del cuento, en grande. Sigue sola al acabar la voz, o antes si la toca. */
  async function regalar(p) {
    let vivo = true, seguir;
    const tocada = new Promise((ok) => { seguir = ok; });
    const b = boton(el('img', { src: p.imagen, alt: '', draggable: 'false' }), () => { sonar('estrella'); seguir(); }, { clase: 'pegatina-cuento', etiqueta: p.nombre });
    b.dataset.pegatina = p.id;
    poner(el('div.pantalla.cuento-inicio.regalo-cuento', b), () => { vivo = false; seguir(); }).style.setProperty('--fondo-tapa', `url("${new URL(`${base}tapa-fondo.webp`, document.baseURI)}")`);
    sonar('fin');
    lluvia();
    await Promise.race([tocada, Promise.all([esperar(5000), (async () => { await decir(F.pegatina); if (vivo) await decir(p.nombre); await esperar(1200); })()])]); // también con la voz apagada da tiempo a verla
  }

  // --- Los dos juegos: nada se pierde al fallar; al segundo fallo, brilla lo que toca
  function pantallaJuego(clase, repite, ...dentro) {
    let vivo = true;
    const puntos = el('div.puntos-cuento');
    poner(el(`div.pantalla.cuento-juego.${clase}`, el('header.barra', atras(() => { callar(); portada(); }), puntos, boton('🔊', repite, { clase: 'redondo', etiqueta: 'Escuchar otra vez' })), ...dentro), () => { vivo = false; });
    return { vivo: () => vivo, puntos: (hechos, total) => puntos.replaceChildren(...Array.from({ length: total }, (_, k) => el(`span.punto-cuento${k < hechos ? '.hecho' : ''}`))) };
  }
  async function acaba(j, frase) {
    sonar('fin');
    lluvia();
    await decir(frase);
    await esperar(600);
    if (j.vivo()) portada(F.final);
  }

  async function ordenar() {
    sonar('toque');
    const sitios = el('div.sitios-cuento'), mesa = el('div.mesa-cuento'), j = pantallaJuego('ordenar-cuento', () => decir(F.ordenar), el('main.tablero-cuento', sitios, mesa));
    decir(F.ordenar);
    for (const [ronda, cuantas] of RONDAS_ORDENAR.entries()) {
      j.puntos(ronda, RONDAS_ORDENAR.length);
      const r = retoOrdenar(cuento, cuantas);
      let k = 0, fallos = 0, ocupado = false;
      mesa.style.setProperty('--cuantas', cuantas); sitios.style.setProperty('--cuantas', cuantas);
      sitios.replaceChildren(...r.orden.map((_, q) => el('span.sitio-cuento', el('b', String(q + 1)))));
      await new Promise((ok) => {
        mesa.replaceChildren(...r.mesa.map((n) => {
          const b = boton(dibujo(`mini-${n}`), async () => {
            if (ocupado || b.classList.contains('puesta')) return;
            if (n !== r.orden[k]) {
              fallos++; sonar('casi'); animar(b, 'ladea'); decir(F.ordenarCasi);
              if (fallos >= 2) mesa.querySelector(`[data-mini="${r.orden[k]}"]`)?.classList.add('pista-cuento');
              return;
            }
            ocupado = true; fallos = 0; b.classList.remove('pista-cuento'); sonar('acierto');
            const de = b.getBoundingClientRect(), copia = dibujo(`mini-${n}`), sitio = sitios.children[k]; sitio.append(copia); b.classList.add('puesta');
            const a = copia.getBoundingClientRect();
            await mover(copia, [{ translate: `${de.x - a.x}px ${de.y - a.y}px`, scale: de.width / a.width }, { translate: '0px 0px', scale: 1 }], { duration: 420, easing: 'ease-out' })?.finished?.catch?.(() => {});
            ocupado = false;
            if (++k === r.orden.length) ok();
          }, { clase: 'mini-cuento', etiqueta: `Lámina ${n}` });
          b.dataset.mini = n;
          return b;
        }));
      });
      if (!j.vivo()) return;
      confeti(sitios);
      await esperar(1300);
      if (!j.vivo()) return;
    }
    j.puntos(RONDAS_ORDENAR.length, RONDAS_ORDENAR.length);
    await acaba(j, F.ordenarBien);
  }

  async function quien() {
    sonar('toque');
    const caras = el('div.caras-cuento');
    let suena = null, actual = null;
    const callaFrase = () => { suena?.pause(); suena = null; };
    // La frase suena con su voz del cuento (o la de la familia); una sola a la vez.
    const di = () => {
      callaFrase();
      if (!actual) return;
      const propia = propias.get(actual.frase), a = new Audio(propia ? URL.createObjectURL(propia) : `${base}voz/${actual.frase}.mp3`);
      a.volume = ajustes().volumen;
      a.playbackRate = propia ? 2 ** (TONOS[actual.quien] / 12) : 1;
      a.preservesPitch = !propia;
      a.onended = () => { if (propia) URL.revokeObjectURL(a.src); };
      suena = a;
      a.play().catch(() => decir(cuento.frases[actual.frase - 1][1]));
    };
    const altavoz = boton('👂', () => { callar(); di(); }, { clase: 'modo-cuento oye-cuento', etiqueta: 'Escuchar la frase' });
    const j = pantallaJuego('quien-cuento', () => { callaFrase(); decir(F.quien); }, el('main.tablero-cuento', altavoz, caras));
    const dejar = cerrar;
    cerrar = () => { callaFrase(); dejar(); };
    await decir(F.quien);
    for (const [k, q] of retoQuien(cuento, PREGUNTAS_QUIEN).entries()) {
      if (!j.vivo()) return;
      j.puntos(k, PREGUNTAS_QUIEN);
      actual = q;
      let fallos = 0;
      const acierta = new Promise((ok) => {
        caras.replaceChildren(...q.caras.map((quienEs) => {
          const b = boton(dibujo(`cara-${cuento.caras[quienEs]}`), async () => {
            callaFrase();
            if (quienEs === q.quien) { [...caras.children].forEach((x) => { x.disabled = true; }); sonar('acierto'); confeti(b); animar(b, 'salta-cuento'); decir(quienEs); return ok(); }
            fallos++; sonar('casi'); animar(b, 'ladea');
            if (fallos >= 2) caras.querySelector(`[data-quien="${q.quien}"]`)?.classList.add('pista-cuento');
            await decir(F.quienCasi);
            if (j.vivo() && actual === q && !suena) di();
          }, { clase: 'cara-cuento', etiqueta: quienEs });
          b.dataset.quien = quienEs;
          return b;
        }));
      });
      caras.dataset.frase = q.frase;
      di();
      await acierta;
      await esperar(1500);
    }
    actual = null;
    if (!j.vivo()) return;
    j.puntos(PREGUNTAS_QUIEN, PREGUNTAS_QUIEN);
    await acaba(j, F.quienBien);
  }

  portada();
}
