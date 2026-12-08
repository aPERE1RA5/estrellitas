// Minilecciones «Aprende»: explicación animada con voz y con los propios dibujos, antes de practicar.
// La lógica (qué escenas tiene cada lección y qué se dice) está en core/lecciones.js; aquí solo se dibuja y se anima.
//
// Cada escena es «👀 mira» (la app lo hace y lo cuenta) o «✋ ahora tú» (ella lo hace tocando). Nunca hay un fallo
// que castigar: si toca otra cosa, Estrellita se lo enseña otra vez. Ella decide cuándo seguir (➡️): sin prisas.
// No suena música (no es una zona de música) y cuenta en el tiempo diario como cualquier juego.
import { el, boton, esperar, azar, barajar, animar } from './dom.js';
import { crearVisual } from './visual.js';
import { crearMascota, estadoMascota, alegrar } from './mascota.js';
import { confeti, mover, hayEfectos } from './efectos.js';
import { decir, callar } from '../core/audio.js';
import { sonar } from '../core/sonidos.js';
import { NUMEROS } from '../core/numeros.js';
import { leccionesDe, objetosLeccion, escenasLeccion, frase, igualdad, marcarVista, leccionesVistas } from '../core/lecciones.js';

const nombre = (k) => NUMEROS[k - 1] ?? String(k);
const SALIR = Symbol('salir');

/** Elegir lección (si hay varias) o empezar la única. */
export async function pantallaAprende(raiz, { asignatura, comun, volver, practicar }) {
  const lecciones = leccionesDe(asignatura);
  if (lecciones.length === 1) return jugarLeccion(raiz, { asignatura, comun, leccion: lecciones[0], volver, practicar });
  const vistas = await leccionesVistas();
  const mascota = crearMascota({ estado: 'saluda', tam: 'clamp(90px, 16vmin, 170px)' });
  const elegirOtra = () => pantallaAprende(raiz, { asignatura, comun, volver, practicar });
  raiz.replaceChildren(el('div.pantalla.aprende.elegir-leccion',
    el('header.barra', boton('⬅️', () => { callar(); volver(); }, { clase: 'redondo', etiqueta: 'Volver' })),
    el('main.lecciones',
      el('div.mascota-leccion', mascota),
      el('div.baldosas',
        ...lecciones.map((l, i) => {
          const nueva = !vistas[`${asignatura.id}/${l.id}`];
          const b = boton([crearVisual(l.icono), nueva ? el('span.sello-nueva', { 'aria-hidden': 'true' }, '✨') : el('span.sello-vista', { 'aria-hidden': 'true' }, '⭐')],
            () => { sonar('toque'); jugarLeccion(raiz, { asignatura, comun, leccion: l, volver: elegirOtra, practicar }); },
            { clase: `baldosa leccion${nueva ? ' nueva' : ''}`, etiqueta: `Lección ${i + 1}` });
          b.style.setProperty('--color', asignatura.color);
          b.style.setProperty('--i', i);
          b.dataset.leccion = l.id; // lo usa la prueba automática
          return b;
        })))));
  decir(comun.aprendeElige);
}

/** Juega una lección entera: sus escenas, una detrás de otra, y el final con «practicar». */
export async function jugarLeccion(raiz, { asignatura, comun, leccion, volver, practicar }) {
  const control = new AbortController();
  const senal = control.signal;
  const escenas = escenasLeccion(leccion, asignatura);
  const objetos = objetosLeccion(asignatura);
  let ultima = '';

  const puntos = escenas.map((e) => el(`span.punto${e.modo === 'tu' ? '.tu' : ''}`));
  const mascota = crearMascota({ estado: 'saluda', tam: 'clamp(80px, 15vmin, 160px)' });
  const tablero = el('div.tablero-aprende');
  const indicador = el('span.modo-aprende', { 'aria-hidden': 'true' });
  const accion = el('div.accion-aprende');
  const pantalla = el('div.pantalla.aprende.leccion',
    el('header.barra',
      boton('⬅️', () => { control.abort(); callar(); volver(); }, { clase: 'redondo', etiqueta: 'Volver' }),
      el('div.puntos', puntos),
      el('div.derecha', boton('🔊', () => ultima && decir(ultima), { clase: 'redondo altavoz-leccion', etiqueta: 'Repetir' }))),
    el('main.escenario-aprende', el('div.mascota-leccion', mascota), tablero),
    el('footer.pie-aprende', indicador, accion));
  pantalla.dataset.leccion = leccion.id;
  pantalla.style.setProperty('--color', asignatura.color);
  raiz.replaceChildren(pantalla);

  // --- Herramientas comunes de las escenas ---
  const seguir = () => { if (senal.aborted || !pantalla.isConnected) throw SALIR; };
  const hablar = async (texto) => {
    seguir();
    if (texto) ultima = texto;
    await decir(texto);
    seguir();
  };
  const pausa = async (ms) => { await esperar(ms, senal); seguir(); };
  /** Espera a que se cumpla algo que dispara ella (un toque); se corta si sale. */
  const hasta = (registrar) => new Promise((resolver, rechazar) => {
    senal.addEventListener('abort', () => rechazar(SALIR), { once: true });
    registrar(resolver);
  });
  const dibujo = (emoji, clase = '') => el(`span.objeto-aprende${clase}`, crearVisual({ tipo: 'emoji', valor: emoji }));
  const numero = () => el('div.numero-aprende', { 'aria-hidden': 'true' });
  const ponerNumero = (nodo, k) => { nodo.textContent = k ? String(k) : ''; nodo.classList.toggle('visible', !!k); if (k) animar(nodo, 'salta'); };

  /** FLIP: aplica un cambio de sitio y anima cada dibujo desde donde estaba (si hay animaciones). */
  async function recolocar(nodos, cambio, ms = 600) {
    const antes = nodos.map((n) => n.getBoundingClientRect());
    cambio();
    if (!hayEfectos()) return;
    nodos.forEach((n, i) => {
      const d = n.getBoundingClientRect();
      mover(n, [{ translate: `${antes[i].left - d.left}px ${antes[i].top - d.top}px` }, { translate: '0 0' }], { duration: ms });
    });
    await pausa(ms);
  }

  /** La app cuenta en voz alta: cada dibujo se ilumina al decir su número. */
  async function contarSolo(nodos, desde = 0, marcador) {
    let k = desde;
    for (const o of nodos) {
      o.classList.add('cuenta');
      sonar('toque');
      k++;
      if (marcador) ponerNumero(marcador, k);
      await hablar(nombre(k));
      o.classList.remove('cuenta');
      o.classList.add('contado');
    }
    return k;
  }

  /** Ella cuenta tocando: cada toque ilumina un dibujo y la app dice el número siguiente (en orden, toque el que toque). */
  async function contarTocando(nodos, desde = 0, marcador) {
    nodos.forEach((o) => { o.classList.add('por-contar'); o.dataset.estado = 'por-contar'; });
    let k = desde;
    await hasta((listo) => {
      for (const o of nodos) {
        o.addEventListener('click', () => {
          if (o.dataset.estado !== 'por-contar') return;
          o.dataset.estado = 'contado';
          o.classList.remove('por-contar');
          o.classList.add('contado');
          animar(o, 'salta');
          sonar('toque');
          k++;
          if (marcador) ponerNumero(marcador, k);
          if (nodos.every((x) => x.dataset.estado === 'contado')) listo();
          else decir(nombre(k));
        });
      }
    });
    await hablar(nombre(k));
    return k;
  }

  /** «2 + 1 = 3» aparece por partes, y se dice entero. */
  async function mostrarIgualdad(e) {
    const ig = igualdad(comun, e);
    const fila = el('div.igualdad-aprende', { 'aria-hidden': 'true' },
      ...ig.partes.map((p, i) => el(`span${typeof p === 'number' ? '.cifra' : '.signo'}`, { style: { '--i': i } }, String(p))));
    tablero.append(fila);
    await hablar(ig.frase);
  }

  const bien = async (origen) => {
    sonar('acierto');
    alegrar(mascota);
    if (hayEfectos()) confeti(origen || tablero, { cantidad: 18 });
    await pausa(400);
  };

  /** Marcos de diez (como en clase): dos filas de cinco. Con 5 o menos, una sola fila. */
  function marcos(total) {
    const porMarco = total <= 5 ? 5 : 10;
    const huecos = [];
    const caja = el('div.marcos-aprende');
    for (let i = 0; i < Math.ceil(total / porMarco); i++) {
      const marco = el(`div.marco-aprende${porMarco === 5 ? '.cinco' : ''}`);
      for (let j = 0; j < porMarco; j++) {
        const h = el('span.hueco-aprende');
        huecos.push(h);
        marco.append(h);
      }
      caja.append(marco);
    }
    return { caja, huecos };
  }

  // --- Escenas ---
  async function contar(e) {
    const objeto = azar(objetos);
    const total = e.modo === 'mira' ? e.hasta : e.n;
    const { caja, huecos } = marcos(total);
    const marcador = numero();
    tablero.replaceChildren(caja, marcador);
    const base = huecos.slice(0, e.base).map((h) => { const o = dibujo(objeto, '.contado'); h.append(o); return o; });
    if (e.base) {
      ponerNumero(marcador, e.base);
      base.forEach((o) => animar(o, 'salta'));
      await hablar(frase(comun, 'aprendeAqui', { numero: e.base }));
    }
    if (e.modo === 'mira') {
      for (let k = e.base + 1; k <= e.hasta; k++) {
        const o = dibujo(objeto, '.aparece.cuenta');
        huecos[k - 1].append(o);
        ponerNumero(marcador, k);
        sonar('toque');
        await hablar(e.base ? frase(comun, 'aprendeBaseMas', { base: e.base, extra: k - e.base, numero: k }) : nombre(k));
        o.classList.remove('cuenta');
        o.classList.add('contado');
        await pausa(250);
      }
      alegrar(mascota);
      return;
    }
    const nuevos = huecos.slice(e.base, e.n).map((h) => { const o = dibujo(objeto); h.append(o); return o; });
    await hablar(comun[e.base ? 'aprendeSigueContando' : 'aprendeContarTu']);
    await contarTocando(nuevos, e.base, marcador);
    await hablar(frase(comun, 'aprendeHay', { numero: e.n }));
    await bien(marcador);
  }

  async function sumar(e) {
    const objeto = azar(objetos);
    const platoA = el('div.plato-aprende', Array.from({ length: e.a }, () => dibujo(objeto)));
    const platoB = el('div.plato-aprende', Array.from({ length: e.b }, () => dibujo(objeto)));
    const mas = boton('➕', null, { clase: 'signo-aprende', etiqueta: 'Juntar' });
    mas.disabled = true;
    tablero.replaceChildren(el('div.suma-aprende', platoA, mas, platoB));
    const deA = [...platoA.children];
    const deB = [...platoB.children];
    animar(platoA, 'salta');
    await hablar(frase(comun, 'aprendeAqui', { numero: e.a }));
    if (e.modo === 'mira') await contarSolo(deA);
    animar(platoB, 'salta');
    await hablar(frase(comun, 'aprendeYAqui', { numero: e.b }));
    if (e.modo === 'mira') await contarSolo(deB);
    if (e.modo === 'tu') {
      mas.disabled = false;
      mas.classList.add('latiendo');
      mas.dataset.juntar = ''; // lo usa la prueba automática
      const tocado = hasta((listo) => mas.addEventListener('click', listo, { once: true }));
      await hablar(comun.aprendeTocaJuntar);
      await tocado;
      sonar('toque');
    } else {
      await hablar(comun.aprendeJuntamos);
    }
    const todos = [...deA, ...deB];
    todos.forEach((o) => o.classList.remove('contado'));
    await recolocar(todos, () => { platoA.append(...deB); mas.remove(); platoB.remove(); });
    platoA.classList.add('junto');
    const marcador = numero();
    platoA.after(marcador);
    if (e.modo === 'mira') {
      await hablar(comun.aprendeContamosTodos);
      await contarSolo(todos, 0, marcador);
    } else {
      await hablar(comun.aprendeCuentaTodos);
      await contarTocando(todos, 0, marcador);
      await bien(platoA);
    }
    await mostrarIgualdad(e);
  }

  async function restar(e) {
    const objeto = azar(objetos);
    const plato = el('div.plato-aprende', Array.from({ length: e.a }, () => dibujo(objeto)));
    const conejo = el('div.conejo-aprende', crearVisual({ tipo: 'emoji', valor: '🐰' }));
    tablero.replaceChildren(el('div.resta-aprende', plato, conejo));
    const todos = [...plato.children];
    await hablar(frase(comun, 'aprendeAqui', { numero: e.a }));
    if (e.modo === 'mira') await contarSolo(todos);
    const comer = async (o) => {
      const c = conejo.getBoundingClientRect();
      const d = o.getBoundingClientRect();
      o.classList.remove('para-comer');
      o.classList.add('comido');
      o.dataset.estado = 'comido';
      sonar('toque');
      animar(conejo, 'salta');
      mover(o, [{ translate: '0 0', scale: 1 }, { translate: `${c.left - d.left}px ${c.top - d.top}px`, scale: 0.2 }], { duration: 450 });
      await esperar(hayEfectos() ? 450 : 0, senal);
      o.remove();
    };
    let quedan;
    if (e.modo === 'mira') {
      await hablar(frase(comun, 'aprendeComeConejo', { numero: e.b }));
      for (const o of todos.slice(-e.b)) { await comer(o); await pausa(200); }
      quedan = todos.slice(0, e.resto);
      quedan.forEach((o) => o.classList.remove('contado'));
      await hablar(comun.aprendeQuedan);
      await contarSolo(quedan);
    } else {
      todos.forEach((o) => { o.classList.add('para-comer'); o.dataset.estado = 'para-comer'; });
      const comidos = [];
      const hecho = hasta((listo) => {
        for (const o of todos) {
          o.addEventListener('click', () => {
            if (o.dataset.estado !== 'para-comer' || comidos.length >= e.b) return;
            comidos.push(o);
            comer(o);
            if (comidos.length === e.b) listo();
          });
        }
      });
      await hablar(frase(comun, 'aprendeDaConejo', { numero: e.b }));
      await hecho;
      await pausa(500);
      quedan = todos.filter((o) => !comidos.includes(o));
      quedan.forEach((o) => { o.classList.remove('para-comer'); delete o.dataset.estado; });
      await hablar(comun.aprendeCuentaQuedan);
      await contarTocando(quedan);
      await bien(plato);
    }
    await mostrarIgualdad(e);
  }

  async function comparar(e) {
    const [ea, eb] = (() => { const x = azar(objetos); const y = azar(objetos.filter((o) => o !== x)) || x; return [x, y]; })();
    const fila = (k, emoji, letra) => {
      const f = el('div.fila-aprende.separados', Array.from({ length: k }, () => dibujo(emoji)));
      f.dataset.fila = letra; // lo usa la prueba automática
      return f;
    };
    const A = fila(e.a, ea, 'a');
    const B = fila(e.b, eb, 'b');
    const mayor = e.mayor === 'a' ? A : B;
    tablero.replaceChildren(el('div.comparar-aprende', A, B));
    let parejas = null; // la promesa de ponerlos en parejas (una sola vez)
    const emparejar = () => (parejas ||= (async () => {
      await hablar(comun.aprendeParejas);
      const todos = [...A.children, ...B.children];
      await recolocar(todos, () => { A.classList.remove('separados'); B.classList.remove('separados'); });
      const n = Math.min(e.a, e.b);
      for (let i = 0; i < n; i++) {
        A.children[i].classList.add('pareja');
        B.children[i].classList.add('pareja');
        sonar('toque');
        await pausa(300);
      }
      [...mayor.children].slice(n).forEach((o) => o.classList.add('sin-pareja'));
      mayor.classList.add('mas');
      await hablar(frase(comun, 'aprendeMasAqui', { numero: Math.max(e.a, e.b) }));
    })());
    if (e.modo === 'mira') {
      await hablar(comun.aprendeDondeMas);
      await pausa(400);
      await emparejar();
      return;
    }
    A.classList.add('tocable');
    B.classList.add('tocable');
    const acertado = hasta((listo) => {
      for (const f of [A, B]) {
        f.addEventListener('click', async () => {
          if (f === mayor) { listo(); return; }
          sonar('casi');
          animar(f, 'casi');
          estadoMascota(mascota, 'pensando', { volverA: 'idle', ms: 1500 });
          if (!parejas) {
            callar();
            parejas = hablar(comun.aprendeCasiParejas).then(() => { parejas = null; return emparejar(); });
            parejas.catch(() => {}); // si sale a mitad
          }
        });
      }
    });
    await hablar(comun.aprendeTocaMas);
    await acertado;
    await emparejar();
    await bien(mayor);
  }

  // --- Letras: la letra, sus dibujos y la palabra con su primera letra destacada ---
  const letraGrande = (texto) => el('div.letra-aprende', crearVisual({ tipo: 'texto', valor: texto }));
  /** Tarjeta de un dibujo; la palabra (con la inicial de color) se ve al decirla. */
  const tarjeta = (ejemplo, { palabra = true } = {}) => {
    const p = el('span.palabra-aprende', { 'aria-hidden': 'true' },
      el('b.inicial', ejemplo.palabra.charAt(0).toUpperCase()), ejemplo.palabra.slice(1).toUpperCase());
    if (!palabra) p.hidden = true;
    return el('div.tarjeta-aprende', el('span.objeto-aprende', crearVisual({ tipo: 'emoji', valor: ejemplo.emoji })), p);
  };

  async function letra(e) {
    const grande = letraGrande(e.texto);
    const fila = el('div.ejemplos-aprende');
    tablero.replaceChildren(grande, fila);
    animar(grande, 'salta');
    await hablar(frase(comun, 'aprendeEstaEs', { letra: e.decir }));
    if (e.modo === 'mira') {
      for (const x of e.ejemplos) {
        const t = tarjeta(x);
        t.classList.add('aparece');
        fila.append(t);
        sonar('toque');
        await hablar(x.palabra);
        animar(grande, 'salta');
        t.classList.add('bien');
        await pausa(250);
      }
      await hablar(frase(comun, 'aprendeTodasEmpiezan', { letra: e.decir }));
      alegrar(mascota);
      return;
    }
    // Ahora tú: dos dibujos de su letra y dos de otras, mezclados. Los de otra letra solo se apartan (sin fallo).
    const buenos = barajar([...e.buenos]).slice(0, 2);
    const otros = barajar([...e.otros]).slice(0, 2);
    const tarjetas = barajar([...buenos.map((x) => [x, null]), ...otros.map((o) => [o.ejemplo, o.decir])]).map(([x, otra]) => {
      const t = tarjeta(x, { palabra: false });
      t.classList.add('por-tocar');
      t.dataset.empieza = otra ? 'no' : 'si'; // lo usa la prueba automática
      t.dataset.estado = 'por-tocar';
      t._datos = { x, otra };
      return t;
    });
    fila.replaceChildren(...tarjetas);
    const hecho = hasta((listo) => {
      for (const t of tarjetas) {
        t.addEventListener('click', () => {
          if (t.dataset.estado !== 'por-tocar') return;
          const { x, otra } = t._datos;
          t.classList.remove('por-tocar');
          t.querySelector('.palabra-aprende').hidden = false;
          callar();
          if (otra) {
            t.dataset.estado = 'apartado';
            t.classList.add('apartado');
            sonar('casi');
            estadoMascota(mascota, 'pensando', { volverA: 'idle', ms: 1500 });
            decir(frase(comun, 'aprendeEmpiezaPor', { palabra: x.palabra, letra: otra }));
            return;
          }
          t.dataset.estado = 'bien';
          t.classList.add('bien');
          animar(t, 'salta');
          animar(grande, 'salta');
          sonar('toque');
          if (tarjetas.every((y) => y.dataset.empieza === 'no' || y.dataset.estado === 'bien')) listo(x);
          else decir(x.palabra);
        });
      }
    });
    await hablar(frase(comun, 'aprendeTocaEmpiezan', { letra: e.decir }));
    const ultima = await hecho;
    await hablar(ultima.palabra);
    await hablar(frase(comun, 'aprendeTodasEmpiezan', { letra: e.decir }));
    await bien(grande);
  }

  // --- Sílabas: la consonante se queda y cada vocal viene a su lado: «ma», «me»… (la consonante no se nombra) ---
  async function silabas(e) {
    const hueco = el('div.hueco-silaba');
    const consonante = el('div.letra-aprende.consonante', crearVisual({ tipo: 'texto', valor: e.consonante }));
    const ejemplo = el('div.ejemplo-silaba');
    const vocales = e.silabas.map((s) => {
      const v = boton(crearVisual({ tipo: 'texto', valor: s.vocal }), null, { clase: 'vocal-aprende', etiqueta: `Letra ${s.vocal}` });
      v.dataset.vocal = s.vocal; // lo usa la prueba automática
      v.disabled = e.modo === 'mira';
      return v;
    });
    const fila = el('div.vocales-aprende', vocales);
    tablero.replaceChildren(el('div.silaba-aprende', consonante, hueco, ejemplo), fila);
    const juntar = async (s, v) => {
      await recolocar([v], () => hueco.append(v), 450);
      hueco.classList.add('junta');
      consonante.classList.add('junta');
      sonar('toque');
      await hablar(s.decir);
      if (s.ejemplo) {
        ejemplo.replaceChildren(tarjeta(s.ejemplo));
        animar(ejemplo, 'salta');
        await hablar(s.ejemplo.palabra);
      }
      await pausa(300);
      hueco.classList.remove('junta');
      consonante.classList.remove('junta');
      ejemplo.replaceChildren();
      await recolocar([v], () => fila.insertBefore(v, vocales.slice(vocales.indexOf(v) + 1).find((w) => w.parentNode === fila) || null), 450);
      v.classList.add('usada');
    };
    if (e.modo === 'mira') {
      for (let i = 0; i < e.silabas.length; i++) await juntar(e.silabas[i], vocales[i]);
      alegrar(mascota);
      return;
    }
    let ocupado = false;
    const hecho = hasta((listo) => {
      vocales.forEach((v, i) => {
        v.classList.add('latiendo');
        v.addEventListener('click', async () => {
          if (ocupado) return;
          ocupado = true;
          callar();
          v.classList.remove('latiendo');
          try { await juntar(e.silabas[i], v); } catch (err) { if (err !== SALIR) throw err; return; }
          ocupado = false;
          if (vocales.every((w) => w.classList.contains('usada'))) listo();
        });
      });
    });
    await hablar(comun.aprendeTocaVocal);
    await hecho;
    await bien(consonante);
  }

  // --- Palabras en trozos: cada trozo se ilumina y se dice; luego se juntan y se dice la palabra ---
  async function palabra(e) {
    const dibujoP = el('div.dibujo-palabra', crearVisual({ tipo: 'emoji', valor: e.emoji }));
    const trozos = e.silabas.map((s) => el('span.trozo-aprende', s.toUpperCase()));
    const fila = el('div.trozos-aprende.separados', { 'aria-hidden': 'true' }, trozos);
    tablero.replaceChildren(dibujoP, fila);
    animar(dibujoP, 'salta');
    const decirTrozo = async (t, i) => {
      t.classList.add('dicho');
      animar(t, 'salta');
      sonar('toque');
      await hablar(e.silabas[i]);
    };
    if (e.modo === 'mira') {
      await hablar(comun.aprendeEscuchaTrozos);
      for (let i = 0; i < trozos.length; i++) { await decirTrozo(trozos[i], i); await pausa(250); }
    } else {
      // Toque donde toque, se dice el trozo siguiente (en orden): no hay forma de equivocarse.
      let k = 0;
      const marcar = () => trozos.forEach((t, i) => t.classList.toggle('por-tocar', i === k));
      marcar();
      fila.classList.add('tocable');
      const hecho = hasta((listo) => {
        fila.addEventListener('click', () => {
          if (k >= trozos.length) return;
          const t = trozos[k];
          t.classList.add('dicho');
          animar(t, 'salta');
          sonar('toque');
          callar();
          decir(e.silabas[k]);
          k++;
          marcar();
          if (k === trozos.length) listo();
        });
      });
      await hablar(comun.aprendeTocaTrozos);
      await hecho;
      await pausa(700);
      fila.classList.remove('tocable');
    }
    await recolocar(trozos, () => { fila.classList.remove('separados'); fila.classList.add('junta'); });
    animar(dibujoP, 'salta');
    await hablar(frase(comun, 'aprendePalabraEs', { palabra: e.decir }));
    if (e.modo === 'tu') await bien(fila);
    else alegrar(mascota);
  }

  const ESCENAS = { contar, sumar, restar, comparar, letra, silabas, palabra };

  // --- La lección ---
  try {
    await hablar(leccion.decir);
    for (let i = 0; i < escenas.length; i++) {
      const e = escenas[i];
      puntos.forEach((p, k) => p.classList.toggle('actual', k === i));
      pantalla.dataset.escena = i;
      pantalla.dataset.modo = e.modo;
      indicador.textContent = e.modo === 'mira' ? '👀' : '✋';
      animar(indicador, 'salta');
      accion.replaceChildren();
      if (e.modo === 'tu' && escenas[i - 1]?.modo !== 'tu') await hablar(comun.aprendeAhoraTu);
      await ESCENAS[e.tipo](e);
      puntos[i].classList.remove('actual');
      puntos[i].classList.add(e.modo === 'tu' ? 'estrella' : 'hecho');
      if (i < escenas.length - 1) {
        const flecha = boton('➡️', null, { clase: 'grande verde latiendo', etiqueta: 'Seguir' });
        accion.replaceChildren(flecha);
        const tocado = hasta((listo) => flecha.addEventListener('click', listo, { once: true }));
        if (i === 0) hablar(comun.aprendeFlecha).catch(() => {});
        await tocado;
        callar();
        sonar('toque');
      }
    }
    await marcarVista(asignatura.id, leccion.id).catch((err) => console.error('No se pudo apuntar la lección', err));
    finLeccion();
  } catch (err) {
    if (err !== SALIR) throw err;
  }

  function finLeccion() {
    indicador.textContent = '';
    estadoMascota(mascota, 'feliz', { volverA: 'feliz' });
    const otraVez = () => jugarLeccion(raiz, { asignatura, comun, leccion, volver, practicar });
    accion.replaceChildren();
    tablero.replaceChildren(el('div.fin-leccion',
      el('div.estrellas-leccion', { 'aria-hidden': 'true' }, '⭐ ⭐ ⭐'),
      el('div.acciones',
        practicar && leccion.juego ? boton('▶️', () => { callar(); practicar(leccion.juego); }, { clase: 'grande verde latiendo', etiqueta: 'Practicar' }) : null,
        boton('🔁', () => { callar(); otraVez(); }, { clase: 'grande', etiqueta: 'Otra vez' }),
        boton('⬅️', () => { callar(); volver(); }, { clase: 'grande', etiqueta: 'Volver' }))));
    sonar('fin');
    if (hayEfectos()) confeti(mascota, { cantidad: 26 });
    (async () => {
      await decir(azar(comun.aprendeFin));
      if (practicar && leccion.juego && pantalla.isConnected && tablero.querySelector('.fin-leccion')) await decir(comun.aprendePracticar);
    })();
  }
}
