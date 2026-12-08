// Puzle en equipo: se elige una imagen (fotos de la familia, sus personajes, sus cuadros o dibujos de la app) y, por
// turnos, cada jugador lleva una pieza a su sitio. La tablet también puede ser del equipo. Al acabar, ¡todos ganan!
// Ayuda: la imagen se ve muy clarita en el tablero, y si una pieza no encaja dos veces, su sitio brilla.
import { el, boton, esperar, animar } from '../dom.js';
import { decir } from '../../core/audio.js';
import { sonar } from '../../core/sonidos.js';
import { arrastrable, dentroDe } from '../arrastrar.js';
import { urlIlustracion } from '../ilustraciones.js';
import { fotosFamilia, favoritos, clavesCuadros, urlImagen } from '../../core/imagenes.js';
import { piezasPuzle, fondoPieza, siguienteTurno } from '../../core/mesa.js';
import { crearMarcador, pantallaJuego, anunciarTurno, pensar } from './comun.js';
import { confeti } from '../efectos.js';

const DIBUJOS = ['🦄', '🏰', '🌈', '🐱', '🦋', '🧁', '👸', '🐼'];

/** La imagen recortada a un cuadrado (centrada, con fondo de colores), para que todas las piezas sean iguales. */
function cuadrada(url, lado = 720) {
  return new Promise((resolver) => {
    const img = new Image();
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = lado;
      const g = c.getContext('2d');
      // Fondo de colores (no blanco): así las piezas que solo tienen fondo se distinguen unas de otras y se ve cuál va en cada hueco.
      const fondo = g.createLinearGradient(0, 0, lado, lado);
      [['#ffd1dc', 0], ['#ffe9a8', 0.25], ['#c8f0c8', 0.5], ['#b9e3ff', 0.75], ['#e0ccff', 1]].forEach(([c, p]) => fondo.addColorStop(p, c));
      g.fillStyle = fondo;
      g.fillRect(0, 0, lado, lado);
      const esc = Math.max(lado / img.naturalWidth, lado / img.naturalHeight);
      const [w, h] = [img.naturalWidth * esc, img.naturalHeight * esc];
      g.drawImage(img, (lado - w) / 2, (lado - h) / 2, w, h);
      c.toBlob((b) => resolver(b ? URL.createObjectURL(b) : url), 'image/jpeg', 0.9);
    };
    img.onerror = () => resolver(url);
    img.src = url;
  });
}

export default {
  id: 'puzle',
  reglas: [
    "Es un juego de equipo: todos juntos terminan el puzle.",
    "Se elige una imagen y se parte en piezas.",
    "Por turnos, cada jugador arrastra una pieza a su sitio. Si no es el suyo, vuelve a la bandeja.",
    "Cuando está completo, ¡ganan todos!",
  ],
  nombre: 'Puzle en equipo',
  icono: '🧩',
  min: 1,
  max: 4,
  maquina: true,
  opciones: [
    { id: 'piezas', icono: '🧩', valores: [
      { valor: 2, icono: '4', etiqueta: '4 piezas' },
      { valor: 3, icono: '9', etiqueta: '9 piezas' },
      { valor: 4, icono: '16', etiqueta: '16 piezas' },
    ] },
  ],

  async jugar(raiz, { jugadores, opciones, comun, volver, terminar, azar = Math.random }) {
    const lado = Number(opciones.piezas) || 3;
    const marcador = crearMarcador(jugadores);
    const { zona, vivo } = pantallaJuego(raiz, { clase: 'juego-puzle', marcador, volver });

    // 1. Elegir la imagen.
    const fuentes = [
      ...fotosFamilia(), ...favoritos(), ...clavesCuadros().slice(0, 8).map(urlImagen),
      ...DIBUJOS.map(urlIlustracion).filter(Boolean),
    ];
    const elegida = await new Promise((resolver) => {
      zona.replaceChildren(el('div.elegir-imagen-puzle', ...fuentes.map((url, k) => {
        const b = boton(el('img', { src: url, alt: '', draggable: 'false' }), () => { sonar('toque'); resolver(url); }, { clase: 'imagen-puzle', etiqueta: `Imagen ${k + 1}` });
        return b;
      })));
    });
    if (!vivo()) return;
    const url = await cuadrada(elegida);

    // 2. Tablero y piezas.
    const piezas = piezasPuzle(lado);
    const fondo = (p) => ({
      backgroundImage: `url("${url}")`, backgroundSize: `${lado * 100}% ${lado * 100}%`,
      backgroundPosition: fondoPieza(p, lado).map((v) => `${v}%`).join(' '),
    });
    const huecos = piezas.map((p) => {
      const h = el('div.hueco-puzle');
      h.dataset.pieza = p.id;
      return h;
    });
    const tablero = el('div.tablero-puzle', { style: { '--lado': lado, backgroundImage: `url("${url}")` } }, ...huecos);
    const bandeja = el('div.bandeja-puzle');
    const fallos = new Map();
    let esperando = null;
    let turno = 0;
    let puestas = 0;

    const poner = (p, nodo) => {
      nodo.remove();
      const hueco = huecos[p.id];
      hueco.replaceChildren(el('div.pieza-puzle.puesta', { style: fondo(p) }));
      hueco.classList.remove('brilla');
      hueco.classList.add('lleno', 'entra');
      puestas++;
      sonar('acierto');
      confeti(hueco, { cantidad: 6 });
    };

    for (const p of [...piezas].sort(() => azar() - 0.5)) {
      const nodo = el('div.pieza-puzle', { style: { ...fondo(p), '--lado': lado } });
      nodo.dataset.pieza = p.id; // lo usa la prueba automática
      arrastrable(nodo, {
        puede: () => !!esperando && !jugadores[turno].maquina,
        alSoltar: (ev, { movido }) => {
          const destino = huecos.find((h) => !h.classList.contains('lleno') && dentroDe(ev, h));
          if (destino && Number(destino.dataset.pieza) === p.id) {
            poner(p, nodo);
            const r = esperando;
            esperando = null;
            r?.();
            return;
          }
          if (!movido) return;
          sonar('casi');
          animar(nodo, 'ladea');
          const n = (fallos.get(p.id) || 0) + 1;
          fallos.set(p.id, n);
          if (n === 1) decir(comun.puzleCasi);
          if (n >= 2) huecos[p.id].classList.add('brilla');
        },
      });
      bandeja.append(nodo);
    }
    zona.replaceChildren(el('div.marco-puzle', tablero), bandeja);
    await decir(comun.puzleIntro);

    while (vivo() && puestas < piezas.length) {
      await anunciarTurno(marcador, jugadores, turno, comun);
      if (jugadores[turno].maquina) {
        await pensar(marcador, turno, 900);
        const nodo = bandeja.children[Math.floor(azar() * bandeja.childElementCount)];
        poner(piezas[Number(nodo.dataset.pieza)], nodo);
        await esperar(500);
      } else {
        await new Promise((r) => { esperando = r; });
      }
      if (!vivo()) return;
      turno = siguienteTurno(turno, jugadores.length);
    }
    if (!vivo()) return;
    tablero.classList.add('completo');
    await esperar(1200);
    if (vivo()) terminar({ equipo: true });
  },
};
