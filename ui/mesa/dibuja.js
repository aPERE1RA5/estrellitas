// Dibuja y adivina. Dos maneras (se elige antes de empezar):
//  · «Dibujamos nosotros»: por turnos, uno mira en secreto qué tiene que dibujar y lo dibuja (dedo o S Pen);
//    los demás lo adivinan en voz alta. Es un juego de equipo: se cuentan los dibujos adivinados entre todos.
//  · «Dibuja la tablet»: la tablet va pintando un dibujo poco a poco y hay que adivinar qué es entre 4 opciones.
import { el, boton, esperar, animar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { rellenar } from '../../core/frases.js';
import { crearVisual } from '../visual.js';
import { urlIlustracion } from '../ilustraciones.js';
import { esPalma, presion } from '../lapiz.js';
import { dibujarTrazos, ANCHO, ALTO } from '../pintar.js';
import { COSAS_DIBUJAR, opcionesAdivinar, siguienteTurno } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, dibujoFicha } from './comun.js';
import { confeti } from '../efectos.js';

const COLORES = ['#3d3557', '#ef5350', '#42a5f5', '#66bb6a', '#ffb300', '#ec407a'];
const RONDAS_TABLET = 5;

/** Lienzo para dibujar con el dedo o el S Pen (sin guardar). */
function crearLienzo() {
  const trazos = [];
  let color = COLORES[0];
  const lienzo = el('canvas.lienzo-dibuja', { width: ANCHO, height: ALTO });
  lienzo.style.touchAction = 'none';
  const g = lienzo.getContext('2d');
  const redibujar = () => dibujarTrazos(g, trazos);
  const aHoja = (ev) => {
    const r = lienzo.getBoundingClientRect();
    return [((ev.clientX - r.left) / r.width) * ANCHO, ((ev.clientY - r.top) / r.height) * ALTO];
  };
  let actual = null;
  let puntero = null;
  lienzo.addEventListener('pointerdown', (ev) => {
    if (esPalma(ev) || puntero != null) return;
    ev.preventDefault();
    puntero = ev.pointerId;
    lienzo.setPointerCapture(ev.pointerId);
    actual = { color, grosor: 16, puntos: [[...aHoja(ev), 0.6 + presion(ev) * 0.8]] };
    trazos.push(actual);
    redibujar();
  });
  lienzo.addEventListener('pointermove', (ev) => {
    if (ev.pointerId !== puntero || !actual) return;
    for (const e of ev.getCoalescedEvents?.() || [ev]) actual.puntos.push([...aHoja(e), 0.6 + presion(e) * 0.8]);
    redibujar();
  });
  const fin = (ev) => { if (ev.pointerId === puntero) { puntero = null; actual = null; } };
  lienzo.addEventListener('pointerup', fin);
  lienzo.addEventListener('pointercancel', fin);
  redibujar();
  const paleta = el('div.paleta-dibuja', ...COLORES.map((c, i) => {
    const b = boton(el('span.gota', { style: { background: c } }), () => {
      color = c;
      paleta.querySelectorAll('.elegido').forEach((x) => x.classList.remove('elegido'));
      b.classList.add('elegido');
    }, { clase: `color-paleta${i === 0 ? ' elegido' : ''}`, etiqueta: `Color ${i + 1}` });
    return b;
  }), boton('🧽', () => { trazos.length = 0; redibujar(); }, { clase: 'herramienta', etiqueta: 'Borrar todo' }),
  boton('↩️', () => { trazos.pop(); redibujar(); }, { clase: 'herramienta', etiqueta: 'Deshacer' }));
  return { lienzo, paleta, trazos };
}

/** La tablet pinta una ilustración poco a poco con trazos de rotulador (el dibujo aparece donde pasa). */
function pintarPocoAPoco(lienzo, url, { vivo, azar }) {
  const g = lienzo.getContext('2d');
  g.fillStyle = '#fff';
  g.fillRect(0, 0, lienzo.width, lienzo.height);
  let parar = false;
  const img = new Image();
  const listo = new Promise((r) => { img.onload = r; img.onerror = r; });
  img.src = url;
  (async () => {
    await listo;
    const lado = Math.min(lienzo.width, lienzo.height) * 0.86;
    const fuente = document.createElement('canvas');
    fuente.width = lienzo.width;
    fuente.height = lienzo.height;
    fuente.getContext('2d').drawImage(img, (lienzo.width - lado) / 2, (lienzo.height - lado) / 2, lado, lado);
    g.strokeStyle = g.createPattern(fuente, 'no-repeat');
    g.lineCap = 'round';
    g.lineJoin = 'round';
    const x0 = (lienzo.width - lado) / 2;
    const y0 = (lienzo.height - lado) / 2;
    for (let k = 0; k < 140 && !parar && vivo(); k++) {
      g.lineWidth = 26 + azar() * 30;
      g.beginPath();
      let x = x0 + azar() * lado;
      let y = y0 + azar() * lado;
      g.moveTo(x, y);
      for (let s = 0; s < 4; s++) {
        x = Math.max(x0, Math.min(x0 + lado, x + (azar() - 0.5) * 220));
        y = Math.max(y0, Math.min(y0 + lado, y + (azar() - 0.5) * 220));
        g.lineTo(x, y);
      }
      g.stroke();
      await esperar(90);
    }
  })();
  return {
    terminar: async () => {
      parar = true;
      await listo;
      const lado = Math.min(lienzo.width, lienzo.height) * 0.86;
      g.drawImage(img, (lienzo.width - lado) / 2, (lienzo.height - lado) / 2, lado, lado);
    },
  };
}

export default {
  id: 'dibuja',
  reglas: [
    "Es un juego de equipo: todos juntos ganan.",
    "Una persona mira en secreto lo que hay que dibujar y lo dibuja con el dedo o el lápiz; los demás adivinan. O la tablet dibuja y se adivina entre 4 opciones.",
    "Al final se enseña qué era. ¡Lo hayan adivinado o no, se celebra!",
  ],
  nombre: 'Dibuja y adivina',
  icono: '✏️',
  min: 1,
  max: 4,
  maquina: false,
  opciones: [
    { id: 'quien', icono: '✏️', valores: [
      { valor: 'personas', icono: '👪', etiqueta: 'Dibujamos nosotros' },
      { valor: 'tablet', icono: '🤖', etiqueta: 'Dibuja la tablet' },
    ] },
  ],

  async jugar(raiz, { jugadores, opciones, comun, volver, terminar, azar = Math.random }) {
    const marcador = crearMarcador(jugadores);
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-dibuja', marcador, volver });
    const cosas = [...COSAS_DIBUJAR].sort(() => azar() - 0.5);
    let adivinados = 0;
    const rondas = opciones.quien === 'tablet' ? RONDAS_TABLET : jugadores.length * (jugadores.length <= 2 ? 2 : 1);

    for (let r = 0, turno = 0; r < rondas && vivo(); r++, turno = siguienteTurno(turno, jugadores.length)) {
      const cosa = cosas[r % cosas.length];
      await anunciarTurno(marcador, jugadores, turno, comun);
      if (!vivo()) return;

      if (opciones.quien === 'tablet') {
        const lienzo = el('canvas.lienzo-dibuja.de-tablet', { width: 900, height: 700 });
        const pinta = pintarPocoAPoco(lienzo, urlIlustracion(cosa.emoji) || '', { vivo, azar });
        const ops = opcionesAdivinar(cosa, COSAS_DIBUJAR, 4, azar);
        const respuesta = new Promise((resolver) => {
          zona.replaceChildren(el('div.hoja-dibuja', lienzo), el('div.opciones-dibuja', ...ops.map((o) => {
            const b = boton(crearVisual({ tipo: 'emoji', valor: o.emoji }), async () => {
              if (b.classList.contains('apartada')) return;
              if (o !== cosa) {
                sonar('casi');
                animar(b, 'ladea');
                b.classList.add('apartada');
                return;
              }
              resolver(b);
            }, { clase: 'opcion-dibuja', etiqueta: o.nombre });
            b.dataset.buena = o === cosa ? '1' : '0';
            return b;
          })));
        });
        decir(comun.dibujaTablet);
        const b = await respuesta;
        if (!vivo()) return;
        await pinta.terminar();
        adivinados++;
        sonar('acierto');
        confeti(b, { cantidad: 16 });
        await decir(rellenar(comun.dibujaEra, { nombre: cosa.nombre }));
        await esperar(500);
        continue;
      }

      // Dibujamos nosotros: primero lo ve solo quien dibuja.
      await new Promise((resolver) => {
        const secreto = el('div.secreto-dibuja', el('span.icono-tapa', '🙈'), dibujoFicha(jugadores[turno].ficha, 'quien-dibuja'),
          boton('👀', () => {
            sonar('toque');
            secreto.replaceChildren(el('div.cosa-secreta', crearVisual({ tipo: 'emoji', valor: cosa.emoji })),
              boton('✏️', resolver, { clase: 'grande verde', etiqueta: 'Ya lo sé: a dibujar' }));
          }, { clase: 'grande verde', etiqueta: 'Ver qué hay que dibujar' }));
        zona.replaceChildren(secreto);
        decir(comun.dibujaSecreto);
      });
      if (!vivo()) return;
      const { lienzo, paleta } = crearLienzo();
      const resultado = await new Promise((resolver) => {
        zona.replaceChildren(el('div.hoja-dibuja', lienzo), el('div.lado-dibuja', paleta,
          el('div.acciones-dibuja',
            boton('✅', () => resolver(true), { clase: 'grande verde', etiqueta: '¡Lo han adivinado!' }),
            boton('🤷', () => resolver(false), { clase: 'grande', etiqueta: 'Nadie lo ha adivinado' }))));
        decir(comun.dibujaDibuja);
      });
      if (!vivo()) return;
      const revelado = el('div.revelado-dibuja', crearVisual({ tipo: 'emoji', valor: cosa.emoji }));
      zona.querySelector('.lado-dibuja').replaceChildren(revelado);
      if (resultado) {
        adivinados++;
        sonar('acierto');
        confeti(revelado, { cantidad: 16 });
      }
      await decir(rellenar(comun.dibujaEra, { nombre: cosa.nombre }));
      await esperar(1200);
    }
    if (vivo()) terminar({ equipo: true, puntos: adivinados });
  },
};
